-- Gala — 04 Row Level Security policies
-- ---------------------------------------------------------------------------
-- Every public table has RLS ON. Policies are grouped by table and written
-- idempotently (DROP POLICY IF EXISTS … CREATE POLICY …) so this file can
-- be re-run after a schema reset without manual cleanup.
--
-- Key fix in this file: barkada_members previously had a SELECT policy that
-- referenced barkada_members in its own USING clause, which recursed
-- infinitely when a user touched the table. Policies now go through
-- public.is_barkada_member() / public.is_barkada_owner() (02_functions.sql),
-- which run as SECURITY DEFINER and bypass the policy on themselves.
--
-- Hard rule 4: every table is private to the group. Any SELECT on a trip
-- child row goes through public.is_trip_member(trip_id). Writes additionally
-- check public.trip_member_role(trip_id) when the action is organizer-only.
-- ---------------------------------------------------------------------------

-- Helper to shorten re-run patterns.
-- (Postgres doesn't have DO-level macros, so every policy uses the two-step
--  DROP IF EXISTS → CREATE form by hand.)

-- ─── PROFILES ────────────────────────────────────────────────────────────────

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select" ON profiles;
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "profiles_insert" ON profiles;
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles_update" ON profiles;
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (id = auth.uid());

-- ─── BARKADAS ────────────────────────────────────────────────────────────────

ALTER TABLE barkadas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "barkadas_select" ON barkadas;
CREATE POLICY "barkadas_select" ON barkadas FOR SELECT
  USING (public.is_barkada_member(id));

DROP POLICY IF EXISTS "barkadas_insert" ON barkadas;
CREATE POLICY "barkadas_insert" ON barkadas FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "barkadas_update" ON barkadas;
CREATE POLICY "barkadas_update" ON barkadas FOR UPDATE USING (created_by = auth.uid());

-- barkada_members: use SECURITY DEFINER helpers to avoid self-referential recursion.
ALTER TABLE barkada_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "barkada_members_select" ON barkada_members;
CREATE POLICY "barkada_members_select" ON barkada_members FOR SELECT
  USING (public.is_barkada_member(barkada_id));

DROP POLICY IF EXISTS "barkada_members_insert" ON barkada_members;
CREATE POLICY "barkada_members_insert" ON barkada_members FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND (profile_id = auth.uid() OR public.is_barkada_owner(barkada_id))
  );

-- From 016_barkada_kick.sql: creator can remove any member; members can leave.
DROP POLICY IF EXISTS "barkada_members_delete" ON barkada_members;
CREATE POLICY "barkada_members_delete" ON barkada_members FOR DELETE
  USING (
    profile_id = auth.uid()
    OR public.is_barkada_owner(barkada_id)
  );

-- ─── TRIPS ───────────────────────────────────────────────────────────────────

ALTER TABLE trips ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "trips_select" ON trips;
CREATE POLICY "trips_select" ON trips FOR SELECT USING (public.is_trip_member(id));

DROP POLICY IF EXISTS "trips_insert" ON trips;
CREATE POLICY "trips_insert" ON trips FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "trips_update" ON trips;
CREATE POLICY "trips_update" ON trips FOR UPDATE USING (owner_id = auth.uid());

-- ─── TRIP MEMBERS ────────────────────────────────────────────────────────────

ALTER TABLE trip_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "trip_members_select" ON trip_members;
CREATE POLICY "trip_members_select" ON trip_members FOR SELECT USING (public.is_trip_member(trip_id));

DROP POLICY IF EXISTS "trip_members_insert" ON trip_members;
CREATE POLICY "trip_members_insert" ON trip_members FOR INSERT WITH CHECK (
  -- Organizers can add anyone; everyone can join themselves (invite flow).
  (auth.uid() IS NOT NULL AND public.trip_member_role(trip_id) IN ('owner','co-organizer'))
  OR profile_id = auth.uid()
);

DROP POLICY IF EXISTS "trip_members_update" ON trip_members;
CREATE POLICY "trip_members_update" ON trip_members FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer') OR profile_id = auth.uid());

-- ─── PLACES ──────────────────────────────────────────────────────────────────

ALTER TABLE places ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "places_select" ON places;
CREATE POLICY "places_select" ON places FOR SELECT USING (public.is_trip_member(trip_id));

