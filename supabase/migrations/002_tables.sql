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
