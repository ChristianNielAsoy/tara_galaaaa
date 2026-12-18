import type { Centavo } from '../types'

// Splits total proportionally by weights. Last entry absorbs remainder.
export function splitWeighted(
  totalCentavos: Centavo,
  weights: Record<string, number>,
): Record<string, Centavo> {
  const ids = Object.keys(weights)
  if (ids.length === 0) return {}
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0)
  if (totalWeight === 0) return {}

  const result: Record<string, Centavo> = {}
  let allocated = 0
  for (let i = 0; i < ids.length - 1; i++) {
    const id = ids[i]!
    const share = Math.trunc((totalCentavos * weights[id]!) / totalWeight)
    result[id] = share
    allocated += share
  }
  // Last person absorbs remainder to guarantee sum equals total
  const lastId = ids[ids.length - 1]!
  result[lastId] = totalCentavos - allocated
  return result
}
