# Gala

Personal installable web app (PWA, phone-first) for Filipino friend groups (barkada) to plan a trip and split costs:
decide → plan → collect → travel → spend → settle → remember.
Gala only RECORDS who paid what. No money moves through the app (GCash / Maya / bank / cash happen outside).

## Hard rules (do not break)

1. **₱0/month.** Free tiers only, no card on file. No Google Places, no paid APIs.
   Maps = Leaflet + OpenStreetMap. AI = free tier (e.g. Gemini) or on-device OCR. AI output is always editable.
   If a feature needs a paid service, use a free fallback or let the user do it by hand.
2. **Money = integer centavos.** Never floats. Rounding is explicit (to ₱1 / ₱5) and someone absorbs the difference.
3. **Every peso is explainable.** Any amount can open "Bakit?" (the math + edit history).
   Expense edits are logged (who/when); deletes are soft and restorable.
4. **Private to the group.** Supabase Row Level Security on every table. Guests join via link token, no account needed.
5. **Store only receiving details** (GCash/Maya/bank/InstaPay QR). Never passwords, PINs, card numbers.
   Show the account name read from a QR; alert the group when someone changes pay details.
6. **Location is opt-in per trip, time-limited, and auto-stops** when the trip ends. Past trips keep no location history.
   Account deletion is available in the app and by a web link (store requirement). Export gives JSON + CSV. Deleted people stay as "Former member" in other people's trips so balances stay correct. Deletion is blocked while a balance is open.
7. **Offline-friendly.** Trip-day screens must work with bad signal; writes queue and sync later.

## Stack

- Quasar (Vue 3 + TypeScript, Pinia, vue-i18n) in **PWA mode**. The design was drawn for standard Quasar
  components: q-footer + q-tabs, q-card, q-list/q-item, q-chip, q-btn-toggle, q-linear-progress, q-stepper,
  bottom-sheet q-dialog.
- Supabase free tier: Postgres + RLS, auth (email, Google, Facebook), realtime (polls, chat), storage (compress photos on upload).
  Free DB pauses after ~1 week idle: add a free scheduled ping.
- Leaflet + OSM tiles; OSM/Overpass for nearby places (group can add/fix places).
- Hosting: Vercel Hobby or Cloudflare Pages.
- Tests: Vitest. The split/settlement engine is pure TypeScript with no UI imports.

## Design source of truth

`design/` is READ-ONLY reference (exported Claude Design project). Do not edit it, do not run its `.dc.html` files as app code.

- `design/project/uploads/Gala_Design_Brief.md`: product logic, features, principles, research. Read it first.
- `design/project/uploads/Gala_Design_Brief.md` ends with an **Addendum (Dec 17, 2026)**: features and decisions added after the first design. It wins over older text.
- Also read `UX_AUDIT.md` (build rules) and `DESIGN_GAPS.md` (screen list and what is still open).
- Pages: Gala 0 First Run · 1 Home & Join · 2 Decide · 3 Plan · 4 Collect · 5 Go · 6 Money · 7 Settle & Recap · 8 Ako · 9 Desktop,
  plus Overview, Directions, Prototype. Use them as visual reference and rebuild each screen in Quasar components.
- Match the pages: same words (Taglish labels stay verbatim), fonts, colors, spacing, and controls.
- Direction 3a: "Jeepney energy for the trip. Receipt-calm for the money."
- Navigation: Home root (Home · Barkada · ＋ · Inbox · Ako). Inside a trip: Trip · Pera · Chat · Mapa around a central ＋.
  The Trip tab changes with stage: Decide → Plan → Collect → Go (Today) → Settle → Recap.
  Every stage home leads with "Your part" (one amount, one action), then "Kailangan ka".
