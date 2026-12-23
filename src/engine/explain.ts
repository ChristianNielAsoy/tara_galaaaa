import type { BillLine, Centavo } from './types'

function peso(c: Centavo): string {
  return `₱${(c / 100).toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}

// Returns a human-readable explanation of how a person's share was computed.
export function bakit(
  line: BillLine,
  profileId: string,
  shareCentavos: Centavo
): string {
  const n = line.participants.length
  const names = line.participants.join(', ')

  switch (line.mode) {
    case 'libre':
      if (profileId === line.treaterId) {
        return `Treated everyone (${peso(line.amountCentavos)} paid, ${peso(0)} owed back)`
      }
      return `Treated by ${line.treaterId ?? 'treater'} — ${peso(0)}`

    case 'equal': {
      const active = line.participants.filter(
        id => !(line.skipIds ?? []).includes(id)
      )
      return `${peso(line.amountCentavos)} ÷ ${active.length} (${active.join(', ')}) = ${peso(shareCentavos)}`
    }

    case 'own':
      return `Own item — ${peso(shareCentavos)}`

    case 'custom':
      return `Custom split — ${peso(shareCentavos)}`

    case 'shares': {
      const weight = line.customShares?.[profileId] ?? 0
      const totalWeight = Object.values(line.customShares ?? {}).reduce(
        (a, b) => a + b,
        0
      )
      return `${weight} of ${totalWeight} shares = ${peso(shareCentavos)}`
    }

    case 'item': {
      const qty = line.assignments?.[profileId] ?? 0
      const total = line.quantity ?? 1
      return `${qty} of ${total} items × ${peso(line.amountCentavos)} = ${peso(shareCentavos)}`
    }

    case 'kontri':
      return `Voluntary kontri — ${peso(shareCentavos)}`

    case 'exclusion': {
      const active = line.participants.filter(
        id => !(line.skipIds ?? []).includes(id)
      )
      return `${peso(line.amountCentavos)} ÷ ${active.length} (${active.join(', ')}) = ${peso(shareCentavos)}`
    }

    default:
      return `${peso(shareCentavos)} (${line.mode})`
  }

  void n
  void names // suppress unused warnings for future use
}
