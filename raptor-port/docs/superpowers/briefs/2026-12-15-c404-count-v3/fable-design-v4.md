# A simpler "N new" count — design v4 (his D4047, D4048, D4049), after the blind red team of v3 (a fresh Fable 5.2 helper, chat 404, 15 Dec 26)

v3 revised after three blind reads (`D:/raptor-work/404/redteam/astra.md` 21 findings, `fable.md` 16, `opus.md` 11).
Every change from v3 is marked **(v4)**. Read-only: nothing run, nothing edited in the repo. This document stands on
its own for the rule (§1); v2's finding table and v3's history are not repeated.

**What changed from v3, plainly (v4).** The tail rule and "Mark all as seen always clears" held under all three reads
(none found a count that cannot be cleared). What did not hold was *where* a change counts and *what is one cell*:
- **Where a change counts (rule 8)** — on the days of every unseen line behind it, not only the last one; a move of
  dates counts on the day it left and the day it reached, never on a day in between.
- **Your own edit never makes someone else's unseen filing "seen" (rule 6a)** — D4049 settles it; v3 had it wrong.
- **A sign-off box is read signature by signature (rule 4a)**, so one signature can never erase another.
- **People in a crowd and in an input** are compared as a whole (three swaps, a hand-over then back), not line by line.
- **A plan switch or a day template is a wall (rule 11)**: nothing before it cancels against anything after it.
- **A withdrawal empties the four boxes** as a publish does; **each publish is its own issue**, even of the same name.
- **A Blue/Red answer** is told apart by the mission wording it answers; **a note's words** belong to the note.

## 0. Disposition of every finding (48)

"Verified" = I opened the code named and it is as the reader says. "Reasoned" = the reader's sequence follows from
the rule; no code claim to check, or checked only in part (said where).

