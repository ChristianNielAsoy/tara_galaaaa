# Gala — design handoff brief

Last updated: 2026-12-24
For: Claude Design (and anyone else proposing design work)
Repo: branch `main`

## TL;DR of current state

- **27 Vue pages exist**; 20 are "built" (real markup, real composable wiring, 300–3300 lines each). 7 are stubs or placeholders.
- **The fidelity gap is the actual problem.** Pages like [src/pages/home/HomePage.vue](src/pages/home/HomePage.vue) (306 lines) and [src/pages/trip/TripPage.vue](src/pages/trip/TripPage.vue) (1775 lines) render real data but look almost nothing like `Gala 1 - Home - Join.dc.html` or `Gala 2 - Decide.dc.html`. The organizer's screenshot from Dec 23 shows minimal Quasar defaults where the mock shows a dense, branded layout.
- **13 `.dc.html` design files exist** — each is a *group* of screens (e.g. `Gala 6 - Money.dc.html` holds all Money screens), not a single screen. The real screen count across all groups is closer to 90.
- **Logic layer is deep and stable.** 27 composables, 25+ engine modules (pure TS, 68 unit tests), 6 RPCs, 51 tables with RLS. Designs must respect these contracts — they won't be rewritten to fit mocks.

## What's built and live (don't re-propose, do redesign to match mocks)

| Page file | Lines | Maps to design group | Fidelity vs mock |
|---|---|---|---|
| [home/HomePage.vue](src/pages/home/HomePage.vue) | 306 | Gala 1 Home & Join | **Low** — functional, visually minimal |
| [home/BarkadaPage.vue](src/pages/home/BarkadaPage.vue) | 503 | Gala 1 | **Low–medium** |
| [home/BarkadaDetailPage.vue](src/pages/home/BarkadaDetailPage.vue) | 835 | Gala 1 | Medium |
| [home/InboxPage.vue](src/pages/home/InboxPage.vue) | 6 | Gala 1 (Inbox) | **Stub — needs full design** |
| [home/AkoPage.vue](src/pages/home/AkoPage.vue) | 1665 | Gala 8 Ako | Medium — all features built, layout off |
| [trip/TripPage.vue](src/pages/trip/TripPage.vue) | 1775 | Gala 2/3/4 (stage shell) | **Low** — screenshot shows gap |
| [trip/TodayPage.vue](src/pages/trip/TodayPage.vue) | 821 | Gala 5 Go | Medium |
| [trip/ChatPage.vue](src/pages/trip/ChatPage.vue) | 1415 | Gala 5 (chat) | Medium |
| [trip/PeraPage.vue](src/pages/trip/PeraPage.vue) | 1168 | Gala 6 Money | **Low–medium** |
| [trip/RecapPage.vue](src/pages/trip/RecapPage.vue) | 1362 | Gala 7 Settle & Recap | Medium |
| [trip/DocsPage.vue](src/pages/trip/DocsPage.vue) | 883 | Gala 3 Plan (docs vault) | Medium |
| [trip/MapaPage.vue](src/pages/trip/MapaPage.vue) | 1253 | Gala 5 (map) · Directions | Medium — Leaflet stack to be replaced with MapLibre (planned) |
| [trip/MapaPageV2.vue](src/pages/trip/MapaPageV2.vue) | 1617 | same | Experimental |
| [JoinPage.vue](src/pages/JoinPage.vue) | 433 | Gala 1 (Join) | Medium |
| [auth/SignInPage.vue](src/pages/auth/SignInPage.vue) | 771 | Gala 0 First Run | Medium |
| [auth/VerifyPage.vue](src/pages/auth/VerifyPage.vue) | 216 | Gala 0 | Medium |
| [auth/ProfileSetupPage.vue](src/pages/auth/ProfileSetupPage.vue) | 152 | Gala 0 | Medium |
| [legal/LegalPage.vue](src/pages/legal/LegalPage.vue) | 223 | (none; required for app store) | Low |

