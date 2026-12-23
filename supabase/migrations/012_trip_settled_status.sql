-- Gala — Phase 4e: add 'settled' to the trips.status CHECK constraint.
-- Depends on: 002_tables.sql.
--
-- 'settled' is a distinct state from 'completed' and 'archived': all balances
-- are locked and the trip is read-only, but it is not yet archived. This maps
-- to the "Last call → lock balances → read-only" flow in design page 7.

ALTER TABLE trips DROP CONSTRAINT IF EXISTS trips_status_check;

ALTER TABLE trips ADD CONSTRAINT trips_status_check
  CHECK (status IN ('planning','active','completed','settled','archived','deleted'));
