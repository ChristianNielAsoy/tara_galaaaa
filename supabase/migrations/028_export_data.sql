-- Gala — Phase 7b: GDPR-style data export (the "download everything" button)
-- Depends on: 002_tables.sql + every table the user interacts with.
--
-- CLAUDE.md hard rule 6: "Account deletion is available in the app and by a
-- web link (store requirement). Export gives JSON + CSV." This RPC is the
-- JSON half of that promise, callable from the Ako "Export my data" button
-- as well as a deep-link web endpoint for the store listings.
--
-- Scope — what belongs in a user's export:
--   • their profile row + payment handles
--   • every trip they are an active member of (owner/co-organizer/member/guest)
--   • for each of those trips: members, places, itinerary days + slots,
--     expenses, expense_items, expense_shares, settlements, chat messages,
--     trip_tasks, polls (+ options + votes), ambagan, slot_checkins, trip_docs
--     (metadata only — file blobs are out of scope; UI downloads from Storage
--     using the existing signed-URL flow)
--   • the user's own private rows that don't live under a trip:
--     push_subscriptions, ai_usage ledger
--   • rooms/rides membership rows that involve the user
--
-- Why a SECURITY DEFINER RPC instead of client-side composable aggregation:
--   • one network round-trip vs. ~15
--   • one atomic snapshot — no interleaved writes across tables
--   • trivially auditable: all queries filter by the authenticated uid,
--     every trip query joins through trip_members for the uid
--   • returns one JSONB blob the client streams straight to a File blob
--
-- Snapshot semantics:
--   - "active" trips only — deleted trips (status='deleted') are excluded
--     (they're tombstones; CLAUDE.md requires preservation for balance
--     attribution, not for user re-download).
--   - Soft-deleted expenses ARE included (is_deleted + deleted_at kept) so
--     the audit trail round-trips.
--
-- Return shape (versioned so we can evolve without breaking old consumers):
--   { "schema_version": 1,
--     "exported_at":    "<iso-ts>",
--     "profile":        {...},
--     "payment_handles":[...],
--     "trips": [
--       { "trip": {...}, "members": [...], "places": [...],
--         "itinerary_days": [...], "itinerary_slots": [...],
--         "expenses": [...], "expense_items": [...], "expense_shares": [...],
--         "settlements": [...], "polls": [...], "poll_options": [...], "poll_votes": [...],
--         "itinerary": null, "trip_tasks": [...], "ambagan": [...],
--         "ambagan_contributions": [...], "slot_checkins": [...],
--         "chat_messages": [...], "trip_docs": [...],
--         "trip_rooms": [...], "trip_room_assignments": [...],
--         "trip_rides": [...], "trip_ride_assignments": [...]
--       }, ...
--     ],
--     "push_subscriptions": [...],  -- own rows only
--     "ai_usage":           [...]   -- own rows only
--   }

CREATE OR REPLACE FUNCTION export_my_data()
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

  -- Trip IDs the caller is an active member of. One list reused everywhere
  -- so the big nested aggregation doesn't re-join trip_members repeatedly.
  SELECT COALESCE(ARRAY_AGG(tm.trip_id), ARRAY[]::UUID[])
    INTO v_trip_ids
    FROM public.trip_members tm
    JOIN public.trips t ON t.id = tm.trip_id
   WHERE tm.profile_id = v_uid
     AND tm.is_active = TRUE
     AND t.status <> 'deleted';

  -- Profile + payment handles
  SELECT to_jsonb(p.*) INTO v_profile
    FROM public.profiles p WHERE p.id = v_uid;

  SELECT COALESCE(jsonb_agg(to_jsonb(h.*)), '[]'::JSONB) INTO v_handles
    FROM public.payment_handles h WHERE h.user_id = v_uid;

  -- Per-trip bundles. jsonb_agg runs once per trip; inside, sub-aggregations
  -- resolve against the trip_id parameter via lateral WHEREs.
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

  -- Own private rows (not scoped to a trip)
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

GRANT EXECUTE ON FUNCTION export_my_data() TO authenticated;