DROP POLICY IF EXISTS "places_insert" ON places;
CREATE POLICY "places_insert" ON places FOR INSERT WITH CHECK (
  public.trip_member_role(trip_id) IN ('owner','co-organizer','member')
);

DROP POLICY IF EXISTS "places_update" ON places;
CREATE POLICY "places_update" ON places FOR UPDATE USING (
  public.trip_member_role(trip_id) IN ('owner','co-organizer','member')
);

-- ─── EXPENSES ────────────────────────────────────────────────────────────────

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "expenses_select" ON expenses;
CREATE POLICY "expenses_select" ON expenses FOR SELECT USING (public.is_trip_member(trip_id));

DROP POLICY IF EXISTS "expenses_insert" ON expenses;
CREATE POLICY "expenses_insert" ON expenses FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));

DROP POLICY IF EXISTS "expenses_update" ON expenses;
CREATE POLICY "expenses_update" ON expenses FOR UPDATE
  USING (created_by = auth.uid() OR public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── EXPENSE ITEMS ───────────────────────────────────────────────────────────

ALTER TABLE expense_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "expense_items_select" ON expense_items;
CREATE POLICY "expense_items_select" ON expense_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.expenses e WHERE e.id = expense_id AND public.is_trip_member(e.trip_id)));

DROP POLICY IF EXISTS "expense_items_insert" ON expense_items;
CREATE POLICY "expense_items_insert" ON expense_items FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.expenses e WHERE e.id = expense_id
    AND public.trip_member_role(e.trip_id) IN ('owner','co-organizer','member')
  ));

DROP POLICY IF EXISTS "expense_items_update" ON expense_items;
CREATE POLICY "expense_items_update" ON expense_items FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.expenses e WHERE e.id = expense_id
    AND (e.created_by = auth.uid() OR public.trip_member_role(e.trip_id) IN ('owner','co-organizer'))
  ));

-- ─── EXPENSE SHARES ──────────────────────────────────────────────────────────
-- DELETE policy from 007_fix_trigger.sql: editExpense re-splits by delete+insert.

ALTER TABLE expense_shares ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "expense_shares_select" ON expense_shares;
CREATE POLICY "expense_shares_select" ON expense_shares FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.expenses e WHERE e.id = expense_id AND public.is_trip_member(e.trip_id)));

DROP POLICY IF EXISTS "expense_shares_insert" ON expense_shares;
CREATE POLICY "expense_shares_insert" ON expense_shares FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.expenses e WHERE e.id = expense_id
    AND public.trip_member_role(e.trip_id) IN ('owner','co-organizer','member')
  ));

DROP POLICY IF EXISTS "expense_shares_delete" ON expense_shares;
CREATE POLICY "expense_shares_delete" ON expense_shares FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.expenses e
    WHERE e.id = expense_id
      AND (
        e.created_by = auth.uid()
        OR public.trip_member_role(e.trip_id) IN ('owner','co-organizer')
      )
  ));

-- ─── SETTLEMENTS ─────────────────────────────────────────────────────────────

ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "settlements_select" ON settlements;
CREATE POLICY "settlements_select" ON settlements FOR SELECT USING (public.is_trip_member(trip_id));

DROP POLICY IF EXISTS "settlements_insert" ON settlements;
CREATE POLICY "settlements_insert" ON settlements FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));

