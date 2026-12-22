# The instruction audit's 15 fixes — his yes, the list, the drafts ([PROMPT-AUDIT-FIXES], 23 Dec 26)

An audit of the instructions Claude Code loads in this project (the `/doctor` prompt audit, target Opus 5.6). It changed
nothing. Findings were put to him as a problem and a fix each, numbered 1 to 15, all recommended.

**His words, 23 Dec 26, to that list:** *"Yes to all"*. The list he answered is at the foot,
exactly as sent; the two lists below are the builder's version of it.

**Recorded:** items 5 and 6 are D4390, items 12 and 13 are D4391 (the guides' text is still to change). The rest carry out rulings that already
stand or correct plain errors, so his yes to them is a one-off with no number (D4229), kept here.

## Items 1 to 8 — two instructions disagreed; he chose the fix (to write)

| # | The fix he said yes to | Where the old text is | Ruling that already stands |
|---|---|---|---|
| 1 | Walks say Opus until he switches back | `raptor-port/CLAUDE.md` §How to work here (Models; Delegate frugally), `.claude/skills/overnight/SKILL.md` Part 2, his personal instructions | D4365 |
| 2 | The overnight stop is about 99% of the weekly allowance, not 98% | `.claude/skills/overnight/SKILL.md` Part 2, "Stop starting new jobs" | D4017 |
| 3 | Stop after one failed fix; a fresh Fable finds the cause | `.claude/skills/subagent-driven-development/SKILL.md` §4 The fix loop, its flowchart and Model Selection; `.claude/skills/systematic-debugging/SKILL.md` Phase 4 steps 4 and 5, Red Flags, the excuses table | D4340 |
| 4 | The building model follows Model C, never "the cheapest" | `.claude/skills/subagent-driven-development/SKILL.md` §Model Selection | D4340, D4349, D588, D3472 |
| 5 | A design is approved first only for big or unclear jobs; small, clear asks go straight to building | `.claude/skills/brainstorming/SKILL.md` head, HARD-GATE, "Too Simple", the description; the one-question-a-message lines read against D541 and D853 | D4390; anything new he will see, or any visual change, is still drawn first, D1625, D541 |
| 6 | The agent chooses how a plan is built and tells him why; he is not asked | `.claude/skills/writing-plans/SKILL.md` §Execution Handoff | D4390 |
| 7 | The notes-only merge exception is added to his personal instructions | his personal instructions, the merge line | D1407, D4230, D4072, D3603 |
| 8 | The guide says walks may also run in Claude's cloud and on GitHub | `raptor-port/CLAUDE.md` §Build & verify (the Windows desktop line) and its full text in `raptor-port/docs/guide-full.md` | D4370, D3993 |

## Items 9 to 15 — simple corrections (drafted)

9. Out-of-date facts: the Vercel link for unfinished work, a plans folder that does not exist, booked places described as
   not live, the gate count.
10. The Leave War's and the Tracker's architecture notes keep only today's rule where the old one stood beside it.
11. The new-working-copy guide: the right folder, and no full test run without a booking.
12. Harsh orders ("Delete it. Start over") said calmly, with the reason (D4391). The draft goes one step further: code
    written before its test is kept, and the test is seen to fail without it. That is the agent's reading, told to him
    23 Dec 26; if he objects, the draft goes back to deleting the code, said calmly.
13. No "stay quiet", no announcing guide names, no "nothing to log" lines: short, useful updates (D4391).
14. Two guides end at the shipping rules, not at a guide he switched off.
15. One of the agent's own memory notes, rewritten as one clear method.

**The draft:** `raptor-port/docs/superpowers/plans/2026-12-23-prompt-audit-fixes.diff`, made against `main` at 776bc74514;
`patch -p1` applied it cleanly there. It also holds the smaller wording fixes. Item 15's draft is private and is not in
the project (D2254): `D:/raptor-work/prompt-audit/helper-reports-written-to-a-file.md`.

## Known when written
- Every edit is a hypothesis: none was tried on real work. The audit had no git history, so it never judged which side of
  a conflict was newer; the rulings above do.
- The skill-notes short form's wording was approved by him (D1740); item 13 changes its "When to write" lines.
- The brought-in guides keep his local lessons: `.claude/skills/SUPERPOWERS-VENDORED.md` and `IMPECCABLE-VENDORED.md` list
  what was changed from upstream, so this job adds its own entry to each.
- [MODEL-RULES-RIPPLE] covers the same subject in other files. Read it first and do not do its work twice.
- Not read whole by the audit, only searched for dated wording: the scheduler, Leave War, inputs, OIL, people, Tracker and
  IT-flow rulings pages.

## How it ships
Working guides, unscoped rules and the project guide are changed, so it is not notes only: two blind readers for the
working guides (Astra first, then a fresh Opus), a fresh Opus for each rule line, then his "merge live". Items 1 and 7 in
his personal instructions, and item 15, are edits on his PC outside the project, covered by his yes; tell him when made.

## Built, 23 Dec 26, by chat 537

All 15 are made. Items 1 (his personal line), 7 and 15 are edits on his PC, outside the project. The draft for items 9 to 14
applied cleanly and was then corrected where the reads found it wrong.

**The reads** (`raptor-port/docs/superpowers/briefs/2026-12-23-prompt-audit-reads/`): the working guides by Astra (change needed) and a fresh
Opus (pass with fixes), blind to each other; every rule line by another fresh Opus (pass with fixes); the lines reworded after
those reads by a third and a fourth. One round for the guides (D4171), save one section: three reads running found the same kind
of gap in the subagent guide's fix loop, so patching stopped and a fresh Fable found the cause and redesigned it (D4340,
`redesign-fable.md`); Opus wrote it in and a fresh Opus read the result (`read-opus-redesign.md`).

