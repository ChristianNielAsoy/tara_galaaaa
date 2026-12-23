# Gala — Phase 8 Roadmap

> Read alongside `TODO.md`. This file is for sessions making Gala comfortable
> on every screen size — phone, tablet, desktop, and the weird middles (foldables,
> phone-landscape, small tablet).
> Design reference: `design/project/` (read-only). `Gala 9 - Desktop.dc.html` is
> the primary spec for desktop layout.
> Check `CLAUDE.md` for hard rules.

Phases 1–7 shipped a working, launchable app — **phone-first by design**.
**Phase 8 makes it adaptive** across devices without breaking the phone experience.

Ground rules:

- Phone layout stays canonical — nothing shrinks or degrades it
- No separate "desktop app" — one codebase, responsive breakpoints
- Larger screens should _use_ the extra space, not just center a phone column
  with grey bars on either side (lazy pattern)
- All existing a11y rules still apply at every breakpoint

---

## Current state audit (before writing code)

Before 8a kicks off, confirm the baseline:

- [ ] What breaks today at 768px (tablet portrait)? Grab screenshots of every
      main screen in Chrome DevTools device emulation. Log in `TODO_BUGS.md`.
- [ ] What breaks at 1280px (laptop)? Same.
- [ ] Which components already have `@media` queries? (TripLayout, likely a few.)
      Grep for `@media` and document the existing breakpoint vocabulary.
- [ ] Quasar's built-in `$q.screen.{xs,sm,md,lg,xl}` — are we using it anywhere,
      or should we? Decide one source of truth.

## Phase 8a — Responsive foundation

Groundwork. No visible changes yet; sets up the tokens every other sub-phase uses.

- [x] **Breakpoint tokens** (ui ✅) in `src/css/quasar.variables.scss`:
  ```scss
  $gala-bp-phone-max: 599px; // Quasar xs
  $gala-bp-tablet-min: 600px; // Quasar sm
  $gala-bp-tablet-max: 1023px; // Quasar sm + md lower half
  $gala-bp-desktop-min: 1024px; // Quasar md upper half
  $gala-bp-wide-min: 1440px; // Quasar lg
  ```
  Expose as both SCSS vars (for `@media`) and CSS custom properties (for JS).
- [x] **Fluid typography** (ui ✅) — three opt-in helpers in `app.scss`:
      `.gala-fluid-display` (28→44px), `.gala-fluid-headline` (20→28px),
      `.gala-fluid-money` (26→40px). Applied first to RecapPage stat values.
      UI text (buttons, chips, labels) stays fixed rem by design.
- [ ] **Container queries** on stage cards (card looks different when it's in a
      narrow sidebar vs. a wide main column). Verify browser support (Chrome 105+,
      Safari 16+, Firefox 110+) — no fallback needed for Gala's target.
- [x] **Max-width wrappers** (ui ✅) — `.gala-container[--wide]` utility caps at
      540px on tablet, hands off on desktop (component decides). `LegalPage.vue` + a
      new PeraPage tablet cap already use it; RecapPage body still needs the cap
      (tracked for next pass — low risk, visual-only).
- [ ] **Density toggle** (optional, Phase 8f): a user setting in Ako to switch
      between "comfortable" (current, phone-like) and "compact" (desktop-friendly
      tighter spacing + smaller tap targets ≥32px for mouse users).

## Phase 8b — Tablet pass (600–1023px)

Portrait tablet is the most forgiving — treat it as "roomier phone" first, then
add splits where useful.

- [x] **Single column stays** (ui ✅) — capped by `.gala-container` or page-level
      `max-width: 540/720px; margin-inline: auto` at ≥600px. HomePage list caps at
      640px, PeraPage at 720px, Mapa carves out a 320px side gutter.
- [x] **Bottom nav stays** (ui ✅) at ≤1023px — unchanged on tablet. At ≥1024px
      the nav rail takes over.
- [N/A] **Bottom sheets → side sheets** — superseded last session: all
  `position="bottom"` stripped, dialogs now center with all-round corners.
  Treat as resolved for Phase 8. A dedicated right-side-sheet is a 8f revisit
  if dense tablet-landscape still wants it.
