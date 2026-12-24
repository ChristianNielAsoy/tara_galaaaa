# Gala screen inventory

One row per phone screen in the design. Made Dec 24, 2026 from the design and from `DESIGN_HANDOFF.md`.

**Read this first**
- The design has **197 phone screens**, not about 90. 81 are MVP. Another 25 are tabs, sheets or errors of those.
- **Inbox does have a design: `1c`.** The handoff says it does not.
- `design/screens/<id>.png` is the picture. `design/screens/<id>.html` is the exact markup for that one screen.
- **File** and **Now** come from the handoff at page level. I matched single screens to files without seeing the code, so Prompt 1 confirms them.
- "not listed" means the handoff names no file for it. It may be a dialog inside another page, or not built.

| Priority | Screens | Meaning |
|---|---|---|
| P0 | 10 | Rebuild to match the design first |
| P1 | 81 | Rest of the MVP and its states |
| P2 | 89 | Later features. Restyle only if the feature already exists. Do not add new ones |
| Hold | 14 | Map screens. Wait until Leaflet is replaced |

## P0, in this order

| # | Id | Screen | File | Now | Why |
|---|---|---|---|---|---|
| 1 | 1a | Home, everything you're part of | src/pages/home/HomePage.vue | Low | First thing everyone sees; rated Low |
| 2 | 2a | Trip home, Decide stage | src/components/stage/DecideStage.vue | Needs rework | The Tagaytay screenshot problem starts here |
| 3 | 3a | Itinerary with legs | src/components/stage/PlanStage.vue | Needs rework | The page people reopen most before a trip |
| 4 | 4a | Trip home, Collect stage | src/components/stage/CollectStage.vue | Needs rework | First time Gala asks for money, so it must look trustworthy |
| 5 | 5a | Trip home, Go stage ("Today") | src/pages/trip/TodayPage.vue | Medium | The page people use all day on the trip |
| 6 | 6d | Pera, balances | src/pages/trip/PeraPage.vue | Low to medium | "How much do I owe" is the core question; rated Low to medium |
| 7 | 6a | Add expense, the + button | src/pages/trip/PeraPage.vue | Low to medium | The most repeated action in the app |
| 8 | 6e | Pay | src/pages/trip/PeraPage.vue | Low to medium | Money leaves here, so trust matters most |
| 9 | 1c | Inbox | src/pages/home/InboxPage.vue | Stub | The file is a 6-line stub, but the design exists |
| 10 | 7a | Trip home, Settle stage | src/pages/trip/RecapPage.vue | Medium | Closes the loop and leads to the recap |

Your hunch was Home, the TripPage shell, Pera and Decide. All four are here (1a, 2a, 6d and the shared shell in Prompt 2). I added the other stage homes because they share one layout, so they get cheaper after the first.

## Leave alone for now

- **Map screens** (`MapaPage.vue`, `MapaPageV2.vue`): the map library is about to change, so styling them now is wasted work. Pick one of the two files first.
- **Pages rated Medium** (Sign in, Verify, Profile setup, Join, Docs, Chat, Recap, Ako, Barkada detail): give them the shared components from Prompt 2, then look again. Most may only need small fixes. The exceptions are 5a and 7a, which are P0.
- **Legal, Privacy, Terms:** need text, not design.
- **Desktop** (9a to 9d): phone first.
- **P2 rows with "logic":** Date, drafts, suggestions, Maybe and Dropped shelves need data the handoff does not list. Do not build them during the visual pass.

## Where the design and the repo differ: the repo wins

| Design docs say | Repo has | Do this |
|---|---|---|
| `trips.type` = solo, date, barkada, family | `trips.mode = 'solo'` planned | Use `mode` |
| `trips.status` = draft, active, archived | `trips.stage` and `archived_at` | Use `stage`. Drafts are not built |
| "Shares" and "Exact" splits | `weighted` and `custom` | Keep the engine names, show the design's labels |
| Undo and restore after delete | `is_deleted` | Same behaviour, already supported |

## All screens

### 0 First Run

