# Gala — Master TODO

> **Every Claude session starts here.** Keep this file short. Update the status line when done.

## Current status
Phase 3 UI complete. 3a ✅ (minus Supabase Dashboard Google config) · 3b ✅ (per-item/exclusions/pasalo deferred) · 3c ✅ · 3d ✅ · 3e ✅ · 3f ✅ (place search / opening-hours reminders deferred) · 3g ✅ · Pocket ✅ (promote-to-group flow stubbed).
Phase 4 complete. 4a ✅ (TodayPage + topAlert + check-in/out) · 4b ✅ · 4c ✅ · 4d ✅ (OSRM routes still deferred) · 4e ✅ (scrapbook PDF via jsPDF) · 4f ✅ · 4g ✅ (creator-kick with 10s undo) · 4h ✅ engine+UI+BakitSheet · 4i ✅ engine+UI+BakitSheet · offline queue ✅ + "syncing N" chip in App.vue.
Pre-ship: router guard restored + anon auto-sign-in removed from `boot/auth.ts`. Account deletion UI ✅ (AkoPage → `useProfile.requestAccountDeletion`). P0 PeraPage inline supabase lock swapped for `lockTrip`. Touch targets ≥44px (ChatPage action/reaction, MapaPage chips).
Phase 5 data pass #1 (2026-12-23). 5a infra ✅ (`018_push_subscriptions.sql`, `019_trip_member_mute.sql`, `usePush.ts`, `supabase/functions/send_push/`, `.env.local.example` VAPID key) · 5c docs vault ✅ (`020_trip_docs.sql`, `useTripDocs.ts` — needs `trip-docs` Storage bucket) · 5d rooms ✅ (`021_rooms_rides.sql` + `useRooms.ts`) · 5e rides ✅ (same migration + `useRides.ts`) · 5b push triggers scaffolded as opt-in `022_push_triggers.sql` (gated on `pg_net` + URL config, **not in 000_run_all**). UI session can build the Ako push toggle, DocsPage, Rooms/Rides sheets now.
Phase 5f UI complete (2026-12-23). All 9 split modes + modifiers shipped: per-item, exclusion+partner, pasalo pledges, group units + kids-pay-0, FX rate fetch (open.er-api.com + CSP), abono/pahiram sheet (now using `useSettlements.addAbono` + `023_settlement_kind.sql`), partial attendance, room-count fallback, service charge/tax/tip. New `AbonoSheet.vue`; AddExpenseSheet grew ~500 lines.
Phase 5 Priority 2 UI complete (2026-12-23). 5a Ako push toggle + `public/push-sw.js` imported via Workbox `extendPWAGenerateSWOptions`; `App.vue` listens for `push-navigate` postMessage. 5b per-trip mute toggle in TripPage organizer sheet. 5c `DocsPage.vue` at `/trip/:id/docs` with kind-grouped list, upload sheet, signed URL open, 10s undo + hard-delete on expiry. 5d `RoomsSection.vue` + 5e `RidesSection.vue` under PlanStage with add sheets, assignment chips, capacity badges, unassigned pool. TodayPage "Your ride" card linking back to Byahe. All vue-tsc clean.
Phase 6 data pass #1 (2026-12-23). 6a trip templates ✅ (`024_trip_templates.sql` + `start_trip_from_template` RPC + `useTripTemplates.ts` + `supabase/seeds/trip_templates.sql` with 5 starters: Boracay 3D2N, Palawan 4D3N, Baguio Weekend, Sagada Loop, Siargao Chill — 49 slots total, Taglish copy) · 6c AI proxy ✅ (`025_ai_usage.sql` rate-limit table + `supabase/functions/ai_proxy/` Gemini edge fn supporting settlement_hint/smart_category/describe_receipt + `useAI.ts` with local opt-in toggle + 5/hr/user rate limiter) · 6d cross-trip memory ✅ (`useCrossTripMemory.ts` — yearlyRollup, openBalanceAcross, tripAwards, onThisDay; no new tables). UI session can build the create-trip template picker, Ako AI toggle + hooks, "Open with X" Ako card, yearly rollup on BarkadaDetailPage, and the On-this-day Home nostalgia card now. vue-tsc clean, 58/58 engine tests pass.
Phase 6b + 6e-QR UI complete (2026-12-23). 6b exports: iCal (.ics) via hand-rolled RFC 5545, Google Calendar quick-add (same .ics download), 1080×1920 share-card PNG via `recap-card.ts` + Canvas with `navigator.share` + download fallback, landscape cover-only PDF one-pager, all exports show deleted users as "Former member" (CLAUDE.md hard rule 6). 6e: invite-link QR code (qrcode@1.5.4, inline SVG, 240px, tinta/papel) in TripPage organizer sheet. 6e invite-a-friend toast, public barkada card, shareable recap URL all blocked on Data (need `invited_by`, `is_public`/`slug`, URL shortener).
Phase 6a + 6c + 6d UI complete (2026-12-23). 6a: template picker (snap-x card row) in HomeLayout create-trip sheet with slug-tinted gradients + conditional starts-on date field + typed error mapping; "Start blank" fallback. 6c: Ako "AI assistance" toggle + live N-of-5 calls-left counter; PeraPage dismissible settlement-hint chip; AddExpenseSheet smart-category on description blur + "Describe with AI" button on receipt photo; `runOcr` uses `eng+fil` when locale is Filipino (fil.traineddata via tessdata CDN in CSP, no bundled assets). 6d: BarkadaDetailPage yearly-rollup card + awards section (planner/umaabsent/alalay); AkoPage "Open with your barkada" aggregate of open settlements across trips (inline query, not per-pair); HomePage gradient "On this day" nostalgia card with i18n-localised year label. vue-tsc clean.
Last updated: 2026-12-23

