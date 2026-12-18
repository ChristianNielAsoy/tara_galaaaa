-- Gala — core schema migration
-- Run once against a fresh Supabase project.
-- Tables are created in dependency order; RLS enabled on every table.

-- ─── HELPER FUNCTIONS ────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION is_trip_member(p_trip_id UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.trip_members
    WHERE trip_id = p_trip_id
      AND profile_id = auth.uid()
      AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION trip_member_role(p_trip_id UUID)
RETURNS TEXT LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  SELECT role FROM public.trip_members
  WHERE trip_id = p_trip_id AND profile_id = auth.uid() AND is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION owns_wallet(p_wallet_id UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.pocket_wallets WHERE id = p_wallet_id AND user_id = auth.uid());
$$;

-- ─── PROFILES ────────────────────────────────────────────────────────────────

CREATE TABLE profiles (
  id               UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  display_name     TEXT NOT NULL,
  avatar_url       TEXT,
  default_currency CHAR(3) DEFAULT 'PHP',
  is_deleted       BOOLEAN DEFAULT FALSE,
  deleted_at       TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (id = auth.uid());

-- Auto-create profile row when a new auth user is created
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'User'));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── BARKADAS ────────────────────────────────────────────────────────────────

CREATE TABLE barkadas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  created_by  UUID REFERENCES profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE barkada_members (
  barkada_id  UUID REFERENCES barkadas(id) ON DELETE CASCADE,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at   TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (barkada_id, profile_id)
);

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

CREATE TABLE trips (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barkada_id            UUID REFERENCES barkadas(id),
  name                  TEXT NOT NULL,
  destination           TEXT,
  currency              CHAR(3) DEFAULT 'PHP',
  status                TEXT DEFAULT 'planning'
                          CHECK (status IN ('planning','active','completed','archived','deleted')),
  stage                 TEXT DEFAULT 'decide'
                          CHECK (stage IN ('decide','plan','collect','go','settle','recap')),
  join_token            TEXT UNIQUE DEFAULT gen_random_uuid()::TEXT,
  join_token_expires_at TIMESTAMPTZ,
  rounding_rule         TEXT DEFAULT 'peso'
                          CHECK (rounding_rule IN ('none','peso','5peso')),
  rounding_absorber_id  UUID REFERENCES profiles(id),
  owner_id              UUID REFERENCES profiles(id) NOT NULL,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
CREATE POLICY "trips_select" ON trips FOR SELECT USING (is_trip_member(id));
CREATE POLICY "trips_insert" ON trips FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "trips_update" ON trips FOR UPDATE USING (owner_id = auth.uid());

-- ─── TRIP MEMBERS ────────────────────────────────────────────────────────────

CREATE TABLE trip_members (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     UUID REFERENCES trips(id) ON DELETE CASCADE,
  profile_id  UUID REFERENCES profiles(id),
  role        TEXT DEFAULT 'member'
                CHECK (role IN ('owner','co-organizer','member','guest')),
  rsvp        TEXT DEFAULT 'interested'
                CHECK (rsvp IN ('interested','going','confirmed')),
  joined_at   TIMESTAMPTZ DEFAULT NOW(),
  left_at     TIMESTAMPTZ,
  is_active   BOOLEAN DEFAULT TRUE,
  UNIQUE (trip_id, profile_id)
);

ALTER TABLE trip_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "trip_members_select" ON trip_members FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "trip_members_insert" ON trip_members FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL AND trip_member_role(trip_id) IN ('owner','co-organizer')
  OR profile_id = auth.uid()  -- joining via invite token
);
CREATE POLICY "trip_members_update" ON trip_members FOR UPDATE
  USING (trip_member_role(trip_id) IN ('owner','co-organizer') OR profile_id = auth.uid());

-- ─── PLACES ──────────────────────────────────────────────────────────────────