DROP POLICY IF EXISTS "settlements_update" ON settlements;
CREATE POLICY "settlements_update" ON settlements FOR UPDATE
  USING (from_id = auth.uid() OR to_id = auth.uid() OR public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── AUDIT LOG ───────────────────────────────────────────────────────────────
-- Writes only via SECURITY DEFINER triggers in 05; no direct INSERT policy.

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "audit_select" ON audit_log;
CREATE POLICY "audit_select" ON audit_log FOR SELECT USING (public.is_trip_member(trip_id));

-- ─── JOIN REQUESTS ───────────────────────────────────────────────────────────

ALTER TABLE join_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "join_requests_select" ON join_requests;
CREATE POLICY "join_requests_select" ON join_requests FOR SELECT
  USING (profile_id = auth.uid() OR public.trip_member_role(trip_id) IN ('owner','co-organizer'));

DROP POLICY IF EXISTS "join_requests_insert" ON join_requests;
CREATE POLICY "join_requests_insert" ON join_requests FOR INSERT WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "join_requests_update" ON join_requests;
CREATE POLICY "join_requests_update" ON join_requests FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── BUDGET LINES ────────────────────────────────────────────────────────────

ALTER TABLE budget_lines ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "budget_lines_select" ON budget_lines;
CREATE POLICY "budget_lines_select" ON budget_lines FOR SELECT USING (public.is_trip_member(trip_id));

DROP POLICY IF EXISTS "budget_lines_insert" ON budget_lines;
CREATE POLICY "budget_lines_insert" ON budget_lines FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

DROP POLICY IF EXISTS "budget_lines_update" ON budget_lines;
CREATE POLICY "budget_lines_update" ON budget_lines FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── POCKET SET ──────────────────────────────────────────────────────────────

ALTER TABLE pocket_wallets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "pocket_wallets_own" ON pocket_wallets;
CREATE POLICY "pocket_wallets_own" ON pocket_wallets
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE pocket_envelopes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "pocket_envelopes_own" ON pocket_envelopes;
CREATE POLICY "pocket_envelopes_own" ON pocket_envelopes
  USING (public.owns_wallet(wallet_id)) WITH CHECK (public.owns_wallet(wallet_id));

ALTER TABLE pocket_moves ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "pocket_moves_own" ON pocket_moves;
CREATE POLICY "pocket_moves_own" ON pocket_moves
  USING (public.owns_wallet(wallet_id)) WITH CHECK (public.owns_wallet(wallet_id));

ALTER TABLE personal_expenses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "personal_expenses_own" ON personal_expenses;
CREATE POLICY "personal_expenses_own" ON personal_expenses
  USING (public.owns_wallet(wallet_id)) WITH CHECK (public.owns_wallet(wallet_id));

ALTER TABLE pocket_share_tags ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "pocket_share_tags_own" ON pocket_share_tags;
CREATE POLICY "pocket_share_tags_own" ON pocket_share_tags
  USING (
    public.owns_wallet(wallet_id)
    AND EXISTS (
      SELECT 1 FROM public.expense_shares es
      WHERE es.id = expense_share_id AND es.profile_id = auth.uid()
    )
  )
  WITH CHECK (
    public.owns_wallet(wallet_id)
    AND EXISTS (
      SELECT 1 FROM public.expense_shares es
      WHERE es.id = expense_share_id AND es.profile_id = auth.uid()
    )
  );

ALTER TABLE payment_handles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "handles_own" ON payment_handles;
CREATE POLICY "handles_own" ON payment_handles
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE pocket_reserves ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "pocket_reserves_own" ON pocket_reserves;
CREATE POLICY "pocket_reserves_own" ON pocket_reserves
  USING (
    public.owns_wallet(wallet_id)
    AND (
      budget_line_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.budget_lines bl
        WHERE bl.id = budget_line_id AND public.is_trip_member(bl.trip_id)
      )
    )
  )
  WITH CHECK (
    public.owns_wallet(wallet_id)
    AND (
      budget_line_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.budget_lines bl
        WHERE bl.id = budget_line_id AND public.is_trip_member(bl.trip_id)
      )
    )
  );

-- ─── POLLS ───────────────────────────────────────────────────────────────────

ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "polls_select" ON polls;
CREATE POLICY "polls_select" ON polls FOR SELECT USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "polls_insert" ON polls;
CREATE POLICY "polls_insert" ON polls FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));
DROP POLICY IF EXISTS "polls_update" ON polls;
CREATE POLICY "polls_update" ON polls FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "poll_options_select" ON poll_options;
CREATE POLICY "poll_options_select" ON poll_options FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.polls p WHERE p.id = poll_id AND public.is_trip_member(p.trip_id)));
DROP POLICY IF EXISTS "poll_options_insert" ON poll_options;
CREATE POLICY "poll_options_insert" ON poll_options FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.polls p
    WHERE p.id = poll_id AND p.status = 'open'
    AND public.trip_member_role(p.trip_id) IN ('owner','co-organizer','member')));
DROP POLICY IF EXISTS "poll_options_update" ON poll_options;
CREATE POLICY "poll_options_update" ON poll_options FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.polls p WHERE p.id = poll_id
    AND (proposed_by = auth.uid() OR public.trip_member_role(p.trip_id) IN ('owner','co-organizer'))));

