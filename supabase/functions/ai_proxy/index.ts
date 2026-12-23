// Gala — Phase 6c: AI edge-function proxy
//
// Deno runtime. Proxies to Google Gemini (free tier) so the API key never
// leaves the server. One endpoint, three "kinds" of call chosen by the
// `kind` body field.
//
// Secrets (set via `supabase secrets set …`):
//   GEMINI_API_KEY             — AI Studio key, free tier
//   SUPABASE_URL               — auto-injected
//   SUPABASE_SERVICE_ROLE_KEY  — auto-injected (used for ai_usage inserts)
//
// Rate limit: 5 calls / user / trailing hour. Counted from `ai_usage`
// using the service-role client (bypasses RLS). A client that mashes the
// button past the limit gets `{ ok:false, error:'rate_limited' }`.
//
// Request body shape:
//   { kind: 'settlement_hint',   payload: { settlements: [...] } }
//   { kind: 'smart_category',    payload: { description: string } }
//   { kind: 'describe_receipt',  payload: { image_base64: string } }
//
// Response: { ok: true, result } | { ok: false, error, message? }
//
// CLAUDE.md principles:
//   - Free tier only. 1M tokens/day quota belongs to everyone, so each
//     prompt is kept tight (<400 input tokens, output capped at 128 tokens
//     for hint/category, 512 for receipt).
//   - AI output is ALWAYS editable in the UI — this function returns a
//     suggestion, never a committed change. The UI composable (`useAI`)
//     surfaces the raw string + the user edits before saving.

// @ts-expect-error Deno-only npm compatibility.
import { createClient } from 'npm:@supabase/supabase-js@2'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const Deno: any

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')!

// Flash is the free-tier workhorse. Vision variants accept inline image data
// on the same endpoint — so we don't need two model paths.
const MODEL = 'gemini-1.5-flash-latest'
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`

// Rate limit: 5 successful calls per profile per trailing 60 min.
const RATE_WINDOW_MS = 60 * 60 * 1000
const RATE_LIMIT = 5

// ── Category taxonomy (kept in sync with the UI's fixed set) ──────────────
const CATEGORIES = [
  'travel',
  'food',
  'stay',
  'activity',
  'drinks',
  'groceries',
  'gas',
  'tolls',
  'tips',
  'shopping',
  'other'
]

type CallKind = 'settlement_hint' | 'smart_category' | 'describe_receipt'

interface SettlementRow {
  from: string
  to: string
  amount_centavos: number
}

interface Payload {
  settlements?: SettlementRow[]
  description?: string
  image_base64?: string
  // Optional MIME type for vision calls (defaults to image/jpeg).
  image_mime?: string
}

interface BodyShape {
  kind: CallKind
  payload: Payload
}

// ── Entry point ──────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
Deno.serve(async (req: Request) => {
  if (req.method !== 'POST')
    return new Response('Method not allowed', { status: 405 })

  // Resolve the caller from the user JWT so we can rate-limit per profile.
  const authHeader = req.headers.get('Authorization') ?? ''
  const jwt = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
  if (!jwt) return json({ ok: false, error: 'not_signed_in' }, 401)

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${jwt}` } }
  })

  const { data: userData, error: userErr } = await admin.auth.getUser(jwt)
  if (userErr || !userData?.user)
    return json({ ok: false, error: 'not_signed_in' }, 401)
  const profileId = userData.user.id

  let body: BodyShape
  try {
    body = await req.json()
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400)
  }
  if (!body?.kind || !body?.payload)
    return json({ ok: false, error: 'missing_fields' }, 400)

  // Rate check — service role ignores RLS, so `admin.from('ai_usage')…`
  // sees every row for this user regardless of the JWT.
  const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString()
  const { count: usageCount } = await admin
    .from('ai_usage')
    .select('id', { count: 'exact', head: true })
    .eq('profile_id', profileId)
    .gte('called_at', since)

  if ((usageCount ?? 0) >= RATE_LIMIT) {
    return json(
      {
        ok: false,
        error: 'rate_limited',
        retry_after_seconds: RATE_WINDOW_MS / 1000
      },
      429
    )
  }

  // Dispatch.
  let result: unknown
  let succeeded = true
  try {
    if (body.kind === 'settlement_hint')
      result = await settlementHint(body.payload)
    else if (body.kind === 'smart_category')
      result = await smartCategory(body.payload)
    else if (body.kind === 'describe_receipt')
      result = await describeReceipt(body.payload)
    else return json({ ok: false, error: 'unknown_kind' }, 400)
  } catch (e) {
    succeeded = false
    const msg = e instanceof Error ? e.message : String(e)
    // Still log the call so a user spamming failing prompts hits the limit.
    await admin
      .from('ai_usage')
      .insert({ profile_id: profileId, call_kind: body.kind, succeeded: false })
    return json({ ok: false, error: 'ai_declined', message: msg }, 502)
  }

  await admin.from('ai_usage').insert({
    profile_id: profileId,
    call_kind: body.kind,
    succeeded
  })

  return json({ ok: true, result })
})

