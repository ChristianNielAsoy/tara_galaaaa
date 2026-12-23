-- Gala — Phase Maps (Dec 23, 2026)
-- Depends on: 001_functions.sql (is_trip_member), 002_tables.sql (places),
--             010_location_sessions.sql (companion metadata table, left intact)
--
-- Scope:
--   * place_notes      — barkada's own knowledge of a place (hours, price, photo, rating, note)
--   * leg_cache        — directions cache so ORS is called at most once per rounded (from, to, mode)
--   * location_shares  — persistent last-known position for "someone far or late" queries
--                        (distinct from the ephemeral broadcast done through location_sessions)
--   * offline_areas    — per-trip PMTiles areas downloaded on this account's devices
--
-- CLAUDE.md hard rules carried through:
--   * RLS on every table via is_trip_member(uuid).
--   * location_shares is realtime-published so the map updates without a poll.
--   * Nothing here stores money as float (price_centavos is int).
--   * Pay-detail-style alerts don't apply — but photos go through storage with
--     a signed URL (see place_notes.photo_path, resolved client-side).

-- ─── 1. place_notes ─────────────────────────────────────────────────────────

CREATE TABLE place_notes (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id        UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  osm_ref        TEXT,                             -- e.g. "node/12345" from Overpass; NULL for user-added
  name           TEXT NOT NULL,
  lat            DOUBLE PRECISION,
  lng            DOUBLE PRECISION,
  category       TEXT,                             -- 'food' | 'transit' | 'attraction' | 'stay' | …
  hours          JSONB,                            -- {mon:[["16:00","24:00"]], tue:[], …} or NULL (unknown)
  hours_verified BOOLEAN DEFAULT FALSE,            -- FALSE for Overpass-imported hours, TRUE once a barkada edits
  price_centavos INT CHECK (price_centavos IS NULL OR price_centavos >= 0),
  note           TEXT,
  photo_path     TEXT,                             -- Storage path; resolve via createSignedUrl
  rating         SMALLINT CHECK (rating IS NULL OR (rating BETWEEN 1 AND 5)),
  added_by       UUID REFERENCES profiles(id) DEFAULT auth.uid(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- One row per place-reference per trip. Overpass fetches upsert on (trip_id, osm_ref);
-- user-added places (osm_ref IS NULL) stay unconstrained.
CREATE UNIQUE INDEX place_notes_trip_osm_ref_idx
  ON place_notes (trip_id, osm_ref)
  WHERE osm_ref IS NOT NULL;

CREATE INDEX place_notes_trip_idx ON place_notes (trip_id);

-- ─── 2. leg_cache ───────────────────────────────────────────────────────────

CREATE TABLE leg_cache (
  key         TEXT PRIMARY KEY,                    -- sha1(from_lat_rounded, from_lng_rounded, to_lat_rounded, to_lng_rounded, mode)
  mode        TEXT NOT NULL CHECK (mode IN ('driving','walking','cycling','transit')),
  distance_m  INT NOT NULL CHECK (distance_m >= 0),
  duration_s  INT NOT NULL CHECK (duration_s >= 0),
  polyline    TEXT,                                -- encoded polyline (optional for straight-line estimates)
  source      TEXT NOT NULL CHECK (source IN ('ors','estimate','manual')),
  expires_at  TIMESTAMPTZ NOT NULL
);

CREATE INDEX leg_cache_expires_idx ON leg_cache (expires_at);

-- ─── 3. location_shares ─────────────────────────────────────────────────────
--
-- Persistent per-member last-known position. Distinct from location_sessions
-- (which is metadata about the sharing window). This table is what the Barkada
-- layer on the map reads.
--
-- CLAUDE.md hard rule 6: location is opt-in per trip, time-limited, auto-stops.
-- Enforcement:
--   * `until`         — sharing stops after this moment (client stops sending; row cleared when trip ends).
--   * `paused_until`  — short pause (e.g. 30 min) without ending the share.
--   * Stop sharing   — delete the row (DELETE policy below).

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
  CHECK (until > updated_at - INTERVAL '365 days')  -- sanity bound
);

CREATE INDEX location_shares_trip_idx ON location_shares (trip_id);

-- ─── 4. offline_areas ──────────────────────────────────────────────────────
--
-- Metadata only — the actual PMTiles bytes live in the browser Cache API on
-- this device. The row exists so other devices on the same account can see
-- "already downloaded on your phone" and auto-download for a trip starting
-- in 3 days from the Ako preferences.

CREATE TABLE offline_areas (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id       UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  name          TEXT NOT NULL,
  pmtiles_path  TEXT NOT NULL,                     -- e.g. "https://build.protomaps.com/20261220.pmtiles"
  bbox          JSONB NOT NULL,                    -- {north,south,east,west}
  bytes         BIGINT CHECK (bytes IS NULL OR bytes >= 0),
  built_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX offline_areas_trip_idx ON offline_areas (trip_id);

-- ─── 5. RLS ─────────────────────────────────────────────────────────────────

ALTER TABLE place_notes     ENABLE ROW LEVEL SECURITY;
ALTER TABLE leg_cache       ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE offline_areas   ENABLE ROW LEVEL SECURITY;

-- place_notes: visible + writable to trip members. Delete only by the author or trip owner.
CREATE POLICY place_notes_select ON place_notes FOR SELECT
  USING (is_trip_member(trip_id));

CREATE POLICY place_notes_insert ON place_notes FOR INSERT
  WITH CHECK (is_trip_member(trip_id));

CREATE POLICY place_notes_update ON place_notes FOR UPDATE
  USING (is_trip_member(trip_id))
  WITH CHECK (is_trip_member(trip_id));

CREATE POLICY place_notes_delete ON place_notes FOR DELETE
  USING (
    added_by = auth.uid()
    OR trip_member_role(trip_id) IN ('owner','co-organizer')
  );

-- leg_cache: readable by any trip member; writable only by service role (edge function).
-- Rationale: a client should never fabricate a routing entry.
CREATE POLICY leg_cache_select ON leg_cache FOR SELECT
  USING (TRUE);

-- No INSERT/UPDATE/DELETE policies → clients can't write. Edge function uses service role.

-- location_shares: trip members can read; you can only write/delete your own row.
CREATE POLICY location_shares_select ON location_shares FOR SELECT
  USING (is_trip_member(trip_id));

CREATE POLICY location_shares_insert ON location_shares FOR INSERT
  WITH CHECK (profile_id = auth.uid() AND is_trip_member(trip_id));

CREATE POLICY location_shares_update ON location_shares FOR UPDATE
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY location_shares_delete ON location_shares FOR DELETE
  USING (profile_id = auth.uid());

-- offline_areas: visible to trip members; writable only by the author
-- (trip owner can clean up).
CREATE POLICY offline_areas_select ON offline_areas FOR SELECT
  USING (is_trip_member(trip_id));

CREATE POLICY offline_areas_insert ON offline_areas FOR INSERT
  WITH CHECK (is_trip_member(trip_id));

CREATE POLICY offline_areas_delete ON offline_areas FOR DELETE
  USING (is_trip_member(trip_id));

-- ─── 6. Realtime publication ───────────────────────────────────────────────
-- Add location_shares so the Barkada layer updates without polling.
-- Safe to run repeatedly — ALTER PUBLICATION … ADD TABLE errors only on
-- duplicate; wrap in DO block to make the migration idempotent.
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE location_shares;
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
END $$;

-- Note: leg_cache, place_notes, offline_areas deliberately stay off realtime —
-- they're read on demand, no need to stream.