ALTER TABLE poll_votes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "poll_votes_select" ON poll_votes;
CREATE POLICY "poll_votes_select" ON poll_votes FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.polls p WHERE p.id = poll_id AND public.is_trip_member(p.trip_id)));
DROP POLICY IF EXISTS "poll_votes_insert" ON poll_votes;
CREATE POLICY "poll_votes_insert" ON poll_votes FOR INSERT
  WITH CHECK (profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.polls p
      WHERE p.id = poll_id AND p.status = 'open' AND public.is_trip_member(p.trip_id)));
DROP POLICY IF EXISTS "poll_votes_delete" ON poll_votes;
CREATE POLICY "poll_votes_delete" ON poll_votes FOR DELETE USING (profile_id = auth.uid());

-- ─── ITINERARY ───────────────────────────────────────────────────────────────

ALTER TABLE itinerary_days ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "itinerary_days_select" ON itinerary_days;
CREATE POLICY "itinerary_days_select" ON itinerary_days FOR SELECT USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "itinerary_days_insert" ON itinerary_days;
CREATE POLICY "itinerary_days_insert" ON itinerary_days FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));
DROP POLICY IF EXISTS "itinerary_days_update" ON itinerary_days;
CREATE POLICY "itinerary_days_update" ON itinerary_days FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
DROP POLICY IF EXISTS "itinerary_days_delete" ON itinerary_days;
CREATE POLICY "itinerary_days_delete" ON itinerary_days FOR DELETE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

ALTER TABLE itinerary_slots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "itinerary_slots_select" ON itinerary_slots;
CREATE POLICY "itinerary_slots_select" ON itinerary_slots FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.itinerary_days d WHERE d.id = day_id AND public.is_trip_member(d.trip_id)));
DROP POLICY IF EXISTS "itinerary_slots_insert" ON itinerary_slots;
CREATE POLICY "itinerary_slots_insert" ON itinerary_slots FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.itinerary_days d WHERE d.id = day_id
    AND public.trip_member_role(d.trip_id) IN ('owner','co-organizer','member')));
DROP POLICY IF EXISTS "itinerary_slots_update" ON itinerary_slots;
CREATE POLICY "itinerary_slots_update" ON itinerary_slots FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.itinerary_days d WHERE d.id = day_id
    AND (created_by = auth.uid() OR public.trip_member_role(d.trip_id) IN ('owner','co-organizer'))));
DROP POLICY IF EXISTS "itinerary_slots_delete" ON itinerary_slots;
CREATE POLICY "itinerary_slots_delete" ON itinerary_slots FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.itinerary_days d WHERE d.id = day_id
    AND (created_by = auth.uid() OR public.trip_member_role(d.trip_id) IN ('owner','co-organizer'))));

-- ─── TRIP TASKS ──────────────────────────────────────────────────────────────

ALTER TABLE trip_tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "trip_tasks_select" ON trip_tasks;
CREATE POLICY "trip_tasks_select" ON trip_tasks FOR SELECT USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "trip_tasks_insert" ON trip_tasks;
CREATE POLICY "trip_tasks_insert" ON trip_tasks FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));
DROP POLICY IF EXISTS "trip_tasks_update" ON trip_tasks;
CREATE POLICY "trip_tasks_update" ON trip_tasks FOR UPDATE
  USING (assigned_to = auth.uid() OR created_by = auth.uid()
    OR public.trip_member_role(trip_id) IN ('owner','co-organizer'));
DROP POLICY IF EXISTS "trip_tasks_delete" ON trip_tasks;
CREATE POLICY "trip_tasks_delete" ON trip_tasks FOR DELETE
  USING (created_by = auth.uid() OR public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── AMBAGAN ─────────────────────────────────────────────────────────────────

ALTER TABLE ambagan ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "ambagan_select" ON ambagan;
CREATE POLICY "ambagan_select" ON ambagan FOR SELECT USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "ambagan_insert" ON ambagan;
CREATE POLICY "ambagan_insert" ON ambagan FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
DROP POLICY IF EXISTS "ambagan_update" ON ambagan;
CREATE POLICY "ambagan_update" ON ambagan FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

ALTER TABLE ambagan_contributions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "ambagan_contributions_select" ON ambagan_contributions;
CREATE POLICY "ambagan_contributions_select" ON ambagan_contributions FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.ambagan a WHERE a.id = ambagan_id AND public.is_trip_member(a.trip_id)));
DROP POLICY IF EXISTS "ambagan_contributions_insert" ON ambagan_contributions;
CREATE POLICY "ambagan_contributions_insert" ON ambagan_contributions FOR INSERT
  WITH CHECK (profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.ambagan a WHERE a.id = ambagan_id AND public.is_trip_member(a.trip_id)));
