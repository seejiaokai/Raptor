# A simpler "N new" count — design v5, after the third blind read (a fresh Fable 5.2 helper, chat 404, 15 Dec 26)

**How to read this.** v5 = `fable-design-v4.md` with the changes below. Every rule of v4 stands unless a line here
marked **(v5)** replaces it. I wrote it as changes, not a full re-statement, on purpose: §8 ("Is this converging?")
recommends that v5 is **not** built as it stands, and a clean merged text is only worth writing once he has chosen a path.
Read-only: nothing run, nothing edited in the repo.

Reads: `D:/raptor-work/404/redteam/r3-astra.md` (25), `r3-opus.md` (10), `r3-fable.md` (13) — 48 findings.

## 0. Disposition of every finding (48, in 37 rows)

"Verified" = I opened the code named in this or an earlier pass and it is as said. "Taken on the reader's proof" =
the reader says proved from the code, a second reader agrees or the claim is specific, and I did not open that file.

| # | Finding (readers) | | What changed (v5) |
|---|---|---|---|
| 1 | Undoing a withdrawal gives the signatures back; v4 never reverses the emptying (Astra 1) | **Accepted.** Taken on the reader's proof (`sched-commit.ts applyBookDay`, `schedPostRestore` — not opened) | Rule 4: a **publish's** emptying is not reversed by its Undo; a **withdrawal's** is. |
| 2 | A wall still lets a known edit on one plan erase unseen work on the other (Astra 2); a version loaded onto the working copy gets no wall and hides a change (Fable 1) | **Accepted.** Verified: `interactions.ts` writes `logAction(di, saidAll)` after `loadVersionToWorkingCopy` | Rule 11 rewritten: walls cut a day's cells into stretches; each stretch is judged by itself. The load is a wall. |
| 3 | A wall refuses to cancel a step against its own Undo; two walls both undone read 1 (Opus 2) | **Accepted.** Reasoned (the template's line is kept after its answer lines — taken on the reader's proof) | Rule 11: a wall stands at the start of its step, and a wall whose step is undone is no wall. A wall's own line is never judged by rule 11. |
| 4 | A known meeting moved, then deleted: the day it left reads 0 (Astra 3) | **Accepted.** Reasoned | Rule 8: a removal counts also on the days its input stood on before the first unseen move. |
| 5 | A removed wave does not take a Blue/Red answer (built B3 goes red); knowledge is not carried up to the wave (Astra 4, Fable 3) | **Accepted.** Verified: B3's shape; "Wave removed" names only the wave | Rule 6: gone, arrived and "you knew it was there" pass along the whole chain of owners. The Blue/Red line carries its wave and formation. |
| 6 | Runs in a box: undoing the first signature after the rest reads 1, should be 0 (Astra 5) | **Accepted.** Reasoned | Rule 4a: an Undo or Redo of a signature belongs to the run of the signature it reverses. |
| 7 | A publish, its withdrawal and the Undo of that: the boxes and the version split into two (Astra 6) | **Accepted.** Reasoned | Rule 4: what is one with a publish is named by the issue that stands, not by the last line. With row 1 the case reads 1. |
| 8 | A withdrawal whose publish has left the 2,000-line history counts nothing (Astra 7) | **Accepted.** Reasoned | Rule 2: a withdrawal with no issue to take off still counts (it took off one made before the kept history). |
| 9 | Rule 8's fallback counts a passed-through day when both ends are outside the loaded week (Astra 8) | **Accepted.** Reasoned | The fallback is for unreadable dates only. |
| 10 | T13a's expectation is wrong: marking Thursday clears both (Astra 9, Opus 6, Fable 6) | **Accepted.** Verified: a move's line stores the days it left | Plan v3. |
| 11 | A hand-over over two saves counts 2 (Astra 10, Opus 3) | **Accepted.** Verified: each people line carries the lists of its own save only | Rule 7: decided from the list before the first unseen people change and the list after the last. |
| 12 | The clock depends on which of two inputs sorts first (Astra 11) | **Accepted.** Reasoned | Rule 8: on the clock, a man's move absorbs his "out" or "in" of the same input on its other days. |
| 13 | ALL AVAIL twice in one crowd counts 1; both tagged (Astra 12) | **Accepted.** Taken on the reader's proof (`avail.ts rowTwice` — not opened) | Rule 7: a crowd counts places gained and places lost, not men. |
| 14 | "Another order" counted where pending does not (swap, then one man off) (Astra 13) | **Rejected.** The lines do not record the men who shuffle up, so the order of those who stay cannot be read from them; the reader's fix would hide a man taken off and put back at the end (order changed, one line each way). | Kept as v4: a named over-count (2 where pending says 1), cleared by the button. |
| 15 | An unseen filing puts "OG" on a man Saber added herself (Astra 14) | **Accepted.** Reasoned | Rule 9: never on a man whose latest "in" is your own or seen. |
| 16 | E5: the remark's line in the other week has nowhere to jump to (Astra 15) | **Accepted into Q4.** Taken on the reader's proof (`changesjump.ts jumpOf` — not opened) | Q4's cost. |
| 17 | Built A22-second goes red: a request filed and taken off the programme unseen reads 1 (Astra 16, Fable 4) | **For his word (Q5).** Verified: the take-off writes only the "filed" line | Q5; built as A meanwhile. |
| 18 | Q2's number: the app shows 4, option B 2, today 2 (Astra 17, Opus 4, Fable 5) | **Accepted.** Verified: `board.ts` writes `Plan "…" created — a copy of the day as it stood`; A11 calls `draftDup` directly | Q2 corrected. |
| 19 | The plan's search for the load's writer finds nothing (Astra 18, Opus 5, Fable 1) | **Accepted.** Verified (row 2) | Plan v3 names the line. |
| 20 | Writer 3b needs `SIGN_ROLES` and has no `di` (Astra 19, Opus 10a, Fable 9) | **Accepted.** Verified: `interactions.ts` uses `+sc.dataset.signclear!` and imports neither | Plan v3. |
| 21 | The random run's oracle fails on right code (Astra 20, Opus 7) | **Accepted.** Reasoned | The oracle runs only for a viewer who has changed nothing and marked only whole weeks since his snapshot. |
| 22 | T30, T31 and the v2 red team's block give no sequence; T31 passes on wrong code (Astra 21, Fable 7, Opus 8b) | **Accepted.** | Plan v3 writes each out with its v5 number. |
| 23 | Dropping all of D1 loses the cross-week Undo / Redo check (Astra 22) | **Accepted.** | Plan v3: T13c. |
| 24 | T27 / T29 do not prove "history only" (Astra 23) | **Accepted.** | Plan v3: exact imported names; `newCells` on fixed lines with the live state changed under it. |
| 25 | T35 names no cell that can answer (Astra 24) | **Accepted.** Taken on the reader's proof (`histbubble.ts keyOf`, `seatInputLines` — not opened) | Plan v3. |
| 26 | T2's "two entries" (Astra 25, Opus 8c) | **Accepted.** Verified: `linesOf` pairs, `entriesOf` splits | Plan v3. |
| 27 | A note's public switch has no place and loses its key when the note goes (Opus 1, Fable 13a) | **Accepted.** Verified: `elogRemap` blanks the key; the switch line carries no `pl` (taken on the reader's proof for the writer) | A sixth writer. |
| 28 | T8b has no number (Opus 8a) | **Accepted.** | 3. |
| 29 | An unseen signature then cleared by hand reads 0 — is that D4049? (Opus 9) | **Accepted as a named reading.** | §4: cleared by its own box or by "Sign-offs cleared" is a put-back (D4048: nothing); emptied by a change to the day is not (D4049: still counts). He was asked the second. |
| 30 | Guesses: steps 5 and 7 overlap; `came` / `left`; a dated cell outside the week (Opus 10b, 10c) | **Accepted.** | Plan v3. |
| 31 | One press known from another day wipes an earlier unseen change on a cell that day never listed (Fable 2) | **Accepted.** Verified: C01 shows a one-step drag across two days | Rule 1: a press known only from another day cancels with its own step's change there; it is not "the last thing you knew" for what came before. |
| 32 | A hide's owner when its lines disagree (Fable 8) | **Accepted.** | The owner is the one its latest line names. Built D6 then keeps its number (2) — if `warningOwner` names row i at that moment; the builder reports. |
| 33 | Saber's own signature in a later run leaves Hex's earlier unseen one counting (Fable 10) | **Accepted.** D3955 | Rule 4a: a known signature in a box makes the earlier runs of that box known. |
| 34 | A line saying a live row was removed hides that row's changes (Fable 11) | **Accepted.** Reasoned | Rule 6: a row is not gone if a later line changes something on it or under it. |
| 35 | Guesses: "running" in pass 1; a Redo's unit; T27's file; `editlog.ts` comments; step 5's red list; the two e2e files (Fable 12) | **Accepted.** | Plan v3. |
| 36 | Marking the day a meeting reached makes the day it left read 0 (Fable 13b) | **Accepted as a named reading**, pinned by a test | §4. |
| 37 | The leftover on the filing day is there before anything is marked; OIL switches have no place either; Q1 B's cost may be overstated (Fable 13c–e) | **Accepted.** | §7; Q1 B reworded. |

