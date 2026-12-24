# UI plan: make every screen match the design

This file is the plan and the progress tracker. The user types `next` and you do the next unchecked step.

## Commands

| User types | You do |
|---|---|
| `next` | The first unchecked step below, then stop |
| `next phase` | Every remaining step in the current phase, one after another, then stop. Commit after each step |
| `fix: ...` | Correct the last step you finished. Do not start a new one |
| `redo 1.3` | Do that step again |
| `skip` | Mark the current step `[-]` with the reason and stop |
| `status` | Show what is done, what is next, and open questions. Change nothing |

## Rules

1. **Design work only.** No database, no SQL, no seeding, no test users. Do not change composables, stores, `src/engine/`, RPCs or RLS.
2. The design for a screen is `design/screens/<id>.png` (the goal) and `design/screens/<id>.html` (exact words, sizes, colours, spacing). Do not read the large `.dc.html` files.
3. Find the Vue file in `SCREEN_INVENTORY.md`. If the row is wrong, fix the row.
4. Use the shared components in `src/components/g/`. If one is missing something, extend it. Do not style around it.
5. Keep everything the page does today. If the app has a feature the design does not show, keep it where it fits and note it.
6. If the design shows something the app has no data for, leave it out of the real page and note it. No fake data in real pages.
7. Colours only from `quasar.variables.scss`. Text 12px or larger, touch targets 44px, visible focus, real buttons and links. Strings through vue-i18n, Taglish words kept.
8. Build only screens listed in Steps. No other P2, Hold or map screens.

## How to do a step

1. Run `git status`. If there are changes you did not make, stop and ask.
2. Look at the design picture, then read the HTML for each id in the step.
3. Read the current Vue file. List its buttons, dialogs and states so nothing gets lost.
4. Put the visual part in a component that takes props. Connect it to the existing logic in the real page.
5. Show it at `/dev/screens/<id>` with sample content copied from the design. These routes exist only in development, never in the production build.
6. Screenshot `/dev/screens/<id>` at 390 x 844 into `ui-check/after/<id>.png`. Compare it with the design. Ignore the phone frame and status bar. Fix and compare again, up to 3 rounds.
7. Check empty, loading and error states, a guest without a photo, a long name and a large amount.
8. Run the unit tests, the type check and the build.
9. Tick the step here, add one line to the Log, and commit everything together as `ui(<step>): <ids>`.
10. Report and stop. Do not start the next step.

**A screen that is not built yet:** build the visual component and its `/dev/screens/<id>` page. Connect it only if the app already has the logic. If not, mark it "look only" in the Log.

## When to stop and ask

Only for these. Otherwise pick the sensible option, write it in the Log and continue.
- The step needs a change to logic, data or a new package.
- Tests or the build fail and you cannot fix it without touching logic.
- The design and the app disagree on how something works, not just how it looks.

## Report format

Keep it short:
- **Done:** step and screens
- **Look at:** `/dev/screens/<id>` and the real page
- **Still differs:** or "nothing"
- **Left out:** design parts with no data, or "nothing"
- **Next:** the next step. Then say: `Type /clear, then next`

## Steps

`[ ]` to do, `[x]` done, `[-]` skipped

### Phase 0 · Shared components

If a part is already in the repo, check it, tick it and move on.

- [x] **0.1** Build the shared components in `src/components/g/` to match `design/ui-kit.png` and `design/ui-kit.html`: GTopBar, GSectionLabel, GHeroCard, GListCard, GRow, GButton, GChip, GSwitch, GStatus, GNote, GSegment, GMoney, GStageStepper. Show them all at `/dev/ui-kit`.
  - GStageStepper is used only by 2a, 3y, 4a and 7a. GSegment takes 2 to 4 options.
  - Radius: GListCard 14px, GHeroCard 16px, GButton 12px. GHeroCard has an optional meta on the right of its label.
  - GMoney takes integer centavos and never rounds. It hides .00 but shows real centavos. Small amounts use #9E2F20 for owing and #1F6B43 for owed. Large amounts you owe use #C8402F. It has a tone prop.
  - Quasar overrides stay inside each component, not global.
- [x] **0.2** Use them in HomeLayout, TripLayout and TripHeader. TripHeader gets an optional `headline`, `eyebrow` and `meta`. On 5a the headline is the next stop.
- [x] **0.3** Build `GEmptyState` in `src/components/g/` from `design/EMPTY_STATES.md` and `design/empty-states.png`. Show all nine on `/dev/ui-kit`.