- Tokens: see `src/css/quasar.variables.scss` (Jeep #C8402F primary, Araw #F2B21B accent/current, Dahon #2E8B57 paid (fills only; small text uses #1F6B43, white-on-green badges use #267A4C),
  Dagat #2A6FBF info, Tinta #22201C text, Papel #FBF7EE background). Fonts: Bricolage Grotesque (titles), Figtree (UI),
  IBM Plex Mono (money). Icons: Material Symbols Rounded. Confirm values against the pages when building each screen.

## Split logic (the core, build and test first)

**One bill, many rules (6z–6ab):** every line carries its own rule. Mains = each person's own, a starter can be libre (one person treats), a shared line (dessert) can skip people. A skipped jowa's share is either spread to the others or covered by their partner. Skipping the treater never erases the libre record. Build a `compareSkips()` helper that returns each person's total for All / Skip treater / Skip jowa / Skip both, and totals must always equal the same bill.
Modes can be mixed within one expense: equal · custom (must sum to total) · shares (weights) · item-based (partial quantities) ·
libre (one person treats) · kontri (voluntary pledges) · exclusions (per item).
Also: group units (couple/family = 1 unit, kids pay 0) · service charge/tax/tip proportional to each person's items ·
senior/PWD 20% applies only to that member's share · vouchers (whole bill or one person) · partial attendance (nights/days present) ·
room-based lodging · multi-currency with rate recorded per expense · abono/pahiram transfers (not expenses).
Settlement: net balances simplified to fewest transfers; status pending → paid → verified (receiver confirms); partial payments allowed.
Roles: owner, co-organizer, member, guest (no account). Only the owner can hand over, archive or delete. The creator can't leave without handing over (new owner must accept). Removing a member or leaving a trip is blocked while that person owes or is owed money. Archive is the default end of a trip (restorable); delete only after every transfer is verified, with a backup export first. Guests can be upgraded to members and keep claimed items and balances.
Places and events have hours: opens, closes, last order, open days, closed-on exceptions, event dates and gate times. Hours from OSM are marked unverified and editable. Reminders at 30 min, 1 hr or 2 hr before closing; the plan warns when the planned arrival is too close to closing.
Trip closing: last call → review → balances locked → settled, read-only; late expenses go to the group balance.

## Conventions

- English / Filipino / Taglish via vue-i18n from day one. No hardcoded UI strings.
- Accessibility: real `<button>`/`<a>`/`<input>`+`<label>`, aria-label on icon-only buttons, text contrast 4.5:1.
- Respect `prefers-reduced-motion`.
- Pin dependency versions. No dependency older than needed or newer than two weeks without a reason.
- Small commits, one per screen or engine piece. Conventional commit messages.

## Workflow

- Plan before coding on anything non-trivial.
- Work from `TODO.md`. Build only the current phase. Tick items off and note decisions there.
- Do not create tables or screens for the 60+ entities up front. Add each when its screen needs it.
- Ask before adding any service, dependency, or cost.

## UX and accessibility rules (from the Dec 17 audit)

Standards: ISO 9241-110 interaction principles, ISO 9241-11 targets, ISO/IEC 40500 (WCAG 2.2 AA).

- Text 12px minimum, in `rem`, so OS text scaling works. Layouts must survive 200% zoom.
- Small text colour must reach 4.5:1. Use the tokens in `quasar.variables.scss`, never #8F8676 or #7A7266.
- Every tappable thing is a real `<button>` or `<a>` (the mockups use spans for chips). Minimum 44px target.
- Visible focus ring, full keyboard use, `prefers-reduced-motion` respected. Status is never colour alone: always a word or icon.
- Every screen needs its states built: loading (skeleton), empty, error, offline, permission denied. See 6ac, 6ad, 1v, 1w, 5ac, 8m.
- Every save, delete and mark-paid shows a 10-second Undo bar (6ae). Anything older is undone from History (1s).
- Today shows one alert at a time, by priority (5ad). Split modes beyond Pantay and Per item sit under "More ways" (6af).
- Organizer tools live behind the ⋯ Trip menu on every Trip home (1x). Help is reachable from Ako, the Trip menu and first-run (8n).
- No maximum click count exists in ISO. Targets: log an expense in 3 taps / 20 s, pay in 3 taps, "what's next" in 0 taps. Test with 5 barkada members before Phase 3.

## Navigation and accessibility (added Dec 23)

- Every bottom bar is a `<nav>`: `aria-label="App tabs"` (Home, Barkada, Inbox, Ako) or `aria-label="Trip tabs"` (Trip, Pera, Chat, Mapa). One component per bar: `AppTabs.vue`, `TripTabs.vue`.
- The current tab gets `aria-current="page"`. Tabs are `<router-link>`s, not click-only divs.
- Tab icons are `aria-hidden="true"`; the visible label is the name. The centre red button is a real `<button aria-label="Quick add">`.
- Inactive tab label colour is `#6B6458`. Never use `#9A9182` for text.
- Every Trip home (Decide, Collect, Go, Settle) has a 44 px back button (arrow plus trip or group name, `aria-label="Back to <name>"`), the bell and the Trip menu (⋯) in one flex row. No absolutely positioned buttons over text.
- Trip menu first row is **All trips** (home icon, "Back to Home"). Members see All trips, Members, Help, Leave trip.
- App tabs show outside a trip, Trip tabs inside a trip. Never both.

## Matching the design (Dec 24)
- To build or restyle a screen, use design/screens/<id>.png and design/screens/<id>.html. They are newer than design/project/ and win over it.
- Do not read the big .dc.html files. Find ids in SCREEN_INVENTORY.md.
- Shared look: design/ui-kit.png. Use the shared components, not raw Quasar defaults.
- Visual work never changes composables, src/engine/, RPCs, SQL or RLS. The repo's data model wins over the design.
- Not built yet and not part of this work: Date trips, private drafts, plan suggestions, Maybe and Dropped shelves.

## UI work
When I type "next", "next phase", "fix: ...", "redo ...", "skip" or "status", open UI_PLAN.md and follow it exactly.