## Active dev shortcuts (remove before shipping)
| What | Where | How to re-enable |
|---|---|---|
| RLS off | Run `supabase/migrations/006_disable_rls_dev.sql` | Re-run `003_policies.sql` + `007_fix_trigger.sql` |

Router guard + anon auto-sign-in were removed 2026-12-23. RLS is the last dev shortcut.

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

### Phase 4 data pass #2 (2026-12-23, UI pending)
- **4a** — `useCheckins.ts` + `013_checkins.sql` (slot_checkins table with composite PK). `useAlerts.ts` + `014_trip_alerts.sql` (hybrid: persisted alerts for pay-change/organizer/late/lock + derived alerts for slot-starting/task-overdue/you-owe). `topAlert({ slots, tasks, settlements })` is the one-call API for the Today screen's single-alert slot.
- **Discount persistence** — `015_expense_discount.sql` adds `voucher_centavos`, `voucher_target_id`, `discount_metadata` (JSONB) to `expenses`. `useExpenses.addExpense` now takes a `discount?: DiscountConfig` arg and persists it; `Expense` interface exposes the columns. Unblocks BakitSheet voucher + senior lines.
- **Barkada creator-kick** — `016_barkada_kick.sql` widens `barkada_members_delete` so the creator can remove any member. `useBarkadas.removeMember` already in place.
- **Account deletion** — `017_account_deletion.sql` RPC `request_account_deletion()` with open-balance guard (refuses if any pending/paid-not-verified settlement involves the user). Soft delete only (preserves balance attribution). `useProfile.requestAccountDeletion()` returns `{ ok } | { ok:false, reason: 'balance_open'|..., openSettlementCount? }`.
- **Offline queue wire-in** — `stores/offline.ts` now exposes `wrapWrite(run, queued, { idempotencyKey, optimistic })`. Retrofitted: `useExpenses.addExpense`, `useExpenses.editExpense`, `useSettlements.markSettlementPaid`, `useSettlements.verifySettlement`, `useChat.sendMessage`. Client-generated UUIDs + idempotency keys so offline rows are stable and double-taps dedupe.

## What's next
→ Phase 5 ✅ closed. Abono persistence shipped via `023_settlement_kind.sql` (kind/note columns) + `useSettlements.addAbono()`. Remaining optional: opening-hours client reminders (5b) + Phase 5g desktop (deprioritized per CLAUDE.md).
→ Phase 6 in flight: 6a templates data ✅ + 6c AI proxy ✅ + 6d cross-trip ✅.
  UI session builds template picker, Ako AI toggle + hints, yearly rollup, on-this-day
  nostalgia, 6b exports, 6e growth loops. See `TODO_PHASE6.md`.
→ Phase 7 drafted — the Ship phase: `TODO_PHASE7.md`. RLS re-enable + OAuth live
  + legal/privacy + perf/lighthouse + analytics + deep offline reads + trip cloning
  + (optional) Capacitor native wrapper + marketing site.
→ Open bugs: `TODO_BUGS.md` — Phase 4 P0 + touch targets all closed as of 2026-12-23.

## Known bugs / friction
→ See `TODO_BUGS.md`.

