# UI leftovers

Generated 2026-12-24 during Phase 10.3 from the "Left out of real page" / "defer" / "flagged" notes across every step in [UI_PLAN.md](UI_PLAN.md)'s Log.

Every step from Phase 0 through Phase 8 built a dev-only mirror at `/dev/screens/<id>`. Nothing in this file is a bug — it's the list of **real-page integrations and new logic** that each step consciously deferred so the visual pass could stay scoped. Pick items from here when wiring real pages or extending the data model.

Grouped three ways per the 10.3 spec:
1. **Needs data** — schema gap (new table, new column, or new aggregation query).
2. **Needs logic** — composable / RPC / engine / wiring that doesn't exist yet.
3. **Decide later** — design or product questions that need human judgement.

Plus a fourth section I added:
4. **Component extraction opportunities** — reusable shapes repeated inline across many dev pages, ready to lift into `src/components/g/`.

---

## 1 · Needs data

Schema / query additions needed before the dev mirror can be ported to the real page.

| From step | Gap | Why |
|---|---|---|
| 1.5 (3y) | `itinerary_days` aggregate at trip-home level | Plan stage's day-strip progress (done/empty + "+") needs a per-day roll-up |
| 1.5 (3y) | Task + room counts at trip-home | Tile row's "Gawain · 4 / Rooms · 3" needs counts surfaced above the sections |
| 1.8 (6d) | `useSettlements.simplified` at page level | Pera balances needs "Simplified from 7 debts to 2 transfers" metadata, not just the row list |
| 1.8 (6d) | Per-counterparty payment-method join into view-model | Each owe-row shows "Bea · GCash · 0917 ••• 4821" — needs profile.handles joined |
| 1.11 (1c) | Unified alerts aggregator feed | Inbox pulls from `useAlerts`, settlements, polls, verifications, member joins — all live in different composables today |
| 2.5 (7h) | Partial-settlement path | `settlements` table is all-or-nothing; partial payments need either `settlements.paid_centavos` or a `settlement_payments` child row |
| 2.5 (8g) | Pay-detail change audit | `profiles.payment_handles` doesn't record edit timestamps for the "updated on Dec 15" trust check |
| 4.4 (1b) | `trip_interests` table | "Interested / Going" RSVP persistence — currently only `trip_members.rsvp` (interested/going/confirmed) exists |
| 4.4 (1b) | Cross-trip open-balance query | "You still owe Carlo ₱620" needs a settlements-across-trips scan |
| 5.2 (1n) | `useSettlements.netByMember(tripId)` | Members list needs per-member balance column |
| 5.3 (1s) | `audit_log` per-event undo metadata | Each edit type needs a restore path (expense soft-delete vs plan swap vs role demotion) |
| 5.4 (1i) | Cross-trips balance roll-up for one pair | "Across 2 trips + 1 hangout" needs a query spanning all shared trips for pair (me, other) |
| 6.3 (2c) | Per-category estimator subtotals | Today the estimator only exposes count of confirmed; needs Transport/Stay/Food/Activities aggregation |
| 6.3 (2c) | Estimate-vs-actual aggregator | New composable joining `bookings` + `expenses` by category |
| 6.4 (4b) | Per-member ambagan payment rows | `ambagans` has `target_amount + due_dates[]` but no per-user installment tracking |
| 6.4 (4c) | `ambagan_installments` view | For the "1st · ₱2,000 · verified by Bea" per-installment shape |
| 6.4 (4b) | `kontris` table + `useKontri` | Kontri (voluntary pledges) is a separate pool from ambagan |
| 7.1 (3f) | `useExpenses.byStopId` | Per-stop "Money here" money aggregation |
| 7.1 (3f) | `useChat.byStopId` | Per-stop chat thread count + preview |
| 7.3 (3c) | Per-room nightly-rate × per-person-night calc | Current RoomsSection splits whole-trip; design wants night-aware |
| 7.3 (3h) | Per-ride seat-to-person assignment relation | `useRides.seatsOf(vanId)` needs a `ride_seat_assignments` table |
| 7.4 (3b) | Task status buckets (unassigned / in-progress / done) | `useTasks.list` returns flat; needs grouped getters |
| 7.4 (3b) | eTravel / per-member doc tracker | No composable exists; 3 members not registered → needs per-member registration status |
| 7.4 (3d) | RSVP state machine with `confirmed = deposit paid` | Current enum stops at `confirmed`; deposit-link not wired |
| 8.1 (5z) | Weather pull per day | Free tier: open-meteo (no key, no cost); fits CLAUDE.md rule 1 |
| 8.2 (5c) | Chat message `parent_id` for threading | Schema check needed — `029_social` added mentions/reactions but threading parent may still be missing |
| 8.2 (5c) | Chat message `kind='expense_card'` type | Inline expense bubbles need a dedicated message kind + settlement/expense join |
| 8.3 (5g) | `useEmergencyContacts` composable | Per-trip emergency contact storage (opt-in, shown only during active trips) |