| # | Finding (readers) | | What changed |
|---|---|---|---|
| 1 | Rule 8 places a no-day cell only on its last line's days: Mon→Tue→Wed reads 0,1,1; a second remark steals the first's day (Astra 1, Fable 1, Opus 1) | **Accepted.** Verified: `changelines.ts base()` (date/end after, wdate/wend before); built A22 expects 1,0,1 | Rule 8 rewritten. A22 stays green. |
| 2 | A new filing, then moved or remarked unseen, counts only on the filing day (Astra 2, Opus 1b) | **Accepted.** Reasoned | Rule 8: a folded detail's days join its arrival's days. The filing day also counts until marked (towards showing). |
| 3 | Three swaps in one crowd read 0 (Astra 3) | **Accepted.** Reasoned (I did not open `drag.ts`; the fix does not depend on the order the two lines are written in) | Rule 2: a crowd man's value is the set of places he holds, with the places he is first taken off from counted as held before. |
| 4 | Sole ↔ shared people changes put back read 3; a hand-over is a separate cell (Astra 4, Opus 5) | **Accepted.** Verified: every people line carries both whole lists; built A8 expects 0 | Rule 2: always one cell a man. "One man handed to another in an input of one" is decided when counting (rule 7), from the first and last lists. |
| 5 | Saved plans share row ids; a row removed on one plan hides changes on another; changes on a parked plan count; A11 reads 3 (Astra 5, Fable 2, Opus 3) | **Accepted in part; the rest for his word (Q2).** Verified: `switchDraft` writes one plain line; `draftDup` keeps ids; A11's sequence writes a crowd replacement and one switch line | Rule 11 (the wall) removes every *hidden* form. What remains is over-counting after a plan switch (A11: 1 → 3). Per-plan counting is the alternative — Q2. |
| 6 | A second signature and its Undo erase the first unseen signature (Astra 6) | **Accepted.** Reasoned from `writeSign` (stores the box as shown — verified) | Rule 4a: a box is read in runs; each run is judged by itself. |
| 7 | The Original withdrawn and issued again reads 0 (Astra 7) | **Accepted.** Reasoned (the label is reused — I did not open `weekrows-store.test.ts`) | Rule 2: each publish is its own issue (label + its line). |
| 8 | A withdrawal empties the four boxes too (Astra 8, Fable 5c, Opus 6) | **Accepted.** Verified: `publish.ts` `unpublishDay` → `retireIssued(…{clearSigns:true})`, `signClearPlans` | Rule 4 covers withdrawal lines. |
| 9 | "One press, one acknowledgement" is a reading, and Thursday's Undo line stays NEW in the window (Astra 9) | **Accepted as a correction of wording.** Verified: `markSeen` marks only the lines handed to it | Named a reading (recorded with D4048); the visible result stated in §4; tests hold both the heading and the window. |
| 10 | `membership` is typed on the deleted `NewPlace`; six helpers are private to `changesmodel.ts`; `unitsOf` cannot move "as it is" (Astra 10, Fable 9, 10, Opus 8a, 8b) | **Accepted.** Verified (`changesmodel.ts` 872; the helpers are not exported) | Plan v2 §2: exact moves and exports; `membership` deleted; `unitsOf` specified afresh. |
| 11 | `sign:*` also matches the single-box row (Astra 11, Opus 8e) | **Accepted.** Verified against the plan's table | Table order fixed: `sign:*` first; single box only for the four roles. |
| 12 | A note's words have no owner; a removed note's line loses its key (Astra 12, Fable 12, Opus 4) | **Accepted.** Verified: `elogRemap` blanks a removed note's key; `rowIdsOfKey('dn:…')` is empty; built A3 | A note cell is known by `pl` `note:<rid>` whatever its key; its owner is that id. A3 stays green. |
| 13 | The wave-removal "repair" would break add-then-remove; duty blocks the same (Astra 13, Fable 11a, 11b) | **Accepted; the repair is withdrawn.** Verified: `board.ts` adds and removes a wave and a duty block naming only the parent; "Line added" and "Duty row added" name parent and child | No writer changes. A row cell's owners are the earlier parts of its own path (as today's `owners`). |
| 14 | A man moved between an input and an ordinary row cannot pair; two inputs on different days wrongly pair on the clock (Astra 14, Fable 16a, Opus 8c) | **Accepted.** Verified in today's `unitsOf` (pairs on `date|man`) | Rule 7 counts day by day; the clock is the union of the days' units. |
| 15 | A hand-over loses its "OG" tag (Astra 15) | **Accepted.** | Falls out of finding 4: the incoming man is a member cell. |
| 16 | Wrong proof references; T19's Friday number against pending (Astra 16, Opus 8f, Fable 15d) | **Accepted.** Verified: all of Astra's round-4 proofs are in `zz-proof-astra-1`; the other mappings taken from two readers agreeing (I did not open each proof file) | Plan v2 §4: references corrected. T19 reads 2, 1, 2 — rule 8b. |
| 17 | The list of built tests that change is incomplete (Astra 17, Opus 7, Fable 11) | **Accepted.** Verified by reading every named block | Plan v2 §4: each test, old → new, derived by hand. |
| 18 | T2 counts entries wrongly; `clears` demands a successful mark where nothing is fresh (Astra 18) | **Accepted.** Verified: `linesOf` pairs a move; `markSeen` returns false with nothing to mark | Plan v2 §4. |
| 19 | `signInAs` empties the Undo list, so "mark between a change and its Undo" cannot be acted (Astra 19) | **Accepted.** Verified: `msq-world.ts` `signInAs` → `resetSession` | Tests keep the actor signed in and model the viewer's seen set, as built A1 does. |
| 20 | The history-only guard passes while the memo still reads the boxes (Astra 20) | **Accepted.** Verified: `freshMemo` → `memoKey` → `shownBoxes` → `signShown` | Plan v2: the new count gets its own memo key; a test spies `signShown`. |
| 21 | The cross-week tests do not prove the right line was marked; the bubble test needs a real cell (Astra 21) | **Accepted.** Verified: `histbubble.ts` exports `storyOf(el)` | Plan v2 §4: exact-line assertions; a positive control. |
| 22 | The Blue/Red cell ignores the wording the answer belongs to (Opus 2) | **Accepted.** Verified: the line stores `sub: role.formationRid` only (`changelines.ts` 789); that an old answer applies again when the wording returns is the reader's reasoning | The writer adds the answer's own id as its place; rule 2 keys on it. |
| 23 | Rule 6a hides a whole new filing after your own remark; un-folds a new row into six (Fable 3, Opus 9) | **Accepted — settled by D4049, not a question.** | Rule 6a rewritten: a sighting only makes a later removal count. |
| 24 | E4 is sharper: Saber's own name put back by Hex reads "2 new" (Fable 4) | **For his word (Q1)**, with that case | §5. |
| 25 | Which change gives the publish unit; "Sign-offs cleared" counts up to 4 (Fable 5a, 5b) | **Accepted.** | The unit is the tail's last change's, and only where that change is the emptying. One "Sign-offs cleared" press is one thing too (the agent's reading — today's build counts each box). |
| 26 | E5: nothing in this week points to the remark (Fable 6) | **For his word (Q4)** — as ruled, with its cost said | §5. |
| 27 | A crowd man's "OG" tag is lost after a shuffle (Fable 7) | **Accepted.** Reasoned | The tag is placed where the man stands now in that crowd (a read of the schedule for *placing a tag*, never for a number). |
| 28 | T27 forbids the word "boxes"; T28 passes on wrong code; T3, T15 unclear; missing tests (Fable 9b, 15) | **Accepted.** | Plan v2 §4. |
| 29 | `readHidePlace` answers only `hide-row:` (Fable 13, Opus 8d) | **Accepted.** Verified: `warnhide.ts` | The cell is `hide:<key>` either way. |
| 30 | Design and plan disagree on a hidden warning whose *row* has gone (Fable 14) | **Accepted.** | §2: a hide owned by one row goes with that row; a hide whose *man* has gone, or that belongs to several rows, counts — Q3. |
| 31 | Steps 4–6 leave unexplained reds; `signNow` import; doubled people lines (Fable 16b–d) | **Accepted.** `signShown` is **not** yet imported in `interactions.ts` (the reader said it was — checked) | Plan v2 §5 names the reds between steps; the writer uses `signShown` from `engine/publish`. |
| 32 | Built tests wrongly listed green: the two `inp:…:p:<man>` tests, "a wave deleted takes its lines", C2's Redo case, A22, A11, A3 (Opus 7, Fable 11) | **Accepted.** Verified | Old `:p:<man>` places are member cells; the rest as findings 1, 5, 12, 13. C2 Redo: 1 → 0. |
| 33 | `editlog-unit.test.ts` imports; `(r as any).boxes`; `editlog.ts` loses two imports (Opus 8g) | **Accepted.** | Plan v2 §1. |
| 34 | The random run cannot catch an under-count (Opus 10) | **Accepted, narrowed.** | An oracle on rows, people, times and boxes as drawn; not on inputs (E5 makes a truthful 0 there). |
| 35 | The hidden-warning case, D7 (Opus 11) | **For his word (Q3).** | §5. |
| 36 | v3's list of changes that write no line omits a plan switch, a day template, a version loaded onto the working copy, "sort all" (Fable 2d) | **Accepted.** | §2. A plan switch and a day template are walls; the load is checked by the builder. |
| — | "No count that cannot be cleared was found" (all three) | Noted | The properties stand, and are re-proved for the new rule 8 in §1. |