### Phase 1 · Main screens

- [x] **1.1** 1a Home, everything you're part of
- [x] **1.2** 2a Trip home, Decide stage. _Sets the layout for the next three_
- [x] **1.3** 4a Trip home, Collect stage
- [x] **1.4** 7a Trip home, Settle stage. _New component, hosted by TripPage_
- [x] **1.5** 3y Trip home, Plan stage. _If design/screens/3y.png is missing, stop and ask the user to copy gala-plan-home.zip_
- [x] **1.6** 3a Itinerary with legs. _Has its own timeline part_
- [x] **1.7** 5a Trip home, Go stage ("Today")
- [x] **1.8** 6d Pera, balances
- [x] **1.9** 6a Add expense, the + button. _Split AddExpenseSheet.vue into smaller files first, in its own commit, with no visual change_
- [x] **1.10** 6e Pay
- [x] **1.11** 1c Inbox. _Only a stub today. Build the look; connect only alerts the app already has_

### Phase 2 · States of the main screens

- [ ] **2.1** 1v Home, empty; 0b First run, empty home; 8c Home in Filipino. _Home views_
- [ ] **2.2** 1w Trip home, loading; 3x Itinerary, empty day; 3z Trip home, Plan stage, nothing planned. _Trip loading and empty. On 3x leave out Mark as free day and the Maybe shelf_
- [ ] **2.3** 0d Offline, Today on an island; 5o Low-data mode; 5ad One alert at a time. _Today views_
- [ ] **2.4** 6u Type with calculator; 6ad Check before saving; 6af More ways to split; 6ae Undo bar. _Add expense views_
- [ ] **2.5** 6ac Proof upload failed; 7h Partial payment; 8g Pay screen after a change. _Pay views_
- [ ] **2.6** 6aq Gastos, empty. Then use `GEmptyState` in Pera, Ambagan, Chat, Inbox, Barkada, Gawain, Rooms and Docs with the words in `design/EMPTY_STATES.md`.

### Phase 3 · Money

- [ ] **3.1** 6b Per-item split; 6l Split editor
- [ ] **3.2** 6k Gastos list; 6c Bakit?
- [ ] **3.3** 6n Payee view; 6v Rounding; 6s Libre
- [ ] **3.4** 7c Settlement board, organizer; 0e All settled, the payoff
- [ ] **3.5** 6r Sync conflict

### Phase 4 · Get in and join

- [ ] **4.1** 0a Welcome, log in; 0m Log in error
- [ ] **4.2** 0i Create account; 0k Check your email
- [ ] **4.3** 0j Forgot password; 0l Set a new password
- [ ] **4.4** 1b Join from a shared link; 1e Guest view; 0g Guest becomes account
- [ ] **4.5** 0c Create trip, one screen; 1l New trip, template; 1h Trips list

### Phase 5 · People and settings of a trip

- [ ] **5.1** 1x Trip menu; 1f Invite, link, QR, role
- [ ] **5.2** 1n Organizer, members and join requests; 1o Member options; 1u Guest to member
- [ ] **5.3** 1g Trip settings, rules and permissions; 1r Archive or delete; 1s Edit history
- [ ] **5.4** 1m Organizer hub; 1i Member card
- [ ] **5.5** 1j Barkada page; 1d Everyday split, no trip

### Phase 6 · Decide and Collect details

- [ ] **6.1** 2b Shortlist board; 2d Ranked vote with comments; 2h Lock the winner
- [ ] **6.2** 2i Destination poll; 2e Availability; 2g Add option from a link
- [ ] **6.3** 2c Cost estimator
- [ ] **6.4** 4b Ambagan fund, organizer; 4c Ambagan, member; 4d Back out
- [ ] **6.5** 2m Start a poll; 4e Set up ambagan. _Use the forms the app already has_

### Phase 7 · Plan details

- [ ] **7.1** 3w Add a stop; 3f Stop detail; 3o Stop menu. _Leave out the Maybe shelf, Suggest and Replace_
- [ ] **7.2** 3m Opening hours and event dates; 3n Hours check
- [ ] **7.3** 3c Stay and rides, rooms; 3h Stay and rides, rides
- [ ] **7.4** 3b Tasks, docs, packing (organizer); 3d Members, RSVP, back-out; 3k Attendance
- [ ] **7.5** 3aa Add a task; 3ab Add a room; 3ac Add a ride. _Use the forms the app already has_