## 2 · Needs logic

Composables / RPCs / engine extensions / page wiring. All visual patterns already locked in a dev mirror; these are the integration steps.

### Big-bang refactors (prereq for many real-page ports)
- **Split AddExpenseSheet.vue (3319 lines)** into child components per flow (OCR scan / smart-category / attendance / add-ons / group-units / discounts / split-mode calculators). _Noted in 1.9, 2.4, 3.1, 3.3._ No visual change — pure refactor commit, then every subsequent Pera real-page port follows.
- **Pera 4-view router refactor** (Balances/Gastos/Ambagan/Budget hand-rolled → shared GSegment routing). _Noted in 1.8, 3.2._
- **RecapPage "stage=settle + all verified"** branch that flips the whole page to the 0e payoff hero. _Noted in 3.4. Big because Recap is already a mix of settle-board + recap cards; this adds a 3rd mode._

### Composables to add
- `useOrganizerAlerts(tripId)` — 1m aggregator across 5 sources (settlements unverified / joinRequests pending / tasks unassigned / plan hours warnings / sync conflicts). _Noted 5.4._
- `useTripSettings` — permission matrix + switches + approval-above threshold. _5.3._
- `useJoinRequests.list + approve/decline` RPCs. _5.2._
- `useInvites.upgradeGuest(guestId, role)` + claimed-items migration. _5.2._
- `useAuditLog` per-event undo/restore — scaffolded per feature (expense vs plan vs role). _5.3._
- `useMember(tripId, userId)` with between-pair balance + across-trips roll-up. _5.4._
- `useAvailability.toggle(date, state)` — 3-state cycle (free → maybe → off). _6.2._
- `useKontri` — pledge records separate from ambagan. _6.4._
- `usePlaceHours` — OSM Overpass caching + closed-date exceptions. _7.2._
- `useItineraryHoursCheck` — arrival vs stop hours with ok/warn/block tone output. _7.2._
- `useActivity` — Chat/Activity segment source. _8.2._
- `useEmergencyContacts` + SOS broadcast. _8.3._
- `useHolidays(countryCode)` — static JSON for calendar overlays. _6.2, free._

### RPCs to add
- Archive trip + Delete trip (owner-only gate exists in useRole, endpoints unconfirmed). _5.3._
- Lock-the-winner orchestration (adds itinerary stop + booking task + estimate recalc in one server action). _6.1._
- Send-payment-reminder (`sendPaymentReminder(memberId)`). _5.2._
- Back-out slot-offer + settlement-recalc (replacement swap). _6.4._

### Flows to wire
- **MarkPaidSheet payee view (6n)** needs real pay handles + QR encoding of InstaPay payload + reference generator. _3.3._
- **8g pay-detail-change confirm** flow with 7-day lock window. _2.5._
- **Offline-queue proof retry (6ac)** hook into existing offline-queue. _2.5._
- **SyncConflict UI (6r)** — new component wired into offline-queue replay path; only surfaces when replay detects divergent write. _3.5._
- **Password-strength meter (0l)** — needs `zxcvbn` dep (free, MIT) — **asks-first per CLAUDE.md "Ask before adding any service, dependency, or cost"**. _4.3._
- **Attempt-counting & lockout on sign-in (0m)** — not in app today; needs server-side rate-limit + UI "N tries left". _4.1._
- **Low-data toggle (5o)** — client-side flag + CSS-only text rendering for weak-signal scenarios. _2.3._
- **Alert prioritisation (5ad)** — pick the most urgent of {SOS, closing-soon, rain-plan-B, running-late}. _2.3._
- **Long-press gesture on itinerary stop (3o)** — new interaction handler on `ItineraryTimeline` stop rows. _7.1._
- **HomeLayout create-trip sheet real port** + `CloneTripSheet.vue` real port. _4.5._
- **Chat "What did I miss" diff** since `chat_prefs.lastReadAt` (migration 029 added this). _8.2._
- **Morning greeting composable** — current time + first-name. _8.1._
- **LEAVE-BY derivation** — itinerary start + traffic + prep time. _8.1._
- **Hold-3s SOS gesture + broadcast** to trip members + emergency contact. _8.3._

