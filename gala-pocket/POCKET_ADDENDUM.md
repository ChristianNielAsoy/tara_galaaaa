# Pocket (Akin): personal wallet inside a trip

Added Dec 18, 2026. Design: Money page, group "Akin · my pocket", screens 6ag to 6ap.
Also: an **Akin** button on the Pera headers (6d, 6k, 6f) and a **Group** button on the Akin screens. This is a switch, not a new tab.

Read this before building the Pera tab. It does not change Phase 0 or Phase 1.

## What it is

A private pocket-money budget for one trip. The user sets an amount (example: ₱10,000), splits it into envelopes, logs own spending, and sees one number: **safe to spend today**. Group shares can count against it. A solo plan can become a group expense, and group budget lines can reserve money in the pocket.

**Gala never holds or moves money.** Every "move" is planning only. Say so in the UI (6ai).

## Screens

| Id  | Screen                      | Notes                                                                                    |
| --- | --------------------------- | ---------------------------------------------------------------------------------------- |
| 6ag | Set up pocket               | amount, template (Barkada / Solo / One total), envelopes, "count my group shares" toggle |
| 6ah | Pocket home                 | safe to spend today, spent / reserved / free bar, daily vs set-aside envelopes           |
| 6ai | Move money                  | from, to, amount, effect preview, undo, history                                          |
| 6aj | Add my expense              | private entry, envelope chips, live effect line, "split with the barkada?"               |
| 6ak | Gawing group                | solo plan becomes a group expense, before and after for the pocket                       |
| 6al | Group budget reserves money | a group budget line offers to reserve my share, with suggested source envelopes          |
| 6am | Budget changed              | group budget changed, my reserve follows, I choose where freed or missing money goes     |
| 6an | Kaya ba?                    | "can I afford this" with 3 options, plain arithmetic                                     |
| 6ao | Envelope over               | cover from another envelope or leave it red, own vs group split of the spend             |
| 6ap | Pocket recap                | natira, own vs group, per envelope, what next                                            |

## Rules

1. **Private.** Only the owner can read a pocket. The group sees only the shares and budget lines it already sees. Nothing about the pocket total or envelopes leaves the owner.
2. **Single source of truth.** A group expense is never copied into the pocket. The pocket reads "my share" from `expense_shares` and maps it to an envelope. Turning a solo entry into a group expense _moves_ it (soft delete the personal row, write `audit_log`), so nothing is counted twice.
3. **Three buckets.** Pocket total = spent + reserved + free. Reserved = group money already committed but not yet spent or settled.
4. **Daily vs set-aside.** Only daily envelopes (Pagkain, Transport, Extra) feed _safe to spend_. Pasalubong, Regalo and Buffer do not.
5. **Cash out vs real cost.** When the user pays a group bill, show cash out now (₱2,000) and the amount that comes back (₱1,500) as it is paid.
6. **No silent moves.** Raising a reserve never takes money without asking. Lowering one suggests returning it to the envelope it came from.
7. **No guilt.** Over-spent envelopes are offered a fix, never blocked. Moves are undoable and kept in history.
8. **Opt-in only** for feeding the pocket range into the anonymous Private budget check. Off by default.
9. Integer centavos, offline-first, ₱0. "Kaya ba?" is rule-based, no AI call.

## Data model (add to the core schema, all RLS owner-only)

```
pocket_wallets    (id, trip_id, user_id, total_centavos, days, count_group_shares bool, share_range bool, created_at)
pocket_envelopes  (id, wallet_id, name, kind 'daily'|'set_aside', planned_centavos, sort)
pocket_moves      (id, wallet_id, from_envelope_id, to_envelope_id, amount_centavos, reason, created_at)  -- history + undo
personal_expenses (id, wallet_id, envelope_id, amount_centavos, title, spent_at, deleted_at, promoted_to_expense_id)
pocket_share_tags (id, wallet_id, expense_share_id, envelope_id)       -- which of MY envelopes a group share draws from
pocket_reserves   (id, wallet_id, envelope_id, source 'solo_plan'|'group_budget', budget_line_id, amount_centavos, status)
```

