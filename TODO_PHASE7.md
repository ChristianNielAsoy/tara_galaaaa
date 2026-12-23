# Gala — Phase 7 Roadmap

> Read alongside `TODO.md`. This file is for sessions preparing Gala for public launch.
> Design reference: `design/project/` (read-only). Check `CLAUDE.md` for hard rules.
> **(data ✅)** = composable + migration already exist. UI can be built immediately.
> **(data ⏳)** = needs new migration first.

Phases 1–6 built everything the app does. **Phase 7 ships it.** Hardening, legal,
performance, native wrapper, and the carry-forward power-user features (deep offline
reads, trip cloning, itinerary import) that were deliberately deferred.

Ground rules (unchanged):

- ₱0/month — free tiers for analytics, crash reporting, OAuth, hosting
- Privacy-first — nothing leaves the device without opt-in; no third-party tracking
- No new hard dependencies without an approved free fallback

---

## Phase 7a — Pre-launch hardening (blockers for public deployment)

- [x] **Re-enable RLS** (data ✅) — `026_reenable_rls.sql` idempotently
      `ALTER TABLE … ENABLE ROW LEVEL SECURITY` for every table from phases 1–6.
      Added to `000_run_all.sql` at the end. `006_disable_rls_dev.sql` fenced
      with a "DO NOT APPLY TO PRODUCTION" header and intentionally excluded
      from the master runner. Dev workflow: run 006 after a clean install for
      anon-only local testing; re-run 026 to re-harden.
- [ ] **Google OAuth** — flip the toggle in Supabase Dashboard → Auth → Providers → Google.
      Add client ID + secret from Google Cloud Console. Code is already wired (design 0a).
- [ ] **Facebook OAuth** — same as Google if we want the design's full Gala 0 experience.
      Verify Supabase has a free-tier Facebook provider.
- [x] **Security headers** (ui ✅) — `public/_headers` (Cloudflare Pages / Netlify) +
      `vercel.json` (Vercel) ship CSP + X-Frame-Options DENY + X-Content-Type-Options +
      Referrer-Policy strict-origin-when-cross-origin + Permissions-Policy (camera=self,
      geolocation=self, no interest-cohort / browsing-topics) + HSTS 1y. CSP mirrors the
      index.html meta and adds `accounts.google.com` script + frame + connect, Facebook
      frame. sw.js served `no-cache`; `/assets/*` immutable 1y.
- [ ] **Bundle perf** (ui partial) — tooling in place: `.size-limit.js` with 4 budgets
      (app shell 180KB / CSS 45KB / TripPage 80KB / PeraPage 90KB — gzipped), `npm run
  bundle:check` + `npm run size:check` scripts, dev deps `vite-bundle-visualizer` +
      `size-limit` + `@size-limit/file`. **Baseline not yet run** — run `npm install &&
  npm run build && npm run size:check` after this session and tune the budgets with
      real numbers. Current status assumes Leaflet, Tesseract, jsPDF, qrcode, marked are
      all dynamic-imported (verified by grep).
- [ ] **Lighthouse pass** — pending first production build. Target: trip page, home page, splash.
- [x] **Service worker versioning** (ui ✅) — `cleanupOutdatedCaches: true` + `skipWaiting:
  true` + `clientsClaim: true` in `extendPWAGenerateSWOptions`. Plus 5 runtime caches:
      Supabase REST+Storage NetworkFirst (4s timeout, 24h, cap 400); OSM tiles CacheFirst
      (1w, cap 500); Google Fonts css StaleWhileRevalidate; Google Fonts webfonts CacheFirst
      1y cap 30; tessdata CacheFirst 90d cap 10.
- [x] **Error boundary** (ui ✅) — `src/components/ErrorBoundary.vue` uses Vue's
      `onErrorCaptured`; wrapped around `<router-view>` in App.vue. Shows friendly screen +
      "Try again" (replaces current route) + mailto report link + dev-only expandable
      stack trace. All strings via i18n (`errorBoundary.*`).

## Phase 7b — Legal + compliance

- [x] **Privacy policy** page `/privacy` (ui ✅) — `PrivacyPage.vue` wraps shared
      `LegalPage.vue` that dynamic-imports `marked@^14.1.3` (so the parser stays out of
      first-paint) and renders bundled markdown from `src/content/privacy.{en,fil}.md`.
      Mirrors CLAUDE.md hard rules 4–6 (private to group, only receiving details stored,
      location opt-in auto-stops, account deletion balance-open guard). Footer cross-links
      to Terms.
