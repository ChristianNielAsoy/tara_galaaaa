// `openNow` + `closesIn` — read the barkada's recorded hours for a place and
// answer the two questions the Today screen asks:
//
//   1. Is this place open right now?
//   2. If so, how many minutes until it closes?
//
// Both return `'unknown'` when hours are missing — never a guess. CLAUDE.md
// hard rule for maps: "Never invent place data."
//
// Hours format: see PlaceHours in ./types. Past-midnight ranges are encoded
// with close > 24:00 (e.g. ["22:00","26:00"] means "10 PM through 2 AM").

import type { PlaceHours, DayKey } from './types'

const DAY_KEYS: readonly DayKey[] = [
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat'
] as const

/** Parse "HH:MM" into a minute-of-day integer. 24:00 → 1440, 26:00 → 1560. */
function parseHHMM(s: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim())
  if (!m) return null
  const hh = Number(m[1])
  const mm = Number(m[2])
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null
  if (hh < 0 || hh > 30) return null
  if (mm < 0 || mm > 59) return null
  return hh * 60 + mm
}

/**
 * Apply a timezone offset in minutes to a UTC Date. Positive = ahead of UTC.
 * Example: Manila is UTC+8, so `tzOffsetMinutes = 480`.
 *
 * We deliberately avoid pulling in an IANA tz database — the only place that
 * ever needs this is "is the Manila ihaw-ihaw open right now", which the
 * caller already knows the offset for from the trip's primary location.
 */
function shiftToTz(
  nowUtc: Date,
  tzOffsetMinutes: number
): {
  dayKey: DayKey
  minuteOfDay: number
} {
  const shifted = new Date(nowUtc.getTime() + tzOffsetMinutes * 60_000)
  // `getUTC*` on the shifted date gives us the local components.
  const dayKey = DAY_KEYS[shifted.getUTCDay()]!
  const minuteOfDay = shifted.getUTCHours() * 60 + shifted.getUTCMinutes()
  return { dayKey, minuteOfDay }
}

/** Shift a day key by `delta` (-1 = yesterday, +1 = tomorrow). */
function addDay(d: DayKey, delta: number): DayKey {
  const i = DAY_KEYS.indexOf(d)
  const n = (i + delta + 7) % 7
  return DAY_KEYS[n]!
}

type OpenState = true | false | 'unknown'

/**
 * Is a place open at `now` in `tzOffsetMinutes`? Returns `'unknown'` if we
 * have no hours on file; the UI must show "not added yet" for unknowns.
 */
export function openNow(
  hours: PlaceHours | null | undefined,
  now: Date,
  tzOffsetMinutes = 0
): OpenState {
  if (hours == null) return 'unknown'

  const { dayKey, minuteOfDay } = shiftToTz(now, tzOffsetMinutes)

  // Check today's ranges first.
  const today = hours[dayKey]
  if (today) {
    for (const [openStr, closeStr] of today) {
      const o = parseHHMM(openStr)
      const c = parseHHMM(closeStr)
      if (o === null || c === null || c <= o) continue
      if (minuteOfDay >= o && minuteOfDay < c) return true
    }
  }

  // A range from yesterday may still cover us (encoded as close > 24:00).
  const yesterday = hours[addDay(dayKey, -1)]
  if (yesterday) {
    for (const [openStr, closeStr] of yesterday) {
      const o = parseHHMM(openStr)
      const c = parseHHMM(closeStr)
      if (o === null || c === null || c <= o) continue
      if (c > 1440) {
        const carryMin = c - 1440
        if (minuteOfDay < carryMin) return true
      }
    }
  }

  return false
}

type ClosesInState = number | 'unknown' | 'closed'

/**
 * Minutes until this place closes, or `'closed'` if it isn't open, or
 * `'unknown'` if hours aren't recorded. Returns 0 at the exact boundary
 * minute (same minute the shop closes).
 */
export function closesIn(
  hours: PlaceHours | null | undefined,
  now: Date,
  tzOffsetMinutes = 0
): ClosesInState {
  if (hours == null) return 'unknown'

  const { dayKey, minuteOfDay } = shiftToTz(now, tzOffsetMinutes)

  // Today's ranges (prefer the earliest-ending range we're inside).
  let best: number | null = null
  const today = hours[dayKey]
  if (today) {
    for (const [openStr, closeStr] of today) {
      const o = parseHHMM(openStr)
      const c = parseHHMM(closeStr)
      if (o === null || c === null || c <= o) continue
      if (minuteOfDay >= o && minuteOfDay < c) {
        const delta = c - minuteOfDay
        if (best === null || delta < best) best = delta
      }
    }
  }

  // Yesterday's past-midnight carry.
  const yesterday = hours[addDay(dayKey, -1)]
  if (yesterday) {
    for (const [openStr, closeStr] of yesterday) {
      const o = parseHHMM(openStr)
      const c = parseHHMM(closeStr)
      if (o === null || c === null || c <= o) continue
      if (c > 1440) {
        const carryEnd = c - 1440
        if (minuteOfDay < carryEnd) {
          const delta = carryEnd - minuteOfDay
          if (best === null || delta < best) best = delta
        }
      }
    }
  }

  return best === null ? 'closed' : best
}
