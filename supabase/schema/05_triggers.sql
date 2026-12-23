-- Gala — 05 Trigger functions and triggers
-- ---------------------------------------------------------------------------
-- Groups:
--   1. Auth → profiles  (handle_new_user)   — fixes the "user signed up but
--                                             no row in public.profiles" bug.
--   2. Audit triggers  (log_expense_change, log_budget_line_change)
--   3. Push triggers (OPT-IN; require pg_net + DB settings — see 01)
--
-- All functions use SECURITY DEFINER SET search_path = '' and are safe to
-- re-run (CREATE OR REPLACE FUNCTION + DROP TRIGGER IF EXISTS).
--
-- handle_new_user uses ON CONFLICT (id) DO NOTHING so a re-fire never
-- duplicate-keys. Without that the trigger would silently fail on retry,
-- which is exactly how the "no profiles row for a signed-up user" bug hid.
-- ---------------------------------------------------------------------------

-- ─── 1. Auth → profiles ──────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'User'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── 2. Audit triggers ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.log_budget_line_change()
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

DROP TRIGGER IF EXISTS budget_line_audit ON public.budget_lines;
CREATE TRIGGER budget_line_audit
  AFTER INSERT OR UPDATE ON public.budget_lines
  FOR EACH ROW EXECUTE FUNCTION public.log_budget_line_change();

-- Expense audit — soft deletes (is_deleted flip) are UPDATEs, not DELETEs.
CREATE OR REPLACE FUNCTION public.log_expense_change()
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

DROP TRIGGER IF EXISTS expense_audit ON public.expenses;
CREATE TRIGGER expense_audit
  AFTER INSERT OR UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION public.log_expense_change();

-- ─── 3. Push triggers (OPT-IN — require pg_net + gala.* DB settings) ─────────
-- The dispatcher silently no-ops when current_setting() is NULL, so leaving
-- these in a fresh DB without pg_net or DB settings is harmless. To actually
-- send push:
--   1) Enable pg_net in Dashboard → Database → Extensions
--   2) ALTER DATABASE postgres SET gala.send_push_url = 'https://<ref>.functions.supabase.co/send_push';
--   3) ALTER DATABASE postgres SET gala.service_role_key = '<service-role-jwt>';
--   4) Deploy the supabase/functions/send_push edge function.

CREATE OR REPLACE FUNCTION public.gala_send_push(
  p_user_id UUID,
  p_trip_id UUID,
  p_title   TEXT,
  p_body    TEXT,
  p_deep_link TEXT
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_url   TEXT := current_setting('gala.send_push_url', TRUE);
  v_key   TEXT := current_setting('gala.service_role_key', TRUE);
  v_body  JSONB;
BEGIN
  IF v_url IS NULL OR v_key IS NULL THEN
    RETURN;  -- silent no-op when config missing (fresh DB)
  END IF;

  v_body := jsonb_build_object(
    'user_id', p_user_id,
    'trip_id', p_trip_id,
    'payload', jsonb_build_object(
      'title',     p_title,
      'body',      p_body,
      'deep_link', p_deep_link
    )
  );

  PERFORM net.http_post(
    url     := v_url,
    headers := jsonb_build_object(
                 'Content-Type',  'application/json',
                 'Authorization', 'Bearer ' || v_key
               ),
    body    := v_body
  );
END;
$$;

-- Trip alert (priority ≥ 50) → notify every active trip member.
CREATE OR REPLACE FUNCTION public.on_trip_alert_insert()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_member RECORD;
BEGIN
  IF NEW.priority < 50 THEN RETURN NEW; END IF;

  FOR v_member IN
    SELECT profile_id FROM public.trip_members
    WHERE trip_id = NEW.trip_id AND is_active = TRUE
  LOOP
    PERFORM public.gala_send_push(
      v_member.profile_id,
      NEW.trip_id,
      'Trip alert',
      NEW.body,
      '/trip/' || NEW.trip_id::TEXT
    );
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trip_alert_push ON public.trip_alerts;
CREATE TRIGGER trip_alert_push
  AFTER INSERT ON public.trip_alerts
  FOR EACH ROW EXECUTE FUNCTION public.on_trip_alert_insert();

-- Settlement verified → notify the payer that the receiver confirmed.
CREATE OR REPLACE FUNCTION public.on_settlement_verified()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.status = 'verified' AND (OLD.status IS DISTINCT FROM 'verified') THEN
    PERFORM public.gala_send_push(
      NEW.from_id,
      NEW.trip_id,
      'Payment confirmed',
      'Your transfer was marked verified.',
      '/trip/' || NEW.trip_id::TEXT || '/settle'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS settlement_verified_push ON public.settlements;
CREATE TRIGGER settlement_verified_push
  AFTER UPDATE ON public.settlements
  FOR EACH ROW EXECUTE FUNCTION public.on_settlement_verified();

-- Handover proposed → ping the proposed new owner.
CREATE OR REPLACE FUNCTION public.on_handover_proposed()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.pending_owner_id IS NOT NULL
     AND (OLD.pending_owner_id IS DISTINCT FROM NEW.pending_owner_id) THEN
    PERFORM public.gala_send_push(
      NEW.pending_owner_id,
      NEW.id,
      'Trip handover',
      'You''ve been offered ownership of a trip.',
      '/trip/' || NEW.id::TEXT
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS handover_proposed_push ON public.trips;
CREATE TRIGGER handover_proposed_push
  AFTER UPDATE ON public.trips
  FOR EACH ROW EXECUTE FUNCTION public.on_handover_proposed();

-- Chat mention — parses '@<uuid>' tokens from body; notifies live members only.
CREATE OR REPLACE FUNCTION public.on_chat_mention()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_match  TEXT;
  v_uuid   UUID;
  v_sender TEXT;
BEGIN
  -- Skip system messages (status/card/voice/photo) — mentions only apply to
  -- real text. Also skip NULL bodies (voice/photo rows with no transcript).
  IF COALESCE(NEW.kind, 'text') <> 'text' OR NEW.body IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT display_name INTO v_sender FROM public.profiles WHERE id = NEW.profile_id;

  FOR v_match IN
    SELECT (regexp_matches(NEW.body, '@([0-9a-fA-F-]{36})', 'g'))[1]
  LOOP
    BEGIN
      v_uuid := v_match::UUID;
    EXCEPTION WHEN invalid_text_representation THEN
      CONTINUE;
    END;

    IF EXISTS (
      SELECT 1 FROM public.trip_members
      WHERE trip_id = NEW.trip_id AND profile_id = v_uuid AND is_active = TRUE
    ) THEN
      PERFORM public.gala_send_push(
        v_uuid,
        NEW.trip_id,
        COALESCE(v_sender, 'Someone') || ' mentioned you',
        LEFT(NEW.body, 140),
        '/trip/' || NEW.trip_id::TEXT || '/chat'
      );
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS chat_mention_push ON public.chat_messages;
CREATE TRIGGER chat_mention_push
  AFTER INSERT ON public.chat_messages
  FOR EACH ROW EXECUTE FUNCTION public.on_chat_mention();
