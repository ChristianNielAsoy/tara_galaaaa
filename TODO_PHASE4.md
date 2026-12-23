# Gala — Phase 4 Roadmap

> Read alongside `TODO.md`. This file is for sessions building new features.
> Design reference: `design/project/` (read-only). Check `CLAUDE.md` for hard rules.
> **(data ✅)** = composable method + DB migration already exist. UI can be built immediately.
> **(data ⏳)** = needs a new table/migration before UI.

Phase 3 is UI-complete for the core loop (decide → plan → collect → spend → settle).
Phase 4 adds the live trip-day stage, chat, map, and trip wrap-up.

---

## Phase 4a — Today / Go stage (design page 5)

The trip-day screen. **Must work offline** (CLAUDE.md hard rule 7).
Data layer ready — `useCheckins.ts` + `013_checkins.sql`, `useAlerts.ts` + `014_trip_alerts.sql`.

- [x] Today screen: one alert at a time, by priority — `TodayPage.vue` at `/trip/:id/ngayon`; `topAlert = allAlerts(…)[0]` merges persisted + derived; kind-specific icon + color
- [x] Check-in / check-out per slot — "Your part" card swaps CTA between Check in (next slot) and Check out (current slot); peers shown as count via `peersInSlot`
- [x] Leave-by time warnings — surfaced via `slot_starting` derived alert (next 30 min); full route-time integration still waits for 4d routes
- [x] "Your part" header — single amount / single action card; falls back to "Rest day" when nothing is planned
- [x] Permission-denied + offline + empty states — empty = "No plan yet → Go to Plan" CTA; offline chip lives in App.vue; permission-denied inline note under the CTA; `trip.stage === 'go'` on TripPage now links to Today

### Alerts design decision — hybrid (2026-12-23)

- **Persisted** in `trip_alerts`: `pay_details_changed`, `organizer_note`, `late_expense`, `trip_locked`, `custom`. These can't be inferred from existing data so they live as rows.
- **Derived in memory** by `useAlerts.derivedAlerts(inputs)`: `slot_starting`, `task_overdue`, `you_owe`. No write per tick; just read already-loaded slots/tasks/settlements. Synthetic ids prefixed `derived:` so dismissal (in-session) can be routed without touching the DB.
- Dismissal is trip-wide for persisted alerts (`dismissed_at` on the row). Per-user dismissal would need a follow-up `alert_dismissals` table — not needed for the first pass.

### Offline queue (foundation — needed by 4a writes)

- [x] Wire `src/stores/offline.ts` into a working queue (data ✅ — persisted via `idb-keyval`; exposes `enqueue`, `flushOnline`, `queueLength`, `hasPending`, `wrapWrite`)
- [x] Intercept writes while `navigator.onLine === false` — **critical write paths retrofitted**: `useExpenses.addExpense/editExpense`, `useSettlements.markSettlementPaid/verifySettlement`, `useChat.sendMessage`. Client-generated UUIDs so offline rows are stable; `idempotencyKey` dedupes same tap twice offline
- [x] Sync on reconnect — auto-flushes on `online` event; UI watches `queueLength` for a "syncing N changes" chip
- [ ] Conflict policy: last-write-wins for metadata. Partially addressed: `editExpense` only re-shares shares when online (offline edits queue metadata only; reshare on reconnect requires re-save)
- [ ] Undo bar still works offline (operations are local-first) — soft-delete writes not yet retrofitted; non-critical, UI can do a local filter + queue the delete

## Phase 4b — Live location (opt-in, time-limited)

Per CLAUDE.md hard rule 6: opt-in per trip, auto-stops at trip end, no history retained.
Data layer ready — `useLocation.ts` + `010_location_sessions.sql`. Positions broadcast on `trip:<id>:location` channel; never persisted.

- [x] "Share my location" toggle in trip settings — TripPage org sheet shows `Live location` section; row toggles `startSession(tripId, 4)` / `stopSession(tripId)`
- [x] Browser Geolocation API with watchPosition — handled inside `useLocation.startSession`
- [x] Auto-stop — `useLocation` handles `expires_at` server-side; UI shows "auto-stops in Xh"; `trips.status = 'completed'` stop still relies on the backend trigger
- [x] Member dots on Mapa — pulsing Jeep-red pins with avatar initials; `watch(positions)` updates markers without flicker; cleaned up on unmount
- [x] Clear "sharing stops in Xh" indicator — per-member row in TripPage shows countdown; same label on your own row