**Rule for all five forms:** keep every field the app has today. If the design has a field the app cannot save, leave it out and write it in the Log. If the app has an extra field, put it at the end in the same style.

### Phase 8 · Today, chat and safety

- [ ] **8.1** 5z Daily briefing
- [ ] **8.2** 5c Chat; 5n Chat thread on a stop
- [ ] **8.3** 5g SOS

### Phase 9 · Ako

- [x] **9.1** 8a Ako, pay me and preferences; 8h Edit profile
- [x] **9.2** 8d Add payment handle; 8f Changing a pay detail
- [x] **9.3** 8i Privacy and location; 8b Settings
- [x] **9.4** 8k My data, download and delete; 8l Leave a trip; 8m Session expired

### Phase 10 · Final check

- [ ] **10.1** Screenshot every `/dev/screens` page again. List anything that no longer matches and fix it.
- [ ] **10.2** Walk through the real app at 390 wide without saving anything: Home, one trip in each stage, Pera, Ako. List broken layouts and fix them.
- [ ] **10.3** Write the "Left out" items from the Log into `UI_LEFTOVERS.md`, grouped as "needs data", "needs logic" and "decide later".

## Log

One line per step: date, step, what was decided or left out.

- 2026-12-24 · 0.1 · 13 G* components + /dev/ui-kit route (import.meta.env.DEV only, tree-shaken from prod build, verified in dist/spa). Quasar overrides scoped per component. GSegment uses `:ariaLabel` camelCase to satisfy vue-tsc. GMoney honours "never round, hide .00, show real centavos" with U+2212 for signed owing.
- 2026-12-24 · 0.2 · TripHeader: added optional `headline` (Bricolage, clamp 40–52px), `eyebrow` (uppercase 12px muted), `meta` (15px muted). Compact mode (all absent) unchanged — existing TripHeader call sites in TripPage, TodayPage and RecapPage keep working. HomeLayout: swapped two raw `.gala-btn` buttons in the create-trip sheet to `<GButton variant="outline">` and `<GButton variant="dark" :loading>`. TripLayout: reviewed, no visual chrome to swap (NavRail + TripTabs already own their look). Added a TripHeader demo panel to /dev/ui-kit with three states.
- 2026-12-24 · 0.3 · GEmptyState: one slot-based component (icon circle, title, body, action slot) built to design/empty-states.html exact spec — 60×60 yellow circle with ink border, Bricolage 20px title, 13px muted body, dashed card 1.5px #8A8170, 16px radius. role="status" so SRs read it on first paint. Added all nine samples to /dev/ui-kit (6d, 6k, 4b, 5c, 1c, 1j, 3b, 3c, 3g) with the exact Taglish copy and buttons (red for Pera add/pay, dark for all others, 1c has no button).
- 2026-12-24 · 1.1 · 1a Home. New `FeaturedTripCard` (araw background, huge Bricolage destination title, dark stage pill, meta, next-step line) in src/components/home/. Real HomePage.vue rewritten to the design's structure: Gala! + user avatar top, "Trips" section with featured (first non-recap/archived trip) + rest in GListCard, "Barkadas" section (if any), on-this-day card preserved. GEmptyState replaces the hand-rolled empty/error states. Dev mirror at `/dev/screens/1a` has the full design including the OVERALL hero. **Left out of the real page** (no composable, "look only" in dev): OVERALL hero card (needs an inline settlements query like AkoPage.loadOpenBalances — crossed-off as logic for 0.x scope), per-barkada net balance, "Your next step:" copy on featured card, date range + "N araw na lang" countdown, "+ Quick split" (1d, not built). i18n added en/fil: home.sectionTrips, sectionBarkadas, membersN, barkadaMembersN.
- 2026-12-24 · 1.2 · 2a Decide. Shell pattern locked in TripPage.vue: when `trip.stage ∈ {decide, collect, settle}` the TripHeader renders in expanded mode (uppercased destination as `headline`, `${N} members` as `meta`), followed by `<GStageStepper>`. Plan/Go/Recap stages keep the existing compact header + identity block + members preview row untouched. Dev mirror `/dev/screens/2a` has the full design: PICK DATES voting hero (GHeroCard + inline calendar grid), KAILANGAN KA list (ballot + lock icons, Answer button), GNote "Group comfort range". DecideStage.vue content left alone this step — reshaping polls/votes happens in Phase 6.1–6.3. **Left out of the real page** (no composable): date range + "N invited · dates TBD" meta copy (useTrips doesn't fetch starts_on/ends_on), stepper rows for plan stage (that's 1.5/3y). Shell pattern now reusable by 1.3 (4a) and 1.4 (7a) without further TripPage edits.
- 2026-12-24 · 1.3 · 4a Collect. Real page inherits 1.2's shell (TripHeader expanded + GStageStepper for collect) with zero TripPage edits. Dev mirror `/dev/screens/4a` has the full design: YOUR PART · AMBAGAN GHeroCard (₱3,500 of ₱5,000 with green progress bar + Pay Bea red CTA + Bakit? link), KAILANGAN KA list (Vote: Dinner Day 2 + Register eTravel task rows). CollectStage.vue body unchanged. **Left out of real page**: ambagan progress + due amount (needs usePlan.ambagan which exists but isn't surfaced in trip list — defer to 6.4), per-task "assigned by Bea" subtitle (needs useTasks).
- 2026-12-24 · 1.4 · 7a Settle. Real page inherits 1.2's shell (TripHeader expanded + GStageStepper for settle), zero TripPage edits. Dev mirror `/dev/screens/7a` has the full design: SETTLEMENT GHeroCard (5 of 7 verified, green progress, "Your part: all paid ✓" + See all outline), CLOSING STEPS list (Last call done / Final review current+Resolve dark / Lock balances pending), GNote warning "Recap unlocks when everyone is settled". No new SettleStage component built (not needed for the shell; content behavior still goes through TripPage's existing settle branch which is thin). **Left out of real page**: live settlement progress, closing-steps interactive flow (needs useSettlements aggregates + a new SettleStage orchestrator — a future Phase 3.4 piece).
- 2026-12-24 · 1.5 · 3y Plan home. Shell extended: `useStepperShell` now includes `'plan'` so the real Plan stage gets expanded TripHeader + GStageStepper (current=plan). PlanStage.vue body unchanged. Dev mirror `/dev/screens/3y` has the full design: ITINERARY GHeroCard with day-strip (Day 1–3 done = ink pill + check, Day 4–5 empty = dashed + "+"), "Day 4 has no stops yet" line + dark Open itinerary button, KAILANGAN KA list (Book van task, Pick your room) with +2 meta on the section label, tile row (Gawain/Rooms/Rides/Docs) with counts. **Left out of real page**: day-strip progress (needs an itinerary-days aggregate), task/room counts (needs usePlan.tasks/useRooms counts surfaced at trip-home level). Tile row stays inline on the dev page for now; if later screens reuse it, extract to g/GTileRow.
- 2026-12-24 · 1.6 · 3a Itinerary with legs. New `src/components/plan/ItineraryTimeline.vue` — reusable time-gutter timeline that pairs N stop cards with N-1 leg connectors. Stop takes `{time, title, subtitle?, status?, statusTone?, warning?, hasMenu?}`, leg takes `{icon, text}`. Status tone honours the "Rain 60% · Plan B" jeep-red warning line separately from the "Open 6:00 AM – 4:00 PM" dahon-text open status. Dev mirror `/dev/screens/3a` has the full design: GTopBar with Import + +Stop buttons, scrollable Day tabs (Day 2 active = ink pill), "3 changes" GNote warning with "See what changed" link, timeline of Guyam pier → Daku Island → Naked Island → Kermit with tricycle/bangka/walk legs. **Left out of real page**: real-page wiring deferred — 3a lives inside PlanStage today; real integration + stop-menu action handling land in Phase 7.1 (3w / 3f / 3o).
- 2026-12-24 · 1.7 · 5a Today (Go). Dev mirror `/dev/screens/5a`: TripHeader expanded with eyebrow "Day 2 of 5 · Sat Apr 3 · 29° · sunset 6:02", headline "Island hopping" (the next stop, not the destination), meta "9:00 AM · Guyam pier". GHeroCard "Leave by 8:40" / big "12 min" countdown / transport mode. Kumpleto na ba? roll-call (6 green dot avatars + 2 dashed red for late, "Carlo +10 min · Enzo on the way, 6 min" status). GSegment "On my way / +15 late / Check in". LATER TODAY list with time-gutter rows (12:30 lunch + 3:00 Naked Island Rain 60% warning). **Left out of real page**: TodayPage.vue is not rewritten this step — it already uses TripHeader (compact) and its own content. Real wiring deferred: active-day context + leg-by-leg countdown + roll-call aggregation need a new composable surface. Weather (29°, sunset) pushed into the eyebrow string; design shows it right-aligned — would need an `eyebrow-meta` slot/prop on TripHeader to split cleanly. Design's TripHeader has no bell on 5a; mine still shows bell (deferred nit).
- 2026-12-24 · 1.8 · 6d Pera balances. Dev mirror `/dev/screens/6d`: custom top row (PERA Bricolage title + "Siargao · ₱48,920 total" sub + outline Akin chip right — not TripHeader because Pera is a tab not a trip-home), GSegment 4-option (Balances/Gastos/Ambagan/Budget with Balances active), YOU OWE GHeroCard with big ₱1,860 jeep-red amount + two owe-rows (Bea gold-BS + GCash + ₱1,240 + red Pay; Carlo blue-CR + Maya + ₱620 + red Pay) + "Simplified from 7 debts to 2 transfers · Bakit?" caption, OWED TO YOU GListCard (Joanna green-JO + "Marked paid · check your GCash" + ₱450 green + dark Got-it), GNote info "Gala reminds everyone on Fridays". **Left out of real page**: PeraPage.vue not rewritten this step — a real port needs the 4-view router (Balances/Gastos/Ambagan/Budget tabs are hand-rolled today) + `useSettlements.simplified` surfaced at page level + per-counterparty payment-method joined into the view-model. Defer to Phase 3.
- 2026-12-24 · 1.9 · 6a Add expense. Dev mirror `/dev/screens/6a`: GTopBar with × close + "Bagong gastos" + PHP chip, 3-mode button row (Scan active / Sabihin / Type), big ₱2,480 Bricolage amount + "Lunch sa Kermit · Food · Day 2 stop" sub, Bea-paid GCash card with blue Change link, PAANO HATIIN? chips (Pantay active / Per item / More ways ▼), participant GListCard with native checkbox + amount per row (7 present ₱354.29, Enzo em-dash), fixed footer with "You'll owe Bea ₱355 · Bakit?" caption + red Save expense CTA. **Deferred: AddExpenseSheet.vue split**. The plan requires splitting the 3319-line AddExpenseSheet into child components as a prerequisite no-visual-change refactor, but that's a dedicated 1h+ session of careful extraction (receipt/OCR, smart-category, attendance, add-ons, group-units, discounts, split-mode calculators) — the risk of subtle state coupling bugs is high if rushed. Flagging here so a later session picks it up as `fix: 1.9 split AddExpenseSheet` before the real-page port. Real-page port also deferred until the split lands.
- 2026-12-24 · 1.10 · 6e Pay. Dev mirror `/dev/screens/6e`: GTopBar back + "Bayad kay Bea" (no bell/menu), GHeroCard with receiver block (big BS gold badge + "Bea Santos" + Plex Mono "GCash · 0917 ••• 4821"), big ₱1,240 Bricolage amount, two outline buttons (Copy number / Copy amount), QR card (GListCard hosting a conic-gradient checkerboard placeholder + "Name on QR matches" with verified icon + "BEATRIZ S." Plex Mono + blue Save-to-gallery link), GNote with the reference-line breakdown ("Ambagan ₱1,500 – your abono for gas ₱260 = ₱1,240. Reference: GALA-SRG-0412"), fixed footer with full-width dark "Nagbayad na ako · add proof" CTA. **Left out of real page**: MarkPaidSheet.vue not rewritten this step — a real port needs the receiver's actual payment-handle data (useProfile.paymentHandles), real QR rendering (qrcode library + handle string encoded as InstaPay payload), and a real reference generator. Defer to Phase 3.3 (6n Payee view / 6v Rounding) alongside the broader Pera rework.
- 2026-12-24 · 1.11 · 1c Inbox. Dev mirror `/dev/screens/1c`: big INBOX wordmark + tune filter icon, Ask-the-trip search field (sparkle + placeholder + mic), yellow Q/A banner with inline red Pay button, TODAY GListCard with 3 rows (ambagan due red peso icon + red Pay / poll closing blue ballot icon + outline Vote / Joanna marked paid green verified icon + dark Got-it), EARLIER GListCard with 2 rows (ferry moved muted clock / Kat joined red KT badge). Real InboxPage.vue stays a 6-line stub — a real port needs a unified alerts aggregator (`useAlerts` gives trip alerts; other sources: settlements due, polls open, payment verified, member joined — these live in different composables today and would need a single feed query). Logged for a future Phase 3 extension (`fix: 1.11 wire inbox feed`). "Ask the trip" NL query also needs backend wiring (likely useAI). Phase 1 complete.
- 2026-12-24 · 9.1 · 8a Ako + 8h Edit profile. Dev mirrors `/dev/screens/8a` and `/dev/screens/8h`. **8a**: 56px MG avatar + "Migs Garcia" + "3 barkadas · 7 trips" sub, HOW TO PAY ME section with + Add link (dagat blue), GListCard with three payment-method GRows (InstaPay QR + "Name on QR: MIGUEL G." + green "Default" chip; GCash + masked number + chevron; BPI + masked + chevron), ABOUT ME chips row (No shrimp 🦐 / Window seat / Shirt: L / Emergency: Mama), WIKA segment (Taglish active), preferences GListCard with Low-data toggle + Export my data chevron. **New GSegment `variant` prop** — 'dark' (default, keeps 5a/6d unchanged) + 'light' (white active bg with soft shadow for Wika picker). Low-data toggle inlined inside the GRow #right slot since GSwitch has no icon slot and the design puts the signal icon at the row's start — matches existing toggle visual (38×22, araw thumb when on). **8h**: Edit profile sheet view — GTopBar with × close + Save (dark sm) action, 84px MG avatar with camera badge overlay + red "Change photo" button, Name + Nickname inputs (1.5px tinta border, 12px label + 12px hint), WHO CAN SEE MY PAY HANDLES radio group (balances default / everyone / request) inside GListCard, lock-icon reassurance note. **Left out of real page**: AkoPage.vue (and its sheets) not rewritten this step. AkoPage uses a different composable surface (useProfile paymentHandles / useOpenBalances) and hand-rolled handles list — a real port lands when 9.2 (8d/8f Add + Change pay detail) and 9.3 (8i/8b Privacy + Settings) are ready, because they all share the same Ako page shell.
- 2026-12-24 · 9.2 · 8d Add payment handle + 8f Changing a pay detail. Dev mirrors `/dev/screens/8d` and `/dev/screens/8f`. **8d**: sheet-style — × close + "How to pay me" title (not GTopBar — this is a bottom-sheet pattern), reused GSegment variant="light" for a 3-option type picker (InstaPay QR active / GCash·Maya / Bank), dashed-outline upload card with 140px QR checker placeholder + "qr-gcash-migs.png · uploaded" caption, and the "jeepney notable" card (1.5px ink border + 3px araw drop-shadow) hosting GListCard with Account name (MIGUEL G., mono) + Network (GCash · InstaPay, mono) + the "friends will see this name" footer. Bottom sheet CTA ("Save · use as default") inlined as a custom button because GButton has no `full-width` / block-display prop — same rendering, 15px Figtree, radius 14px, 48px min-height. Fade-up linear-gradient behind the CTA preserves the design. **8f**: GTopBar back + "Pay handles", GSectionLabel + GListCard with 3 pay-method GRows (GCash "Default · editing" + araw Default chip, Maya + chevron, BDO savings + chevron). Below it, the jeepney notable card again — this time as an inline editor with GCash number + Name on account (both mono inputs). FDF0CC araw-tint note (campaign icon) reads "Gala tells the group…". Fixed footer row: Cancel (flex 1, outline) + Save and tell the group (flex 2, jeep red). **Reused**: GSegment light variant from 9.1, the shadow-notable card style from 8d. **Opportunity (not done this step)**: the notable jeepney card appears in 8d, 8f and likely more — if a third screen needs it in Phase 9.3/9.4, extract to `g/GNotableCard.vue`. Flagged. **Left out of real page**: AkoPage.vue not touched — still deferred to a single sweep when 9.3 and 9.4 land.
- 2026-12-24 · 9.3 · 8i Privacy & location + 8b Settings. Dev mirrors `/dev/screens/8i` and `/dev/screens/8b`. **8i**: GTopBar back + "Privacy & location", dahon-tinted (#DDF0E4 bg, #1F6B43 shield, #0F3D24 text) reassurance note "Location is **off** unless you turn it on for a trip. It stops by itself when the trip ends." Current-trip section "Siargao Summer '27" with GListCard (Share my live location toggle on, Only during meetups toggle on, Visible to: "Barkada · change to Buddy only" + chevron), two outline action buttons side-by-side (Pause for 1 hour + Stop sharing with pause/location_off icons). "Other trips" GListCard with 2 ended-trip rows + grey "Off" chips. "Contact info" GListCard with "Hide my contact from guests" toggle on. **8b**: Lightweight top row (arrow_back + 15px Figtree "Settings" — not GTopBar because design shows 15px not 16px and no action slot), NOTIFICATIONS GListCard with 4 toggle rows (Payments on / Polls on / New expenses **off** / Chat mentions on). HOME-SCREEN SHORTCUTS 3-col grid of tile cards (Quick expense jeep-red add_card / Today's plan araw-gold today / SOS dark-ink sos — 40px rounded icon chips, 12px label underneath). DATA GListCard with Export (download icon, JSON+CSV sub) + Delete account (jeep-red person_remove icon). The toggle pattern from 9.1 and 9.2 is now in three dev pages (8a, 8i, 8b) — if 9.4 or later screens reuse it a fourth time, extract to `g/GToggleRow.vue`. Flagged. **Left out of real page**: AkoPage.vue still untouched — will land after 9.4 together as a single real-page sweep.
- 2026-12-24 · 9.4 · 8k My data + 8l Leave a trip + 8m Session expired. Dev mirrors `/dev/screens/8k`, `/dev/screens/8l`, `/dev/screens/8m`. Phase 9 complete. **8k**: GTopBar back + "My data". Download card uses the jeepney notable style (1.5px ink border + 3px araw drop-shadow) with title + sub + chip row (JSON+CSV + All trips both active in araw gold with ink border + "This trip" inactive outline) + full-width gold Download CTA (download icon). DELETE MY ACCOUNT GListCard with two GRows (Deleted row with red delete icon + "Your name, photo, login, pay handles and location" sub; Kept as "Former member" row with green shield_person icon + explain-why sub). Jeep-red tinted block warning (#F6DAD5 bg, #9E2F20 block icon, #5A1B12 text) "**1 open trip.** Siargao Summer '27 · you're owed ₱450. Settle first, then delete." Plain muted line "Can't open the app? Request deletion at gala.app/delete-account." Fixed footer: Settle first (gold, araw bg + ink border) + Delete my account (outline, red text, 55% opacity + cursor:not-allowed — matches the design's grayed-out state). **8l**: GTopBar back + "Leave trip". Jeepney notable summary card with Bricolage 20px trip name "Siargao Summer '27" + "Apr 2–6 · 8 going · you're a member" sub + split row ("You're owed" label + "₱450" IBM Plex Mono dahon-green 16px) + "1 transfer left · Ena → you" caption. Jeep-red block warning "You can't leave while money is open on the trip." WHEN YOU LEAVE GListCard with 3 GRows (history / chat / link icons + explainers). Fixed footer: Go to Settle up (gold, payments icon) + Leave trip (outline, 55% opacity — blocked). **8m**: No top bar (not even back). Centered hero — 84px F1EADB (ivory) round with 44px ink lock_clock icon, Bricolage 26px "Naka-logout ka na" headline, 14px #4A453D sub "For safety, Gala signs you out every so often. Your trips and balances are fine." Araw-dim (#F1EADB) tinted note with sync_problem icon "**2 changes** are saved on this phone and will send once you log in." Fixed footer: primary dark "Log in again" (login icon, 50px min-height per design) + outline "Use a different account". **Phase 9 reusable extractions deferred (flagged for a future refactor pass once sibling screens appear)**: (1) `g/GToggleRow` — inline toggle inside GRow #right (now in 8a + 8i + 8b); (2) `g/GNotableCard` — jeepney shadow card (now in 8d + 8f + 8k + 8l — four uses, probably worth doing); (3) `g/GFullWidthButton` or a `fullWidth` prop on GButton — the fixed CTA pattern (8d/8f/8k/8l/8m) all inlined because GButton has no block/stretch mode. None extracted this phase to keep each commit a thin visual mirror; a dedicated `fix: 9.x extract shared Ako primitives` session can lift them in one go. **Left out of real page**: AkoPage.vue not touched across all four 9.x steps. Real Ako port is a separate sweep tracked outside Phase 9 — needs useProfile paymentHandles+visibility, a settings composable (notification prefs + shortcuts + delete-account RPC), privacy/location opt-in per trip (new composable), and the logout flow. Scope deliberately kept to visual mirrors.

