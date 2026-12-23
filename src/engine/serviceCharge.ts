import type { Centavo } from './types'

// Distributes a service charge / tax / tip proportionally to each person's subtotal.
// subtotals: { profileId: centavos } — their item-level share before SC.
// Returns additional centavos per person (integers). Last person absorbs remainder.
export function applyProportional(
  chargeCentavos: Centavo,
  subtotals: Record<string, Centavo>
): Record<string, Centavo> {
  const ids = Object.keys(subtotals)
  if (ids.length === 0 || chargeCentavos === 0)
    return Object.fromEntries(ids.map(id => [id, 0]))

  const total = Object.values(subtotals).reduce((a, b) => a + b, 0)
  if (total === 0) {
    // No subtotal basis — split equally
    const base = Math.trunc(chargeCentavos / ids.length)
    const result: Record<string, Centavo> = {}
    for (const id of ids) result[id] = base
    result[ids[ids.length - 1]!] =
      (result[ids[ids.length - 1]!] ?? 0) + (chargeCentavos - base * ids.length)
    return result
  }

  const result: Record<string, Centavo> = {}
  let allocated = 0
  for (let i = 0; i < ids.length - 1; i++) {
    const id = ids[i]!
    const share = Math.trunc((chargeCentavos * (subtotals[id] ?? 0)) / total)
    result[id] = share
    allocated += share
  }
  const lastId = ids[ids.length - 1]!
  result[lastId] = chargeCentavos - allocated
  return result
}
