// Pure rules for whether an in-app event should fire a push notification.
// Zero network / supabase imports — this is called from the Edge Function
// dispatcher (after fetching chat_prefs) and from the client UI preview.
//
// Design rule from SOCIAL_ADDENDUM.md:
//   Mentions always notify. SOS, leave-by, running-late and payment-due are
//   never muted. Reactions never push by default.

export type NotifyEvent =
  | 'message' // regular chat message (no mention of recipient)
  | 'reply' // a reply to the recipient's own message
  | 'mention' // @ of the recipient (incl. @everyone / @organizers)
  | 'reaction' // someone reacted to the recipient's message
  | 'album' // new photo added to the trip album
  | 'sos' // emergency — bypasses everything
  | 'leave_by' // itinerary leave-by alert
  | 'running_late' // "On my way" status with ETA past target
  | 'payment_due' // settlement overdue

export type NotifyLevel = 'all' | 'mentions' | 'muted'

export interface NotifyPrefs {
  level: NotifyLevel
  replies: boolean
  reactions: boolean
  album: boolean
  quietOn: boolean
  // 24h "HH:MM" strings in the user's local wall-clock.
  quietFrom: string
  quietTo: string
}

// Events that bypass mute + quiet hours. Kept as a Set for O(1) lookup +
// obvious intent at the callsite.
const SAFETY_EVENTS: ReadonlySet<NotifyEvent> = new Set<NotifyEvent>([
  'mention',
  'sos',
  'leave_by',
  'running_late',
  'payment_due'
])

export function shouldNotify(
  event: NotifyEvent,
  prefs: NotifyPrefs,
  now: Date
): boolean {
  // Safety path: mention + SOS + leave-by + running-late + payment-due always
  // notify, regardless of level / quiet hours / per-category toggles.
  if (SAFETY_EVENTS.has(event)) return true

  // Hard mute blocks everything non-safety.
  if (prefs.level === 'muted') return false

  // Quiet hours block everything non-safety.
  if (prefs.quietOn && inQuietWindow(now, prefs.quietFrom, prefs.quietTo)) {
    return false
  }

  // Per-category toggles. Reactions + album default off so the firehose is
  // opt-in; replies default on so conversations keep flowing.
  if (event === 'reaction' && !prefs.reactions) return false
  if (event === 'album' && !prefs.album) return false
  if (event === 'reply' && !prefs.replies) return false

  // 'mentions' level filters out plain messages.
  if (prefs.level === 'mentions' && event === 'message') return false

  return true
}

// Returns true iff `now`'s wall-clock HH:MM falls inside [from, to).
// Handles wrap-around like 22:00 → 07:00.
export function inQuietWindow(now: Date, from: string, to: string): boolean {
  const n = now.getHours() * 60 + now.getMinutes()
  const f = toMinutes(from)
  const t = toMinutes(to)
  if (f === t) return false
  if (f < t) return n >= f && n < t
  return n >= f || n < t
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':')
  return Number(h) * 60 + Number(m)
}