**Totals:** 48 findings — accepted 46 (two as named readings), rejected 1 (row 14), for his word 1 new (Q5).
Q2 and Q4 already asked: their worked numbers and costs are corrected.

## 1. The rule — changes to v4's §1 (v5)

1. **A press** known through a line stored on a day → it is known for the cells of that day. For a cell of another
   day, a known press only cancels with the change of its own step there (both drop out); what came before stays unseen.
2. **Cells:** a note's public switch is the note's (place `note:<rid>:pub`); a Blue/Red answer carries its wave and
   formation; a withdrawal with nothing to take off counts as taking off an older issue.
4. **Publish, withdrawal, boxes:** a publish's emptying of the boxes is not undone by its Undo; a withdrawal's is.
   What counts as one with a publish is tied to the issue that stands.
   **4a.** A reversal of a signature joins the run of the signature it reverses. A signature of your own (or one you
   marked) in a box makes that box's earlier runs known.
6. **Owners form a chain** (jet → formation → wave; row → block). A thing is gone if it or anything above it is gone
   — and **not** gone if a later line changes it or something under it. "You knew it was there" (6a) holds for every link above.
7. **Counting:** a crowd counts each place gained and each place lost (ALL AVAIL may stand twice); "another order"
   as v4 (kept over-count, row 14). A hand-over is read from the first and last whole lists.
