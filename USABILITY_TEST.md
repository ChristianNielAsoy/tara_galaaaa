# Gala usability test: 5 people, 30 minutes each

Goal: find out whether a barkada member can do the main things in Gala without help. This follows ISO 9241-11 (effectiveness, efficiency, satisfaction) and ISO 9241-210 (test with real users).

## Who and how

- **5 participants.** Mix: 2 who usually organize trips, 3 who usually just join. Mix of Android and iPhone. Nobody who has seen the design before. Friends of friends is fine, not people who helped design it.
- **Where:** in person, on their own phone, with the design link open. One person facilitates, one person takes notes.
- **Think aloud:** ask them to say what they expect before they tap and what they see after.
- **Static design:** most pages aren't clickable. Only `Gala Prototype` is, and it covers the money slice only. For the rest, the facilitator opens the next screen by its ID (listed per task) when the participant says what they'd tap. Count that tap as a tap.
- **Privacy:** only sample data. No real money moves. Ask before recording. Delete recordings after notes are made.

## Say this first (script)

"We're testing the app, not you. Nothing you do is wrong. If something is confusing, that's our mistake, and that's what we need to know. Please say what you're thinking out loud. I can't help during a task, but I'll write it down. You can stop any time."

## Tasks

Read the scenario, then say "Show me what you'd do." Don't say where to tap.

| #   | Scenario to read out                                                                                                                                 | Screens (facilitator)                          | Done when                                         | Target                 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------- | ---------------------- |
| 1   | "You're Migs. Four of you had dinner. Everyone ordered their own main. Bea treated the sisig. The halo-halo is shared, but not by Bea. Record this." | 6a → 6af → 6z → 6aa → 6ab                      | Saved with the right shares (Migs ₱540)           | ≤ 5 taps, ≤ 60 s       |
| 2   | "You owe Bea ₱1,500 for the ambagan. Pay it."                                                                                                        | 4a → 6e (then 6ac if you want to test failure) | Reaches the pay screen and marks it sent          | ≤ 3 taps, ≤ 30 s       |
| 3   | "Your barkada needs a vote on Dinner Day 2. Cast yours."                                                                                             | 4a "Kailangan ka" → vote                       | Vote cast                                         | ≤ 2 taps               |
| 4   | "It's 2:48 PM on Day 3. What should you do next? When must you leave?"                                                                               | 5a / 5ad                                       | Names the next stop and the closing warning       | 0 taps, ≤ 15 s         |
| 5   | "The café you planned closes at 5 PM, not 6. Fix it."                                                                                                | Plan → 3m → 3n                                 | Hours changed, sees the arrival warning           | ≤ 4 taps               |
| 6   | "You're the organizer. Carlo owes money and you want him off the trip."                                                                              | 4a → ⋯ → 1x → 1n → 1o                          | Understands why removal is blocked and what to do | finds the menu unaided |
| 7   | "You want to change your nickname."                                                                                                                  | Ako → 8h                                       | Opens Edit profile                                | ≤ 3 taps               |
| 8   | "You're confused about how a share was computed. Where do you go?"                                                                                   | Any ₱ amount → Bakit?, or Ako → 8n Help        | Opens Bakit? or Help                              | ≤ 2 taps               |

First-tap rule: for each task, write down the **first thing they tapped** before the facilitator opens the next screen. A wrong first tap is the most useful result.

## Note sheet (one per person per task)

| Field                                            | Notes                       |
| ------------------------------------------------ | --------------------------- |
| Participant / device                             |                             |
| Task #                                           |                             |
| Finished alone?                                  | Yes / Yes with a hint / No  |
| First tap correct?                               | Yes / No (what they tapped) |
| Taps and seconds                                 |                             |
| Mistakes or wrong turns                          |                             |
| Words they used for things (their label vs ours) |                             |
| Quote                                            |                             |

## After the tasks (5 minutes)

Ask: "What was the easiest thing? What was the most confusing? What would you tell a friend about this app? Would you use it on your next trip, and why or why not?"

Then give the System Usability Scale. Each statement is answered 1 (strongly disagree) to 5 (strongly agree):

1. I think I would like to use this system frequently.
2. I found the system unnecessarily complex.
3. I thought the system was easy to use.
4. I think I would need the support of a technical person to use this system.
5. I found the various functions in this system were well integrated.
6. I thought there was too much inconsistency in this system.
7. I would imagine most people would learn to use this system very quickly.
8. I found the system very cumbersome to use.
9. I felt very confident using the system.
10. I needed to learn a lot of things before I could get going with this system.

**Score:** for odd questions take (answer − 1). For even questions take (5 − answer). Add all ten and multiply by 2.5. The result is 0–100. About 68 is average. 80 or more is good.

## Pass marks

| Measure       | Pass                                                                            |
| ------------- | ------------------------------------------------------------------------------- |
| Effectiveness | Each task finished alone by at least 4 of 5 people. Tasks 1, 2 and 6 by 5 of 5. |
| Efficiency    | Within the target taps and time for tasks 1–5.                                  |
| Satisfaction  | Average SUS 80 or more.                                                         |
| First tap     | Correct for at least 4 of 5 people on every task.                               |

## What to do with the results

1. Fill the issue log below right after each session, while it's fresh.
2. A problem seen by **2 or more** people is real. A problem seen by 1 person is a note.
3. Fix blockers and majors before Phase 3 of the build. Re-test only the tasks that failed, with 3 new people.

| Issue | Task | Seen by (of 5) | Severity                                                                                | Fix idea |
| ----- | ---- | -------------- | --------------------------------------------------------------------------------------- | -------- |
|       |      |                | Blocker: can't finish · Major: finishes with trouble or a hint · Minor: slows them down |          |

## What to watch for (from the audit)

- Do people understand the **stage pills** (Decide → Recap) as status, or do they try to tap them?
- Do they find the **⋯ Trip menu** on their own (task 6)?
- Is **More ways** (task 1) discoverable, or do they look for Libre on the main screen?
- Do they notice the **Undo bar**, and do they trust it?
- Do they read the small grey text (amounts, "closes tonight")?
- Does **Bakit?** feel helpful or like homework?
