import type { BillLine, Centavo } from '../types'

// Treater pays for everyone. Treater's shareCentavos = full amount (they paid it as a gift).
// Others owe 0. Net for treater on this line = 0 (share - paid = 0).
export function applyLibre(
  line: BillLine
): Record<string, { share: Centavo; paid: Centavo }> {
  const result: Record<string, { share: Centavo; paid: Centavo }> = {}
  for (const id of line.participants) {
    if (id === line.treaterId) {
      result[id] = { share: line.amountCentavos, paid: line.amountCentavos }
    } else {
      result[id] = { share: 0, paid: 0 }
    }
  }
  // Ensure treater is always present even if omitted from participants
  if (line.treaterId && !result[line.treaterId]) {
    result[line.treaterId] = {
      share: line.amountCentavos,
      paid: line.amountCentavos
    }
  }
  return result
}
