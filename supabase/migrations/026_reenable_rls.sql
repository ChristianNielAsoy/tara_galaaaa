-- Gala — Phase 7a: re-enable Row Level Security on every table
-- Depends on: 003_policies.sql + 007_fix_trigger.sql (defines the policies),
--             every subsequent table migration (008–025) that added its own
--             ENABLE ROW LEVEL SECURITY statements.
--
-- Why this file exists
-- ────────────────────
-- Development left RLS DISABLED everywhere via 006_disable_rls_dev.sql so the
-- schema could be reloaded quickly without juggling auth state. Production
-- MUST re-enable RLS before anyone outside the dev team can sign in — every
-- CLAUDE.md hard rule 4 ("private to the group") depends on the policies in
-- 003 being enforced.
--
-- This migration is idempotent: `ALTER TABLE … ENABLE ROW LEVEL SECURITY` is
-- a no-op when RLS is already on. Safe to re-run after any dev reset.
--
-- 000_run_all.sql includes this file AT THE END so a fresh prod install lands
-- with RLS on. The dev-reset file (006_disable_rls_dev.sql) is NOT in
-- 000_run_all.sql — run it manually after a clean install if you want the
-- anon-only dev workflow.

-- ─── Core tables (001_functions, 002_tables) ─────────────────────────────────

ALTER TABLE profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE barkadas          ENABLE ROW LEVEL SECURITY;
ALTER TABLE barkada_members   ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips             ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_members      ENABLE ROW LEVEL SECURITY;
ALTER TABLE places            ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses          ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_shares    ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements       ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log         ENABLE ROW LEVEL SECURITY;
ALTER TABLE join_requests     ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_lines      ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_wallets    ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_envelopes  ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_moves      ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_share_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_handles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE pocket_reserves   ENABLE ROW LEVEL SECURITY;

-- ─── Phase 3 (008_decide_plan) ───────────────────────────────────────────────

ALTER TABLE polls                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options          ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_votes            ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_days        ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_slots       ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_tasks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambagan               ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambagan_contributions ENABLE ROW LEVEL SECURITY;

-- ─── Phase 4 (010 location, 011 chat, 013 checkins, 014 alerts) ──────────────

ALTER TABLE location_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_reactions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_reads        ENABLE ROW LEVEL SECURITY;
ALTER TABLE slot_checkins     ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_alerts       ENABLE ROW LEVEL SECURITY;

-- ─── Phase 5 (018 push subs, 020 docs, 021 rooms+rides) ─────────────────────

ALTER TABLE push_subscriptions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_docs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_rooms            ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_room_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_rides            ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_ride_assignments ENABLE ROW LEVEL SECURITY;

-- ─── Phase 6 (024 templates, 025 ai usage) ──────────────────────────────────

ALTER TABLE trip_templates      ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_template_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage            ENABLE ROW LEVEL SECURITY;

-- ─── Trigger-only tables (no direct RLS insert; audit_log et al) ─────────────
--
-- audit_log is already included above. It intentionally has a SELECT policy
-- but no INSERT policy — rows are written only by SECURITY DEFINER triggers
-- (log_expense_change). With RLS enabled, direct INSERTs from the client are
-- rejected, which is the desired behavior (clients cannot forge audit rows).
--
-- Same rule applies to ai_usage: SELECT-own only; writes come from the
-- ai_proxy edge function using the service-role key, which bypasses RLS.
