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
