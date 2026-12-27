Red-team report on `D:/raptor-work/401/design/fable-design.md`. I only read; nothing in the repo was edited or run. This message is the whole report; no file was written.

## Findings, most serious first

### 1. A standing change is hidden because several fields share one key. Rule 3 judges two different things to be one cell. (Proved from the code.)

**The code:**
- One aircraft's `fr:` key carries three separate things.
  - Its remarks text goes through `engine/slots.ts`, via `noteChange(path,was,v)`, then `logEdit`.
  - MAIN/SPARE is written in `ui/interactions.ts` (`data-sarole`) as `markEdit(\`fr:…\`, was, a.role, 'role')`.
  - The Flies tick is written in `ui/interactions.ts` (`data-safly`) as `markEdit(\`fr:…\`, …, 'fly')`.
- Only `pl` tells these three apart. In `engine/editlog.ts` `logEdit`, the line `else if (typeof field === 'string') row.pl = field` sets it.
- The same happens on two other keys:
  - The `wl:` wave label: the picker changes kind, standalone and noconf, but the line's from/to are title words. The real value is only in `pv` (B1 of D3466's fixes; `ui/board.ts` ~1388).
  - A day note's words and its public / scheduler-only switch share the note's key. `isPubSwitch`, A5, keeps them apart.
- The design says `pl` and `pv` are "not written, not read", and rule 3 groups by the key alone.

**Sequence:**
1. On Tuesday's standby wave, jet #1 is MAIN with no remarks.
2. Hex types "WX hold" in its remarks: `fr:K`, — → WX hold.
3. Hex taps MAIN → SPARE: `fr:K`, MAIN → SPARE.
4. Hex clears the remarks: `fr:K`, WX hold → —.

**What the design reads:** all three lines fall in one cell. The tail's first "before" (—) equals its last "after" (—), so all three are dead. Tuesday shows no count, only the History button. But the jet is now SPARE, which changes how the rules engine checks it, and Saber never saw that.

The wave version of the same hole: Hex uses the picker to go from "1ST WAVE" to SC (kind and flags change), then types the label back to "1ST WAVE". The words match, so both lines die, but the wave is still an SC standalone wave. I reasoned this one; it depends on the title matching the label.

**What it should read:** "1 new". The rule's own sentence ("still stands") and D3466 both say so.

**Smallest fix:**
- Make the cell (date, key, `pl`) wherever a line carries `pl`.
- Compare `pv` instead of from/to wherever it exists.
- This means §2's "nothing new is saved / `pl` not read" must go. `pl` and `pv` are already written, so nothing new is stored.

### 2. A replacement inside a crowd: one line names two men, and rule 3's cell (the crowd plus the man) is not defined for it. (Reasoned; the gap is in the spec.)

**The code:** dropping Viper onto Bane's place in a crowd (a `.xN` key) writes one line, Bane → Viper. That is `engine/slots.ts` `setSlotVal`, then `noteChange(key, was, id)`.

**Sequence:**
1. On Tuesday Bane is in MASS BRIEF's crowd.
2. Hex drops Viper onto Bane's place: line L1, Bane → Viper.
3. Hex adds Bane back with "+ add": line L2, — → Bane.

**What the design reads:** if L1 is filed under Bane's cell, Bane's cell runs present → absent → present and is dead. Viper's arrival is then lost, and the day reads 0 although Viper was added. If L1 is filed under both men's cells, the design has no rule for a line that is live in one cell and dead in another.

**Smallest fix:** split a crowd line that names two men into "Bane off" and "Viper on". Each lands in its own cell, and the line is live if any of its cells is live.

### 3. The design marks D3957 SAME, but it reads differently. Publishing needs four sign-offs, and each sign-off counts. (Proved.)

**The code:**
- `engine/publish.ts` refuses to publish without all four boxes signed (`daySigned` / `signMissing`).
- Each signature writes its own line (`ui/oilsign.ts`).
- Rule 4 makes every unseen sign-off line live.

**Sequence:** Hex signs CUR CK, SKED CK, PLANNED BY and APPROVED BY on Monday, then publishes. Saber was off.

**What the design reads:** "5 new", or 3–4 if Saber signed some boxes herself. Every amendment's publish needs fresh signatures too, so it also reads about 5.

**What it should read:** D3957's own card ("Hex publishes Monday … nothing else changes") reads "1 new". Today's code counts a box as it stands now, and a publish empties the boxes, so it also reads 1.

The same flaw breaks the rule's own sentence ("still stands") in three more cases, where a signature line keeps counting after its box was emptied with no line written:
- a content change empties the boxes;
- a publish uses up the signatures;
- an Undo of a publish clears the boxes (the `netRows` comment).

**Smallest fix, using lines only:**
- Treat each box as a rule-3 cell (`sign:<role>`, compared by the `pv` already stored).
- Let a publish line of that day reset all four cells to empty.

Then four signatures plus a publish read 1: the publish line itself.

### 4. Undo of an action that wrote no line (a ▲/▼ row reorder) counts "1 new" for a change taken back. (Proved.)