## Phase 4c — Chat (design page 4 mock, tab currently placeholder)

Supabase realtime. Messages are persistent, typing indicators are ephemeral.
Data layer ready — `useChat.ts` + `011_chat.sql` (chat_messages, chat_reactions, chat_reads).

- [x] `chat_messages` table (data ✅ `011_chat.sql`)
- [x] RLS: trip members read/write own trip only (data ✅)
- [x] Message list with grouping by sender + time — date separators ("Today" / "Yesterday" / weekday / full date); avatar only on the first message of a run
- [x] Reactions — 6 quick emojis in the action bar, tap again to remove; grouped chips below the bubble show counts; "mine" variant in yellow
- [x] Reply / thread — reply chip in composer; inline reply preview above each replied-to bubble
- [x] Realtime subscription — `useChat.subscribe(tripId)` wired in ChatPage AND in TripLayout (so the badge is live from Trip / Pera / Mapa)
- [x] Unread badge on Chat tab — `useChat.unreadCount` surfaces on TripLayout tab (99+ cap); `markRead(tripId)` on mount, on new-message arrival, and on unmount
- [x] Image attach — same canvas compression as receipt photos (1400px, JPEG 0.82); uploads to the `proof-photos` bucket under `{tripId}/{uuid}.jpg`

## Phase 4d — Mapa (tab currently placeholder)

Leaflet + OSM only — no Google Maps / Places (CLAUDE.md hard rule 1).

- [x] Leaflet map with OSM tiles — `leaflet@1.9.4` installed; `MapaPage.vue` mounts a scoped map; CSP updated for tile.openstreetmap.org
- [x] Trip places as markers (data ✅ `places` table + `usePlan.listPlaces`) — yellow drop-pin with initial; auto fit-bounds
- [x] Member location dots — wired via `useLocation.subscribe` + `positions` watcher; pulsing Jeep-red pins update in place per profile_id
- [x] Explore nearby: Overpass API query for food/transit/attractions — three category chips; in-memory bbox cache; 60-result cap; CSP updated for overpass-api.de
- [x] "Add this place to trip" from search result — Nominatim search + Overpass popup both route through the same add-place sheet (direct supabase for lat/lng since `usePlan.addPlace` already accepts them)
- [ ] Routes: OSRM free demo or Valhalla (pin `max requests`; cache aggressively) — deferred
- [x] SOS button: emergency call links (911, 117) + "share my location" via `navigator.share` → OSM link; falls back to clipboard

## Phase 4e — Settle polish + Recap (design page 7)

Settle is built (3d); Recap is new.

- [x] Settle: partial payments UI — `MarkPaidSheet.vue` with Half / Full chips + custom amount + preview bar; partial pay creates a child settlement (`partial_of = parent.id`) and reduces parent's `amount_centavos`
- [x] Settle: "Last call → lock balances" button — owner-only banner on PeraPage; sets `trips.status = 'settled'` and shows locked-banner afterwards (expense writes still open; enforcement is server-side for a future RLS tightening)
- [x] Recap screen — new `/trip/:id/recap` route; stats cards (total spent, per head, days, count), biggest expense, biggest spender, busiest day, category breakdown
- [x] Awards / Wrapped cards — biggest spender + busiest day cards (dark `#22201C` and yellow `#F2B21B` per design 7b)
- [x] Export: JSON + CSV via native Blob — JSON includes trip + members + per-share breakdown; CSV is flat expense ledger with proper escaping
- [x] Scrapbook PDF — `jspdf@2.5.2` installed; dynamic-imported in RecapPage so it only loads on click; cover with trip name + date range + stat lines + members; day-by-day sections with each expense's payer/category + receipt photo embedded (fetched + FileReader-converted to data URL); page-count footer; fallback to JSON on any error

## Phase 4f — Receipt OCR (on-device, free)

Optional add-on to the receipt photo flow built in 3c.

- [x] Tesseract.js on-device OCR — `tesseract.js@5.1.1` installed; dynamic-import so the ~3MB wasm only loads when a receipt is picked
- [x] Extract amount + description candidates — amount regex weights "total/amount due" lines 1000× over bare numbers; description uses first clean line (3–60 chars, no date/receipt/invoice/tel)
- [x] Pre-fill AddExpenseSheet fields; user confirms — only fills empty fields so existing input is never clobbered; small banner states "Filled from receipt — edit anything"
- [x] Fall back silently to manual entry if OCR confidence is low — `data.confidence < 40` shows "Hard to read — add details manually" without blocking save

