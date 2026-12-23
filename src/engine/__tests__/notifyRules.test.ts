import { describe, it, expect } from 'vitest'
import {
  shouldNotify,
  inQuietWindow,
  type NotifyEvent,
  type NotifyLevel,
  type NotifyPrefs
} from '../notifyRules'

const noisy: NotifyPrefs = {
  level: 'all',
  replies: true,
  reactions: true,
  album: true,
  quietOn: false,
  quietFrom: '22:00',
  quietTo: '07:00'
}

const defaultPrefs: NotifyPrefs = {
  level: 'mentions',
  replies: true,
  reactions: false,
  album: false,
  quietOn: true,
  quietFrom: '22:00',
  quietTo: '07:00'
}

// 2026-06-15 15:00 — well inside noon; 02:00 — inside quiet; 08:00 — outside.
const DAY = new Date('2026-06-15T15:00:00')
const NIGHT = new Date('2026-06-15T02:00:00')
const MORNING = new Date('2026-06-15T08:00:00')

describe('shouldNotify — safety events bypass everything', () => {
  const safety: NotifyEvent[] = [
    'mention',
    'sos',
    'leave_by',
    'running_late',
    'payment_due'
  ]
  const levels: NotifyLevel[] = ['all', 'mentions', 'muted']

  for (const event of safety) {
    for (const level of levels) {
      it(`${event} notifies at level=${level} even in quiet hours`, () => {
        const prefs: NotifyPrefs = { ...defaultPrefs, level, quietOn: true }
        expect(shouldNotify(event, prefs, NIGHT)).toBe(true)
      })
    }
  }
})

describe('shouldNotify — muted', () => {
  it('blocks message / reply / reaction / album', () => {
    const prefs: NotifyPrefs = { ...noisy, level: 'muted' }
    expect(shouldNotify('message', prefs, DAY)).toBe(false)
    expect(shouldNotify('reply', prefs, DAY)).toBe(false)
    expect(shouldNotify('reaction', prefs, DAY)).toBe(false)
    expect(shouldNotify('album', prefs, DAY)).toBe(false)
  })

  it('still lets mentions + safety through', () => {
    const prefs: NotifyPrefs = { ...noisy, level: 'muted' }
    expect(shouldNotify('mention', prefs, DAY)).toBe(true)
    expect(shouldNotify('sos', prefs, DAY)).toBe(true)
  })
})

describe('shouldNotify — quiet hours', () => {
  it('blocks regular events inside the window', () => {
    expect(shouldNotify('message', { ...noisy, quietOn: true }, NIGHT)).toBe(
      false
    )
    expect(shouldNotify('reply', { ...noisy, quietOn: true }, NIGHT)).toBe(
      false
    )
  })

  it('allows regular events outside the window', () => {
    expect(shouldNotify('message', { ...noisy, quietOn: true }, MORNING)).toBe(
      true
    )
  })

  it('does nothing when quietOn=false', () => {
    expect(shouldNotify('message', { ...noisy, quietOn: false }, NIGHT)).toBe(
      true
    )
  })
})

describe('shouldNotify — level=mentions filters plain messages', () => {
  it('message blocked, mention + reply allowed', () => {
    const prefs: NotifyPrefs = { ...noisy, level: 'mentions' }
    expect(shouldNotify('message', prefs, DAY)).toBe(false)
    expect(shouldNotify('mention', prefs, DAY)).toBe(true)
    expect(shouldNotify('reply', prefs, DAY)).toBe(true)
  })
})

describe('shouldNotify — per-category toggles', () => {
  it('reactions off blocks reaction', () => {
    const prefs: NotifyPrefs = { ...noisy, level: 'all', reactions: false }
    expect(shouldNotify('reaction', prefs, DAY)).toBe(false)
  })

  it('album off blocks album', () => {
    const prefs: NotifyPrefs = { ...noisy, level: 'all', album: false }
    expect(shouldNotify('album', prefs, DAY)).toBe(false)
  })

  it('replies off blocks reply', () => {
    const prefs: NotifyPrefs = { ...noisy, level: 'all', replies: false }
    expect(shouldNotify('reply', prefs, DAY)).toBe(false)
  })

  it('reactions on + level=all lets reaction through', () => {
    const prefs: NotifyPrefs = { ...noisy, level: 'all', reactions: true }
    expect(shouldNotify('reaction', prefs, DAY)).toBe(true)
  })
})

describe('inQuietWindow — wrap-around and edges', () => {
  it('22:00 → 07:00 covers 02:00', () => {
    expect(
      inQuietWindow(new Date('2026-06-15T02:00:00'), '22:00', '07:00')
    ).toBe(true)
  })

  it('22:00 → 07:00 covers 22:00 exactly (inclusive start)', () => {
    expect(
      inQuietWindow(new Date('2026-06-15T22:00:00'), '22:00', '07:00')
    ).toBe(true)
  })

  it('22:00 → 07:00 does not cover 07:00 (exclusive end)', () => {
    expect(
      inQuietWindow(new Date('2026-06-15T07:00:00'), '22:00', '07:00')
    ).toBe(false)
  })

  it('same-day window 13:00 → 14:00', () => {
    expect(
      inQuietWindow(new Date('2026-06-15T13:30:00'), '13:00', '14:00')
    ).toBe(true)
    expect(
      inQuietWindow(new Date('2026-06-15T14:00:00'), '13:00', '14:00')
    ).toBe(false)
    expect(
      inQuietWindow(new Date('2026-06-15T12:59:00'), '13:00', '14:00')
    ).toBe(false)
  })

  it('degenerate from==to window matches nothing', () => {
    expect(
      inQuietWindow(new Date('2026-06-15T13:00:00'), '13:00', '13:00')
    ).toBe(false)
  })
})
