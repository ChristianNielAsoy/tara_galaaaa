// AppTabs.spec.ts
//
// Verifies the single invariant that matters for screen-reader behaviour:
// at any route the app tabs show, exactly ONE tab should report
// `aria-current="page"`. The component applies `aria-current` by calling
// `isCurrentTab(tab, route.path)` on each router-link — so proving the pure
// helper's uniqueness is equivalent to proving the component's. No DOM /
// component mount needed (we deliberately don't ship @vue/test-utils).

import { describe, it, expect } from 'vitest'
import { isCurrentTab, type TabRouteSpec } from '@/components/tabs-utils'

// Mirrors the tab set rendered by AppTabs.vue. The `exact` flag on Home
// is load-bearing: without it, every route starting with `/` (every route)
// would highlight Home.
const APP_TABS: TabRouteSpec[] = [
  { to: '/', exact: true },
  { to: '/barkada' },
  { to: '/inbox' },
  { to: '/ako' }
]

function countCurrent(path: string): number {
  return APP_TABS.filter(t => isCurrentTab(t, path)).length
}

describe('AppTabs isCurrent', () => {
  it('marks Home as current at the root path', () => {
    expect(isCurrentTab(APP_TABS[0]!, '/')).toBe(true)
    expect(countCurrent('/')).toBe(1)
  })

  it('marks Barkada as current on /barkada and nested routes', () => {
    expect(isCurrentTab(APP_TABS[1]!, '/barkada')).toBe(true)
    expect(isCurrentTab(APP_TABS[1]!, '/barkada/abc-123')).toBe(true)
    expect(isCurrentTab(APP_TABS[0]!, '/barkada')).toBe(false)
    expect(countCurrent('/barkada')).toBe(1)
    expect(countCurrent('/barkada/abc-123')).toBe(1)
  })

  it('marks Inbox as current on /inbox', () => {
    expect(countCurrent('/inbox')).toBe(1)
    expect(isCurrentTab(APP_TABS[2]!, '/inbox')).toBe(true)
  })

  it('marks Ako as current on /ako', () => {
    expect(countCurrent('/ako')).toBe(1)
    expect(isCurrentTab(APP_TABS[3]!, '/ako')).toBe(true)
  })

  it('never marks more than one tab for any main app route', () => {
    for (const path of ['/', '/barkada', '/barkada/xyz', '/inbox', '/ako']) {
      expect(countCurrent(path)).toBe(1)
    }
  })

  it('does not false-match Home against sibling paths', () => {
    // The old bug: without `exact`, `/barkada` would also light up Home.
    expect(isCurrentTab(APP_TABS[0]!, '/barkada')).toBe(false)
    expect(isCurrentTab(APP_TABS[0]!, '/ako')).toBe(false)
    expect(isCurrentTab(APP_TABS[0]!, '/inbox')).toBe(false)
  })

  it('returns zero current when on an unrelated path', () => {
    // Trip routes don't live in AppTabs — the TripLayout mounts TripTabs.
    expect(countCurrent('/trip/t-1/pera')).toBe(0)
    expect(countCurrent('/auth/sign-in')).toBe(0)
    expect(countCurrent('/privacy')).toBe(0)
  })
})
