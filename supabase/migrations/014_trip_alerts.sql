-- Gala — Phase 4a: trip alerts
-- Depends on: 001_functions.sql, 002_tables.sql (trips).
--
-- Design decision: HYBRID (persisted + derived).
--
--   This table stores alerts that CAN'T be inferred from existing data:
--   organizer announcements, payment-details-changed notifications
--   (CLAUDE.md hard rule 5), late-expense warnings after a trip is locked,
--   trip-lock notices, etc.
--
--   Alerts that CAN be inferred — "slot starts in 30 min", "task overdue",
--   "you owe ₱X" — are derived in `useAlerts.ts` from already-loaded
--   itinerary_slots / trip_tasks / settlements rows. Deriving avoids a write
--   per tick and keeps the table small.
--
--   Dismissal here is trip-wide (`dismissed_at`), not per-user. If a member
--   needs personal dismissal (e.g. "ignore this pay-change warning"), a
--   follow-up migration can add a `alert_dismissals` (alert_id, profile_id)
--   table. Trip-wide was enough for the Today 5ad "one alert at a time" rule.
--
-- Priority convention: higher number = more urgent. `ORDER BY priority DESC`
-- picks the top alert. Defaults to 50 (medium) so organizer notes land in
-- the middle unless they tune it.

CREATE TABLE trip_alerts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id       UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  kind          TEXT NOT NULL CHECK (kind IN (
                  'pay_details_changed',
                  'organizer_note',
                  'late_expense',
                  'trip_locked',
                  'custom'
                )),
  body          TEXT NOT NULL,
  priority      SMALLINT DEFAULT 50 NOT NULL CHECK (priority BETWEEN 0 AND 100),
  created_by    UUID REFERENCES profiles(id),
  created_at    TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  dismissed_at  TIMESTAMPTZ,
  dismissed_by  UUID REFERENCES profiles(id)
);

CREATE INDEX trip_alerts_trip_active_idx
  ON trip_alerts (trip_id, priority DESC)
  WHERE dismissed_at IS NULL;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE trip_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trip_alerts_select" ON trip_alerts FOR SELECT
  USING (public.is_trip_member(trip_id));

-- Members can insert `organizer_note` / `custom`; system-ish kinds are expected
-- to be written by SECURITY DEFINER functions in later migrations
-- (e.g. a trigger on payment_handles → pay_details_changed).
CREATE POLICY "trip_alerts_insert" ON trip_alerts FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));

-- Any trip member can dismiss (clears the group-wide badge).
CREATE POLICY "trip_alerts_update" ON trip_alerts FOR UPDATE
  USING (public.is_trip_member(trip_id));
