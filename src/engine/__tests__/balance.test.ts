import { describe, it, expect } from 'vitest'
import { netBalances, minTransfers } from '../balance'
import type { PersonShare } from '../types'

describe('netBalances', () => {
  it('positive balance = owed to person; negative = owes', () => {
    const shares: PersonShare[] = [
      {
        profileId: 'bea',
        shareCentavos: 42000,
        paidCentavos: 42000 + 36000,
        netCentavos: 0,
        bakit: ''
      },
      {
        profileId: 'migs',
        shareCentavos: 54000,
        paidCentavos: 0,
        netCentavos: 0,
        bakit: ''
      },
      {
        profileId: 'pia',
        shareCentavos: 51000,
        paidCentavos: 0,
        netCentavos: 0,
        bakit: ''
      },
      {
        profileId: 'kat',
        shareCentavos: 61000,
        paidCentavos: 0,
        netCentavos: 0,
        bakit: ''
      }
    ]
    const balances = netBalances(shares)
    // bea: paid 78000, share 42000 → balance +36000 (others owe bea)
    expect(balances['bea']).toBe(36000)
    // migs: paid 0, share 54000 → -54000
    expect(balances['migs']).toBe(-54000)
    expect(balances['pia']).toBe(-51000)
    expect(balances['kat']).toBe(-61000)
  })
})

describe('minTransfers', () => {
  it('settles with fewest transfers', () => {
    // A owes 100, B is owed 100 → 1 transfer
    const result = minTransfers({ A: -10000, B: 10000 })
    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({ fromId: 'A', toId: 'B', amountCentavos: 10000 })
  })

  it('handles 3 people', () => {
    // A owes 100, B owes 50, C is owed 150
    const result = minTransfers({ A: -10000, B: -5000, C: 15000 })
    const total = result.reduce((a, s) => a + s.amountCentavos, 0)
    expect(total).toBe(15000) // all debts cleared
    expect(result.every(s => s.toId === 'C')).toBe(true)
  })

  it('sum of all transfers clears all debts (balanced scenario)', () => {
    // Bea paid for the whole group meal (244000¢), share is 78000¢ → bea is owed 166000¢
    // others owe their shares
    const balances = { bea: 166000, migs: -54000, pia: -51000, kat: -61000 }
    // sum = 166000 - 54000 - 51000 - 61000 = 0 ✓
    const result = minTransfers(balances)
    const owed: Record<string, number> = { ...balances }
    for (const s of result) {
      owed[s.fromId] = (owed[s.fromId] ?? 0) + s.amountCentavos
      owed[s.toId] = (owed[s.toId] ?? 0) - s.amountCentavos
    }
    for (const v of Object.values(owed)) expect(v).toBe(0)
  })
})
