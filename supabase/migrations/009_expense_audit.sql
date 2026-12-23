-- Gala — expense audit trigger
-- Depends on: 002_tables.sql (audit_log), 003_policies.sql (audit_select policy)
-- Soft deletes (is_deleted = true) are UPDATE rows, not SQL DELETEs, so only
-- INSERT and UPDATE triggers are needed.

CREATE OR REPLACE FUNCTION log_expense_change()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_action TEXT;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
  ELSIF TG_OP = 'UPDATE' AND NEW.is_deleted AND NOT COALESCE(OLD.is_deleted, FALSE) THEN
    v_action := 'delete';
  ELSIF TG_OP = 'UPDATE' AND NOT NEW.is_deleted AND COALESCE(OLD.is_deleted, FALSE) THEN
    v_action := 'restore';
  ELSE
    v_action := 'update';
  END IF;

  INSERT INTO public.audit_log (trip_id, entity_type, entity_id, action, changed_by, old_value, new_value)
  VALUES (
    NEW.trip_id,
    'expense',
    NEW.id,
    v_action,
    auth.uid(),
    CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE row_to_json(OLD)::JSONB END,
    row_to_json(NEW)::JSONB
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER expense_audit
  AFTER INSERT OR UPDATE ON expenses
  FOR EACH ROW EXECUTE FUNCTION log_expense_change();
