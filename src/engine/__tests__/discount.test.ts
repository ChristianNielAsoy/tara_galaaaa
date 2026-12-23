import { describe, it, expect } from 'vitest'
import { applySeniorPWD, applyVoucher } from '../discount'
import { splitMixedBill } from '../mixedBill'
import type { MixedBill } from '../types'

// ── applySeniorPWD unit tests ──────────────────────────────────────────────

describe('applySeniorPWD', () => {
  it('returns 20% of the share, integer-truncated', () => {
    expect(applySeniorPWD(10000)).toBe(2000) // ₱100 → ₱20 discount
    expect(applySeniorPWD(12345)).toBe(2469) // trunc(12345 * 0.2) = 2469
    expect(applySeniorPWD(0)).toBe(0)
  })

  it('never returns a non-integer', () => {
    const result = applySeniorPWD(10001)
    expect(Number.isInteger(result)).toBe(true)
  })
})

// ── applyVoucher unit tests ────────────────────────────────────────────────

describe('applyVoucher — targeted', () => {
  it('discounts the target person only', () => {
    const shares = { a: 10000, b: 10000, c: 10000 }
    const result = applyVoucher(shares, 5000, 'b')
    expect(result).toEqual({ a: 0, b: 5000, c: 0 })
  })

  it('caps discount at the target person’s share', () => {
    const shares = { a: 10000, b: 3000 }
    const result = applyVoucher(shares, 5000, 'b')
    expect(result.b).toBe(3000)
  })
})

describe('applyVoucher — spread', () => {
  it('spreads proportionally when no target is given', () => {
    const shares = { a: 10000, b: 20000, c: 30000 } // total 60000
    const result = applyVoucher(shares, 6000) // 10% of total
    // a: trunc(6000 * 10000/60000) = 1000
    // b: trunc(6000 * 20000/60000) = 2000
    // c: 6000 - 1000 - 2000 = 3000 (remainder absorbs rounding)
    expect(result).toEqual({ a: 1000, b: 2000, c: 3000 })
  })

  it('preserves total voucher amount exactly (no rounding leak)', () => {
    const shares = { a: 1000, b: 1000, c: 1000 }
    const result = applyVoucher(shares, 100)
    const total = Object.values(result).reduce((s, v) => s + v, 0)
    expect(total).toBe(100)
  })

  it('returns zeros when all shares are zero', () => {
    const shares = { a: 0, b: 0 }
    const result = applyVoucher(shares, 5000)
    expect(result).toEqual({ a: 0, b: 0 })
  })
})

// ── splitMixedBill integration — voucher pipeline ──────────────────────────

describe('splitMixedBill — voucher wiring', () => {
  it('applies a ₱100 voucher to one person after the main split', () => {
    const bill: MixedBill = {
      id: 'voucher-test',
      allParticipants: ['a', 'b', 'c'],
      voucherCentavos: 10000,
      voucherTargetId: 'a',
      roundingRule: 'none',
      roundingAbsorberId: 'a',
      lines: [
        {
          id: 'l1',
          description: 'Dinner',
          amountCentavos: 30000, // ₱300 split equally → ₱100 each
          mode: 'equal',
          participants: ['a', 'b', 'c'],
          skipOverflow: 'spread'
        }
      ]
    }

    const result = splitMixedBill(bill)
    const byId = Object.fromEntries(result.map(p => [p.profileId, p]))
    // a gets 10000 - 10000 voucher = 0 share; others untouched at 10000
    expect(byId['a']!.shareCentavos).toBe(0)
    expect(byId['b']!.shareCentavos).toBe(10000)
    expect(byId['c']!.shareCentavos).toBe(10000)
  })

  it('spreads the voucher across everyone when no target is given', () => {
    const bill: MixedBill = {
      id: 'voucher-spread',
      allParticipants: ['a', 'b'],
      voucherCentavos: 4000,
      roundingRule: 'none',
      roundingAbsorberId: 'a',
      lines: [
        {
          id: 'l1',
          description: 'Food',
          amountCentavos: 20000,
          mode: 'equal',
          participants: ['a', 'b'],
          skipOverflow: 'spread'
        }
      ]
    }

    const result = splitMixedBill(bill)
    const total = result.reduce((s, p) => s + p.shareCentavos, 0)
    expect(total).toBe(16000) // 20000 bill - 4000 voucher
  })

  it('does nothing when voucherCentavos is zero or undefined', () => {
    const bill: MixedBill = {
      id: 'no-voucher',
      allParticipants: ['a', 'b'],
      roundingRule: 'none',
      roundingAbsorberId: 'a',
      lines: [
        {
          id: 'l1',
          description: 'Food',
          amountCentavos: 20000,
          mode: 'equal',
          participants: ['a', 'b'],
          skipOverflow: 'spread'
        }
      ]
    }

    const result = splitMixedBill(bill)
    const total = result.reduce((s, p) => s + p.shareCentavos, 0)
    expect(total).toBe(20000)
  })
})

