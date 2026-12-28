# Who may change a shared input, and who is told — the build plan ([SHARED-INPUT-WHO], 28 Dec 26, chat 624)

High risk: who may do what, the save check, the bell. Branch `claude/lookback-accounts`, pull request 1090. Rulings: D4663 to
D4667 (open the full rows), beside D4239, D4492, D4490, D4495, D762, D763, D770, D655, D658, D1388, D2856, D2947.

Files it changes: raptor-port/src/engine/inputown.ts, raptor-port/src/engine/inputs.ts, raptor-port/src/engine/schema.ts, raptor-port/src/state/perms.ts, raptor-port/src/state/notices.ts, raptor-port/src/ui/inputedit.tsx, raptor-port/scripts/find-your-way/routes.mjs

## 1. What he will have
The people: Ranger, Hex, Tally, Outlaw are members, Saber and Hunter admins of 142.
1. **Ranger files a meeting for Hex alone; Hex adds Tally.** Ranger and Hex both change and delete it; the list says "By Ranger";
   Tally only takes himself out (D4665). It holds whoever adds the others, and once ALL AVAIL is added. Once Hex is out of it
   his right is gone, also if someone puts him back.
2. **The line for whoever may not:** "Only Hex, Ranger (who filed it) or an admin can change this for everyone." (D4666).
3. **Hex may give and change its one OIL answer** (D4667). An answer still owed is asked on Ranger's bell (today Hex's, once he adds Tally).
4. **ALL AVAIL (or ALL) taken off by Ranger or Hex:** every admin of the squadron reads "ALL AVAIL taken off · Ranger" (D4663).
5. **Hex takes off Outlaw, whom Saber added:** Saber reads "Outlaw taken off · Hex", as if Ranger had done it (D4663).
6. **Words:** "Deleted, with only Outlaw in it · Ranger" (D4664).

## 2. The one new fact, and where it is kept
Nothing saved today says whom an input was first filed for alone: the people list cannot tell him from the last one left of
several, or from a man put in his place. So the FILING writes it, on that person's own entry in the input's list:
`{ p, by, at, first: true }`.
- **Whom it marks:** the one named person of an input filed for one person alone (no ALL AVAIL, no ALL), **also where he filed it
  himself**. Two approvals on the Leave War can make a leave he filed himself one that Saber filed, and he must not lose
  the right he had; where he is its filer too, the mark says nothing more and he is named once.
- **Written by one body only** (`engine/inputown.ts markFirst`), which SETS or CLEARS it from the finished list: exactly one entry, a
  named person, or no mark on anybody. Asked by `commitNewInput` on the finished record
  just before its write, beside the entry's `by` and `at` (after the write the command is over and the mark would not be saved), and again by
  `commitInput`, inside its command, once it has added the others
  (it makes its record for the first name and then adds the rest, so the first name would keep a mark that is not his).
- **The old shape** (one `person`, no list) is what the Leave War's two doors still make (`leavewar/sync.ts doorFile`, `doorApprove`) before
  `toPeople` gives the record its list, and what the demo's inputs carry. It holds one person by its nature: `firstOf` reads him, and
  `toPeople` marks his entry; not where the record carries the old group fields or a `leftAt` (somebody was in it before).
  The window's hand-over of a one-person input writes `person` in place on such a record: it calls `toPeople` first and swaps the
  entry, so the newcomer is never read as the first.
- **Why on the entry:** every door that takes a person out drops his entry, and every door that puts one in or in his place mints a
  new one (`engine/inputown.ts entry`), so the right ends by itself at every door, with nothing to clear and nothing to forget.
  An Undo of his leaving gives the entry back whole, and the right with it. The save check already refuses a member's change of
  any entry that was there. A piece cut from the input copies the entry, as it copies `by` and `at`.
- `engine/inputs.ts firstOf(row)`: the id of the person carrying it while he is in the input, else null. `shapeProblem` refuses two marks on one input. One reader, asked by all.
- An input saved with a list before this build carries no mark and reads as one of several does (D56: demo data).

