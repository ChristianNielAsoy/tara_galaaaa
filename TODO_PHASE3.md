# Gala — Phase 3 Roadmap

> Read alongside `TODO.md`. This file is for sessions building new features.
> Design reference: `design/project/` (read-only). Check `CLAUDE.md` for hard rules.
> **(data ✅)** = composable method exists and DB migration is applied. UI can be built immediately.

## Phase 3a — Design fidelity: First Run + Auth

Match screen 0a from `design/project/Gala 0 - First Run.dc.html`.

- [x] Replace SignInPage with the yellow (#F2B21B) splash screen design
  - Big "Gala!" wordmark (110px Bricolage Grotesque)
  - Tagline + badges (No ads · Free · Peso first)
  - "Continue with Google" (primary) + "Continue with Facebook" (secondary)
  - Language switcher: English · Taglish · Filipino
- [ ] Enable Google OAuth in Supabase Auth settings (Supabase Dashboard → Auth → Providers → Google)
- [x] Wire `supabase.auth.signInWithOAuth({ provider: 'google' })`
- [x] Remove email+password SignInPage (or keep as "Sign in with email" fallback link) — kept as bottom sheet fallback
- [x] Screen 0g: Guest → account upgrade sheet — `GuestUpgradeSheet.vue`; wired in HomeLayout; OAuth + email upgrade (7-day re-prompt cadence)
- [x] Screen 0h: PWA install prompt (after 2nd visit or first expense) — PwaInstallSheet.vue, wired in HomeLayout

## Phase 3b — More split modes

Engine already exists in `src/engine/`. UI only.

- [x] "More ways to split" sheet in add-expense — Pantay primary, Custom/Shares/Libre under toggle
- [x] Custom amounts (must sum to total, show diff live)
- [x] Shares / weights (auto-normalise) — stepper per person
- [x] Libre (one person treats, others owe nothing) — `whoTreats` radio + libreInfo copy
- [ ] Per-item split (link `expense_items` rows to members) — deferred
- [ ] Exclusions (skip specific people per item) — deferred
- [ ] Pasalo mode (voluntary pledges, show running total) — deferred

## Phase 3c — Expense polish

- [x] Edit expense (amount, description, category, payer, split) — extended AddExpenseSheet with edit mode + delete button
- [x] "Bakit?" breakdown: tap any amount to see the math — BakitSheet.vue, amount is a button in ExpenseRow
- [x] Expense edit history UI — ⋯ button in BakitSheet.vue, queries audit_log via `useAuditLog`; trigger in `009_expense_audit.sql`
- [x] Receipt photo attach — photo button + canvas compression + Supabase Storage upload; thumbnail in ExpenseRow.vue
- [x] Multi-currency: currency picker + exchange rate input in AddExpenseSheet (12-currency presets, converted ₱ preview); patches `expenses.currency` / `exchange_rate` directly on edit

## Phase 3d — Trip organizer tools

Behind the ⋯ Trip menu on every Trip home (screen 1x in design).

- [x] Member list with role badges + remove member button (data ✅ `useMembers.removeMember`, `setRole`)
- [x] Regenerate invite link + copy to clipboard (data ✅ `useTrips.regenerateJoinToken`)
- [x] Hand over ownership — propose from member picker, pending banner on recipient's TripPage, accept/decline (data ✅ `useTrips.proposeHandover`, `acceptHandover`, `declineHandover`)
- [x] Join requests: approve / reject — section in org sheet (organizer-only), driven by `useMembers.listJoinRequests` / `resolveJoinRequest`
- [x] Guest → member upgrade — `upgrade` button on guest rows in member list, calls `setRole(id, tripId, 'member')`
- [x] Trip permissions switch: "only organizers edit expenses" — toggle in org sheet, patches `trips.allow_member_edit` directly
- [x] Archive trip / delete trip — archive button in org sheet (owner-only); routes back to home on success

## Phase 3e — Decide stage (design page 2)

All composable methods ready in `useDecide.ts`. DB tables in `008_decide_plan.sql`.

- [x] RSVP: interested → going → confirmed — `DecideStage.vue`, 3-button selector + colored member pills
- [x] Destination polls: add options, vote, shortlist — poll list with vote toggles, shortlist/decide/close actions, inline add-option input, create-poll bottom sheet
- [x] Date availability poll (who can go when) — same poll engine, `type: 'date'` picker in create sheet
- [x] Cost estimator ("magkano per head?") — banner shows confirmed headcount; computed from RSVP list

## Phase 3f — Plan stage (design page 3)

All composable methods ready in `usePlan.ts`. DB tables in `008_decide_plan.sql`.

- [x] Itinerary builder: days + time slots + places — `PlanStage.vue`, day cards with inline slot list, add/remove day + slot dialogs
- [ ] Place search (OSM/Overpass, free only) — deferred (needs Overpass integration)
- [ ] Opening hours: set/edit, reminders (30min/1hr/2hr before close) — deferred
- [x] Tasks list — checklist with inline add, toggle, delete
- [x] Ambagan (trip fund): target, dues per person, deposit tracking — setup sheet + contribution list + progress bar + confirm receipt button
- [ ] Docs vault, room assignments, ride groups — deferred

## Phase 3g — Collect stage (design page 4)

Collect = Ambagan (fund) + member status view. Data ready in `usePlan.ts`.

- [x] Fund collection status per member — `CollectStage.vue`, per-member paid/partial/pending badges, totals card, progress bar
- [x] Partial payment support — status is `partial` when paid > 0 but < per-person target; add-contribution sheet accepts any amount
- [ ] Payment reminder notifications — deferred to Phase 4 (requires push infra)

## Pocket (personal budget — per-user, any stage)

Data ready in `usePocket.ts`. DB tables in `002_tables.sql`.

- [x] Budget setup: total + days + envelope setup — `PocketPanel.vue` wired as "Akin" tab in PeraPage; setup + envelope sheets
- [x] Log personal expense — log sheet with amount, title, envelope picker
- [~] Promote personal → group expense — button stub in UI; wiring to AddExpenseSheet pre-fill deferred
- [x] Daily budget progress bar — remaining amount + spent-ratio bar in wallet card

## Deferred to Phase 4+

- Today / Go screens (design page 5): check-ins, leave-by times, live location
- Chat (realtime)
- Mapa: Leaflet, explore, routes, SOS
- Offline queue
- Receipt OCR / AI scan
- Recap / Wrapped / scrapbook PDF
- Desktop layout (design page 9)
- Barkada groups screen (tab is placeholder)
- Payment reminder push notifications (needs push infra)
- Docs vault, room assignments, ride groups
- Per-item / Exclusions / Pasalo split modes
- Place search (OSM/Overpass), opening-hours reminders
- Pocket → group expense promote flow (wire PocketPanel to AddExpenseSheet pre-fill + call `promoteToGroupExpense`)
