import { describe, it, expect } from 'vitest'
import { shouldSendLocation } from '../maps/shouldSendLocation'

const NOW = new Date('2026-12-23T10:00:00Z')
const FUTURE = new Date('2026-12-23T18:00:00Z')
const PAST = new Date('2026-12-23T08:00:00Z')

describe('shouldSendLocation', () => {
  it('sends when lastSent is null and share is active', () => {
    expect(
      shouldSendLocation({
        lastSent: null,
        now: NOW,
        nearMeetup: false,
        pausedUntil: null,
        until: FUTURE
      })
    ).toBe(true)
  })

  it('never sends when until is in the past', () => {
    expect(
      shouldSendLocation({
        lastSent: null,
        now: NOW,
        nearMeetup: false,
        pausedUntil: null,
        until: PAST
      })
    ).toBe(false)
  })

  it('never sends while paused', () => {
    expect(
      shouldSendLocation({
        lastSent: null,
        now: NOW,
        nearMeetup: false,
        pausedUntil: FUTURE,
        until: FUTURE
      })
    ).toBe(false)
  })

  it('normal throttle: waits 60 s between sends', () => {
    const justNow = new Date(NOW.getTime() - 30_000)
    expect(
      shouldSendLocation({
        lastSent: justNow,
        now: NOW,
        nearMeetup: false,
        pausedUntil: null,
        until: FUTURE
      })
    ).toBe(false)
  })

  it('normal throttle: sends after 60 s', () => {
    const minuteAgo = new Date(NOW.getTime() - 60_000)
    expect(
      shouldSendLocation({
        lastSent: minuteAgo,
        now: NOW,
        nearMeetup: false,
        pausedUntil: null,
        until: FUTURE
      })
    ).toBe(true)
  })

  it('near-meetup throttle: waits 30 s between sends', () => {
    const shortAgo = new Date(NOW.getTime() - 20_000)
    expect(
      shouldSendLocation({
        lastSent: shortAgo,
        now: NOW,
        nearMeetup: true,
        pausedUntil: null,
        until: FUTURE
      })
    ).toBe(false)
  })

  it('near-meetup throttle: sends after 30 s', () => {
    const halfMinuteAgo = new Date(NOW.getTime() - 30_000)
    expect(
      shouldSendLocation({
        lastSent: halfMinuteAgo,
        now: NOW,
        nearMeetup: true,
        pausedUntil: null,
        until: FUTURE
      })
    ).toBe(true)
  })

  it('expired paused_until does not block sending', () => {
    const earlierPause = new Date(NOW.getTime() - 60_000)
    expect(
      shouldSendLocation({
        lastSent: null,
        now: NOW,
        nearMeetup: false,
        pausedUntil: earlierPause,
        until: FUTURE
      })
    ).toBe(true)
  })
})
