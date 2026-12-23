// TripTabs.spec.ts
//
// Same invariant as AppTabs: at any trip route, exactly ONE trip tab
// should report `aria-current="page"`. We build the tab set from a
// fixture tripId and exercise every tab's canonical route.

import { describe, it, expect } from 'vitest'
import { isCurrentTab, type TabRouteSpec } from '@/components/tabs-utils'

const TRIP_ID = 't-abc-123'

const TRIP_TABS: TabRouteSpec[] = [
  { to: `/trip/${TRIP_ID}/byahe` },
  { to: `/trip/${TRIP_ID}/pera` },
  { to: `/trip/${TRIP_ID}/chat` },
  { to: `/trip/${TRIP_ID}/mapa` }
]

function countCurrent(path: string): number {
  return TRIP_TABS.filter(t => isCurrentTab(t, path)).length
}

describe('TripTabs isCurrent', () => {
  it('marks Trip as current on /trip/:id/byahe and nested routes', () => {
    expect(countCurrent(`/trip/${TRIP_ID}/byahe`)).toBe(1)
    expect(isCurrentTab(TRIP_TABS[0]!, `/trip/${TRIP_ID}/byahe`)).toBe(true)
    // Nested like /byahe/places would still match the Trip tab.
    expect(countCurrent(`/trip/${TRIP_ID}/byahe/places`)).toBe(1)
  })

  it('marks Pera as current on /trip/:id/pera', () => {
    expect(countCurrent(`/trip/${TRIP_ID}/pera`)).toBe(1)
    expect(isCurrentTab(TRIP_TABS[1]!, `/trip/${TRIP_ID}/pera`)).toBe(true)
  })

  it('marks Chat as current on /trip/:id/chat', () => {
    expect(countCurrent(`/trip/${TRIP_ID}/chat`)).toBe(1)
    expect(isCurrentTab(TRIP_TABS[2]!, `/trip/${TRIP_ID}/chat`)).toBe(true)
  })

  it('marks Mapa as current on /trip/:id/mapa', () => {
    expect(countCurrent(`/trip/${TRIP_ID}/mapa`)).toBe(1)
    expect(isCurrentTab(TRIP_TABS[3]!, `/trip/${TRIP_ID}/mapa`)).toBe(true)
  })

  it('does not mark any trip tab outside /trip/:id', () => {
    expect(countCurrent('/')).toBe(0)
    expect(countCurrent('/barkada')).toBe(0)
    expect(countCurrent('/ako')).toBe(0)
  })

  it('does not false-match tabs across sibling trip routes', () => {
    // Byahe tab must not fire on /pera.
    expect(isCurrentTab(TRIP_TABS[0]!, `/trip/${TRIP_ID}/pera`)).toBe(false)
    // Pera tab must not fire on /byahe.
    expect(isCurrentTab(TRIP_TABS[1]!, `/trip/${TRIP_ID}/byahe`)).toBe(false)
  })

  it('never marks more than one tab for any trip subroute', () => {
    for (const leaf of ['byahe', 'pera', 'chat', 'mapa', 'ngayon', 'recap']) {
      // ngayon (Today) and recap are NOT direct tab routes — expect 0 or 1.
      const path = `/trip/${TRIP_ID}/${leaf}`
      expect(countCurrent(path)).toBeLessThanOrEqual(1)
    }
  })

  it('handles the recap + today pages (no tab is current there)', () => {
    // These routes live inside TripLayout but have no matching tab slot.
    // The expected behaviour is zero current tabs — the Trip header
    // provides orientation via the back button instead.
    expect(countCurrent(`/trip/${TRIP_ID}/ngayon`)).toBe(0)
    expect(countCurrent(`/trip/${TRIP_ID}/recap`)).toBe(0)
  })
})
