// 7d — Deep offline reads.
//
// Call `preCacheTrip(tripId)` on any trip-page mount. It fires parallel
// Supabase REST reads for the trip assets most useful offline (places,
// itinerary, members, recent chat, recent docs) so Workbox's NetworkFirst
// runtime cache populates its `gala-trip-data` entry.
//
// Nothing here blocks the UI. Callers run `void preCacheTrip(id)` and keep
// their own composables' first-paint loads unchanged — this sits on top
// as a background warm-up.
//
// Map-tile pre-caching is handled by `warmOsmTiles(center, zoom)` which
// pulls a small fixed count of tiles around the trip's primary coordinate.
// We respect OSM's free-tier policy by capping each call at <50 tiles.

import { supabase } from '@/boot/supabase'

const warmed = new Set<string>()
const warmedTiles = new Set<string>()

const RECENT_CHAT_LIMIT = 100
const RECENT_DOCS_LIMIT = 20
const MAX_TILES_PER_TRIP = 48 // 6 x 8 = conservative bbox around a pin

export async function preCacheTrip(tripId: string): Promise<void> {
  if (!tripId || warmed.has(tripId)) return
  warmed.add(tripId)

  // Fire-and-forget — nothing is awaited by the caller. We swallow errors
  // because this is purely optimistic warming; the real pages still fetch
  // and render independently.
  const jobs: Array<Promise<unknown>> = [
    supabase.from('places').select('*').eq('trip_id', tripId),
    supabase
      .from('itinerary_days')
      .select('*, itinerary_slots(*)')
      .eq('trip_id', tripId),
    supabase
      .from('trip_members')
      .select('*, profiles(id, display_name, is_deleted)')
      .eq('trip_id', tripId),
    supabase
      .from('chat_messages')
      .select('*')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: false })
      .limit(RECENT_CHAT_LIMIT),
    supabase
      .from('trip_docs')
      .select('*')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: false })
      .limit(RECENT_DOCS_LIMIT),
    supabase
      .from('expenses')
      .select('*')
      .eq('trip_id', tripId)
      .order('expense_date', { ascending: false })
      .limit(50)
  ]

  await Promise.allSettled(jobs)
}

// Warm the OSM tile cache around a specific lat/lon. Deliberately small —
// one trip-center bbox at a couple of useful zooms. The SW's CacheFirst
// strategy means these tiles become available offline on the next visit.
//
// zxy tile math per https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames
function lonToX(lon: number, z: number) {
  return Math.floor(((lon + 180) / 360) * Math.pow(2, z))
}
function latToY(lat: number, z: number) {
  const rad = (lat * Math.PI) / 180
  return Math.floor(
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
      Math.pow(2, z)
  )
}

export async function warmOsmTiles(
  lat: number,
  lon: number,
  zooms = [11, 13]
): Promise<void> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`
  if (warmedTiles.has(key)) return
  warmedTiles.add(key)

  const subdomains = ['a', 'b', 'c']
  const urls: string[] = []

  for (const z of zooms) {
    const cx = lonToX(lon, z)
    const cy = latToY(lat, z)
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        const x = cx + dx
        const y = cy + dy
        if (x < 0 || y < 0) continue
        const sub = subdomains[Math.abs(x + y) % subdomains.length]
        urls.push(`https://${sub}.tile.openstreetmap.org/${z}/${x}/${y}.png`)
        if (urls.length >= MAX_TILES_PER_TRIP) break
      }
      if (urls.length >= MAX_TILES_PER_TRIP) break
    }
  }

  // Low-priority fetches; cache: 'force-cache' lets the SW's runtime cache
  // own the lifecycle once populated.
  await Promise.allSettled(
    urls.map(u =>
      // `priority` is a Chromium-only hint; cast through unknown so TS
      // doesn't require the experimental RequestPriority type.
      fetch(u, {
        mode: 'cors',
        cache: 'default',
        priority: 'low'
      } as unknown as RequestInit)
    )
  )
}
