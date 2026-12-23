-- Gala — helper functions
-- Must run first; policies (003) reference these.

-- ─── RLS HELPERS ─────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION is_trip_member(p_trip_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.trip_members
    WHERE trip_id = p_trip_id
      AND profile_id = auth.uid()
      AND is_active = TRUE
  );
END;
$$;

CREATE OR REPLACE FUNCTION trip_member_role(p_trip_id UUID)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN (
    SELECT role FROM public.trip_members
    WHERE trip_id = p_trip_id AND profile_id = auth.uid() AND is_active = TRUE
    LIMIT 1
  );
END;
$$;

CREATE OR REPLACE FUNCTION owns_wallet(p_wallet_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.pocket_wallets WHERE id = p_wallet_id AND user_id = auth.uid()
  );
END;
$$;
-- Gala — tables
-- Depends on: 001_functions.sql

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

-- ─── BUDGET LINES ────────────────────────────────────────────────────────────

CREATE TABLE budget_lines (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id           UUID REFERENCES trips(id) ON DELETE CASCADE,
  category          TEXT NOT NULL,
  amount_centavos   BIGINT NOT NULL CHECK (amount_centavos >= 0),
  updated_by        UUID REFERENCES profiles(id),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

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

-- ─── POCKET ENVELOPES ────────────────────────────────────────────────────────

CREATE TABLE pocket_envelopes (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id         UUID REFERENCES pocket_wallets(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  kind              TEXT NOT NULL CHECK (kind IN ('daily','set_aside')),
  planned_centavos  BIGINT NOT NULL CHECK (planned_centavos >= 0),
  sort              SMALLINT DEFAULT 0
);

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

-- ─── POCKET SHARE TAGS ───────────────────────────────────────────────────────

CREATE TABLE pocket_share_tags (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id         UUID REFERENCES pocket_wallets(id) ON DELETE CASCADE,
  expense_share_id  UUID REFERENCES expense_shares(id) ON DELETE CASCADE,
  envelope_id       UUID REFERENCES pocket_envelopes(id)
);

-- ─── PAYMENT HANDLES ─────────────────────────────────────────────────────────

CREATE TABLE payment_handles (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES profiles(id) ON DELETE CASCADE,
  method       TEXT NOT NULL CHECK (method IN ('gcash','maya','bank','cash')),
  number       TEXT,
  account_name TEXT,
  qr_url       TEXT,
  is_default   BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── POCKET RESERVES ─────────────────────────────────────────────────────────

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
-- Gala — trigger functions and triggers
-- Depends on: 002_tables.sql, 003_policies.sql

-- ─── AUTO-CREATE PROFILE ─────────────────────────────────────────────────────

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

-- ─── BUDGET LINE AUDIT ───────────────────────────────────────────────────────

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
-- Gala — public RPC functions
-- Depends on: 002_tables.sql

-- ─── GET TRIP PREVIEW ────────────────────────────────────────────────────────
-- Called before the user is a trip member (join-link flow).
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
-- Gala — patch: idempotent profile trigger + expense_shares DELETE policy
-- Safe to run on an existing schema; uses CREATE OR REPLACE / IF NOT EXISTS patterns.

-- ─── FIX: handle_new_user idempotent ─────────────────────────────────────────
-- Original in 004_triggers.sql would fail with a duplicate-key error if the
-- profiles row already existed (e.g., triggered twice, or during migration replay).
-- ON CONFLICT (id) DO NOTHING makes it safe to call multiple times.

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'User'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- ─── FIX: expense_shares DELETE policy ───────────────────────────────────────
-- 003_policies.sql defined SELECT and INSERT but no DELETE for expense_shares.
-- This blocks re-splitting (delete old shares + insert new ones) in editExpense.

CREATE POLICY "expense_shares_delete" ON expense_shares FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.expenses e
    WHERE e.id = expense_id
      AND (
        e.created_by = auth.uid()
        OR public.trip_member_role(e.trip_id) IN ('owner', 'co-organizer')
      )
  ));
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
-- Gala — expense audit trigger
-- Depends on: 002_tables.sql (audit_log), 003_policies.sql (audit_select policy)
-- Soft deletes (is_deleted = true) are UPDATE rows, not SQL DELETEs, so only
-- INSERT and UPDATE triggers are needed.

CREATE OR REPLACE FUNCTION log_expense_change()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_action TEXT;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
  ELSIF TG_OP = 'UPDATE' AND NEW.is_deleted AND NOT COALESCE(OLD.is_deleted, FALSE) THEN
    v_action := 'delete';
  ELSIF TG_OP = 'UPDATE' AND NOT NEW.is_deleted AND COALESCE(OLD.is_deleted, FALSE) THEN
    v_action := 'restore';
  ELSE
    v_action := 'update';
  END IF;

  INSERT INTO public.audit_log (trip_id, entity_type, entity_id, action, changed_by, old_value, new_value)
  VALUES (
    NEW.trip_id,
    'expense',
    NEW.id,
    v_action,
    auth.uid(),
    CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE row_to_json(OLD)::JSONB END,
    row_to_json(NEW)::JSONB
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER expense_audit
  AFTER INSERT OR UPDATE ON expenses
  FOR EACH ROW EXECUTE FUNCTION log_expense_change();
-- Gala — Phase 4b: location sharing sessions
-- Depends on: 001_functions.sql, 002_tables.sql, 003_policies.sql
--
-- Ephemeral by design: this table only records that a user is sharing location
-- for a trip until `expires_at`. The actual lat/lng positions are broadcast via
-- Supabase realtime channel `trip:<id>:location` and are NEVER persisted.
-- Per CLAUDE.md hard rule 6: opt-in per trip, time-limited, auto-stops at trip end,
-- past trips keep NO location history.

CREATE TABLE location_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  started_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  stopped_at  TIMESTAMPTZ,
  CHECK (expires_at > started_at)
);

-- Only one active (not stopped) session per (trip, profile) at a time.
-- A new startSession first clears any previous row for the pair.
CREATE UNIQUE INDEX location_sessions_one_active_per_pair
  ON location_sessions (trip_id, profile_id)
  WHERE stopped_at IS NULL;

CREATE INDEX location_sessions_trip_active_idx
  ON location_sessions (trip_id, expires_at)
  WHERE stopped_at IS NULL;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE location_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "location_sessions_select" ON location_sessions FOR SELECT
  USING (public.is_trip_member(trip_id));

-- Only you can start a session for yourself, and only on a trip you're in.
CREATE POLICY "location_sessions_insert" ON location_sessions FOR INSERT
  WITH CHECK (profile_id = auth.uid() AND public.is_trip_member(trip_id));

-- Only you can stop your own session (set stopped_at).
CREATE POLICY "location_sessions_update" ON location_sessions FOR UPDATE
  USING (profile_id = auth.uid());

-- Only you can delete your own session.
CREATE POLICY "location_sessions_delete" ON location_sessions FOR DELETE
  USING (profile_id = auth.uid());
-- Gala — Phase 4c: trip chat
-- Depends on: 001_functions.sql, 002_tables.sql, 003_policies.sql
--
-- Chose a separate chat_reactions table (not JSONB on chat_messages) so that
-- reactions can be realtime-broadcast and RLS-checked individually, and so
-- concurrent reactions don't race on a single JSONB blob.

CREATE TABLE chat_messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id      UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  profile_id   UUID REFERENCES profiles(id) ON DELETE SET NULL,
  body         TEXT NOT NULL CHECK (char_length(body) > 0 AND char_length(body) <= 4000),
  reply_to_id  UUID REFERENCES chat_messages(id) ON DELETE SET NULL,
  attachment_url TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  edited_at    TIMESTAMPTZ,
  deleted_at   TIMESTAMPTZ
);

