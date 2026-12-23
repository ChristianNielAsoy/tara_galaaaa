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

- [ ] `trip_templates` table (data ⏳) — id, slug, name_en, name_fil, destination, days,
  stage_defaults JSONB (default category budget splits), sort_order
- [ ] `trip_template_slots` (data ⏳) — template_id, day, arrival_time, title, kind
  (travel/meal/stay/activity), notes
- [ ] Seed with 5 starter templates (SQL seed file, not a migration — easier to iterate)
- [ ] Template picker in create-trip sheet: horizontal scroll of cards with cover gradient
- [ ] "Start from template" → prefills destination, creates day rows + slots in one RPC
- [ ] "Save this trip as template (for me)" on TripPage ⋯ menu (personal templates)

## Phase 6b — Calendar + rich exports
Trips leave the app so friends who aren't on Gala yet see what they missed.

- [ ] iCal (.ics) export of itinerary — per-day events with places + times. No new dep;
  write by hand (RFC 5545 is small).
- [ ] "Add to Google Calendar" link using data-URI .ics download
- [ ] Recap share card: generates a 1080×1920 PNG (via Canvas) with cover + top stats
  + Gala wordmark. Uses `navigator.share` on mobile, falls back to download.
- [ ] Recap PDF already in 4e via jsPDF — add a landscape "cover-only" one-pager option
  for social sharing (small file, shareable to Messenger/IG story)
- [ ] All exports respect account-deletion state (CLAUDE.md hard rule 6 — deleted users
  render as "Former member" in exports too)

## Phase 6c — AI assistance (optional, opt-in)
Free tier only. Everything is editable. No data leaves the device without consent per use.

- [ ] Gemini API free tier — confirm quota (currently 15 req/min / 1M tokens/day / free).
  Store key in Supabase Secrets; call via edge function so the client never sees it.
- [ ] User toggle in Ako: "AI assistance" (off by default)
- [ ] **6c-1 Settlement hints** — "Everyone's even except Kuya Boy owes Bea ₱240.
  Settle now?" Compute in-engine; AI only phrases it. Button to auto-create the settlement.
- [ ] **6c-2 Receipt OCR language expansion** — add Filipino traineddata to Tesseract
  (bundled local file, no API). Detect language on upload; fall back to English.
- [ ] **6c-3 Smart category** — on expense save, suggest category from description
  ("Jollibee Palawan" → food). Chip pre-selected, user can tap different.
- [ ] **6c-4 Describe-this-receipt** — camera button on receipt → AI extracts description
  + amount candidates (uses Gemini vision free tier if OCR fails)
- [ ] Rate-limit client-side (5 calls/user/hour) so free quota survives a popular trip

## Phase 6d — Cross-trip memory
What a barkada has done together, over time. Pulls people back into the app.

- [ ] Barkada yearly rollup — "Barkada ni Juan 2026: 4 trips, 12 days away, ₱148K total"
  on BarkadaDetailPage. Computed from `trips` + `expenses`, no new table.
- [ ] Running tab between two people — settlements that never resolved across trips
  show on a new "Open with X" card on Ako (e.g., "Bea still owes you ₱240 from
  Boracay 2024"). No new table — it's a filter over existing settlements.
- [ ] Trip-across-trip awards — "Biggest planner" (most slots created), "Pambansang
  umaabsent" (lowest check-in rate), "Alalay of the year" (most abonos). Barkada-level.
- [ ] "On this day" nostalgia card on Home — if today matches a past trip's date range,
  show a card linking into that trip's recap. Local computation only.

## Phase 6e — Growth loops
How a new barkada discovers Gala. Opt-in per artifact; nothing public by default.

- [ ] Shareable recap card (6b) with a short branded URL — recipient taps → lands on
  marketing site (not in this repo) with "Start your own trip" CTA
- [ ] Invite-a-friend: when a guest joins a trip and signs up for a real account,
  the inviter gets a non-monetary acknowledgment ("You brought Bea into Gala — salamat!")
- [ ] Public barkada card (opt-in per barkada): a one-page URL showing barkada name +
  trip count + member avatars. Owner toggles it; URL is unguessable (UUID slug).
- [ ] Trip join via QR code on-screen (today it's a text invite link) — QR lib
  (`qrcode` MIT, ~15KB). SVG rendered inline, no image upload.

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
