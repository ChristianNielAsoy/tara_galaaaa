-- Gala — Phase 3e/3f/3g tables: polls, itinerary, tasks, ambagan
-- Also: trips column additions for Phase 3d (handover + member-edit permission)
-- Depends on: 002_tables.sql, 003_policies.sql

-- ─── TRIPS: phase 3d columns ──────────────────────────────────────────────────

ALTER TABLE trips
  ADD COLUMN IF NOT EXISTS pending_owner_id  UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS allow_member_edit BOOLEAN DEFAULT TRUE;

-- ─── POLLS ───────────────────────────────────────────────────────────────────

CREATE TABLE polls (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     UUID REFERENCES trips(id) ON DELETE CASCADE,
  question    TEXT NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('destination','date','custom')),
  status      TEXT DEFAULT 'open' CHECK (status IN ('open','closed','decided')),
  multi_vote  BOOLEAN DEFAULT FALSE,
  created_by  UUID REFERENCES profiles(id),
  decided_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE poll_options (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id         UUID REFERENCES polls(id) ON DELETE CASCADE,
  label           TEXT NOT NULL,
  value           TEXT,
  proposed_by     UUID REFERENCES profiles(id),
  is_shortlisted  BOOLEAN DEFAULT FALSE,
  is_winner       BOOLEAN DEFAULT FALSE,
  sort_order      SMALLINT DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE poll_votes (
  poll_id     UUID REFERENCES polls(id) ON DELETE CASCADE,
  option_id   UUID REFERENCES poll_options(id) ON DELETE CASCADE,
  profile_id  UUID REFERENCES profiles(id) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (poll_id, option_id, profile_id)
);

CREATE INDEX poll_votes_poll_idx    ON poll_votes (poll_id);
CREATE INDEX poll_votes_profile_idx ON poll_votes (profile_id);

-- ─── ITINERARY ───────────────────────────────────────────────────────────────

CREATE TABLE itinerary_days (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id  UUID REFERENCES trips(id) ON DELETE CASCADE,
  date     DATE NOT NULL,
  label    TEXT,
  sort     SMALLINT DEFAULT 0,
  UNIQUE (trip_id, date)
);

CREATE TABLE itinerary_slots (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_id          UUID REFERENCES itinerary_days(id) ON DELETE CASCADE,
  place_id        UUID REFERENCES places(id),
  title           TEXT,
  arrival_time    TIME,
  departure_time  TIME,
  notes           TEXT,
  sort            SMALLINT DEFAULT 0,
  created_by      UUID REFERENCES profiles(id),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TRIP TASKS ──────────────────────────────────────────────────────────────

CREATE TABLE trip_tasks (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id      UUID REFERENCES trips(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  assigned_to  UUID REFERENCES profiles(id),
  is_done      BOOLEAN DEFAULT FALSE,
  due_date     DATE,
  created_by   UUID REFERENCES profiles(id),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── AMBAGAN (TRIP FUND) ─────────────────────────────────────────────────────

CREATE TABLE ambagan (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id             UUID REFERENCES trips(id) ON DELETE CASCADE,
  label               TEXT NOT NULL DEFAULT 'Trip Fund',
  target_centavos     BIGINT NOT NULL CHECK (target_centavos > 0),
  per_person_centavos BIGINT,
  deadline            DATE,
  created_by          UUID REFERENCES profiles(id),
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ambagan_contributions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ambagan_id        UUID REFERENCES ambagan(id) ON DELETE CASCADE,
  profile_id        UUID REFERENCES profiles(id) NOT NULL,
  amount_centavos   BIGINT NOT NULL CHECK (amount_centavos > 0),
  paid_at           TIMESTAMPTZ DEFAULT NOW(),
  confirmed_by      UUID REFERENCES profiles(id),
  confirmed_at      TIMESTAMPTZ,
  note              TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ambagan_contributions_ambagan_idx  ON ambagan_contributions (ambagan_id);
CREATE INDEX ambagan_contributions_profile_idx  ON ambagan_contributions (profile_id);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

-- Polls
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "polls_select" ON polls FOR SELECT USING (public.is_trip_member(trip_id));
CREATE POLICY "polls_insert" ON polls FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));
CREATE POLICY "polls_update" ON polls FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- Poll options
ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY;
CREATE POLICY "poll_options_select" ON poll_options FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.polls p WHERE p.id = poll_id AND public.is_trip_member(p.trip_id)));
CREATE POLICY "poll_options_insert" ON poll_options FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.polls p
    WHERE p.id = poll_id AND p.status = 'open'
    AND public.trip_member_role(p.trip_id) IN ('owner','co-organizer','member')));