## Phase 4g — Barkada tab (currently placeholder)

A barkada = a saved group of friends that can spin up trips faster.
Data layer ready — `useBarkadas.ts`. No new migration (tables lived in `002_tables.sql`).

- [x] List barkadas I'm in — `BarkadaPage.vue` with avatars + member count + empty state
- [x] Create barkada: name + add members from past trips — bottom sheet seeds member suggestions from `useTrips().trips` (people the user has shared a trip with)
- [x] Barkada detail: member list, past trips — `BarkadaDetailPage.vue` at `/barkada/:id`; past trips link into `/trip/:id/byahe`
- [x] Add/remove members — "Leave" button on own row; creator-kick button (`person_remove` icon, danger-text) shown only to creator on other members' rows; confirm dialog + 10s undo bar (per CLAUDE.md UX rule) that re-adds via `addMember` on tap

## Phase 4h — Voucher engine wiring

Engine wired and tested. UI only.

- [x] `src/engine/mixedBill.ts:113` — `applyVoucher` wired; targeted + spread both work (data ✅ `voucherCentavos`, `voucherTargetId` on `MixedBill`; tests in `__tests__/discount.test.ts`)
- [x] AddExpenseSheet: voucher input — collapsible "Vouchers & discounts" section (equal split only); amount field + "who gets it?" dropdown with `Spread across all` default. Add-mode passes `DiscountConfig` through `useExpenses.addExpense` so values persist; edit-mode runs the engine locally for shares and patches `voucher_centavos`/`voucher_target_id`/`discount_metadata` columns directly
- [x] BakitSheet: show voucher line in breakdown — new "Discounts" block under the per-person list reads `voucher_centavos` + `voucher_target_id`; renders "Voucher ₱X — spread" or "Voucher ₱X → {name}"; pre-fill on edit restores the voucher UI from the saved row

## Phase 4i — Senior/PWD discount (engine piece)

Engine wired and tested. UI only.

- [x] Engine: 20% discount applies only to that member's own share (data ✅ `seniorPWDIds` on `MixedBill`; applied before voucher so voucher works on discounted share; tests in `__tests__/discount.test.ts`)
- [x] AddExpenseSheet: per-member "senior/PWD" toggle — same discount section as voucher; multi-select list of members with checkbox each
- [x] BakitSheet: per-member discount lines — "Discounts" block iterates `expense.discount_metadata.seniorPwdIds` and shows "Senior / PWD — 20% off kay {name}" per entry; discount metadata is now persisted by `addExpense(..., discount)` + patched by edit-mode

---

## Deferred to Phase 5+

- Docs vault (passports, bookings, waivers)
- Room assignments
- Ride groups
- Push notifications (needs push infra + user permission flow)
  - Unblocks: 3g payment reminders, opening-hours warnings, trip-day alerts
- Desktop layout (design page 9) — CLAUDE.md says not a priority
- Multi-currency UI polish (3c leftover — basic data layer ready)
- Per-item / exclusion split UI (3b leftover)
- Pasalo split UI (3b leftover)
- Group units (couple/family = 1 unit, kids pay 0)
- Multi-currency with rate recorded per expense (engine only; UI leftover)
- Abono / pahiram transfers (not expenses)
- Partial attendance (nights/days present)
- Room-based lodging split
- Service charge / tax / tip proportional to items

---

## Pre-ship checklist (before anyone else sees Gala)

Tracked in `TODO.md "Active dev shortcuts"` and `TODO_BUGS.md`:

- [ ] Re-enable router guard (`src/router/index.js:24`)
- [ ] Re-enable RLS (run `003_policies.sql`; remove `006_disable_rls_dev.sql`)
- [ ] Remove anon auto-sign-in block (`src/boot/auth.ts`)
- [ ] Replace email+password with Google OAuth (design 0a) — code wired, needs Supabase Dashboard config
- [x] Account deletion flow — AkoPage shows "Delete account" button; confirm sheet with a warning + consequences list + acknowledge checkbox; on confirm calls `requestAccountDeletion()`. Branch on `reason`: `balance_open` shows a red callout with open-settlement count + link back to "my trips"; generic errors surface inline. OK path signs out and routes to `/auth/sign-in`
- [x] Export flow: JSON + CSV (CLAUDE.md hard rule 6) — built in Recap
- [x] Block deletion while any balance is open (CLAUDE.md hard rule 6) — enforced server-side in `request_account_deletion` RPC
