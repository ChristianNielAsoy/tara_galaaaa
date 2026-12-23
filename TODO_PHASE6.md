# Gala — Phase 6 Roadmap

> Read alongside `TODO.md`. This file is for sessions building new features.
> Design reference: `design/project/` (read-only). Check `CLAUDE.md` for hard rules.
> **(data ✅)** = composable + migration already exist. UI can be built immediately.
> **(data ⏳)** = needs new migration first.

Phases 1–4 built the engine and the trip lifecycle.
Phase 5 added push, docs, rooms/rides, and split-engine completeness.
**Phase 6 makes Gala memorable, intelligent, and viral** — the layer that keeps a barkada
coming back trip after trip, and brings new barkadas in through the recap.

Ground rules (same as always):

- ₱0/month — free AI tier (Gemini), on-device alternatives first
- All AI output editable (CLAUDE.md principle)
- Privacy-first on sharing — nothing goes public without explicit opt-in per item

---

## Phase 6a — Trip templates

Opinionated starters for the Pinoy trip canon. "Boracay 3D2N", "Palawan 4D3N",
"Baguio weekend", "Sagada loop", "Siargao chill". New trip creation skips the empty state.

- [x] `trip_templates` table (data ✅) — `024_trip_templates.sql`. slug UNIQUE,
      name_en, name_fil, destination, days (1–30), stage_defaults JSONB, sort_order,
      is_official. Official rows readable by anyone signed in; personal rows (future,
      is_official=FALSE) readable + writable by creator only.
- [x] `trip_template_slots` (data ✅) — same migration. day, arrival_time, title,
      kind CHECK ('travel','meal','stay','activity'), notes, sort_order.
- [x] Seed with 5 starter templates (SQL seed file, not a migration):
      `supabase/seeds/trip_templates.sql` — Boracay 3D2N, Palawan 4D3N, Baguio Weekend,
      Sagada Loop, Siargao Chill. 49 slots total, Taglish copy. Idempotent (UPSERT on slug).
- [x] `start_trip_from_template(template_id, name, starts_on)` SECURITY DEFINER RPC
      (data ✅) — creates trip + owner trip_member + itinerary_days + slots atomically.
      Returns new `trip_id`. Raises `template_not_found` / `starts_on_in_past` / `not_signed_in`.
- [x] `useTripTemplates.ts` composable (data ✅) — `listOfficial()`,
      `startFromTemplate(templateId, name, startsOn)` returning discriminated union.
- [x] Template picker in create-trip sheet: horizontal scroll (snap-x) of cards
      above the empty form in `HomeLayout.vue`. "Start blank" card is always first;
      template cards render with a slug-specific gradient + days chip. Loading
      skeletons while `listOfficial()` runs; cards cached across opens.
- [x] "Start from template" → calls `startFromTemplate(id, name, startsOn)`
      and navigates to `/trip/:id/byahe`. Starts-on date field appears conditionally
      when a template is picked; defaults to today, `min=today`.
      Error handling: `starts_on_in_past` + `template_not_found` + `not_signed_in`
      each map to a distinct inline error.
- [ ] "Save this trip as template (for me)" on TripPage ⋯ menu (personal templates —
      needs an "insert into trip_templates (is_official=FALSE)" helper, deferred)

## Phase 6b — Calendar + rich exports — SHIPPED 2026-12-23

- [x] iCal (.ics) export of itinerary — hand-rolled RFC 5545 in
      `RecapPage.exportIcal()`. One VEVENT per slot with an arrival time;
      DTEND defaults to DTSTART + 90 min when departure time is missing.
      Lines folded at 75 chars; text escaped per spec. Floating local
      datetime (no VTIMEZONE) so calendars interpret in the device TZ.
- [x] "Add to Google Calendar" button — same .ics download (calendar apps
      pick it up via `text/calendar` content type). Both buttons disable
      when no arrival-time slots exist; inline note explains why.
- [x] Recap share card: `src/composables/recap-card.ts` renders a
      1080×1920 PNG on Canvas (araw corner triangle, jeep-red eyebrow,
      2×2 stats grid, members strip, wordmark). RecapPage calls
      `navigator.share({files:[file]})` when `canShare({files})` allows it,
      falls back to download. Papel/jeep/araw colors hard-coded to the
      design tokens so the module stays zero-dep.
- [x] Cover-only PDF one-pager (`RecapPage.exportCoverPdf()`): landscape
      A4, 4-up stats, members line, Gala wordmark footer. Reuses jsPDF.