8. **Where:** a removed input also counts on the days it stood on before the first unseen move. Dates that read
   properly but touch no day of the loaded week count on none. On the clock a man's move absorbs his leaving or
   joining the same input on other days.
9. **"OG"** never on a man whose latest "in" is your own or seen; in a crowd only on places gained.
11. **Walls (rewritten).** A plan switch, a day template and a version loaded onto the working copy are walls. A
    wall stands at the start of its step; a wall whose step is undone is no wall. The walls of a day cut each of that
    day's cells into stretches. **Each stretch is judged by itself** (its own "last known", its own tail); the cell is
    new if any stretch is. A row is gone only within its stretch. The wall's own line is an ordinary cell of its own.

Everything else in v4 §1 stands, including "Mark all as seen always clears": every stretch, run and tail that counts
on a day still has an unseen line stored on that day.

## 4. Readings named (v5) — the agent's, each pinned by a test, none asked again unless he wishes

- An unseen signature **cleared by its own box or by "Sign-offs cleared"** counts nothing (a put-back, D4048).
  Emptied by a change to the day, it still counts (D4049).
- **Marking the day a meeting reached** also clears the day it left (the move before it is older than what she has
  now seen of the dates) — as D338 (5) reads for a leave over several days.
- **One Undo or Redo over two days** is acknowledged from either day (recorded with D4048); the other day's window
  still lists its line.
- One "Sign-offs cleared" press is one thing.

## 5. For his word (v5) — five; Q1 and Q3 as in v4, Q2 and Q4 corrected, Q5 new

**Q1** — as v4, with a third case that is **not** a question any more: Hex signs, *Saber's own* change empties the
box, Saber signs herself → nothing new (her own signature settles that box). And B's cost, more exactly: the lines
alone can tell "you knew it empty" only when every line between is your own or seen; in the other cases the app
would have to save what the boxes show after each change.

**Q2. Saved plans of one day (numbers corrected).** Saber puts Ranger on Friday's MET. Hex presses "+ Alt Plan"
(a copy), swaps Ranger for Saber on the copy, and switches back.
- **A (recommended):** the heading shows **"4 new"** — the plan created, the switch back, Ranger taken off and Saber
  put on (on the parked plan) — until "Mark all as seen". Nothing hidden; over-counts after a switch. Small build.
- B: each plan counted by itself — **"2 new"** (the plan created, the switch). Cost as v4: a new saved field on every
  line, a design round of its own.
- Today's app shows "2 new".

**Q3** — as v4.

**Q4. A remark made while the meeting stood in another week (cost corrected).** As ruled (A): nothing this week; "1 new"
on next week's Tuesday. Two costs, not one: nothing in this week points to it; **and** tapping that line next week
goes nowhere, because the meeting no longer stands in that week. B (show it where the meeting stands now) is the
listing rule D4049 turned down. Recommended: A; if the dead tap matters, a small separate job can make it open the
meeting's own week.

**Q5 (new). A request someone files and takes off the programme before you look.**
*When:* Hex files Ranger's meeting for Friday and at once presses Reject on its row — occasional.
- **A (recommended):** Friday shows **"1 new"**: a request exists (rejected, under "To review" / Personal Inputs)
  that Saber has never seen. Cost: today's build shows nothing; the programme itself looks as she left it.
- B: nothing — the count treats a rejected request as "not on the day". Cost: the count must follow where each
  request is filed day by day again, the part that produced round 4's "count with nothing listed".

## 7. Risks (v5 additions)

- **Kept over-counts:** "another order" beside a man taken off (row 14); the day a filing was first made for, from
  the start, when it has since moved away (D4049 puts it there); a hidden warning under a row whose parent block or
  wave was removed, when the lines do not say which parent it had; the OIL switches and the Leave War's own lines,
  which carry no place (off and on again by someone else: 2).
