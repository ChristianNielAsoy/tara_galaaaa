// `shouldSendLocation` — decide whether the share loop should push a new
// position to `location_shares` right now.
//
// Rules (CLAUDE.md hard rule 6: opt-in, time-limited, honour Pause and Stop):
//   * `until` in the past          → never send
//   * `paused` (paused_until > now) → never send
//   * `lastSent` is null            → send
//   * `nearMeetup = true`           → 30 s throttle
//   * else                          → 60 s throttle

export interface ShouldSendInputs {
  lastSent: Date | null
  now: Date
  nearMeetup: boolean
  pausedUntil: Date | null
  until: Date
}

const NORMAL_THROTTLE_MS = 60_000
const NEAR_MEETUP_THROTTLE_MS = 30_000

export function shouldSendLocation(i: ShouldSendInputs): boolean {
  const nowMs = i.now.getTime()

  if (i.until.getTime() <= nowMs) return false
  if (i.pausedUntil && i.pausedUntil.getTime() > nowMs) return false

  if (i.lastSent === null) return true

  const sinceLast = nowMs - i.lastSent.getTime()
  const threshold = i.nearMeetup ? NEAR_MEETUP_THROTTLE_MS : NORMAL_THROTTLE_MS
  return sinceLast >= threshold
}
