// Gala — Phase 5a: send_push edge function
//
// Supabase Edge Runtime (Deno). Uses npm:web-push via Deno's npm compat.
//
// Secrets (set via `supabase secrets set …`):
//   VAPID_PUBLIC_KEY   — same string as VITE_VAPID_PUBLIC_KEY
//   VAPID_PRIVATE_KEY  — generated once, kept server-side
//   VAPID_SUBJECT      — a mailto: or https: URL identifying the sender
//   SUPABASE_URL                  — auto-injected
//   SUPABASE_SERVICE_ROLE_KEY     — auto-injected
//
// Request body:
//   {
//     user_id:   string (uuid, required),
//     trip_id?:  string (uuid, optional — if present and member is muted,
//                        we skip dispatch for this user),
//     payload: {
//       title:     string,
//       body:      string,
//       deep_link?: string      // e.g. "/trip/<id>/chat"
//     }
//   }
//
// Response: { sent: number, failed: number, stale_removed: number }
//
// Invocation pattern: internal only. Call from:
//   - DB triggers (via pg_net.http_post) for chat mentions / trip alerts /
//     settlement verified / handover proposed
//   - A cron job (edge function schedule) for nightly payment reminders
//   - Client-side rarely (we prefer server-side triggers)
//
// web-push cleans up stale subscriptions (410 Gone / 404 Not Found) by
// deleting the push_subscriptions row — the browser later resubscribes on
// next app open, so the user gets back a fresh endpoint.

// @ts-expect-error Deno-only import paths; types resolve at deploy time.
import webpush from 'npm:web-push@3.6.7'
// @ts-expect-error Deno-only.
import { createClient } from 'npm:@supabase/supabase-js@2'

// Deno env is read via Deno.env.get — guard the type for local linters.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const Deno: any

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const VAPID_PUBLIC = Deno.env.get('VAPID_PUBLIC_KEY')!
const VAPID_PRIVATE = Deno.env.get('VAPID_PRIVATE_KEY')!
const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:admin@gala.app'

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE)

interface PushPayload {
  title: string
  body: string
  deep_link?: string
}

interface SendRequest {
  user_id: string
  trip_id?: string
  payload: PushPayload
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  let body: SendRequest
  try {
    body = await req.json()
  } catch {
    return json({ error: 'invalid_json' }, 400)
  }

  const { user_id, trip_id, payload } = body
  if (!user_id || !payload?.title || !payload?.body) {
    return json({ error: 'missing_fields' }, 400)
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false }
  })

  // Skip if the user has muted this trip.
  if (trip_id) {
    const { data: tm } = await admin
      .from('trip_members')
      .select('notifications_muted')
      .eq('trip_id', trip_id)
      .eq('profile_id', user_id)
      .maybeSingle()
    if (tm?.notifications_muted) {
      return json({ sent: 0, failed: 0, stale_removed: 0, muted: true })
    }
  }

  // Fetch every subscription (one per device/browser install) for this user.
  const { data: subs, error } = await admin
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .eq('profile_id', user_id)

  if (error) return json({ error: error.message }, 500)
  if (!subs || subs.length === 0) {
    return json({ sent: 0, failed: 0, stale_removed: 0 })
  }

  const notification = JSON.stringify({
    title: payload.title,
    body: payload.body,
    deep_link: payload.deep_link ?? '/'
  })

  let sent = 0
  let failed = 0
  let staleRemoved = 0
  const staleIds: string[] = []

  await Promise.all(
    subs.map(
      async (sub: {
        id: string
        endpoint: string
        p256dh: string
        auth: string
      }) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth }
            },
            notification
          )
          sent++
          // Touch last_used_at so we can later GC subs that haven't delivered in months.
          await admin
            .from('push_subscriptions')
            .update({ last_used_at: new Date().toISOString() })
            .eq('id', sub.id)
        } catch (e) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const status = (e as any)?.statusCode
          if (status === 404 || status === 410) {
            staleIds.push(sub.id)
            staleRemoved++
          } else {
            failed++
          }
        }
      }
    )
  )

  if (staleIds.length > 0) {
    await admin.from('push_subscriptions').delete().in('id', staleIds)
  }

  return json({ sent, failed, stale_removed: staleRemoved })
})

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}