CREATE INDEX chat_messages_trip_time_idx
  ON chat_messages (trip_id, created_at DESC);

CREATE TABLE chat_reactions (
  message_id  UUID REFERENCES chat_messages(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  emoji       TEXT NOT NULL CHECK (char_length(emoji) <= 16),
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (message_id, profile_id, emoji)
);

CREATE INDEX chat_reactions_message_idx ON chat_reactions (message_id);

-- Tracks unread badge count per (trip, profile).
CREATE TABLE chat_reads (
  trip_id       UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  profile_id    UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  last_read_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (trip_id, profile_id)
);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "chat_messages_select" ON chat_messages FOR SELECT
  USING (public.is_trip_member(trip_id));

CREATE POLICY "chat_messages_insert" ON chat_messages FOR INSERT
  WITH CHECK (profile_id = auth.uid() AND public.is_trip_member(trip_id));

-- Edits + soft deletes: only the author.
CREATE POLICY "chat_messages_update" ON chat_messages FOR UPDATE
  USING (profile_id = auth.uid());

ALTER TABLE chat_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "chat_reactions_select" ON chat_reactions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.chat_messages m
    WHERE m.id = message_id AND public.is_trip_member(m.trip_id)
  ));

CREATE POLICY "chat_reactions_insert" ON chat_reactions FOR INSERT
  WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.chat_messages m
      WHERE m.id = message_id AND public.is_trip_member(m.trip_id))
  );

