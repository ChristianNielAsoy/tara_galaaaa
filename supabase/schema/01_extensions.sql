-- Gala — 01 Extensions & schema setup
-- ---------------------------------------------------------------------------
-- Run first. Enables the extensions the rest of the schema depends on and
-- sets any schema-level defaults. Nothing table-shaped lives here.
--
-- Extensions
--   pgcrypto      — gen_random_uuid() used by every PRIMARY KEY DEFAULT.
--                   (Supabase projects have this on by default; the IF NOT
--                   EXISTS keeps re-runs quiet.)
--   pg_net        — OPTIONAL. Only required if the Phase 5b push triggers
--                   (05_triggers.sql, gala_send_push + dependents) are kept.
--                   Enable in Dashboard → Database → Extensions BEFORE
--                   running 05; otherwise those functions no-op safely
--                   because current_setting('gala.send_push_url', TRUE)
--                   returns NULL and the dispatcher returns early.
--   pg_cron       — OPTIONAL. Needed only if you schedule
--                   gala_dispatch_payment_reminders() nightly. See 06_rpc.
-- ---------------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enable these from the Dashboard (safer than scripting superuser toggles):
--   CREATE EXTENSION IF NOT EXISTS pg_net;
--   CREATE EXTENSION IF NOT EXISTS pg_cron;

-- ─── Role grants ─────────────────────────────────────────────────────────────
-- Supabase ships with these grants on a fresh project, but a DROP SCHEMA
-- public CASCADE wipes them and manual-migration workflows can skip them.
-- Without these, every client query gets "42501 permission denied for
-- table X" BEFORE RLS is even evaluated. RLS controls visibility — grants
-- control whether the role can attempt the query at all.
--
-- `authenticated` + `anon` are the two JWT-bound roles Supabase uses.
-- `service_role` bypasses RLS and is only used by edge functions / server.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES    IN SCHEMA public TO authenticated;
GRANT SELECT                         ON ALL TABLES    IN SCHEMA public TO anon;
GRANT ALL                            ON ALL TABLES    IN SCHEMA public TO service_role;

GRANT USAGE, SELECT                  ON ALL SEQUENCES IN SCHEMA public TO authenticated, anon;
GRANT ALL                            ON ALL SEQUENCES IN SCHEMA public TO service_role;

GRANT EXECUTE                        ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;

-- Default privileges catch any table / sequence / function created AFTER
-- this file runs. Without these, each new table from a later migration
-- would need its own GRANT line.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES    TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT                         ON TABLES    TO anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT                  ON SEQUENCES TO authenticated, anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT EXECUTE                        ON FUNCTIONS TO anon, authenticated, service_role;
