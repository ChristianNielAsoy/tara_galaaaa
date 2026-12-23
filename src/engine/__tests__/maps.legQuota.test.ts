import { describe, it, expect, vi } from 'vitest'
import { estimateLeg, getLegWithQuota } from '../maps/legQuota'
import type { Leg } from '../maps/types'

const FROM = { lat: 14.5995, lng: 120.9842 }
const TO = { lat: 14.611, lng: 121.023 }

describe('estimateLeg', () => {
  it('produces a labelled estimate with a plausible duration', () => {
    const leg = estimateLeg(FROM, TO, 'driving')
    expect(leg.source).toBe('estimate')
    expect(leg.distanceMeters).toBeGreaterThan(0)
    expect(leg.durationSeconds).toBeGreaterThan(0)
  })

  it('walking takes longer than driving over the same distance', () => {
    const drive = estimateLeg(FROM, TO, 'driving')
    const walk = estimateLeg(FROM, TO, 'walking')
    expect(walk.durationSeconds).toBeGreaterThan(drive.durationSeconds)
  })
})

describe('getLegWithQuota', () => {
  it('returns a cached leg when still fresh', async () => {
    const cachedLeg: Leg = {
      from: FROM,
      to: TO,
      mode: 'driving',
      distanceMeters: 1234,
      durationSeconds: 180,
      source: 'ors'
    }
    const callORS = vi.fn()
    const result = await getLegWithQuota(FROM, TO, 'driving', {
      readCache: async () => ({
        leg: cachedLeg,
        expiresAt: new Date(Date.now() + 60_000)
      }),
      callORS
    })
    expect(result).toBe(cachedLeg)
    expect(callORS).not.toHaveBeenCalled()
  })

  it('refetches when the cache row is expired', async () => {
    const stale: Leg = {
      from: FROM,
      to: TO,
      mode: 'driving',
      distanceMeters: 100,
      durationSeconds: 10,
      source: 'ors'
    }
    const fresh: Leg = {
      from: FROM,
      to: TO,
      mode: 'driving',
      distanceMeters: 500,
      durationSeconds: 60,
      source: 'ors'
    }
    const callORS = vi.fn().mockResolvedValue(fresh)
    const result = await getLegWithQuota(FROM, TO, 'driving', {
      readCache: async () => ({
        leg: stale,
        expiresAt: new Date(Date.now() - 60_000) // expired
      }),
      callORS
    })
    expect(callORS).toHaveBeenCalledOnce()
    expect(result).toBe(fresh)
  })

  it('falls back to estimate on 429', async () => {
    const callORS = vi.fn().mockRejectedValue({ status: 429 })
    const result = await getLegWithQuota(FROM, TO, 'driving', {
      readCache: async () => null,
      callORS
    })
    expect(result.source).toBe('estimate')
    expect(callORS).toHaveBeenCalledOnce()
  })

  it('falls back to estimate on 403', async () => {
    const callORS = vi.fn().mockRejectedValue({ status: 403 })
    const result = await getLegWithQuota(FROM, TO, 'driving', {
      readCache: async () => null,
      callORS
    })
    expect(result.source).toBe('estimate')
  })

  it('falls back to estimate on network error', async () => {
    const callORS = vi.fn().mockRejectedValue(new Error('offline'))
    const result = await getLegWithQuota(FROM, TO, 'driving', {
      readCache: async () => null,
      callORS
    })
    expect(result.source).toBe('estimate')
  })

  it('returns fresh ORS result when cache miss + ORS ok', async () => {
    const fresh: Leg = {
      from: FROM,
      to: TO,
      mode: 'walking',
      distanceMeters: 500,
      durationSeconds: 400,
      source: 'ors'
    }
    const callORS = vi.fn().mockResolvedValue(fresh)
    const result = await getLegWithQuota(FROM, TO, 'walking', {
      readCache: async () => null,
      callORS
    })
    expect(result).toBe(fresh)
  })
})