DROP POLICY IF EXISTS "ambagan_contributions_update" ON ambagan_contributions;
CREATE POLICY "ambagan_contributions_update" ON ambagan_contributions FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.ambagan a WHERE a.id = ambagan_id
    AND (profile_id = auth.uid() OR public.trip_member_role(a.trip_id) IN ('owner','co-organizer'))));

-- ─── LOCATION SESSIONS ───────────────────────────────────────────────────────

ALTER TABLE location_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "location_sessions_select" ON location_sessions;
CREATE POLICY "location_sessions_select" ON location_sessions FOR SELECT
  USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "location_sessions_insert" ON location_sessions;
CREATE POLICY "location_sessions_insert" ON location_sessions FOR INSERT
  WITH CHECK (profile_id = auth.uid() AND public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "location_sessions_update" ON location_sessions;
CREATE POLICY "location_sessions_update" ON location_sessions FOR UPDATE
  USING (profile_id = auth.uid());
DROP POLICY IF EXISTS "location_sessions_delete" ON location_sessions;
CREATE POLICY "location_sessions_delete" ON location_sessions FOR DELETE
  USING (profile_id = auth.uid());

-- ─── CHAT ────────────────────────────────────────────────────────────────────

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "chat_messages_select" ON chat_messages;
CREATE POLICY "chat_messages_select" ON chat_messages FOR SELECT
  USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "chat_messages_insert" ON chat_messages;
CREATE POLICY "chat_messages_insert" ON chat_messages FOR INSERT
  WITH CHECK (profile_id = auth.uid() AND public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "chat_messages_update" ON chat_messages;
CREATE POLICY "chat_messages_update" ON chat_messages FOR UPDATE
  USING (profile_id = auth.uid());

ALTER TABLE chat_reactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "chat_reactions_select" ON chat_reactions;
CREATE POLICY "chat_reactions_select" ON chat_reactions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.chat_messages m
    WHERE m.id = message_id AND public.is_trip_member(m.trip_id)
  ));
DROP POLICY IF EXISTS "chat_reactions_insert" ON chat_reactions;
CREATE POLICY "chat_reactions_insert" ON chat_reactions FOR INSERT
  WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.chat_messages m
      WHERE m.id = message_id AND public.is_trip_member(m.trip_id))
  );
DROP POLICY IF EXISTS "chat_reactions_delete" ON chat_reactions;
CREATE POLICY "chat_reactions_delete" ON chat_reactions FOR DELETE
  USING (profile_id = auth.uid());

ALTER TABLE chat_reads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "chat_reads_own" ON chat_reads;
CREATE POLICY "chat_reads_own" ON chat_reads
  USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());

-- ─── SLOT CHECK-INS ──────────────────────────────────────────────────────────

ALTER TABLE slot_checkins ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "slot_checkins_select" ON slot_checkins;
CREATE POLICY "slot_checkins_select" ON slot_checkins FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.itinerary_slots s
    JOIN public.itinerary_days d ON d.id = s.day_id
    WHERE s.id = slot_id AND public.is_trip_member(d.trip_id)
  ));
DROP POLICY IF EXISTS "slot_checkins_insert" ON slot_checkins;
CREATE POLICY "slot_checkins_insert" ON slot_checkins FOR INSERT
  WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.itinerary_slots s
      JOIN public.itinerary_days d ON d.id = s.day_id
      WHERE s.id = slot_id AND public.is_trip_member(d.trip_id)
    )
  );
DROP POLICY IF EXISTS "slot_checkins_update" ON slot_checkins;
CREATE POLICY "slot_checkins_update" ON slot_checkins FOR UPDATE
  USING (profile_id = auth.uid());
DROP POLICY IF EXISTS "slot_checkins_delete" ON slot_checkins;
CREATE POLICY "slot_checkins_delete" ON slot_checkins FOR DELETE
  USING (profile_id = auth.uid());

