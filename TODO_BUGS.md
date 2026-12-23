# Gala — Bugs & Dev Notes

> Read alongside `TODO.md`. For sessions fixing issues or doing dev setup.

## Open bugs

### ⚠️ UI: inline supabase calls bypass composables for partial-pay + lock
- **Where:** `src/pages/trip/PeraPage.vue:358-364` writes `trips.status = 'settled'` directly;
  `src/components/MarkPaidSheet.vue:160-184` runs the partial-settlement insert/update inline.
- **Status:** Lock is now safe to run — `012_trip_settled_status.sql` was added, and `useTrips.lockTrip(id)` exists.
  UI session can swap `supabase.from('trips').update({ status: 'settled', ... })` → `await lockTrip(tripId)`.
- **Still inline:** `MarkPaidSheet` partial-pay flow. A follow-up `useSettlements.markPartialPaid(parentId, payCentavos)`
  would consolidate it — not yet added.

### ✅ listTrips returns empty on first load after cold anon sign-in
- **Fixed in (UI):** `src/pages/home/HomePage.vue` — changed `onMounted(listTrips)` to
  `watch(authStore.user, { immediate: true })` so trips re-fetch whenever the user
  becomes available (handles the anon sign-in race condition after mount).

### ✅ settlements: stale when expenses are edited
- **UI fix:** `PeraPage.reload()` awaits `nextTick()` between `listExpenses` and `loadSettlements`
- **Data fix:** `useSettlements.loadSettlements` now accepts `forceRecompute = false` as a
  third argument. When `true`, it cancels all `pending` settlements and reinserts from the
  current expense shares. Paid/verified rows are never touched.
- **UI session:** pass `true` from `PeraPage` after `editExpense` completes.

## Fixed bugs (2026-12-23 — audit session)

### ✅ `useAuditLog.ts` queried non-existent columns
- Was: `.select('id, changed_at, changed_by, field, old_value, new_value').eq('row_id', rowId)`
- Schema has `entity_id`, `created_at`, `action`, `old_value`/`new_value` (JSONB snapshots) — no `row_id`, `changed_at`, or `field`
- Fixed: query matches schema; `AuditEntry` now exposes `action` + JSONB `oldValue`/`newValue`; `listAuditLog(entityId, entityType='expense')`

### ✅ `BakitSheet.vue` history rendered non-existent `item.field`
- Replaced `{{ item.field }}: {{ oldValue }} → {{ newValue }}` with `t('bakit.action.<action>') + describeChange(item)`
- `describeChange()` diffs JSONB snapshots to show changed description/amount/category for `update` entries
- `memberName()` now handles `null` (system/trigger-issued rows) → `t('bakit.systemAction')`

### ✅ No audit trigger on `expenses` — history panel always empty
- `004_triggers.sql` only had a trigger for `budget_lines`
- Added `009_expense_audit.sql`: `log_expense_change()` trigger function + `expense_audit` trigger on INSERT/UPDATE
- Maps soft-delete (`is_deleted` flip) → `'delete'` action; un-delete → `'restore'`

### ✅ Orphaned expense if `expense_shares` insert failed
- `useExpenses.addExpense` inserted `expenses` row, then inserted `expense_shares` without checking the error
- A share-insert failure left the expense row with no shares and no rollback
- Fixed: if share insert fails, expense is soft-deleted (`is_deleted = true`) and `null` returned

### ✅ Duplicate `AuditEntry` type + `fetchAuditLog` in `useExpenses.ts`
- Removed both; consolidated into `useAuditLog`

## Fixed bugs (this session — 2026-12-21)

### ✅ Create trip silently fails if anon profile not yet created
- **Fixed in:** `stores/auth.ts` (listener guard), `composables/useTrips.ts`
  (defensive `loadProfile` check before insert, `createError` ref exposed),
  `supabase/migrations/007_fix_trigger.sql` (`handle_new_user` now uses
  `ON CONFLICT (id) DO NOTHING` so re-runs never blow up)