**What the reads changed, beyond wording:**
- The draft's two architecture notes had kept rules that were themselves replaced: the Leave War's cycle stages (gone since
  D1177), one missing way its role is set, and the Tracker's old rule against using Raptor's own screen parts (ended by D1538).
- The subagent guide told the one-fix rule in about ten places, each a partial copy. One table now sets each finding's next step,
  the ledger keeps each finding's own history, and every other place points to the table.
- A design's written spec and plan follow the project guide's risk test, in brainstorming and in the project guide alike.
- A question about a screen carries its picture even when he declines the browser companion (D853).
- The new-copy guide names his D folder and books its install and tests.

**The agent's readings, marked in the guides:** a task review during the build is a fresh Opus; new breakage in a fix gets one
fix of its own; five rounds for a task and five for the final review; at the final review a serious finding is never parked; a change meant to be kept is a fix even if it is later taken back, and only one planned to be taken back is an
experiment.

**Smaller wording fixes not on the list he was sent:** the design skill's opening lines ("go all out", "dream big and bold") said
plainly, and dated examples taken out of the handoff guide. He is told in the closing report.

**Left as it is:** `using-superpowers` still says "Let's build X → brainstorming first"; he has that guide switched off.

## The list exactly as sent to him, 23 Dec 26

**Needs your yes: two instructions disagree**

| # | Problem | Fix I recommend |
|---|---|---|
| 1 | You moved walks from Sonnet to Opus for now. The project guide, the overnight guide and your personal instructions still say Sonnet, so a chat could use the wrong one. | Make all three say Opus until you switch back. |
| 2 | You said work can run to 99% of the weekly allowance. The overnight guide stops at 98%, so a night could end early. | Change it to 99%. |
| 3 | You said that when a fix fails once, stop and let a fresh Fable find the cause. Two guides allow three or five tries first. | Make both stop after one. |
| 4 | You said Opus builds. One guide says to use the cheapest model that can do the job. | Make it follow your model rules. |
| 5 | One guide wants your approval of a design before any change, even a tiny one. Your rules say small, clear asks go straight to building. | Keep the approval for big or unclear jobs only. |
| 6 | One guide asks you to choose how a plan gets built. That's a technical choice you shouldn't have to make. | I choose, and tell you why. |
| 7 | Your personal instructions say nothing merges without "merge live". The project lets notes-only changes merge alone. | Add that exception to your personal instructions. |
| 8 | The project guide says work happens only on your PC. You now also allow walks in the cloud and on GitHub. | Update the guide to say so. |

**Simple corrections: no decision from you**

| # | Problem | Fix |
|---|---|---|
| 9 | Some facts are out of date: Vercel links for unfinished work, a folder that doesn't exist, and the PC booking system described as not live yet. | Correct them. |
| 10 | The Leave War and Tracker notes state an old rule, then say further on that it was replaced. A chat could follow the old one. | Keep only today's rule. |
| 11 | The guide for setting up a new working copy uses the wrong folder and runs the full tests without booking your PC. | Point it to your booking rules. |
| 12 | Some guides use harsh orders such as "Delete it. Start over". I could follow that literally and throw away good work. | Say the same rule calmly, with the reason. |
| 13 | Some guides tell me to stay quiet while working, announce guide names to you, or log "nothing to report" every few steps. | Short, useful updates only. |
| 14 | Two guides finish by sending me to a guide you switched off. | Send me to your shipping rules. |
| 15 | One of my memory notes contradicts itself about how helpers hand in reports. | Rewrite it as one clear method. |
