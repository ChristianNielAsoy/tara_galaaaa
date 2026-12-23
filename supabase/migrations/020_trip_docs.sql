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