## 3. Who may (state/perms.ts)
- `filedForOther(pid, before, after)`, the one test every door, the save check and Undo ask, passes for: its filer (as today);
  **the person `firstOf(before)` names**; and **the one named person of a one-person input who adds people to it** (today's `takesOn`,
  its test that `by` passes to him taken away). The kinds and the members' switch bind all three, as today.
- `firstOf` is read from the input **as it stood before**, never from what an ordinary save says. For a filing there is no before: only
  its filer.
- **Undo and Redo of his own step:** the arrow asks the rule of the step as it was made; the save check meets its images the
  other way round, where Hex may be out of it, or the input gone. So for a change the timeline vouches for (`replayed`: his own
  step, image for image) the save check passes where the rule holds in EITHER direction, under today's switch and kinds. An
  ordinary save, or one that only calls itself an Undo, is asked one way, as above.
- Not a way to hand the input on: where the input held him alone and the save leaves him out, the first person has no more right
  than today ("Only a scheduler can move an input to another person"), at the door and in the save check. Where it holds others he may
  leave and add in one save, as its filer may.
- **Adding people never changes who filed it:** the line in `commitInput` that wrote `by` goes, and the save check refuses any change
  of `by` by a member, and any old group field (`grp`, `grpBy`) put on an input that had none: nothing writes them any more, and
  they would name a second filer. `filerAfter` (a scheduler takes the filer out) is unchanged.
- The one person who is NOT the first (put in Hex's place, or the last left of several) adds Tally: his save goes through; from the
  next save on he only takes himself out.
- **The save check on the mark** (`inputBreach`): a member's new input may carry `first` only on its single named person (himself, where
  he files for himself); on an input that stood, an entry new to it never carries it; an old-shaped one gets its list with the mark only where `firstOf` read it before. A piece the app cut keeps its source's entry exactly, as today.
- `filerSwitchedOff` counts the first person too, so with the switch off he reads why.
- `INPUT_FILER_NOTE` and `docs/data-model.md` §11 say the new rule in the same words (a test holds the pair).
- OIL: `inputBreach`'s last part already accepts an answer from whoever passed the first test, held to what the days give. Nothing new.
  Whose bell asks (`leavewar/sync.ts filedByHim`) stays the filer's.

## 4. Who is told (state/notices.ts `sqInpLinesOwed`, asked by the writer and the save check)
- "The member who may" is its filer or `firstOf(before)`.
- **ALL AVAIL or ALL gone from it by such a change:** one line to each of `audience(u)`: whoever pressed, those who were in it and its
  filer left out, since today's line tells them. One who had added people taken off by the same save reads one line,
  "Outlaw, ALL AVAIL taken off". One put into it by that save reads it on his "You were added" line (`joined`), as today.
- **A named person gone:** as today, and also not to an admin who is its filer: today's line tells him, naming everyone. Whether a filer
  is told is asked of the one body (`filerTold`, as `deleteFiler` does), so a filer who is no longer told loses no line.
- **An admin whose own line would not say it** (put in, or taken off, by that very save): that one line says it after its first words, naming
  whom he added and ALL AVAIL together: "You were added, Outlaw, ALL AVAIL taken off", "You were taken off, Outlaw taken off" (`joined`,
  which today knows only "You were added"). So the input's filer is left out only where that save did not put him in or take him off.
- **ALL AVAIL is never counted as a person**, on any line that names who joined or left (`names`, the one body): up to two are named; more are
  counted with the placeholder beside the count, as a delete's line has it: "2 people and ALL AVAIL taken off", not "3 people".
- **These new lines are drawn for him, and his yes had, before they are built** (D1625): "2 people and ALL AVAIL taken off" and "You were taken
  off, Outlaw taken off". The rest of §4 and §5 he has seen and agreed.
- A line of an admin already in the input that says more than two changes still ends "and 1 more change", behind which ALL AVAIL's going can stand:
  left as it is, for D2600 (ruled, not built) ends those words altogether.
- The words: `off` names a placeholder by its own name; `last` becomes "Deleted, with only … in it".

## 5. What is said (ui/inputedit.tsx)
- `sharedRefusal`: where `firstOf` names someone who can sign in, may change it now, and is not its filer:
  "Only Hex, Ranger (who filed it) or an admin can …"; Ranger left out where he can no longer sign in or is himself an admin
  ("Only Hex or an admin can …"), as `oneManRefusal` does. Every other case keeps today's words. One body for the foot, the note,
  the Delete key and the calendar drag.
