import type { Centavo } from './types'

// Senior / PWD 20% discount on that person's share only.
export function applySeniorPWD(shareCentavos: Centavo): Centavo {
  return Math.trunc(shareCentavos * 0.2)
}

// Voucher: subtract from one person's share (or spread across all if targetId is null/undefined).
// Returns discount centavos per person.
export function applyVoucher(
  shares: Record<string, Centavo>,
  voucherCentavos: Centavo,
  targetId?: string | null
): Record<string, Centavo> {
  const ids = Object.keys(shares)
  const result: Record<string, Centavo> = Object.fromEntries(
    ids.map(id => [id, 0])
  )

  if (targetId && shares[targetId] !== undefined) {
    result[targetId] = Math.min(voucherCentavos, shares[targetId])
  } else {
    // Spread proportionally
    const total = Object.values(shares).reduce((a, b) => a + b, 0)
    if (total === 0) return result
    let allocated = 0
    for (let i = 0; i < ids.length - 1; i++) {
      const id = ids[i]!
      const disc = Math.trunc((voucherCentavos * (shares[id] ?? 0)) / total)
      result[id] = disc
      allocated += disc
    }
    const lastId = ids[ids.length - 1]!
    result[lastId] = voucherCentavos - allocated
  }
  return result
}
