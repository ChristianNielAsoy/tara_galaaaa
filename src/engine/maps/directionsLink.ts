// Build deep-links into Google Maps / Waze / Grab. Gala stays on Gala; the
// user leaves via one of these URLs. We never embed a third-party web view,
// we never send anything but coordinates.
//
// Google Maps: documented URL scheme (api=1). Waze: documented universal link.
// Grab: there is no public universal "directions" URL — for ride-hail we fall
// back to Google Maps driving directions and let the caller choose Grab's
// app-store page when the app isn't installed.

import type { LatLng, DirectionsProvider, TravelMode } from './types'

const GOOGLE_MODES: Record<TravelMode, string> = {
  driving: 'driving',
  walking: 'walking',
  transit: 'transit',
  cycling: 'bicycling'
}

/** Round to 6 decimals ≈ 11 cm — more than enough for a deep-link. */
function fmt(n: number): string {
  if (!Number.isFinite(n)) return '0'
  return (Math.round(n * 1_000_000) / 1_000_000).toString()
}

export function directionsLink(
  provider: DirectionsProvider,
  from: LatLng,
  to: LatLng,
  mode: TravelMode = 'driving'
): string {
  const fLat = fmt(from.lat)
  const fLng = fmt(from.lng)
  const tLat = fmt(to.lat)
  const tLng = fmt(to.lng)

  switch (provider) {
    case 'google': {
      const travel = GOOGLE_MODES[mode] ?? 'driving'
      return (
        `https://www.google.com/maps/dir/?api=1` +
        `&origin=${fLat},${fLng}` +
        `&destination=${tLat},${tLng}` +
        `&travelmode=${travel}`
      )
    }
    case 'waze': {
      // Waze only cares about the destination; it figures the origin out
      // from the user's phone. `navigate=yes` starts routing immediately.
      return `https://waze.com/ul?ll=${tLat},${tLng}&navigate=yes`
    }
    case 'grab': {
      // No universal route URL for Grab. Fall back to Google Maps driving
      // directions; the caller shows a secondary "Install Grab" link
      // separately when appropriate.
      return (
        `https://www.google.com/maps/dir/?api=1` +
        `&origin=${fLat},${fLng}` +
        `&destination=${tLat},${tLng}` +
        `&travelmode=driving`
      )
    }
  }
}
