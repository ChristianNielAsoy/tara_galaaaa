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