**Totals:** 48 findings in 36 rows — accepted 44 (two of them in part), rejected 0, for his word 4 (rows 5 in part, 24, 26, 35). One reader's fix was not taken as written (13: no writer repair; 5: the wall in place of recording rows).

## 1. The rule

**In one sentence he could say back** (unchanged from v3): *"N new" counts what other people changed on that day that
I have not marked as seen and that is still different from what I last knew — anything put back, by Undo or by hand,
counts nothing — counted the way "N pending" counts, and it goes when I press "Mark all as seen" in a changes window
that lists it. A signature counts until I mark it seen, even if a later change emptied its box.*

**The exact rule.** A line is *known* when it is yours, nobody's, or marked seen (`isNewToMe`, unchanged); else *unseen*.

1. **A line's days** are the dates stored on it (`rowTouches`) — one function for the window, the History bubble and
   the count. **One Undo or Redo press**: lines next to each other in the history, both `undo` or both `redo`, by the
   same person, naming the same steps. A press is known as soon as one of its lines is known (the agent's reading,
   recorded with D4048 — §4).
2. **Each line is a change to one or more cells.** First that fits:
   - "Sign-offs cleared": the day's four boxes; a sign-off line: its one box;
   - a publish: the day's issued versions — **(v4)** each publish is its own issue (its name and its own line), so the
     Original withdrawn and issued again is a different thing standing; a withdrawal takes off the newest issue of its name;
   - **(v4)** a plan switch or a day template applied: a cell of its own, and a wall for that day (rule 11);
   - a note's words: the note's permanent id, **(v4)** whether or not the line still has a key; its public switch a cell apart;
   - a keyed line with a field (`role`, `fly`, `wave`): day + key + field;
   - a man in a crowd: day + crowd + man. **(v4)** Its value is the set of places he holds there; a place he is taken
     off before any line put him on it is one he held from the start;
   - any other keyed line: day + key;
   - a row added or removed (each row a line names); a cancel; a hidden warning (by the warning's own key, however the
     line names it); the input is there or not; one detail of an input;
   - an input's people: **(v4)** always one cell a man (in, or out), read from the two whole lists on the line;
   - a Blue/Red answer: **(v4)** the answer's own id (day, formation and the wording it answers); an older line without it: day + formation;
   - anything else: a cell of its own.
   Before and after are `pv` where the line has it, else `from` / `to`; typed words with spacing folded.
