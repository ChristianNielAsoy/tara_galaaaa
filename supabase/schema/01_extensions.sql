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
