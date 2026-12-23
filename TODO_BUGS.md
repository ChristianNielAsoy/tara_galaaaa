# Gala — Bugs & Dev Notes

> Read alongside `TODO.md`. For sessions fixing issues or doing dev setup.

## Dev decisions

### Breakpoint source of truth (Phase 8a, 2026-12-23)

We use plain SCSS `@media (min-width: $gala-bp-*)` in component styles, **not**
Quasar's `$q.screen.{xs,sm,md}` helpers.

- **Why:** SCSS vars + CSS custom properties are resolved at build time, so the
  first paint of any SSR / SW-rendered page matches the final layout (no
  flicker). `$q.screen` reads `window.innerWidth`, which is undefined on the
  server and has a one-tick race on client hydration.
- **Where the tokens live:** `src/css/quasar.variables.scss` (SCSS, authoring) +
  `src/css/app.scss :root` (CSS custom props, JS-readable).
- **Exception:** layouts that need JS-side conditional rendering (NavRail show/
  hide at ≥1024px) use `window.matchMedia('(min-width: 1024px)')` directly, not
  the composable, to avoid a composable just for a one-line probe.
- **Values:** phone ≤599 · tablet 600–1023 · desktop 1024–1439 · wide ≥1440.
  Content-reading cap is 720px (`--gala-bp-content-max`).

## Open bugs

### ✅ Composable typing: `wrapWrite` callback return type — fixed

- Widened `wrapWrite`'s `run` param to `() => PromiseLike<…>` in `stores/offline.ts`
  so PostgrestBuilder (thenable but not a `Promise`) is accepted directly.
  Resolves 6 TS errors in useChat/useExpenses/useSettlements. `vue-tsc` is clean.

### ⚠️ UI: `MarkPaidSheet` partial-pay still inline supabase

- `src/components/MarkPaidSheet.vue:160-184` runs the partial-settlement insert/update inline.
- A follow-up `useSettlements.markPartialPaid(parentId, payCentavos)` would consolidate it — not yet added.
- Not blocking: `partial_of` FK + child row pattern works today.

### ✅ Touch targets under 44px (WCAG 2.2 AA) — fixed

- `.chat-action-btn` → `min-width: 44px; min-height: 44px`.
- `.chat-reaction-chip` → kept visually compact (28px) with a 44px transparent `::before` hit shim so the touch target meets ISO 9241-11 without inflating the chip.
- `.mapa-chip` → `min-height: 44px`.
- Barkada `.bkd-leave-btn` upgraded from 32px to 44px while adding the creator-kick button.

### ✅ UI: PeraPage inline supabase for lock — fixed

- `doLastCall` now calls `useTrips.lockTrip(tripId)`. The `supabase` import is still used by `loadTripMeta` (a read, not a write) which is fine.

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

1. Copy `.env.local.example` → `.env.local`, fill in Supabase URL + anon key.
   For push: generate VAPID keys with `npx web-push generate-vapid-keys`, put
   the public key in `VITE_VAPID_PUBLIC_KEY` and the private key in
   Supabase Secrets (`supabase secrets set VAPID_PRIVATE_KEY=<private>
   VAPID_PUBLIC_KEY=<public> VAPID_SUBJECT=mailto:you@example.com`).
   For AI: get a free Gemini key at https://aistudio.google.com/apikey and
   `supabase secrets set GEMINI_API_KEY=<key>`.
2. Run all migrations in order in Supabase SQL Editor:
   - **Prod path:** `000_run_all.sql` (runs 001–005 + 007–021 + 023–028 in order,
     ending with `026_reenable_rls.sql` so the install lands with RLS ON).
   - **Dev path (local Supabase only):** run `000_run_all.sql` first, then
     `006_disable_rls_dev.sql` to drop into the anon-only workflow that
     `boot/auth.ts` expects. To re-harden: re-run `026_reenable_rls.sql`
     (idempotent).
   - `022_push_triggers.sql` — **OPT-IN, run last**, only after enabling the
     `pg_net` extension and setting `gala.send_push_url` + `gala.service_role_key`
     DB settings (see migration header).
   - Seed trip templates: `supabase/seeds/trip_templates.sql` — idempotent
     (UPSERT on slug), re-run whenever copy changes.
