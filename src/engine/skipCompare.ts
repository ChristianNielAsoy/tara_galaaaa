import type { BillLine, Centavo, CompareSkipsResult } from './types'
import { splitEqual } from './split/equal'

// Returns 4-scenario share tables for a single bill line.
// All 4 tables sum to the same line total.
// treaterId: who would treat in libre scenarios.
// jowaId: the person who might be excluded.
// partnerId: (optional) who covers jowa's share in partner-overflow scenarios.
export function compareSkips(
  line: BillLine,
  treaterId: string,
  jowaId: string,
  partnerId?: string,
): CompareSkipsResult {
  const total = line.amountCentavos
  const all = line.participants

  // allIn: everyone shares equally (treat libre as equal here — it's a what-if)
  const allIn = splitEqual(total, all)

  // skipTreater: libre — treater absorbs everything, others pay 0
  const skipTreater: Record<string, Centavo> = {}
  for (const id of all) skipTreater[id] = id === treaterId ? total : 0

  // skipJowa: jowa excluded, their share spread to others (or to partner)
  const skipJowa: Record<string, Centavo> = {}
  const withoutJowa = all.filter((id) => id !== jowaId)
  if (partnerId && withoutJowa.includes(partnerId)) {
    // Partner mode: everyone (except jowa) pays equal shares, then jowa's
    // equal-split share is added to partner's amount
    const withJowaShares = splitEqual(total, all)
    const baseShares = splitEqual(total, withoutJowa)
    for (const id of all) {
      if (id === jowaId) {
        skipJowa[id] = 0
      } else if (id === partnerId) {
        // Partner carries their own share + jowa's share from full split
        skipJowa[id] = (baseShares[id] ?? 0) + (withJowaShares[jowaId] ?? 0)
      } else {
        skipJowa[id] = baseShares[id] ?? 0
      }
    }
    // Adjust: baseShares already redistributed jowa's amount among active.
    // But we want partner to get their base share + jowa's full-split share.
    // This may cause total != bill total. Recalculate:
    // Actually the standard partner mode means:
    // - jowa = 0
    // - partner = jowa's share from an N-person equal split + partner's own share from N-person equal split
    // - others = their share from N-person equal split (same as allIn)
    // Total = allIn total = line.amountCentavos ✓
    for (const id of all) {
      if (id === jowaId) {
        skipJowa[id] = 0
      } else if (id === partnerId) {
        skipJowa[id] = (allIn[id] ?? 0) + (allIn[jowaId] ?? 0)
      } else {
        skipJowa[id] = allIn[id] ?? 0
      }
    }
  } else {
    // Spread: re-split among all except jowa
    const baseShares = splitEqual(total, withoutJowa)
    for (const id of all) {
      skipJowa[id] = id === jowaId ? 0 : (baseShares[id] ?? 0)
    }
  }

  // skipBoth: libre + jowa excluded — treater absorbs, jowa = 0
  const skipBoth: Record<string, Centavo> = {}
  for (const id of all) {
    if (id === jowaId) {
      skipBoth[id] = 0
    } else if (id === treaterId) {
      skipBoth[id] = total
    } else {
      skipBoth[id] = 0
    }
  }

  return { allIn, skipTreater, skipJowa, skipBoth }
}
