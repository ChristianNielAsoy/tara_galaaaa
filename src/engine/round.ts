import type { Centavo } from './types'

export function roundTo1(c: Centavo): Centavo {
  return Math.round(c / 100) * 100
}

export function roundTo5(c: Centavo): Centavo {
  return Math.round(c / 500) * 500
}

// Distribute total across ids; absorber receives any leftover centavos.
// Always returns integer centavos. ids must be non-empty.
export function distributeRemainder(
  totalCentavos: Centavo,
  ids: string[],
  absorberId: string
): Record<string, Centavo> {
  const base = Math.trunc(totalCentavos / ids.length)
  const remainder = totalCentavos - base * ids.length
  const result: Record<string, Centavo> = {}
  for (const id of ids) {
    result[id] = base
  }
  if (remainder !== 0 && ids.includes(absorberId)) {
    result[absorberId] = (result[absorberId] ?? 0) + remainder
  } else if (remainder !== 0) {
    // absorber not in list — last person takes it
    result[ids[ids.length - 1]!] =
      (result[ids[ids.length - 1]!] ?? 0) + remainder
  }
  return result
}
