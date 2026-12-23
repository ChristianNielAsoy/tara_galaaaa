import { describe, it, expect } from 'vitest'
import { suggestOrder } from '../maps/suggestOrder'
import type { Stop } from '../maps/types'

// Deterministic 1D "legs" callback — travel cost = |a.lng - b.lng| so we
// can reason about the best permutation without coordinate math.
const legs1D = (a: Stop, b: Stop) => Math.abs(a.lng - b.lng)

function free(id: string, lng: number): Stop {
  return { id, lat: 0, lng, isFixed: false }
}
function fixed(id: string, lng: number): Stop {
  return { id, lat: 0, lng, isFixed: true }
}

describe('suggestOrder', () => {
  it('returns the list unchanged with 0, 1 or 2 stops', () => {
    expect(suggestOrder([], legs1D).order).toEqual([])
    const one = [free('a', 0)]
    expect(suggestOrder(one, legs1D).order).toEqual(one)
    const two = [free('a', 0), free('b', 5)]
    expect(suggestOrder(two, legs1D).order).toEqual(two)
  })

  it('reorders free stops to minimise travel', () => {
    // User's plan: 0 -> 10 -> 5 -> 15 (cost 10+5+10 = 25)
    // Best: 0 -> 5 -> 10 -> 15 (cost 15)
    const stops = [free('a', 0), free('b', 10), free('c', 5), free('d', 15)]
    const { order, savedSeconds } = suggestOrder(stops, legs1D)
    expect(order.map(s => s.id)).toEqual(['a', 'c', 'b', 'd'])
    expect(savedSeconds).toBe(10)
  })

  it('never moves fixed-time stops', () => {
    // The 4 PM boat (fixed) stays second. Free stops around it can reorder.
    const stops = [
      free('breakfast', 0),
      fixed('boat', 10),
      free('viewpoint', 5),
      free('dinner', 15)
    ]
    const { order } = suggestOrder(stops, legs1D)
    expect(order[1]!.id).toBe('boat') // boat still in position 1
    expect(order.length).toBe(stops.length)
  })

  it('returns savedSeconds = 0 when the input order is already optimal', () => {
    const stops = [free('a', 0), free('b', 5), free('c', 10), free('d', 15)]
    const { order, savedSeconds } = suggestOrder(stops, legs1D)
    expect(order.map(s => s.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(savedSeconds).toBe(0)
  })

  it('handles 7+ free stops via nearest-neighbour (no crash, still saves time)', () => {
    // 8 free stops scrambled.
    const stops = [
      free('a', 0),
      free('b', 90),
      free('c', 10),
      free('d', 80),
      free('e', 20),
      free('f', 70),
      free('g', 30),
      free('h', 60)
    ]
    const originalCost = stops
      .slice(1)
      .reduce((s, p, i) => s + Math.abs(p.lng - stops[i]!.lng), 0)
    const { order, savedSeconds } = suggestOrder(stops, legs1D)
    const newCost = order
      .slice(1)
      .reduce((s, p, i) => s + Math.abs(p.lng - order[i]!.lng), 0)
    expect(order.length).toBe(8)
    expect(newCost).toBeLessThanOrEqual(originalCost)
    expect(savedSeconds).toBeGreaterThan(0)
  })

  it('preserves fixed stops across multiple segments', () => {
    const stops = [
      free('a', 0),
      fixed('m', 50),
      free('b', 20),
      free('c', 40),
      fixed('n', 100),
      free('d', 80)
    ]
    const { order } = suggestOrder(stops, legs1D)
    const fixedPositions = order
      .map((s, i) => (s.isFixed ? [s.id, i] : null))
      .filter((x): x is [string, number] => x !== null)
    // m (index 1) and n (index 4) stay put.
    expect(fixedPositions).toEqual([
      ['m', 1],
      ['n', 4]
    ])
  })
})