- [x] **Terms of service** page `/terms` (ui ✅) — `TermsPage.vue` same shared wrapper
      as Privacy. EN + FIL in `src/content/terms.{en,fil}.md`. Covers personal-use scope,
      "no money moves through Gala," "we don't mediate disputes," acceptable use,
      free-tier guarantee for existing users. Footer cross-links to Privacy.
- [ ] **Cookie consent** — minimal banner only if analytics (7c) uses cookies.
      Plausible/Umami don't require consent; skip entirely if we pick one of those.
- [x] **Data export RPC** (data ✅) — `028_export_data.sql` SECURITY DEFINER
      `export_my_data()` returns a `schema_version=1` JSONB blob covering profile
  - handles + every active trip (members, places, itinerary, expenses,
    settlements, polls, tasks, ambagan, checkins, chat, docs metadata,
    rooms/rides) + own push_subscriptions + own ai_usage. `useProfile.exportMyData()`
    returns stringified JSON for the Ako "Export my data" button. UI session: wrap
    in Blob + download anchor, filename `gala-export-YYYY-MM-DD.json`.
- [x] **Account deletion UX pass** (ui ✅) — AkoPage delete-sheet balance-open error
      now renders a tap-to-navigate list of blocking trips (reuses the `openBalances` list
      already loaded on mount — single source of truth, no extra round-trip). Each row
      deep-links to `/trip/:id/pera`. Falls back to "Go home" if the list is empty.
- [x] **Top-level Export my data button** (ui ✅) — AkoPage "Export my data" section
      calls `useProfile.exportMyData()` → Blob → download `gala-export-YYYY-MM-DD.json`.
      Loading state + typed error message. Server RPC does the aggregation (profile +
      handles + every active trip bundle + push_subscriptions + ai_usage).
- [ ] **Store listings** (App Store + Play Store) require: privacy nutrition labels,
      data deletion URL (we have `/ako` → delete), support URL, EULA. Scaffold a `/legal`
      landing page.

## Phase 7c — Analytics + crash reporting (privacy-respecting)

- [ ] **Analytics**: pick one of Plausible (self-host free, €9/mo managed) or Umami
      (self-host free, €19/mo managed). Self-host on free Oracle Cloud VM or skip until
      we have real usage.
- [ ] Events to track (no PII, no user ID): trip_created, expense_added, settlement_verified,
      template_used, share_card_exported. That's enough for "is the app being used?"
- [ ] **Crash reporting**: Sentry free tier (5K events/month) OR GlitchTip (self-host).
      Scrub sensitive fields before send. Confirm no PII leaks.
- [ ] **No tracking SDKs** — no FB Pixel, no GA, no Mixpanel. CLAUDE.md spirit.

## Phase 7d — Deep offline reads (Phase 6f carried forward)

Offline queue (4a) handles writes. This handles reads for trip-day without signal.

- [x] Workbox runtime cache for Supabase REST + Storage (ui ✅) — NetworkFirst with 4s
      timeout, 24h expiration, cap 400 entries, cacheName `gala-trip-data`. Lives in
      `quasar.config.js` `extendPWAGenerateSWOptions`.
- [x] On trip open, pre-fetch places/itinerary/members/recent chat (100)/docs (20)/
      expenses (50) via `useTripPrecache.preCacheTrip(tripId)` fired from TripPage.vue
      `onMounted`. Fire-and-forget; dedupes per session.
- [x] Map tiles cached CacheFirst (ui ✅) — `warmOsmTiles(lat, lon)` pre-fetches up to
      48 tiles around a trip center at zoom 11 + 13 (well under OSM's 250-tile courtesy
      limit). Workbox CacheFirst keeps up to 500 OSM tiles for 1 week in cache
      `gala-osm-tiles`. NOTE: `warmOsmTiles` is exported but not yet called — MapaPage
      should invoke it once the trip's primary coordinate is known.
- [x] Offline chip gains third variant (ui ✅) — App.vue `cachedOnly` computed fires when
      `!isOnline && !hasPending && path startsWith /trip/`. Shows dagat-bg pill with
      `cloud_download` icon (no spin) and `offline.cached` label.
- [ ] Clear per-trip cache when trip archives or deletes — pending; needs a SW
      message channel from `useTrips.archiveTrip` / `deleteTrip`. Low priority since the
      24h expiration naturally reaps stale entries.

## Phase 7e — Trip cloning + import (Phase 6g carried forward)

- [x] **Clone this trip** (data ✅ + ui ✅) — data: `027_clone_trip.sql` + typed RPC.
      UI: `src/components/CloneTripSheet.vue` (name + starts-on, min=today, maps every
      typed error to localised copy, navigates to new trip on success) wired into
      RecapPage's new "Loop it back" section at the bottom. Next pass can also surface
      it in the TripPage ⋯ menu for completed/archived trips.
