// Pure helpers extracted from AppTabs.vue + TripTabs.vue so they can be
// unit-tested without mounting the Vue components. The runtime components
// re-import these and pass the live route path.

export interface TabRouteSpec {
  to: string
  exact?: boolean
}

/**
 * Does `tab` represent the current route?
 *
 * Exact tabs (e.g. Home at `/`) only match on an exact path hit. Everything
 * else matches by prefix so nested routes (`/trip/123/pera/history`) still
 * light up the Pera tab. Per route, exactly one tab in a given tab set
 * should return `true` — the spec tests that invariant.
 */
export function isCurrentTab(tab: TabRouteSpec, currentPath: string): boolean {
  if (tab.exact) return currentPath === tab.to
  return currentPath === tab.to || currentPath.startsWith(tab.to + '/')
}
