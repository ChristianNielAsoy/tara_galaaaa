# Gala UX audit (Dec 17, 2026)

Scope: all 10 pages, 137 screens (133 phone, 4 desktop), after the opening-hours, profile/account, organizer and mixed-bill additions.
Method: static analysis of the page markup (counts, colours, sizes, wording) plus reading the screens. **No rendering, no real users.** Read the "Not tested" section.

## Standards used

- **ISO 9241-110:2020, Interaction principles.** The 2020 edition replaced the 2006 "Dialogue principles". Used as the heuristic checklist.
- **ISO 9241-11, usability = effectiveness, efficiency, satisfaction.** Used to set measurable targets (below).
- **ISO 9241-210, human-centred design.** Requires testing with real users. Not yet done for Gala.
- **ISO/IEC 40500:2025 = WCAG 2.2.** Contrast 4.5:1 for normal text, target size minimum 24 px (AA), 44 px is the AAA target.
- ISO sets **no maximum click count**. "Too many clicks" was judged by task effort and findability, not a number.

## Verdict by principle

| Principle                    | Status                 | Evidence                                                                                                                                                                                   |
| ---------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Suitability for the tasks    | Good, with scope creep | Add expense is 3 taps (+, amount, Save) with smart defaults. Trip home shows one "Your part" card with one action, plus a short "Kailangan ka" queue. 137 screens is a lot for a free app. |
| Self-descriptiveness         | Mostly good            | Icon + label tabs. "Bakit?" explains every amount. Weak: two navigation systems on trip home (stage pills Decide / Plan / Collect / Go / Settle / Recap, and the tab bar).                 |
| Conformity with expectations | Good                   | One + button, same top bars, GCash/Maya pay flow, Taglish labels.                                                                                                                          |
| Learnability                 | Partial                | First-run page has 8 screens. Almost no Help or FAQ (2 mentions, both in Money).                                                                                                           |
| Controllability              | Partial                | Cancel/Close everywhere (62). Undo exists only in history. No "Undo" snackbar after save or delete.                                                                                        |
| Use-error robustness         | **Weak**               | Offline is covered (30 mentions). Destructive confirms are covered (21). **Failed, loading and empty states: 0 failed, 0 loading, 2 empty.**                                               |
| User engagement              | Fine                   | Libre leaderboard, recap, daily briefing. Some games are extras (see "too much").                                                                                                          |

## Navigation depth

- Trip level: 4 tabs + 1 button (Trip, Pera, +, Chat, Mapa). Within the 5-item limit. App level: Home, Barkada, Inbox, Ako. Fine.
- Core tasks (design evidence): log expense 3 taps, pay Bea 2-3 taps from Trip home, vote 1-2 taps from "Kailangan ka", find the next stop 0 taps (Today).
- **Too deep / not shown:** organizer hub (1m), members (1n), trip rules (1g), history (1s) and archive (1r) have **no visible entry point** on Trip home or in Trip settings. A user can't find them from the screens as drawn.
- Stage pills vs tabs: unclear whether the pills navigate or only show status. Test it. Recommended: pills show status only.

## Accessibility (ISO/IEC 40500 = WCAG 2.2)

- **Target size: pass.** No button under 44 px in any screen. But most chips and filters in the older screens are plain spans, not buttons. Build them as real `<button>`s.
- **Contrast: fail on the grey and green tokens.**

| Token                              | Used for                                          | Ratio                           | Uses       | Fix                                               |
| ---------------------------------- | ------------------------------------------------- | ------------------------------- | ---------- | ------------------------------------------------- |
| #8F8676                            | sub-labels, "verified", amounts, "closes tonight" | 3.6 on white, 3.4 on Papel      | 310        | #6B6458 (5.5 on Papel)                            |
| #7A7266                            | muted text                                        | 4.7 on white, **4.44 on Papel** | 533        | #6B6458                                           |
| #2E8B57 as text and white-on-green | paid badges                                       | 4.25                            | 67 as text | #1F6B43 for text                                  |
| #B0A795                            | chevrons, empty checkboxes                        | 2.4                             | 19         | OK for icons only if 3:1 needed, raise to #8A8170 |