| Id | Screen | Purpose | File | Now | Priority | Notes |
|---|---|---|---|---|---|---|
| 0a | Welcome, log in | Get a returning person in fast; send a new person to sign up. | src/pages/auth/SignInPage.vue | Medium | P1 |  |
| 0b | First run, empty home | Give a new account three real starting points, not a tour. | src/pages/home/HomePage.vue | Low | P1 |  |
| 0c | Create trip, one screen | Make a trip with only a name and a barkada. Everything else can wait. | inline in src/layouts/HomeLayout.vue (create-sheet) | Low | P1 |  |
| 0d | Offline, Today on an island | Show that offline is normal and nothing is lost. | src/pages/trip/TodayPage.vue | Medium | P1 | View of 5a |
| 0e | All settled, the payoff | Celebrate closing a trip with no debts. | src/pages/trip/RecapPage.vue | Medium | P1 |  |
| 0f | Push notifications, Gala's voice | Define how every push is worded. | not listed | Unknown | P2 |  |
| 0g | Guest becomes account | Let a guest keep their history by signing up after they got value. | src/components/GuestUpgradeSheet.vue | Medium | P1 |  |
| 0h | Install prompt | Ask to install the PWA only after it has earned it. | not listed | Unknown | P2 |  |
| 0i | Create account | Sign up with three fields. | src/pages/auth/SignInPage.vue (signup tab) | Medium | P1 |  |
| 0j | Forgot password | Request a reset. | src/pages/auth/SignInPage.vue (reset flow) | Medium | P1 |  |
| 0k | Check your email | Shared screen after Forgot password and after Create account. | src/pages/auth/VerifyPage.vue | Medium | P1 | View of 0i |
| 0l | Set a new password | Finish a reset. | src/pages/auth/SignInPage.vue (reset flow) | Medium | P1 |  |
| 0m | Log in error | Show a failed login without revealing which field was wrong. | src/pages/auth/SignInPage.vue | Medium | P1 | View of 0a |

### 1 Home & Join

| Id | Screen | Purpose | File | Now | Priority | Notes |
|---|---|---|---|---|---|---|
| 1a | Home, everything you're part of | One glance at your net balance and what needs you. | src/pages/home/HomePage.vue | Low | P0 |  |
| 1h | Trips list | All trips in one list, sorted by what needs you. | src/pages/home/HomePage.vue | Low | P1 |  |
| 1l | New trip, template | Start from a past trip. | inline in src/layouts/HomeLayout.vue (template picker) + src/components/CloneTripSheet.vue | Low to medium | P1 |  |
| 1v | Home, empty | Empty Home for a new account. | src/pages/home/HomePage.vue | Low | P1 | View of 1a |
| 1w | Trip home, loading | Skeleton placeholders in the real layout. | src/pages/trip/TripPage.vue | Low | P1 | View of 2a |
| 1d | Everyday split, no trip | Split a dinner or a Grab without making a trip. | not built | — | P1 |  |
| 1b | Join from a shared link | Sell the trip in seconds and let people join without friction. | src/pages/JoinPage.vue | Medium | P1 |  |
| 1e | Guest view | A stripped-down trip for people with no account. | src/pages/JoinPage.vue | Medium | P1 |  |
| 1f | Invite, link, QR, role | Invite people with the role chosen up front. | inline in src/pages/trip/TripPage.vue (org-sheet) | Medium | P1 |  |
| 1g | Trip settings, rules and permissions | One screen for every rule of the trip. | inline in src/pages/trip/TripPage.vue (org-sheet) | Low | P1 |  |
| 1i | Member card | The info the group needs about a person. | inline in src/pages/trip/TripPage.vue (members list) | Low | P1 |  |
| 1j | Barkada page | The group that outlasts any trip. | src/pages/home/BarkadaPage.vue + src/pages/home/BarkadaDetailPage.vue | Low to medium | P1 |  |
| 1c | Inbox | One feed for polls, dues, verifications, changes and mentions. | src/pages/home/InboxPage.vue | Stub | P0 |  |
| 1k | Ask the trip | Answer questions from the trip's own data. | not listed | Unknown | P2 |  |
| 1x | Trip menu | Where organizer tools live. | src/pages/trip/TripPage.vue | Low | P1 |  |
| 1m | Organizer hub | Everything waiting on an organizer. | src/pages/trip/TripPage.vue | Low | P1 |  |
| 1n | Organizer, members and join requests | See who is on the trip and let people in. | inline in src/pages/trip/TripPage.vue (org-sheet) | Low | P1 |  |
| 1o | Member options | Change role or remove someone. | inline in src/pages/trip/TripPage.vue (org-sheet member rows) | Medium | P1 |  |
| 1t | Join requests | Approve or decline joins. | not listed | Unknown | - | Replaced by 1n. Do not build |
| 1u | Guest to member | Upgrade a guest without losing anything. | not listed | Unknown | P1 | View of 1o |
| 1p | Hand over the trip | Change the owner safely. | not listed | Unknown | P2 |  |
| 1q | Permissions | The detailed role grid and switches. | not listed | Unknown | - | Replaced by 1g. Do not build |
| 1r | Archive or delete | End a trip safely. | inline in src/pages/trip/TripPage.vue (org-sheet archive/delete) | Medium | P1 |  |
| 1s | Edit history | A trip-wide log of changes. | not built | — | P1 | useAuditLog composable exists; no page yet |
| 1y | New trip, pick the type | Choose Barkada, Date, Solo or Family; Draft on by default. | not listed | Unknown | P2 | logic |
| 1z | Solo trip home | The home of a solo trip. | src/pages/home/HomePage.vue | Low | P2 | logic |
| 1aa | Safety check-in | Let one trusted person follow along. | not listed | Unknown | P2 | logic |
| 1ab | Date trip home | Home for a two-person trip. | src/pages/home/HomePage.vue | Low | P2 | logic |
| 1ac | Surprise mode setup | Hide the plan from the partner and set reveals. | not listed | Unknown | P2 | logic |
| 1ad | Partner view | What the partner sees. | not listed | Unknown | P2 | logic |
| 1ae | Draft trip home | Build the plan privately before inviting. | not listed | Unknown | P2 | logic |
| 1af | Preview as a member | See what invitees will see. | not listed | Unknown | P2 | logic |
| 1ag | Share the plan | Choose how much people can change, then share. | not listed | Unknown | P2 | logic |
| 1ah | Invitee opens the plan | Let invitees react and RSVP. | src/pages/JoinPage.vue | Medium | P2 | logic |
| 1ai | Solo or Date to group | Turn a small trip into a group trip. | not listed | Unknown | P2 | logic |

