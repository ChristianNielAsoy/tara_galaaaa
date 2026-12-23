-- Gala — Phase 5a: per-trip notification mute
-- Depends on: 002_tables.sql (trip_members).
--
-- One switch per trip, per member. Checked server-side by send_push before
-- dispatching, so a muted member never receives push even if the use-case
-- trigger fires.
--
-- Defaults to FALSE so existing rows stay opted-in. The UI exposes the toggle
-- under ⋯ Trip menu → Notifications.

ALTER TABLE trip_members
  ADD COLUMN IF NOT EXISTS notifications_muted BOOLEAN DEFAULT FALSE NOT NULL;
