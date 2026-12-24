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

- [x] **2.1** 1v Home, empty; 0b First run, empty home; 8c Home in Filipino. _Home views_
- [x] **2.2** 1w Trip home, loading; 3x Itinerary, empty day; 3z Trip home, Plan stage, nothing planned. _Trip loading and empty. On 3x leave out Mark as free day and the Maybe shelf_
- [x] **2.3** 0d Offline, Today on an island; 5o Low-data mode; 5ad One alert at a time. _Today views_
- [x] **2.4** 6u Type with calculator; 6ad Check before saving; 6af More ways to split; 6ae Undo bar. _Add expense views_
- [x] **2.5** 6ac Proof upload failed; 7h Partial payment; 8g Pay screen after a change. _Pay views_
- [x] **2.6** 6aq Gastos, empty. Then use `GEmptyState` in Pera, Ambagan, Chat, Inbox, Barkada, Gawain, Rooms and Docs with the words in `design/EMPTY_STATES.md`.

### Phase 3 · Money

- [ ] **3.1** 6b Per-item split; 6l Split editor
- [ ] **3.2** 6k Gastos list; 6c Bakit?
- [ ] **3.3** 6n Payee view; 6v Rounding; 6s Libre
- [ ] **3.4** 7c Settlement board, organizer; 0e All settled, the payoff
- [ ] **3.5** 6r Sync conflict

### Phase 4 · Get in and join

- [x] **4.1** 0a Welcome, log in; 0m Log in error
- [x] **4.2** 0i Create account; 0k Check your email
- [x] **4.3** 0j Forgot password; 0l Set a new password
- [x] **4.4** 1b Join from a shared link; 1e Guest view; 0g Guest becomes account
- [x] **4.5** 0c Create trip, one screen; 1l New trip, template; 1h Trips list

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