-- ─── TRIP ALERTS ─────────────────────────────────────────────────────────────

ALTER TABLE trip_alerts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "trip_alerts_select" ON trip_alerts;
CREATE POLICY "trip_alerts_select" ON trip_alerts FOR SELECT
  USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "trip_alerts_insert" ON trip_alerts;
CREATE POLICY "trip_alerts_insert" ON trip_alerts FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer','member'));
DROP POLICY IF EXISTS "trip_alerts_update" ON trip_alerts;
CREATE POLICY "trip_alerts_update" ON trip_alerts FOR UPDATE
  USING (public.is_trip_member(trip_id));

-- ─── PUSH SUBSCRIPTIONS ──────────────────────────────────────────────────────

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "push_subscriptions_select" ON push_subscriptions;
CREATE POLICY "push_subscriptions_select" ON push_subscriptions FOR SELECT
  USING (profile_id = auth.uid());
DROP POLICY IF EXISTS "push_subscriptions_insert" ON push_subscriptions;
CREATE POLICY "push_subscriptions_insert" ON push_subscriptions FOR INSERT
  WITH CHECK (profile_id = auth.uid());
DROP POLICY IF EXISTS "push_subscriptions_delete" ON push_subscriptions;
CREATE POLICY "push_subscriptions_delete" ON push_subscriptions FOR DELETE
  USING (profile_id = auth.uid());

-- ─── TRIP DOCS ───────────────────────────────────────────────────────────────

ALTER TABLE trip_docs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "trip_docs_select" ON trip_docs;
CREATE POLICY "trip_docs_select" ON trip_docs FOR SELECT
  USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "trip_docs_insert" ON trip_docs;
CREATE POLICY "trip_docs_insert" ON trip_docs FOR INSERT
  WITH CHECK (uploaded_by = auth.uid() AND public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "trip_docs_update" ON trip_docs;
CREATE POLICY "trip_docs_update" ON trip_docs FOR UPDATE
  USING (uploaded_by = auth.uid() OR public.trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── ROOMS ───────────────────────────────────────────────────────────────────

ALTER TABLE trip_rooms ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "trip_rooms_select" ON trip_rooms;
CREATE POLICY "trip_rooms_select" ON trip_rooms FOR SELECT USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "trip_rooms_insert" ON trip_rooms;
CREATE POLICY "trip_rooms_insert" ON trip_rooms FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
DROP POLICY IF EXISTS "trip_rooms_update" ON trip_rooms;
CREATE POLICY "trip_rooms_update" ON trip_rooms FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
DROP POLICY IF EXISTS "trip_rooms_delete" ON trip_rooms;
CREATE POLICY "trip_rooms_delete" ON trip_rooms FOR DELETE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

ALTER TABLE trip_room_assignments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "trip_room_assignments_select" ON trip_room_assignments;
CREATE POLICY "trip_room_assignments_select" ON trip_room_assignments FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.trip_rooms r WHERE r.id = room_id AND public.is_trip_member(r.trip_id)));
DROP POLICY IF EXISTS "trip_room_assignments_insert" ON trip_room_assignments;
CREATE POLICY "trip_room_assignments_insert" ON trip_room_assignments FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.trip_rooms r WHERE r.id = room_id
      AND public.trip_member_role(r.trip_id) IN ('owner','co-organizer')
  ));
DROP POLICY IF EXISTS "trip_room_assignments_delete" ON trip_room_assignments;
CREATE POLICY "trip_room_assignments_delete" ON trip_room_assignments FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.trip_rooms r WHERE r.id = room_id
      AND (public.trip_member_role(r.trip_id) IN ('owner','co-organizer')
           OR profile_id = auth.uid())
  ));

-- ─── RIDES ───────────────────────────────────────────────────────────────────

ALTER TABLE trip_rides ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "trip_rides_select" ON trip_rides;
CREATE POLICY "trip_rides_select" ON trip_rides FOR SELECT USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "trip_rides_insert" ON trip_rides;
CREATE POLICY "trip_rides_insert" ON trip_rides FOR INSERT
  WITH CHECK (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
DROP POLICY IF EXISTS "trip_rides_update" ON trip_rides;
CREATE POLICY "trip_rides_update" ON trip_rides FOR UPDATE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));
DROP POLICY IF EXISTS "trip_rides_delete" ON trip_rides;
CREATE POLICY "trip_rides_delete" ON trip_rides FOR DELETE
  USING (public.trip_member_role(trip_id) IN ('owner','co-organizer'));

