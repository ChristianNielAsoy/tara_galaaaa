-- Gala — 03 Tables & indexes
-- ---------------------------------------------------------------------------
-- Every table in the public schema, with column additions from later
-- migrations merged inline (so there is one authoritative definition per
-- table). Order follows FK dependencies: profiles → trips → everything else.
--
-- Hard rules preserved:
--   * Money is BIGINT centavos, never NUMERIC/FLOAT (CLAUDE.md #2).
--   * Audit_log + soft-delete columns (is_deleted + deleted_at) kept wherever
--     the originals had them (CLAUDE.md #3).
--   * Location data is per-trip and time-bounded (CLAUDE.md #6):
--     location_sessions keeps only start/stop windows, location_shares holds
--     the last-known point for realtime map pins — neither is a history log.
--   * This file does NOT enable RLS. That lives in 04_policies.sql so adding
--     a new table is a single edit per concern.
--
-- Inline merges (so no trailing ALTERs are needed):
--   * trips          — pending_owner_id, allow_member_edit (008)
--                    — status CHECK includes 'settled' (012)
--   * expenses       — voucher_centavos, voucher_target_id, discount_metadata (015)
--   * settlements    — kind, note (023)
--   * trip_members   — notifications_muted (019)
--   * chat_messages  — kind, media_path, duration_s, pinned (029); body nullable + CHECK (029)
--   * chat_reactions — emoji whitelist (029)
-- ---------------------------------------------------------------------------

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
-- status includes 'settled' from 012; pending_owner_id + allow_member_edit from 008.

CREATE TABLE trips (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barkada_id            UUID REFERENCES barkadas(id),
  name                  TEXT NOT NULL,
  destination           TEXT,
  currency              CHAR(3) DEFAULT 'PHP',
  status                TEXT DEFAULT 'planning'
                          CHECK (status IN ('planning','active','completed','settled','archived','deleted')),
  stage                 TEXT DEFAULT 'decide'
                          CHECK (stage IN ('decide','plan','collect','go','settle','recap')),
  join_token            TEXT UNIQUE DEFAULT gen_random_uuid()::TEXT,
  join_token_expires_at TIMESTAMPTZ,
  rounding_rule         TEXT DEFAULT 'peso'
                          CHECK (rounding_rule IN ('none','peso','5peso')),
  rounding_absorber_id  UUID REFERENCES profiles(id),
  owner_id              UUID REFERENCES profiles(id) NOT NULL,
  pending_owner_id      UUID REFERENCES profiles(id),
  allow_member_edit     BOOLEAN DEFAULT TRUE,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TRIP MEMBERS ────────────────────────────────────────────────────────────
-- notifications_muted from 019.

CREATE TABLE trip_members (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id             UUID REFERENCES trips(id) ON DELETE CASCADE,
  profile_id          UUID REFERENCES profiles(id),
  role                TEXT DEFAULT 'member'
                        CHECK (role IN ('owner','co-organizer','member','guest')),
  rsvp                TEXT DEFAULT 'interested'
                        CHECK (rsvp IN ('interested','going','confirmed')),
  joined_at           TIMESTAMPTZ DEFAULT NOW(),
  left_at             TIMESTAMPTZ,
  is_active           BOOLEAN DEFAULT TRUE,
  notifications_muted BOOLEAN DEFAULT FALSE NOT NULL,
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
-- voucher_* and discount_metadata merged from 015.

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
  voucher_centavos  BIGINT DEFAULT 0 NOT NULL CHECK (voucher_centavos >= 0),
  voucher_target_id UUID REFERENCES profiles(id),
  discount_metadata JSONB DEFAULT '{}'::JSONB NOT NULL,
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
-- kind + note merged from 023; abono rows survive loadSettlements(forceRecompute).

CREATE TABLE settlements (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id           UUID REFERENCES trips(id) ON DELETE CASCADE,
  from_id           UUID REFERENCES profiles(id) NOT NULL,
  to_id             UUID REFERENCES profiles(id) NOT NULL,
  amount_centavos   BIGINT NOT NULL CHECK (amount_centavos > 0),
  status            TEXT DEFAULT 'pending'
                      CHECK (status IN ('pending','paid','verified','cancelled')),
  kind              TEXT NOT NULL DEFAULT 'expense'
                      CHECK (kind IN ('expense','abono')),
  note              TEXT,
  paid_at           TIMESTAMPTZ,
  verified_at       TIMESTAMPTZ,
  proof_url         TEXT,
  partial_of        UUID REFERENCES settlements(id),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX settlements_kind_idx ON settlements (trip_id, kind);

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

-- ─── LOCATION SESSIONS (window metadata only; positions broadcast via realtime) ──

CREATE TABLE location_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  started_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  stopped_at  TIMESTAMPTZ,
  CHECK (expires_at > started_at)
);

CREATE UNIQUE INDEX location_sessions_one_active_per_pair
  ON location_sessions (trip_id, profile_id)
  WHERE stopped_at IS NULL;

CREATE INDEX location_sessions_trip_active_idx
  ON location_sessions (trip_id, expires_at)
  WHERE stopped_at IS NULL;

-- ─── CHAT ────────────────────────────────────────────────────────────────────
-- Social addendum (029) merged inline: kind/media_path/duration_s/pinned on
-- chat_messages, emoji whitelist on chat_reactions, body nullable when kind != 'text'.

CREATE TABLE chat_messages (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id        UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  profile_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,
  body           TEXT,
  kind           TEXT NOT NULL DEFAULT 'text'
                   CHECK (kind IN ('text','voice','photo','card','status')),
  media_path     TEXT,
  duration_s     INT CHECK (duration_s IS NULL OR (duration_s BETWEEN 1 AND 60)),
  pinned         BOOLEAN NOT NULL DEFAULT FALSE,
  reply_to_id    UUID REFERENCES chat_messages(id) ON DELETE SET NULL,
  attachment_url TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  edited_at      TIMESTAMPTZ,
  deleted_at     TIMESTAMPTZ,
  CONSTRAINT chat_messages_body_check CHECK (
    (kind = 'text' AND body IS NOT NULL AND char_length(body) BETWEEN 1 AND 4000)
    OR (kind IN ('voice','photo','card','status'))
  )
);

CREATE INDEX chat_messages_trip_time_idx
  ON chat_messages (trip_id, created_at DESC);

CREATE TABLE chat_reactions (
  message_id  UUID REFERENCES chat_messages(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  emoji       TEXT NOT NULL CHECK (emoji IN ('👍','❤️','😂','😮','🙏')),
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (message_id, profile_id, emoji)
);

CREATE INDEX chat_reactions_message_idx ON chat_reactions (message_id);

CREATE TABLE chat_reads (
  trip_id       UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  profile_id    UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  last_read_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (trip_id, profile_id)
);

-- ─── SLOT CHECK-INS ──────────────────────────────────────────────────────────

CREATE TABLE slot_checkins (
  slot_id          UUID REFERENCES itinerary_slots(id) ON DELETE CASCADE NOT NULL,
  profile_id       UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  checked_in_at    TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  checked_out_at   TIMESTAMPTZ,
  PRIMARY KEY (slot_id, profile_id),
  CHECK (checked_out_at IS NULL OR checked_out_at >= checked_in_at)
);

CREATE INDEX slot_checkins_profile_idx ON slot_checkins (profile_id);

-- ─── TRIP ALERTS ─────────────────────────────────────────────────────────────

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

-- ─── PUSH SUBSCRIPTIONS (VAPID) ──────────────────────────────────────────────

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

-- ─── TRIP DOCS (metadata; blobs live in the `trip-docs` Storage bucket) ──────

CREATE TABLE trip_docs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id      UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  uploaded_by  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  kind         TEXT NOT NULL
                 CHECK (kind IN ('passport','booking','waiver','insurance','other')),
  title        TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  file_path    TEXT NOT NULL,
  mime_type    TEXT NOT NULL,
  size_bytes   BIGINT NOT NULL CHECK (size_bytes >= 0 AND size_bytes <= 10485760),
  note         TEXT CHECK (note IS NULL OR char_length(note) <= 500),
  is_deleted   BOOLEAN DEFAULT FALSE NOT NULL,
  deleted_at   TIMESTAMPTZ,
  uploaded_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX trip_docs_trip_idx ON trip_docs (trip_id, uploaded_at DESC)
  WHERE is_deleted = FALSE;

-- ─── ROOMS & RIDES ───────────────────────────────────────────────────────────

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

-- ─── TRIP TEMPLATES ──────────────────────────────────────────────────────────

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

-- ─── AI USAGE (rate-limit ledger; writes go through service role only) ───────

CREATE TABLE ai_usage (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  call_kind  TEXT NOT NULL
               CHECK (call_kind IN ('settlement_hint','smart_category','describe_receipt')),
  called_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  tokens_used INT,
  succeeded  BOOLEAN DEFAULT TRUE NOT NULL
);

CREATE INDEX ai_usage_profile_time_idx
  ON ai_usage (profile_id, called_at DESC);

-- ─── SOCIAL ADDENDUM (029) ───────────────────────────────────────────────────

CREATE TABLE message_mentions (
  message_id        UUID REFERENCES chat_messages(id) ON DELETE CASCADE NOT NULL,
  mentioned_profile UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  PRIMARY KEY (message_id, mentioned_profile)
);

CREATE INDEX message_mentions_profile_idx
  ON message_mentions (mentioned_profile);

CREATE TABLE activity_reactions (
  audit_id    UUID REFERENCES audit_log(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  emoji       TEXT NOT NULL CHECK (emoji IN ('👍','❤️','😂','😮','🙏')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (audit_id, profile_id, emoji)
);

CREATE INDEX activity_reactions_audit_idx
  ON activity_reactions (audit_id);

CREATE TABLE activity_comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id    UUID REFERENCES audit_log(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  body        TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX activity_comments_audit_idx
  ON activity_comments (audit_id, created_at);

-- Per-trip chat notification prefs. Quiet hours are local wall-clock;
-- notifyRules.ts applies the user's TZ before comparing.
CREATE TABLE chat_prefs (
  trip_id       UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  profile_id    UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  level         TEXT NOT NULL DEFAULT 'mentions'
    CHECK (level IN ('all','mentions','muted')),
  replies       BOOLEAN NOT NULL DEFAULT TRUE,
  reactions     BOOLEAN NOT NULL DEFAULT FALSE,
  album         BOOLEAN NOT NULL DEFAULT FALSE,
  quiet_on      BOOLEAN NOT NULL DEFAULT TRUE,
  quiet_from    TIME NOT NULL DEFAULT '22:00',
  quiet_to      TIME NOT NULL DEFAULT '07:00',
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (trip_id, profile_id)
);

-- ─── MAPS (030) ──────────────────────────────────────────────────────────────
-- place_notes = barkada's own knowledge of a place (distinct from the
-- trip-scoped `places` table that drives the itinerary).
-- leg_cache  = ORS/estimate routing cache.
-- location_shares = persistent last-known position (realtime-published);
--                   distinct from location_sessions (sharing-window metadata).
-- offline_areas = PMTiles metadata; bytes live in browser Cache API.

CREATE TABLE place_notes (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id        UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  osm_ref        TEXT,
  name           TEXT NOT NULL,
  lat            DOUBLE PRECISION,
  lng            DOUBLE PRECISION,
  category       TEXT,
  hours          JSONB,
  hours_verified BOOLEAN DEFAULT FALSE,
  price_centavos BIGINT CHECK (price_centavos IS NULL OR price_centavos >= 0),
  note           TEXT,
  photo_path     TEXT,
  rating         SMALLINT CHECK (rating IS NULL OR (rating BETWEEN 1 AND 5)),
  added_by       UUID REFERENCES profiles(id) DEFAULT auth.uid(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX place_notes_trip_osm_ref_idx
  ON place_notes (trip_id, osm_ref)
  WHERE osm_ref IS NOT NULL;

CREATE INDEX place_notes_trip_idx ON place_notes (trip_id);

CREATE TABLE leg_cache (
  key         TEXT PRIMARY KEY,
  mode        TEXT NOT NULL CHECK (mode IN ('driving','walking','cycling','transit')),
  distance_m  INT NOT NULL CHECK (distance_m >= 0),
  duration_s  INT NOT NULL CHECK (duration_s >= 0),
  polyline    TEXT,
  source      TEXT NOT NULL CHECK (source IN ('ors','estimate','manual')),
  expires_at  TIMESTAMPTZ NOT NULL
);

CREATE INDEX leg_cache_expires_idx ON leg_cache (expires_at);

CREATE TABLE location_shares (
  trip_id       UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  profile_id    UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  until         TIMESTAMPTZ NOT NULL,
  audience      TEXT NOT NULL DEFAULT 'all' CHECK (audience IN ('all','buddy')),
  paused_until  TIMESTAMPTZ,
  lat           DOUBLE PRECISION,
  lng           DOUBLE PRECISION,
  battery       SMALLINT CHECK (battery IS NULL OR (battery BETWEEN 0 AND 100)),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (trip_id, profile_id),
  CHECK (until > updated_at - INTERVAL '365 days')
);

CREATE INDEX location_shares_trip_idx ON location_shares (trip_id);

CREATE TABLE offline_areas (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id       UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  name          TEXT NOT NULL,
  pmtiles_path  TEXT NOT NULL,
  bbox          JSONB NOT NULL,
  bytes         BIGINT CHECK (bytes IS NULL OR bytes >= 0),
  built_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX offline_areas_trip_idx ON offline_areas (trip_id);