CREATE POLICY "chat_reactions_delete" ON chat_reactions FOR DELETE
  USING (profile_id = auth.uid());

ALTER TABLE chat_reads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "chat_reads_own" ON chat_reads
  USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());
-- Gala — Phase 4e: add 'settled' to the trips.status CHECK constraint.
-- Depends on: 002_tables.sql.
--
-- 'settled' is a distinct state from 'completed' and 'archived': all balances
-- are locked and the trip is read-only, but it is not yet archived. This maps
-- to the "Last call → lock balances → read-only" flow in design page 7.

ALTER TABLE trips DROP CONSTRAINT IF EXISTS trips_status_check;

ALTER TABLE trips ADD CONSTRAINT trips_status_check
  CHECK (status IN ('planning','active','completed','settled','archived','deleted'));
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
-- Gala — Phase 4h/4i: persist discount metadata on expenses
-- Depends on: 002_tables.sql (expenses).
--
-- The split engine already handles voucher + senior/PWD discounts
-- (src/engine/mixedBill.ts), but only the final `expense_shares.final_centavos`
-- were persisted — the reasoning behind the shares was lost. BakitSheet
-- needs the voucher / senior lines back to show the breakdown.
--
-- `voucher_centavos` + `voucher_target_id` are peeled out as columns because
-- they're queried (and will be reported on). `discount_metadata` is a catch-
-- all JSONB for things that aren't worth a column — currently just the list
-- of senior/PWD member ids, future-proofed for any new modifier.

ALTER TABLE expenses
  ADD COLUMN IF NOT EXISTS voucher_centavos   BIGINT DEFAULT 0 NOT NULL
                             CHECK (voucher_centavos >= 0),
  ADD COLUMN IF NOT EXISTS voucher_target_id  UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS discount_metadata  JSONB DEFAULT '{}'::JSONB NOT NULL;
-- Gala — Phase 4g: widen barkada_members DELETE policy to allow creator-kick
-- Depends on: 002_tables.sql (barkadas, barkada_members), 003_policies.sql.
--
-- Prior policy only allowed `profile_id = auth.uid()`, i.e. a user removing
-- themselves. That meant `useBarkadas.removeMember` silently failed when a
-- creator tried to kick someone else. This widens it so the barkada creator
-- can remove any member in their barkada. Co-organizer-style roles aren't a
-- thing on barkadas yet — only creator + members — so no extra condition.

DROP POLICY IF EXISTS "barkada_members_delete" ON barkada_members;

CREATE POLICY "barkada_members_delete" ON barkada_members FOR DELETE
  USING (
    profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.barkadas b
      WHERE b.id = barkada_id AND b.created_by = auth.uid()
    )
  );