ALTER TABLE trip_ride_assignments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "trip_ride_assignments_select" ON trip_ride_assignments;
CREATE POLICY "trip_ride_assignments_select" ON trip_ride_assignments FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.trip_rides r WHERE r.id = ride_id AND public.is_trip_member(r.trip_id)));
DROP POLICY IF EXISTS "trip_ride_assignments_insert" ON trip_ride_assignments;
CREATE POLICY "trip_ride_assignments_insert" ON trip_ride_assignments FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.trip_rides r WHERE r.id = ride_id
      AND public.trip_member_role(r.trip_id) IN ('owner','co-organizer')
  ));
DROP POLICY IF EXISTS "trip_ride_assignments_delete" ON trip_ride_assignments;
CREATE POLICY "trip_ride_assignments_delete" ON trip_ride_assignments FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.trip_rides r WHERE r.id = ride_id
      AND (public.trip_member_role(r.trip_id) IN ('owner','co-organizer')
           OR profile_id = auth.uid())
  ));

-- ─── TRIP TEMPLATES ──────────────────────────────────────────────────────────

ALTER TABLE trip_templates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "trip_templates_select" ON trip_templates;
CREATE POLICY "trip_templates_select" ON trip_templates FOR SELECT
  USING (is_official = TRUE OR created_by = auth.uid());
DROP POLICY IF EXISTS "trip_templates_insert" ON trip_templates;
CREATE POLICY "trip_templates_insert" ON trip_templates FOR INSERT
  WITH CHECK (is_official = FALSE AND created_by = auth.uid());
DROP POLICY IF EXISTS "trip_templates_update" ON trip_templates;
CREATE POLICY "trip_templates_update" ON trip_templates FOR UPDATE
  USING (is_official = FALSE AND created_by = auth.uid());
DROP POLICY IF EXISTS "trip_templates_delete" ON trip_templates;
CREATE POLICY "trip_templates_delete" ON trip_templates FOR DELETE
  USING (is_official = FALSE AND created_by = auth.uid());

ALTER TABLE trip_template_slots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "trip_template_slots_select" ON trip_template_slots;
CREATE POLICY "trip_template_slots_select" ON trip_template_slots FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.trip_templates t
    WHERE t.id = template_id
      AND (t.is_official = TRUE OR t.created_by = auth.uid())
  ));
DROP POLICY IF EXISTS "trip_template_slots_insert" ON trip_template_slots;
CREATE POLICY "trip_template_slots_insert" ON trip_template_slots FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.trip_templates t
    WHERE t.id = template_id
      AND t.is_official = FALSE
      AND t.created_by = auth.uid()
  ));
DROP POLICY IF EXISTS "trip_template_slots_update" ON trip_template_slots;
CREATE POLICY "trip_template_slots_update" ON trip_template_slots FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.trip_templates t
    WHERE t.id = template_id
      AND t.is_official = FALSE
      AND t.created_by = auth.uid()
  ));
DROP POLICY IF EXISTS "trip_template_slots_delete" ON trip_template_slots;
CREATE POLICY "trip_template_slots_delete" ON trip_template_slots FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.trip_templates t
    WHERE t.id = template_id
      AND t.is_official = FALSE
      AND t.created_by = auth.uid()
  ));

-- ─── AI USAGE (own-row read; writes only via service role) ───────────────────

ALTER TABLE ai_usage ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "ai_usage_select_own" ON ai_usage;
CREATE POLICY "ai_usage_select_own" ON ai_usage FOR SELECT
  USING (profile_id = auth.uid());

-- ─── SOCIAL ADDENDUM (029) ───────────────────────────────────────────────────

ALTER TABLE message_mentions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "message_mentions_select" ON message_mentions;
CREATE POLICY "message_mentions_select" ON message_mentions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.chat_messages m
    WHERE m.id = message_id AND public.is_trip_member(m.trip_id)
  ));
