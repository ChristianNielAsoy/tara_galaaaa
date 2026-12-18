import type { Centavo } from '../types'

export function validateCustom(
  shares: Record<string, Centavo>,
  totalCentavos: Centavo,
): string | null {
  const sum = Object.values(shares).reduce((a, b) => a + b, 0)
  if (sum !== totalCentavos) {
    return `Shares sum to ${sum}¢ but total is ${totalCentavos}¢`
  }
  return null
}
