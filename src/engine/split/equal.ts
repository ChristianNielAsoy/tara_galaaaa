import type { Centavo } from '../types'

// Splits total equally among ids. Last person in the array absorbs any remainder.
export function splitEqual(
  totalCentavos: Centavo,
  ids: string[]
): Record<string, Centavo> {
  if (ids.length === 0) return {}
  const base = Math.trunc(totalCentavos / ids.length)
  const remainder = totalCentavos - base * ids.length
  const result: Record<string, Centavo> = {}
  for (const id of ids) result[id] = base
  result[ids[ids.length - 1]!] = (result[ids[ids.length - 1]!] ?? 0) + remainder
  return result
}
