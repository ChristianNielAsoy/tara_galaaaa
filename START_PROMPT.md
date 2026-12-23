# First prompt for Claude Code

Setup before pasting (in your new empty repo):

1. Copy `CLAUDE.md`, `TODO.md`, `UX_AUDIT.md`, `DESIGN_GAPS.md` into the repo root (`USABILITY_TEST.md` is optional, parked).
2. Copy `quasar.variables.scss` to `src/css/` after Quasar is scaffolded (or let Claude Code do it).
3. Put the exported design project in `design/` (the folder containing `project/`).
   If you skip this, Claude Code can read the design from the artifact link instead.
4. Run `claude` in the repo and paste everything below the line.

---

Read CLAUDE.md, TODO.md, UX_AUDIT.md (the build rules section) and DESIGN_GAPS.md.

Design reference (read-only): ./design/ . If it is missing, read it from
https://claude.ai/code/artifact/053bdb81-666b-42f2-974f-1f8dd9cd636a
Start with project/uploads/Gala_Design_Brief.md (read the Addendum at the end too), then project/Gala Overview.dc.html,
then project/compat.json for the page list. The design has about 150 screens. DESIGN_GAPS.md lists the ones added in the last review.

Task for this session is Phase 0 and Phase 1 only. Do NOT build screens yet.

1. Plan first. Show me the plan: folder structure, Supabase schema for the core tables only
   (profiles, barkadas, trips, trip_members with role owner/co-organizer/member/guest, expenses, expense_items
   with a per-line split rule and skip list, expense_shares, settlements, audit_log for edit history and undo,
   join_requests, and place/event hours fields),
   RLS approach including guest-by-link access, and how the split engine is structured.
   Wait for my OK.
2. After approval: scaffold Quasar (Vue 3 + TS + Pinia + vue-i18n, PWA mode), install the tokens
   from quasar.variables.scss, load the three fonts, set up Vitest and a basic app shell with the
   bottom tab layout (Home root, Trip tabs: Trip, Pera, Chat, Mapa and the central ＋) using placeholder pages.
3. Build the money engine as pure TypeScript in src/engine/ with unit tests, integer centavos only:
   equal, custom, shares, item-based, libre, exclusions (including per-line skips: a mixed bill where mains are own,
   the starter is libre and the dessert skips one person, with the jowa share spread or covered by the partner, plus a
   `compareSkips()` what-if helper), proportional service charge/tax,
   senior/PWD discount on own share, rounding to ₱1/₱5, and net-balance simplification to fewest transfers.
   Include tests for tricky cases (odd centavos, 2 of 3 beers, one person excluded, libre item). Use this one as a golden test:
   mains ₱420 / ₱380 / ₱350 / ₱450, libre sisig ₱360 by Bea, dessert ₱480 skipping Bea gives Bea ₱420, Migs ₱540, Pia ₱510, Kat ₱610.
4. Commit after each step and update TODO.md.

Constraints: everything must stay on free tiers with no card. Ask before adding any service or dependency
not named in CLAUDE.md.
