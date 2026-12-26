**Model: Fable 5.2 (claude-fable-5-2).**

Both files are written; nothing in the repo was edited or run. My recommendation is not to build v5 as it stands, and to put a smaller count to him first.

- `D:/raptor-work/404/design/fable-design-v5.md`
- `D:/raptor-work/404/design/build-plan-v3.md`

**Both are change lists on v4 and plan v2, not merged texts.** You asked for full documents; I ran short of room in this chat and did not merge them. If he chooses v5, the two pairs need merging into one design and one plan before Astra starts.

## Counts

Round 3 gave 48 findings (Astra 25, Opus 10, Fable 13), merged into 37 rows.

- **Accepted: 46**, two of them as named readings.
- **Rejected: 1.** Astra 13 ("another order" counted beside a man taken off). The lines do not record the men who shuffle up, so the reader's fix would hide a man taken off and put back at the end. It stays as a named over-count: 2 where "N pending" says 1.
- **For his word: 1 new** (Q5 below). Q2's numbers and Q4's cost are corrected.

**Verified in the code:**
- loading a version onto the working copy writes a line;
- the "Plan … created" line exists, and the A11 test skips it by calling the engine directly;
- a move's line stores the days it left;
- the "Sign-offs cleared" branch has no `di` and imports neither `signShown` nor `SIGN_ROLES`;
- a removed note's line loses its key;
- "Wave removed" names only the wave.

**Not opened:** five claims rest on a reader's word — `sched-commit.ts`, `undo/timeline.ts`, `changesjump.ts`, `avail.ts` and one function of `histbubble.ts`. Each is marked in the table.

## What changed in the rule (v5)

- **Withdrawal:** its Undo gives the signatures back; a publish's Undo does not.
- **Walls:** a plan switch, a day template and a version loaded onto the working copy cut a day's history into stretches, each judged by itself. A wall whose step is undone is no wall.
- **Sign-off boxes:** an Undo of a signature belongs with the signature it reverses. Your own signature settles that box.
- **Owners are a chain** (jet, formation, wave). A row is not "gone" if a later line changes it.
- **One Undo over two days:** known from one day, it no longer wipes an earlier unseen change on the other day.
- **Counting and placing:** a hand-over is read from the first and last whole lists; a crowd counts places gained and lost; a removed meeting also counts on the day it left.
- **Writers:** seven now gain a machine mark; no words change.

## Questions for him (corrected)

1. **A box signed again after a change emptied it** — as before: "2 new" recommended. A third case is no longer a question: if Saber signs it herself, that box shows nothing new.
2. **Saved plans.** Saber puts Ranger on Friday's MET; Hex presses "+ Alt Plan", swaps Ranger for Saber on the copy, and switches back.
   - **A (recommended):** the heading shows "4 new" — the plan created, the switch back, Ranger off, Saber on.
   - B: count each plan by itself — "2 new".
   - Today's app shows "2 new". My earlier "3" was wrong.
3. **A hidden warning whose man was taken off** — as before: "1 new" recommended.
4. **A remark made while the meeting stood in another week** — as ruled, it shows only in that week. There are two costs, not one: nothing in this week points to it, and tapping that line next week goes nowhere.
5. **New: a request filed and taken off the programme before you look.**
   - **A (recommended):** Friday shows "1 new" — a rejected request exists that Saber has never seen.
   - B: nothing, as today's build shows. Cost: the count must again follow where each request is filed day by day, which is the part that broke in round 4.

**Readings named, not asked:**
- An unseen signature cleared by its own box or by "Sign-offs cleared" counts nothing.
- Marking the day a meeting reached also clears the day it left.
- One "Sign-offs cleared" press counts as one thing.

## Is this converging? No.

- **The counts:** 48, 48, 48 across three rounds, with no fall.
- **What holds:** no reader in any round found a count that "Mark all as seen" cannot clear.
- **What does not:** about 22 of round 3's findings are faults in the rule. Almost all sit in the parts v4 added to answer round 2. Seven are hidden changes: the day differs from what she knew and the heading shows nothing.
- **v5 adds six more mechanisms of the same kind.** I expect another round to find 25–40 findings, a few of them hidden changes.
- **Why:** "put back by hand counts nothing, counted as pending counts" asks the app to rebuild what the day looked like to you from lines that were never written to carry it. Boxes empty without a line, men shuffle up, plans swap whole. This is no longer the simple count D4029 asked for.

## A smaller count he could be offered

Both sketches keep what he ruled about seeing: only the window's lines, on the day stored on the line, a signature until marked, nothing marked by opening, the button always clears, no live schedule, nothing saved. Both give up the same thing: a change put back by hand would no longer read as nothing — only a change and its own Undo would.

| Everyday case | Ruled | S1: number of new lines | S2: number of things with something new |
|---|---|---|---|
| Hex moves Bane MET → SODB | 1 | 1 | 1 |
| …then Undo | nothing | nothing | nothing |
| …or drags him back by hand | nothing | 2 | 2 |
| A meeting's time, title and remark edited in one save | 1 | 3 | 1 |
| Four boxes signed, then published | 1 | 5 | 1 |
| Build | — | about a day | one to two days |

- **S1** is what the "New to you" tab already lists. It bends D3461, D3462 and D4048 (by hand), and D3956 and D3957.
- **S2** counts the window's own "Group by: Item" groups that hold a new line. It bends D3461, D3462 and D4048 (by hand). Inside one item it also bends D109 (a swap in one formation reads 1, not 2) and D736 (a man added to an edited meeting reads 1, not 2).

Neither can hide a change or strand a count.

## Decision for him

Put one choice to him, with pictures of the cases in the table, before any fourth round:

- **S2 (recommended).** Small, and sayable in one line: "how many things on this day have something you have not seen". It costs him "put back by hand reads nothing" and exact parity with "N pending".
- **v5 with a hard stop.** One more blind read; if it again finds a hidden change, fall back to S2. This spends another round or two of Fable, Astra and Opus allowance.

The rulings S2 bends are his own, three of them from this week, so this is his call.

## If v5 is chosen

Plan v3 writes out T30, T31 and the v2 red team's nine sequences with v5 numbers. I corrected four of those numbers while writing them, and my working is still visible in the text:

- **T30** is unsettled between 1 and 2; the plan says to assert 2 and report.
- **T31 (b)** is 3.
- **T31 (e)** is 1.
- **Red-team block 2** is 2.

They need a fresh check when the plan is merged.