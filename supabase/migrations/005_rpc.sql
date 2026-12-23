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
