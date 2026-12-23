-- Gala — patch: idempotent profile trigger + expense_shares DELETE policy
-- Safe to run on an existing schema; uses CREATE OR REPLACE / IF NOT EXISTS patterns.

-- ─── FIX: handle_new_user idempotent ─────────────────────────────────────────
-- Original in 004_triggers.sql would fail with a duplicate-key error if the
-- profiles row already existed (e.g., triggered twice, or during migration replay).
-- ON CONFLICT (id) DO NOTHING makes it safe to call multiple times.

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'User'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- ─── FIX: expense_shares DELETE policy ───────────────────────────────────────
-- 003_policies.sql defined SELECT and INSERT but no DELETE for expense_shares.
-- This blocks re-splitting (delete old shares + insert new ones) in editExpense.

CREATE POLICY "expense_shares_delete" ON expense_shares FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.expenses e
    WHERE e.id = expense_id
      AND (
        e.created_by = auth.uid()
        OR public.trip_member_role(e.trip_id) IN ('owner', 'co-organizer')
      )
  ));
