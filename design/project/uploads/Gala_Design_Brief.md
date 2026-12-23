# Gala — Product Logic and Market Research

December 2026. This document describes what Gala does and what the market says. It is **not** design direction: visual identity, layout and interaction are left open.

**Scope:** a personal app for my own friend groups. There are no subscriptions, no monetization and no payment processing. Gala only records who paid what; the money itself moves through GCash, Maya, bank or cash, outside the app.

**Cost rule: everything free (₱0/month).** Use only free tiers that need no credit card. There are no paid APIs and no card-on-file services, which rules out Google Places and paid AI APIs. When a feature would need a paid service, fall back to a free one (open map data, on-device processing, a free AI tier) or let the user do it by hand.

---

# PART A — PRODUCT LOGIC

## What it is

Gala is a web app (installable, used mostly on phones) for Filipino friend groups ("barkada") to plan a trip together and split the costs fairly. It covers the full trip lifecycle: **decide → plan → collect → travel → spend → settle → remember**.

## Who uses it

- **Planner / Organizer**: creates the trip, invites people, drives decisions, books, logs most expenses and follows up on payments. This is the person most at risk of burnout (see B3).
- **Member**: joins through a link, votes, checks the plan, logs some expenses, wants to know what they owe and to whom.
- **Guest**: in the trip without a full account (view balances, claim items, pay).

## Core entities

Trip · Member · Trip Member (with role) · Guest · Poll / Vote · Itinerary Event · Booking / Document · Trip Fund (pot) · Contribution · Expense · Expense Item · Expense Split/Share · Settlement · Packing Item · Task · Activity Log · Comment / Reaction · Notification · Chat Message · Location Share · Check-in · Meetup Point · Vehicle / Seat · Room Assignment · Photo · Emergency Info · Sub-group · Stop Rating · Journal Entry · Kahera Cash Log · Trip Template · Barkada Group · Attendance · Back-out Rule · Cost Estimate · Room · Discount · Transfer · Dispute · Menu · Menu Item · Pre-order · Place · Saved Place · Shortlist / Board · Option · Option Thread · Veto · Trip Recap · Payment Method (saved QR / account) · User Profile & Preferences

Items marked **[NEW]** below come from the research in Part B. They are not yet in the V2 plan.

---

## Main processes

### 1. Account & identity

Sign up / sign in → profile (name, avatar, default currency, payment handles such as an InstaPay QR, GCash or Maya number, or bank) → preferences.
**[NEW] Saved payment details ("how to pay me"):**

- Each member saves the ways to pay them once: GCash, Maya, bank account (bank name, account name, number), InstaPay QR, or cash only. A member can save several and mark one as the default.
- **QR upload:** upload a screenshot of your GCash, Maya or bank QR. Gala reads it to check that it's a valid QR and shows the account name inside it, so the owner can confirm it's theirs.
- **Per trip or group:** choose which method to show for a given trip (e.g., Maya for the office trip, GCash for the barkada).
- **When someone pays you:** the transfer screen shows your default method with the exact amount. The payer can copy the number or amount in one tap, or save the QR to their gallery and upload it in their wallet app's scanner.
- **Privacy:** details are visible only to members of trips and groups you're in, never public. Gala stores only details for receiving money (no passwords, PINs or card numbers).
- **Change alert:** if a member changes their payment details, the group sees "Juan updated his GCash number", to guard against scams or a wrong number.
  **[NEW] Guest access:** anyone with the trip link can view balances, claim their receipt items and mark payments without creating an account. They can upgrade to a full account later and keep their history.

### 2. Trip lifecycle

Create trip → invite → **decide** → plan → **collect** → travel (**chat, locate, meet up, follow the day**) → settle → **recap** → archive.
Status: planning → active → completed → archived.

### 3. Invite & join

The organizer shares a link or QR code → the recipient previews the trip → joins as a member or guest → gets a role.
**[NEW] RSVP / commitment state:** interested → going → confirmed (a deposit has been paid). This shows who is really in before anyone books.

### 4. Roles & permissions (per trip)

