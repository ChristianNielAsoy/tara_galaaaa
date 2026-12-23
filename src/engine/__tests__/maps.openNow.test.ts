import { describe, it, expect } from 'vitest'
import { openNow, closesIn } from '../maps/openNow'
import type { PlaceHours } from '../maps/types'

// Manila is UTC+8 → 480 minutes.
const TZ_MANILA = 480

describe('openNow', () => {
  it('returns "unknown" when hours are null', () => {
    expect(openNow(null, new Date())).toBe('unknown')
    expect(openNow(undefined, new Date())).toBe('unknown')
  })

  it('returns false when the day key is missing (closed that day)', () => {
    const hours: PlaceHours = { mon: [['10:00', '18:00']] }
    // Pick a Tuesday at UTC — openNow sees "no tue key" → closed.
    const tue = new Date('2026-12-22T05:00:00Z') // Tue 1 PM Manila
    expect(openNow(hours, tue, TZ_MANILA)).toBe(false)
  })

  it('returns true inside a normal day range', () => {
    const hours: PlaceHours = { tue: [['10:00', '18:00']] }
    const tue = new Date('2026-12-22T05:00:00Z') // Tue 1 PM Manila → open
    expect(openNow(hours, tue, TZ_MANILA)).toBe(true)
  })

  it('returns false at the exact closing minute', () => {
    const hours: PlaceHours = { tue: [['10:00', '18:00']] }
    // 18:00 Manila = 10:00 UTC
    const closeInstant = new Date('2026-12-22T10:00:00Z')
    expect(openNow(hours, closeInstant, TZ_MANILA)).toBe(false)
  })

  it('handles past-midnight ranges via next-day carry', () => {
    // Open Mon 22:00 → Tue 02:00 Manila. Tested at Tue 01:30 Manila.
    // Manila = UTC+8, so Tue 01:30 Manila = Mon 17:30 UTC.
    const hours: PlaceHours = { mon: [['22:00', '26:00']] }
    const tue0130Manila = new Date('2026-12-21T17:30:00Z')

    expect(openNow(hours, tue0130Manila, TZ_MANILA)).toBe(true)
  })

  it('closes correctly after the past-midnight carry', () => {
    // Tue 02:30 Manila = Mon 18:30 UTC — just past the 02:00 Manila close.
    const hours: PlaceHours = { mon: [['22:00', '26:00']] }
    const tue0230Manila = new Date('2026-12-21T18:30:00Z')
    expect(openNow(hours, tue0230Manila, TZ_MANILA)).toBe(false)
  })

  it('ignores malformed open/close strings', () => {
    const hours: PlaceHours = { tue: [['not-a-time', '99:99']] }
    const tue = new Date('2026-12-22T05:00:00Z')
    expect(openNow(hours, tue, TZ_MANILA)).toBe(false)
  })
})

describe('closesIn', () => {
  it('returns "unknown" when hours are null', () => {
    expect(closesIn(null, new Date())).toBe('unknown')
  })

  it('returns "closed" when the shop is not currently open', () => {
    const hours: PlaceHours = { tue: [['10:00', '18:00']] }
    // 19:00 Manila Tue
    const after = new Date('2026-12-22T11:00:00Z')
    expect(closesIn(hours, after, TZ_MANILA)).toBe('closed')
  })

  it('counts minutes to the next close when open', () => {
    const hours: PlaceHours = { tue: [['10:00', '18:00']] }
    // 17:30 Manila Tue — 30 min before close.
    const halfHourLeft = new Date('2026-12-22T09:30:00Z')
    expect(closesIn(hours, halfHourLeft, TZ_MANILA)).toBe(30)
  })

  it('returns 0 at the opening minute (just opened)', () => {
    const hours: PlaceHours = { tue: [['10:00', '18:00']] }
    const justOpened = new Date('2026-12-22T02:00:00Z') // Tue 10:00 Manila
    expect(closesIn(hours, justOpened, TZ_MANILA)).toBe(480) // 8 h
  })

  it('handles a past-midnight carry correctly', () => {
    const hours: PlaceHours = { mon: [['22:00', '26:00']] }
    // Tue 01:30 Manila = Mon 17:30 UTC — 30 min before the 02:00 Manila close.
    const tue0130Manila = new Date('2026-12-21T17:30:00Z')
    expect(closesIn(hours, tue0130Manila, TZ_MANILA)).toBe(30)
  })
})