3. **An Undo or Redo press** adds, on every cell of the lines of its steps, the reverse change (Redo: the change
   again), at the press's place, known or unseen as the press is. No such line in the kept history: nothing — unless
   the history is at its 2,000 limit, then a cell of its own.
4. **A publish line — (v4) and a withdrawal line —** also empties that day's four boxes; that emptying is not reversed
   by its Undo. The emptying counts as one thing with the line that caused it. **(v4)** One "Sign-offs cleared" press is
   one thing too.
   **4a (v4) — a box is read in runs.** A sign-off line says what the box showed before it. Where that is not what the
   lines so far left in the box, something emptied or refilled it without a line (a change to the day, its Undo, a plan
   switch): a new run starts there. The tail rule (5) is applied to each run by itself, and the box is new if any run
   is. So an unseen signature keeps counting whatever is signed and taken back after it (D4049).
5. **The tail rule, per cell.** The tail is the changes after the last one known to you. Empty → nothing. The tail's
   first "before" equals its last "after" → nothing (put back). Otherwise the cell is **new**. Only lines are read:
   never the live schedule, never anything saved beside the lines.
6. **A removed thing takes its details with it:** when a row's or an input's own cell ends "not there", the cells of
   its boxes, seats, fields, hidden warnings owned by that one row, **(v4)** rows under it and a note's words count
   nothing. When it is new as "arrived", its details fold into it.
   **6a (v4, rewritten — D4049, D3954).** A change you made or marked seen to a detail of a row or an input means you
   knew it was there at that moment. That does **one** thing: if it is later removed, the removal counts ("1 new")
   even though you never marked its arrival. It never makes an unseen arrival known, and never un-folds it: Hex files
   a meeting, Saber adds a remark to it without marking anything — the filing is still "1 new".