**The code:** `state/changelines.ts` `logReversed` adds the day for any change to the `days` record. So an Undo of a reorder writes an "Undo — …" line with `steps: [S]`, even though S wrote no line of its own (the design's own §2 says a reorder writes none).

**What the design reads:** rule 2 says "an Undo whose action is no longer in the kept history is an ordinary line". From the lines alone, "S's lines were dropped by the 2,000 cap" cannot be told apart from "S never wrote a line". If S is treated as an ordinary line:
- Hex nudges a row ▲ on Tuesday and presses Undo: Tuesday reads "1 new". D3461 and D3462 say nothing should show.
- The reorder alone, which still stands, reads 0. The result is inverted.

**Smallest fix:** an Undo or Redo of an action with no line in the kept history counts nothing (the action itself counted nothing). The only exception is when the history is full at 2,000 lines, where it is treated as an ordinary line.

### 5. A ruling misread: D118 and D170 against P11, and two-action moves. (Proved from the rows and the code.)

**What the design does:** it labels P11 (Hex drags Bane A → B → C) as "no ruling of his".

**What the rulings say:**
- D118 asks that a day not yet published count like the published day's pending.
- The scheduler page's count line says "counted as a published day's pending is: a move one, never by the cells touched".
- D109 (pending's unit) pairs any man who comes off one place and goes on another place the same day into one move.
- Today's code counts A → B → C as 1, and cites D109 for it (`ui/changesmodel.ts`, the comment above the `Place` type).

The same applies when Hex takes a man off with ✕ and then puts him on elsewhere from the crew list: pending says 1, the design says 2.

**Fix:** list these under D170/D118 as DIFFERENT (the reverse of E1: two actions that make one move), and put them to him. Q3 only asks about one action that changes several things.

### 6. A ruling misread: D3955 marked SAME, which makes "13 of 15" wrong. (Proved from the design's own tables.)

**The rule:** D3955 says "a place someone else changed that you then change yourself … is not new". The row does not limit this to seats.

**What the design reads:** "still 1 new until opened" for an input, and, by rule 3's scope, for any change that is not a puck or a typed box. Example: Hex cancels Viper, then Saber edits the cancel reason or restores the line. The design's own §2 table records this as "reads differently", yet §3 marks it SAME (note).

**Fix:** mark D3955 DIFFERENT in part. With D118/D170 (finding 5) and D3957 (finding 3), at least five rulings read differently in part, not two.

### 7. A ruling misread: D118 "moved back nothing" fails for a puck on an input's row. (Reasoned from the code.)

**The code:** on an input's row, a puck goes through the input's door.
- `ui/drag.ts` `rowLeaveTo` and `rowPut` / `rowMove` handle the drag.
- They write "one person into / out of an input" lines (`sub` and `one`, logged from `state/changelines.ts`).
- Those lines carry no key, so they fall under rule 4, and their unit is the input.

**Sequence:** Hex drags Ranger from a shared meeting's ground row to SODB, then drags him back.

**What the design reads:** the SODB cell cancels, but the two input lines are live, so the day reads "1 new". D118 and D3462 say nothing should show, and to the user this is a puck. A related case: `rowMove` (a man moved from one shared input's row to another, in one command) gives 2 units under rule 5, where D118 says a move is 1.

**Fix:** let rule 3 also take the one-person input lines, using the input and the man as the cell. When one action touches two inputs, count it as one unit.

### 8. A wrong claim about the code: a template writes one line, not forty. (Proved.)

**The code:** the template pick in `ui/board.ts` (the handler around `pickDayTpl`) writes the single line `Day template "…" applied`. No line is written for each box.

**What is wrong:**
- E2, P7 and Q3-A say "the window lists every line", but it lists one.
- P7's "as ruled today: many" is a reading of D170 that today's app does not show: it already reads 1 for a template, per the comment A11. So the picture cannot show the "as ruled today" column.

**Fix:** correct E2, P7 and Q3's wording. Say that after a template the window shows one line and cannot say which boxes changed.

### 9. Questions wrongly framed. (Reasoned.)

- **Q1 needs Q2 and Q3.** Q1-A ("take the simpler count") assumes Q2-A and Q3-A, and Q2-B undoes the core of Q1. That is two decisions in one. Fix: ask Q1 as "the count works from listed lines" and let Q2 and Q3 stand alone.
- **Q5 holds two decisions.** The window's NEW tags (D3964 keeps them solid) and the pucks' OG tags (D172) are separate things. Split it.
- **Q6 is already decided by D4028.** Its rule says "Opening the changes window marks as seen … the changes it lists", and the clock opens that window. Option B goes against the ruling's words. At most, ask him to confirm the agent's reading that this holds "however opened".
- **Some readings that differ are never asked.** No question puts these to him: E4 (D3466's third clause, "you put it back yourself"), D3955 for inputs, D3957 (finding 3), or P11 and the two-action move (finding 5). D4029 needs him to see every case that reads differently.

### 10. Smaller points. (Reasoned; I am less sure of these.)

- **One Undo press can write several lines,** one for each run of days and one for each squadron it is filed in (`logReversed` `say`). Rule 2's "the newest Undo or Redo line" should read "the newest Undo or Redo press".
- **The app's follow-on changes inside a step carry their own step id** (`elogStepNow` returns the child's own number; `stepSeqs` folds it into the Undo). If such a change writes a line, rule 5's "its action = its step" splits one press into two units.
- **Rules 2 and 5 can count one input twice.** Example: Saber saw Hex change Ranger's meeting time. Hex presses Undo (the Undo chain's unit), then adds a remark (the input's unit). That reads 2 for one input, against D3956.

## Stranded counts (item 2 of the brief)

I found none. The construction holds as long as one function answers which day a line is on, for both the window's list and the count. That includes placing Undo and Redo lines on the days of the action they took back. It also needs `markSeen` to keep marking the rows behind every listed line, which it does today (`ChangesWindow.tsx` lists `linesFor(pick)`; `state/changes.ts` marks by line id).

## Verdict

The core idea holds: count from the unseen lines the window lists, with nothing replayed. But it holds only if:
- a cell is the key plus its field (`pl` and `pv` kept and read);
- crowd replacements are split into a man off and a man on;
- sign-offs are put back to empty by a publish line;
- an Undo of an action with no line counts nothing.

The claim that it is simpler because nothing is stored does not survive finding 1.