## Decisions log
- 2026-12-23: Phase 6a trip templates — owner-less seed table (`is_official=TRUE`, RLS allows everyone to read), slots stored in `trip_template_slots` with a `kind` CHECK (travel/meal/stay/activity) that maps cleanly to the existing itinerary_slots semantics. `start_trip_from_template(template_id, name, starts_on)` is a SECURITY DEFINER RPC that creates trip + owner trip_member + itinerary_days + slots in one call, so the UI never has to orchestrate the four-step dance (and partial failures can't leave an orphan trip). Seed data lives in `supabase/seeds/trip_templates.sql` (not a migration) so copy edits don't churn the migration timeline.
- 2026-12-23: Phase 6c AI — all three call kinds go through one edge function (`ai_proxy`) keyed by a `kind` field. Rationale: one place for the Gemini client, one secret, one rate-limit counter. Rate-limit is server-side (5 calls/user/trailing hour, counted from `ai_usage` rows the service-role writes). Clients can read their own `ai_usage` rows via RLS but can't INSERT — no INSERT policy, service-role bypasses RLS. AI toggle stored in `localStorage` (not DB) so a user can opt in on one device and keep AI off on another.
- 2026-12-23: Phase 6d cross-trip memory is composable-only — no new tables. Trip date range is derived from `itinerary_days.date` (trips have no `starts_on`/`ends_on` columns). "On this day" is computed client-side (needle = `-MM-DD`) rather than a DB query, because the match function isn't a cheap WHERE. Yearly rollup pulls trips once per barkada and buckets expenses by `expense_date`; biggest-trip tie-breaker is last-seen wins (good enough for UI).
- 2026-12-23: Phase 5 verification audit — all claims verified against code. Data layer (migrations 018–022, usePush/useTripDocs/useRooms/useRides, send_push edge function) and UI layer (AkoPage push toggle, `public/push-sw.js`, App.vue `push-navigate` listener, DocsPage, RoomsSection, RidesSection, all 9 Phase 5f split UIs) are complete. Only pending Data item: `useSettlements.addAbono` needs a `kind`/`note` column on `settlements` to persist abono/pahiram transfers. Design fidelity audit across Phase 2–5: cleared (one minor CollectStage heading prominence to fold into any future touch).
- 2026-12-23: Web Push via VAPID keys, free tier. `send_push` edge function uses `npm:web-push@3.6.7` via Deno's npm compat layer. Private key goes to Supabase Secrets (`VAPID_PRIVATE_KEY`); public key ships in `VITE_VAPID_PUBLIC_KEY`. Stale endpoints (410 Gone) are auto-deleted from `push_subscriptions`. No FCM/APNS — keeps CLAUDE.md hard rule 1 (₱0/month).
- 2026-12-23: Per-trip mute is a boolean column (`trip_members.notifications_muted`), not a separate `notification_settings` table. Server-side mute check lives in `send_push` edge function so a muted member never gets dispatched even if the trigger fires.
- 2026-12-23: 5b push use-case triggers live in `022_push_triggers.sql`, **omitted from `000_run_all.sql`**. They need `pg_net` + two DB settings (`gala.send_push_url`, `gala.service_role_key`) + the edge function deployed first. Opt-in migration keeps a fresh clone from failing on first boot.
- 2026-12-23: Docs vault uses Supabase Storage `trip-docs` bucket (manual create via Dashboard). Row-level RLS on `trip_docs` gates visibility; Storage access is via `createSignedUrl(path, 300)` — short-lived links so stale URLs can't leak into group chats. Max 10 MB per upload (CHECK + composable guard).
- 2026-12-23: Rooms + rides share one migration (`021_rooms_rides.sql`) — structurally identical (labeled container + members). Capacity validation is composable-side, not a DB trigger, so UI can give a friendly "room is full" nudge and still force-assign if needed.
- 2026-12-23: Trip alerts use a **hybrid** design — persisted `trip_alerts` for things that can't be inferred (pay-details-changed, organizer notes, late-expense, trip-lock) and derived in-memory alerts (slot-starting, task-overdue, you-owe) computed by `useAlerts.derivedAlerts(inputs)` from already-loaded data. Priority convention: higher number = more urgent. `topAlert` picks the single highest for the Today screen's "one alert at a time" rule.
- 2026-12-23: Discount metadata persisted on `expenses` as of `015_expense_discount.sql` — `voucher_centavos`, `voucher_target_id`, and `discount_metadata JSONB` (holds `seniorPwdIds`, future-proofed). BakitSheet can now reconstruct the voucher/senior lines without re-running the engine.
- 2026-12-23: Account deletion is a server-side RPC (`request_account_deletion`) with an open-balance guard that refuses deletion if any settlement involving the user is pending or paid-but-not-verified. Soft delete only — `profiles.is_deleted = TRUE` keeps FKs intact so "Former member" renders correctly in others' trips.
- 2026-12-23: Offline queue retrofit — client-generates UUIDs for inserts (expenses, chat messages) so the queued row is stable; `idempotencyKey` on `enqueue` dedupes same-tap-twice. `editExpense` only re-shares shares when online (cross-table order guarantees are weak during flush).
- 2026-12-23: Phase 4 audit (post-UI+Data sessions) — 1 P0 (PeraPage inline supabase for `lockTrip`; composable exists, just swap), 3 P1 touch-target (<44px) items in ChatPage + MapaPage. Everything else clean: no hardcoded strings, i18n parity, CSP for OSM/Overpass, Tesseract dynamic-imported, location ephemeral, realtime cleanup, Leaflet `map.remove()`, all pages routed.
- 2026-12-23: BakitSheet voucher/senior lines deferred — needs `voucher_centavos`/`voucher_target_id`/`discount_metadata` columns on `expenses`. Only the final shares are persisted today; the breakdown reasoning is lost. Add in a later Data pass.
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