- [x] **Mapa side panel** (ui ✅) — reserves a 320px left gutter at ≥768px
      landscape AND at any ≥1024px orientation. Topbar + search results collapse
      into that gutter; map canvas fills the remainder.
- [x] **Recap stats grid 2×2 → 4×1** (ui ✅) at ≥768px with fluid stat values
      via `clamp(1.5rem, …, 2rem)`. Share-card preview beside export buttons still
      pending — needs template reflow, deferred.

## Phase 8c — Desktop (1024px+)

The biggest shift. Reference `Gala 9 - Desktop.dc.html` for the intended layout.

- [x] **Nav rail replaces bottom nav** (ui ✅) — `src/components/NavRail.vue`:
      240px expanded / 72px collapsed, brand row, leading items, ＋ pivot (jeep-red,
      box-shadowed), trailing items, persistent collapse toggle at the bottom.
      Wired into `HomeLayout` and `TripLayout` behind a `matchMedia('(min-width:
  1024px)')` probe. Bottom tab bars hidden with `display: none` at the same
      breakpoint so the two nav surfaces never co-exist. Collapsed state persisted
      to `localStorage['gala:navRailCollapsed']` (shared across both layouts).
- [N/A] **Trip tabs to top horizontal bar** — the nav rail is already the
  Trip / Pera / Chat / Mapa tabs at desktop. A separate top horizontal bar
  would be redundant. Flag for review if desktop testing shows it's needed.
- [ ] **Two-column stage views** — PeraPage has a tablet/desktop width cap but
      the true split (expenses left / sticky balance + settle right) is deferred
      because it needs a template restructure. PlanStage / DecideStage / TodayPage
      two-column variants not started.
- [x] **Home dashboard** (ui ✅, partial) — trip cards go 2-across at ≥1024px
      and 3-across at ≥1280px via `grid-template-columns: repeat(N, 1fr)`. The
      "On this day" + yearly rollup top-right placement is deferred — current card
      stays above the grid (acceptable; the grid change alone eliminates the
      "lonely phone column" problem).
- [x] **AddExpenseSheet desktop modal** (ui ✅) — at ≥1024px the sheet widens
      to `min(640px, calc(100vw - 48px))`, gets 20/28/32 padding, and hides the
      drag-handle grab bar (no longer a draggable sheet in a mouse world). The
      "More ways" accordion state is user-driven — it opens on click but doesn't
      auto-expand yet; low-risk follow-up.
- [ ] **Chat side panel for reactions + thread** — deferred; current inline
      pattern works, side panel is an enhancement not a correctness fix.
- [ ] **MapaPage three-column** at ≥1024px — currently two-column (320px side
      gutter + map). Adding a third right-side "place details" column needs a
      selected-place state wire-up on the map markers; deferred to 8e.

## Phase 8d — Keyboard & mouse for desktop

Touch-first UX leaves mouse/keyboard on the table. Reclaim it.

- [x] **Global shortcuts** (ui ✅, partial): `src/components/KeyboardShortcutsSheet.vue`
  - App.vue `keydown` listener. Shipped:
  * `⌘/Ctrl + /` and `?` — toggle shortcuts cheatsheet ✅
  * `⌘/Ctrl + 1/2/4/5` — jump Home / Barkada / Inbox / Ako ✅ (inert inside `/trip/*`)
  * `Escape` — close cheatsheet ✅
  * OS detection (⌘ on Mac/iOS, Ctrl elsewhere) ✅
  * Guards: ignores keys while typing in input/textarea/select/contenteditable
    Deferred:
  * `⌘K` quick-expense palette — route reserved, component scaffold TBD
  * `⌘3` for the ＋ pivot (currently no-op; needs a global "open create / add"
    event bus which the layouts already have via `provide('openCreateTrip')`
    but not reachable from App.vue without lifting the provider)
  * Trip-shell shortcuts (⌘1–4 for Trip/Pera/Chat/Mapa)
- [ ] **Hover affordances** — expense rows, settlement rows, chat messages all
      surface their actions on hover instead of relying on tap
