import type { BillLine, Centavo } from '../types'

// Assigns cost proportional to quantity taken. Supports partial quantities.
// assignments[profileId] = quantity taken; line.quantity = total units.
export function splitByItem(line: BillLine): Record<string, Centavo> {
  const { amountCentavos, quantity = 1, assignments = {}, participants } = line
  if (quantity <= 0) return Object.fromEntries(participants.map((id) => [id, 0]))

  const unitCentavos = amountCentavos / quantity // kept as float for intermediate calc
  const result: Record<string, Centavo> = {}
  let allocated = 0
  const ids = Object.keys(assignments)

  for (let i = 0; i < ids.length - 1; i++) {
    const id = ids[i]!
    const share = Math.trunc(unitCentavos * assignments[id]!)
    result[id] = share
    allocated += share
  }
  if (ids.length > 0) {
    const lastId = ids[ids.length - 1]!
    result[lastId] = amountCentavos - allocated
  }

  // Participants not in assignments get 0
  for (const id of participants) {
    if (!(id in result)) result[id] = 0
  }
  return result
}
