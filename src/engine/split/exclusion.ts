import type { BillLine, Centavo } from '../types'
import { splitEqual } from './equal'

// Removes skipIds from sharing.
// spread: total re-split equally among non-skipped participants only.
// partner: use full equal split, then move each skipped person's share to their partner.
export function applyExclusions(line: BillLine): Record<string, Centavo> {
  const skipIds = new Set(line.skipIds ?? [])
  const result: Record<string, Centavo> = {}

  for (const id of line.participants) result[id] = 0

  if (line.skipOverflow === 'partner' && line.partnerMap) {
    const fullEqual = splitEqual(line.amountCentavos, line.participants)
    for (const id of line.participants) result[id] = fullEqual[id] ?? 0
    for (const skippedId of skipIds) {
      const partnerId = line.partnerMap[skippedId]
      const skippedShare = result[skippedId] ?? 0
      result[skippedId] = 0
      if (partnerId && result[partnerId] !== undefined) {
        result[partnerId] = (result[partnerId] ?? 0) + skippedShare
      }
    }
  } else {
    // spread: re-split among active only
    const active = line.participants.filter((id) => !skipIds.has(id))
    if (active.length > 0) {
      const activeShares = splitEqual(line.amountCentavos, active)
      for (const [id, share] of Object.entries(activeShares)) result[id] = share
    }
  }

  return result
}