-- Gala — Pre-ship: account deletion with open-balance guard
-- Depends on: 002_tables.sql (profiles, settlements).
--
-- CLAUDE.md hard rule 6: "Account deletion is available in the app and by a
-- web link (store requirement). ... Deleted people stay as 'Former member' in
-- other people's trips so balances stay correct. Deletion is blocked while a
-- balance is open."
--
-- This RPC performs the balance check server-side (so a malicious client
-- can't skip it) and does a SOFT delete — the profiles row stays so FKs on
-- expenses/settlements/trip_members still point at a real row. UI just
-- displays "Former member" when `is_deleted` is true.
--
-- A later migration can add a scheduled job to hard-delete after N days,
-- once a user confirms re-login is impossible.

CREATE OR REPLACE FUNCTION request_account_deletion()
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid           UUID := auth.uid();
  v_open_count    INT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_signed_in');
  END IF;

  -- Open-balance check: any pending or paid-but-not-verified settlement that
  -- involves the user, in either direction, with an actual amount.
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

  -- Mark memberships inactive so trip queries hide this person from member
  -- pickers etc., while audit trails still resolve the FK.
  UPDATE public.trip_members
     SET is_active = FALSE,
         left_at   = NOW()
   WHERE profile_id = v_uid AND is_active = TRUE;

  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION request_account_deletion() TO authenticated;
-- Gala — Phase 5a: Web Push subscriptions (VAPID)
-- Depends on: 002_tables.sql (profiles).
--
-- CLAUDE.md hard rule 1 (₱0/month): Web Push via VAPID is free. No FCM/APNS.
-- One profile can have many subscriptions (phone PWA, desktop PWA, etc.) —
-- each browser install generates a distinct endpoint URL.
--
-- Payload shape per browser spec:
--   endpoint TEXT — https push service URL (FCM/Mozilla/Edge, varies per browser)
--   p256dh   TEXT — base64url client public key (used by web-push to encrypt)
--   auth     TEXT — base64url auth secret   (used by web-push to encrypt)
--
-- UNIQUE on endpoint lets the service dedupe on resubscribe. 410 Gone from the
-- push service during send is the signal to delete the row (handled by the
-- edge function — see supabase/functions/send_push).

CREATE TABLE push_subscriptions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  endpoint    TEXT NOT NULL UNIQUE,
  p256dh      TEXT NOT NULL,
  auth        TEXT NOT NULL,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  last_used_at TIMESTAMPTZ
);

CREATE INDEX push_subscriptions_profile_idx ON push_subscriptions (profile_id);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Own rows only. The edge function uses the service role key and bypasses RLS,
-- so it can read everyone's subscriptions when dispatching.
CREATE POLICY "push_subscriptions_select" ON push_subscriptions FOR SELECT
  USING (profile_id = auth.uid());

CREATE POLICY "push_subscriptions_insert" ON push_subscriptions FOR INSERT
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "push_subscriptions_delete" ON push_subscriptions FOR DELETE
  USING (profile_id = auth.uid());
-- Gala — Phase 5a: per-trip notification mute
-- Depends on: 002_tables.sql (trip_members).
--
-- One switch per trip, per member. Checked server-side by send_push before
-- dispatching, so a muted member never receives push even if the use-case
-- trigger fires.
--
-- Defaults to FALSE so existing rows stay opted-in. The UI exposes the toggle
-- under ⋯ Trip menu → Notifications.

ALTER TABLE trip_members
  ADD COLUMN IF NOT EXISTS notifications_muted BOOLEAN DEFAULT FALSE NOT NULL;
-- Gala — Phase 5c: Docs vault
-- Depends on: 002_tables.sql (trips, profiles), 001_functions.sql (is_trip_member).
--
-- CLAUDE.md hard rules 4 + 5:
--   4. Private to the group — trip-member read only (RLS).
--   5. Store only receiving details — never passwords, PINs, card numbers.
--      The upload sheet in the UI shows a caveat banner. We can't enforce the
--      *content* of a PDF, but we can minimize exposure: files live in a
--      private Storage bucket, access is only via short-lived signed URLs.
--
-- Soft delete via is_deleted + deleted_at keeps the Storage object around for
-- the 10s Undo window; a separate cleanup job (not yet built) can purge later.