**Stage subpages (inside TripPage):** [DecideStage.vue](src/components/stage/DecideStage.vue) (1037), [PlanStage.vue](src/components/stage/PlanStage.vue) (1371), [CollectStage.vue](src/components/stage/CollectStage.vue) (585), [RoomsSection.vue](src/components/stage/RoomsSection.vue) (506), [RidesSection.vue](src/components/stage/RidesSection.vue) (592) — all built, all need visual rework to match mocks.

## What's stub or missing

| File | Status | Notes |
|---|---|---|
| [home/InboxPage.vue](src/pages/home/InboxPage.vue) | 6 lines placeholder | No design yet in `.dc.html` either — flagged in `DESIGN_GAPS.md` |
| [legal/PrivacyPage.vue](src/pages/legal/PrivacyPage.vue), [TermsPage.vue](src/pages/legal/TermsPage.vue) | 7 lines each | Static content needed |
| [trip/MapaRoute.vue](src/pages/trip/MapaRoute.vue) | 25 lines | Covered by Directions export anyway |
| [layouts/MainLayout.vue](src/layouts/MainLayout.vue), [AuthLayout.vue](src/layouts/AuthLayout.vue) | Legacy / minimal | Live layouts are [HomeLayout.vue](src/layouts/HomeLayout.vue) and [TripLayout.vue](src/layouts/TripLayout.vue) |

## Logic contracts designs must respect

Design proposals that violate these will be rejected.

### Data model (full list in [supabase/schema/03_tables.sql](supabase/schema/03_tables.sql))
- **Money is integer centavos.** Every amount field is `BIGINT`, never float. Design any number display from this.
- **Trips have a `stage`** enum: `decide · plan · collect · go · settle · recap · archived`. Designs for a stage must consider that stage's data shape.
- **Solo mode is planned.** Pages that assume ≥2 members must handle `trips.mode = 'solo'` when it lands (see the solo-mode plan file).
- **Soft deletes.** `expenses.is_deleted`, `trips.archived_at`. Lists must handle the "restore" UX, not just show/hide.
- **Guests exist.** `trip_members.profile_id` can be NULL for guests pre-upgrade. Avatars/headers must handle that.
- **Audit log is append-only.** Every "Bakit?" button reads `audit_log` — design the reveal interaction.
- **Role is one of** `owner · co-organizer · member · guest`. (Note hyphen in `co-organizer` — enforced by DB CHECK.)

### Composables available ([src/composables/](src/composables/))
Don't propose re-fetching strategies — these already own the realtime wiring:
`useTrips · useExpenses · useSettlements · useMembers · usePocket · useRooms · useRides · usePlan · useChat · useAuditLog · useAlerts · useDecide · useProfile · useBarkadas · useLocation · useLocationShare · useCheckins · useCrossTripMemory · useTripTemplates · useTripCloning · useCurrency · useOfflineMaps · usePush · useAI`

### Engine ([src/engine/](src/engine/), pure TS, 68 unit tests)
Split modes: `equal · custom · weighted · item · libre · exclusion`. These combine inside a single bill via [mixedBill.ts](src/engine/mixedBill.ts). The design must respect the "one bill, many rules" contract from `CLAUDE.md` — no new split modes without an engine extension.

