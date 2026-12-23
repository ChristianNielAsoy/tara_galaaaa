# Gala — Phase 5 Roadmap

> Read alongside `TODO.md`. This file is for sessions building new features.
> Design reference: `design/project/` (read-only). Check `CLAUDE.md` for hard rules.
> **(data ✅)** = composable method + DB migration already exist. UI can be built immediately.
> **(data ⏳)** = needs a new table/migration before UI.
> **(engine ✅)** = split engine already supports it; UI only.

Phase 4 shipped the live trip stage (chat, map, location, recap, OCR, barkada).
Phase 5 fills the gaps around the core loop: push reminders, trip-side docs/rooms/rides,
and the split-engine modes whose UIs were deferred.

---

## Phase 5a — Push notifications infra

Foundation. Unblocks 3g payment reminders, opening-hours warnings, trip-day alerts,
and chat mentions. ₱0/month target: use the free Web Push API (VAPID), no FCM/APNS.

- [x] Generate VAPID keypair (manual: `npx web-push generate-vapid-keys`);
      private key in Supabase Secrets (`VAPID_PRIVATE_KEY`), public in
      `VITE_VAPID_PUBLIC_KEY` (`.env.local.example` added)
- [x] `push_subscriptions` table (data ✅) — `018_push_subscriptions.sql`.
      profile_id, endpoint (UNIQUE), p256dh, auth, user_agent, created_at,
      last_used_at. RLS: own rows only.
- [x] Permission flow UI in Ako: "Allow reminders?" switch. Dedicated `push`
      section in `AkoPage.vue` with a real `role="switch"` button (44×44 target),
      on/off status chip, blocked/unsupported hints, and error line. Mount-time
      `push.refresh()` syncs the toggle with the actual browser subscription.
- [x] Service worker push handler in `public/push-sw.js` + `extendPWAGenerateSWOptions`
      injecting it via `importScripts`. Handles `push` (renders system notification
      from `{title,body,url,tag}` payload) + `notificationclick` (focuses an open tab
      via postMessage `push-navigate` or opens a new one). `App.vue` listens for the
      `push-navigate` message and calls `router.push(url)`.
- [x] Edge function `send_push(user_id, trip_id?, payload)` (data ✅) at
      `supabase/functions/send_push/`. Uses `npm:web-push`. Skips muted trips.
      Deletes stale subs on 410. Returns `{ sent, failed, stale_removed, muted? }`
- [x] Per-trip mute column (data ✅) — `019_trip_member_mute.sql`
      adds `trip_members.notifications_muted BOOLEAN DEFAULT FALSE`.
      `usePush.toggleTripMute(tripId, muted)` + `isTripMuted(tripId)`.

## Phase 5b — Push use cases

Each case is a thin wrapper around `send_push`. Triggers scaffolded in
`022_push_triggers.sql` — **opt-in**: not in `000_run_all.sql`, needs
`pg_net` + `gala.send_push_url` + `gala.service_role_key` configured
(see migration header) + edge function deployed, then run manually.

- [x] Payment reminder (ambagan/settlement overdue > 48h) — `gala_dispatch_payment_reminders()`
      helper; invoke from `pg_cron` nightly (`cron.schedule(...)` snippet in migration)