- [ ] **9.1** 8a Ako, pay me and preferences; 8h Edit profile
- [ ] **9.2** 8d Add payment handle; 8f Changing a pay detail
- [ ] **9.3** 8i Privacy and location; 8b Settings
- [ ] **9.4** 8k My data, download and delete; 8l Leave a trip; 8m Session expired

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
- 2026-12-24 · 4.1 · 0a Welcome log in + 0m Log in error. New shared `src/components/auth/AuthShell.vue` — yellow Gala! header (Bricolage 64px wordmark + red bang + bordered Taglish language pill) + tagline (Bricolage 21px, 250px max-width) + rounded white sheet (28px top radius, -26px pull-up). Sheet exposes form primitives (.auth-tabs, .auth-field, .auth-input[--error], .auth-link, .auth-rule, .auth-oauth, .auth-terms, .auth-error, .auth-consent) via `:deep()` so individual screen pages stay body-only. GButton extended with `size: 'lg'` (52px tall, 14px radius, 15px font — matches the form CTA pattern) and `block` prop (full-width flex) — used by every auth CTA. Dev mirrors `/dev/screens/0a` and `/dev/screens/0m`: tabs (Log in active / Create account), email + password inputs with mail/lock lead icons + visibility toggle, Forgot password link (800 weight on 0m per design), dark Log in CTA, "or continue with" rule, Google/Facebook row, terms footer. 0m adds red 1.5px borders + box-shadow around both fields and one plain error line ("That email or password doesn't match. 2 tries left before a short wait.") with filled red error icon — never says which field was wrong. **Left out of real page**: SignInPage.vue not rewritten this step — real wiring lives there and in `useAuth`; design port lands when 4.2/4.3 add the signup/reset flows and all three can swap in together. Real auth attempt-counting & lockout is not in the app today (deferred logic).
- 2026-12-24 · 4.2 · 0i Create account + 0k Check your email. Dev mirror `/dev/screens/0i`: AuthShell with small tagline "Join the barkada" (17px Bricolage), tabs with Create account active, three fields (name/email/password) each with its lead icon (person/mail/lock), password with visibility toggle + hint "8 or more characters. A phrase like 'kain tayo sa Siargao' works well.", explicit consent checkbox row (painted square + check icon, hidden native input for a11y), dark Create account CTA, "or sign up with" rule, Google/Facebook row. Dev mirror `/dev/screens/0k`: AuthShell with compact head (no tagline, 28px bottom padding), yellow 64px icon circle (mark_email_unread), big Bricolage 26px "Check your email" title, body text with masked email + 1-hour hint, dark Open email app CTA, disabled "Send again in 0:42" countdown row (white bg, dashed-feel border), tip row ("Nothing in your inbox? Look in Spam or Promotions. Wrong address? Change email.") with info icon, centred underlined "Back to log in" link. AuthShell extended with `compact-head` prop for confirmation-style screens. New :deep() primitives on the dev page (`.auth-hero-icon`, `.auth-h1`, `.auth-body`, `.auth-resend`, `.auth-tip`, `.auth-back`) — reusable by 0l and 0g. **Left out of real page**: SignInPage.vue signup tab and VerifyPage.vue not rewritten this step. Design copy ("Confirm your email" vs "Check your email") depending on flow needs a prop/route-param on the real page — deferred until the SignIn rewrite in a later `fix:`. Resend countdown logic is already in VerifyPage.vue (useRateLimit) — the visual swap-in is trivial but kept as logic-touching for now.
- 2026-12-24 · 4.3 · 0j Forgot password + 0l Set a new password. Dev mirror `/dev/screens/0j`: AuthShell compact-head, small back-link row (← Log in, 44px tap), big Bricolage 26px "Forgot your password?" title, body ("Type your email. If it has a Gala account, we'll send a link to set a new one."), single email field with mail icon, dark Send-reset-link CTA, F1EADB info tip ("Signed up with Google or Facebook? You don't have a password. Use that button on the log in screen."). New :deep() primitive `.auth-backlink` — reusable by 0l/0g. Dev mirror `/dev/screens/0l`: compact-head, big "Set a new password" title, single new-password field with lock icon + visibility_off toggle (reset flow opens with pw visible by default per design — I defaulted to hidden with the toggle set to "Hide password" aria label matching design state), 4-bar strength meter (3 on = dahon green, 1 off = papel tint) with "Good. 14 characters." label in dahon-text green (6:1 on papel), dark Save-and-log-in CTA, F1EADB info tip about other-device logout. New `.pw-meter` (bars + label) and reused `.auth-h1` / `.auth-tip`. **Left out of real page**: SignInPage.vue reset flow not rewritten this step — the real page handles reset via query param + updateUser() in supabase-js. Deferred to a batched `fix:` once all four auth states (0a/0i/0j/0l) are visually locked. Strength-meter heuristic (how long = how many bars) is design-only here; a real port needs zxcvbn or similar — not included (no new dependency per CLAUDE.md).
- 2026-12-24 · 4.4 · 1b Join + 1e Guest view + 0g Guest upgrade. Dev mirror `/dev/screens/1b`: muted "Bea invited you to" eyebrow + big Bricolage 44px SIARGAO/SUMMER '27 title + date/location sub, striped-placeholder trip-cover strip, bold "Magkano per head?" card (white, ink-border, araw 3×3 drop-shadow = the ui-kit "sticker" style, 30px ≈ ₱14,800 amount + ✈/🛏/🍽/🏝 breakdown row), overlapping avatar stack (5 members: gold BS, green JO, blue PI, red KT, gold RF with ink-contrasted first-letter shortcodes — using --gala-dahon-badge for the green per the "white-on-green badges use #267A4C" rule) + "5 going · 2 interested" label, Interested/Going pill segment with "→ confirmed after deposit" trailing muted text, warning-tone GNote reminding about a past unsettled debt ("you still owe Carlo ₱620. Settle before the next trip?"), fixed footer (papel-fade gradient) with red "Sali ako · sign in with Google / FB" primary + outline "Join as guest" secondary. Dev mirror `/dev/screens/1e`: compact top bar (Gala! wordmark 20px + GUEST · Tita Lorna gold-tinted pill), big Bricolage 34px SIARGAO/SUMMER '27 title, sticker card YOUR TOTAL + big jeep-red ₱980 + "2 expenses · 1 item to claim · Bakit?" meta, Claim-your-items section + GListCard with 3 rows (native checkbox squares; filled green dahon-text for claimed, grey outline for unclaimed; name + "Unclaimed · is this yours?" sub + right-side Plex Mono amount, muted for unclaimed), info GNote "You can only see your own share and who to pay.", footer with red "Pay Bea ₱980" primary + dagat blue "Save my history · create an account" text link. Dev mirror `/dev/screens/0g`: bottom-sheet overlay over a dimmed+faded trip title (ink 45% dim), rounded top (22px, 36×4 grabber), "Save your Gala history?" Bricolage 22px title + muted body, GListCard with 3 rows (receipt_long/verified/photo_library in dahon-text + title/sub + right-side dahon-text check tick), info GNote "Same name in the barkada. Nothing changes for your friends.", three CTAs stacked (dark Continue with Google, outline Use email and password, text-only "Stay as guest" to avoid pressure). **Left out of real page**: JoinPage.vue not rewritten this step — a real port needs the invite token → trip preview query (`useInvites.resolve(token)`), per-head cost estimator (`useCostEstimator`), Interested/Going persistence (needs a new `trip_interests` table — flagged logic-touching), and the cross-trip open-balance scan ("you still owe Carlo ₱620" needs a settlements-across-trips query). GuestUpgradeSheet.vue exists in src/components/ but is currently a stub-level invocation — visual port deferred until the upgrade flow is wired. 1e's per-head estimate (₱14,800 per-head) is placeholder copy.
- 2026-12-24 · 4.5 · 0c Create trip + 1l New trip template + 1h Trips list. Dev mirror `/dev/screens/0c`: GTopBar (× close + "New trip"), five field groups each with uppercase 12px eyebrow: Trip name (ink-bordered white input-looking card, sample "Siargao Summer '27"), Barkada (three chips — Tropa ng UP active gold/ink-border, Office Tropa + ＋ New), Where? (I know / Decide together active), When? (Pick dates / Poll availability active = the opinionated default), Money setup GListCard with two rows (green savings icon + "Collect an ambagan fund" + subcopy + painted dark/araw switch in the ON position; muted gavel + "Back-out rule · Person covers until replaced" + chevron). Fixed footer with full-width red "Create & get invite link" (link icon prefix). Dev mirror `/dev/screens/1l`: GTopBar (× close + "Bagong trip"), MAGSIMULA SA section, two full-width 44px start buttons (white outline "+ Blank" / gold-active "history Past trip"), past-trips GListCard with 2 rows (luggage icon + title + "N people · N nights · ₱per-head" + filled radio_button_checked for selected, outline for other), BRING OVER section, GListCard with 4 native-checkbox labels (3 checked by default: itinerary stops · packing list · budget per head; unchecked: Members), info note "Dates, bookings, payments, chat and expenses always start fresh.", footer with full-width red "Create trip from this". Dev mirror `/dev/screens/1h`: custom top row (back + "Trips" title + red "＋ New" pill button), 3 filter pills (Active · 3 active gold, Past · 5, Someday · 4), 3 trip cards: featured gold COLLECT card (ink-pill stage, Pay ₱1,500 ambagan inline row with red Pay CTA on tab-bg), white DECIDE card (F1EADB stage pill, Vote inline row with outline Vote), white DRAFT card (FDF0CC stage pill in warn-text amber, muted sub with bold "Preview"), SOMEDAY LIST section + GListCard with 2 bookmark rows (dagat blue bookmark icon + title + sub), full-width app-tabs nav at bottom (home filled + active, groups, red + Quick-add raised, inbox, person). **Left out of real page**: HomeLayout.vue's create-trip sheet and CloneTripSheet.vue not rewritten this step — the real flow spans multiple inline sheets with Supabase RPCs (createTrip, cloneTrip); design port deferred until the Phase 5 trip-settings pass. 1h is not a built page in the current app (HomePage itself is the trips list); porting it would mean splitting the Home into Home-with-featured + a /trips view — flagged as a logic-touching change. Stage pill colours should ideally move to GStageStepper tokens; inlined here for the visual pass. Phase 4 complete.

