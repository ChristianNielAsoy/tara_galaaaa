# Gala — Master TODO

> **Every Claude session starts here.** Keep this file short. Update the status line when done.

## Current status
Phase 3 UI complete. 3a ✅ (minus Supabase Dashboard Google config) · 3b ✅ (per-item/exclusions/pasalo deferred) · 3c ✅ · 3d ✅ · 3e ✅ · 3f ✅ (place search / opening-hours reminders deferred) · 3g ✅ · Pocket ✅ (promote-to-group flow stubbed).
Phase 4 data layer in progress. 4b ✅ data · 4c ✅ data · 4g ✅ data · 4h ✅ engine+tests · 4i ✅ engine+tests · offline queue ✅ standalone (not wired).
Phase 4 UI: 4b ✅ (location toggle + member dots) · 4c ✅ (chat realtime + reactions + replies + image attach + unread badge) · 4d Mapa ✅ · 4e Recap ✅ · 4e Settle polish ✅ · 4f Receipt OCR ✅ · 4g Barkada ✅ (list + detail + create) · 4h voucher ✅ · 4i senior/PWD ✅. UI still pending: 4a Today (blocked on data).
Last updated: 2026-12-23

## Active dev shortcuts (remove before shipping)
| What | Where | How to re-enable |
|---|---|---|
| Router guard off | `src/router/index.js:24` | Restore the `beforeEach` guard |
| RLS off | Run `supabase/migrations/006_disable_rls_dev.sql` | Re-run `003_policies.sql` + `007_fix_trigger.sql` |
| Auto anon sign-in | `src/boot/auth.ts` | Remove the `DEV && !authStore.user` block |

## What's built

### Phase 2 (complete)
- **Auth** — email+password sign-in/sign-up, profile setup, router guard, auto anon sign-in in dev
- **Home** — trip list, TripCard, create-trip bottom sheet
- **Join** — invite link preview, guest anon join
- **Pera** — expense list (grouped by day), add expense (equal split), balance card, 10s undo
- **Settle** — settlement list, mark-paid, verify
- **Ako** — editable name, payment handles, language toggle, sign out

### Phase 3 (in progress)
- **3a** — Splash screen (yellow design, Gala! wordmark, badges), Google OAuth wired (Supabase Dashboard config still needed), email fallback bottom sheet, PWA install prompt
- **3b** — Custom, Shares, Libre split modes in AddExpenseSheet; "More ways" toggle; Per-item/Pasalo deferred
- **3c** — Edit expense (AddExpenseSheet edit mode + delete), Bakit? breakdown (BakitSheet.vue); audit log + receipt photo + multi-currency UI still pending
- **Data layer for 3c–3g** — composables ready: `useExpenses` (editExpense, restoreExpense, fetchAuditLog, multi-currency), `useMembers` (removeMember, setRole, joinRequests), `useTrips` (updateTrip, archiveTrip, regenerateJoinToken, handover), `useDecide`, `usePlan`, `usePocket`; migrations 007 + 008 applied

### Phase 4 data layer (2026-12-23, UI pending)
- **4b** — `useLocation` + `010_location_sessions.sql`. Sessions are opt-in, time-limited, auto-stop. Positions broadcast on realtime channel `trip:<id>:location` — never persisted (CLAUDE.md hard rule 6).
- **4c** — `useChat` + `011_chat.sql`. Three tables: `chat_messages`, `chat_reactions`, `chat_reads` (last-read cursor per trip/profile). Realtime via `postgres_changes` on INSERT/UPDATE.
- **4g** — `useBarkadas`. No new migration (tables were in `002_tables.sql`). See note: `barkada_members_delete` RLS only allows self-removal; creator-kicks-member needs a wider policy later.
- **4h + 4i** — Voucher and senior/PWD discount wiring already lived in `src/engine/mixedBill.ts`; added `src/engine/__tests__/discount.test.ts` (14 tests, all passing).
- **Offline queue** — `stores/offline.ts` now backed by `idb-keyval` (Apache-2.0). Exposes `enqueue`, `flushOnline`, `queueLength`, `hasPending`, `clear`. Auto-flushes on `online` event. Not yet wired into composables (follow-up pass).

## What's next
→ Phase 3 remaining UI: see `TODO_PHASE3.md`.
→ Phase 4 (trip-day, chat, mapa, recap): see `TODO_PHASE4.md`.

## Known bugs / friction
→ See `TODO_BUGS.md`.

## Decisions log
- 2026-12-23: `'settled'` added to `trips.status` CHECK constraint (`012_trip_settled_status.sql`) so "Last call → lock" doesn't blow up the schema. Distinct from `'archived'`: balances locked but trip still visible.
- 2026-12-23: Chat reactions live in a separate `chat_reactions` table (not JSONB) so each reaction is realtime-broadcastable and RLS-checked individually.
- 2026-12-23: Location positions are broadcast only (Supabase realtime channel), never stored. `location_sessions` records only the opt-in window. Partial unique index enforces one active session per `(trip, profile)`.
- 2026-12-23: Offline queue persisted with `idb-keyval` (Apache-2.0, ~1KB). Single-key array — simple + atomic for one tab. Failed writes retry up to 5 times, then stay on the queue for inspection.
- 2026-12-23: Audit log is row-snapshot JSONB (whole `OLD`/`NEW` in `old_value`/`new_value`), not field-level diff. `useAuditLog` is the single source; `BakitSheet.describeChange()` derives a human summary by diffing snapshots.
- 2026-12-23: Expense audit trigger lives in `009_expense_audit.sql`. Soft deletes (`is_deleted` flip on UPDATE) map to `'delete'`/`'restore'` actions — no DELETE trigger needed.
- 2026-12-23: `useExpenses.addExpense` rolls back (soft-deletes the expense) if `expense_shares` insert fails. No partial-expense state can exist.
- 2026-12-21: Auth switched from magic-link OTP to email+password. Magic-link VerifyPage kept in router as fallback.
- 2026-12-21: Design (0a) shows Google/Facebook OAuth — Google wired in code; Supabase Dashboard → Auth → Providers → Google still needs manual setup before it works in production.
- 2026-12-21: Ownership handover uses `trips.pending_owner_id`; `acceptHandover` does a 3-step parallel update (trips + old owner → co-organizer + new owner → owner). Atomic enough for now; could wrap in RPC if needed.
- 2026-12-21: `loadSettlements(tripId, expenses, true)` invalidates pending settlements and recomputes. Call it after any expense edit.
- 2026-12-21: `markSettlementPaid` and `verifySettlement` now return `boolean`; PeraPage shows inline error on false.
- 2026-12-17: Archive is the default end of a trip; delete only after all transfers are verified.
- 2026-12-17: Colour tokens for contrast — muted `#6B6458`, green text `#1F6B43`, green fill + white text `#267A4C`, icon grey `#8A8170`.
- 2026-12-17: Split modes beyond Pantay and Per item live under "More ways" (Per-item + Pasalo + Exclusions deferred to 3b-remaining).
- 2026-12-17: Today = one alert at a time by priority. Desktop not a priority.
