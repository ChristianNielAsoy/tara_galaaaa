import { describe, it, expect } from 'vitest'
import { roundTo1, roundTo5, distributeRemainder } from '../round'

describe('roundTo1', () => {
  it('rounds to nearest ₱1 (100¢)', () => {
    expect(roundTo1(150)).toBe(200)
    expect(roundTo1(149)).toBe(100)
    expect(roundTo1(100)).toBe(100)
    expect(roundTo1(0)).toBe(0)
  })
})

describe('roundTo5', () => {
  it('rounds to nearest ₱5 (500¢)', () => {
    expect(roundTo5(750)).toBe(1000)
    expect(roundTo5(749)).toBe(500)
    expect(roundTo5(500)).toBe(500)
  })
})

describe('distributeRemainder', () => {
  it('distributes evenly when no remainder', () => {
    const result = distributeRemainder(300, ['a', 'b', 'c'], 'a')
    expect(result).toEqual({ a: 100, b: 100, c: 100 })
  })

  it('gives remainder to absorber', () => {
    const result = distributeRemainder(100, ['a', 'b', 'c'], 'b')
    // 100 / 3 = 33 base, remainder = 1
    expect(result['a']).toBe(33)
    expect(result['b']).toBe(34) // absorber
    expect(result['c']).toBe(33)
    expect(result['a']! + result['b']! + result['c']!).toBe(100)
  })

  it('gives remainder to last person when absorber not in list', () => {
    const result = distributeRemainder(100, ['a', 'b'], 'z')
    expect(result['a']! + result['b']!).toBe(100)
    expect(result['b']).toBe(50 + (100 - 50 * 2)) // last absorbs remainder = 0 here
  })
})