### 2 Decide

| Id | Screen | Purpose | File | Now | Priority | Notes |
|---|---|---|---|---|---|---|
| 2a | Trip home, Decide stage | Hold only decisions: dates, place, stay, budget. | src/components/stage/DecideStage.vue | Needs rework | P0 |  |
| 2i | Destination poll | Anyone can propose a place. | src/components/stage/DecideStage.vue | Needs rework | P1 |  |
| 2l | Where to next | Suggest a destination when none is planned. | not listed | Unknown | P2 |  |
| 2e | Availability | Find dates everyone can make. | src/components/stage/DecideStage.vue | Needs rework | P1 |  |
| 2b | Shortlist board | Compare options by per-head cost. | src/components/stage/DecideStage.vue | Needs rework | P1 |  |
| 2g | Add option from a link | Paste a link, get a card. | src/components/stage/DecideStage.vue | Needs rework | P1 |  |
| 2d | Ranked vote with comments | Choose with ranked voting. | src/components/stage/DecideStage.vue | Needs rework | P1 |  |
| 2j | Ayaw ko, veto with reason | Let people object quietly. | src/components/stage/DecideStage.vue | Needs rework | P2 |  |
| 2h | Lock the winner | Make a decision final. | src/components/stage/DecideStage.vue | Needs rework | P1 |  |
| 2c | Cost estimator | Answer "magkano per head?". | src/components/stage/DecideStage.vue | Needs rework | P1 |  |
| 2f | Private budget check | Learn the group's range without asking amounts. | src/components/stage/DecideStage.vue | Needs rework | P2 |  |
| 2k | Seat sale watch | Remind the group of a target fare date. | not listed | Unknown | P2 | Later |
| 2m | Start a poll | Ask the group anything in one form | find in code | Unknown | P1 | |

### 3 Plan

