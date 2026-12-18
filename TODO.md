# Gala build plan

Rule: build only the current phase. Tick items off, note decisions at the bottom.

## Phase 0: Foundation
- [ ] Repo + Quasar (Vue 3, TS, Pinia, vue-i18n) in PWA mode
- [ ] Design tokens (`src/css/quasar.variables.scss`), fonts, Material Symbols Rounded
- [ ] App shell: Home root tabs (Home, Barkada, ＋, Inbox, Ako) and trip tabs (Trip, Pera, Chat, Mapa, ＋)
- [ ] Supabase project (free), env setup, auth (email + Google), guest-by-link access design
- [ ] Core schema + RLS: profiles, barkadas, trips, trip_members, expenses, expense_items, expense_shares, settlements
- [ ] i18n scaffolding (EN / Filipino / Taglish)
- [ ] Roles and permissions: owner, co-organizer, member, guest; permission switches (only organizers edit expenses, members can invite, approve joins)
- [ ] Audit log table (who/when/old value) feeding Edit history and Undo; `join_requests` table; places/events hours fields
- [ ] Free scheduled ping so the free Supabase DB doesn't pause
- [ ] Accessibility rules from `UX_AUDIT.md` in lint/CI where possible (12px min, real buttons, contrast tokens)

## Phase 1: Money engine (pure TS, tested)
- [ ] Integer-centavo money type + rounding (₱1 / ₱5, who absorbs)
- [ ] Split modes: equal, custom, shares, item-based (partial qty), libre, exclusions
- [ ] Proportional service charge / tax / tip
- [ ] Senior/PWD 20% on own share only; vouchers
- [ ] Group units (couple/family, kids pay 0)
- [ ] Mixed bill: per-line rules (own / libre / shared with skips); jowa share spread or partner covers; `compareSkips()` what-if helper (6z–6ab)
- [ ] Duplicate-expense detector (same amount within minutes) and missing-field validation (6ad)
- [ ] Undo window (10 s) as a pure state helper, plus soft-delete restore
- [ ] Net balances + fewest-transfer simplification
- [ ] "Bakit?" explanation output (why each person owes what)
- [ ] Tests for edge cases

## Phase 2: Core loop screens (design pages 1, 6, 7, 8)
- [ ] Gala 1 Home & Join: trips, barkadas, invite link/QR, guest join
- [ ] Gala 6 Money (Pera): balances, gastos, add expense (manual first)
- [ ] Gala 7 Settle: transfers, pay screen with saved QR/handle, two-step verify
- [ ] Gala 8 Ako: pay handles, preferences, language
- [ ] Expense edit history + restore deleted
- [ ] Gala 8 Ako extras: edit profile, privacy & location, log out & devices, my data (export + delete, web link), leave a trip, session expired, help (8h–8n)
- [ ] Organizer tools behind the ⋯ Trip menu: hub, members, member options, hand over, permissions, archive/delete, history, join requests, guest to member (1m–1x)
- [ ] State screens: empty home, loading skeleton, proof upload failed, duplicate check, undo bar, more ways to split (1v, 1w, 6ac–6af)

## Phase 3: Decide, Plan, Collect (pages 2, 3, 4)
- [ ] Polls + votes, shortlists with link previews and option threads
- [ ] Itinerary, tasks, docs vault, rooms, rides
- [ ] Trip Fund (ambagan): targets, deposits, installments, reminders
- [ ] RSVP states, cost estimator ("magkano per head?")
- [ ] Place and event opening hours: set, edit, reminders, arrival check (3m, 3n)
- [ ] Seat-sale watch is a shared reminder list only (2k). No price lookup

## Phase 4: Go (page 5)
- [ ] Today view, leave-by times, check-ins
- [ ] Today shows ONE alert at a time by priority: safety, closing soon, rain/Plan B, running late, free time (5ad). Briefing is a morning notification
- [ ] Location denied screen with manual pin fallback (5ac)
- [ ] Chat (realtime), meetups/ETA, headcount
- [ ] Mapa: Leaflet + OSM, explore, route, opt-in live location, SOS
- [ ] Offline queue + offline itinerary/docs

## Phase 5: Extras
- [ ] Receipt scan + self-claim (free OCR / free AI tier)
- [ ] Menu pre-order, inuman counter, kahera mode, surprise mode
- [ ] Recap, Wrapped, scrapbook PDF
- [ ] Taglish voice/text expense, daily briefing
- [ ] Desktop layout (page 9)

## Decisions log
- Dec 17: archive is the default end of a trip; delete only after all transfers are verified.
- Dec 17: expense edits keep the co-organizer approval limit (₱10,000) plus an off-by-default "only organizers edit expenses" switch.
- Dec 17: a skipped person on a shared line pays nothing for that line. Skipped jowa: spread to the others or partner covers.
- Dec 17: no desktop organizer hub for now (desktop is not a priority).
- Dec 17: Today = one alert at a time. Split modes beyond Pantay and Per item live under "More ways".
- Dec 17: colour tokens changed for contrast: muted #6B6458, green text #1F6B43, green fill with white text #267A4C, icon grey #8A8170.
- Dec 17: the 5-person usability test (`USABILITY_TEST.md`) is parked. Not a priority.
- (add here)
