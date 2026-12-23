-- Gala — Phase 5b: push use-case triggers (OPT-IN)
-- Depends on: 018_push_subscriptions.sql, 019_trip_member_mute.sql,
--             011_chat.sql, 014_trip_alerts.sql, 002_tables.sql.
--
-- ─── NOT RUN BY 000_run_all.sql ─────────────────────────────────────────────
-- These triggers call the deployed `send_push` edge function via pg_net.
-- They need three things configured FIRST (one-time, per environment):
--
--   1. Enable pg_net:
--        Dashboard → Database → Extensions → enable `pg_net`
--
--   2. Set the function URL + service role as DB settings so the trigger
--      body doesn't need hard-coded values. Run as superuser / Dashboard
--      SQL Editor:
--        ALTER DATABASE postgres SET gala.send_push_url =
--          'https://<project-ref>.functions.supabase.co/send_push';
--        ALTER DATABASE postgres SET gala.service_role_key =
--          '<service-role-jwt>';
--
--   3. Deploy the edge function (supabase/functions/send_push/).
--
-- Only then: run this migration once in the SQL Editor. It's idempotent via
-- DROP TRIGGER IF EXISTS / CREATE OR REPLACE FUNCTION.
--
-- Omitted from 000_run_all so a fresh clone without edge-function deploy
-- doesn't fail with "pg_net not installed" or hang on every INSERT.

-- ─── Dispatcher helper ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION gala_send_push(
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
    RETURN;  -- silently no-op if config missing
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

-- ─── Trip alert (priority ≥ 50) ──────────────────────────────────────────────

CREATE OR REPLACE FUNCTION on_trip_alert_insert()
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
  FOR EACH ROW EXECUTE FUNCTION on_trip_alert_insert();

-- ─── Settlement verified → notify the payer ──────────────────────────────────

CREATE OR REPLACE FUNCTION on_settlement_verified()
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
  FOR EACH ROW EXECUTE FUNCTION on_settlement_verified();

-- ─── Handover proposed → notify new owner ────────────────────────────────────

CREATE OR REPLACE FUNCTION on_handover_proposed()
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
  FOR EACH ROW EXECUTE FUNCTION on_handover_proposed();

-- ─── Chat mention — parse @uuid tokens from body ─────────────────────────────
-- Simple parse: match literal '@<uuid>' substrings. UI can generate these by
-- replacing @display_name with @<uuid> at send time (recommended) or we can
-- add richer parsing later.

CREATE OR REPLACE FUNCTION on_chat_mention()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_match  TEXT;
  v_uuid   UUID;
  v_sender TEXT;
BEGIN
  SELECT display_name INTO v_sender FROM public.profiles WHERE id = NEW.profile_id;

  FOR v_match IN
    SELECT (regexp_matches(NEW.body, '@([0-9a-fA-F-]{36})', 'g'))[1]
  LOOP
    BEGIN
      v_uuid := v_match::UUID;
    EXCEPTION WHEN invalid_text_representation THEN
      CONTINUE;
    END;

    -- Only mention actual trip members.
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
  FOR EACH ROW EXECUTE FUNCTION on_chat_mention();

-- ─── Payment reminder (ambagan overdue) ──────────────────────────────────────
-- A nightly cron entry should invoke this helper from pg_cron:
--
--   SELECT cron.schedule(
--     'gala_payment_reminders', '0 10 * * *',  -- 10:00 UTC daily
--     $$SELECT public.gala_dispatch_payment_reminders();$$
--   );
--
-- pg_cron is enabled per-project in Dashboard → Database → Extensions.

CREATE OR REPLACE FUNCTION gala_dispatch_payment_reminders()
RETURNS INT LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_row   RECORD;
  v_count INT := 0;
BEGIN
  FOR v_row IN
    SELECT s.trip_id, s.from_id, s.amount_centavos
      FROM public.settlements s
     WHERE s.status = 'pending'
       AND s.created_at < NOW() - INTERVAL '48 hours'
       AND s.amount_centavos > 0
  LOOP
    PERFORM public.gala_send_push(
      v_row.from_id,
      v_row.trip_id,
      'Payment reminder',
      'You have an outstanding balance for a trip.',
      '/trip/' || v_row.trip_id::TEXT || '/settle'
    );
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION gala_dispatch_payment_reminders() TO authenticated;