- [x] Deleted users render as "Former member" in all exports —
      `memberName(id)` falls through to `t('common.formerMember')` when
      the profile has no display_name (CLAUDE.md hard rule 6).

## Phase 6c — AI assistance (optional, opt-in)

Free tier only. Everything is editable. No data leaves the device without consent per use.

- [x] Gemini API free tier (15 req/min / 1M tokens/day). Key in Supabase Secrets
      (`GEMINI_API_KEY`). Called from `supabase/functions/ai_proxy/` — client never
      sees it. Uses `gemini-1.5-flash-latest` (vision-capable; one endpoint covers
      text and image calls).
- [x] `ai_usage` rate-limit table (data ✅) — `025_ai_usage.sql`. Own rows SELECT
      only; service-role INSERTs from the edge function (no client INSERT policy,
      so the counter can't be poisoned).
- [x] Edge function `ai_proxy` (data ✅, deploys with `supabase functions deploy`) —
      dispatches on `{ kind, payload }`. 5 calls / user / trailing hour. Returns
      `{ ok, result?, error?: 'rate_limited' | 'ai_declined' | ... }`.
- [x] `useAI.ts` composable (data ✅) — `settlementHint`, `smartCategory`,
      `describeReceipt`, `callsLeftThisHour`. Local `enabled` flag persisted to
      `localStorage` — opt-in per device per CLAUDE.md.
- [x] User toggle in Ako: "AI assistance" section with switch + live
      "N of 5 AI calls left this hour" from `callsLeftThisHour()` + hint line.
      Refreshes on toggle-on and on mount when already enabled.
- [x] **6c-1 Settlement hints** UI — PeraPage renders a dismissible chip
      above the settlements list when AI is on and there are pending rows.
      Dedupes on pending-set hash so switching to a different trip tab + back
      doesn't burn a quota call. Resolves `from_id`/`to_id` → display names so
      the hint reads "Kuya Boy owes Bea ₱240" not "<uuid> owes <uuid> ₱240".
- [x] **6c-2 Receipt OCR language expansion** — `runOcr` now passes
      `'eng+fil'` when the user's locale is `fil`. Tesseract downloads
      `fil.traineddata` from `tessdata.projectnaptha.com` on first use (already
      in CSP) and the browser caches it. No bundled assets — zero repo size cost.
- [x] **6c-3 Smart category** UI — AddExpenseSheet description `@blur`
      calls `smartCategory(description)` when AI enabled + category empty.
      Pre-selects the chip; a `smart-cat` status line explains "Suggested: {label}.
      Tap a different chip to change." so users notice the AI touched state.
- [x] **6c-4 Describe-this-receipt** UI — "Describe with AI" button appears
      under the OCR status row when a photo is loaded and OCR confidence was
      low/errored (`ocrStatus === 'low' || 'error'`). Sends the blob as data URI
      to `describeReceipt`; fills amount + description only if those fields are
      still empty (never clobbers manual edits).
- [x] Rate-limit server-side (5 calls/user/hour) — enforced in edge fn, not client

## Phase 6d — Cross-trip memory

What a barkada has done together, over time. Pulls people back into the app.

- [x] `useCrossTripMemory.ts` composable (data ✅) — no new tables.
  - `yearlyRollup(barkadaId, year)` → { trip_count, days_away, total_centavos,
    biggest_trip, places_count }. Single Supabase call joining trips + expenses + places + itinerary_days.
  - `openBalanceAcross(profileId, otherProfileId)` → sums pending/paid-not-verified
    settlements across both directions; `net_centavos` positive = first party owes.
  - `tripAwards(tripIds[])` → { biggest_planner, umaabsent, alalay }. Three parallel
    queries over itinerary_slots / slot_checkins / settlements(kind='abono').
  - `onThisDay(profileId, today?)` → trips whose itinerary_days intersect the
    month-day of `today` across any past year. Nostalgia card for Home.
- [x] Barkada yearly rollup UI on BarkadaDetailPage — araw→jeep gradient card
      with trip count, days away, total spent, and a "Biggest trip" chip linking
      to the trip's recap. Fired once at mount after the page is interactive.
- [x] "Open with X" card on Ako — inline aggregation query (not
      `openBalanceAcross` per-pair, which would be N round-trips): one supabase
      call fetches every open settlement involving the current user, groups by
      (other_id, trip_id), nets amounts, sorts by oldest-unpaid. Each row deep-links
      to `/trip/:id/pera`. Red = you owe, green = owed to you.
- [x] Awards row on BarkadaDetailPage — pulls `tripAwards(pastTripIds)` after
      the page is interactive. Hidden when all three awards are null.
- [x] "On this day" card on Home — gradient card with photo icon, past-trip
      name, destination, and i18n-localised "N years ago today" eyebrow.
      Deep-links to the trip's recap.

## Phase 6e — Growth loops

How a new barkada discovers Gala. Opt-in per artifact; nothing public by default.

- [x] **Trip join via QR code** — SHIPPED 2026-12-23. `qrcode@1.5.4` (MIT, ~15KB)
      dynamic-imported from TripPage. Inline SVG renders at 240px in the invite-link
      section of the organizer sheet, next to the copy-link button. Re-renders on
      link regenerate via `watch(currentInviteLink)`. Tinta/papel palette for scan
      contrast. Hint line below.
- [ ] **Invite-a-friend acknowledgment** — blocked on Data. Needs
      `trip_members.invited_by UUID REFERENCES profiles(id)` so we can tell _who_
      brought a new member in. Also needs a one-time "unread acknowledgment" flag
      on the inviter (e.g., `profiles.pending_invite_thanks UUID[]`). Flag to Data.
- [ ] **Public barkada card** — blocked on Data. Needs
      `barkadas.is_public BOOLEAN DEFAULT FALSE` + `barkadas.public_slug UUID
  UNIQUE` + a public-read RLS policy gated on `is_public=TRUE`. UI pattern
      would be: organizer toggle in `BarkadaDetailPage` ⋯ menu, read-only
      `/b/:slug` page rendering barkada name, trip count, member avatars.
- [ ] **Shareable recap URL** — blocked on Data. The share card (6b) covers
      the artifact; the short branded URL needs a `url_shortener` table (slug,
      target_url, created_by, expires_at) + a public resolver edge function.
      Deferred until marketing site exists.

## Phase 6f — Deep offline (pre-cache trip for airplane mode)

Offline queue (4a) handles writes. This phase handles reads for trip-day without signal.

- [ ] Workbox runtime cache strategy for Supabase REST queries scoped to the current trip
- [ ] On trip start (user taps into trip): pre-fetch places, itinerary, members,
      recent chat (last 100), receipt photos (last 20). Store in Cache API.
- [ ] Map tiles: cache the OSM tiles for the trip's bounding box at zoom 10–16
      (bounded; respect OSM tile usage policy — max 250 tiles per trip)
- [ ] Offline chip in App.vue (already exists for writes) extends to reads: shows
      "showing cached data" when fetches fail and cache hits
- [ ] Clear per-trip cache when trip archives

## Phase 6g — Trip cloning + import

Faster start for repeat trips with the same barkada.

- [ ] "Clone this trip" on past trips: copies members, places, itinerary structure
      (not expenses). Prompts for new dates + name.
- [ ] Import itinerary from screenshot — user shares a screenshot of a travel blog or
      Google Doc; OCR extracts place names; user confirms each before adding
- [ ] Import from .ics (reverse of 6b export) — paste calendar file, parse events into slots

---

## Deferred to Phase 7+

- Grab / Angkas integration — partner APIs not available on free tier; revisit if
  they open a consumer API
- Browser extension for booking capture (Agoda/Booking confirmation → auto-add to trip)
- Multi-barkada analytics dashboard (enterprise feature; outside personal-app scope)
- Admin / support tooling — needs a staff auth role and a separate UI; defer until
  the app has enough users to need support
- Payment integration (GCash/Maya/InstaPay deep links so users can tap-to-pay from
  Gala) — interesting but adds financial-services compliance surface; deliberate skip
- Video / voice chat — WebRTC infra cost + moderation burden; Gala stays text-only
- Multi-tenant for travel agencies — out of scope; Gala is a personal app

---

## Pre-ship checklist (carried forward each phase)

- [x] Router guard restored (`src/router/index.js`) — done 2026-12-23
- [x] Anon auto-sign-in removed (`src/boot/auth.ts`) — done 2026-12-23
- [x] Account deletion UI + RPC — done 2026-12-23
- [ ] Re-enable RLS before shipping (`006_disable_rls_dev.sql` is dev-only)
- [ ] Toggle Google OAuth in Supabase Dashboard (manual)
- [ ] Marketing site + public landing (outside this repo)
- [ ] App Store / Play Store listings (if going native via Capacitor)
