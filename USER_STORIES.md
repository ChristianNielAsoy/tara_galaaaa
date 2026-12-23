# Gala — User stories

End-to-end walkthroughs of the golden paths. Each story is one barkada
member going through one real scenario, step by step. Use these to:

- Onboard new contributors — read these before `CLAUDE.md` for the "why"
- Pressure-test design changes — if a story breaks, the change is wrong
- Sanity-check acceptance criteria — a feature isn't done until its story
  reads honestly on a real phone

**Names used throughout** (from `USABILITY_TEST.md`): **Migs** (organizes),
**Bea** (co-organizer), **Kat**, **Pia**, **Jo** (guests). PHP amounts in
integer centavos internally; display in Taglish.

**Status legend** — tells you what each story actually exercises today:

- ✅ **Live** — shipped, runnable against `npm run dev`
- 🚧 **Partial** — some beats work, some stubbed
- 🔜 **Queued** — called out in TODO.md, not yet shipped

See the "What's not real yet" callout at the bottom of each story.

---

## Story 1 — First-time organizer plans Baguio weekend ✅ Live

**Who:** Migs, organizing his first trip in Gala. Installed the PWA last
week from a friend's link.

**Phone:** Android, Chrome. 7pm Tuesday, 3 weeks before the trip.

### Beat 1 — Install prompt → sign in

Migs opens `gala.<domain>` from Bea's WhatsApp link. PWA install banner
fades in after 3s. He taps **Install**. Icon lands on his home screen.

He opens the icon. Lands on `/auth/sign-in` (Gala never shows Home to a
signed-out user — router guard at `src/router/index.js`). Types his email,
taps **Send magic link**. Gets the link in Gmail, taps it. Returns to Gala,
lands on `/auth/setup` because `profile.display_name` is still the trigger
default. Types "Migs" → **Save** → Home.

> **Why it works this way:** no password, no OAuth config pain for the
> organizer, no fake name slipping in to confuse the group later.

### Beat 2 — Create the trip from a template

Home is empty. Big "No trips yet" card with a "+" FAB in the nav bar.
Migs taps **+**.

**Create trip** sheet. Along the top: horizontal picker of templates —
Palawan 4D3N, Baguio weekend, Sagada loop, Siargao chill. Migs taps
**Baguio weekend**. Form prefills: Name="Baguio weekend", Destination
="Baguio", Currency="PHP". Required: **Starts on** (today's date is
default; Migs picks April 3). Taps **Create**.

Behind the scenes: the `start_from_template` RPC ([supabase/migrations/024_trip_templates.sql](supabase/migrations/024_trip_templates.sql))
seeds 3 itinerary days + default slots + currency. Migs lands on
`/trip/<id>/byahe` (Trip tab, Decide stage).

### Beat 3 — Invite the barkada

Decide stage shows "4 slots, 0 members". Migs taps **⋯** (top right) →
**Trip menu** sheet opens → **Invite link**. Sees `gala.<domain>/join/kX3nP`
with a **Copy** button. Taps copy. Pastes into the barkada group chat
with "G ka ba?"

> **What breaks if we got this wrong:** if the link requires sign-in
> before preview, half the group bounces. Gala shows a preview card
> _before_ sign-in: trip name, destination, member count, "Join as guest"
> option. See Story 2.

### Beat 4 — Set the itinerary

Back in Decide → "Add plan" chip. Picks **Where to stay**, polls 3 Airbnb
links. Then **Food plan**, **Day plans**. He adds places from his saved
list; some get flagged "Hours not added yet" (per the maps addendum rule,
Gala never invents place hours).

### Beat 5 — Log first expense (Pantay split)

A week later. He pays ₱3,200 for the Airbnb deposit. Opens **Pera** tab,
taps **+** (center of nav bar) → AddExpenseSheet slides up.

