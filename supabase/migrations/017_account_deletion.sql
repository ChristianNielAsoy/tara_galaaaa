-- Gala — Pre-ship: account deletion with open-balance guard
-- Depends on: 002_tables.sql (profiles, settlements).
--
-- CLAUDE.md hard rule 6: "Account deletion is available in the app and by a
-- web link (store requirement). ... Deleted people stay as 'Former member' in
-- other people's trips so balances stay correct. Deletion is blocked while a
-- balance is open."
--
-- This RPC performs the balance check server-side (so a malicious client
-- can't skip it) and does a SOFT delete — the profiles row stays so FKs on
-- expenses/settlements/trip_members still point at a real row. UI just
-- displays "Former member" when `is_deleted` is true.
--
-- A later migration can add a scheduled job to hard-delete after N days,
-- once a user confirms re-login is impossible.

CREATE OR REPLACE FUNCTION request_account_deletion()
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid           UUID := auth.uid();
  v_open_count    INT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_signed_in');
  END IF;

  -- Open-balance check: any pending or paid-but-not-verified settlement that
  -- involves the user, in either direction, with an actual amount.
  SELECT COUNT(*)
    INTO v_open_count
    FROM public.settlements
   WHERE (from_id = v_uid OR to_id = v_uid)
     AND status IN ('pending','paid')
     AND amount_centavos > 0;

  IF v_open_count > 0 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'balance_open',
      'open_settlement_count', v_open_count
    );
  END IF;

  UPDATE public.profiles
     SET is_deleted = TRUE,
         deleted_at = NOW(),
         updated_at = NOW()
   WHERE id = v_uid;

  -- Mark memberships inactive so trip queries hide this person from member
  -- pickers etc., while audit trails still resolve the FK.
  UPDATE public.trip_members
     SET is_active = FALSE,
         left_at   = NOW()
   WHERE profile_id = v_uid AND is_active = TRUE;

  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION request_account_deletion() TO authenticated;