| Id | Screen | Purpose | File | Now | Priority | Notes |
|---|---|---|---|---|---|---|
| 3a | Itinerary with legs | The day-by-day plan with travel between stops. | src/components/stage/PlanStage.vue | Needs rework | P0 |  |
| 3f | Stop detail | The hub of one stop. | src/components/stage/PlanStage.vue | Needs rework | P1 |  |
| 3m | Opening hours and event dates | Store when a place opens. | src/components/stage/PlanStage.vue | Needs rework | P1 | View of 3f |
| 3n | Hours check | Warn about clashes with hours. | src/components/stage/PlanStage.vue | Needs rework | P1 |  |
| 3k | Attendance | Who is there which days. | not built | — | P1 |  |
| 3c | Stay and rides, rooms | Price rooms by who sleeps where. | src/components/stage/RoomsSection.vue | Needs rework | P1 |  |
| 3h | Stay and rides, rides | Assign van seats and pickup order. | src/components/stage/RidesSection.vue | Needs rework | P1 | View of 3c |
| 3d | Members, RSVP, back-out | Track commitment. | inline in src/components/stage/DecideStage.vue | Needs rework | P1 |  |
| 3b | Tasks, docs, packing (organizer) | Spread the work. | src/components/stage/PlanStage.vue | Needs rework | P1 |  |
| 3j | Task detail | One owner, one due date, a done-when rule. | src/components/stage/PlanStage.vue | Needs rework | P2 |  |
| 3g | Documents vault | Keep bookings and IDs. | src/pages/trip/DocsPage.vue | Medium | P2 |  |
| 3i | Packing | Personal and shared packing. | not listed | Unknown | P2 |  |
| 3l | Leave tracker | Track leave filing. | not listed | Unknown | P2 | Later |
| 3e | Hype and prep | Countdown, OOTD, shirts, calendar. | not listed | Unknown | P2 | Later |
| 3o | Stop menu | Replace, move, shelve, poll or drop a stop. | src/components/stage/PlanStage.vue | Needs rework | P1 |  |
| 3p | Replace this stop | Swap a place without rebuilding the day, and see the effect before saving. | src/components/stage/PlanStage.vue | Needs rework | P2 | logic |
| 3q | Impact check | Show the effect before swapping. | not listed | Unknown | - | Replaced by 3p. Do not build |
| 3r | Suggest instead | Members propose a change. | src/components/stage/PlanStage.vue | Needs rework | P2 | View of 3p. logic |
| 3s | Suggestions to review | Organizer decides on suggestions. | src/components/stage/PlanStage.vue | Needs rework | P2 | logic |
| 3t | Maybe shelf | Places you might add. | src/components/stage/PlanStage.vue | Needs rework | P2 | logic |
| 3u | Dropped stops | Restore dropped stops for 30 days. | src/components/stage/PlanStage.vue | Needs rework | P2 | View of 3t. logic |
| 3v | What changed | Catch up on plan changes. | src/components/stage/PlanStage.vue | Needs rework | P2 | logic |
| 3w | Add a stop | Put a place or activity into a day. The only way to build an itinerary from nothing. | src/components/stage/PlanStage.vue | Needs rework | P1 |  |
| 3x | Itinerary, empty day | Show what to do when a day has no stops. | src/components/stage/PlanStage.vue | Needs rework | P2 | View of 3a. logic |
| 3y | Trip home, Plan stage | Answer "is the plan ready?" and show what this person must do | src/components/stage/PlanStage.vue | Needs rework | P0 | Shares its layout with 2a, 4a and 7a |
| 3z | Trip home, Plan, empty | One clear way to start | src/components/stage/PlanStage.vue | Needs rework | P1 | View of 3y |
| 3aa | Add a task | Write down a job and give it to someone | find in code | Unknown | P1 | |
| 3ab | Add a room | Add a room and split its price by who sleeps there | find in code | Unknown | P1 | |
| 3ac | Add a ride | Add a vehicle and who rides in it | find in code | Unknown | P1 | |

### 4 Collect

| Id | Screen | Purpose | File | Now | Priority | Notes |
|---|---|---|---|---|---|---|
| 4a | Trip home, Collect stage | Your part first. | src/components/stage/CollectStage.vue | Needs rework | P0 |  |
| 4b | Ambagan fund, organizer | Collect money before booking. | src/components/stage/CollectStage.vue | Needs rework | P1 |  |
| 4c | Ambagan, member | See installments and pay. | src/components/stage/CollectStage.vue | Needs rework | P1 |  |
| 4d | Back out | Leave a trip with dignity. | src/components/stage/CollectStage.vue | Needs rework | P1 |  |
| 4e | Set up ambagan | Start the trip fund with one amount | find in code | Unknown | P1 | |

### 5 Go

