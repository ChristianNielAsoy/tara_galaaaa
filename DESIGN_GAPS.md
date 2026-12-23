# Gala: design pages vs. brief (updated 2026-12-17)

The first audit found 17 features with no screen. All 17, plus the calculator keypad, were designed on 2026-12-17 and added to the end of each page's row. Nothing else was changed.

## Added screens

| Page             | New screens                                                                                                                                          |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Home & Join    | 1l Start a trip from a past trip (template)                                                                                                          |
| 2 Decide         | 2j Ayaw ko (veto) with a reason · 2k Seat sale watch · 2l Where to next?                                                                             |
| 3 Plan           | 3l Leave tracker                                                                                                                                     |
| 5 Go             | 5u Shift the day when late · 5v Call time (gising na) · 5w Buddy pairs · 5x Lost & found · 5y Fill the gap · 5z Daily briefing · 5aa Sino taya wheel |
| 6 Money          | 6u Calculator keypad · 6v Rounding rule · 6w Inuman counter · 6x Kahera mode · 6y Cash planner                                                       |
| 7 Settle & Recap | 7h Pay part of a transfer (partial payment)                                                                                                          |
| 8 Ako            | 8f Changing a pay detail · 8g Pay screen warning after a change                                                                                      |

## Added after the first audit

| Page         | Screens                                                                                                                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 3 Plan, 5 Go | 3m Hours & dates · 3n Hours check · 5ab Closing soon (opening hours on places and events)                                                                                                                                |
| 8 Ako        | 8h Edit profile · 8i Privacy & location · 8j Log out & devices · 8k My data (download, delete) · 8l Leave a trip · 8m Session expired · 8n Help                                                                          |
| 1 Home       | 1m Organizer hub · 1n Members · 1o Member options · 1p Hand over organizer · 1q Permissions · 1r Archive or delete · 1s Edit history · 1t Join requests · 1u Guest to member · 1v Empty home · 1w Loading · 1x Trip menu |
| 6 Money      | 6z Mixed bill · 6aa Who shares this line · 6ab Compare combinations · 6ac Proof upload failed · 6ad Check before saving · 6ae Undo bar · 6af More ways to split                                                          |
| 5 Go         | 5ac Location denied · 5ad Today, one alert at a time                                                                                                                                                                     |

## Still open

- The Money page numbering skips 6p and 6q. This is probably deleted screens, so check it.
- Activity feed with comments and reactions (brief 24): the Inbox is a feed, but nothing shows reactions.
- Screens are static. The only clickable flow is `Gala Prototype`, which covers just the money slice.
- The new screens use sample data in the same Siargao and Baguio stories as the rest of the design. Amounts such as the cash-planner prices are placeholders to adjust.

## Notes for the build

- Money-logic additions: partial payments (7h), rounding rule (6v), inuman item split (6w), kahera cash ledger (6x), pay-detail change alert (8f, 8g).
- No new service is needed for any of them. Seat sale watch is a shared reminder list, not a price lookup.
