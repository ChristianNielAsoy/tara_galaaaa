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

- [ ] **Re-enable RLS** — the last "Active dev shortcut" in TODO.md. Re-run
  `supabase/migrations/003_policies.sql` + `007_fix_trigger.sql`. Delete or rename
  `006_disable_rls_dev.sql` with a `DO_NOT_RUN_IN_PROD` prefix.
- [ ] **Google OAuth** — flip the toggle in Supabase Dashboard → Auth → Providers → Google.
  Add client ID + secret from Google Cloud Console. Code is already wired (design 0a).
- [ ] **Facebook OAuth** — same as Google if we want the design's full Gala 0 experience.
  Verify Supabase has a free-tier Facebook provider.
- [ ] **Security headers** — add CSP, X-Frame-Options, X-Content-Type-Options,
  Referrer-Policy via hosting (Vercel/Cloudflare) `_headers` or `vercel.json`.
  CSP already covers OSM + Overpass + open.er-api.com — add Google OAuth domains.
- [ ] **Bundle perf** — run `quasar build` + `vite-bundle-visualizer`. Target <500KB JS
  for first-paint route. Lazy-load Leaflet, Tesseract, jsPDF, Chart libs (already
  dynamic-imported but audit again). Set up CI budget check.
- [ ] **Lighthouse pass** — PWA: 100, Performance ≥90, Accessibility ≥95, Best Practices ≥95.
  Fix anything that drops below. Target: trip page, home page, splash.
- [ ] **Service worker versioning** — Workbox bump on every deploy; clear old caches.
  `cleanupOutdatedCaches: true` in `generateSW` options.
- [ ] **Error boundary** — top-level `<ErrorBoundary>` in App.vue catches render errors
  and shows a friendly "Something went wrong — retry?" screen with a report link.

## Phase 7b — Legal + compliance

- [ ] **Privacy policy** page (`/privacy`) under AuthLayout — reads from a static Markdown
  file; versioned via git. Reflects CLAUDE.md hard rules 4–6 (private to group, only
  receiving details stored, location opt-in auto-stops, account deletion blocked
  while balance open).
- [ ] **Terms of service** page (`/terms`) — short, Filipino-English dual language,
  covers "personal use", "no money moves through Gala", "we don't resolve disputes".
- [ ] **Cookie consent** — minimal banner only if analytics (7c) uses cookies.
  Plausible/Umami don't require consent; skip entirely if we pick one of those.
- [ ] **Data export polish** — Phase 4e shipped JSON + CSV. Add a top-level
  "Export my data" in Ako (not just trip-level recap) that dumps the full user record +
  every trip + every settlement they're on. CLAUDE.md hard rule 6.
- [ ] **Account deletion UX pass** — current flow refuses with `balance_open` error.
  Add a "Resolve balance" deep-link into each blocking trip. Exit interview optional.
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

- [ ] Workbox runtime cache for Supabase REST queries scoped to current trip
- [ ] On trip open, pre-fetch: places, itinerary, members, recent chat (last 100),
  receipt photos (last 20). Store in Cache API.
- [ ] Map tiles: cache OSM tiles for trip bounding box at zoom 10–16
  (bounded; respect OSM tile usage policy — max 250 tiles per trip)
- [ ] Offline chip (already exists for writes) extends to reads — "showing cached data"
  when fetches fail and cache hits
- [ ] Clear per-trip cache when trip archives or deletes

## Phase 7e — Trip cloning + import (Phase 6g carried forward)

- [ ] **Clone this trip** on past trips: copies members, places, itinerary structure
  (not expenses). Prompts for new dates + name. Reuses `start_trip_from_template` RPC
  pattern — add `clone_trip(trip_id, new_name, starts_on)` SECURITY DEFINER RPC.
- [ ] **Import itinerary from screenshot** — user shares a screenshot of a travel blog
  or Google Doc; Tesseract + Gemini vision (6c already wired) extracts place names;
  user confirms each before adding.
- [ ] **Import from .ics** — reverse of 6b export. Paste calendar file into a text area
  or upload .ics; parse events into itinerary slots. No new dep (RFC 5545 parser ~200 lines).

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

- [ ] RLS enabled (7a)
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
