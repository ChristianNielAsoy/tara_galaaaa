import { describe, it, expect } from 'vitest'
import { compareSkips } from '../skipCompare'
import type { BillLine } from '../types'

const line = (): BillLine => ({
  id: 'l1',
  description: 'Sisig',
  amountCentavos: 36000,
  mode: 'libre',
  participants: ['bea', 'migs', 'pia', 'kat'],
  treaterId: 'bea',
  skipOverflow: 'spread'
})

describe('compareSkips', () => {
  const result = compareSkips(line(), 'bea', 'migs')

  it('all 4 scenarios sum to the same total', () => {
    const sum = (r: Record<string, number>) =>
      Object.values(r).reduce((a, b) => a + b, 0)
    expect(sum(result.allIn)).toBe(36000)
    expect(sum(result.skipTreater)).toBe(36000)
    expect(sum(result.skipJowa)).toBe(36000)
    expect(sum(result.skipBoth)).toBe(36000)
  })

  it('allIn: splits equally among all 4', () => {
    expect(result.allIn['bea']).toBe(9000)
    expect(result.allIn['migs']).toBe(9000)
    expect(result.allIn['pia']).toBe(9000)
    expect(result.allIn['kat']).toBe(9000)
  })

  it('skipTreater: treater absorbs all, others 0', () => {
    expect(result.skipTreater['bea']).toBe(36000)
    expect(result.skipTreater['migs']).toBe(0)
    expect(result.skipTreater['pia']).toBe(0)
    expect(result.skipTreater['kat']).toBe(0)
  })

  it('skipJowa: jowa (migs) excluded, rest split equally', () => {
    expect(result.skipJowa['migs']).toBe(0)
    // 36000 / 3 = 12000 each for bea, pia, kat
    expect(result.skipJowa['bea']).toBe(12000)
    expect(result.skipJowa['pia']).toBe(12000)
    expect(result.skipJowa['kat']).toBe(12000)
  })

  it('skipBoth: treater absorbs, jowa 0, others 0', () => {
    expect(result.skipBoth['bea']).toBe(36000) // treater
    expect(result.skipBoth['migs']).toBe(0) // jowa
    expect(result.skipBoth['pia']).toBe(0)
    expect(result.skipBoth['kat']).toBe(0)
  })
})

describe('compareSkips with partner', () => {
  it('partner mode: jowa=0, partner covers jowa share from allIn', () => {
    const result = compareSkips(line(), 'bea', 'migs', 'pia')
    // allIn: each 9000; migs=0, pia=9000+9000=18000, bea=9000, kat=9000
    expect(result.skipJowa['migs']).toBe(0)
    expect(result.skipJowa['pia']).toBe(18000)
    expect(result.skipJowa['bea']).toBe(9000)
    expect(result.skipJowa['kat']).toBe(9000)
    const sum = Object.values(result.skipJowa).reduce((a, b) => a + b, 0)
    expect(sum).toBe(36000)
  })
})
