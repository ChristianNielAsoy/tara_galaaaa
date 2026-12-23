-- Gala — 07 Realtime publication + Storage buckets
-- ---------------------------------------------------------------------------
-- Every table added here starts firing realtime change events via Supabase's
-- `supabase_realtime` publication. Wrapping each ADD TABLE in its own DO
-- block with EXCEPTION WHEN duplicate_object keeps this file re-runnable.
--
-- Realtime tables (and what they power):
--   chat_messages        — the group chat scroll
--   chat_reactions       — emoji chip counts tick live
--   chat_reads           — unread badges
--   message_mentions     — "@you" badge
--   activity_reactions   — feed reactions tick live
--   activity_comments    — feed comments
--   location_shares      — the Barkada map layer (Phase Maps)
--   trip_alerts          — the Today one-at-a-time alert
--
-- NOT on realtime (deliberate; read on demand):
--   place_notes, leg_cache, offline_areas, audit_log, ai_usage, push_subscriptions
--
-- Storage buckets (create via Dashboard → Storage; cannot be scripted in a
-- plain SQL file under the postgres role):
--   trip-docs      PRIVATE  10 MB/file  — Phase 5c (20_trip_docs)
--                                        access via createSignedUrl(path, 300)
--   trip-media     PRIVATE  —           — Phase 5ae (chat voice/photo)
--   proof-photos   PRIVATE  —           — Phase 6 settlement proof
-- Suggested Storage policies (apply in Dashboard; they aren't RLS on
-- storage.objects which the dashboard handles for you):
--   SELECT/INSERT/DELETE: bucket_id = '<bucket>' AND auth.role() = 'authenticated'
-- The row-level RLS in 04_policies.sql gates visibility of the *references*
-- to those files (trip_docs, chat_messages.media_path, etc).
-- ---------------------------------------------------------------------------

-- ─── Realtime publication ────────────────────────────────────────────────────

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE chat_reactions;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE chat_reads;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE message_mentions;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE activity_reactions;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE activity_comments;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE location_shares;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE trip_alerts;
EXCEPTION WHEN duplicate_object OR undefined_object THEN NULL; END $$;

-- ─── Storage ─────────────────────────────────────────────────────────────────
-- None of the original migrations create Storage buckets in SQL (they can't;
-- storage.buckets requires the storage-admin role, usually the Dashboard).
-- Create these three buckets manually before the app expects them:
--
--   trip-docs      — Phase 5c vault (10 MB/file, PDF/image)
--   trip-media     — chat voice notes + photos (5 MB/file suggested)
--   proof-photos   — settlement verification photos
--
-- All three are PRIVATE. Clients always generate short-lived signed URLs:
--   supabase.storage.from('trip-docs').createSignedUrl(path, 300)
--
-- If you prefer to script bucket creation on a self-hosted Supabase where
-- the superuser role is available, uncomment and run:
--
--   INSERT INTO storage.buckets (id, name, public) VALUES
--     ('trip-docs',    'trip-docs',    FALSE),
--     ('trip-media',   'trip-media',   FALSE),
--     ('proof-photos', 'proof-photos', FALSE)
--   ON CONFLICT (id) DO NOTHING;