- **Not opened this pass:** `sched-commit.ts`, `undo/timeline.ts`, `changesjump.ts`, `avail.ts`, `histbubble.ts`'s
  `keyOf` — five claims above rest on a reader's word.
- **New in v5, seen by no reader:** stretches between walls with undone walls; a reversal joining its signature's
  run; a press known "for this day only"; the owner chain with its "not gone if changed later" guard; places gained
  and lost in a crowd; the clock's absorbing rule.

## 8. Is this converging?

**The counts.** Round 1 (on v3): 48 findings. Round 2 (on v4): 48. Round 3 (on v4 + plan v2): 48 (Astra 25, Opus 10,
Fable 13). Three rounds, no fall.

**What kind.** Of round 3's 48, about 22 are faults in the rule and 26 in the plan and its tests.
- No reader, in any round, found a count that "Mark all as seen" cannot clear. That half of his ask is solid and has
  been since v2.
- The rule's faults this round fall almost wholly on the parts **added in v4 to answer round 2**: the wall (4
  findings), the runs in a sign-off box (3), the one-press reading (1), the unit and owner bookkeeping (5), the
  hand-over and crowd counting (4). The old seams gave three (a withdrawal's Undo, a moved meeting deleted, the 2,000 limit).
- Seven of them are **hidden changes** — the day differs from what she knew and the heading shows nothing. That is
  the fault he least wants, and each round's fixes have produced new ones.
- v5 answers them with six more mechanisms (§7's last bullet). Every one is of the kind that drew findings this round.

**My judgement.** One more round would again find many — I would expect 25 to 40, a handful of them hidden changes
in v5's new parts. The cause is not carelessness in any one draft: "put back by hand counts nothing, counted as
pending counts" asks the app to rebuild *what the day looked like to you* out of a list of lines that was never
written to carry it (boxes emptied without a line, men shuffling up, plans swapped whole, steps undone across days).
Each gap needs a rule, each rule has edges. The design is no longer simple, and D4029 asked for simple.

**A smaller count he could be offered.** Both keep everything he has ruled about *seeing*: only the changes window's
lines (D4048), on the day stored on the line (D4049), a signature until marked seen (D4049), nothing marked by opening,
"Mark all as seen" always clears (D4047), no live schedule, nothing saved. Both give up the same thing: **a change put
back by hand** no longer reads as nothing (D3461, D3462 and D4048's "by Undo or by hand" bend to "by Undo").

**S1 — "N new" is the number of new lines.** The heading shows what the window's "New to you" tab lists for the day:
its lines, a move paired as one — with one rule on top: a change and its own Undo (or an Undo and its Redo), both
unseen, count nothing; an Undo of something you had seen counts 1.
- Hex moves Bane MET → SODB: "1 new". Then Undo: nothing. Then instead drags him back: **"2 new"** (ruled: nothing).
- Hex edits a meeting's time, title and remark in one save: **"3 new"** (ruled D3956: 1).
- Hex signs four boxes and publishes: **"5 new"** (ruled D3957: 1).
- The heading's number always equals the tab's number. Build: about a day — the window already has the list and
  the undone-step filter exists; one read. Bends D3461/D3462/D4048 (by hand), D3956, D3957, D118 in part (A → B → C: 2).

**S2 — "N new" is the number of things with something new.** The heading counts the window's own groups ("Group by:
Item" — a programme row, a formation, an input, "The day") that hold at least one new line, after the same
Undo rule; a move counts under the place the man reached.
- Hex moves Bane MET → SODB: "1 new". Undo: nothing. Dragged back by hand: **"2 new"** (ruled: nothing).
- Hex edits a meeting three ways: "1 new" (as ruled). A man added to it as well: still "1 new" (ruled D736: 2).
- Hex signs four boxes and publishes: "1 new" — all "The day" (as ruled). A signature and a man put on: "2 new" (as ruled).
- A swap of two men between two seats of one formation: "1 new" (ruled D109: 2).
- Every count is a group the window shows with its NEW mark; marking clears it. Build: one to two days —
  `byItem` exists; one read. Bends D3461/D3462/D4048 (by hand), D109 and D736 inside one item.

**Recommendation.** Do not build v5 as it stands, and do not spend a fourth round on it before he has chosen.
Put one question to him, with pictures of the three everyday cases above:
- **S2 (recommended)** — small, explainable in one sentence ("how many things on this day have something you have not
  seen"), cannot hide a change, cannot strand a count; costs him "put back by hand reads nothing" and exact parity
  with "N pending".
- or **v5, with a hard stop** — one more blind read; if it again finds a hidden change, fall back to S2. Costs
  another round or two of Fable, Astra and Opus allowance and keeps the risk he met in rounds 1–4.
The rulings S2 bends are his own, three of them from this week, so it is his call and not the agent's.