CREATE TABLE trip_docs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id      UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  uploaded_by  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  kind         TEXT NOT NULL
                 CHECK (kind IN ('passport','booking','waiver','insurance','other')),
  title        TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  file_path    TEXT NOT NULL,          -- Storage path inside `trip-docs` bucket
  mime_type    TEXT NOT NULL,
  size_bytes   BIGINT NOT NULL CHECK (size_bytes >= 0 AND size_bytes <= 10485760),
  note         TEXT CHECK (note IS NULL OR char_length(note) <= 500),
  is_deleted   BOOLEAN DEFAULT FALSE NOT NULL,
  deleted_at   TIMESTAMPTZ,
  uploaded_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX trip_docs_trip_idx ON trip_docs (trip_id, uploaded_at DESC)
  WHERE is_deleted = FALSE;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE trip_docs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trip_docs_select" ON trip_docs FOR SELECT
  USING (public.is_trip_member(trip_id));

CREATE POLICY "trip_docs_insert" ON trip_docs FOR INSERT
  WITH CHECK (
    uploaded_by = auth.uid()
    AND public.is_trip_member(trip_id)
  );

-- Soft-delete / restore / edit title/note: uploader or organizer.
CREATE POLICY "trip_docs_update" ON trip_docs FOR UPDATE
  USING (
    uploaded_by = auth.uid()
    OR public.trip_member_role(trip_id) IN ('owner','co-organizer')
  );

-- ─── STORAGE BUCKET SETUP (manual — Dashboard) ───────────────────────────────
-- Create a PRIVATE bucket named `trip-docs` via Supabase Dashboard → Storage,
-- then add these Storage policies there (not runnable here; `storage.objects`
-- requires superuser in self-hosted and works best via the dashboard UI):
--
--   SELECT:  (bucket_id = 'trip-docs' AND auth.role() = 'authenticated')
--   INSERT:  (bucket_id = 'trip-docs' AND auth.role() = 'authenticated')
--   DELETE:  (bucket_id = 'trip-docs' AND auth.role() = 'authenticated')
--
-- The row-level RLS above gates visibility (file_path is only readable by trip
-- members). Clients use `createSignedUrl(path, 300)` — short-lived links so
-- stale URLs can't leak into group chats forever.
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
-- Gala — distinguish abono/pahiram settlements from computed ones
-- Depends on: 002_tables.sql (settlements)
--
-- Before this migration: all settlements were computed from expense shares.
-- `loadSettlements(..., forceRecompute=true)` cancels every pending row and
-- recomputes from current expenses — which would wipe a manually-entered
-- abono. Adding `kind` lets the recompute path skip abono rows entirely.

ALTER TABLE settlements
  ADD COLUMN kind TEXT NOT NULL DEFAULT 'expense'
    CHECK (kind IN ('expense','abono')),
  ADD COLUMN note TEXT;

-- Existing rows are all expense-derived; the DEFAULT covers them. No backfill
-- needed, but make the intent explicit for readers:
UPDATE settlements SET kind = 'expense' WHERE kind IS NULL;

CREATE INDEX IF NOT EXISTS settlements_kind_idx ON settlements (trip_id, kind);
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
-- Gala — Phase 6c: AI-usage ledger (rate-limit source of truth)
-- Depends on: 002_tables.sql (profiles).
--
-- ₱0/month constraint: Gemini free tier is 15 req/min / 1M tokens/day
-- shared across every user of this API key. To keep one trip from eating
-- the whole quota we rate-limit per user: 5 calls / user / hour. Enforced
-- server-side in the `ai_proxy` edge function by counting rows inserted
-- in the trailing hour. Tiny table — one row per call; trim via cron if
-- it ever grows (unlikely at 120 rows/user/day worst case).
--
-- Rows are inserted by the edge function using the service-role key, so
-- INSERT policy is intentionally omitted — direct INSERTs from clients
-- would let someone poison their own counter downward (or rather, the
-- rate limit works even if a client lies because the service-role count
-- is the authoritative one).

