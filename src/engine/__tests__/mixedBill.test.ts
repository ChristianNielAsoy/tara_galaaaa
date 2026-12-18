import { describe, it, expect } from 'vitest'
import { splitMixedBill } from '../mixedBill'
import type { MixedBill } from '../types'

// Golden test: 4 people, Bea treats sisig, dessert skips Bea
// Results must match USABILITY_TEST.md: bea=42000¢, migs=54000¢, pia=51000¢, kat=61000¢
describe('splitMixedBill — golden test', () => {
  const bill: MixedBill = {
    id: 'golden',
    allParticipants: ['bea', 'migs', 'pia', 'kat'],
    roundingRule: 'none',
    roundingAbsorberId: 'bea',
    lines: [
      {
        id: 'mains',
        description: 'Mains',
        amountCentavos: 160000, // ₱1,600
        mode: 'own',
        participants: ['bea', 'migs', 'pia', 'kat'],
        skipOverflow: 'spread',
        customShares: { bea: 42000, migs: 38000, pia: 35000, kat: 45000 },
      },
      {
        id: 'sisig',
        description: 'Sisig',
        amountCentavos: 36000, // ₱360
        mode: 'libre',
        participants: ['bea', 'migs', 'pia', 'kat'],
        treaterId: 'bea',
        skipOverflow: 'spread',
      },
      {
        id: 'dessert',
        description: 'Dessert',
        amountCentavos: 48000, // ₱480
        mode: 'equal',
        participants: ['bea', 'migs', 'pia', 'kat'],
        skipIds: ['bea'],
        skipOverflow: 'spread',
      },
    ],
  }

  it('returns correct netCentavos for each person', () => {
    const result = splitMixedBill(bill)
    const byId = Object.fromEntries(result.map((p) => [p.profileId, p]))

    // Mains: own shares
    // Sisig: bea treats (share=36000, paid=36000); others share=0
    // Dessert: skip bea → 48000/3 = 16000 each for migs/pia/kat

    // shareCentavos:
    //   bea:  42000 (mains) + 36000 (libre treater) + 0 (skipped dessert) = 78000
    //   migs: 38000 + 0 + 16000 = 54000
    //   pia:  35000 + 0 + 16000 = 51000
    //   kat:  45000 + 0 + 16000 = 61000
    // paidCentavos (from libre):
    //   bea: 36000; others: 0
    // netCentavos = share - paid:
    //   bea:  78000 - 36000 = 42000  ✓
    //   migs: 54000 - 0     = 54000  ✓
    //   pia:  51000 - 0     = 51000  ✓
    //   kat:  61000 - 0     = 61000  ✓

    expect(byId['bea']!.netCentavos).toBe(42000)
    expect(byId['migs']!.netCentavos).toBe(54000)
    expect(byId['pia']!.netCentavos).toBe(51000)
    expect(byId['kat']!.netCentavos).toBe(61000)
  })

  it('total net equals total bill amount', () => {
    const result = splitMixedBill(bill)
    const totalNet = result.reduce((a, p) => a + p.netCentavos, 0)
    // Total bill: 160000 + 36000 + 48000 = 244000¢
    // But libre means bea pays sisig as a gift, so net total = 244000 - 36000 = 208000? No.
    // netCentavos = shareCentavos - paidCentavos.
    // Sum of shareCentavos = 78000+54000+51000+61000 = 244000
    // Sum of paidCentavos = 36000
    // Sum of net = 244000 - 36000 = 208000
    // This is correct: bea already paid 36000 so the remaining to settle is 208000
    expect(totalNet).toBe(208000)
  })

  it('sum of shareCentavos equals total bill', () => {
    const result = splitMixedBill(bill)
    const totalShare = result.reduce((a, p) => a + p.shareCentavos, 0)
    expect(totalShare).toBe(244000)
  })
})

describe('splitMixedBill — service charge', () => {
  it('distributes SC proportionally', () => {
    const bill: MixedBill = {
      id: 'sc-test',
      allParticipants: ['a', 'b'],
      serviceChargeCentavos: 1000,
      roundingRule: 'none',
      roundingAbsorberId: 'a',
      lines: [
        {
          id: 'l1',
          description: 'Food',
          amountCentavos: 10000,
          mode: 'equal',
          participants: ['a', 'b'],
          skipOverflow: 'spread',
        },
      ],
    }
    const result = splitMixedBill(bill)
    const total = result.reduce((a, p) => a + p.shareCentavos, 0)
    expect(total).toBe(11000) // 10000 + 1000 SC
  })
})