The new screens already use #6B6458, #1F6B43, #7A5600 and #9E2F20.

- **Text size:** 1,156 text runs under 12 px, in 131 of 133 phone screens. Key info (urgent deadlines, money sub-labels) is often 11 px. Use 12 px minimum and rem units so OS text scaling works.
- Not representable in mockups: keyboard focus ring, 200% zoom, reduced motion. These should go into CLAUDE.md as build rules (fix list, item 5). They are not there yet.

## Missing

1. **Error, loading and empty states.** Failed payment proof upload, invalid amount, duplicate expense warning, session expired, location permission denied, empty trip, empty Pera, skeleton loading.
2. **Entry points** to organizer hub, members, rules, history and archive from Trip home or a "Trip settings" gear (see Navigation).
3. **Help.** One consistent Help entry (same place on every screen, WCAG 3.2.6) with a short "How Gala works".
4. **Undo snackbar** after save, delete, remove member, mark paid.
5. **Usability test plan** (ISO 9241-210): 5 barkada members, tasks below.
6. Search across a trip (only inside Explore today). P2.

## Too much (cut, merge or defer)

- **Seven "Today" screens:** 5a, 5z briefing, 5u running late, 5y fill the gap, 5ab closing soon, 5o low-data, 5r rain. Merge into one Today with **one alert card at a time** (priority: safety, closing soon, rain, late, gap). Briefing becomes a morning notification, not a screen.
- **Money has 26 screens.** Keep Pantay as default and put the other four split modes behind "More ways". Move inuman counter (6w), kahera (6x), cash planner (6y) under "Tools" as optional.
- **Defer to Phase 5 extras:** sino taya wheel (5aa), lost & found (5x), buddy pairs (5w), call time (5v), seat-sale watch (2k), template from a past trip (1l), veto reasons (2j), where next (2l).
- **₱0 feasibility risks:** (the seat-sale watch is fine: it is a shared reminder list, not a price lookup), Ask assistant (model cost, so limit to search over trip data), receipt scan (on-device OCR, accuracy varies), Taglish voice (browser speech support varies), live location (check free-tier realtime limits before building).

## Measurable targets (ISO 9241-11)

- Effectiveness: 5 of 5 testers finish each task below unaided.
- Efficiency: log a shared expense in 3 taps / 20 s; pay a transfer in 3 taps; find "what's next" in 0 taps.
- Satisfaction: SUS score 80+ after the test.

Test tasks: log the dinner (mixed bill 6z), pay Bea, vote on dinner, change a place's hours, remove a member who owes, find tomorrow's leave-by time, leave the trip.

## Status after the fixes (same day)

Done in the design: grey, green and icon tokens swapped on all 12 pages (about 900 text uses), small text raised to 12 px (decorative avatar initials and the doc-chrome labels excluded), 11 new screens (6ac, 6ad, 6ae, 6af, 1v, 1w, 1x, 5ac, 5ad, 8m, 8n), a ⋯ Trip menu button on the four Trip home screens, the Today screens regrouped under one-alert-at-a-time, and split modes folded under "More ways" on 6a. A local render of all screens showed no clipped text or overlaps from the changes. Still open: chips remain spans in the mockups (a build rule), the other Today states still exist as separate screens, 6b and 6l still show all split chips, and the 5-person test has not been run. Build rules are now in CLAUDE.md.

## Fix list (in order)

1. Swap the grey and green text tokens (mechanical, all pages).
2. Design the missing states (error, loading, empty, undo, help).
3. Add the organizer entry points to Trip home / Trip settings.
4. Merge the Today variants and fold extra split modes under "More ways".
5. Build rules for Claude Code: real `<button>`s, 12 px minimum, rem units, visible focus ring, reduced motion, 200% zoom.
6. Run the 5-person test before Phase 3.

## Not tested

No rendering, so overflow, wrapping and clipped text on the new screens are unchecked. No real users. Tap counts come from the screens' own descriptions. The contrast ratios were calculated from the tokens, not measured on screen.
