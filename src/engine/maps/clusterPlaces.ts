// `clusterPlaces` — group nearby pins into numbered clusters at low zooms,
// so the Explore screen doesn't become a confetti of overlapping dots.
//
// Zoom-dependent threshold: at zoom 10 a cluster hugs within ~5 km; at
// zoom 16 a cluster is within ~80 m. That matches what feels right on a
// phone screen without any projection math.
//
// Deliberately simple greedy clustering (not k-means / DBSCAN): walk the
// input once, assign each place to the first existing cluster within
// threshold or start a new one. Good enough for the 50-200 places a
// barkada marks per trip.

import type { LatLng } from './types'

export interface Clusterable extends LatLng {
  id: string
}

export interface PlaceCluster {
  id: string // deterministic — "<zoom>:<rounded lat>:<rounded lng>"
  lat: number // mean of members
  lng: number
  count: number
  memberIds: string[]
}

/** Haversine distance in metres — enough precision for a 50 m threshold. */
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

/**
 * Pixel radius that two pins have to fall within to cluster, converted to
 * metres using a rough "metres per pixel at the equator" table. Zoom values
 * above the table saturate at the highest / lowest entry.
 */
function thresholdMetresForZoom(zoom: number): number {
  // Rule of thumb: cluster if pins are closer than ~60 screen pixels.
  // Metres-per-pixel at the equator ≈ 156543 / 2^zoom.
  // Multiplying by 60 pixels gives the effective radius.
  const z = Math.max(0, Math.min(22, Math.round(zoom)))
  return (156_543 / 2 ** z) * 60
}

export function clusterPlaces(
  places: Clusterable[],
  zoom: number
): PlaceCluster[] {
  if (places.length === 0) return []

  const threshold = thresholdMetresForZoom(zoom)

  // Greedy assignment.
  const buckets: { lat: number; lng: number; memberIds: string[] }[] = []
  for (const p of places) {
    let placed = false
    for (const b of buckets) {
      if (haversineM(p, { lat: b.lat, lng: b.lng }) <= threshold) {
        // Running mean of the cluster centroid.
        const n = b.memberIds.length
        b.lat = (b.lat * n + p.lat) / (n + 1)
        b.lng = (b.lng * n + p.lng) / (n + 1)
        b.memberIds.push(p.id)
        placed = true
        break
      }
    }
    if (!placed) {
      buckets.push({ lat: p.lat, lng: p.lng, memberIds: [p.id] })
    }
  }

  return buckets.map(b => ({
    id: `${Math.round(zoom)}:${b.lat.toFixed(4)}:${b.lng.toFixed(4)}`,
    lat: b.lat,
    lng: b.lng,
    count: b.memberIds.length,
    memberIds: b.memberIds
  }))
}