CREATE TABLE places (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id          UUID REFERENCES trips(id) ON DELETE CASCADE,
  name             TEXT NOT NULL,
  lat              DOUBLE PRECISION,
  lng              DOUBLE PRECISION,
  osm_id           TEXT,
  hours_verified   BOOLEAN DEFAULT FALSE,
  opens            TIME,
  closes           TIME,
  last_order       TIME,
  open_days        SMALLINT[] DEFAULT '{1,2,3,4,5,6,7}',
  closed_on        DATE[],
  event_date       DATE,
  gate_time        TIME,
  reminder_minutes SMALLINT[] DEFAULT '{30}',
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "places_select" ON places FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "places_insert" ON places FOR INSERT WITH CHECK (
  trip_member_role(trip_id) IN ('owner','co-organizer','member')
);
CREATE POLICY "places_update" ON places FOR UPDATE USING (
  trip_member_role(trip_id) IN ('owner','co-organizer','member')
);

-- ─── EXPENSES ────────────────────────────────────────────────────────────────

CREATE TABLE expenses (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id           UUID REFERENCES trips(id) ON DELETE CASCADE,
  paid_by           UUID REFERENCES profiles(id),
  amount_centavos   BIGINT NOT NULL CHECK (amount_centavos > 0),
  currency          CHAR(3) DEFAULT 'PHP',
  exchange_rate     NUMERIC(14,6) DEFAULT 1,
  description       TEXT NOT NULL,
  category          TEXT,
  expense_date      DATE DEFAULT CURRENT_DATE,
  place_id          UUID REFERENCES places(id),
  receipt_url       TEXT,
  is_deleted        BOOLEAN DEFAULT FALSE,
  deleted_at        TIMESTAMPTZ,
  deleted_by        UUID REFERENCES profiles(id),
  created_by        UUID REFERENCES profiles(id),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "expenses_select" ON expenses FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "expenses_insert" ON expenses FOR INSERT
  WITH CHECK (trip_member_role(trip_id) IN ('owner','co-organizer','member'));
CREATE POLICY "expenses_update" ON expenses FOR UPDATE
  USING (created_by = auth.uid() OR trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── EXPENSE ITEMS ───────────────────────────────────────────────────────────

CREATE TABLE expense_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id        UUID REFERENCES expenses(id) ON DELETE CASCADE,
  description       TEXT NOT NULL,
  amount_centavos   BIGINT NOT NULL CHECK (amount_centavos >= 0),
  quantity          NUMERIC(10,4) DEFAULT 1,
  split_mode        TEXT NOT NULL
                      CHECK (split_mode IN (
                        'own','equal','custom','shares','item','libre','kontri','exclusion'
                      )),
  treater_id        UUID REFERENCES profiles(id),
  skip_ids          UUID[] DEFAULT '{}',
  skip_overflow     TEXT DEFAULT 'spread'
                      CHECK (skip_overflow IN ('spread','partner')),
  partner_map       JSONB DEFAULT '{}',
  custom_shares     JSONB DEFAULT '{}',
  sort_order        SMALLINT DEFAULT 0,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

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

CREATE TABLE expense_shares (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id        UUID REFERENCES expenses(id) ON DELETE CASCADE,
  expense_item_id   UUID REFERENCES expense_items(id) ON DELETE CASCADE,
  profile_id        UUID REFERENCES profiles(id) NOT NULL,
  raw_centavos      BIGINT NOT NULL,
  discount_centavos BIGINT DEFAULT 0,
  final_centavos    BIGINT NOT NULL,
  is_libre          BOOLEAN DEFAULT FALSE,
  is_treater        BOOLEAN DEFAULT FALSE,
  bakit             JSONB,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX expense_shares_expense_idx ON expense_shares (expense_id);
CREATE INDEX expense_shares_profile_idx ON expense_shares (profile_id);

ALTER TABLE expense_shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "expense_shares_select" ON expense_shares FOR SELECT
  USING (EXISTS (SELECT 1 FROM expenses e WHERE e.id = expense_id AND is_trip_member(e.trip_id)));
CREATE POLICY "expense_shares_insert" ON expense_shares FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM expenses e WHERE e.id = expense_id
    AND trip_member_role(e.trip_id) IN ('owner','co-organizer','member')
  ));

-- ─── SETTLEMENTS ─────────────────────────────────────────────────────────────

CREATE TABLE settlements (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id           UUID REFERENCES trips(id) ON DELETE CASCADE,
  from_id           UUID REFERENCES profiles(id) NOT NULL,
  to_id             UUID REFERENCES profiles(id) NOT NULL,
  amount_centavos   BIGINT NOT NULL CHECK (amount_centavos > 0),
  status            TEXT DEFAULT 'pending'
                      CHECK (status IN ('pending','paid','verified','cancelled')),
  paid_at           TIMESTAMPTZ,
  verified_at       TIMESTAMPTZ,
  proof_url         TEXT,
  partial_of        UUID REFERENCES settlements(id),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settlements_select" ON settlements FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "settlements_insert" ON settlements FOR INSERT
  WITH CHECK (trip_member_role(trip_id) IN ('owner','co-organizer','member'));
CREATE POLICY "settlements_update" ON settlements FOR UPDATE
  USING (from_id = auth.uid() OR to_id = auth.uid() OR trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── AUDIT LOG ───────────────────────────────────────────────────────────────

CREATE TABLE audit_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id       UUID REFERENCES trips(id) ON DELETE CASCADE,
  entity_type   TEXT NOT NULL,
  entity_id     UUID NOT NULL,
  action        TEXT NOT NULL CHECK (action IN ('create','update','delete','restore')),
  changed_by    UUID REFERENCES profiles(id),
  old_value     JSONB,
  new_value     JSONB,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX audit_log_entity_idx ON audit_log (entity_type, entity_id);
CREATE INDEX audit_log_trip_idx   ON audit_log (trip_id, created_at DESC);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_select" ON audit_log FOR SELECT USING (is_trip_member(trip_id));
-- INSERT only via SECURITY DEFINER trigger functions; no direct INSERT policy

-- ─── JOIN REQUESTS ───────────────────────────────────────────────────────────

CREATE TABLE join_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id       UUID REFERENCES trips(id) ON DELETE CASCADE,
  profile_id    UUID REFERENCES profiles(id),
  display_name  TEXT,
  status        TEXT DEFAULT 'pending'
                  CHECK (status IN ('pending','approved','rejected')),
  requested_at  TIMESTAMPTZ DEFAULT NOW(),
  resolved_at   TIMESTAMPTZ,
  resolved_by   UUID REFERENCES profiles(id)
);

ALTER TABLE join_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "join_requests_select" ON join_requests FOR SELECT
  USING (profile_id = auth.uid() OR trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "join_requests_insert" ON join_requests FOR INSERT WITH CHECK (profile_id = auth.uid());
CREATE POLICY "join_requests_update" ON join_requests FOR UPDATE
  USING (trip_member_role(trip_id) IN ('owner','co-organizer'));

-- ─── BUDGET LINES ────────────────────────────────────────────────────────────
-- Group trip budget per category. Owner and co-organizer only for writes.
-- Changes write to audit_log and trigger notification to members with reserves.

CREATE TABLE budget_lines (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id           UUID REFERENCES trips(id) ON DELETE CASCADE,
  category          TEXT NOT NULL,
  amount_centavos   BIGINT NOT NULL CHECK (amount_centavos >= 0),
  updated_by        UUID REFERENCES profiles(id),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE budget_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "budget_lines_select" ON budget_lines FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "budget_lines_insert" ON budget_lines FOR INSERT
  WITH CHECK (trip_member_role(trip_id) IN ('owner','co-organizer'));
CREATE POLICY "budget_lines_update" ON budget_lines FOR UPDATE
  USING (trip_member_role(trip_id) IN ('owner','co-organizer'));

-- Trigger: write audit_log entry on budget_line change
CREATE OR REPLACE FUNCTION log_budget_line_change()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.audit_log (trip_id, entity_type, entity_id, action, changed_by, old_value, new_value)
  VALUES (
    NEW.trip_id,
    'budget_line',
    NEW.id,
    CASE WHEN TG_OP = 'INSERT' THEN 'create' ELSE 'update' END,
    auth.uid(),
    CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD)::JSONB ELSE NULL END,
    row_to_json(NEW)::JSONB
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER budget_line_audit
  AFTER INSERT OR UPDATE ON budget_lines
  FOR EACH ROW EXECUTE FUNCTION log_budget_line_change();

-- ─── POCKET WALLETS ──────────────────────────────────────────────────────────

CREATE TABLE pocket_wallets (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id             UUID REFERENCES trips(id) ON DELETE CASCADE,
  user_id             UUID REFERENCES profiles(id) NOT NULL,
  total_centavos      BIGINT NOT NULL CHECK (total_centavos >= 0),
  days                SMALLINT NOT NULL,
  count_group_shares  BOOLEAN DEFAULT TRUE,
  share_range         BOOLEAN DEFAULT FALSE,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (trip_id, user_id)
);

ALTER TABLE pocket_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pocket_wallets_own" ON pocket_wallets
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ─── POCKET ENVELOPES ────────────────────────────────────────────────────────

CREATE TABLE pocket_envelopes (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id         UUID REFERENCES pocket_wallets(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  kind              TEXT NOT NULL CHECK (kind IN ('daily','set_aside')),
  planned_centavos  BIGINT NOT NULL CHECK (planned_centavos >= 0),
  sort              SMALLINT DEFAULT 0
);

ALTER TABLE pocket_envelopes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pocket_envelopes_own" ON pocket_envelopes
  USING (owns_wallet(wallet_id)) WITH CHECK (owns_wallet(wallet_id));

-- ─── POCKET MOVES ────────────────────────────────────────────────────────────

CREATE TABLE pocket_moves (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id         UUID REFERENCES pocket_wallets(id) ON DELETE CASCADE,
  from_envelope_id  UUID REFERENCES pocket_envelopes(id),
  to_envelope_id    UUID REFERENCES pocket_envelopes(id),
  amount_centavos   BIGINT NOT NULL CHECK (amount_centavos > 0),
  reason            TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE pocket_moves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pocket_moves_own" ON pocket_moves
  USING (owns_wallet(wallet_id)) WITH CHECK (owns_wallet(wallet_id));

-- ─── PERSONAL EXPENSES ───────────────────────────────────────────────────────

CREATE TABLE personal_expenses (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id               UUID REFERENCES pocket_wallets(id) ON DELETE CASCADE,
  envelope_id             UUID REFERENCES pocket_envelopes(id),
  amount_centavos         BIGINT NOT NULL CHECK (amount_centavos > 0),
  title                   TEXT NOT NULL,
  spent_at                TIMESTAMPTZ DEFAULT NOW(),
  deleted_at              TIMESTAMPTZ,
  promoted_to_expense_id  UUID REFERENCES expenses(id)
);

ALTER TABLE personal_expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "personal_expenses_own" ON personal_expenses
  USING (owns_wallet(wallet_id)) WITH CHECK (owns_wallet(wallet_id));

-- ─── POCKET SHARE TAGS ───────────────────────────────────────────────────────
-- Maps each of the user's expense_shares rows to one of their envelopes.
-- RLS: owns_wallet AND the referenced expense_share belongs to auth.uid().

CREATE TABLE pocket_share_tags (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id         UUID REFERENCES pocket_wallets(id) ON DELETE CASCADE,
  expense_share_id  UUID REFERENCES expense_shares(id) ON DELETE CASCADE,
  envelope_id       UUID REFERENCES pocket_envelopes(id)
);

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

-- ─── POCKET RESERVES ─────────────────────────────────────────────────────────
-- Reserved amounts inside envelopes.
-- For group_budget source: also verify budget_line belongs to a trip the user is a member of.

CREATE TABLE pocket_reserves (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id         UUID REFERENCES pocket_wallets(id) ON DELETE CASCADE,
  envelope_id       UUID REFERENCES pocket_envelopes(id),
  source            TEXT NOT NULL CHECK (source IN ('solo_plan','group_budget')),
  budget_line_id    UUID REFERENCES budget_lines(id),
  amount_centavos   BIGINT NOT NULL CHECK (amount_centavos > 0),
  status            TEXT DEFAULT 'active'
                      CHECK (status IN ('active','released','spent'))
);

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

-- ─── PUBLIC RPC ──────────────────────────────────────────────────────────────
-- get_trip_preview: called before the user is a member (join-link flow).
-- Returns minimal public info so the app can render the join screen.

CREATE OR REPLACE FUNCTION get_trip_preview(p_token TEXT)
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