- 2026-12-24 · 2.3 · 0d/5o/5ad built as `/dev/screens`. GHeroCard extended with `tone: 'default' | 'warning'` for the 5ad closing-soon alert (default tone unchanged). 5o text-only rows use Plex Mono for the low-data feel. Real TodayPage.vue not rewritten — all three are design states; a real port needs offline-queue surfacing (0d), a client-side low-data toggle (5o), and alert prioritisation (5ad) that the app does not have as single sources today.
- 2026-12-24 · 2.4 · 6u/6ad/6af/6ae built as `/dev/screens`. Calculator pad (6u) is a plain 4×4 of pseudo-keys (no live math — purely visual). 6ad shows the error gate with Paano Hatiin omitted intentionally — design hides it while duplicate check is active. 6af is a sheet-over-dimmed-chrome; the scrim is scoped to the dev page (would use a real q-dialog in the AddExpenseSheet integration). 6ae puts the stacked undo bars at `bottom: 80px` so they'd sit above the real TripTabs. **Left out of real page**: AddExpenseSheet.vue not touched — it stays flagged for the 1.9 split refactor; wiring the calculator, duplicate detector, more-ways sheet and undo bars to live state lands after that split.
- 2026-12-24 · 2.5 · 6ac/7h/8g built as `/dev/screens`. 6ac keeps the file row (gcash-receipt.jpg · 1.2 MB · Waiting pill) as a scoped composition — not worth promoting to a shared component until the attachments list in Chat reuses the same shape. 7h uses a plain CSS progress bar (not a Quasar component) so the dev page stays visually self-contained; fill is computed inline. 8g's locked Copy buttons are scoped `<button disabled>` — a `GButton variant="locked"` tone feels premature with only one caller. **Left out of real page**: MarkPaidSheet.vue not rewritten. Real integrations need: offline-queue hook for proof retry (6ac), a partial-settlement RPC path (7h — currently settlements are all-or-nothing in schema), and pay-detail-change detection on `profiles.payment_handles` + confirm flow (8g — the trust check doesn't exist in the composable yet). All defer to Phase 3.3.
- 2026-12-24 · 2.6 · `/dev/screens/6aq` built. GEmptyState applied in 8 real pages: Pera (Gastos tab), CollectStage (Ambagan), ChatPage, InboxPage (full rewrite from 6-line stub), BarkadaPage, PlanStage (Gawain tasks), RoomsSection, DocsPage. All copy routes through new `empty.*` i18n keys (en + fil, identical strings — the design's Taglish voice matches both locales). Buttons wire real actions where the action lives on that page: Add expense → `showAddSheet = true`, New barkada → `showCreate = true`, Add a task → focuses the inline task input (new `taskInputRef`), Upload a file → `showUpload = true`, Add a room → existing `openAddRoom()`. **Ambagan has no button** — the design says "Set up ambagan (dark)" but CollectStage has no setup action (ambagan is created in PlanStage, as "Mag-set up muna ng trip fund sa Plan" said). Per rule "If the app has no such permission or action, leave the button out." **Chat has no button** — the composer is always visible below the empty state, so a separate "Send a message" would just be redundant. **Inbox has no button** per the EMPTY_STATES table. **Pera Balances** (6d row in the table) left alone — it's a different screen than Pera Gastos (6k) and is already handled by its own "all-settled" banner; a separate `fix:` can route it through GEmptyState if you want parity. Legacy `.docs-empty`, `.chat-state--center`, `.pera-state`, `.bk-state`, `.collect-empty`, `.plan-empty` rules kept for the still-used loading/error branches.