CREATE TABLE ai_usage (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  call_kind  TEXT NOT NULL
               CHECK (call_kind IN ('settlement_hint','smart_category','describe_receipt')),
  called_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  tokens_used INT,  -- optional; edge fn may fill from Gemini response
  succeeded  BOOLEAN DEFAULT TRUE NOT NULL
);

CREATE INDEX ai_usage_profile_time_idx
  ON ai_usage (profile_id, called_at DESC);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE ai_usage ENABLE ROW LEVEL SECURITY;

-- Own rows only; lets the UI show "4 of 5 AI calls left this hour".
CREATE POLICY "ai_usage_select_own" ON ai_usage FOR SELECT
  USING (profile_id = auth.uid());

-- No INSERT/UPDATE/DELETE policies — service role bypasses RLS, clients
-- can never write their own usage row.
-- Gala — Phase 7a: re-enable Row Level Security on every table
-- Depends on: 003_policies.sql + 007_fix_trigger.sql (defines the policies),
--             every subsequent table migration (008–025) that added its own
--             ENABLE ROW LEVEL SECURITY statements.
--
-- Why this file exists
-- ────────────────────
-- Development left RLS DISABLED everywhere via 006_disable_rls_dev.sql so the
-- schema could be reloaded quickly without juggling auth state. Production
-- MUST re-enable RLS before anyone outside the dev team can sign in — every
-- CLAUDE.md hard rule 4 ("private to the group") depends on the policies in
-- 003 being enforced.
--
-- This migration is idempotent: `ALTER TABLE … ENABLE ROW LEVEL SECURITY` is
-- a no-op when RLS is already on. Safe to re-run after any dev reset.
--
-- 000_run_all.sql includes this file AT THE END so a fresh prod install lands
-- with RLS on. The dev-reset file (006_disable_rls_dev.sql) is NOT in
-- 000_run_all.sql — run it manually after a clean install if you want the
-- anon-only dev workflow.

-- ─── Core tables (001_functions, 002_tables) ─────────────────────────────────

ALTER TABLE profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE barkadas          ENABLE ROW LEVEL SECURITY;
ALTER TABLE barkada_members   ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips             ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_members      ENABLE ROW LEVEL SECURITY;
ALTER TABLE places            ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses          ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_shares    ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements       ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log         ENABLE ROW LEVEL SECURITY;
ALTER TABLE join_requests     ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_lines      ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_wallets    ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_envelopes  ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_moves      ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_share_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_handles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_reserves   ENABLE ROW LEVEL SECURITY;

-- ─── Phase 3 (008_decide_plan) ───────────────────────────────────────────────

ALTER TABLE polls                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options          ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_votes            ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_days        ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_slots       ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_tasks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambagan               ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambagan_contributions ENABLE ROW LEVEL SECURITY;

-- ─── Phase 4 (010 location, 011 chat, 013 checkins, 014 alerts) ──────────────

ALTER TABLE location_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_reactions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_reads        ENABLE ROW LEVEL SECURITY;
ALTER TABLE slot_checkins     ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_alerts       ENABLE ROW LEVEL SECURITY;

-- ─── Phase 5 (018 push subs, 020 docs, 021 rooms+rides) ─────────────────────

ALTER TABLE push_subscriptions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_docs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_rooms            ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_room_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_rides            ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_ride_assignments ENABLE ROW LEVEL SECURITY;

-- ─── Phase 6 (024 templates, 025 ai usage) ──────────────────────────────────

ALTER TABLE trip_templates      ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_template_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage            ENABLE ROW LEVEL SECURITY;