Owner · Co-organizer · Member · Viewer/Guest.
The role controls who can edit the trip, itinerary, expenses and members, and who can approve settlements.
**[NEW] Edit history:** every change to an expense is logged with who made it and when, and deleted expenses can be restored. (Splitwise groups have no admins, so anyone can edit or delete an expense. Gala's roles plus an audit trail answer this.)

### 5. [NEW] Group decisions

Polls on dates, destination, stays, activities and budget range. Members can propose options, comment, and vote (simple or ranked). Availability matching helps pick dates. A winning option can be "locked", which turns it into a trip field, an itinerary event or a booking.

### 6. [NEW] Shortlists & place threads (compare and decide)

A board per decision ("Where to stay", "Dinner Day 1", "Island hopping operator") where the group collects options, talks about each one, votes and picks.

- **Add an option** by pasting a link (Facebook page or post, TikTok, Instagram, Google Maps, Airbnb, Booking/Agoda, a resort site) or by picking a place from the Explore map. Gala shows a preview card (name, photo, caption). Links from private Facebook groups or private accounts can't preview, so the member adds a title, price and screenshot by hand.
- **One thread per option:** each option has its own sub-chat for questions, reviews, screenshots and "nakapunta na ako dito" stories, so the discussion doesn't get buried in the main trip chat.
- **Vote:** upvote, a ranked choice, or "ayaw ko" (a veto, with a reason). The group sees the live ranking and who hasn't voted yet. The organizer can set a deadline.
- **Add, edit, remove:** any member can add options. Removing is done by whoever added the option or by an organizer, and removed options are archived with a reason ("fully booked", "too far"), not deleted, so the reason is kept.
- **Compare:** pick 2–4 options to see them side by side: price per head (using the group's headcount), total cost, distance or travel time, capacity, inclusions (breakfast, pool, parking), rating, pros and cons from the threads, vote count, and fit with the group's budget range and dietary needs.
- **Decide:** lock the winner. It becomes an itinerary stop or a booking with the link attached; the runners-up stay as Plan B.
- **Private to the group,** like everything else in Gala. A reusable barkada board keeps good options across trips (ties into the someday list).

### 7. Itinerary

Day-by-day events (time, place, notes, map location), with each event linkable to its expenses.
**[NEW] Import:** places from shared links or screenshots (TikTok, Instagram, Facebook posts, Maps links) and bookings from forwarded confirmation emails or PDFs go straight into the itinerary and the document vault.

### 8. [NEW] Trip Fund (pre-collection / "ambagan pot")

Many group trips fail at the deposit stage. The trip fund collects money **before** spending:

- The organizer sets a target, a per-person amount (or a Kontri voluntary pledge) and due dates.
- It supports a deposit plus installments, with automatic reminders as due dates approach.
- Contributions are recorded per member, with proof (tracking only; nothing is collected through the app). Status: pledged → paid → verified.
- Spending can be drawn from the fund. Leftovers or shortfalls flow into the final settlement automatically.

### 9. Expense logging

An expense records amount, currency, category, date, payer(s), split, payment method (cash, e-wallet, card, bank, trip fund), receipt, location and an optional itinerary link.
Entry methods: manual (with a built-in calculator) · **[NEW] receipt scan** (extracts store, line items, tax/service charge and total, using free on-device text recognition or a free AI tier; always editable) · **[NEW] offline entry** that syncs later.

### 10. Split logic (the core differentiator)

One expense can mix modes across its items:

- **Equal**: divided among the selected members.
- **Custom**: exact amount per person; the amounts must add up to the total.
- **Shares**: weighted parts.
- **Item-based**: each item is assigned to the people who consumed it, including partial quantities ("2 of the 3 beers").
- **Libre**: one person treats; that item or expense isn't split.
- **Kontri**: each member freely pledges what they'll chip in.
- **Exclusions**: a member is left out of specific items (e.g., no pork, no alcohol).
- **[NEW] Self-claim:** after a receipt scan, each member taps their own items from their phone or via a QR code at the table, so the organizer doesn't have to assign them.
- **[NEW] Group units:** a couple or family counts as one unit, and kids can be set to pay zero.
- **[NEW] Proportional service charge, tax and tip:** distributed by each person's item total.
- **Multi-currency:** each expense records the rate used, with an automatic rate suggestion that can be overridden.

Every change recalculates the balances and shows the reasoning (why each person owes what).

### 11. Settlement

- Net balances are simplified to the fewest transfers.
- **[NEW] Pay where Filipinos pay:** each transfer shows the payee's InstaPay QR or wallet handle with the amount, plus a copy-ready reference. Gala records the payment; it does not move money.
- **Two-step verification:** the payer marks it paid (with optional proof) → the receiver verifies. Status: pending → paid → verified (or cancelled).
- **[NEW] Neutral nudges:** the system, not a friend, sends reminders on a schedule the group agreed on. This takes the awkwardness out of chasing people for money.
- **[NEW] Partial payments** and **cross-trip balances** (net what A owes B across several trips).
- The trip is settled when every transfer is verified.

### 12. [NEW] Barkada groups (above trips)

- A persistent group (e.g., "College Barkada", "Office Tropa") that holds members, their payment handles and preferences, so you don't re-invite everyone per trip.
- Trips, everyday splits and balances all live under the group; members can belong to many groups.
- Group-level balance: what everyone owes each other across all trips and hangouts.

### 13. [NEW] Everyday splits (non-trip)

- Quick split for regular hangouts (dinner, inuman, birthday gift, Grab ride) without creating a trip.
- Uses the same split logic and settlement, and rolls into the group balance.

### 14. [NEW] Member profile & preferences

- Dietary restrictions and allergies, seat and room preferences, shirt size (for team shirts), emergency contact, payment handles.
- Shared only with the groups the member is in; it auto-fills splits, menus, packing and safety info.

### 15. [NEW] Partial attendance

- Members who arrive late or leave early (joins Day 2, leaves Day 3) only pay for the days and nights they were there.
- Per-expense "who was present" defaults from attendance dates, which can be changed.
- Lodging split by nights stayed.

### 16. [NEW] Back-outs & replacements

- Back-out rules the group agrees on upfront: who absorbs non-refundable costs (the person backing out, split by the group, or shared until a replacement is found).
- A replacement member takes over the slot and its costs; the original member's deposit is refunded or carried over automatically.
- Clear record of what was refundable vs. non-refundable per booking.

### 17. [NEW] Cost estimator ("magkano per head?")

- Before committing: an estimated total per person broken down by transport, stay, food and activities.
- Compare options side by side by per-head cost (e.g., Airbnb vs. resort, van vs. bus).
- Updates as bookings are confirmed and actual spending comes in (estimated vs. actual).

### 18. [NEW] Room-based lodging costs

- Rooms with different prices or sizes (aircon vs. fan, big bed vs. floor mattress, private room vs. shared) are split by who stays where.
- Links to room assignments.

### 19. [NEW] PH-specific money rules

- **Senior/PWD discounts:** the 20% discount applies only to that member's share, not to the whole bill.
- **Promos and vouchers:** a discount can apply to the whole bill or to one person's items, and the split follows.
- **Rounding:** choose how amounts are rounded (to ₱1 or ₱5) and who absorbs the difference, so there are no centavo arguments.
- **Refunds and income:** deposits returned, cashback or money won are credited back to the right people.
- **Pahiram/abono transfers:** money lent or fronted between members that isn't an expense.

### 20. [NEW] Disputes & approvals

- A member can flag an expense or item ("I didn't eat that", "wrong amount") with a comment; the payer or organizer resolves it.
- Optional approval for big expenses above a set amount before they count in balances.
- Balances show which items are disputed.

### 21. [NEW] Closing a trip

- The organizer starts closing: last call for expenses → final review period → balances are locked → the trip moves to settled and read-only.
- Late expenses after closing go to the group balance.

### 22. [NEW] Sync, language & data

- Real-time sync with conflict handling when two people edit the same expense offline (both versions kept, someone picks).
- English / Filipino / Taglish language options.
- Export all your data; delete your account, with your past shares kept anonymized so others' balances stay correct.

### 23. Budget & insights

Budget vs. actual by category, day and member. Live trip status (spend pace, who has logged today, remaining budget per day) and plain-language insights.

### 24. Shared trip tools

Packing list (assignable) · **[NEW] Task board** (who books what, who brings what, so the planner can delegate) · Documents vault · Activity feed with comments and reactions · **[NEW] Group-chat share:** one-tap formatted summaries (balances, itinerary, what you owe) to Messenger, Viber or other chats.

### 25. [NEW] Trip chat

- One group chat per trip, so trip talk doesn't get lost in Messenger.
- Reply threads attached to an itinerary stop, an expense or a poll ("what time do we leave for this?").
- Pinned info: hotel address, Wi-Fi password, door code, contact numbers.
- Quick actions inside chat: log an expense, start a poll, share location, send "on my way".
- @mentions, reactions, photos and voice notes.
- Works offline: messages queue and send when signal comes back.

### 26. [NEW] Live location (opt-in)

- Each member chooses to share live location with the group, for a set time ("until 10 PM") or for the whole active trip.
- Map view of where everyone is, plus last-seen time when signal drops.
- Auto-stops when the trip ends. Pause anytime.
- Low-battery and no-signal states are shown so nobody panics.

### 27. [NEW] Meetups & ETA

- Set a meetup point and time ("lobby 7:00 AM", "pier 2").
- Each member's ETA to the meetup point or the next itinerary stop.
- One-tap status: on my way · running late (+15 min) · arrived.
- Headcount / roll call: "Kumpleto na ba?" shows who has arrived and who hasn't, before the van leaves.
- Alert the organizer when someone is far from the group or late past a set time.

### 28. [NEW] Live timeline ("Today" view)

- Minute-by-minute plan for the current day: now, next, later.
- Countdown to the next stop and to departure times (ferry, flight, van pickup, check-out).
- If the group is late, shift the rest of the day in one tap; conflicts are flagged (e.g., a booking you'd miss).
- Travel time between stops is shown, with a "leave by" time.
- Weather and sunset time for the day; rain alerts for outdoor stops.
- Automatic check-in when the group reaches a stop (or manual check-in), building the real trip log.

### 29. [NEW] Getting around & staying

- Transport plan: who rides which car or van, seat count, driver, pickup order.
- Ferry/flight/bus details with gates, times and booking references.
- Room assignments: who sleeps where, who holds the key.
- Check-out checklist: "did everyone pack their stuff?" before leaving each place.

### 30. [NEW] Safety & emergencies

- Each member's emergency contact (shared only with the trip).
- Local emergency numbers and the nearest hospital or police station for the current location.
- SOS button: sends your location to the group and pins an alert in chat.
- Buddy pairs for night outs or crowded places.
- Offline copies of the itinerary, addresses, map area and IDs/booking documents.

### 31. [NEW] Shared photos

- A trip album everyone uploads to; photos are placed on the timeline and map automatically by time and place.
- Feeds the end-of-trip recap.

### 32. [NEW] Side lists

- Pasalubong list (who wants what, who's buying it, linked to expenses).
- Shopping / grocery list for the stay, linked to expenses.

### 33. [NEW] Stop-to-stop routes (activity → next activity)

- For every pair of consecutive stops: distance, estimated travel time and the route on the map.
- Travel mode per leg: walk, car/van, motorcycle, or a manual mode for local transport (tricycle, jeep, habal-habal, boat) with notes such as fare and where to ride.
- "Leave by" time for each leg, based on travel time plus a buffer.
- Flags an unrealistic plan (e.g., a 40-minute ride squeezed into a 15-minute gap).
- Whole-day route view, with a suggested stop order that cuts travel time.
- One tap opens the leg in Google Maps, Waze or Grab.
- A transport leg can be logged straight as an expense (tricycle fare, gas, parking).
- Live: once the group leaves a stop, the ETA to the next one updates (ties into Meetups & ETA).

### 34. [NEW] Explore & suggestions (map discovery)

**Explore map**

- Browse the area around the destination, your current location, the next stop or the whole route.
- Category filters: cafés, restaurants, attractions, beaches, viewpoints, nightlife, malls, hotels/resorts, plus essentials (ATM, pharmacy, convenience store, gas, hospital).
- Refine by open now, price level, rating, distance or travel time, and group fit: dietary needs from member profiles (vegetarian, halal, no pork), budget per head from the private budget check, and seats for a big group.
- Place card: photos, rating, hours, price range, menu link, distance from where you are.
- From a place card: add it to the itinerary, save it to the trip's idea board, start a poll ("which café?"), or attach its menu for pre-ordering.

**Suggestions**

- **Where to next?** Destination ideas based on budget per head, travel time from home, upcoming long weekends and what the group has liked before.
- **Fill the gap:** when there's free time between two stops, suggests something nearby that fits the gap.
- **Rainy-day swaps:** indoor options near an outdoor stop when rain is forecast.
- **Near the route:** food or rest stops along a long drive.
- **Barkada picks:** places the group rated highly on past trips and places saved from TikTok, Instagram and Facebook.

**Saved places**

- A barkada "someday" list of places to visit, which can turn into a trip later.

**Where the place data comes from**

- **OpenStreetMap (free, no key, no card):** the source of map display and nearby places for every category filter. Philippine coverage is patchier, so the group can add or fix places, menus, hours and prices themselves, and these become shared knowledge for future trips.
- **Not used:** Google Places, because it requires a billing account with a card on file.
- Store the group's own notes, ratings and photos alongside each place.

### 35. [NEW] Social media connections

What works:

- **Sign in with Facebook or Google.**
- **Find friends:** only friends who also use Gala and allowed it (Facebook's limit).
- **Save ideas from posts:** paste a TikTok, Instagram or Facebook link and Gala shows a preview card, then adds it to a shortlist (with its own thread), the trip's idea board, or as an itinerary stop (both platforms allow public previews without special approval).
- **Share out:** send invite links, summaries, recap images and the itinerary to Messenger, Viber, Facebook, Instagram Stories or TikTok through the phone's share menu.
- **Tag places:** link a stop to its Facebook page or Instagram location for reviews and photos.

Not possible (platform limits):

- Reading Messenger group chats or importing them.
- Auto-posting to someone's timeline.
- Pulling a full friends list.

### 36. [NEW] Before-trip extras

- **Private budget check:** each member enters a budget range anonymously; the planner only sees the group's comfortable range. Nobody has to admit "wala akong pera" out loud.
- **Travel docs checklist per member:** passport validity, visa status, eTravel registration, travel tax, valid IDs, with reminders before deadlines.
- **Leave tracker:** each member marks their leave as not filed, filed or approved.
- **Long weekend finder:** suggests trip dates from the PH holiday calendar.
- **Seat sale watch:** a shared reminder list for promo fares on target routes.
- **Trip templates:** start a new trip from a past one (itinerary, packing list, budget).
- **Hype tools:** shared playlist link, OOTD theme per day, countdown posts in chat.

### 37. [NEW] During-trip extras

- **Menu & pre-order (inside Gala, no restaurant integration):**
  - Attach a menu to any food stop in the itinerary (café, restaurant, food stall).
  - Add the menu by snapping or uploading a photo of it (AI reads the dishes and prices), pasting a link, or typing it in. Members can fix wrong prices.
  - Each member picks their dishes in advance, with quantity, notes ("no onions", "less ice") and size.
  - Shared dishes: mark a dish as "share" and pick who's sharing it.
  - Each member sees their estimated total, and the group sees the estimated bill against the meal budget.
  - Dietary flags: a warning if someone picks a dish against their own restrictions.
  - Combined order list grouped by dish ("3× Iced Latte, 2× Carbonara") to read to the waiter or show on screen.
  - Members can change picks until a lock time the organizer sets.
  - At the venue, the pre-order turns into the expense: actual prices, service charge and add-ons are adjusted, then the item split is done automatically.
  - Saved menus are reused the next time anyone adds the same place.
  - No pre-order? Group order mode still works at the table: each member adds their own order before the food arrives.
- **Inuman counter:** tap per bottle or shot per person; alcohol is split by actual consumption.
- **Kahera mode:** one member holds the common cash; the app tracks cash in, cash out and the remaining balance, which feeds the settlement.
- **Cash planner:** estimates how much physical cash to bring for places with no e-wallet or card acceptance.
- **"Sino taya?" picker:** a random spin wheel for who pays, who drives, who wakes up first, room or bed picks.
- **Call time alarm:** a group wake-up that keeps ringing until each member taps "gising na"; the group sees who's still asleep.
- **Plan B stops:** a backup activity attached to an outdoor stop, suggested automatically on a rain alert, call time alarm, travel doc deadline, daily briefing, pre-order lock time reminder.
- **Rate each stop:** a quick 1–5 rating and note after visiting; this builds the barkada's own guide for future trips.
- **Quote of the day / inside-joke wall.**
- **Daily awards:** MVP, earliest riser, most libre, last to get ready (voted, or computed where possible).
- **Lost & found board.**
- **Abroad helpers:** quick currency converter and a phrasebook for the destination.

### 38. [NEW] Surprises & sub-groups

- **Surprise mode:** a hidden sub-group (e.g., for a birthday or gift) has its own chat, expenses and split. The celebrant can't see any of it; it merges into the trip's settlement after the reveal.
- **Sub-group budgets:** a couple or family tracks its own pot inside the trip.
- **Private expenses:** personal spending a member tracks only for themselves.

### 39. [NEW] After-trip extras

- **"Settle before next trip" nudge:** open balances from past trips are shown when a member is invited to a new trip.
- **Shared journal:** each member writes one line per day; it feeds the recap.
- **Barkada stats across trips:** trips joined, total libre given, places visited, top categories.
- **"1 year ago today" memories.**
- **Scrapbook PDF:** journal, photos, map and stats in one export.

### 40. [NEW] Smart assistant

- **Taglish voice or text expense:** "ako nagbayad ng 500 sa tricycle para sa lahat" becomes an expense with payer, amount, category and split filled in, ready to confirm.
- **"What did I miss?":** a summary of chat and changes since the member last opened the trip.
- **Daily briefing:** today's plan, weather, leave-by times and what you owe.
- **Smart split defaults:** learns group habits (e.g., one member never joins the alcohol split) and pre-fills them, which can be changed.
- **Ask the trip:** answers questions like "magkano utang ko kay Juan?" or "what time is the ferry?" from the trip's data.

### 41. [NEW] Utilities

- **Calendar sync:** export the itinerary to Google Calendar or other calendars.
- **Low-data mode** for weak signal.
- **Home-screen shortcuts:** quick expense, today's plan, SOS.

### 42. [NEW] Recap & memories

At the end of the trip there's an auto-generated recap: where you went, total spent, top categories, "most libre given", who logged the most, plus photos. It can be shared as an image or reel, exported as a PDF or CSV statement, and there's an annual "Gala Wrapped" across trips. The recap also credits the organizer for their work.

### 43. Notifications

Triggers: poll opened or closed, payment due or overdue, contribution received, new expense, verification needed, member joined, itinerary or booking change, trip countdown, new chat message or mention, "leave by" reminder, someone running late or arrived, headcount incomplete, SOS, rain alert, call time alarm, travel doc deadline, daily briefing.
Channels: in-app and push; email for payment and booking items.

---

## Principles

1. **Take the work off the organizer.** Delegate, automate reminders, give credit.
2. **Let the app be the bad guy.** It sends the reminders and shows neutral math, so friends don't have to chase each other.
3. **Zero friction for the passive member.** No forced sign-up just to see or pay.
4. **Transparent, auditable math:** every peso is explainable, every edit is traceable.
5. **Fit Filipino reality:** libre, kontri, ambagan, abono, mixed cash and e-wallet payments, unstable signal on islands.
6. **Private to the group:** trip data is visible only to its members.
7. **Location is opt-in, time-limited and stops automatically** when the trip ends.

---

# PART B — RESEARCH FINDINGS

**Method:** a review of app-store and Trustpilot reviews, Product Hunt threads, competitor product pages, PH payments news and Filipino travel surveys. Reddit and Facebook groups could not be accessed directly from here, so community sentiment comes from review platforms and press coverage of those discussions. Validate it with a few interviews with real barkadas.

## B1. Competitive landscape

| App                                                           | Strength                                                                                                    | Gap Gala can exploit                                                                                                                                              |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Splitwise**                                                 | Deepest split logic; fewest-transfer simplification; new free Itemize receipt split with QR join (Oct 2026) | Free tier capped at a few expenses/day, ads and 10-second waits → heavy backlash; no planning; groups have no admins                                              |
| **Tricount (bunq)**                                           | Free, no caps, link-to-join; ~16M users; yearly "Wrapped" recap                                             | No itinerary; Premium was discontinued as Tricount folded into the bunq bank; per your 2025 UI analysis doc, its top complaint was the lack of an overview/export |
| **Settle Up / Splid**                                         | Offline, no account needed, multiple payers, weights                                                        | Money only; Europe-centric; no PH payment rails                                                                                                                   |
| **Wanderlog**                                                 | Best map/itinerary, real-time co-editing, link/email import                                                 | Expense tracking is basic; offline needs Pro; no voting                                                                                                           |
| **Troupe**                                                    | Voting on dates, destinations, stays; RSVPs                                                                 | Doesn't build itineraries or split costs                                                                                                                          |
| **Lambus**                                                    | All-in-one (stops, docs, expenses, chat); PRO covers the whole trip incl. friends                           | Smaller; generic, not localized                                                                                                                                   |
| **Polarsteps**                                                | Memories: trip reels, printed travel books; "Travel Together"                                               | Doesn't split costs                                                                                                                                               |
| **SquadTrip / WeTravel**                                      | Deposits, installment plans, reminders for organizers                                                       | Built for paid group-trip businesses, not friends                                                                                                                 |
| **Cash App Pools / PayPal pools**                             | Pre-collect money toward a goal, non-users can pay                                                          | US/EU only; no splitting or itinerary                                                                                                                             |
| **GCash KKB**                                                 | Built into the wallet Filipinos already use; split equally or by item                                       | Single bill only, no trip context; used in scams                                                                                                                  |
| **Local PH entrants** (Ambagan PH, barkada-settle and others) | Barkada positioning, GCash/Maya-ready, Messenger sharing, "kids pay zero" modes                             | Early and small. Being barkada-focused alone is **not** a moat any more                                                                                           |

**Takeaway:** most groups still end up using two apps, one for planning and one for money. Nobody combines **decide + collect + split + settle on PH rails + remember**.

## B2. What users complain about (pain → Gala response)

| Pain (evidence)                                                                               | Gala response                            |
| --------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Everyone must download and sign up                                                            | Guest access, link/QR join               |
| Itemizing restaurant bills by hand                                                            | AI scan + self-claim                     |
| Collecting money upfront takes too long; groups lose their first-choice stay                  | Trip Fund with deposits and installments |
| Awkwardness: many people would rather quietly overpay than raise money issues (a "peace tax") | Neutral nudges, transparent math         |
| Anyone can edit or delete expenses (Splitwise)                                                | Roles + edit history                     |
| No overview/export (Tricount's top complaint, per your UI analysis doc)                       | Recap, PDF/CSV statement, chat share     |
| Offline needs a paid tier (Wanderlog)                                                         | Offline entry included                   |
| Couples treated as two people                                                                 | Group units                              |

## B3. Filipino market signals

- **Organizer dependency:** in Klook research, nearly 3 in 4 Filipino group trips would not get past planning without a designated planner, and travel planning was named the "least thanked task". → Organizer relief and credit is a core value proposition, not a nice-to-have.
- **Domestic and short-haul demand is strong:** 71% of Filipinos traveled domestically in 2025; nearby Asia (Vietnam, Taiwan, Thailand) is rising; affordability is the top driver. → Peso-first budgeting and multi-currency for nearby Asia.
- **Payment rails:** in July 2026 the BSP split QR codes into **QR Ph (person to merchant)** and **InstaPay QR (person to person)**. Fees on InstaPay transfers from GCash and Maya were cut to ₱10. → Settlement should be built around InstaPay QR and wallet handles.
- **Culture words to support in logic:** libre, kontri, ambagan, **abono** (paying for someone in advance and expecting to be repaid), KKB (kanya-kanyang bayad, everyone pays their own).
- **Scam awareness:** GCash KKB has been used in scams since 2021. → Verified members, clear payee identity, no in-app requests from strangers.

## B4. Gaps no one fills (innovation opportunities)

1. **One flow from decision to settlement:** vote → lock → collect deposits → book → spend → settle → recap, all in one place.
2. **Trip Fund + Kontri:** a pre-trip pot that supports voluntary pledges, not just equal shares.
3. **Self-claim receipts at the table** via QR, combined with libre, exclusions and partial quantities in one bill.
4. **Organizer credit system:** visible contribution stats, optional "planner's treat" or tip, delegation.
5. **Settlement over PH rails:** InstaPay QR plus two-step verification and a proof trail.
6. **App-as-bad-guy reminders** on a schedule the group agreed on.
7. **Abono tracker:** what each person fronted for others before and during the trip, automatically included in settlement.
8. **Barkada Wrapped / trip recap:** a social, shareable moment that also brings in new users.
9. **Offline-first for islands and provinces** with poor signal.

## B5. Features to add to the roadmap (ranked by impact on these pains)

**High:** guest/link access · Trip Fund (deposits, installments, reminders) · AI receipt scan + self-claim · InstaPay QR / wallet handles in settlement · neutral nudges · edit history.
**High (core gaps):** barkada groups · partial attendance · back-out rules · cost estimator per head · disputes · closing a trip · PH money rules (senior/PWD, rounding, vouchers, refunds) · everyday splits · member profile.
**High (deciding):** shortlists with link previews (Facebook, TikTok, Instagram, Maps), one thread per option, votes and vetoes, side-by-side compare, lock the winner.
**High (during the trip):** explore map with filters (cafés, food, attractions) · fill-the-gap suggestions · trip chat · Today view / live timeline · meetups with ETA and headcount · stop-to-stop routes with leave-by times · opt-in live location · offline itinerary and documents.
**Medium:** SOS and emergency info · transport and room assignments · shared album · polls/voting · RSVP states · group units · offline entry · chat share · PDF/CSV export · task board.
**Fun / barkada extras:** menu & pre-order · group order mode · inuman counter · kahera mode · surprise mode · private budget check · travel docs checklist · Sino taya picker · call time alarm · daily awards · Plan B stops.
**Smart:** Taglish voice expense · what did I miss · daily briefing · ask the trip · smart split defaults.
**Later:** where-to-next destination suggestions · someday list · trip templates · leave tracker · long weekend finder · seat sale watch · hype tools · stop ratings · shared journal · barkada stats · memories · scrapbook PDF · calendar sync · low-data mode · shortcuts · Facebook/Google sign-in and share-out · link/screenshot/email import · trip recap and Wrapped · cross-trip balances · printed memory book.

## B6. Risks to watch

- Keep Gala a record-keeper; moving real money brings regulation and isn't needed for personal use.
- **Free-tier limits:** 1 GB of photo storage fills fast, so compress photos on upload or link to a shared album. The database pauses after a week of no use, so a free scheduled ping keeps it awake or it gets restored by hand.
- **Payment details safety:** a wrong or swapped QR or account number sends money to the wrong person → show the account name from the QR, alert the group on changes, and have the receiver verify each payment.
- AI receipt accuracy on handwritten or local receipts (competitors get complaints about failed scans) → always allow edits.

---

## Sources

- Splitwise free-tier backlash: Trustpilot, App Store, Product Hunt reviews; MoneyCrashers review (no admins, 4/day cap)
- Splitwise Itemize launch, Oct 2026: The Paypers, Digital Trends
- Tricount Premium discontinued / bunq; Tricount Wrapped: help.tricount.com, press.bunq.com
- Group-trip app comparison and money-conflict stats (CIT Bank/Harris Poll via TripProf, a competitor, so treat as indicative): tripprof.com
- Settle Up, Splid, Troupe, Lambus, Polarsteps: App Store listings and product pages
- SquadTrip / WeTravel payment plans: intercom.help/squadtrip, help.wetravel.com
- Cash App Pools / PayPal pools: TechCrunch, Finovate, The Fintech Times
- GCash KKB and KKB scams: TheSmartLocal PH, Sugbo.ph
- Local entrants: Ambagan PH (App Store), barkada-settle.lovable.app
- QR Ph vs InstaPay QR (July 2026), fee cuts: Daily Tribune, Gulf News, PayMongo blog
- Klook planner survey and Travel Pulse 2026: Inquirer Plus, Philstar Interaksyon, GMA News
- Place data: OpenStreetMap / Overpass (chosen, free); Google Maps Platform and Foursquare pricing (reviewed, not used, because of the all-free rule)
- Free-tier limits: Supabase pricing (500 MB database, 1 GB storage, 5 GB egress, realtime 2M messages per month, pauses after 1 week inactive), Vercel Hobby fair use (non-commercial personal use), Gemini API pricing (free tier)
- Social integration limits: Meta tokenless oEmbed (June 2026), TikTok oEmbed docs, Facebook Graph API user/friends reference, Supabase Facebook/Google auth docs

---

# Addendum (Dec 17, 2026): changes after the first design

This section was added after the design review. Where it disagrees with the text above, this section wins.

## New features

- **Opening hours and event dates.** Any place or event has opens, closes, last order, open days, closed-on exceptions, and for events a date plus gate times. Hours from OSM are marked unverified and can be edited. Reminders 30 min, 1 hr or 2 hr before closing. The plan warns when arrival is too close to closing; Today shows "closing soon". Screens 3m, 3n, 5ab.
- **Mixed bill (one dinner, several rules).** Each line has its own rule: mains are each person's own, a starter can be libre (one person treats), a shared line such as dessert can skip people (the treater, a jowa, anyone). A skipped jowa's share is spread to the others or covered by the partner. A "what if" table compares All / Skip treater / Skip jowa / Skip both. Screens 6z, 6aa, 6ab.
- **Profile, privacy and account.** Edit profile with control over who sees pay handles, privacy and per-trip location, log out and devices, download my data (JSON + CSV), delete account (in app and by web link; blocked while a balance is open; people stay as "Former member" in other trips), leave a trip (blocked while money is open), session expired, help. Screens 8h–8n.
- **Organizer tools.** Roles: owner, co-organizer, member, guest. A ⋯ Trip menu on every Trip home opens the organizer hub (what needs you), members, member options, hand over the trip, permissions, archive or delete, edit history, join requests, guest to member. Archive is the default; delete only after every transfer is verified. Removing a member is blocked while they owe money. Screens 1m–1u, 1x.
- **States and patterns.** Empty home, loading skeleton, proof upload failed, duplicate and missing-field checks, a 10-second Undo bar after save/delete/mark paid, location permission denied. Screens 1v, 1w, 6ac, 6ad, 6ae, 5ac.

## Decisions

- Today shows one alert at a time by priority: safety, closing soon, rain/Plan B, running late, free time. The daily briefing is a morning notification.
- The main split screen shows Pantay and Per item. Libre, Shares, Exact and the special tools (inuman counter, kahera mode, cash planner) sit under "More ways" (6af).
- Expense edits keep the co-organizer approval limit; an off-by-default switch can make edits organizer-only.
- Seat-sale watch (2k) is a shared reminder list. Gala does not read airline prices.
- Colour tokens changed for contrast: muted text #6B6458, green text #1F6B43, green fill with white text #267A4C, icon grey #8A8170. Small text is 12 px minimum.
- Desktop organizer hub is not planned. The 5-person usability test is parked.

## Standards

ISO 9241-110 interaction principles, ISO 9241-11 usability targets (log an expense in 3 taps, pay in 3 taps), ISO/IEC 40500 = WCAG 2.2 AA. See `UX_AUDIT.md`.