- [ ] **Import itinerary from screenshot** — scaffolding deferred; needs AI side to
      add `useAI.extractItinerary(imageBlob)` (Gemini vision prompt + schema). Tesseract
      is already bundled + CSP-allowed, but by itself it just extracts text — the
      structured "place + time" extraction is the AI step.
- [x] **Import from .ics** (ui ✅) — `src/composables/parseIcs.ts` hand-rolled RFC 5545
      parser (~130 lines, zero new deps — handles line unfolding, DTSTART/DTEND VALUE=DATE
  - UTC Z, SUMMARY/LOCATION/DESCRIPTION with escape decoding). `src/components/
    ImportIcsSheet.vue` provides upload + paste input, per-event editable checklist
    before commit, and `emits('imported', ParsedIcsEvent[])`. **Not yet wired into
    PlanStage** — next UI pass: add an "Import" button near Add Day and consume the
    `imported` event by calling `usePlan.addSlot()` for each picked event.

## Phase 7f — Native wrapper via Capacitor

Only if we actually want iOS/Android store listings. PWA alone is enough for the Filipino
market (Android install prompt works well). Decide before investing here.

- [ ] `@capacitor/core` + `@capacitor/ios` + `@capacitor/android` (MIT, free)
- [ ] Capacitor config: app ID, name, splash, icons (reuse PWA assets)
- [ ] **Native push** replaces Web Push on iOS where Web Push is weak
      (Capacitor push plugin uses APNS/FCM — cost consideration: FCM free, APNS free with Apple Dev account $99/yr)
- [ ] **Native file picker** for docs vault — better UX than browser input
- [ ] **Deep linking** via custom scheme `gala://` — chat deep-links work on native
- [ ] **Hardware back button** (Android) — correct nav stack behavior
- [ ] Build pipelines: GitHub Actions → signed .apk / .ipa artifacts
- [ ] Store listings: screenshots (take from the PWA), descriptions in English + Filipino,
      privacy nutrition labels (populate from 7b privacy policy)

## Phase 7g — Marketing site + launch assets (outside this repo)

The app's marketing site lives in a separate repo (SvelteKit/Astro static site on Cloudflare
Pages free tier). Linked here so we don't forget it exists.

- [ ] Landing page: hero, three-step "how it works", trust signals (₱0/month, no ads,
      private), screenshot carousel, CTA to install PWA / download app
- [ ] Demo trip — read-only shareable URL showing a sample Gala trip so prospects can
      click through without signing up
- [ ] Press kit: wordmark, screenshots, one-paragraph description in EN + FIL
- [ ] Changelog page — pull from git tags
- [ ] /support page with contact email + response SLA

---

## Deferred to Phase 8+ (deliberate skips, each with reason)

- **Payment deep links** (GCash/Maya/InstaPay tap-to-pay from Gala) — would require
  compliance review and partner permission for each. Users can still copy the receiving
  number manually. Revisit if partners open consumer APIs.
- **Grab / Angkas** — same partner-API gating as above.
- **Community-submitted templates** — needs a moderation pipeline + reporting tools.
  Officially-curated 5 templates (6a) are enough for launch.
- **Regional languages** (Bisaya, Ilocano, Hiligaynon) — `vue-i18n` supports it, but
  translating the full key set + QA is a project of its own. Taglish + English cover
  ~90% of urban barkadas.
- **Admin / support tooling** — don't build until the inbox needs it.
- **Browser extension** for booking capture — nice-to-have; parser work is non-trivial.
- **Multi-tenant** for travel agencies — out of scope; Gala is a personal app.
- **Video / voice chat** — WebRTC infra cost + moderation burden; Gala stays text-only.

---

## Pre-ship master checklist

Everything here must be green before public launch:

- [x] RLS enabled (7a) — `026_reenable_rls.sql`
- [ ] Google + Facebook OAuth live (7a)
- [ ] CSP + security headers deployed (7a)
- [ ] Lighthouse PWA 100, Perf ≥90, A11y ≥95 (7a)
- [ ] Privacy policy + ToS published (7b)
- [ ] Account deletion resolves balance-open UX (7b)
- [ ] Analytics (optional) or confirmed skip (7c)
- [ ] Crash reporting scrubs PII (7c)
- [ ] Marketing site live + linked from app (7g)
- [ ] App Store / Play Store listings approved (7f) — only if going native

## What stays in the app repo vs moves out

- Stays: 7a, 7b, 7c (instrumentation), 7d, 7e, 7f (Capacitor config only, native folders)
- Moves out: 7g (separate marketing repo), signed build artifacts (CI), press kit
