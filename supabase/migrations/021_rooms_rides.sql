-- Gala — Phase 5d + 5e: room and ride assignments
-- Depends on: 002_tables.sql (trips, profiles), 001_functions.sql.
--
-- Rooms and rides are structurally identical (a labeled container + a set of
-- member assignments), so they live in one migration. Capacity is advisory —
-- validated in the composable to give the UI a friendly "room is full" nudge
-- rather than an RLS-ish 500. A trigger would push backend complexity we
-- don't need for Phase 5.
--
-- sort_order lets the organizer arrange rooms as "Villa A Room 1, Villa A
-- Room 2, Villa B Room 1, …" without re-encoding that into the label.

-- ─── ROOMS ───────────────────────────────────────────────────────────────────

CREATE TABLE trip_rooms (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  label       TEXT NOT NULL CHECK (char_length(label) BETWEEN 1 AND 100),
  capacity    INT CHECK (capacity IS NULL OR capacity > 0),
  notes       TEXT CHECK (notes IS NULL OR char_length(notes) <= 500),
  sort_order  INT DEFAULT 0 NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX trip_rooms_trip_idx ON trip_rooms (trip_id, sort_order);

CREATE TABLE trip_room_assignments (
  room_id     UUID REFERENCES trip_rooms(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  assigned_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (room_id, profile_id)
);

CREATE INDEX trip_room_assignments_profile_idx ON trip_room_assignments (profile_id);

-- ─── RIDES ───────────────────────────────────────────────────────────────────

CREATE TABLE trip_rides (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id           UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  label             TEXT NOT NULL CHECK (char_length(label) BETWEEN 1 AND 100),
  driver_profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  capacity          INT CHECK (capacity IS NULL OR capacity > 0),
  departure_time    TIMESTAMPTZ,
  notes             TEXT CHECK (notes IS NULL OR char_length(notes) <= 500),
  sort_order        INT DEFAULT 0 NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX trip_rides_trip_idx ON trip_rides (trip_id, sort_order);

CREATE TABLE trip_ride_assignments (
  ride_id     UUID REFERENCES trip_rides(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  assigned_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (ride_id, profile_id)
);

CREATE INDEX trip_ride_assignments_profile_idx ON trip_ride_assignments (profile_id);

-- ─── RLS ─────────────────────────────────────────────────────────────────────
-- All four tables: trip members read; organizers (owner/co-organizer) write.

ALTER TABLE trip_rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trip_rooms_select" ON trip_rooms FOR SELECT
  USING (public.is_trip_member(trip_id));
CREATE POLICY "trip_rooms_insert" ON trip_rooms FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "trip_rooms_update" ON trip_rooms FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "trip_rooms_delete" ON trip_rooms FOR DELETE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

ALTER TABLE trip_room_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trip_room_assignments_select" ON trip_room_assignments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.trip_rooms r
    WHERE r.id = room_id AND public.is_trip_member(r.trip_id)
  ));
CREATE POLICY "trip_room_assignments_insert" ON trip_room_assignments FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.trip_rooms r
    WHERE r.id = room_id
      AND public.trip_member_role(r.trip_id) IN ('owner','co-organizer')
  ));
CREATE POLICY "trip_room_assignments_delete" ON trip_room_assignments FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.trip_rooms r
    WHERE r.id = room_id
      AND (public.trip_member_role(r.trip_id) IN ('owner','co-organizer')
           OR profile_id = auth.uid())
  ));

ALTER TABLE trip_rides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trip_rides_select" ON trip_rides FOR SELECT
  USING (public.is_trip_member(trip_id));
CREATE POLICY "trip_rides_insert" ON trip_rides FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "trip_rides_update" ON trip_rides FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "trip_rides_delete" ON trip_rides FOR DELETE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

ALTER TABLE trip_ride_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trip_ride_assignments_select" ON trip_ride_assignments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.trip_rides r
    WHERE r.id = ride_id AND public.is_trip_member(r.trip_id)
  ));
CREATE POLICY "trip_ride_assignments_insert" ON trip_ride_assignments FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.trip_rides r
    WHERE r.id = ride_id
      AND public.trip_member_role(r.trip_id) IN ('owner','co-organizer')
  ));
CREATE POLICY "trip_ride_assignments_delete" ON trip_ride_assignments FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.trip_rides r
    WHERE r.id = ride_id
      AND (public.trip_member_role(r.trip_id) IN ('owner','co-organizer')
           OR profile_id = auth.uid())
  ));
