-- Gala — Social addendum (Dec 23, 2026)
-- Depends on: 001_functions.sql (is_trip_member, trip_member_role),
--             002_tables.sql (audit_log), 011_chat.sql (chat_messages, chat_reactions, chat_reads),
--             018_push_subscriptions.sql (push_subscriptions)
--
-- Scope:
--   1. Tighten chat_reactions.emoji to the 5 allowed codepoints (5ae).
--   2. New tables: activity_reactions, activity_comments, message_mentions, chat_prefs.
--   3. ALTER chat_messages: kind, media_path, duration_s, pinned.
--   4. RLS on every new table, reusing is_trip_member() / trip_member_role().
--   5. Add new tables to the supabase_realtime publication so reactions +
--      comments update live.
--
-- Naming decisions (differ from addendum draft):
--   * Reuse chat_reactions (011_chat.sql) instead of message_reactions.
--   * Use existing audit_log instead of a new activity_log.
--   * Reference profiles(id) (not auth.users) to match the rest of the schema
--     and keep RLS helpers happy.
--   * Keep chat_reads.last_read_at name already shipped.

-- ─── 1. chat_reactions emoji whitelist ───────────────────────────────────────
-- Previous CHECK only limited length. Narrow it to the 5 reactions in 5ae.
-- Done as DROP + ADD because the old constraint name is auto-generated.
DO $$
DECLARE
  v_name TEXT;
BEGIN
  FOR v_name IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'public.chat_reactions'::regclass
      AND contype = 'c'
  LOOP
    EXECUTE format('ALTER TABLE public.chat_reactions DROP CONSTRAINT %I', v_name);
  END LOOP;
END $$;

ALTER TABLE chat_reactions
  ADD CONSTRAINT chat_reactions_emoji_check
  CHECK (emoji IN ('👍','❤️','😂','😮','🙏'));

-- ─── 2. ALTER chat_messages ──────────────────────────────────────────────────
-- kind:        text message vs voice/photo/card/status
-- media_path:  Supabase Storage key when kind != 'text' (bucket: trip-media)
-- duration_s:  voice note length, 1..60
-- pinned:      5ae "Pin" action
ALTER TABLE chat_messages
  ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'text'
    CHECK (kind IN ('text','voice','photo','card','status')),
  ADD COLUMN IF NOT EXISTS media_path TEXT,
  ADD COLUMN IF NOT EXISTS duration_s INT
    CHECK (duration_s IS NULL OR (duration_s BETWEEN 1 AND 60)),
  ADD COLUMN IF NOT EXISTS pinned BOOLEAN NOT NULL DEFAULT FALSE;

-- Body is optional when kind != 'text'. The original NOT NULL + length>0 check
-- blocks voice/photo rows; relax both.
ALTER TABLE chat_messages ALTER COLUMN body DROP NOT NULL;

DO $$
DECLARE
  v_name TEXT;
BEGIN
  FOR v_name IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'public.chat_messages'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%char_length(body)%'
  LOOP
    EXECUTE format('ALTER TABLE public.chat_messages DROP CONSTRAINT %I', v_name);
  END LOOP;
END $$;

ALTER TABLE chat_messages
  ADD CONSTRAINT chat_messages_body_check
  CHECK (
    (kind = 'text' AND body IS NOT NULL AND char_length(body) BETWEEN 1 AND 4000)
    OR (kind IN ('voice','photo','card','status'))
  );

-- ─── 3. message_mentions ─────────────────────────────────────────────────────
-- One row per @-mentioned user per message. @everyone / @organizers expand to
-- the actual member list at insert time (parseMentions in src/engine/).
CREATE TABLE message_mentions (
  message_id       UUID REFERENCES chat_messages(id) ON DELETE CASCADE NOT NULL,
  mentioned_profile UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  PRIMARY KEY (message_id, mentioned_profile)
);

CREATE INDEX message_mentions_profile_idx
  ON message_mentions (mentioned_profile);

ALTER TABLE message_mentions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "message_mentions_select" ON message_mentions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.chat_messages m
    WHERE m.id = message_id AND public.is_trip_member(m.trip_id)
  ));

CREATE POLICY "message_mentions_insert" ON message_mentions FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.chat_messages m
    WHERE m.id = message_id
      AND m.profile_id = auth.uid()
      AND public.is_trip_member(m.trip_id)
  ));

-- ─── 4. activity_reactions (reuses audit_log as feed source) ─────────────────
CREATE TABLE activity_reactions (
  audit_id    UUID REFERENCES audit_log(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  emoji       TEXT NOT NULL CHECK (emoji IN ('👍','❤️','😂','😮','🙏')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (audit_id, profile_id, emoji)
);

CREATE INDEX activity_reactions_audit_idx
  ON activity_reactions (audit_id);

ALTER TABLE activity_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "activity_reactions_select" ON activity_reactions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.audit_log a
    WHERE a.id = audit_id AND public.is_trip_member(a.trip_id)
  ));

CREATE POLICY "activity_reactions_insert" ON activity_reactions FOR INSERT
  WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.audit_log a
      WHERE a.id = audit_id AND public.is_trip_member(a.trip_id))
  );

CREATE POLICY "activity_reactions_delete" ON activity_reactions FOR DELETE
  USING (profile_id = auth.uid());

-- ─── 5. activity_comments ───────────────────────────────────────────────────
CREATE TABLE activity_comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id    UUID REFERENCES audit_log(id) ON DELETE CASCADE NOT NULL,
  profile_id  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  body        TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX activity_comments_audit_idx
  ON activity_comments (audit_id, created_at);

ALTER TABLE activity_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "activity_comments_select" ON activity_comments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.audit_log a
    WHERE a.id = audit_id AND public.is_trip_member(a.trip_id)
  ));

CREATE POLICY "activity_comments_insert" ON activity_comments FOR INSERT
  WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.audit_log a
      WHERE a.id = audit_id AND public.is_trip_member(a.trip_id))
  );

-- Author can delete own comments; organizer can delete any.
CREATE POLICY "activity_comments_delete" ON activity_comments FOR DELETE
  USING (
    profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.audit_log a
      WHERE a.id = audit_id
        AND public.trip_member_role(a.trip_id) IN ('owner','co_organizer')
    )
  );

-- ─── 6. chat_prefs ──────────────────────────────────────────────────────────
-- Per-trip notification prefs. Default for new trips: 'mentions'.
-- Quiet hours stored as local wall-clock time; the client applies the user's
-- timezone before comparing. shouldNotify() in src/engine/notifyRules.ts
-- bypasses level + quiet hours for mention/SOS/leave-by/running-late/pay-due.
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

ALTER TABLE chat_prefs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "chat_prefs_own" ON chat_prefs
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid() AND public.is_trip_member(trip_id));

-- ─── 7. Realtime publication ────────────────────────────────────────────────
-- Adds the new tables + chat_reactions (which 011 may or may not have added)
-- to the supabase_realtime publication so chip counts tick live. Wrap each in
-- DO blocks because ALTER PUBLICATION … ADD TABLE errors if already present.
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE chat_reactions;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE activity_reactions;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE activity_comments;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE message_mentions;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL;
END $$;
