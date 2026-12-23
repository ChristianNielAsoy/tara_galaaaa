-- Gala — Phase 4h/4i: persist discount metadata on expenses
-- Depends on: 002_tables.sql (expenses).
--
-- The split engine already handles voucher + senior/PWD discounts
-- (src/engine/mixedBill.ts), but only the final `expense_shares.final_centavos`
-- were persisted — the reasoning behind the shares was lost. BakitSheet
-- needs the voucher / senior lines back to show the breakdown.
--
-- `voucher_centavos` + `voucher_target_id` are peeled out as columns because
-- they're queried (and will be reported on). `discount_metadata` is a catch-
-- all JSONB for things that aren't worth a column — currently just the list
-- of senior/PWD member ids, future-proofed for any new modifier.

ALTER TABLE expenses
  ADD COLUMN IF NOT EXISTS voucher_centavos   BIGINT DEFAULT 0 NOT NULL
                             CHECK (voucher_centavos >= 0),
  ADD COLUMN IF NOT EXISTS voucher_target_id  UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS discount_metadata  JSONB DEFAULT '{}'::JSONB NOT NULL;