- Amount: `3200.00` (IBM Plex Mono input, keypad respects OS)
- Description: "Airbnb deposit"
- Category: **Stay** chip
- Who paid: Migs (auto, he's signed in)
- Split: **Pantay** chip (equal) — all 5 members
- Tap **Save**

10-second Undo bar appears bottom. He waits it out. Row appears in list
"Day -21 · Airbnb deposit · ₱3,200 · Migs · Pantay / 5". Balance updates:
"Owed ₱2,560 to you" (green).

### What's not real yet

- **Chat integration from +menu:** 🚧 "Log expense" from `ChatPlusSheet.vue`
  opens AddExpenseSheet (just shipped in commit `a536f76`), but the "Poll"
  tile routes to Decide instead of opening a poll composer inline.
- **Maps for place search:** 🚧 current MapaPage uses Leaflet + OSM tiles
  (policy-violating). Being rewritten to MapLibre + PMTiles.

---

## Story 2 — Guest joins via link, doesn't want an account ✅ Live

**Who:** Jo. Doesn't want to sign up for another thing. Gets Migs's link
in WhatsApp.

**Phone:** iPhone, Safari. 10pm Wednesday.

### Beat 1 — Preview without sign-in

Jo taps the link. Lands on `/join/kX3nP`. Sees:

- "Baguio weekend"
- "Baguio · Apr 3–5"
- Member avatars: Migs + Bea so far
- **Two buttons:** [Sign in to join] and [Join as guest]

> **Why this matters:** the preview comes from the `get_trip_preview` RPC
> ([supabase/migrations/005_rpc.sql](supabase/migrations/005_rpc.sql))
> which is `SECURITY DEFINER` and callable by anon users. Without this,
> the RLS on `trips` would block the preview and Jo would see "trip not
> found".

### Beat 2 — Sign in anonymously

Jo taps **Join as guest**. Behind the scenes: `supabase.auth.signInAnonymously()`.
No email, no password — Supabase mints a session with `is_anonymous: true`.

Prompted inline: "Anong tawag sa'yo?" Jo types "Jo" → **Sagut**. Trip
loads. Jo lands on `/trip/<id>/byahe` with role='guest'.

### Beat 3 — Guest uses the trip normally

Jo opens **Pera** tab. Sees "Walang gastos pa" (no expenses yet because
he hasn't been added to the deposit expense from Story 1 — Migs added it
before Jo joined).

Migs messages the chat: "@jo added you to the deposit." Jo refreshes,
sees "Day -21 · Airbnb deposit · ₱3,200 · Migs · split 5 ways including Jo".
Balance: "You owe Migs ₱640". Taps balance → Bakit? → sees the math.

### Beat 4 — Upgrade prompt 1 week in

Jo's been using Gala as a guest for 7 days. On next open, `GuestUpgradeSheet.vue`
appears: "Save your trips to an account? Your messages and balance stay
exactly the same." Jo picks **Later**. The 7-day cooldown resets.

> **What breaks if we got this wrong:** an aggressive upgrade prompt
> kills the whole point of anonymous-join. Jo should be able to live as a
> guest for the whole trip if he wants. The prompt is a nudge, not a wall.

### What's not real yet

- **Push notifications to guests:** 🔜 anonymous users don't have
  `push_subscriptions` wired yet (Supabase anon users don't surface an
  email for VAPID association). Social commit #5 will add this.

---

## Story 3 — Day-of chaos: 2 hours before the boat ✅ Live

**Who:** Kat, on the actual trip, Day 2. She's at the room, Bea went out,
Migs is already at the port, Pia is late, Jo overslept.

**Phone:** Android. 5:30 AM. Boat at 7:30 AM. Still dark.

### Beat 1 — TodayPage shows the alert

Kat opens Gala. Nav tab defaults to **Trip → Go (TodayPage)** because the
trip has a current-day slot. The screen shows a single prominent alert at
the top:

> ⏰ **Leave by 6:15 — Siargao bangka boarding**
> Departure 7:30 · 1h 15min ride to port
> _Based on your Google Maps ETA + 10 min buffer_

Below it: a compact list — "Day 2 of 5 · Sat Apr 3" + weather (sunny,
28°C) + the day's slots.

> **Why this works:** per the addendum, only ONE alert at a time on Today
> ([src/pages/trip/TodayPage.vue](src/pages/trip/TodayPage.vue)). The
> alert is computed from slot `start_time` - travel estimate - buffer.
> No stacked notifications competing for the thumb.

### Beat 2 — Check-in

Kat taps **Nandito na ako** (I'm here) on the Siargao port row. Behind
the scenes: `useCheckins` inserts a `slot_checkins` row with
`checked_in_at = now()`. Her avatar lights up on the slot in the
barkada's view.

### Beat 3 — Nudge Pia via chat

Kat taps **Chat** in the nav bar. Scrolls to compose. Types `@`. Picker
pops up (commit `a536f76`): @everyone, @organizers, @bea, @jo, @kat,
@migs, @pia. Starts typing `pi` — list filters to just `@pia`. Taps.
Insert becomes `@pia `. Continues: "@pia nasaan ka na". Taps **Send**.

> Behind the scenes: `parseMentions` ([src/engine/mentions.ts](src/engine/mentions.ts))
> resolves `@pia` to `p-pia`, inserts `message_mentions` row. Per
> `shouldNotify` ([src/engine/notifyRules.ts](src/engine/notifyRules.ts)),
> mentions bypass Pia's mute/quiet-hours settings — she gets the push.

### Beat 4 — Share location to the group

Kat taps **+** (compose bar) → **Share location**. Browser asks for
geolocation permission. Grants. Message appears in chat:
"📍 https://www.openstreetmap.org/?mlat=9.7984&mlon=126.0587..."

Migs sees it, replies: "Oks, hintayin ko kayo."

### What's not real yet

- **Live breadcrumb on map:** 🚧 current `MapaPage` shows last position
  pins via realtime, but doesn't persist positions to `location_shares`
  for the "who's far or late" query. Maps commit C2.
- **Running late push automatically:** 🔜 the alert is a display — it
  doesn't fire push to organizers when someone misses a leave-by.
  Addendum says mention + leave-by + running-late + SOS + payment-due
  bypass mute. Push dispatch is social commit #5.

---

## Story 4 — Someone backs out the night before 🚧 Partial

**Who:** Bea, co-organizer. Jo messaged "wala pako pera sorry, next time
na lang" at 11pm the night before the trip.

**Phone:** iPhone, Safari. Mid-pack, mid-wine.

### Beat 1 — Open the trip, feel the panic

Bea opens Gala → Trip → Decide. Taps **⋯** → **Members**. Sees the 5-row
list with roles. Jo's row at the bottom, role='member'.

### Beat 2 — Try to remove Jo

Bea taps Jo's row → **Remove from trip**. Confirmation dialog:

> **Can't remove Jo — ₱640 open**
> Jo owes Migs ₱640 for the Airbnb deposit.
> **Options:**
>
> 1. Settle the ₱640 first (opens Settle)
> 2. Forgive the ₱640 (requires Migs to confirm)
> 3. Cancel

> **Why this exists:** CLAUDE.md hard rule 6 — removing a member is
> blocked while they owe or are owed. Keeps balances honest. See
> `supabase/migrations/016_barkada_kick.sql`.

### Beat 3 — Forgive route (Migs confirms)

Bea picks option 2. A chat message auto-posts: "Bea wants to forgive Jo's
₱640. @migs, confirm?" Migs sees the push, opens, taps **Confirm**.

Shares recompute. Migs absorbs the ₱640 (his `netCentavos` drops). The
`expense_shares` rows for Jo get marked `absorbed_by = p-migs`. Audit
log captures the change.

Jo's row disappears from Members. Shows as "Former member" on past
expenses so historical balances stay honest (CLAUDE.md hard rule 6).

### Beat 4 — Rebalance notification

Bea, Kat, Pia get a push: "Share update — Jo left, Migs absorbed ₱640.
Open to review?" Tapping opens **Pera** with a highlighted-row banner.

### What's not real yet

- **Forgive flow + co-confirm sheet:** 🔜 the "forgive this expense" UX
  doesn't exist yet. Current code blocks remove and tells you to settle,
  period. Addendum §20 (Disputes & approvals) covers the shape but UI
  is queued.
- **Audit log surfacing:** ✅ audit_log inserts happen on expense
  changes, but there's no "History" screen reading them yet.

---

## Story 5 — Post-trip settle ✅ Live

**Who:** Migs. It's been 3 days since they got back. Time to settle.

**Phone:** Android, at his desk.

### Beat 1 — Last call

Migs opens Trip → Settle stage. Top of screen: "Last call para sa gastos
— i-close na?" with a timer "48 hours left". He hits **Close trip** →
confirmation → settlement list locks.

### Beat 2 — Review balances

The Settle screen shows minimum-transfer list (from `minTransfers()` in
[src/engine/balance.ts](src/engine/balance.ts)):

- Jo → Migs · ₱640 · pending
- Kat → Bea · ₱1,240 · pending
- Pia → Bea · ₱540 · pending

Migs is owed ₱640 (from Jo — he forgave this in Story 4 so this row is
actually gone; let's say Kat → Migs · ₱320 for pass-by-hand money he
spotted Kat).

### Beat 3 — Kat marks paid

Kat gets the push "₱320 due to Migs". Opens Gala → Pera → Settle. Taps
her row **Mark as paid**. Optional: add a GCash proof photo
(`supabase.storage.upload('proof-photos/...')`). Taps **Nagbayad na**.
Status: yellow → pending-verify.

### Beat 4 — Migs verifies

Migs gets push. Opens Pera → Settle. Sees Kat's row with the proof photo.
Taps **Verified**. Status: green. Avatar + "✓" in the row.

### Beat 5 — Archive

After every row is green, the trip auto-eligible-for-archive. Migs taps
**⋯** → **Archive trip**. One-way confirmation (shows export link first:
"Export JSON + CSV before archiving?"). Migs taps **Export**, saves the
ZIP, then **Archive**.

Trip moves to Home → **Archived** section (collapsed by default).

### Beat 6 — Recap PDF

Before archiving, Migs stops on the **Recap** stage. Sees share-card
preview: stats grid (Days: 5, Gastos: ₱24,500, Photos: 42, Awards: "Most
generous — Migs"). Taps **Export PDF** → PDF downloads with the recap
screens + a per-person balance sheet. Shares in the group chat.

### What's not real yet

- **Awards engine:** 🚧 UI shows the placeholder stats but doesn't
  compute "Most generous" etc. from `expense_shares`. Phase 7 shipped
  the layout; the awards computation is queued.
- **Partial payments:** 🔜 settle currently assumes atomic settle. The
  brief calls out partial payments (Jo pays ₱200 now, ₱440 next week);
  not built.

---

## Story 6 — Signal dies on Siargao 🔜 Queued (partial)

**Who:** Pia. Siargao. 2 bars of signal that drops to zero at Cloud 9.

**Phone:** Android. Rain.

### Beat 1 — Open Gala, no signal

Pia opens the installed PWA. Service worker serves the app shell from
cache. She sees her last-cached state: Day 3 of 5, slot list, the
Airbnb address. No loading spinners — Gala's offline-first policy
(CLAUDE.md hard rule 7).

### Beat 2 — Log an expense offline

She paid ₱450 cash for lunch. Opens **Pera** → **+** → AddExpenseSheet.
Fills in: 450, "Lunch Cloud 9 cafe", Food, Pantay, 4 people. Taps
**Save**.

Offline banner appears bottom: "🌐 Offline — 1 change queued". Behind the
scenes: `useOfflineStore.wrapWrite()` ([src/stores/offline.ts](src/stores/offline.ts))
stored the insert in idb-keyval with an idempotency key. The optimistic
expense row appears in the list immediately with a "queued" chip.

### Beat 3 — SOS button (map tab)

Pia twisted her ankle. Opens Mapa tab. Taps red SOS FAB (bottom-right,
CLAUDE.md hard rule). SOS sheet:

- **📞 Call 911** (tel: link — works even offline, uses native dialer)
- **📞 Call 117** (national emergency)
- **📍 Share my location** (uses `navigator.geolocation` → copies
  OpenStreetMap link to clipboard since `navigator.share` may queue
  offline too)

She taps Share location. OpenStreetMap link copied. Pastes into the
group chat (which also queues). Done in 3 taps from Mapa.

### Beat 4 — Signal returns

She gets back to the Airbnb. Signal returns. Offline banner changes:
"🌐 Online — syncing 2 changes". Both the expense + the chat message
flush to Supabase. The "queued" chip on the expense flips to "synced".

### Beat 5 — Offline map tiles

She opens Mapa to find a pharmacy. **No tiles load.** Empty grey
grid with just her last marker and the SOS button.

> **Why this is the biggest gap:** current MapaPage uses `tile.openstreetmap.org`
> which cannot be prefetched (OSM tile policy). Even if signal was
> available briefly earlier, no tiles got cached. **This is exactly why
> the maps addendum exists** — move to PMTiles + Protomaps + explicit
> offline-area download so Pia can download Siargao before leaving
> Manila.

### What's not real yet

- **Offline map tiles:** 🔜 the whole maps commit series (B+C in maps
  plan). Today: offline = empty grid on Mapa.
- **SOS "Nearest hospital" link:** 🔜 would require place data for
  hospitals in the current bounding box. Addendum §29–30 (Getting around
  - Safety) covers this.
- **Offline banner:** ✅ shows via `useOfflineStore`, wire-through to
  AddExpenseSheet + ChatPage already live.

---

## Writing more stories — rules of the road

If you add a Story 7+:

1. **Use real names from this file** — Migs/Bea/Kat/Pia/Jo. Consistency
   makes the stories feel like one group, not disposable actors.
2. **Pick a specific time + device** — "7pm Tuesday, Android Chrome" not
   "sometime". Grounds the story in testable conditions.
3. **One screen per beat, max two taps per beat** — if a beat needs
   more, the design is wrong or the beat should be two.
4. **Call out the "why"** — one line per beat linking to the file or
   hard rule that makes it work that way.
5. **End with "What's not real yet"** — be ruthlessly honest. If a step
   is a mockup today, mark it 🔜. Future-you will thank present-you.
6. **Never invent product behaviour** — if you want a feature that
   doesn't exist, put it in TODO and come back when it's built.

Stories are living docs. Delete or revise when the product moves.