// ── Call kinds ────────────────────────────────────────────────────────────

async function settlementHint(p: Payload): Promise<string> {
  const settlements = p.settlements ?? []
  if (settlements.length === 0)
    return 'Walang settlement — pantay-pantay kayo. 🙌'

  const lines = settlements
    .slice(0, 20)
    .map(s => `${s.from} → ${s.to}: ₱${(s.amount_centavos / 100).toFixed(2)}`)
    .join('\n')

  const prompt =
    'Ikaw ay isang maikli at masayang settlement summarizer para sa isang barkada. ' +
    'Isa lang o dalawang pangungusap. Taglish. Walang emoji maliban sa 1 kung bagay. ' +
    'Walang pangalan ng app. Ipakita kung sino ang may pinakamalaking babayaran at ano ang susunod na hakbang. ' +
    '\n\nSettlements:\n' +
    lines

  const text = await gemini(prompt, { maxOutputTokens: 128, temperature: 0.4 })
  return text.trim().slice(0, 240)
}

async function smartCategory(p: Payload): Promise<string> {
  const desc = (p.description ?? '').trim().slice(0, 200)
  if (!desc) return 'other'

  const prompt =
    'Classify the following Philippine trip expense description into EXACTLY ONE of these categories ' +
    '(return ONLY the category word, lowercase, no punctuation):\n' +
    CATEGORIES.join(', ') +
    `\n\nDescription: "${desc}"\n\nCategory:`

  const raw = (await gemini(prompt, { maxOutputTokens: 8, temperature: 0 }))
    .trim()
    .toLowerCase()
  const cleaned = raw.replace(/[^a-z]/g, '')
  return CATEGORIES.includes(cleaned) ? cleaned : 'other'
}

async function describeReceipt(p: Payload): Promise<{
  amount_candidates: string[]
  description_candidates: string[]
}> {
  const image = p.image_base64 ?? ''
  if (!image) throw new Error('missing_image')

  const prompt =
    'Here is a receipt photo from a trip in the Philippines. ' +
    'Extract (A) up to 3 likely TOTAL amounts you see on the receipt (strings only, keep the currency symbol if present) ' +
    'and (B) up to 3 likely merchant or purchase descriptions (short, no address). ' +
    'Return STRICT JSON: {"amount_candidates":["…"],"description_candidates":["…"]}. ' +
    'If unclear, return empty arrays.'

  const text = await geminiVision(prompt, image, p.image_mime ?? 'image/jpeg', {
    maxOutputTokens: 512,
    temperature: 0.1
  })

  // Strip code fences / extra prose; find the first JSON object.
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) return { amount_candidates: [], description_candidates: [] }
  try {
    const parsed = JSON.parse(match[0]) as {
      amount_candidates?: string[]
      description_candidates?: string[]
    }
    return {
      amount_candidates: (parsed.amount_candidates ?? [])
        .slice(0, 3)
        .map(String),
      description_candidates: (parsed.description_candidates ?? [])
        .slice(0, 3)
        .map(String)
    }
  } catch {
    return { amount_candidates: [], description_candidates: [] }
  }
}

// ── Gemini plumbing ──────────────────────────────────────────────────────

interface GenConfig {
  maxOutputTokens: number
  temperature: number
}

async function gemini(prompt: string, cfg: GenConfig): Promise<string> {
  const res = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: cfg
    })
  })
  if (!res.ok) throw new Error(`gemini_http_${res.status}`)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any = await res.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
  if (!text) throw new Error('empty_response')
  return String(text)
}

async function geminiVision(
  prompt: string,
  imageB64: string,
  mime: string,
  cfg: GenConfig
): Promise<string> {
  // Strip a data URI prefix if the client sent one.
  const clean = imageB64.replace(/^data:[^,]+,/, '')
  const res = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            { inlineData: { mimeType: mime, data: clean } }
          ]
        }
      ],
      generationConfig: cfg
    })
  })
  if (!res.ok) throw new Error(`gemini_http_${res.status}`)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any = await res.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
  if (!text) throw new Error('empty_response')
  return String(text)
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}