3. Supabase Dashboard manual steps:
   - Storage → create private bucket `trip-docs`, add Storage policies
     (see `020_trip_docs.sql` header)
   - Database → Replication → add `chat_messages`, `chat_reactions` to
     `supabase_realtime` publication
   - Auth → Providers → Google (production only)
4. Edge functions: `supabase functions deploy send_push` and
   `supabase functions deploy ai_proxy` (needs `GEMINI_API_KEY` secret first).
5. `npm install && quasar dev`
6. App auto signs in anonymously on first load (no credentials needed in dev).
7. Filipino OCR (optional, Phase 6c-2 UI task): download Tesseract
   `fil.traineddata` (~5MB) into `public/tessdata/` for Filipino receipt OCR.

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
- `013_checkins.sql` adds `slot_checkins` — composite PK `(slot_id, profile_id)`. Owner-only insert/update (self check-in). RLS joins through `itinerary_slots → itinerary_days → trip_id` for visibility.
- `014_trip_alerts.sql` adds `trip_alerts` — hybrid persistence + derived design. Persisted for pay-details-changed, organizer notes, late-expense, trip-lock. Derived (in-memory, from already-loaded data) for slot-starting, task-overdue, you-owe. Priority: higher number = more urgent.
- `015_expense_discount.sql` adds `voucher_centavos` (BIGINT, default 0), `voucher_target_id` (UUID), and `discount_metadata` (JSONB) to `expenses`. `discount_metadata.seniorPwdIds` holds the senior/PWD list. Backward-compatible defaults so existing rows still parse.
- `016_barkada_kick.sql` widens `barkada_members_delete` RLS so the barkada creator can remove any member (previously only self-removal).
- `017_account_deletion.sql` adds `request_account_deletion()` SECURITY DEFINER RPC. Checks open balances (pending/paid-not-verified settlements where user is from/to) and refuses with `{ok:false,reason:'balance_open'}`. Soft-deletes `profiles` + sets `trip_members.is_active = FALSE`. Does NOT touch `auth.users` — soft delete preserves balances per CLAUDE.md hard rule 6.
- `018_push_subscriptions.sql` adds `push_subscriptions` (one row per device/browser). Endpoint UNIQUE lets `usePush.subscribe()` upsert on `onConflict: 'endpoint'` so resubscribing the same device doesn't blow up. 410 Gone from the push service during edge-function send → row is deleted (browser later resubscribes on next app open).
- `019_trip_member_mute.sql` adds `trip_members.notifications_muted BOOLEAN DEFAULT FALSE`. `send_push` edge function checks this column server-side before dispatching, so a muted member never receives push even if a trigger fires.
- `020_trip_docs.sql` adds `trip_docs` + requires a Storage bucket `trip-docs` created in Dashboard. Clients open files via `createSignedUrl(path, 300)` — never hard-link. Max 10 MB per upload (CHECK constraint + composable guard).
- `021_rooms_rides.sql` adds `trip_rooms` + `trip_room_assignments` + `trip_rides` + `trip_ride_assignments`. Capacity is a nullable INT — validation lives in the composable so UI can show a friendly "room is full" nudge. Only owner/co-organizer can create/update/delete rooms and rides; members can self-remove from assignments.
- `022_push_triggers.sql` is **OPT-IN** and NOT in `000_run_all.sql`. Requires: `pg_net` extension enabled; `gala.send_push_url` + `gala.service_role_key` set as DB settings; `send_push` edge function deployed. Then run manually. Includes trip_alert (priority ≥ 50), settlement-verified, handover-proposed, chat @uuid mention triggers + a `gala_dispatch_payment_reminders()` helper for `pg_cron` nightly sweeps.
- Realtime subscriptions in `useChat` use `postgres_changes` filtered by `trip_id`. Supabase requires the table to be in the `supabase_realtime` publication — add via Dashboard → Database → Replication, or run:
  `ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages, chat_reactions;`

## Things to clean up before shipping

- [x] Re-enable router guard (`src/router/index.js`) — restored `beforeEach` with `meta.requiresAuth` check
- [ ] Re-enable RLS (run `003_policies.sql`)
- [x] Remove anon auto-sign-in block from `src/boot/auth.ts` — now just `authStore.init()`
- [ ] Replace email+password auth with Google OAuth (design 0a)
- [ ] Remove `006_disable_rls_dev.sql` or add a clear warning comment