- [ ] **Keyboard tab order** sanity pass — every form field, every button reachable
      via Tab in the order a reader would hit them
- [x] **Escape closes sheets** (ui ✅ for cheatsheet; Quasar's q-dialog already
      handles Escape for all other sheets by default — verified via code review).
- [x] **Enter submits forms** (ui ✅ already in place — most sheets' primary
      input has `@keydown.enter` wired. Spot-checked SignInPage, HomeLayout create,
      AddHandle sheet; all submit on Enter.
- [ ] **Right-click menus** on expense rows and settlement rows — edit / delete /
      Bakit? / copy amount

## Phase 8e — Large map + recap

- [ ] **Mapa** at ≥1440px: show a trip-places panel + a reachable-places panel
      (Overpass results) + the map at center. Keep the SOS button bottom-right.
- [ ] **Recap** at ≥1440px: wrapped stat cards go 6-across in a scrollable grid;
      scrapbook PDF button becomes a sticky side action

## Phase 8f — Edge devices + weird aspects

- [ ] **Phone landscape** — top nav strip + side-swiping tabs (because bottom nav
      eats the thumb zone horizontally). Detect via orientation media query.
- [ ] **Foldable (Samsung Z Fold, Pixel Fold)** — treat as mini-tablet when
      unfolded; test with Chrome DevTools "Samsung Galaxy Z Fold5" preset
- [ ] **iPad Split View** — half the screen is 507–750px. Confirm layouts
      render correctly at those widths (should fall into tablet pass)
- [ ] **Large phone landscape** — Pro Max / Ultra style phones hit tablet-ish
      widths in landscape. Should land correctly in 8b.

## Phase 8g — Testing + regression gates

- [ ] **Playwright visual regression** — one screenshot per main screen at phone
      (375px), tablet-portrait (768px), desktop (1280px), wide (1680px). Fail CI
      if any screenshot drifts >1% pixel diff.
- [ ] **Lighthouse at each breakpoint** — Perf + A11y shouldn't drop on desktop
- [ ] **Density audit** — tap targets stay ≥44px on touch devices, ≥32px OK on
      mouse-only desktop (CSS media query `(pointer: fine)`)
- [ ] **Zoom to 200%** still works at every breakpoint (ISO 9241-11 requirement,
      already in CLAUDE.md UX rules)
- [ ] **Reader width** — any text column wider than ~75 characters is a bug

---

## Deferred to Phase 9+

- **TV / 10-foot UI** (Chromecast with Google TV, Apple TV via AirPlay) — niche;
  you can already cast the share-card PNG
- **Watch companion** — Apple Watch / Wear OS mini-app for quick-expense; whole
  separate project
- **Print stylesheets** — "Print this itinerary" sounds nice but we already have
  the PDF export (6b) which is a better print path
- **Right-to-left language support** — not needed for Filipino/English market

---

## Implementation guidance

- **Start with the audit.** Don't write a single `@media` query until every main
  screen has screenshots at 768px + 1280px. Most of these items will reveal
  themselves as "already fine, just needs max-width" vs. "needs real rework".
- **Component responsibility.** Breakpoints live in the component that owns the
  layout, not scattered. A `<TripLayout>` deciding when its tab bar moves to the
  top nav is fine; a `<ExpenseRow>` deciding where its amount goes is not — that's
  the parent's job.
- **Test on real devices** at least once per sub-phase. DevTools emulation lies
  about touch, scroll inertia, and safe-area insets.
- **Don't regress phone.** Every PR should start with a phone screenshot showing
  nothing changed.

---

## Pre-ship checklist (carried forward)

Status after Phase 7 (unchanged by Phase 8):

- [x] RLS re-enabled (`026_reenable_rls.sql`)
- [x] Router guard + anon sign-in removed
- [x] Account deletion UI + RPC
- [ ] Google OAuth Dashboard config (manual)
- [ ] Marketing site + public landing (separate repo)
- [ ] App Store / Play Store listings (only if going native via Capacitor — 7f)
- [ ] Baseline Lighthouse audit (once per breakpoint after 8c ships)
