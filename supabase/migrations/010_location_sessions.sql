-- Gala — Phase 4b: location sharing sessions
-- Depends on: 001_functions.sql, 002_tables.sql, 003_policies.sql
--
-- Ephemeral by design: this table only records that a user is sharing location
-- for a trip until `expires_at`. The actual lat/lng positions are broadcast via
-- Supabase realtime channel `trip:<id>:location` and are NEVER persisted.
-- Per CLAUDE.md hard rule 6: opt-in per trip, time-limited, auto-stops at trip end,
-- past trips keep NO location history.

CREATE TABLE location_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  started_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  stopped_at  TIMESTAMPTZ,
  CHECK (expires_at > started_at)
);

-- Only one active (not stopped) session per (trip, profile) at a time.
-- A new startSession first clears any previous row for the pair.
CREATE UNIQUE INDEX location_sessions_one_active_per_pair
  ON location_sessions (trip_id, profile_id)
  WHERE stopped_at IS NULL;

CREATE INDEX location_sessions_trip_active_idx
  ON location_sessions (trip_id, expires_at)
  WHERE stopped_at IS NULL;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE location_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "location_sessions_select" ON location_sessions FOR SELECT
  USING (public.is_trip_member(trip_id));

-- Only you can start a session for yourself, and only on a trip you're in.
CREATE POLICY "location_sessions_insert" ON location_sessions FOR INSERT
  WITH CHECK (profile_id = auth.uid() AND public.is_trip_member(trip_id));

-- Only you can stop your own session (set stopped_at).
CREATE POLICY "location_sessions_update" ON location_sessions FOR UPDATE
  USING (profile_id = auth.uid());

-- Only you can delete your own session.
CREATE POLICY "location_sessions_delete" ON location_sessions FOR DELETE
  USING (profile_id = auth.uid());