// ── splitMixedBill integration — senior/PWD pipeline ───────────────────────

describe('splitMixedBill — senior/PWD wiring', () => {
  it('applies 20% off to listed members only', () => {
    const bill: MixedBill = {
      id: 'pwd-test',
      allParticipants: ['a', 'b', 'c'],
      seniorPWDIds: ['b'],
      roundingRule: 'none',
      roundingAbsorberId: 'a',
      lines: [
        {
          id: 'l1',
          description: 'Food',
          amountCentavos: 30000, // ₱100 each
          mode: 'equal',
          participants: ['a', 'b', 'c'],
          skipOverflow: 'spread'
        }
      ]
    }

    const result = splitMixedBill(bill)
    const byId = Object.fromEntries(result.map(p => [p.profileId, p]))
    expect(byId['a']!.shareCentavos).toBe(10000)
    expect(byId['b']!.shareCentavos).toBe(8000) // 10000 - 20%
    expect(byId['c']!.shareCentavos).toBe(10000)
  })

  it('does not reduce the others’ shares (discount comes out of merchant, not peers)', () => {
    const bill: MixedBill = {
      id: 'pwd-isolated',
      allParticipants: ['a', 'b'],
      seniorPWDIds: ['a'],
      roundingRule: 'none',
      roundingAbsorberId: 'a',
      lines: [
        {
          id: 'l1',
          description: 'Food',
          amountCentavos: 20000,
          mode: 'equal',
          participants: ['a', 'b'],
          skipOverflow: 'spread'
        }
      ]
    }

    const result = splitMixedBill(bill)
    const byId = Object.fromEntries(result.map(p => [p.profileId, p]))
    expect(byId['a']!.shareCentavos).toBe(8000) // 10000 - 2000
    expect(byId['b']!.shareCentavos).toBe(10000) // unchanged
  })

  it('supports multiple senior/PWD members', () => {
    const bill: MixedBill = {
      id: 'pwd-multi',
      allParticipants: ['a', 'b', 'c'],
      seniorPWDIds: ['a', 'c'],
      roundingRule: 'none',
      roundingAbsorberId: 'a',
      lines: [
        {
          id: 'l1',
          description: 'Food',
          amountCentavos: 30000,
          mode: 'equal',
          participants: ['a', 'b', 'c'],
          skipOverflow: 'spread'
        }
      ]
    }

    const result = splitMixedBill(bill)
    const byId = Object.fromEntries(result.map(p => [p.profileId, p]))
    expect(byId['a']!.shareCentavos).toBe(8000)
    expect(byId['b']!.shareCentavos).toBe(10000)
    expect(byId['c']!.shareCentavos).toBe(8000)
  })
})

// ── Combined pipeline (senior/PWD then voucher) ────────────────────────────

describe('splitMixedBill — senior/PWD + voucher combined', () => {
  it('applies senior/PWD before the voucher, so voucher works on discounted share', () => {
    const bill: MixedBill = {
      id: 'combined',
      allParticipants: ['a', 'b'],
      seniorPWDIds: ['a'],
      voucherCentavos: 1000,
      voucherTargetId: 'a',
      roundingRule: 'none',
      roundingAbsorberId: 'b',
      lines: [
        {
          id: 'l1',
          description: 'Food',
          amountCentavos: 20000, // ₱100 each
          mode: 'equal',
          participants: ['a', 'b'],
          skipOverflow: 'spread'
        }
      ]
    }

    const result = splitMixedBill(bill)
    const byId = Object.fromEntries(result.map(p => [p.profileId, p]))
    // a: 10000 - 2000 (PWD) - 1000 (voucher) = 7000
    expect(byId['a']!.shareCentavos).toBe(7000)
    expect(byId['b']!.shareCentavos).toBe(10000)
  })
})