- [ ] Opening-hours warning (planned slot 30min / 1hr / 2hr before close)
      — client-side scheduling via `showTrigger` fallback (slot's `reminder_minutes`);
      not server-triggered
- [x] Trip-day alert (trip_alerts row inserted with priority ≥ 50) — `trip_alert_push`
      AFTER INSERT trigger fans out to all active members via `gala_send_push`
- [ ] Chat mention — `chat_mention_push` trigger (scaffolded) parses `@<uuid>`
      tokens; UI session must substitute `@display_name` → `@<uuid>` at send time
      for the trigger to fire. Richer name-parsing left for later.
- [x] Settlement verified → notify payer — `settlement_verified_push` trigger
- [x] Trip ownership handover proposed → notify new owner — `handover_proposed_push` trigger

## Phase 5c — Docs vault

Private per-trip file storage for passports, bookings, waivers, QR codes.
CLAUDE.md hard rules 4 + 5 apply: trip-member-only read, never store credentials or PINs.

- [x] `trip_docs` table (data ✅) — `020_trip_docs.sql`. trip_id, uploaded_by, kind
      (passport/booking/waiver/insurance/other), title, file_path, mime_type,
      size_bytes (≤10MB CHECK), note, is_deleted + deleted_at, uploaded_at.
- [ ] Supabase Storage bucket `trip-docs` — **manual Dashboard step**
      (see migration 020 header for the three Storage policies to add)
- [x] `useTripDocs.ts` (data ✅) — listDocs, uploadDoc (10MB guard + Storage rollback
      on DB-insert failure), getSignedUrl (default 300s), softDeleteDoc, restoreDoc,
      hardDeleteDoc (purges Storage + row)
- [x] New page `src/pages/trip/DocsPage.vue` mounted at `/trip/:id/docs`.
      Entry point is a dedicated "Docs" link in the TripPage organizer sheet
      (visible to every member).
- [x] Upload sheet: kind chips + title + optional note + file picker.
      Images compressed to ≤1600px/0.85 JPEG via canvas (reuses the
      AddExpenseSheet pattern); PDFs passed through unchanged.
- [x] Doc list grouped by kind with colored thumbnails (passport/booking/
      waiver/insurance tokens) and a metadata line (size + uploader).
- [x] Open via `getSignedUrl` in a new tab (`window.open(url, '_blank',
  'noopener,noreferrer')`) — short-lived URL, never hard-linked.
- [x] Soft delete + 10s undo bar → `hardDeleteDoc` on timeout. `onBeforeUnmount`
      finalises any in-flight undo so orphan Storage objects can't accumulate.
- [x] Caveat banner at the top of DocsPage: "Don't upload passwords, PINs, or
      card numbers" (CLAUDE.md hard rule 5).

## Phase 5d — Room assignments

Who sleeps where. Small feature, big peace-of-mind.

- [x] `trip_rooms` table (data ✅) — `021_rooms_rides.sql`. trip_id, label,
      capacity (nullable), notes, sort_order.
- [x] `trip_room_assignments` table (data ✅) — room_id, profile_id,
      PRIMARY KEY (room_id, profile_id). Self-removal allowed; organizer kicks allowed.
- [x] `useRooms.ts` (data ✅) — listRooms, addRoom, updateRoom, deleteRoom,
      assignMember, unassignMember, `checkCapacity(id)`, `unassignedMembers(memberIds)`
- [x] UI in PlanStage as a new section (`RoomsSection.vue`) rendered under the
      Itinerary. Add-room bottom sheet with label / capacity / notes.
- [x] Per-room assignment picker — chip row of unassigned-to-this-room members;
      tap to assign. Unassigned-across-all-rooms pool chip at the bottom of the
      section.
- [x] Capacity badge turns red (`rgba(200,64,47,.12)`) when
      `assignments.length >= capacity`. Room still lets you force-assign — advisory,
      not blocking (matches composable semantics).

## Phase 5e — Ride groups

Who rides with whom. Same shape as rooms but with vehicle metadata.

- [x] `trip_rides` table (data ✅) — same migration. label, driver_profile_id
      (nullable → SET NULL on profile delete), capacity, departure_time, notes, sort_order.
- [x] `trip_ride_assignments` table (data ✅) — ride_id, profile_id,
      PRIMARY KEY (ride_id, profile_id).
- [x] `useRides.ts` (data ✅) — same pattern as useRooms; `checkCapacity` returns
      `passengers`/`capacity` numbers.
- [x] UI in PlanStage via `RidesSection.vue`. Add-ride bottom sheet with label /
      driver / seats / departure time / notes. TodayPage shows a "Your ride" card
      at the top of the page when the current user is either a passenger or the
      driver — links back to `/trip/:id/byahe` where the full ride card lives.
- [x] Driver badge (araw yellow pill) when `driver_profile_id` is set. Passenger
      count badge with same red-when-full treatment as Rooms.

## Phase 5f — Split engine completeness (UI only)

Engine already supports these per `src/engine/`. Just UIs. **All 9 shipped 2026-12-23.**

- [x] **Per-item split** — AddExpenseSheet "Per item" primary chip: add rows with
      description + amount, assign each to members via chips. Each line becomes an
      `equal` `BillLine` in a MixedBill; engine sums per person.
- [x] **Exclusion split** — "Skip someone" more-mode with per-member checkboxes;
      overflow radio = `spread` or `partner`; partner dropdown appears in partner mode.
- [x] **Pasalo mode** — per-member pledge inputs, running progress bar (araw → dahon
      when full), and "₱X of ₱Y pledged" status. Validates pledges == total before save.
- [x] **Group units** — collapsible "Link as one unit" expander. Each unit groups 2+
      members; the first bears the whole unit share. Plus "Kids pay nothing" list in
      the same expander — kid shares redistribute to adults with share > 0.
- [x] **Multi-currency UI polish** — "Today's rate" button next to the exchange-rate
      field. Fetches `open.er-api.com/v6/latest/<currency>` (free, no key), computes
      `foreign → PHP` from the PHP sub-rate, shows "as of" line. Cached per session.
      CSP extended in `index.html` for `open.er-api.com`.
- [x] **Abono / pahiram transfers** — new `AbonoSheet.vue`. "Record abono / pahiram"
      link in PeraPage settle header + no-settlements banner. Inserts a pending
      `settlements` row with `from_id`/`to_id`/`amount_centavos`. **Open:** settlements
      schema has no `kind` or `note` column, so abono rows aren't labeled distinctly in
      the list yet. Data session should add a column + move the insert into
      `useSettlements.addAbono(...)` — sheet has a `TODO` note at `handleSave`.
- [x] **Partial attendance** — collapsible "Who was here?" expander with a checkbox
      per member. Flows through every mode's participants list via
      `buildEngineCustomShares()`.
- [x] **Room-based lodging** — "Per room" more-mode. Integer N-rooms input + per-room
      member chips. Each room gets an equal bucket of the total, split equally among
      occupants. Fallback until the full 5d rooms picker lands — caveat text in the sheet.
- [x] **Service charge / tax / tip** — collapsible "Service charge, tax, tip" expander
      with a 3-column grid (svc %, tax %, tip ₱). Applied proportionally to each person's
      subtotal via engine `serviceChargeCentavos` / `taxCentavos` / `tipCentavos`.

## Phase 5g — Desktop layout

CLAUDE.md says desktop is not a priority, but design page 9 exists.
Skip unless you specifically want it before public launch.

- [ ] Media-query breakpoint at 900px
- [ ] Two-column trip view (left: nav + stage tabs, right: content)
- [ ] Keyboard shortcuts (⌘K quick-expense, ⌘/ cheatsheet)
- [ ] Bigger map in Mapa with side sheet for place details

---

## Deferred to Phase 6+

- Receipt OCR language switching (currently English-only via Tesseract; add Filipino)
- AI-assisted settlement suggestion ("looks like everyone's even except…")
- Integration with Filipino ride-hailing (Grab/Angkas) for ride-group auto-import
- Calendar sync (Google Calendar / iCloud) export of itinerary
- Trip templates ("Boracay weekend" starter with pre-filled slots)
- Multi-trip budget rollup (yearly spend by barkada)
- Barkada rankings / stats (who's always late, who always pays first, etc.)

---

## Pre-ship checklist (unchanged — tracked in TODO.md + TODO_PHASE4.md)

- [ ] Re-enable router guard (`src/router/index.js:24`)
- [ ] Re-enable RLS (run `003_policies.sql`; remove `006_disable_rls_dev.sql`)
- [ ] Remove anon auto-sign-in block (`src/boot/auth.ts`)
- [ ] Replace email+password with Google OAuth (design 0a)
- [ ] Account deletion UI (RPC `request_account_deletion` already in `017`)
- [ ] 1 P0 bug: swap `PeraPage.vue:358` inline supabase → `useTrips.lockTrip`
- [ ] 3 touch-target items in ChatPage + MapaPage