Needs a group budget line table if the core schema has none: `budget_lines(id, trip_id, category, amount_centavos, per_head_centavos, updated_by, updated_at)`. A change to a line writes `audit_log` and raises a notification to each member who has a reserve on it.

RLS: `user_id = auth.uid()` on every pocket table. No guest-link access to pockets (guests have no account).

## Engine (pure TypeScript, `src/engine/pocket.ts`, with tests)

- `pocketSummary(wallet)` returns spent, reserved, free.
- `safeToSpend(dailyLeft, daysLeft)`.
- `moveMoney(envelopes, from, to, amount)` returns new envelopes and the effect on safe to spend.
- `promoteToGroup(solo, participants, groupBudget, payerId)` returns new reserve, freed amount, cash out, refunds expected.
- `reserveFromBudgetLine(envelopes, amount)` suggests sources (daily first), reports the gap and effect.
- `onBudgetLineChange(oldReserve, newAmount)` returns freed or missing amount and default destination.
- `whatIf(amount, envelopes, daysLeft)` returns the three options in 6an.
- `coverOverspend(envelopes, over)` suggests the source with the most slack.

## Golden tests (numbers used in the design)

- Pocket ₱10,000 = spent ₱3,300 + reserved ₱1,100 + free ₱5,600. Daily left ₱1,280 + ₱520 + ₱300 = ₱2,100, 3 days, so safe to spend **₱700**.
- Move ₱300 Buffer to Pagkain: safe to spend ₱700 to **₱800**, Buffer ₱1,000 to ₱700, Pagkain ₱1,280 to ₱1,580.
- Add ₱180 in Pagkain: Pagkain ₱1,280 to ₱1,100, safe to spend ₱700 to **₱640**.
- Solo ₱600 becomes a 4-person ₱2,000 dinner: reserve ₱600 to **₱500**, **+₱100** back to Pagkain. If the user pays: cash out ₱2,000, back **₱1,500**.
- Group budget ₱9,100 over 7 people = ₱1,300 each. Reserve from Extra ₱300 + Buffer ₱1,000: safe to spend ₱700 to **₱600**.
- Same budget lowered to ₱7,000 (₱1,000 each): reserve ₱1,300 to ₱1,000, **₱300** freed, default back to Extra.
- Kaya ba? ₱1,200 dinner with ₱700 safe: ₱500 over. Option 1 spread: **₱450** a day. Option 2 cover ₱500 from Buffer: **₱700** a day. Option 3 split 4 ways: **₱300** each.
- Over: Pagkain ₱3,620 spent of ₱3,500 is over by ₱120 (own ₱2,140 + group ₱1,480). Cover from Buffer.
- Recap: ₱10,000 pocket, spent ₱8,740 (own ₱4,640 + group ₱4,100), natira **₱1,260**. Envelope left: Pagkain 0, Transport 80, Extra 0, Pasalubong 100, Regalo 300, Buffer 780.

## Build order

Do this after the group expense and settlement flow works, since it reads from it. Suggested steps:

1. Schema, RLS and the engine with the golden tests.
2. 6ag, 6ah, 6aj, 6ai (the core loop).
3. 6ak (needs group expenses), then 6al and 6am (need budget lines).
4. 6an, 6ao, 6ap.
5. Akin / Group switch on the Pera headers.

## Open questions

- Does the group budget (6f) already have editable lines per category in the schema? If not, add `budget_lines`.
- Which categories map to which envelope by default? Suggested: Food to Pagkain, Transport to Transport, Activities to Extra, Gifts to Regalo, Shopping to Pasalubong. Let the user change the mapping in 6ag.
- Currency: pockets are peso only for now.