- Corrected in the same change: `docs/ui-contracts.md`, `docs/engine-rules.md` ("The filer", the one OIL answer), `docs/notifications-register.md`,
  `docs/data-schema.md` and `src/engine/schema.ts` (an entry's stored shape), `docs/data-model.md` (its column, `filedBy`, §11), the traps of the
  guide's routes `change-shared`, `leave-shared` and `delete-shared`.

## 6. Tests, each red first
1. Hex, first and alone, adds Tally: `by` stays Ranger; Ranger and Hex each change, delete; Tally may not. Red today: `by` is Hex.
2. Added by Saber, by Ranger, and ALL AVAIL added: Hex keeps it. Filed for Hex and ALL AVAIL together, or for Hex and Tally, in either order,
   by Ranger and by Saber: he has none. Filed for Hex from the Leave War, and a bid approved there, then made a Meeting: he has it. Hunter's
   own leave, its next day approved by Saber, then a Meeting with Tally added: Hunter has it, asked in his member view. A member files for
   himself: saved, the mark there after a reload.
3. Out and back (by the window, the schedule's row, an Unavailable row's swap): none. Undo of his leaving: he has it.
4. Outlaw put in Hex's place adds Tally: saved, `by` Ranger; Outlaw's next change is refused. The last left of several the same.
5. Hand-made saves refused: `first` put on an entry that stood, on a new entry, on a filing of two; `by` changed on adding; Hex handing a
   one-person input to Outlaw; Hex changing it with the switch off, on a leave, after leaving; the place a scheduler set.
6. Undo and Redo, each: Hex takes himself and Outlaw out in one save; Hex deletes it; Hex adds Tally; Outlaw, put in Hex's place, adds
   Tally. All go through. Refused: the same with the members' switch turned off since; a hand-made save that calls itself an Undo; a
   hand-made `grpBy`.
7. OIL: Hex changes the answer after adding Tally; Tally may not; an amount the days do not give is refused.
8. Bell: ALL AVAIL off by Ranger, by Hex, by Saber (nobody told anew); with Outlaw in the same save; an admin in the input, an admin its
   filer, one put in and one taken off by that save, its filer or not; the person he added gone by
   the same save; three gone with ALL AVAIL among them; ALL AVAIL changed for ALL; an admin of 149 with and without Plan of 142; Undo and Redo; the forged and the missing line refused.
9. Words: each sentence of §4 and §5, the test names carrying D4664 and D4666.
Tests that turn: those of D4493's bell that say ALL AVAIL is told to nobody (now D4663), `takesOn`'s ("he becomes its filer", now D4665), the
old "Deleted with only" words (D4664), "3 people taken off" where one is ALL AVAIL, and `filer-writers.test.ts`'s list. Tests that compare a whole
entry gain the mark, nothing else: `leavewar/groupinput.test.ts`, `leavewar/whoplaced.test.ts`, `engine/schema.test.ts`. No other assertion is weakened.

## 7. The check
FULL: the roll-call over every place that shows who may change an input or its OIL, the gates, two Astra and one Opus reads, the
security read inside Opus's, two walkers, scenarios from Astra and a fresh Opus, the walk's story §1 pressed at both sizes.

## 8. Not in it
What the readers raised and this plan leaves, with why (both reports: `D:/raptor-work/624/reports/who-plan-astra.md`, `who-plan-opus.md`):
a hand-made filing without the mark (it takes a right only from the man it is filed for, and no door writes one); a hand-made piece borrowing an
entry from another input changed with it (it hands him nothing he could not file himself); a hand-made save that leaves out today's ordinary
line to an input's filer (no ordinary line is demanded of any save today; the save check's rules move to the server at the database step).
OIL Earn's note under the mouse, "whoever filed this … answered No", is already loose where an admin answered: filed in [SHARED-INPUT-SMALL].
Everyone inside editing (he asked; not taken, D4665). Two squadrons' men on one input (cannot be made today). The long Enter ([HELD-KEY-MOVES]).
