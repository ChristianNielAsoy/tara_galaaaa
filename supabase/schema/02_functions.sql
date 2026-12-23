-- Gala — 02 RLS helper functions
-- ---------------------------------------------------------------------------
-- SECURITY DEFINER functions used by RLS policies in 04_policies.sql. They
-- bypass RLS on the tables they query (that's the whole point — a policy
-- that reads from its own table triggers infinite recursion), so keep the
-- bodies PURE: no business logic, no side effects, just existence/role
-- checks against profiles / trip_members / barkada_members / pocket_wallets.
--
-- Hard rules preserved:
--   * SET search_path = ''  so a hostile search_path can't swap a table out
--     from under us (every reference is schema-qualified as public.…).
--   * CREATE OR REPLACE so this file is safe to re-run.
--
-- Fix applied here:
--   is_barkada_member(uuid) is new. It replaces the inline
--   `EXISTS (SELECT 1 FROM barkada_members …)` subquery that the
--   barkada_members policy in 016_barkada_kick.sql used — that recursed
--   forever because the policy was on the same table the subquery read.
-- ---------------------------------------------------------------------------

-- ─── Trip membership ─────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.is_trip_member(p_trip_id UUID)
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

CREATE OR REPLACE FUNCTION public.trip_member_role(p_trip_id UUID)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN (
    SELECT role FROM public.trip_members
    WHERE trip_id = p_trip_id AND profile_id = auth.uid() AND is_active = TRUE
    LIMIT 1
  );
END;
$$;

-- ─── Barkada membership (fixes recursive RLS) ────────────────────────────────

CREATE OR REPLACE FUNCTION public.is_barkada_member(p_barkada_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.barkada_members
    WHERE barkada_id = p_barkada_id AND profile_id = auth.uid()
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.is_barkada_owner(p_barkada_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.barkadas
    WHERE id = p_barkada_id AND created_by = auth.uid()
  );
END;
$$;

-- ─── Pocket wallet ownership ─────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.owns_wallet(p_wallet_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.pocket_wallets WHERE id = p_wallet_id AND user_id = auth.uid()
  );
END;
$$;