### ✅ No error shown when trip create fails
- **Fixed in:** `composables/useTrips.ts` — `createError` ref is now exposed.
  UI session: read `createError` in `HomeLayout.vue handleCreate()` and show it.

### ✅ Double onAuthStateChange listener (memory / double-fire)
- **Fixed in:** `stores/auth.ts` — `listenerRegistered` ref guards registration
  so calling `init()` more than once (dev anon sign-in flow does this) is safe.

### ✅ trip_members insert failure left orphaned trip
- **Fixed in:** `composables/useTrips.ts` — if the `trip_members` insert fails,
  `createTrip` now marks the trips row as `status='deleted'` and returns null.

## Dev setup checklist (new machine or fresh clone)

1. Copy `.env.local.example` → `.env.local`, fill in Supabase URL + anon key
2. Run all migrations in order in Supabase SQL Editor:
   - `000_run_all.sql` (runs 001–005 + 007 + 008 + 009 + 010 + 011 in sequence) OR run each manually
   - `006_disable_rls_dev.sql` (dev only — disables RLS on all tables including 008/010/011 tables)
3. `npm install`
4. `quasar dev`
5. App auto signs in anonymously on first load (no credentials needed in dev)

## Migration notes
- `007_fix_trigger.sql` is safe to re-run (idempotent `CREATE OR REPLACE`)
- `008_decide_plan.sql` adds: `polls`, `poll_options`, `poll_votes`, `itinerary_days`,
  `itinerary_slots`, `trip_tasks`, `ambagan`, `ambagan_contributions` tables;
  also adds `pending_owner_id UUID` and `allow_member_edit BOOLEAN DEFAULT TRUE` columns to `trips`
- `006_disable_rls_dev.sql` updated: also disables RLS on the 8 new tables from `008`
- `000_run_all.sql` updated: now runs `007` and `008` in sequence after `005`
- `payment_handles` table is in `002_tables.sql` (not a separate migration as originally planned)
- `get_trip_preview` RPC uses `join_token TEXT` column on `trips`, not a separate `invite_links` table
- Anonymous users: Supabase `signInAnonymously()` requires "Allow anonymous sign-ins" enabled in
  Supabase Dashboard → Authentication → Providers → Anonymous
- `expense_shares` now has a DELETE policy (added in `007_fix_trigger.sql`); required for `editExpense`
- `009_expense_audit.sql` adds `log_expense_change()` + `expense_audit` trigger so BakitSheet history has rows to display
- `010_location_sessions.sql` adds `location_sessions` table. Positions are NOT stored — only the opt-in session row. Partial unique index on `(trip_id, profile_id) WHERE stopped_at IS NULL` enforces one active session per pair.
- `011_chat.sql` adds `chat_messages`, `chat_reactions`, `chat_reads`. Reactions are a separate table (not JSONB) so each one is realtime-broadcastable and RLS-checked independently. Soft deletes via `deleted_at` on messages; author-only edit/delete.
- `012_trip_settled_status.sql` adds `'settled'` to the `trips.status` CHECK constraint. Without this, the "Last call → lock balances" button (PeraPage) throws a CHECK violation. Run it before testing 4e lock.
- Realtime subscriptions in `useChat` use `postgres_changes` filtered by `trip_id`. Supabase requires the table to be in the `supabase_realtime` publication — add via Dashboard → Database → Replication, or run:
  `ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages, chat_reactions;`

## Things to clean up before shipping
- [ ] Re-enable router guard (`src/router/index.js`)
- [ ] Re-enable RLS (run `003_policies.sql`)
- [ ] Remove anon auto-sign-in block from `src/boot/auth.ts`
- [ ] Replace email+password auth with Google OAuth (design 0a)
- [ ] Remove `006_disable_rls_dev.sql` or add a clear warning comment
