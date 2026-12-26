**Model: Fable 5.2 (claude-fable-5-2).**

Design v4 and build plan v2 are written; I recommend one more blind read before the build, because the reads changed the core of the rule. Nothing in the repo was edited or run, so every number is reasoned by hand.

- `D:/raptor-work/404/design/fable-design-v4.md` — the disposition table is its §0
- `D:/raptor-work/404/design/build-plan-v2.md` — replaces plan v1 whole

## Counts

The three reads gave 48 findings, merged into 36 rows.

- **Accepted: 44**, two of them in part.
- **Rejected: 0.**
- **For his word: 4.**

Two fixes were not taken as the reader wrote them. The wave-removal "repair" is withdrawn: no writer changes, and a row's owners are the earlier parts of its own path, as the build does today. For saved plans I used a "wall" in place of recording rows on every switch.

**Verified in the code:**
- how an input's lines store their dates, and that every people line carries both whole lists;
- that the plan switch writes one plain line, and what the A11 test's sequence writes;
- that a sign-off line stores the box as shown, and that a withdrawal empties the four boxes;
- that `markSeen` marks only the lines handed to it, and that `signInAs` empties the Undo list;
- that `readHidePlace` answers only `hide-row:` places, and that a removed note's line loses its key;
- that wave and duty-block writers name only the parent;
- that the Blue/Red line stores only the formation;
- the private helpers and the `membership` type the plan had wrongly left in place;
- that the count's memo still reads the boxes through `shownBoxes`.

One reader's claim was wrong: `signShown` is not yet imported in `interactions.ts`.

**Not opened:** `drag.ts`, `weekrows-store.test.ts`, and the four non-Astra proof files (mapped from two readers agreeing). The plan says so and tells the builder to open each proof before copying it.

## What changed in the design

No reader found a count that "Mark all as seen" cannot clear; that part held. What changed is where a change counts and what counts as one thing.

1. **Where it counts (rule 8).** A change counts on the days of every unseen line behind it, not only the last. A move of dates counts on the day it left and the day it reached, never a day it passed through (Monday → Tuesday → Wednesday reads 1, 0, 1, as built). A meeting stretched onto Friday with a man added reads Thursday 2, Friday 1, clock 2, as "N pending" counts it.
2. **Your own edit never makes someone else's unseen filing seen (rule 6a).** Built as settled by D4049, not asked. It now does one thing only: a row or input you worked on that they then remove counts "1 new".
3. **A sign-off box is read signature by signature (rule 4a).** A later signature and its Undo can no longer erase an earlier unseen one.
4. **People are compared as a whole.** A crowd man's value is the set of places he holds, so three swaps no longer read 0. An input is always one cell per man, so a hand-over then back reads 0.
5. **A plan switch and a day template are a wall (rule 11).** Nothing before one cancels against anything after it. This removes every hidden form the readers found; it over-counts after a switch instead.
6. **Smaller ones.**
   - A withdrawal empties the boxes as a publish does.
   - Each publish is its own issue, even of the same name.
   - One "Sign-offs cleared" press counts as one thing — my reading; today's build counts each box.
   - A Blue/Red answer is keyed by the wording it answers.
   - A note's words belong to the note.
   - The "OG" tag in a crowd sits where the man stands now.

## What changed in the plan

- **Helpers:** the exact moves and exports into the new file are named; `membership` and the old unit counting are deleted and specified afresh, with unit ids.
- **Line table:** 21 ordered rows, first match wins.
- **Writers:** five gain a machine mark on a line; no words change.
- **Tests:** 46 named tests with corrected proof references, a synthetic-line file, and the random run with a "changed day must count" oracle.
- **Built tests:** every one that changes is listed old → new, derived by reading it. One narrow class is left to the builder to list (a test where Saber's own edit used to hide Hex's unseen filing).
- **Steps:** 11, with the tests expected red between steps named.

## For his word — four, one decision each

Saber reads; Hex is another admin. Each has when it happens and its cost in the design's §5.

1. **A box signed again after a change emptied it.** Two cases: Hex signs CUR CK, Saber marks it seen, Hex adds a man (the box empties) and signs again; or Saber signs it herself, Hex adds a man, and Hex puts Saber's name back.
   - **A (recommended):** Friday's heading shows "2 new" in both — the man and the signature put in after the change. Cost: one more than today's build shows.
   - B: "1 new". Cost: the app must again save what the four boxes show after every change, which D4048 rules out and which went wrong twice in round 4.
2. **Saved plans of one day.** Saber puts Ranger on Friday's MET; Hex copies the day as a plan, swaps Ranger for Saber on the copy, and switches back.
   - **A (recommended):** the heading shows "3 new" (the switch and the two men changed on the parked plan) until "Mark all as seen". Nothing is ever hidden. Cost: over-counts after a switch; small build.
   - B: count each plan by itself, "1 new". Cost: a new saved field on every history line, and a design round and reads of its own.
3. **A warning hidden, then its man taken off.**
   - **A (recommended):** "1 new" until marked seen. Cost: a count with nothing to see on the day.
   - B: nothing. Cost: the count must read the live warnings, which D4048 rules out.
4. **A remark made while the meeting stood in another week.**
   - **A (recommended, as D4049 rules):** it shows as "1 new" on that day of that week only. Cost: nothing in this week tells Saber that Thursday's meeting carries a remark she has not seen.
   - B: show it on the day the meeting stands on now. Cost: the second listing rule D4049 turned down and round 4 could not make hold.

**For him to know, not decide:**
- **One Undo over two days:** marking Tuesday's list clears Thursday's heading too, but Thursday's changes window still lists that Undo line under "New to you" until marked there. This is the reading already recorded with D4048.
- **A filing moved before you look:** after you mark the day it moved to, the day it was first filed on shows "1 new" until marked there.
- **Leave War moves:** a leave moved on the Leave War and moved back by someone else still reads "2 new".

## Confidence

- **Ready for one more blind read: yes.**
- **Ready for the build: not yet.** Five parts of the rule have been seen by no reader: the runs in a sign-off box, the crowd sets, rule 8 as rewritten, the wall, and the unit ids. The first read of v3 found most of its faults in exactly that kind of new part.
- **The plan:** I think it now leaves the builder nothing to guess. Six "check and report" items remain, each with what to do either way.
- **Questions 1–3 change numbers in 12 built tests.** Each is tagged in the plan, so the build can start on the A options, and a B answer to 1 or 2 returns the job as a design change.