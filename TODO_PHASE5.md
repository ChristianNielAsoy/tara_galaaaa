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

- [ ] Generate VAPID keypair; store private key in Supabase Secrets, public in env
- [ ] `push_subscriptions` table (data ⏳) — profile_id, endpoint, keys (p256dh, auth),
  user_agent, created_at. RLS: own rows only. Partial unique index on `endpoint`.
- [ ] Permission flow UI in Ako: "Allow reminders?" switch
  (Notification.requestPermission → store subscription)
- [ ] Service worker push handler in `quasar.config.js` pwa.extendManifestJson
  (Workbox custom route); renders notification with action buttons
- [ ] Edge function `send_push(user_id, title, body, deep_link)` that fetches
  the user's subscriptions and POSTs to each endpoint with web-push-encrypted payload
- [ ] Settings: per-trip mute toggle (write to `trip_members.notifications_muted`,
  data ⏳) — respected by `send_push` before dispatch

## Phase 5b — Push use cases
Each case is a thin wrapper around `send_push`. Build after 5a ships.

- [ ] Payment reminder (ambagan contribution overdue) — `pg_cron` or edge function
  nightly, scoped to active trips
- [ ] Opening-hours warning (planned slot 30min / 1hr / 2hr before close)
  — client-side scheduling via `showTrigger` fallback (slot's `reminder_minutes`)
- [ ] Trip-day alert (trip_alerts row inserted with priority ≥ 5) — DB trigger
  calls `send_push` for all trip members
- [ ] Chat mention (`@name` parsed from chat_messages.body) — mention list column
  added to chat_messages (data ⏳), trigger pushes to each
- [ ] Settlement verified → notify payer (success confirmation)
- [ ] Trip ownership handover proposed → notify new owner

## Phase 5c — Docs vault
Private per-trip file storage for passports, bookings, waivers, QR codes.
CLAUDE.md hard rules 4 + 5 apply: trip-member-only read, never store credentials or PINs.

- [ ] `trip_docs` table (data ⏳) — trip_id, uploaded_by, kind (passport/booking/waiver/
  insurance/other), title, file_path, mime_type, size_bytes, uploaded_at, note
- [ ] Supabase Storage bucket `trip-docs` with RLS matching `trip_docs` row
- [ ] `useTripDocs.ts`: listDocs(tripId), uploadDoc, deleteDoc, getSignedUrl
- [ ] New page `src/pages/trip/DocsPage.vue` under TripLayout (new tab or under ⋯ menu)
- [ ] Upload sheet: kind chips + file picker + title + optional note. Compress images
  (reuse canvas compression from receipts); PDFs passed through
- [ ] Doc list: grouped by kind, thumbnail for images, generic icon for PDFs
- [ ] Open via signed URL (short expiry); never hard-link
- [ ] Soft delete + 10s undo
- [ ] Caveat banner: "Don't upload passwords, PINs, or card numbers"

## Phase 5d — Room assignments
Who sleeps where. Small feature, big peace-of-mind.

- [ ] `trip_rooms` table (data ⏳) — trip_id, label (e.g. "Villa A, Room 1"),
  capacity, notes, sort_order
- [ ] `trip_room_assignments` table (data ⏳) — room_id, profile_id (nullable for
  "placeholder" names), UNIQUE (room_id, profile_id)
- [ ] `useRooms.ts`: listRooms, addRoom, assignMember, unassignMember
- [ ] UI in PlanStage (new section "Rooms") or new sheet from ⋯ Trip menu
- [ ] Member picker with "unassigned" chip showing who hasn't been placed
- [ ] Capacity warning when room overfull

## Phase 5e — Ride groups
Who rides with whom. Same shape as rooms but with vehicle metadata.

- [ ] `trip_rides` table (data ⏳) — trip_id, label (e.g. "Van 1", "Kuya Boy's car"),
  driver_profile_id (nullable), capacity, departure_time, notes
- [ ] `trip_ride_assignments` table (data ⏳) — ride_id, profile_id
- [ ] `useRides.ts`: same pattern as useRooms
- [ ] UI in PlanStage or Go-stage (TodayPage shows "Your ride: Van 1, leaves 7:00AM")
- [ ] Driver badge; passenger count vs capacity

## Phase 5f — Split engine completeness (UI only)
Engine already supports these per `src/engine/`. Just UIs.

- [ ] **Per-item split** (engine ✅ `mode: 'item'`) — AddExpenseSheet gets a "line items"
  mode: add rows with description + amount, assign each to members (chips). Engine
  computes shares per line, sums per person.
- [ ] **Exclusion split** (engine ✅ `mode: 'exclusion'`) — per-item: "skip these people"
  list; overflow goes to `spread` or `partner` (couple linking)
- [ ] **Pasalo mode** (engine ✅ `mode: 'kontri'`) — voluntary pledges with running total;
  shows "₱X of ₱Y pledged" bar
- [ ] **Group units** — couple/family linking in AddExpenseSheet: picker that marks
  two or more members as one unit; kids pay 0. Engine takes `groupUnits: [[id, id], ...]`
- [ ] **Multi-currency UI polish** (engine ✅ foreign currency + rate) — currency row
  already in AddExpenseSheet; add rate-of-day hint (free FX source TBD) and settlement
  display in trip currency
- [ ] **Abono / pahiram transfers** (not expenses) — new sheet: "I lent someone money"
  → creates a settlement directly without an expense. Appears in Pera settlements list.
- [ ] **Partial attendance** (engine ✅ per-day filtering) — expense sheet gets
  "who was here for this?" picker that defaults to trip members but can exclude
  people who weren't present
- [ ] **Room-based lodging** — split lodging expense by room-count instead of head-count;
  uses Phase 5d room data
- [ ] **Service charge / tax / tip** (engine ✅ proportional add-on) — three number
  fields in AddExpenseSheet "add-on" expander; applies proportionally to each person's
  items (not a flat split)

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
