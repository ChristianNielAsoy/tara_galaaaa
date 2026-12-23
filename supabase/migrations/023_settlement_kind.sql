-- Gala — distinguish abono/pahiram settlements from computed ones
-- Depends on: 002_tables.sql (settlements)
--
-- Before this migration: all settlements were computed from expense shares.
-- `loadSettlements(..., forceRecompute=true)` cancels every pending row and
-- recomputes from current expenses — which would wipe a manually-entered
-- abono. Adding `kind` lets the recompute path skip abono rows entirely.

ALTER TABLE settlements
  ADD COLUMN kind TEXT NOT NULL DEFAULT 'expense'
    CHECK (kind IN ('expense','abono')),
  ADD COLUMN note TEXT;

-- Existing rows are all expense-derived; the DEFAULT covers them. No backfill
-- needed, but make the intent explicit for readers:
UPDATE settlements SET kind = 'expense' WHERE kind IS NULL;

CREATE INDEX IF NOT EXISTS settlements_kind_idx ON settlements (trip_id, kind);