### Parsers / adapters
- **OG-tag paste-link parser (2g)** — server function that fetches OG tags + extracts price via per-provider regex (FB / TikTok / Airbnb / Agoda / Google Maps). Scope: edge function in `supabase/functions/parse_link/`.
- **Receipt OCR (6a)** — Tesseract already in deps; needs pipeline from upload → OCR → suggested items list. _Already partially in AddExpenseSheet; split refactor will expose the entry point._

## 3 · Decide later

Product / design questions with no obviously-right answer. Flagged across multiple steps; each needs a human call before implementation.

| Question | From |
|---|---|
| "Everyday split, no trip" (1d) — is it a lightweight trip or a separate entity? Current app has no such concept. | 5.5 |
| Pera Balances empty state — route through GEmptyState for parity with Gastos, or keep the "all-settled" banner? | 2.6 |
| Weather API — open-meteo (free, no key, OK per rule 1) vs other free tiers? | 8.1 |
| Paste-link parser hosting — Supabase Edge Function vs Cloudflare Worker (both free tier)? | 6.2 |
| Password strength heuristic — zxcvbn dep (asks-first per CLAUDE.md) vs hand-rolled? | 4.3 |
| HomePage split into Home-with-featured + separate `/trips` view (1h screen requires this) — or keep single page? | 4.5 |
| Emergency contact exposure — same "active trip only" rule as location? Currently implied. | 5.4 |
| Shortlist / destination-poll bar-chart pattern — extract to `g/GPollBar` when 2d ranked vote eventually wants same style, or leave inline? | 6.2 |
| Holiday overlay data source — static PH-holidays JSON in repo, or fetch per country? | 6.2 |
| Maybe shelf (P2 feature in plan) — build concurrently with 7.1 stop-swap, or skip entirely? | 7.1 |

## 4 · Component extraction opportunities

Patterns repeated inline across many dev pages. The design discipline was to not pre-abstract, so these are now candidates for a dedicated `fix: extract shared g/ primitives` session. The count column shows how many callers already use the inline shape.

| Candidate | Shape | Callers | Recommendation |
|---|---|---|---|
| **`g/GNotableCard`** | ink border 1.5px + 3px araw offset shadow, no inner padding dictated | 10+: 8l/8d/8f/8k/1u/1r/1i/6s/6r/2b/2c/2d/4b/4c/0e | **Extract soon.** Repeated enough that drift is already appearing (border weight, radius). |
| **`g/GToggleRow`** | GRow with a 38×22 ink-track + araw-thumb toggle in `#right` | 3+: 8a/8i/8b + likely Phase 10 real-page ports | **Extract.** Settings rows will multiply during real-page integration. |
| **`g/GPageHeader`** `variant="light"` | slim 15px-weight-700 title + arrow_back (no bell/menu); not GTopBar | 3: 3c/3h/8b | **Extract** as a GTopBar variant, not a new component |
| **GButton `dahon` variant** | dahon-green fill, white text | 1 (6n Natanggap ko) | **Hold.** If 3.4/7c/0e confirmation flow gets a sibling, extract then. |
| **`g/GStepper`** | ± buttons + numeric centre | 1 (6l Shares editor) | **Hold.** Rooms/Rides may want it in a real port of 7.3. |
| **`g/GStatusRail`** | 4px left-edge coloured bar on a GRow | 1 (7c Settlement board transfers) | **Hold.** |
| **`g/GMapHero`** | 120px pseudo-OSM tile with pin + attribution | 1 (3f Stop detail) | **Hold.** Watch for 5a/5b reuse; extract then. |
| **`g/GCountTile`** | small swatch + big Bricolage number + muted label | 1 (3d RSVP summary) | **Hold.** Could land if Organizer hub (1m) adopts the same shape. |

## How to use this file

- When wiring a real page, open the step's commit (`git log --grep "ui(X.Y)"`) + the matching `/dev/screens/<id>` page as your visual source of truth. Check this file for schema/logic gaps that stop you.
- When extending the data model or adding a composable, grep here for callers that will immediately benefit.
- When this file no longer has a row for something you've built, strike it — don't rot.