CREATE POLICY "poll_options_update" ON poll_options FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.polls p WHERE p.id = poll_id
    AND (proposed_by = auth.uid() OR public.trip_member_role(p.trip_id) IN ('owner','co-organizer'))));

-- Poll votes
ALTER TABLE poll_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "poll_votes_select" ON poll_votes FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.polls p WHERE p.id = poll_id AND public.is_trip_member(p.trip_id)));
CREATE POLICY "poll_votes_insert" ON poll_votes FOR INSERT
  WITH CHECK (profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.polls p
      WHERE p.id = poll_id AND p.status = 'open' AND public.is_trip_member(p.trip_id)));
CREATE POLICY "poll_votes_delete" ON poll_votes FOR DELETE USING (profile_id = auth.uid());

-- Itinerary days
ALTER TABLE itinerary_days ENABLE ROW LEVEL SECURITY;
CREATE POLICY "itinerary_days_select" ON itinerary_days FOR SELECT USING (public.is_trip_member(trip_id));
CREATE POLICY "itinerary_days_insert" ON itinerary_days FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));
CREATE POLICY "itinerary_days_update" ON itinerary_days FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "itinerary_days_delete" ON itinerary_days FOR DELETE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- Itinerary slots
ALTER TABLE itinerary_slots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "itinerary_slots_select" ON itinerary_slots FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.itinerary_days d WHERE d.id = day_id AND public.is_trip_member(d.trip_id)));
CREATE POLICY "itinerary_slots_insert" ON itinerary_slots FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.itinerary_days d WHERE d.id = day_id
    AND public.trip_member_role(d.trip_id) IN ('owner','co-organizer','member')));
CREATE POLICY "itinerary_slots_update" ON itinerary_slots FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.itinerary_days d WHERE d.id = day_id
    AND (created_by = auth.uid() OR public.trip_member_role(d.trip_id) IN ('owner','co-organizer'))));
CREATE POLICY "itinerary_slots_delete" ON itinerary_slots FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.itinerary_days d WHERE d.id = day_id
    AND (created_by = auth.uid() OR public.trip_member_role(d.trip_id) IN ('owner','co-organizer'))));

-- Trip tasks
ALTER TABLE trip_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "trip_tasks_select" ON trip_tasks FOR SELECT USING (public.is_trip_member(trip_id));
CREATE POLICY "trip_tasks_insert" ON trip_tasks FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));
CREATE POLICY "trip_tasks_update" ON trip_tasks FOR UPDATE
  USING (assigned_to = auth.uid() OR created_by = auth.uid()
    OR public.trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "trip_tasks_delete" ON trip_tasks FOR DELETE
  USING (created_by = auth.uid() OR public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- Ambagan
ALTER TABLE ambagan ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ambagan_select" ON ambagan FOR SELECT USING (public.is_trip_member(trip_id));
CREATE POLICY "ambagan_insert" ON ambagan FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "ambagan_update" ON ambagan FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- Ambagan contributions
ALTER TABLE ambagan_contributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ambagan_contributions_select" ON ambagan_contributions FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.ambagan a WHERE a.id = ambagan_id AND public.is_trip_member(a.trip_id)));
CREATE POLICY "ambagan_contributions_insert" ON ambagan_contributions FOR INSERT
  WITH CHECK (profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.ambagan a WHERE a.id = ambagan_id AND public.is_trip_member(a.trip_id)));
CREATE POLICY "ambagan_contributions_update" ON ambagan_contributions FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.ambagan a WHERE a.id = ambagan_id
    AND (profile_id = auth.uid() OR public.trip_member_role(a.trip_id) IN ('owner','co-organizer'))));
