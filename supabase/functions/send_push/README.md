# send_push edge function

Dispatches a Web Push notification to every `push_subscriptions` row that
belongs to `user_id`, skipping users who have muted the given `trip_id`.
Cleans up stale subscriptions on 404/410 responses from the push service.

## Prereqs — one-time, manual

1. Generate a VAPID keypair locally:

   ```bash
   npx web-push generate-vapid-keys
   ```

2. Set the *public* key on the client (safe to expose):

   ```
   # .env.local
   VITE_VAPID_PUBLIC_KEY=<public>
   ```

3. Set the *private* key as a Supabase secret (never commit it):

   ```bash
   supabase secrets set VAPID_PRIVATE_KEY=<private>
   supabase secrets set VAPID_PUBLIC_KEY=<public>
   supabase secrets set VAPID_SUBJECT=mailto:you@example.com
   ```

4. Deploy:

   ```bash
   supabase functions deploy send_push
   ```

## Invocation

```jsonc
POST /functions/v1/send_push
Authorization: Bearer <service-role-key-or-anon-with-rls-aware-call>
Content-Type: application/json

{
  "user_id": "<uuid>",
  "trip_id": "<uuid>",          // optional; skips if muted
  "payload": {
    "title": "Mila paid you ₱250",
    "body":  "GCash · Verify to close balance",
    "deep_link": "/trip/<id>/settle"
  }
}
```

Response: `{ sent, failed, stale_removed, muted? }`.

## Called from

- DB triggers (`SELECT net.http_post(…)` from `pg_net`) — chat mention,
  trip alert ≥ priority 5, settlement verified, handover proposed
- Scheduled edge function (cron) — nightly payment-reminder sweep

## ₱0/month notes

- Supabase Edge Functions: 500k invocations/month free (Hobby).
- Web Push: free (VAPID — no FCM/APNS account needed).
- One nightly cron + a handful of trigger-fired pushes per trip per day
  stays well inside the free tier for a 5-barkada test group.