| Id | Screen | Purpose | File | Now | Priority | Notes |
|---|---|---|---|---|---|---|
| 5a | Trip home, Go stage ("Today") | Replace the trip home with what's next. | src/pages/trip/TodayPage.vue | Medium | P0 |  |
| 5ad | One alert at a time | Avoid alert overload. | src/pages/trip/TodayPage.vue | Medium | P1 | View of 5a |
| 5z | Daily briefing | A morning card instead of six screens. | src/pages/trip/TodayPage.vue | Medium | P1 |  |
| 5u | Running late, shift the day | Move later stops by 15, 30 or 60 minutes. | src/pages/trip/TodayPage.vue | Medium | P2 |  |
| 5y | Fill the gap | Suggest things for free time. | not listed | Unknown | P2 | Later |
| 5ab | Closing soon | Live countdown to opening or closing. | src/pages/trip/TodayPage.vue | Medium | P2 | View of 5a |
| 5r | Rain, swap to Plan B | Use a saved Plan B. | src/pages/trip/TodayPage.vue | Medium | P2 |  |
| 5o | Low-data mode | Text only on weak signal. | src/pages/trip/TodayPage.vue | Medium | P1 | View of 5a |
| 5b | Mapa, live location and meetup | One map with Barkada, Route, Explore. | src/pages/trip/MapaPage.vue | Medium | Hold |  |
| 5ac | Location denied | Explain what still works. | src/pages/trip/MapaPage.vue | Medium | Hold | View of 5b |
| 5k | Share live location | Opt-in, time-boxed sharing. | src/pages/trip/MapaPage.vue | Medium | Hold |  |
| 5l | Set a meetup | Agree where and when. | src/pages/trip/MapaPage.vue | Medium | Hold |  |
| 5e | Explore and place card | Find food, ATM, pharmacy. | src/pages/trip/MapaPage.vue | Medium | Hold |  |
| 5q | Explore list | Faster one-handed browsing. | src/pages/trip/MapaPage.vue | Medium | Hold | View of 5e |
| 5f | Route layer | Draw each leg with its mode. | src/pages/trip/MapaPage.vue | Medium | Hold |  |
| 5c | Chat | The trip's own chat. | src/pages/trip/ChatPage.vue | Medium | P1 |  |
| 5n | Chat thread on a stop | Discuss one stop. | src/pages/trip/ChatPage.vue | Medium | P1 |  |
| 5g | SOS | Safety sheet. | not built | — | P1 |  |
| 5w | Buddy pairs | Pairs check in on a night out. | not listed | Unknown | P2 | Later |
| 5d | Menu and pre-order | Pre-order food for a stop. | not listed | Unknown | P2 | Later |
| 5i | Lists | Packing, pasalubong, shopping. | not listed | Unknown | P2 | Later |
| 5j | Abroad helpers | Foreign currency. | not listed | Unknown | P2 | Later |
| 5m | Check-out checklist | Avoid leaving things behind. | not listed | Unknown | P2 | Later |
| 5x | Lost and found | Board for found items. | not listed | Unknown | P2 | Later |
| 5v | Call time | Wake-up tracker. | not listed | Unknown | P2 | Later |
| 5aa | Sino taya wheel | Fun fair picker. | not listed | Unknown | P2 | Later |
| 5t | Surprise group | Hidden group for a celebrant. | not listed | Unknown | P2 | Later |
| 5h | Photos and journal | One shared album. | not listed | Unknown | P2 |  |
| 5p | Shared journal | One line per person per day. | not listed | Unknown | P2 | View of 5h |
| 5s | Trip log | Check-ins become the story. | not listed | Unknown | P2 | View of 5h |
| 5ae | Chat reactions and actions | React to messages. | src/pages/trip/ChatPage.vue | Medium | P2 | View of 5c |
| 5af | @mentions | Mention people. | src/pages/trip/ChatPage.vue | Medium | P2 | View of 5c |
| 5ag | Add to chat | Six quick actions. | src/pages/trip/ChatPage.vue | Medium | P2 | View of 5c |
| 5ah | Voice note | Record in chat. | src/pages/trip/ChatPage.vue | Medium | P2 | View of 5c |
| 5ai | Photos in chat | Photos go to the album. | src/pages/trip/ChatPage.vue | Medium | P2 | View of 5c |
| 5aj | Activity feed | The trip's record as cards. | src/pages/trip/ChatPage.vue | Medium | P2 |  |
| 5ak | Activity item comments | Comment on one item. | src/pages/trip/ChatPage.vue | Medium | P2 | View of 5aj |
| 5al | What did I miss | Full catch-up. | src/pages/trip/ChatPage.vue | Medium | P2 |  |
| 5am | Share out | Plain-text summaries. | not listed | Unknown | P2 |  |
| 5an | Chat alerts | Mute without missing important items. | src/pages/trip/ChatPage.vue | Medium | P2 |  |
| 5ao | Offline maps | Download the trip area. | src/pages/trip/MapaPage.vue | Medium | Hold |  |
| 5ap | You're sharing | Control live sharing. | src/pages/trip/MapaPage.vue | Medium | Hold | View of 5b |
| 5aq | Place with missing info | Never invent data. | src/pages/trip/MapaPage.vue | Medium | Hold | View of 5e |
| 5ar | Route, tap a leg | Leg actions. | src/pages/trip/MapaPage.vue | Medium | Hold | View of 5f |
| 5as | Better order | Suggest stop order. | src/pages/trip/MapaPage.vue | Medium | Hold | Later |
| 5at | Explore clusters | Group crowded pins. | src/pages/trip/MapaPage.vue | Medium | Hold | View of 5e. Later |
| 5au | Barkada as a list | List version of the map and roll call. | src/pages/trip/MapaPage.vue | Medium | Hold | View of 5b |

