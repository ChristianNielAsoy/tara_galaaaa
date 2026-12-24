# Prompts: make Gala look like the design

Paste one prompt at a time in your current repo. Use `/clear` between prompts. Work on a branch, for example `ui-match`.

## Prompt 1 · See where we are (no code changes to the app)

```
Read CLAUDE.md, SCREEN_INVENTORY.md and DESIGN_HANDOFF.md. Look at design/ui-kit.png.

The app works but does not look like the design. This session is only a check. Do not edit app code.

1. Correct the File column in SCREEN_INVENTORY.md for all P0 and P1 rows by reading the code. For "not listed" rows, find the dialog or component, or write "not built".
2. Set up a small Playwright script that opens each P0 screen at 390 x 844 with seeded test data and saves it to ui-check/before/<id>.png. Add ui-check/ to .gitignore. Never use real user data. Ask me if you need a test login.
3. Compare each picture with design/screens/<id>.png. For each, list the 5 biggest visual differences.
4. Find what makes pages look like default Quasar: global styles, fonts not loading, q-card and q-btn defaults, spacing, missing shared components. Tell me which causes affect the most pages.

End with a short report. Wait for my OK before the next step.
```

## Prompt 2 · Shared components and shell (the biggest change)

```
Read CLAUDE.md, SCREEN_INVENTORY.md, and design/ui-kit.html with design/ui-kit.png.

Build or fix the shared components so they match design/ui-kit.png: top bar, section label, hero card, list card and row, button, chip, switch, status, note, segment, money text, and both bottom bars. Reuse a component that already exists in the repo instead of adding a second one. Wrap Quasar components where that is sensible and turn off default shadows, uppercase buttons and ripple colours that do not fit.

Then use them in HomeLayout.vue and TripLayout.vue only.

Rules:
- Visual work only. Do not change composables, src/engine/, stores, RPCs, SQL or RLS. If a screen needs data that is not there, stop and tell me.
- Colours come from quasar.variables.scss. No new colours.
- Text 12px or larger, touch targets 44px, visible focus, real buttons and links.
- Strings go through vue-i18n. Keep the Taglish words from the design.

First show me the component list with props, and which existing files each one replaces. Wait for my OK. Then build with small commits, run the unit tests, and show me screenshots of Home and one trip.
```

## Prompt 3 · One screen (repeat for each P0 screen)

Change `1a` to the next id: 1a, 2a, 3a, 4a, 5a, 6d, 6a, 6e, 1c, 7a. After 2a the other stage homes go faster, because they share its layout.

```
Rebuild screen 1a so it matches the design. Read CLAUDE.md and the 1a row in SCREEN_INVENTORY.md.

1. Look at design/screens/1a.png, then read design/screens/1a.html for exact words, sizes and spacing.
2. Read the current Vue file. List what it does now, so nothing gets lost: every button, state, dialog and composable call.
3. Rewrite only the template and styles, using the shared components. Keep the script logic and composables as they are. If a file is over 800 lines, move parts into child components without changing behaviour.
4. If the design shows data we do not have, leave that part out and tell me. No fake data. If the app has a feature the design does not show, keep it and put it where it fits, and tell me where.
5. Handle loading, empty, error, offline, guests without a profile, and long names and amounts.
6. Take a screenshot at 390 x 844 and compare it with the design picture. Fix differences and compare again, up to 3 rounds.

Finish with: before and after screenshots, what you left out, what still differs, and test results. Update the "Now" column in SCREEN_INVENTORY.md. Commit.
```

## Prompt 4 · Everything else that is MVP

```
Read SCREEN_INVENTORY.md. All P0 screens are done.

Screenshot every page that has a P1 screen at 390 x 844 and compare it with its design picture. Many may already be close because of the shared components. Sort them into: close enough, small fixes, needs a rebuild. Show me the list first.

After my OK, do the small fixes in one session, one commit per page. We will rebuild the rest one at a time with Prompt 3. Do not touch P2, Hold or map screens.
```
