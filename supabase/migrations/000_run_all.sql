-- Gala — master migration (runs all parts in dependency order)
-- Usage: psql -f 000_run_all.sql  (or run this file in the Supabase SQL editor)
--
-- 006_disable_rls_dev.sql is DELIBERATELY not listed — it's a dev escape
-- hatch only. 022_push_triggers.sql is also opt-in (needs pg_net + two DB
-- settings + edge function deploy — see its header).
--
-- Order matters:
--   003_policies.sql + 007_fix_trigger.sql create the policies; every table
--   migration (008–025) enables RLS on the tables it adds. 026_reenable_rls
--   is idempotent and lives at the END so a fresh prod install is locked
--   down by the time the script finishes.

\i 001_functions.sql
\i 002_tables.sql
\i 003_policies.sql
\i 004_triggers.sql
\i 005_rpc.sql
\i 007_fix_trigger.sql
\i 008_decide_plan.sql
\i 009_expense_audit.sql
\i 010_location_sessions.sql
\i 011_chat.sql
\i 012_trip_settled_status.sql
\i 013_checkins.sql
\i 014_trip_alerts.sql
\i 015_expense_discount.sql
\i 016_barkada_kick.sql
\i 017_account_deletion.sql
\i 018_push_subscriptions.sql
\i 019_trip_member_mute.sql
\i 020_trip_docs.sql
\i 021_rooms_rides.sql
\i 023_settlement_kind.sql
\i 024_trip_templates.sql
\i 025_ai_usage.sql
\i 026_reenable_rls.sql
\i 027_clone_trip.sql
\i 028_export_data.sql
\i 029_social.sql
\i 030_maps.sql