### 6 Money

| Id | Screen | Purpose | File | Now | Priority | Notes |
|---|---|---|---|---|---|---|
| 6a | Add expense, the + button | Log an expense in three taps. | src/pages/trip/PeraPage.vue | Low to medium | P0 |  |
| 6af | More ways to split | Keep the main screen simple. | src/pages/trip/PeraPage.vue | Low to medium | P1 | View of 6a |
| 6ad | Check before saving | Catch mistakes. | src/pages/trip/PeraPage.vue | Low to medium | P1 | View of 6a |
| 6u | Type with calculator | Add up receipts. | src/pages/trip/PeraPage.vue | Low to medium | P1 | View of 6a |
| 6i | Scan receipt | Read a receipt. | not listed | Unknown | P2 |  |
| 6j | Sabihin, voice | Taglish voice entry. | not listed | Unknown | P2 |  |
| 6b | Per-item split | Claim items. | src/pages/trip/PeraPage.vue | Low to medium | P1 |  |
| 6l | Split editor | Shares and exact amounts. | src/pages/trip/PeraPage.vue | Low to medium | P1 |  |
| 6z | Mixed bill | Each line has its own rule. | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6aa | Who shares this line | Skip people on a line. | src/pages/trip/PeraPage.vue | Low to medium | P2 | View of 6z |
| 6ab | Compare combinations | See all skip combinations. | src/pages/trip/PeraPage.vue | Low to medium | P2 | View of 6z |
| 6m | Two payers and voucher | Messy bills. | not listed | Unknown | P2 | Later |
| 6v | Rounding | No centavo arguments. | src/pages/trip/PeraPage.vue | Low to medium | P1 |  |
| 6s | Libre | Record a treat. | src/pages/trip/PeraPage.vue | Low to medium | P1 |  |
| 6w | Inuman counter | Split by drinks. | not listed | Unknown | P2 | Later |
| 6x | Kahera mode | One person holds common cash. | not listed | Unknown | P2 | Later |
| 6y | Cash planner | How much to withdraw. | not listed | Unknown | P2 | Later |
| 6g | Other money | Home for sub-groups, loans, private. | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6t | Sub-group pot | Couple or family unit. | not listed | Unknown | P2 |  |
| 6o | Pahiram / abono | Track loans. | not listed | Unknown | P2 |  |
| 6d | Pera, balances | Fewest transfers. | src/pages/trip/PeraPage.vue | Low to medium | P0 |  |
| 6k | Gastos list | All expenses. | src/pages/trip/PeraPage.vue | Low to medium | P1 |  |
| 6f | Budget and insights | Budget vs actual. | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6c | Bakit? | Explain any amount. | src/pages/trip/PeraPage.vue | Low to medium | P1 |  |
| 6e | Pay | Hand off to GCash, Maya or bank. | src/pages/trip/PeraPage.vue | Low to medium | P0 |  |
| 6ac | Proof upload failed | Explain failed upload. | src/pages/trip/PeraPage.vue | Low to medium | P1 | View of 6e |
| 6n | Payee view | Confirm receipt. | src/pages/trip/PeraPage.vue | Low to medium | P1 |  |
| 6h | Flag and resolve | Raise an issue on an item. | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6ae | Undo bar | 10-second undo. | src/pages/trip/PeraPage.vue | Low to medium | P1 | View of 6a |
| 6r | Sync conflict | Pick a version. | not built | — | P1 | stores/offline.ts queues writes but has no UI for conflict picking |
| 6ag | Set up your pocket | One number, template envelopes, or a single total | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6ah | Pocket home | "Safe to spend today", spent, reserved, free | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6ai | Move between envelopes | From, to, amount, effect on today's number | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6aj | Add my own expense | Amount, name, envelope | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6ak | Solo plan becomes group expense | Pick who joined, split, payer | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6al | Group budget reserves your money | Offers to reserve your share and which envelopes cover it | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6am | Group budget changed | Pocket follows with your say; frees or asks for money | src/pages/trip/PeraPage.vue | Low to medium | P2 | View of 6ah |
| 6an | Can I afford this? | Type an amount; three ways forward (spread, cover, turn into group expense) | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6ao | Envelope ran over | Easiest fix first; leave it red option | src/pages/trip/PeraPage.vue | Low to medium | P2 | View of 6ah |
| 6ap | Pocket recap | What was left, solo vs group share, each envelope; start the next pocket | src/pages/trip/PeraPage.vue | Low to medium | P2 |  |
| 6aq | Gastos, empty | The one pattern for every empty screen | src/pages/trip/PeraPage.vue | Unknown | P1 | View of 6k |