-- ─── Trigger-only tables (no direct RLS insert; audit_log et al) ─────────────
--
-- audit_log is already included above. It intentionally has a SELECT policy
-- but no INSERT policy — rows are written only by SECURITY DEFINER triggers
-- (log_expense_change). With RLS enabled, direct INSERTs from the client are
-- rejected, which is the desired behavior (clients cannot forge audit rows).
--
-- Same rule applies to ai_usage: SELECT-own only; writes come from the
-- ai_proxy edge function using the service-role key, which bypasses RLS.
-- Gala — Phase 7e: clone a past trip into a fresh one
-- Depends on: 002_tables.sql, 008_decide_plan.sql (itinerary tables),
--             024_trip_templates.sql (reference pattern for atomic RPC).
--
-- "Clone this trip" copies the SKELETON of a past trip: trip row, places,
-- itinerary days + slots. It does NOT copy money (expenses, settlements,
-- ambagan), communication (chat), live state (location, slot_checkins,
-- trip_alerts, trip_docs), or other members. The caller is the owner of
-- the new trip and re-invites the rest via the fresh join_token.
--
-- Why skip members: cloning should feel like "same itinerary, new year" —
-- the barkada may be different, dates different, join link different. If
-- the caller re-invites everyone, they get fresh invite flow (polls,
-- consents, RSVPs) which is the right default for an unrelated trip.
--
-- Why skip expenses/settlements: finances belong to the old trip. A clone
-- with pre-attached balances would corrupt the old trip's audit log and
-- mislead new members.
--
-- Error contract (RAISE EXCEPTION with these strings — the composable maps
-- them to typed reasons):
--   not_signed_in
--   invalid_name            — trimmed name is empty
--   starts_on_in_past       — before CURRENT_DATE - 1 day
--   source_trip_not_found   — source trip id doesn't exist or is deleted
--   not_a_member            — caller isn't an active member of the source

CREATE OR REPLACE FUNCTION clone_trip(
  p_source_trip_id UUID,
  p_new_name       TEXT,
  p_new_starts_on  DATE
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid        UUID := auth.uid();
  v_source     RECORD;
  v_new_trip   UUID;
  v_place      RECORD;
  v_place_map  JSONB := '{}'::JSONB;   -- old_place_id (text) -> new_place_id (text)
  v_day        RECORD;
  v_day_map    JSONB := '{}'::JSONB;   -- old_day_id   (text) -> new_day_id   (text)
  v_new_day    UUID;
  v_day_shift  INT;
  v_slot       RECORD;
  v_new_place  TEXT;
  v_old_day_id TEXT;
BEGIN
  -- ── Validate caller ────────────────────────────────────────────────────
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

  -- ── 1. Create the trip (fresh id, join token auto-generates) ───────────
  INSERT INTO public.trips (
    name, destination, currency, rounding_rule,
    allow_member_edit, status, stage, owner_id
  ) VALUES (
    btrim(p_new_name), v_source.destination, v_source.currency, v_source.rounding_rule,
    v_source.allow_member_edit, 'planning', 'decide', v_uid
  )
  RETURNING id INTO v_new_trip;

  -- ── 2. Caller becomes owner. Other members are NOT copied — they get
  --      re-invited via the new join_token (regenerated by the INSERT).
  INSERT INTO public.trip_members (trip_id, profile_id, role, is_active)
  VALUES (v_new_trip, v_uid, 'owner', TRUE);

  -- ── 3. Places. Preserve ids only through v_place_map so slot.place_id
  --      can be remapped. opening-hours fields are preserved as-is because
  --      they're properties of the place itself, not of the trip.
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
    RETURNING id INTO v_new_day;  -- re-using the variable as a scratch UUID
    v_place_map := jsonb_set(v_place_map, ARRAY[v_place.id::TEXT], to_jsonb(v_new_day::TEXT));
  END LOOP;

  -- ── 4. Itinerary days. Shift by (new_starts_on - old_min_date) so the
  --      relative spacing between days is preserved. If the source trip has
  --      no days, skip entirely.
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

    -- ── 5. Itinerary slots. Remap day_id + place_id; preserve times + notes.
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

GRANT EXECUTE ON FUNCTION clone_trip(UUID, TEXT, DATE) TO authenticated;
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
