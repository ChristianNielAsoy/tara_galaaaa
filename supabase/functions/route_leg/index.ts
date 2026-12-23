// Gala — Phase Maps: `route_leg` edge function
//
// Deno runtime. Thin wrapper around OpenRouteService Directions. The client
// never sees ORS_API_KEY, every request is cached in `leg_cache`, and on a
// 403/429 we fall back to a straight-line estimate labelled `source: 'estimate'`.
//
// Request body:
//   { from: {lat,lng}, to: {lat,lng}, mode: 'driving'|'walking'|'cycling' }
//
// Response: { ok: true, leg: Leg, source: 'cache'|'ors'|'estimate' }
//           { ok: false, error: string }
//
// Secrets:
//   ORS_API_KEY                — openrouteservice.org key, free tier
//   SUPABASE_URL               — auto-injected
//   SUPABASE_SERVICE_ROLE_KEY  — auto-injected (needed for leg_cache writes)
//
// ORS free tier: 2,000 Directions calls/day, 40/min total.
// We call api.heigit.org per addendum §1 (the old openrouteservice.org endpoint is being shut off).

// @ts-expect-error Deno-only npm compatibility.
import { createClient } from 'npm:@supabase/supabase-js@2'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const Deno: any

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const ORS_API_KEY = Deno.env.get('ORS_API_KEY') ?? ''

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

const ORS_PROFILE: Record<string, string> = {
  driving: 'driving-car',
  walking: 'foot-walking',
  cycling: 'cycling-regular'
}

const CACHE_TTL_DAYS = 7
const AVG_SPEED_MPS: Record<string, number> = {
  driving: 12,
  walking: 1.3,
  cycling: 4,
  transit: 7
}

interface LatLng {
  lat: number
  lng: number
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
  })
}

function round4(n: number): number {
  return Math.round(n * 10_000) / 10_000
}

async function sha1(s: string): Promise<string> {
  const buf = new TextEncoder().encode(s)
  const hash = await crypto.subtle.digest('SHA-1', buf)
  return [...new Uint8Array(hash)]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

function haversineM(a: LatLng, b: LatLng): number {
  const R = 6_371_000
  const toRad = (x: number) => (x * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

function estimateLeg(from: LatLng, to: LatLng, mode: string) {
  const padded = haversineM(from, to) * 1.4
  const speed = AVG_SPEED_MPS[mode] ?? AVG_SPEED_MPS['driving']!
  return {
    distance_m: Math.round(padded),
    duration_s: Math.round(padded / speed),
    polyline: null,
    source: 'estimate' as const
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS')
    return new Response(null, { headers: CORS_HEADERS })
  if (req.method !== 'POST')
    return json({ ok: false, error: 'method_not_allowed' }, 405)

  const auth = req.headers.get('Authorization') ?? ''
  if (!auth.startsWith('Bearer '))
    return json({ ok: false, error: 'unauthorized' }, 401)

  let body: { from?: LatLng; to?: LatLng; mode?: string }
  try {
    body = await req.json()
  } catch {
    return json({ ok: false, error: 'bad_json' }, 400)
  }
  const { from, to, mode } = body
  if (!from || !to || !mode)
    return json({ ok: false, error: 'missing_fields' }, 400)
  if (!ORS_PROFILE[mode] && mode !== 'transit')
    return json({ ok: false, error: 'bad_mode' }, 400)

  // Transit falls straight through to estimate — ORS has no free transit layer.
  if (mode === 'transit') {
    const est = estimateLeg(from, to, mode)
    return json({ ok: true, leg: { ...est, mode }, source: 'estimate' })
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false }
  })

  // Validate caller is authenticated (any logged-in user can ask — we don't
  // scope legs to a trip, they're shared cache).
  const userClient = createClient(SUPABASE_URL, SERVICE_ROLE, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false }
  })
  const { data: userData } = await userClient.auth.getUser()
  if (!userData?.user?.id)
    return json({ ok: false, error: 'unauthorized' }, 401)

  // Cache lookup — key on rounded lat/lng (4 decimals ≈ 11 m).
  const key = await sha1(
    `${round4(from.lat)},${round4(from.lng)}:${round4(to.lat)},${round4(to.lng)}:${mode}`
  )
  const nowIso = new Date().toISOString()
  const { data: cached } = await admin
    .from('leg_cache')
    .select('*')
    .eq('key', key)
    .gte('expires_at', nowIso)
    .maybeSingle()
  if (cached) {
    return json({
      ok: true,
      leg: {
        distance_m: cached.distance_m,
        duration_s: cached.duration_s,
        polyline: cached.polyline,
        mode,
        source: cached.source
      },
      source: 'cache'
    })
  }

  // Cache miss — call ORS unless we have no key (dev / misconfigured).
  if (!ORS_API_KEY) {
    const est = estimateLeg(from, to, mode)
    return json({ ok: true, leg: { ...est, mode }, source: 'estimate' })
  }

  const profile = ORS_PROFILE[mode]!
  const orsUrl = `https://api.heigit.org/v2/directions/${profile}/json`

  let distance_m: number
  let duration_s: number
  let polyline: string | null = null
  let source: 'ors' | 'estimate' = 'ors'

  try {
    const res = await fetch(orsUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: ORS_API_KEY,
        Accept: 'application/json',
        'User-Agent': 'Gala/1.0'
      },
      body: JSON.stringify({
        coordinates: [
          [from.lng, from.lat],
          [to.lng, to.lat]
        ]
      })
    })
    if (res.status === 429 || res.status === 403) {
      const est = estimateLeg(from, to, mode)
      distance_m = est.distance_m
      duration_s = est.duration_s
      source = 'estimate'
    } else if (!res.ok) {
      const est = estimateLeg(from, to, mode)
      distance_m = est.distance_m
      duration_s = est.duration_s
      source = 'estimate'
    } else {
      const data = await res.json()
      const route = data?.routes?.[0]
      if (!route?.summary) throw new Error('bad_ors_shape')
      distance_m = Math.round(route.summary.distance)
      duration_s = Math.round(route.summary.duration)
      polyline = route.geometry ?? null
    }
  } catch {
    const est = estimateLeg(from, to, mode)
    distance_m = est.distance_m
    duration_s = est.duration_s
    source = 'estimate'
  }

  const expiresAt = new Date(
    Date.now() + CACHE_TTL_DAYS * 86_400_000
  ).toISOString()

  // Write to cache (fire-and-forget — if it fails the user still got an answer).
  await admin.from('leg_cache').upsert({
    key,
    mode,
    distance_m,
    duration_s,
    polyline,
    source,
    expires_at: expiresAt
  })

  return json({
    ok: true,
    leg: { distance_m, duration_s, polyline, mode, source },
    source
  })
})
