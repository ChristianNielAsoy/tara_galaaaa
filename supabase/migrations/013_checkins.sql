-- Gala — Phase 4a: itinerary slot check-ins
-- Depends on: 001_functions.sql, 008_decide_plan.sql (itinerary_slots).
--
-- Each member can "check in" to an itinerary slot when they arrive, and "check
-- out" when they leave. The Today screen reads from here to show who is where
-- and to derive a "you're next" alert.

CREATE TABLE slot_checkins (
  slot_id          UUID REFERENCES itinerary_slots(id) ON DELETE CASCADE NOT NULL,
  profile_id       UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  checked_in_at    TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  checked_out_at   TIMESTAMPTZ,
  PRIMARY KEY (slot_id, profile_id),
  CHECK (checked_out_at IS NULL OR checked_out_at >= checked_in_at)
);

CREATE INDEX slot_checkins_profile_idx ON slot_checkins (profile_id);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE slot_checkins ENABLE ROW LEVEL SECURITY;

-- Trip members can see all check-ins on the trip (so Today screen can show
-- "Bea and Migs are already at the restaurant").
CREATE POLICY "slot_checkins_select" ON slot_checkins FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.itinerary_slots s
    JOIN public.itinerary_days d ON d.id = s.day_id
    WHERE s.id = slot_id AND public.is_trip_member(d.trip_id)
  ));

-- Members check themselves in; organizers can mark others (future).
CREATE POLICY "slot_checkins_insert" ON slot_checkins FOR INSERT
  WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.itinerary_slots s
      JOIN public.itinerary_days d ON d.id = s.day_id
      WHERE s.id = slot_id AND public.is_trip_member(d.trip_id)
    )
  );

-- Only the owner of the row can update (check-out time) or delete it.
CREATE POLICY "slot_checkins_update" ON slot_checkins FOR UPDATE
  USING (profile_id = auth.uid());

CREATE POLICY "slot_checkins_delete" ON slot_checkins FOR DELETE
  USING (profile_id = auth.uid());