7. **One count** (as pending's units), worked out **(v4) day by day**: each new cell is one, except — a man off one
   place and on another that day is one move, whether the places are rows or inputs (a swap stays two; a replacement
   in a seat is one); a crowd with the same men in another order is one; all new details of one input are one; a man
   into or out of an input is one each — but one man handed to another in an input that held one before and holds one
   after is one; the rows of one line are one; what one publish, withdrawal or "Sign-offs cleared" emptied is one with it.
8. **Where it counts (v4, rewritten).**
   - A cell with a day counts on that day.
   - A cell with no day (an input's) counts on every day of the loaded week that a line of its **unseen tail** is stored on.
   - The dates of an input are the exception: they count only on the days the input stood on **before the first
     unseen move** or stands on **after the last** — never on a day it only passed through.
   - A detail folded into an arrival (rule 6) lends its days to that arrival.
   - **8b.** On a day an input has newly come to, or has left, everything new about it is one (so a meeting stretched
     onto Friday with a man added reads Thursday 2, Friday 1, the clock 2 — as "N pending" counts it).
   - The clock = the loaded week's units, each once. The window's gold day dot = that day's "N new" above 0.
9. **The "OG" tag:** a puck whose seat, crowd place or input row is new because someone else put him there.
   **(v4)** In a crowd the tag sits where he stands now.
10. **A line the rule cannot classify is a cell of its own and counts 1 while unseen.** Towards showing, never hiding.
11. **(v4) A wall.** A plan switch and a day template replace the whole day without a line for each cell. For that
    day: no change before the wall cancels against a change after it (the cell counts); a row removed before the wall
    is not taken as gone after it; every box starts a new run. Towards showing: after a plan switch, unseen work on
    either plan counts until marked seen.

**Why "Mark all as seen" still always clears (v4, re-proved for rule 8).** Every day a cell counts on has an unseen
line of that cell's tail stored on it — by construction for the first three bullets of rule 8 (for dates: the first
unseen move is stored on the days it left, the last on the days it reached). That day's window lists that line as new;
marking the day's new lines makes every tail line stored on that day known, so what is left of the tail touches the
day no more. A cell may then count on another day it did not count on before (the middle day of a three-day move,
once the first move is seen) — that is truthful (D3466), and that day's window lists its line.

**Tests for any sequence:** as v3's (a)–(e), plus **(v4)** (f) the oracle: when the rows, people, times or boxes of a
day as drawn differ from what the viewer last marked or made, that day's count is above 0.

**What must be saved.** No new field; `boxes` is dropped. Writers that write a value they do not write today:
the "filed" line (the place it shows in); "Sign-offs cleared" (its place, and the four boxes before); **(v4)** a
Blue/Red answer's line (its id as its place); **(v4)** a plan switch and a day template (a mark that they are walls).
**(v4)** No change to the row writers. The Leave War's own lines stay as they are (§7).

## 2. Why it is still simpler, and the round-3/4 cases

Still taken out: reading the live schedule for a number; the saved `boxes`; per-day presence of an input replayed;
the second listing rule; "what you last knew" carried across lines. **(v4)** What v4 adds is all read from the lines:
runs in a box, sets in a crowd, the days of a tail, the wall.

Rows of v3's table that change **(v4)**:

| Case | v4 |
|---|---|
| 4.8 the clock and a meeting that grew | Thu 2, Fri 1, clock 2 (rule 8b) — v3 said Fri 2. |
| A hidden warning whose **row** has gone | Goes with the row when one row owned it (built C4: 1, the removal). |
| A hidden warning whose **man** has gone, or that several rows shared | Counts 1 until marked seen or flagged again — Q3. |
| A22 Monday → Tuesday → Wednesday | 1, 0, 1 — as built. |
| A new filing you then remarked on | Still "1 new" (rule 6a) — v3 and the build say 0. |
| A11 a change on a copy of the plan, then back | 3 — the switch, and the change on the parked plan (rule 11) — Q2. The build says 1. |

**Changes that write no line (v4, the fuller list)** — invisible to the count: a ▲/▼ reorder; "sort all" (one line,
no cells); boxes emptied or refilled by a change to the day, its Undo, a plan switch or a withdrawal's Undo (rule 4a
keeps the count honest across them); men shuffling up in a crowd; what a plan switch or a day template changed cell
by cell (rule 11); a version loaded onto the working copy (not checked — the builder reports what it writes).

## 3. v2's disposition table

Unchanged. v4's own table is §0.

## 4. His rulings, clause by clause

As v3, with these rows **(v4)**:

| Ruling, clause | v4 | |
|---|---|---|
| D4049 — only the detail you set stops being new; "your save counts as seeing everything" rejected | Rule 6a as rewritten: your edit never makes their unseen filing or move known | SAME (v3 was wrong) |
| D3954 — your own change put back by someone else: 1 | The same; a row or input you worked on and they removed: 1 | SAME |
| D3955 — the place their change left still counts | The same, through any number of moves (rule 8) | SAME |
| D3957 — a day someone else published: 1 | The same; the same version issued again after a withdrawal: 1 | SAME |
| D338 (5) with D4048's recorded reading — one Undo press over two days is one acknowledgement | Marking Tuesday's list clears Thursday's heading too. **Seen by a person:** Thursday's window still shows that Undo line under "New to you" (it was not in the list she marked) while Thursday's heading shows no count. The agent's reading, as recorded; not asked again | SAME as recorded |
| D170 — counted as a published day's pending is | Checked for three cases only (a move; a replacement; an input arriving on a day with its people = 1). Not checked unit by unit | SAME as far as checked |

E1, E2, E3 stand as in v3. **E4** is Q1. **E5** is Q4.

## 5. For his word (v4) — four, one decision each

People: Saber (an admin) is reading; Hex is another admin; Ranger a member.

