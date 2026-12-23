-- Gala — Phase 6c: AI-usage ledger (rate-limit source of truth)
-- Depends on: 002_tables.sql (profiles).
--
-- ₱0/month constraint: Gemini free tier is 15 req/min / 1M tokens/day
-- shared across every user of this API key. To keep one trip from eating
-- the whole quota we rate-limit per user: 5 calls / user / hour. Enforced
-- server-side in the `ai_proxy` edge function by counting rows inserted
-- in the trailing hour. Tiny table — one row per call; trim via cron if
-- it ever grows (unlikely at 120 rows/user/day worst case).
--
-- Rows are inserted by the edge function using the service-role key, so
-- INSERT policy is intentionally omitted — direct INSERTs from clients
-- would let someone poison their own counter downward (or rather, the
-- rate limit works even if a client lies because the service-role count
-- is the authoritative one).

CREATE TABLE ai_usage (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  call_kind  TEXT NOT NULL
               CHECK (call_kind IN ('settlement_hint','smart_category','describe_receipt')),
  called_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  tokens_used INT,  -- optional; edge fn may fill from Gemini response
  succeeded  BOOLEAN DEFAULT TRUE NOT NULL
);

CREATE INDEX ai_usage_profile_time_idx
  ON ai_usage (profile_id, called_at DESC);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE ai_usage ENABLE ROW LEVEL SECURITY;

-- Own rows only; lets the UI show "4 of 5 AI calls left this hour".
CREATE POLICY "ai_usage_select_own" ON ai_usage FOR SELECT
  USING (profile_id = auth.uid());

-- No INSERT/UPDATE/DELETE policies — service role bypasses RLS, clients
-- can never write their own usage row.
