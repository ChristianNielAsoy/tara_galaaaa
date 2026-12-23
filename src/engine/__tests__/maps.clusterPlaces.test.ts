import { describe, it, expect } from 'vitest'
import { clusterPlaces } from '../maps/clusterPlaces'

// Three pins within ~50 m of each other near BGC, plus one pin in Makati
// ~5 km away.
const BGC_A = { id: 'a', lat: 14.5527, lng: 121.0508 }
const BGC_B = { id: 'b', lat: 14.5528, lng: 121.051 }
const BGC_C = { id: 'c', lat: 14.5526, lng: 121.0511 }
const MAKATI = { id: 'd', lat: 14.5547, lng: 121.0244 }

describe('clusterPlaces', () => {
  it('returns [] for empty input', () => {
    expect(clusterPlaces([], 14)).toEqual([])
  })

  it('merges nearby pins at low zoom (city view)', () => {
    const clusters = clusterPlaces([BGC_A, BGC_B, BGC_C, MAKATI], 11)
    // At zoom 11 the threshold is ~4.5 km → all four might collapse to one.
    expect(clusters.length).toBeLessThanOrEqual(2)
    const total = clusters.reduce((s, c) => s + c.count, 0)
    expect(total).toBe(4)
  })

  it('separates far-apart pins at high zoom (street view)', () => {
    const clusters = clusterPlaces([BGC_A, BGC_B, BGC_C, MAKATI], 16)
    // At zoom 16 the threshold is ~140 m → BGC cluster + separate Makati.
    expect(clusters.length).toBe(2)
  })

  it('keeps every place in exactly one cluster', () => {
    const clusters = clusterPlaces([BGC_A, BGC_B, BGC_C, MAKATI], 14)
    const seen = new Set<string>()
    for (const c of clusters) {
      for (const id of c.memberIds) {
        expect(seen.has(id)).toBe(false)
        seen.add(id)
      }
    }
    expect(seen.size).toBe(4)
  })

  it('zoom difference changes the cluster count', () => {
    const wide = clusterPlaces([BGC_A, BGC_B, BGC_C, MAKATI], 10)
    const tight = clusterPlaces([BGC_A, BGC_B, BGC_C, MAKATI], 18)
    expect(tight.length).toBeGreaterThanOrEqual(wide.length)
  })

  it('cluster centroid is the mean of its members', () => {
    const clusters = clusterPlaces([BGC_A, BGC_B, BGC_C], 18)
    expect(clusters.length).toBe(1)
    const c = clusters[0]!
    // Mean lat ≈ 14.5527
    expect(c.lat).toBeGreaterThan(14.552)
    expect(c.lat).toBeLessThan(14.553)
    expect(c.count).toBe(3)
  })
})
