-- Gala — Phase 6a: trip templates
-- Depends on: 001_functions.sql, 002_tables.sql, 008_decide_plan.sql
--             (itinerary_days + itinerary_slots).
--
-- Opinionated starters so "New trip" never lands on an empty state.
-- Official templates (is_official = TRUE) are readable by every signed-in user.
-- Personal templates (future — is_official = FALSE) belong to one profile.
-- Seeded via `supabase/seeds/trip_templates.sql` — not a migration so the copy
-- can be iterated without churning the migration timeline.

-- ─── TEMPLATE TABLES ─────────────────────────────────────────────────────────

CREATE TABLE trip_templates (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT NOT NULL UNIQUE,
  name_en         TEXT NOT NULL,
  name_fil        TEXT NOT NULL,
  destination     TEXT NOT NULL,
  days            INT NOT NULL CHECK (days > 0 AND days <= 30),
  stage_defaults  JSONB DEFAULT '{}'::JSONB NOT NULL,
  sort_order      INT DEFAULT 0 NOT NULL,
  is_official     BOOLEAN DEFAULT TRUE NOT NULL,
  created_by      UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX trip_templates_official_idx
  ON trip_templates (sort_order) WHERE is_official = TRUE;
CREATE INDEX trip_templates_creator_idx
  ON trip_templates (created_by) WHERE is_official = FALSE;

CREATE TABLE trip_template_slots (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id   UUID REFERENCES trip_templates(id) ON DELETE CASCADE NOT NULL,
  day           INT NOT NULL CHECK (day >= 1),
  arrival_time  TIME,
  title         TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  kind          TEXT NOT NULL CHECK (kind IN ('travel','meal','stay','activity')),
  notes         TEXT CHECK (notes IS NULL OR char_length(notes) <= 500),
  sort_order    INT DEFAULT 0 NOT NULL
);

CREATE INDEX trip_template_slots_template_idx
  ON trip_template_slots (template_id, day, sort_order);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE trip_templates ENABLE ROW LEVEL SECURITY;

-- Official templates are visible to any signed-in user. Personal templates are
-- only visible to their creator.
CREATE POLICY "trip_templates_select" ON trip_templates FOR SELECT
  USING (
    is_official = TRUE
    OR created_by = auth.uid()
  );

CREATE POLICY "trip_templates_insert" ON trip_templates FOR INSERT
  WITH CHECK (
    (is_official = FALSE AND created_by = auth.uid())
  );

CREATE POLICY "trip_templates_update" ON trip_templates FOR UPDATE
  USING (is_official = FALSE AND created_by = auth.uid());

CREATE POLICY "trip_templates_delete" ON trip_templates FOR DELETE
  USING (is_official = FALSE AND created_by = auth.uid());

ALTER TABLE trip_template_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trip_template_slots_select" ON trip_template_slots FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.trip_templates t
    WHERE t.id = template_id
      AND (t.is_official = TRUE OR t.created_by = auth.uid())
  ));

CREATE POLICY "trip_template_slots_insert" ON trip_template_slots FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.trip_templates t
    WHERE t.id = template_id
      AND t.is_official = FALSE
      AND t.created_by = auth.uid()
  ));

CREATE POLICY "trip_template_slots_update" ON trip_template_slots FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.trip_templates t
    WHERE t.id = template_id
      AND t.is_official = FALSE
      AND t.created_by = auth.uid()
  ));

CREATE POLICY "trip_template_slots_delete" ON trip_template_slots FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.trip_templates t
    WHERE t.id = template_id
      AND t.is_official = FALSE
      AND t.created_by = auth.uid()
  ));

-- ─── RPC: start_trip_from_template ───────────────────────────────────────────
-- One-shot: creates the trip, its owner row, the day skeleton, and slots.
-- SECURITY DEFINER so RLS doesn't require the caller to be a member of a trip
-- that doesn't exist yet. Caller still needs auth.uid() to be non-null.
--
-- Returns the new trip_id. Raises if slug/template missing or starts_on is in
-- the past relative to NOW() beyond a 1-day grace (caller may be in a later
-- timezone than the DB).

CREATE OR REPLACE FUNCTION start_trip_from_template(
  p_template_id UUID,
  p_name        TEXT,
  p_starts_on   DATE
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid       UUID := auth.uid();
  v_template  RECORD;
  v_trip_id   UUID;
  v_day_rec   RECORD;
  v_day_id    UUID;
  v_day_date  DATE;
  v_day_ids   JSONB := '{}'::JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_signed_in';
  END IF;

  SELECT id, destination, days, stage_defaults
    INTO v_template
    FROM public.trip_templates
   WHERE id = p_template_id
     AND (is_official = TRUE OR created_by = v_uid);

  IF v_template.id IS NULL THEN
    RAISE EXCEPTION 'template_not_found';
  END IF;

  IF p_starts_on < CURRENT_DATE - INTERVAL '1 day' THEN
    RAISE EXCEPTION 'starts_on_in_past';
  END IF;

  -- 1. Create the trip.
  INSERT INTO public.trips (name, destination, owner_id, stage)
  VALUES (p_name, v_template.destination, v_uid, 'plan')
  RETURNING id INTO v_trip_id;

  -- 2. Owner as trip member. Uses auth.uid() so trip_members RLS passes if ever
  --    we re-run this through the API layer.
  INSERT INTO public.trip_members (trip_id, profile_id, role, is_active)
  VALUES (v_trip_id, v_uid, 'owner', TRUE);

  -- 3. Itinerary days. Collect (day INT -> day_id UUID) so we can look up the
  --    right day_id when inserting slots.
  FOR i IN 1..v_template.days LOOP
    v_day_date := p_starts_on + (i - 1);
    INSERT INTO public.itinerary_days (trip_id, date, sort)
    VALUES (v_trip_id, v_day_date, i - 1)
    RETURNING id INTO v_day_id;
    v_day_ids := jsonb_set(v_day_ids, ARRAY[i::TEXT], to_jsonb(v_day_id::TEXT));
  END LOOP;

  -- 4. Itinerary slots.
  FOR v_day_rec IN
    SELECT day, title, arrival_time, notes, sort_order
      FROM public.trip_template_slots
     WHERE template_id = p_template_id
     ORDER BY day, sort_order, arrival_time NULLS LAST
  LOOP
    -- Skip slots whose day exceeds the template length (defensive).
    IF v_day_rec.day > v_template.days THEN CONTINUE; END IF;

    v_day_id := (v_day_ids->>v_day_rec.day::TEXT)::UUID;
    IF v_day_id IS NULL THEN CONTINUE; END IF;

    INSERT INTO public.itinerary_slots (
      day_id, title, arrival_time, notes, sort, created_by
    ) VALUES (
      v_day_id, v_day_rec.title, v_day_rec.arrival_time, v_day_rec.notes,
      v_day_rec.sort_order, v_uid
    );
  END LOOP;

  RETURN v_trip_id;
END;
$$;

GRANT EXECUTE ON FUNCTION start_trip_from_template(UUID, TEXT, DATE) TO authenticated;
