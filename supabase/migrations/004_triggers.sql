-- Gala — trigger functions and triggers
-- Depends on: 002_tables.sql, 003_policies.sql

-- ─── AUTO-CREATE PROFILE ─────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'User'));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── BUDGET LINE AUDIT ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION log_budget_line_change()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.audit_log (trip_id, entity_type, entity_id, action, changed_by, old_value, new_value)
  VALUES (
    NEW.trip_id,
    'budget_line',
    NEW.id,
    CASE WHEN TG_OP = 'INSERT' THEN 'create' ELSE 'update' END,
    auth.uid(),
    CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD)::JSONB ELSE NULL END,
    row_to_json(NEW)::JSONB
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER budget_line_audit
  AFTER INSERT OR UPDATE ON budget_lines
  FOR EACH ROW EXECUTE FUNCTION log_budget_line_change();