### 7 Settle & Recap

| Id | Screen | Purpose | File | Now | Priority | Notes |
|---|---|---|---|---|---|---|
| 7a | Trip home, Settle stage | Close the trip in three steps: last call, review, lock. | src/pages/trip/RecapPage.vue | Medium | P0 |  |
| 7c | Settlement board, organizer | Track every transfer. | src/pages/trip/RecapPage.vue | Medium | P1 |  |
| 7h | Partial payment | Verify a payment in pieces. | src/pages/trip/RecapPage.vue | Medium | P1 | View of 6e |
| 7e | Late expense | Add a receipt after closing. | src/pages/trip/RecapPage.vue | Medium | P2 |  |
| 7b | Recap, Remember | The auto-made recap. | src/pages/trip/RecapPage.vue | Medium | P2 |  |
| 7d | Story share card | 9:16 image for stories. | not listed | Unknown | P2 | Later |
| 7g | Barkada awards | Playful awards, never shaming. | not listed | Unknown | P2 | Later |
| 7f | Scrapbook PDF | Printable keepsake. | not listed | Unknown | P2 | Later |

### 8 Ako

| Id | Screen | Purpose | File | Now | Priority | Notes |
|---|---|---|---|---|---|---|
| 8a | Ako, pay me and preferences | Set up once, reuse everywhere. | src/pages/home/AkoPage.vue | Medium | P1 |  |
| 8d | Add payment handle | Upload InstaPay QR. | src/pages/home/AkoPage.vue | Medium | P1 |  |
| 8f | Changing a pay detail | Never change silently. | src/pages/home/AkoPage.vue | Medium | P1 | View of 8d |
| 8g | Pay screen after a change | Protect payers. | src/pages/home/AkoPage.vue | Medium | P1 | View of 6e |
| 8h | Edit profile | Name, nickname, photo, who sees handles. | src/pages/home/AkoPage.vue | Medium | P1 |  |
| 8i | Privacy and location | Control sharing. | src/pages/home/AkoPage.vue | Medium | P1 |  |
| 8j | Log out and devices | See sessions. | src/pages/home/AkoPage.vue | Medium | P2 |  |
| 8m | Session expired | Log back in without loss. | src/pages/home/AkoPage.vue | Medium | P1 | View of 0a |
| 8k | My data, download and delete | Export or delete the account. | src/pages/home/AkoPage.vue | Medium | P1 |  |
| 8l | Leave a trip | Leave when settled. | src/pages/home/AkoPage.vue | Medium | P1 |  |
| 8b | Settings | Notifications, shortcuts, data. | src/pages/home/AkoPage.vue | Medium | P1 |  |
| 8n | Help | One help page. | src/pages/home/AkoPage.vue | Medium | P2 |  |
| 8e | Display and accessibility | Larger text, contrast, motion. | src/pages/home/AkoPage.vue | Medium | P2 |  |
| 8c | Home in Filipino | Show copy in Filipino. | src/pages/home/HomePage.vue | Low | P1 | View of 1a |