Also: [balance.ts](src/engine/balance.ts) (greedy min-transfers), [round.ts](src/engine/round.ts) (none / ₱1 / ₱5 with named absorber), [discount.ts](src/engine/discount.ts) (senior/PWD only on that member's share), [notifyRules.ts](src/engine/notifyRules.ts), [mentions.ts](src/engine/mentions.ts), [catchUp.ts](src/engine/catchUp.ts), [shareText.ts](src/engine/shareText.ts), maps engine (`clusterPlaces`, `suggestOrder`, `openNow`, `shouldSendLocation`, `legQuota`, `directionsLink`).

### RPCs ([supabase/schema/06_rpc.sql](supabase/schema/06_rpc.sql))
- `get_trip_preview(token)` — anon can preview a trip before joining
- `request_account_deletion()` — blocked if open balance exists
- `start_trip_from_template(template_id, name, starts_on)`
- `clone_trip(source_id, new_name, starts_on)`
- `export_my_data()` — JSON + CSV bundle
- `gala_dispatch_payment_reminders()` — scheduled

### Hard rules from CLAUDE.md
- ₱0/month. **No paid APIs.** Maps = Leaflet/MapLibre + OSM. AI = free tier.
- Store **only receiving details** (GCash/Maya handles, QR). Never card numbers, PINs, passwords.
- Location is **opt-in per trip, auto-stops at trip end**, zero history after.
- Offline-friendly on trip-day screens (writes queue, sync later).
- i18n via vue-i18n from day one — Taglish labels stay verbatim.
- Accessibility: real `<button>` / `<a>` / `<label>`, 44px targets, 4.5:1 contrast, visible focus, reduced-motion respected.

## Design tokens already in code ([src/css/quasar.variables.scss](src/css/quasar.variables.scss))

**Don't re-propose the palette** — it's locked. These must be referenced:
- `#C8402F` Jeep (primary)
- `#F2B21B` Araw (accent / current)
- `#2E8B57` Dahon (paid fills; `#1F6B43` for small text, `#267A4C` for white-on-green badges)
- `#2A6FBF` Dagat (info)
- `#22201C` Tinta (text)
- `#FBF7EE` Papel (background)
- Inactive tab label: `#6B6458` (never `#9A9182`)

Fonts: Bricolage Grotesque (titles), Figtree (UI), IBM Plex Mono (money). Icons: Material Symbols Rounded.

Direction 3a: "Jeepney energy for the trip. Receipt-calm for the money."

## The actual fidelity gap

The organizer flagged Dec 23 that `TripPage.vue` opening Tagaytay "is not the UI the mock shows." The pattern repeats on Home, Pera, Decide. Pages are feature-complete behind the scenes but render near-default Quasar chrome.

**The gap is not functionality. It's visual density, layout, and the Taglish-forward copy from the mocks.**

## What Claude Design should propose

Something that answers these, in whatever order makes sense:

1. **Export format.** PNG per screen? PDF per group? Figma-style annotations? The current `.dc.html` files are not easily consumable at a screen-by-screen level.
2. **Granularity.** One image per screen (closer to 90 images) or one sheet per group (13)? We need per-screen for a Claude Code UI session to work from.
3. **Inventory artifact.** A `SCREEN_INVENTORY.md` at repo root listing every screen with: ID (e.g. `1a`, `6ac`), one-line purpose, current built-file path if any, fidelity verdict, priority (P0/P1/P2).
4. **Priority order.** Which 10 screens, rebuilt to mock fidelity, would make the biggest perceptual difference? (Home, TripPage shell, PeraPage, and Decide are our hunch — confirm.)
5. **What NOT to redesign.** Explicit list of screens where the current build is close enough to ship as-is.

## Reference files

- [CLAUDE.md](CLAUDE.md) — project bible (hard rules, stack, split logic, accessibility)
- [design/project/uploads/Gala_Design_Brief.md](design/project/uploads/Gala_Design_Brief.md) — original product doc + Dec 17 addendum
- [UX_AUDIT.md](UX_AUDIT.md) — build rules from the Dec 17 audit
- [DESIGN_GAPS.md](DESIGN_GAPS.md) — old screen gap list
- [USER_STORIES.md](USER_STORIES.md) — 6 end-to-end journeys with "what's real / what's not"
- [supabase/schema/README.md](supabase/schema/README.md) — how the DB is set up
- [TODO.md](TODO.md) + [TODO_BUGS.md](TODO_BUGS.md) + [TODO_PHASE3.md](TODO_PHASE3.md) — current task queues
