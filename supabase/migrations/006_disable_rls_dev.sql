-- ╔══════════════════════════════════════════════════════════════════════════╗
-- ║  !!  DEV ONLY — DO NOT APPLY TO PRODUCTION  !!                           ║
-- ║                                                                          ║
-- ║  This file is DELIBERATELY excluded from 000_run_all.sql so a prod       ║
-- ║  install never runs it by accident. Running it against a shared database ║
-- ║  turns every trip into a public dataset — CLAUDE.md hard rule 4 breaks   ║
-- ║  the moment a single row loses its RLS.                                  ║
-- ║                                                                          ║
-- ║  Use this file ONLY on your local Supabase project, when you need the    ║
-- ║  anon-only dev workflow (`boot/auth.ts` autosigns in anonymously; no     ║
-- ║  real auth session exists, so RLS would reject every query).             ║
-- ║                                                                          ║
-- ║  To re-harden dev afterwards: run 003_policies.sql + 007_fix_trigger.sql ║
-- ║  + 026_reenable_rls.sql in that order. 026 is idempotent.                ║
-- ╚══════════════════════════════════════════════════════════════════════════╝

ALTER TABLE profiles          DISABLE ROW LEVEL SECURITY;
ALTER TABLE barkadas          DISABLE ROW LEVEL SECURITY;
ALTER TABLE barkada_members   DISABLE ROW LEVEL SECURITY;
ALTER TABLE trips             DISABLE ROW LEVEL SECURITY;
ALTER TABLE trip_members      DISABLE ROW LEVEL SECURITY;
ALTER TABLE places            DISABLE ROW LEVEL SECURITY;
ALTER TABLE expenses          DISABLE ROW LEVEL SECURITY;
ALTER TABLE expense_items     DISABLE ROW LEVEL SECURITY;
ALTER TABLE expense_shares    DISABLE ROW LEVEL SECURITY;
ALTER TABLE settlements       DISABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log         DISABLE ROW LEVEL SECURITY;
ALTER TABLE join_requests     DISABLE ROW LEVEL SECURITY;
ALTER TABLE budget_lines      DISABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_wallets    DISABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_envelopes  DISABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_moves      DISABLE ROW LEVEL SECURITY;
ALTER TABLE personal_expenses DISABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_share_tags DISABLE ROW LEVEL SECURITY;
ALTER TABLE payment_handles   DISABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_reserves   DISABLE ROW LEVEL SECURITY;

-- Phase 3e/3f/3g tables (added in 008_decide_plan.sql)
ALTER TABLE polls                    DISABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options             DISABLE ROW LEVEL SECURITY;
ALTER TABLE poll_votes               DISABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_days           DISABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_slots          DISABLE ROW LEVEL SECURITY;
ALTER TABLE trip_tasks               DISABLE ROW LEVEL SECURITY;
ALTER TABLE ambagan                  DISABLE ROW LEVEL SECURITY;
ALTER TABLE ambagan_contributions    DISABLE ROW LEVEL SECURITY;

-- Phase 4b table (added in 010_location_sessions.sql)
ALTER TABLE location_sessions        DISABLE ROW LEVEL SECURITY;

-- Phase 4c tables (added in 011_chat.sql)
ALTER TABLE chat_messages            DISABLE ROW LEVEL SECURITY;
ALTER TABLE chat_reactions           DISABLE ROW LEVEL SECURITY;
ALTER TABLE chat_reads               DISABLE ROW LEVEL SECURITY;

-- Phase 4a tables (added in 013_checkins.sql + 014_trip_alerts.sql)
ALTER TABLE slot_checkins            DISABLE ROW LEVEL SECURITY;
ALTER TABLE trip_alerts              DISABLE ROW LEVEL SECURITY;

-- Phase 5a table (added in 018_push_subscriptions.sql)
ALTER TABLE push_subscriptions       DISABLE ROW LEVEL SECURITY;

-- Phase 5c table (added in 020_trip_docs.sql)
ALTER TABLE trip_docs                DISABLE ROW LEVEL SECURITY;

-- Phase 5d + 5e tables (added in 021_rooms_rides.sql)
ALTER TABLE trip_rooms               DISABLE ROW LEVEL SECURITY;
ALTER TABLE trip_room_assignments    DISABLE ROW LEVEL SECURITY;
ALTER TABLE trip_rides               DISABLE ROW LEVEL SECURITY;
ALTER TABLE trip_ride_assignments    DISABLE ROW LEVEL SECURITY;

-- Phase 6a tables (added in 024_trip_templates.sql)
ALTER TABLE trip_templates           DISABLE ROW LEVEL SECURITY;
ALTER TABLE trip_template_slots      DISABLE ROW LEVEL SECURITY;

-- Phase 6c table (added in 025_ai_usage.sql)
ALTER TABLE ai_usage                 DISABLE ROW LEVEL SECURITY;
