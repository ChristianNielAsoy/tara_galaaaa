-- Gala — Phase 5a: Web Push subscriptions (VAPID)
-- Depends on: 002_tables.sql (profiles).
--
-- CLAUDE.md hard rule 1 (₱0/month): Web Push via VAPID is free. No FCM/APNS.
-- One profile can have many subscriptions (phone PWA, desktop PWA, etc.) —
-- each browser install generates a distinct endpoint URL.
--
-- Payload shape per browser spec:
--   endpoint TEXT — https push service URL (FCM/Mozilla/Edge, varies per browser)
--   p256dh   TEXT — base64url client public key (used by web-push to encrypt)
--   auth     TEXT — base64url auth secret   (used by web-push to encrypt)
--
-- UNIQUE on endpoint lets the service dedupe on resubscribe. 410 Gone from the
-- push service during send is the signal to delete the row (handled by the
-- edge function — see supabase/functions/send_push).

CREATE TABLE push_subscriptions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  endpoint    TEXT NOT NULL UNIQUE,
  p256dh      TEXT NOT NULL,
  auth        TEXT NOT NULL,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  last_used_at TIMESTAMPTZ
);

CREATE INDEX push_subscriptions_profile_idx ON push_subscriptions (profile_id);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Own rows only. The edge function uses the service role key and bypasses RLS,
-- so it can read everyone's subscriptions when dispatching.
CREATE POLICY "push_subscriptions_select" ON push_subscriptions FOR SELECT
  USING (profile_id = auth.uid());

CREATE POLICY "push_subscriptions_insert" ON push_subscriptions FOR INSERT
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "push_subscriptions_delete" ON push_subscriptions FOR DELETE
  USING (profile_id = auth.uid());