**Q1. A sign-off box signed again after a change to the day emptied it.**
*When:* a signed day is edited and signed again before you look — any week a day is touched after signing.
- Case 1: Hex signs CUR CK on Friday and Saber marks it seen. Hex puts Ranger on a ground row — the box empties — and signs again.
- Case 2: Saber signs CUR CK herself. Hex puts Ranger on a ground row — the box empties — and Hex puts Saber's name back in it.
- **A (recommended):** Friday's heading shows **"2 new"** in both — the man, and the signature put in after the change.
  In case 2 the box reads exactly what Saber signed, but it was signed for a day that has since changed, by someone else.
  Cost: one more "new" than today's build shows; cleared by "Mark all as seen".
- B: **"1 new"** in both (the man only). Cost: the app must again save what the four boxes show after every change —
  the saved copy that went wrong twice in round 4 and that D4048 rules out; without it the app cannot tell "back as
  you knew it" from "you knew it empty".

**Q2. Saved plans of one day.**
*When:* a scheduler keeps a "Plan B" for a day and switches between the two — occasional.
- Example: Saber puts Ranger on Friday's MET. Hex copies the day as a plan, swaps Ranger for Saber on the copy, and
  switches back to the first plan. The schedule shows Ranger, as Saber left it.
- **A (recommended):** the heading shows **"3 new"** — the switch, and the two men changed on the parked plan —
  until she presses "Mark all as seen". Nothing is ever hidden: after any plan switch, unseen work on either plan
  counts. Cost: over-counts after a switch. Build: small (two lines of the history get a mark).
- B: count each plan by itself — **"1 new"** (the switch). Cost: every line of the history must record which plan it
  was made on (a new saved field, written on every change), the count must follow plans through switches and copies,
  and it needs its own design, red team and reads — about a round of its own, and the kind of saved state round 4 tripped on.

**Q3. A warning hidden, then the man it was about taken off.**
*When:* Hex puts a man on, hides the warning that raises, then takes the man off again before you look — rare.
- **A (recommended):** Monday shows **"1 new"** (the hidden warning's line) until marked seen. The schedule looks as
  Saber left it; the count says a warning was hidden that she has not seen. Cost: a "new" with nothing to see on the day.
- B: nothing. Cost: the count must read the live warnings to know the warning no longer stands — reading the live
  schedule, which D4048 rules out and which round 4's faults came from.

**Q4. A remark made while the meeting stood in another week** (follows from D4049 — asked only because of what it costs).
*When:* Hex moves Thursday's meeting to next Tuesday, adds a remark there, and moves it back — rare.
- **A (recommended, as ruled):** this week shows nothing for the remark; next week's Tuesday shows "1 new" when that
  week is opened. Cost: nothing in this week tells Saber the meeting on Thursday carries a remark she has not seen.
- B: show it this week, on the day the meeting stands on now. Cost: the second listing rule D4049 turned down
  (its option B) and round 4 could not make hold.

## 6. The cases a picture must show

As v3 (P1–P14), with **(v4)**: P13 shows both cases of Q1; added **P15** — Q2's example ("3 new", the window listing
the switch and the two men); **P16** — a new filing Saber remarked on, still "1 new"; **P17** — Monday → Tuesday →
Wednesday (Mon 1, Tue nothing, Wed 1).

## 7. Risks, and what I did not check

- **Nothing was run.** Every number is reasoned; §4 of the plan derives each built test by hand.
- **Not opened:** `ui/drag.ts` (the order a swap's two lines are written in — the crowd rule does not depend on it);
  `state/weekrows-store.test.ts`; each proof file other than Astra's; what loading a version onto the working copy
  writes; whether an Undo of a withdrawal gives the signatures back (rule 4a absorbs either answer); pending's unit
  list beyond the three cases in §4.
- **Rule 8's leftover:** after marking the day an unseen filing moved *to*, the day it was first filed *on* shows
  "1 new" (its filing line is still unseen) though nothing stands there. Truthful to the lines, odd to the eye; it clears there.
- **Rule 11 over-counts by design** after a plan switch or a day template (Q2).
- **The Leave War's own move and delete lines** keep no place: each counts 1 until marked seen; a move there and back
  by someone else reads "2 new" (D3462 says nothing). Not built here; filed for a later job.
- **A sign-off line kept before `pv` existed** starts a run with an unknown "before": it counts while unseen (rule 10).
- **Parts no blind reader has seen:** rule 4a (runs), the crowd set, rule 8 as rewritten with 8b, rule 6a as rewritten,
  rule 11, the unit ids of the plan's §2.4.
