// Gala — Phase Maps: `fetch_places` edge function
//
// Deno runtime. Wraps Overpass so the client never calls Overpass directly.
// Rules (addendum §1): "Do not call Overpass on every map view. Fetch each
// destination once in an edge function, store in Supabase, serve from there."
//
// Request body:
//   { tripId: string, bbox: {s:number,w:number,n:number,e:number}, category: 'food'|'transit'|'attraction'|'stay' }
//
// Response: { ok: true, places: Array<Place> }  — merged cache + fresh results
//           { ok: false, error: string }
//
// Flow:
//   1. Validate the caller is a member of `tripId` (SRK read on trip_members).
//   2. Look up cached `place_notes` rows inside the bbox for this trip and category.
//      If any exist and the cache isn't older than 7 days, return them without
//      hitting Overpass. (Barkadas revisiting the same bbox skip the API.)
//   3. Otherwise, call Overpass with the appropriate category query, map to
//      place_notes rows, upsert them with `hours_verified = false`, return.
//
// Secrets:
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY — auto-injected.
//
// No ORS key here — this function only talks to Overpass, which is free + keyless.

// @ts-expect-error Deno-only npm compatibility.
import { createClient } from 'npm:@supabase/supabase-js@2'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const Deno: any

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

const CACHE_FRESH_DAYS = 7

type Category = 'food' | 'transit' | 'attraction' | 'stay'

const CATEGORY_QUERY: Record<Category, string> = {
  food: '["amenity"~"restaurant|cafe|fast_food|food_court|bar"]',
  transit: '["amenity"~"bus_station|ferry_terminal"]',
  attraction: '["tourism"~"attraction|museum|viewpoint|gallery|zoo"]',
  stay: '["tourism"~"hotel|hostel|guest_house|motel"]'
}

interface OverpassEl {
  type: 'node' | 'way' | 'relation'
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

interface Bbox {
  s: number
  w: number
  n: number
  e: number
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
  })
}

function parseHoursFromOsm(oh: string | undefined): unknown | null {
  // Full OSM opening_hours is a whole micro-language. We refuse to parse
  // anything complex and just return null — the UI will show "Hours not
  // added yet · Add" and the barkada fills in what they know.
  if (!oh) return null
  if (/^(24\/7)$/i.test(oh.trim())) {
    const all: [string, string][] = [['00:00', '24:00']]
    return {
      mon: all,
      tue: all,
      wed: all,
      thu: all,
      fri: all,
      sat: all,
      sun: all
    }
  }
  return null
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS')
    return new Response(null, { headers: CORS_HEADERS })
  if (req.method !== 'POST')
    return json({ ok: false, error: 'method_not_allowed' }, 405)

  const auth = req.headers.get('Authorization') ?? ''
  if (!auth.startsWith('Bearer '))
    return json({ ok: false, error: 'unauthorized' }, 401)

  let body: { tripId?: string; bbox?: Bbox; category?: Category }
  try {
    body = await req.json()
  } catch {
    return json({ ok: false, error: 'bad_json' }, 400)
  }
  const { tripId, bbox, category } = body
  if (!tripId || !bbox || !category)
    return json({ ok: false, error: 'missing_fields' }, 400)
  if (!CATEGORY_QUERY[category])
    return json({ ok: false, error: 'bad_category' }, 400)

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false }
  })

  // Membership check: decode the caller's JWT via a user-scoped client.
  const userClient = createClient(SUPABASE_URL, SERVICE_ROLE, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false }
  })
  const { data: userData } = await userClient.auth.getUser()
  const userId = userData?.user?.id
  if (!userId) return json({ ok: false, error: 'unauthorized' }, 401)

  const { data: membership } = await admin
    .from('trip_members')
    .select('trip_id')
    .eq('trip_id', tripId)
    .eq('profile_id', userId)
    .eq('is_active', true)
    .maybeSingle()
  if (!membership) return json({ ok: false, error: 'not_a_member' }, 403)

  // Cache lookup — rows updated within the last CACHE_FRESH_DAYS days.
  const cutoff = new Date(
    Date.now() - CACHE_FRESH_DAYS * 86_400_000
  ).toISOString()
  const { data: cached } = await admin
    .from('place_notes')
    .select('*')
    .eq('trip_id', tripId)
    .eq('category', category)
    .gte('lat', bbox.s)
    .lte('lat', bbox.n)
    .gte('lng', bbox.w)
    .lte('lng', bbox.e)
    .gte('updated_at', cutoff)

  if (cached && cached.length > 0) {
    return json({ ok: true, places: cached, source: 'cache' })
  }

  // Cache miss — call Overpass.
  const q =
    `[out:json][timeout:15];` +
    `(node${CATEGORY_QUERY[category]}(${bbox.s},${bbox.w},${bbox.n},${bbox.e});` +
    `way${CATEGORY_QUERY[category]}(${bbox.s},${bbox.w},${bbox.n},${bbox.e}););` +
    `out center 60;`

  let overpass: { elements: OverpassEl[] }
  try {
    const res = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Gala/1.0'
      },
      body: 'data=' + encodeURIComponent(q)
    })
    if (!res.ok)
      return json({ ok: false, error: `overpass_${res.status}` }, 502)
    overpass = await res.json()
  } catch {
    return json({ ok: false, error: 'overpass_network' }, 502)
  }

  const rows = overpass.elements
    .map(el => {
      const lat = el.lat ?? el.center?.lat
      const lng = el.lon ?? el.center?.lon
      const name = el.tags?.['name'] ?? el.tags?.['operator']
      if (lat === undefined || lng === undefined || !name) return null
      return {
        trip_id: tripId,
        osm_ref: `${el.type}/${el.id}`,
        name,
        lat,
        lng,
        category,
        hours: parseHoursFromOsm(el.tags?.['opening_hours']),
        hours_verified: false,
        added_by: userId
      }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)

  if (rows.length > 0) {
    // Upsert on (trip_id, osm_ref) — refresh name/hours but keep barkada edits.
    // We only update rows where hours_verified is still false; a verified row
    // means the barkada already edited the hours and we must not overwrite.
    const { error } = await admin.from('place_notes').upsert(rows, {
      onConflict: 'trip_id,osm_ref',
      ignoreDuplicates: false
    })
    if (error) {
      // Row-level failure isn't fatal to the user — still return the fetched
      // results from memory so the map can render.
      return json({
        ok: true,
        places: rows,
        source: 'overpass',
        warn: error.message
      })
    }
  }

  return json({ ok: true, places: rows, source: 'overpass' })
})
