import { describe, it, expect } from 'vitest'
import { splitEqual } from '../split/equal'
import { validateCustom } from '../split/custom'
import { splitWeighted } from '../split/weighted'
import { splitByItem } from '../split/item'
import { applyLibre } from '../split/libre'
import { applyExclusions } from '../split/exclusion'
import type { BillLine } from '../types'

const baseLine = (): BillLine => ({
  id: 'l1',
  description: 'test',
  amountCentavos: 48000,
  mode: 'equal',
  participants: ['bea', 'migs', 'pia', 'kat'],
  skipOverflow: 'spread',
})

describe('splitEqual', () => {
  it('splits evenly', () => {
    const r = splitEqual(40000, ['a', 'b', 'c', 'd'])
    expect(Object.values(r).every((v) => v === 10000)).toBe(true)
    expect(Object.values(r).reduce((a, b) => a + b, 0)).toBe(40000)
  })

  it('last person absorbs remainder', () => {
    const r = splitEqual(10, ['a', 'b', 'c'])
    // 10 / 3 = 3 each, remainder 1 → last gets 4
    expect(r['a']).toBe(3)
    expect(r['b']).toBe(3)
    expect(r['c']).toBe(4)
    expect(r['a']! + r['b']! + r['c']!).toBe(10)
  })

  it('handles single person', () => {
    expect(splitEqual(99999, ['solo'])).toEqual({ solo: 99999 })
  })
})

describe('validateCustom', () => {
  it('passes when shares sum to total', () => {
    expect(validateCustom({ a: 100, b: 200 }, 300)).toBeNull()
  })

  it('fails when shares do not sum to total', () => {
    expect(validateCustom({ a: 100, b: 100 }, 300)).not.toBeNull()
  })
})

describe('splitWeighted', () => {
  it('splits proportionally', () => {
    // 2:1:1 ratio over 400
    const r = splitWeighted(40000, { a: 2, b: 1, c: 1 })
    expect(r['a']).toBe(20000)
    expect(r['b']).toBe(10000)
    expect(r['c']).toBe(10000)
    expect(r['a']! + r['b']! + r['c']!).toBe(40000)
  })

  it('last person absorbs remainder', () => {
    const r = splitWeighted(10, { a: 1, b: 1, c: 1 })
    expect(r['a']! + r['b']! + r['c']!).toBe(10)
  })
})

describe('splitByItem', () => {
  it('assigns by quantity', () => {
    const line: BillLine = {
      ...baseLine(),
      mode: 'item',
      amountCentavos: 36000,
      quantity: 3,
      assignments: { bea: 1, migs: 2 },
    }
    const r = splitByItem(line)
    // unitCost = 36000/3 = 12000; bea=12000, migs=24000
    // remainder goes to last in assignments
    expect(r['bea']! + r['migs']!).toBe(36000)
    expect(r['pia']).toBe(0)
    expect(r['kat']).toBe(0)
  })
})

describe('applyLibre', () => {
  it('treater pays full; others owe 0', () => {
    const line: BillLine = { ...baseLine(), mode: 'libre', treaterId: 'bea' }
    const r = applyLibre(line)
    expect(r['bea']).toEqual({ share: 48000, paid: 48000 })
    expect(r['migs']).toEqual({ share: 0, paid: 0 })
    expect(r['pia']).toEqual({ share: 0, paid: 0 })
    expect(r['kat']).toEqual({ share: 0, paid: 0 })
  })
})

describe('applyExclusions (spread)', () => {
  it('excludes skipIds and splits among remaining', () => {
    const line: BillLine = {
      ...baseLine(),
      mode: 'exclusion',
      skipIds: ['bea'],
      skipOverflow: 'spread',
    }
    const r = applyExclusions(line)
    expect(r['bea']).toBe(0)
    // 48000 / 3 = 16000 each
    expect(r['migs']).toBe(16000)
    expect(r['pia']).toBe(16000)
    expect(r['kat']).toBe(16000)
  })
})

describe('applyExclusions (partner)', () => {
  it('gives skipped share to partner', () => {
    // 4 people, 48000 → each would get 12000
    // skip bea, bea's partner = kat
    const line: BillLine = {
      ...baseLine(),
      mode: 'exclusion',
      skipIds: ['bea'],
      skipOverflow: 'partner',
      partnerMap: { bea: 'kat' },
    }
    const r = applyExclusions(line)
    expect(r['bea']).toBe(0)
    expect(r['migs']).toBe(12000)
    expect(r['pia']).toBe(12000)
    expect(r['kat']).toBe(24000) // own 12000 + bea's 12000
    expect(r['bea']! + r['migs']! + r['pia']! + r['kat']!).toBe(48000)
  })
})
