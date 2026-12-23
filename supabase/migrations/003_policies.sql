-- Gala — RLS policies
-- Depends on: 001_functions.sql, 002_tables.sql

-- ─── PROFILES ────────────────────────────────────────────────────────────────

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (id = auth.uid());

-- ─── BARKADAS ────────────────────────────────────────────────────────────────

ALTER TABLE barkadas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "barkadas_select" ON barkadas FOR SELECT
  USING (EXISTS (SELECT 1 FROM barkada_members bm WHERE bm.barkada_id = id AND bm.profile_id = auth.uid()));
CREATE POLICY "barkadas_insert" ON barkadas FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "barkadas_update" ON barkadas FOR UPDATE USING (created_by = auth.uid());

ALTER TABLE barkada_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "barkada_members_select" ON barkada_members FOR SELECT
  USING (EXISTS (SELECT 1 FROM barkada_members bm WHERE bm.barkada_id = barkada_id AND bm.profile_id = auth.uid()));
CREATE POLICY "barkada_members_insert" ON barkada_members FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "barkada_members_delete" ON barkada_members FOR DELETE USING (profile_id = auth.uid());

-- ─── TRIPS ───────────────────────────────────────────────────────────────────

ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
CREATE POLICY "trips_select" ON trips FOR SELECT USING (is_trip_member(id));
CREATE POLICY "trips_insert" ON trips FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "trips_update" ON trips FOR UPDATE USING (owner_id = auth.uid());

-- ─── TRIP MEMBERS ────────────────────────────────────────────────────────────

ALTER TABLE trip_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "trip_members_select" ON trip_members FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "trip_members_insert" ON trip_members FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL AND trip_member_role(trip_id) IN ('owner','co-organizer')
  OR profile_id = auth.uid()  -- joining via invite token
);
CREATE POLICY "trip_members_update" ON trip_members FOR UPDATE
  USING (trip_member_role(trip_id) IN ('owner','co-organizer') OR profile_id = auth.uid());

-- ─── PLACES ──────────────────────────────────────────────────────────────────

ALTER TABLE places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "places_select" ON places FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "places_insert" ON places FOR INSERT WITH CHECK (
  trip_member_role(trip_id) IN ('owner','co-organizer','member')
);
CREATE POLICY "places_update" ON places FOR UPDATE USING (
  trip_member_role(trip_id) IN ('owner','co-organizer','member')
);

-- ─── EXPENSES ────────────────────────────────────────────────────────────────

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "expenses_select" ON expenses FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "expenses_insert" ON expenses FOR INSERT
  WITH CHECK (trip_member_role(trip_id) IN ('owner','co-organizer','member'));
CREATE POLICY "expenses_update" ON expenses FOR UPDATE
  USING (created_by = auth.uid() OR trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── EXPENSE ITEMS ───────────────────────────────────────────────────────────

ALTER TABLE expense_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "expense_items_select" ON expense_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM expenses e WHERE e.id = expense_id AND is_trip_member(e.trip_id)));
CREATE POLICY "expense_items_insert" ON expense_items FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM expenses e WHERE e.id = expense_id
    AND trip_member_role(e.trip_id) IN ('owner','co-organizer','member')
  ));
CREATE POLICY "expense_items_update" ON expense_items FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM expenses e WHERE e.id = expense_id
    AND (e.created_by = auth.uid() OR trip_member_role(e.trip_id) IN ('owner','co-organizer'))
  ));

-- ─── EXPENSE SHARES ──────────────────────────────────────────────────────────

ALTER TABLE expense_shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "expense_shares_select" ON expense_shares FOR SELECT
  USING (EXISTS (SELECT 1 FROM expenses e WHERE e.id = expense_id AND is_trip_member(e.trip_id)));
CREATE POLICY "expense_shares_insert" ON expense_shares FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM expenses e WHERE e.id = expense_id
    AND trip_member_role(e.trip_id) IN ('owner','co-organizer','member')
  ));

-- ─── SETTLEMENTS ─────────────────────────────────────────────────────────────

ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settlements_select" ON settlements FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "settlements_insert" ON settlements FOR INSERT
  WITH CHECK (trip_member_role(trip_id) IN ('owner','co-organizer','member'));
CREATE POLICY "settlements_update" ON settlements FOR UPDATE
  USING (from_id = auth.uid() OR to_id = auth.uid() OR trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── AUDIT LOG ───────────────────────────────────────────────────────────────

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_select" ON audit_log FOR SELECT USING (is_trip_member(trip_id));
-- INSERT only via SECURITY DEFINER trigger functions; no direct INSERT policy

-- ─── JOIN REQUESTS ───────────────────────────────────────────────────────────

ALTER TABLE join_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "join_requests_select" ON join_requests FOR SELECT
  USING (profile_id = auth.uid() OR trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "join_requests_insert" ON join_requests FOR INSERT WITH CHECK (profile_id = auth.uid());
CREATE POLICY "join_requests_update" ON join_requests FOR UPDATE
  USING (trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── BUDGET LINES ────────────────────────────────────────────────────────────

ALTER TABLE budget_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "budget_lines_select" ON budget_lines FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "budget_lines_insert" ON budget_lines FOR INSERT
  WITH CHECK (trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "budget_lines_update" ON budget_lines FOR UPDATE
  USING (trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── POCKET WALLETS ──────────────────────────────────────────────────────────

ALTER TABLE pocket_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pocket_wallets_own" ON pocket_wallets
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ─── POCKET ENVELOPES ────────────────────────────────────────────────────────

ALTER TABLE pocket_envelopes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pocket_envelopes_own" ON pocket_envelopes
  USING (owns_wallet(wallet_id)) WITH CHECK (owns_wallet(wallet_id));

-- ─── POCKET MOVES ────────────────────────────────────────────────────────────

ALTER TABLE pocket_moves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pocket_moves_own" ON pocket_moves
  USING (owns_wallet(wallet_id)) WITH CHECK (owns_wallet(wallet_id));

-- ─── PERSONAL EXPENSES ───────────────────────────────────────────────────────

ALTER TABLE personal_expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "personal_expenses_own" ON personal_expenses
  USING (owns_wallet(wallet_id)) WITH CHECK (owns_wallet(wallet_id));

-- ─── POCKET SHARE TAGS ───────────────────────────────────────────────────────

ALTER TABLE pocket_share_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pocket_share_tags_own" ON pocket_share_tags
  USING (
    owns_wallet(wallet_id)
    AND EXISTS (
      SELECT 1 FROM public.expense_shares es
      WHERE es.id = expense_share_id AND es.profile_id = auth.uid()
    )
  )
  WITH CHECK (
    owns_wallet(wallet_id)
    AND EXISTS (
      SELECT 1 FROM public.expense_shares es
      WHERE es.id = expense_share_id AND es.profile_id = auth.uid()
    )
  );

-- ─── PAYMENT HANDLES ─────────────────────────────────────────────────────────

ALTER TABLE payment_handles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "handles_own" ON payment_handles
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ─── POCKET RESERVES ─────────────────────────────────────────────────────────

ALTER TABLE pocket_reserves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pocket_reserves_own" ON pocket_reserves
  USING (
    owns_wallet(wallet_id)
    AND (
      budget_line_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.budget_lines bl
        WHERE bl.id = budget_line_id AND public.is_trip_member(bl.trip_id)
      )
    )
  )
  WITH CHECK (
    owns_wallet(wallet_id)
    AND (
      budget_line_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.budget_lines bl
        WHERE bl.id = budget_line_id AND public.is_trip_member(bl.trip_id)
      )
    )
  );
