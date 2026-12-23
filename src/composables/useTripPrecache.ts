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
// Map-tile pre-caching was removed in the Dec-23 maps rewrite: the OSM
// public tile server's usage policy prohibits prefetching + offline storage.
// MapaPageV2 now uses MapLibre + PMTiles, and offline map data is downloaded
// via `OfflineAreaSheet` (byte-range fetches into the Cache API) — not here.

import { supabase } from '@/boot/supabase'

const warmed = new Set<string>()

const RECENT_CHAT_LIMIT = 100
const RECENT_DOCS_LIMIT = 20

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
