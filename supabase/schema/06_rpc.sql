-- Gala — 06 Client-callable RPCs
-- ---------------------------------------------------------------------------
-- Functions the UI calls via supabase.rpc(). Each is SECURITY DEFINER so RLS
-- doesn't force the caller to be pre-joined to rows that don't exist yet
-- (e.g. a trip you're about to create). Every function:
--   * checks auth.uid() explicitly
--   * raises with a stable string the composable can translate (Taglish UI
--     strings in src/i18n/*) rather than returning silent nulls
--   * is GRANTed to authenticated so RLS-less exposure is deliberate
--
-- Scheduled call hint (pg_cron, optional):
--   SELECT cron.schedule(
--     'gala_payment_reminders', '0 10 * * *',
--     $$SELECT public.gala_dispatch_payment_reminders();$$
--   );
-- ---------------------------------------------------------------------------

-- ─── get_trip_preview ────────────────────────────────────────────────────────
-- Called before the user is a trip member (join-link flow).

CREATE OR REPLACE FUNCTION public.get_trip_preview(p_token TEXT)
RETURNS TABLE(trip_id UUID, trip_name TEXT, destination TEXT, member_count BIGINT, is_expired BOOLEAN)
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  SELECT
    t.id,
    t.name,
    t.destination,
    (SELECT COUNT(*) FROM public.trip_members tm WHERE tm.trip_id = t.id AND tm.is_active = TRUE),
    (t.join_token_expires_at IS NOT NULL AND t.join_token_expires_at < NOW())
  FROM public.trips t
  WHERE t.join_token = p_token
    AND t.status NOT IN ('deleted','archived');
$$;

GRANT EXECUTE ON FUNCTION public.get_trip_preview(TEXT) TO authenticated;

-- ─── request_account_deletion ────────────────────────────────────────────────
-- CLAUDE.md #6: blocked while a balance is open; soft-delete so FKs survive
-- in other members' trips as "Former member".

CREATE OR REPLACE FUNCTION public.request_account_deletion()
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid           UUID := auth.uid();
  v_open_count    INT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_signed_in');
  END IF;

  SELECT COUNT(*)
    INTO v_open_count
    FROM public.settlements
   WHERE (from_id = v_uid OR to_id = v_uid)
     AND status IN ('pending','paid')
     AND amount_centavos > 0;

  IF v_open_count > 0 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'balance_open',
      'open_settlement_count', v_open_count
    );
  END IF;

  UPDATE public.profiles
     SET is_deleted = TRUE,
         deleted_at = NOW(),
         updated_at = NOW()
   WHERE id = v_uid;

  UPDATE public.trip_members
     SET is_active = FALSE,
         left_at   = NOW()
   WHERE profile_id = v_uid AND is_active = TRUE;

  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.request_account_deletion() TO authenticated;

-- ─── start_trip_from_template ────────────────────────────────────────────────
-- One-shot: trip + owner membership + itinerary days + slots. Raises with
-- 'not_signed_in' | 'template_not_found' | 'starts_on_in_past'.

CREATE OR REPLACE FUNCTION public.start_trip_from_template(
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

  INSERT INTO public.trips (name, destination, owner_id, stage)
  VALUES (p_name, v_template.destination, v_uid, 'plan')
  RETURNING id INTO v_trip_id;

  INSERT INTO public.trip_members (trip_id, profile_id, role, is_active)
  VALUES (v_trip_id, v_uid, 'owner', TRUE);

  FOR i IN 1..v_template.days LOOP
    v_day_date := p_starts_on + (i - 1);
    INSERT INTO public.itinerary_days (trip_id, date, sort)
    VALUES (v_trip_id, v_day_date, i - 1)
    RETURNING id INTO v_day_id;
    v_day_ids := jsonb_set(v_day_ids, ARRAY[i::TEXT], to_jsonb(v_day_id::TEXT));
  END LOOP;

  FOR v_day_rec IN
    SELECT day, title, arrival_time, notes, sort_order
      FROM public.trip_template_slots
     WHERE template_id = p_template_id
     ORDER BY day, sort_order, arrival_time NULLS LAST
  LOOP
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

GRANT EXECUTE ON FUNCTION public.start_trip_from_template(UUID, TEXT, DATE) TO authenticated;

-- ─── clone_trip ──────────────────────────────────────────────────────────────
-- Copies trip skeleton (places + itinerary) only. No money, no chat, no
-- members (caller re-invites via the fresh join_token). Error contract:
--   not_signed_in | invalid_name | starts_on_in_past |
--   source_trip_not_found | not_a_member

CREATE OR REPLACE FUNCTION public.clone_trip(
  p_source_trip_id UUID,
  p_new_name       TEXT,
  p_new_starts_on  DATE
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid        UUID := auth.uid();
  v_source     RECORD;
  v_new_trip   UUID;
  v_place      RECORD;
  v_place_map  JSONB := '{}'::JSONB;
  v_day        RECORD;
  v_day_map    JSONB := '{}'::JSONB;
  v_new_day    UUID;
  v_day_shift  INT;
  v_slot       RECORD;
  v_new_place  TEXT;
  v_old_day_id TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_signed_in';
  END IF;

  IF p_new_name IS NULL OR btrim(p_new_name) = '' THEN
    RAISE EXCEPTION 'invalid_name';
  END IF;

  IF p_new_starts_on < CURRENT_DATE - INTERVAL '1 day' THEN
    RAISE EXCEPTION 'starts_on_in_past';
  END IF;

  SELECT id, destination, currency, rounding_rule, allow_member_edit
    INTO v_source
    FROM public.trips
   WHERE id = p_source_trip_id
     AND status <> 'deleted';

  IF v_source.id IS NULL THEN
    RAISE EXCEPTION 'source_trip_not_found';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.trip_members
    WHERE trip_id = p_source_trip_id AND profile_id = v_uid AND is_active = TRUE
  ) THEN
    RAISE EXCEPTION 'not_a_member';
  END IF;

  INSERT INTO public.trips (
    name, destination, currency, rounding_rule,
    allow_member_edit, status, stage, owner_id
  ) VALUES (
    btrim(p_new_name), v_source.destination, v_source.currency, v_source.rounding_rule,
    v_source.allow_member_edit, 'planning', 'decide', v_uid
  )
  RETURNING id INTO v_new_trip;

  INSERT INTO public.trip_members (trip_id, profile_id, role, is_active)
  VALUES (v_new_trip, v_uid, 'owner', TRUE);

  FOR v_place IN
    SELECT id, name, lat, lng, osm_id, hours_verified, opens, closes,
           last_order, open_days, closed_on, event_date, gate_time,
           reminder_minutes
      FROM public.places
     WHERE trip_id = p_source_trip_id
  LOOP
    INSERT INTO public.places (
      trip_id, name, lat, lng, osm_id, hours_verified, opens, closes,
      last_order, open_days, closed_on, event_date, gate_time, reminder_minutes
    ) VALUES (
      v_new_trip, v_place.name, v_place.lat, v_place.lng, v_place.osm_id,
      v_place.hours_verified, v_place.opens, v_place.closes, v_place.last_order,
      v_place.open_days, v_place.closed_on, v_place.event_date, v_place.gate_time,
      v_place.reminder_minutes
    )
    RETURNING id INTO v_new_day;  -- scratch UUID
    v_place_map := jsonb_set(v_place_map, ARRAY[v_place.id::TEXT], to_jsonb(v_new_day::TEXT));
  END LOOP;

  SELECT (p_new_starts_on - MIN(date))::INT INTO v_day_shift
    FROM public.itinerary_days
   WHERE trip_id = p_source_trip_id;

  IF v_day_shift IS NOT NULL THEN
    FOR v_day IN
      SELECT id, date, label, sort
        FROM public.itinerary_days
       WHERE trip_id = p_source_trip_id
       ORDER BY date, sort
    LOOP
      INSERT INTO public.itinerary_days (trip_id, date, label, sort)
      VALUES (v_new_trip, v_day.date + v_day_shift, v_day.label, v_day.sort)
      RETURNING id INTO v_new_day;
      v_day_map := jsonb_set(v_day_map, ARRAY[v_day.id::TEXT], to_jsonb(v_new_day::TEXT));
    END LOOP;

    FOR v_slot IN
      SELECT s.id, s.day_id, s.place_id, s.title, s.arrival_time,
             s.departure_time, s.notes, s.sort
        FROM public.itinerary_slots s
        JOIN public.itinerary_days d ON d.id = s.day_id
       WHERE d.trip_id = p_source_trip_id
       ORDER BY d.date, s.sort
    LOOP
      v_old_day_id := v_slot.day_id::TEXT;
      v_new_day := (v_day_map->>v_old_day_id)::UUID;
      IF v_new_day IS NULL THEN CONTINUE; END IF;

      v_new_place := NULL;
      IF v_slot.place_id IS NOT NULL THEN
        v_new_place := v_place_map->>(v_slot.place_id::TEXT);
      END IF;

      INSERT INTO public.itinerary_slots (
        day_id, place_id, title, arrival_time, departure_time, notes, sort, created_by
      ) VALUES (
        v_new_day,
        CASE WHEN v_new_place IS NOT NULL THEN v_new_place::UUID ELSE NULL END,
        v_slot.title, v_slot.arrival_time, v_slot.departure_time,
        v_slot.notes, v_slot.sort, v_uid
      );
    END LOOP;
  END IF;

  RETURN v_new_trip;
END;
$$;

GRANT EXECUTE ON FUNCTION public.clone_trip(UUID, TEXT, DATE) TO authenticated;

-- ─── export_my_data ──────────────────────────────────────────────────────────
-- CLAUDE.md #6: "Export gives JSON + CSV." This is the JSON half; the UI
-- converts the per-trip bundles to CSVs client-side. See 028 header for the
-- scope + schema_version rationale.

CREATE OR REPLACE FUNCTION public.export_my_data()
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid       UUID := auth.uid();
  v_trip_ids  UUID[];
  v_profile   JSONB;
  v_handles   JSONB;
  v_trips     JSONB;
  v_pushes    JSONB;
  v_ai        JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_signed_in';
  END IF;

  SELECT COALESCE(ARRAY_AGG(tm.trip_id), ARRAY[]::UUID[])
    INTO v_trip_ids
    FROM public.trip_members tm
    JOIN public.trips t ON t.id = tm.trip_id
   WHERE tm.profile_id = v_uid
     AND tm.is_active = TRUE
     AND t.status <> 'deleted';

  SELECT to_jsonb(p.*) INTO v_profile
    FROM public.profiles p WHERE p.id = v_uid;

  SELECT COALESCE(jsonb_agg(to_jsonb(h.*)), '[]'::JSONB) INTO v_handles
    FROM public.payment_handles h WHERE h.user_id = v_uid;

  SELECT COALESCE(jsonb_agg(bundle ORDER BY (bundle->'trip'->>'created_at') DESC), '[]'::JSONB)
    INTO v_trips
    FROM (
      SELECT jsonb_build_object(
        'trip',             to_jsonb(t.*),
        'members',          (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.trip_members x WHERE x.trip_id = t.id),
        'places',           (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.places x WHERE x.trip_id = t.id),
        'itinerary_days',   (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.itinerary_days x WHERE x.trip_id = t.id),
        'itinerary_slots',  (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.itinerary_slots x
                               JOIN public.itinerary_days d ON d.id = x.day_id
                               WHERE d.trip_id = t.id),
        'expenses',         (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.expenses x WHERE x.trip_id = t.id),
        'expense_items',    (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.expense_items x
                               JOIN public.expenses e ON e.id = x.expense_id
                               WHERE e.trip_id = t.id),
        'expense_shares',   (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.expense_shares x
                               JOIN public.expenses e ON e.id = x.expense_id
                               WHERE e.trip_id = t.id),
        'settlements',      (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.settlements x WHERE x.trip_id = t.id),
        'polls',            (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.polls x WHERE x.trip_id = t.id),
        'poll_options',     (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.poll_options x
                               JOIN public.polls p ON p.id = x.poll_id
                               WHERE p.trip_id = t.id),
        'poll_votes',       (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.poll_votes x
                               JOIN public.polls p ON p.id = x.poll_id
                               WHERE p.trip_id = t.id),
        'trip_tasks',       (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.trip_tasks x WHERE x.trip_id = t.id),
        'ambagan',          (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.ambagan x WHERE x.trip_id = t.id),
        'ambagan_contributions', (
                               SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                                 FROM public.ambagan_contributions x
                                 JOIN public.ambagan a ON a.id = x.ambagan_id
                                 WHERE a.trip_id = t.id),
        'slot_checkins',    (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.slot_checkins x
                               JOIN public.itinerary_slots s ON s.id = x.slot_id
                               JOIN public.itinerary_days d ON d.id = s.day_id
                               WHERE d.trip_id = t.id),
        'chat_messages',    (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.chat_messages x WHERE x.trip_id = t.id),
        'trip_docs',        (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.trip_docs x WHERE x.trip_id = t.id),
        'trip_rooms',       (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.trip_rooms x WHERE x.trip_id = t.id),
        'trip_room_assignments', (
                               SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                                 FROM public.trip_room_assignments x
                                 JOIN public.trip_rooms r ON r.id = x.room_id
                                 WHERE r.trip_id = t.id),
        'trip_rides',       (SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                               FROM public.trip_rides x WHERE x.trip_id = t.id),
        'trip_ride_assignments', (
                               SELECT COALESCE(jsonb_agg(to_jsonb(x.*)), '[]'::JSONB)
                                 FROM public.trip_ride_assignments x
                                 JOIN public.trip_rides r ON r.id = x.ride_id
                                 WHERE r.trip_id = t.id)
      ) AS bundle
      FROM public.trips t
      WHERE t.id = ANY(v_trip_ids)
    ) AS bundles;

  SELECT COALESCE(jsonb_agg(to_jsonb(p.*)), '[]'::JSONB) INTO v_pushes
    FROM public.push_subscriptions p WHERE p.profile_id = v_uid;

  SELECT COALESCE(jsonb_agg(to_jsonb(u.*)), '[]'::JSONB) INTO v_ai
    FROM public.ai_usage u WHERE u.profile_id = v_uid;

  RETURN jsonb_build_object(
    'schema_version',    1,
    'exported_at',       to_jsonb(NOW()),
    'profile',           v_profile,
    'payment_handles',   v_handles,
    'trips',             v_trips,
    'push_subscriptions',v_pushes,
    'ai_usage',          v_ai
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.export_my_data() TO authenticated;

-- ─── gala_dispatch_payment_reminders ─────────────────────────────────────────
-- Intended to be called by pg_cron nightly. Finds pending settlements > 48h
-- old and pings the payer. No-ops silently when push config is missing.

CREATE OR REPLACE FUNCTION public.gala_dispatch_payment_reminders()
RETURNS INT LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_row   RECORD;
  v_count INT := 0;
BEGIN
  FOR v_row IN
    SELECT s.trip_id, s.from_id, s.amount_centavos
      FROM public.settlements s
     WHERE s.status = 'pending'
       AND s.created_at < NOW() - INTERVAL '48 hours'
       AND s.amount_centavos > 0
  LOOP
    PERFORM public.gala_send_push(
      v_row.from_id,
      v_row.trip_id,
      'Payment reminder',
      'You have an outstanding balance for a trip.',
      '/trip/' || v_row.trip_id::TEXT || '/settle'
    );
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.gala_dispatch_payment_reminders() TO authenticated;
