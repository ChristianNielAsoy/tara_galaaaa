// `legQuota` — pure wrapper for the routing lookup. The caller supplies two
// async callbacks (readCache, callORS). We return:
//
//   * cached leg if present and not expired;
//   * fresh ORS result when the key isn't cached and ORS succeeds;
//   * a straight-line estimate (haversine × 1.4) labelled `source: 'estimate'`
//     when ORS returns 403 or 429 (quota).
//
// This lives in engine/ so edge functions and clients can use the same
// decision tree, and so the behaviour is unit-testable without a real HTTP
// client.

import type { Leg, LatLng, TravelMode } from './types'

/** Rough metres-per-second for the estimate fallback. */
const AVG_SPEED_MPS: Record<TravelMode, number> = {
  driving: 12, // 43 km/h — Manila average
  walking: 1.3,
  transit: 7,
  cycling: 4
}

/** Haversine metres. */
function haversineM(a: LatLng, b: LatLng): number {
  const R = 6_371_000
  const toRad = (x: number) => (x * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Build a straight-line estimate — with a 1.4× factor because roads bend. */
export function estimateLeg(from: LatLng, to: LatLng, mode: TravelMode): Leg {
  const direct = haversineM(from, to)
  const padded = direct * 1.4
  const seconds = Math.round(padded / AVG_SPEED_MPS[mode])
  return {
    from,
    to,
    mode,
    distanceMeters: Math.round(padded),
    durationSeconds: seconds,
    source: 'estimate'
  }
}

export interface CachedLeg {
  leg: Leg
  expiresAt: Date
}

export interface RouteError {
  status: number // 403 / 429 / anything else
}

export interface LegQuotaCallbacks {
  /** Return cached leg (or null) for the rounded (from, to, mode). */
  readCache(
    from: LatLng,
    to: LatLng,
    mode: TravelMode
  ): Promise<CachedLeg | null>
  /** Call ORS; resolve with a leg or reject with RouteError. */
  callORS(from: LatLng, to: LatLng, mode: TravelMode): Promise<Leg>
}

export interface GetLegOpts {
  now?: Date // for tests
}

export async function getLegWithQuota(
  from: LatLng,
  to: LatLng,
  mode: TravelMode,
  { readCache, callORS }: LegQuotaCallbacks,
  { now = new Date() }: GetLegOpts = {}
): Promise<Leg> {
  const cached = await readCache(from, to, mode)
  if (cached && cached.expiresAt.getTime() > now.getTime()) {
    return cached.leg
  }

  try {
    const fresh = await callORS(from, to, mode)
    return fresh
  } catch (err) {
    const status = (err as RouteError)?.status
    if (status === 429 || status === 403) {
      return estimateLeg(from, to, mode)
    }
    // Any other failure (network, 5xx) — same fallback. Better a labelled
    // estimate than a dead screen.
    return estimateLeg(from, to, mode)
  }
}