DROP POLICY IF EXISTS "message_mentions_insert" ON message_mentions;
CREATE POLICY "message_mentions_insert" ON message_mentions FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.chat_messages m
    WHERE m.id = message_id
      AND m.profile_id = auth.uid()
      AND public.is_trip_member(m.trip_id)
  ));

ALTER TABLE activity_reactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "activity_reactions_select" ON activity_reactions;
CREATE POLICY "activity_reactions_select" ON activity_reactions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.audit_log a
    WHERE a.id = audit_id AND public.is_trip_member(a.trip_id)
  ));
DROP POLICY IF EXISTS "activity_reactions_insert" ON activity_reactions;
CREATE POLICY "activity_reactions_insert" ON activity_reactions FOR INSERT
  WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.audit_log a
      WHERE a.id = audit_id AND public.is_trip_member(a.trip_id))
  );
DROP POLICY IF EXISTS "activity_reactions_delete" ON activity_reactions;
CREATE POLICY "activity_reactions_delete" ON activity_reactions FOR DELETE
  USING (profile_id = auth.uid());

ALTER TABLE activity_comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "activity_comments_select" ON activity_comments;
CREATE POLICY "activity_comments_select" ON activity_comments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.audit_log a
    WHERE a.id = audit_id AND public.is_trip_member(a.trip_id)
  ));
DROP POLICY IF EXISTS "activity_comments_insert" ON activity_comments;
CREATE POLICY "activity_comments_insert" ON activity_comments FOR INSERT
  WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.audit_log a
      WHERE a.id = audit_id AND public.is_trip_member(a.trip_id))
  );
DROP POLICY IF EXISTS "activity_comments_delete" ON activity_comments;
CREATE POLICY "activity_comments_delete" ON activity_comments FOR DELETE
  USING (
    profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.audit_log a
      WHERE a.id = audit_id
        AND public.trip_member_role(a.trip_id) IN ('owner','co-organizer')
    )
  );

ALTER TABLE chat_prefs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "chat_prefs_own" ON chat_prefs;
CREATE POLICY "chat_prefs_own" ON chat_prefs
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid() AND public.is_trip_member(trip_id));

-- ─── MAPS (030) ──────────────────────────────────────────────────────────────

ALTER TABLE place_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "place_notes_select" ON place_notes;
CREATE POLICY "place_notes_select" ON place_notes FOR SELECT
  USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "place_notes_insert" ON place_notes;
CREATE POLICY "place_notes_insert" ON place_notes FOR INSERT
  WITH CHECK (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "place_notes_update" ON place_notes;
CREATE POLICY "place_notes_update" ON place_notes FOR UPDATE
  USING (public.is_trip_member(trip_id))
  WITH CHECK (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "place_notes_delete" ON place_notes;
CREATE POLICY "place_notes_delete" ON place_notes FOR DELETE
  USING (added_by = auth.uid() OR public.trip_member_role(trip_id) IN ('owner','co-organizer'));

ALTER TABLE leg_cache ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "leg_cache_select" ON leg_cache;
CREATE POLICY "leg_cache_select" ON leg_cache FOR SELECT USING (TRUE);
-- No write policies: edge function uses service role.

ALTER TABLE location_shares ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "location_shares_select" ON location_shares;
CREATE POLICY "location_shares_select" ON location_shares FOR SELECT
  USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "location_shares_insert" ON location_shares;
CREATE POLICY "location_shares_insert" ON location_shares FOR INSERT
  WITH CHECK (profile_id = auth.uid() AND public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "location_shares_update" ON location_shares;
CREATE POLICY "location_shares_update" ON location_shares FOR UPDATE
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());
DROP POLICY IF EXISTS "location_shares_delete" ON location_shares;
CREATE POLICY "location_shares_delete" ON location_shares FOR DELETE
  USING (profile_id = auth.uid());

ALTER TABLE offline_areas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "offline_areas_select" ON offline_areas;
CREATE POLICY "offline_areas_select" ON offline_areas FOR SELECT
  USING (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "offline_areas_insert" ON offline_areas;
CREATE POLICY "offline_areas_insert" ON offline_areas FOR INSERT
  WITH CHECK (public.is_trip_member(trip_id));
DROP POLICY IF EXISTS "offline_areas_delete" ON offline_areas;
CREATE POLICY "offline_areas_delete" ON offline_areas FOR DELETE
  USING (public.is_trip_member(trip_id));
