// Shared types for the maps engine. Kept free of Vue / Quasar imports.

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

/**
 * Opening hours as stored in place_notes.hours (JSONB).
 *
 * Each day key maps to an array of [open, close] pairs. Strings are
 * 24-hour "HH:MM". "24:00" is allowed for ranges that end at midnight.
 * A range that crosses midnight is encoded with close > 24:00 (e.g.
 * ["22:00","26:00"] = open 10 PM through 2 AM next day).
 *
 * A missing day key means "closed that day".
 * A `null` hours blob means "unknown — show 'not added yet'".
 */
export type PlaceHours = Partial<Record<DayKey, [string, string][]>>

/** Direction provider / app. */
export type DirectionsProvider = 'google' | 'waze' | 'grab'

/** Travel mode the user asked for. Maps drop unknown modes back to driving. */
export type TravelMode = 'driving' | 'walking' | 'transit' | 'cycling'

/** Simple lat/lng pair — no altitude. */
export interface LatLng {
  lat: number
  lng: number
}

/** A stop in a planned itinerary. Fixed = time-anchored; must not move. */
export interface Stop extends LatLng {
  id: string
  isFixed: boolean
}

/** A directions leg (output of routing / what we cache). */
export interface Leg {
  from: LatLng
  to: LatLng
  mode: TravelMode
  distanceMeters: number
  durationSeconds: number
  source: 'ors' | 'estimate' | 'manual'
}
