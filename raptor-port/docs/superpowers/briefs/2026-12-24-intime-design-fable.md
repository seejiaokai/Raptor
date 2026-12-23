> [INTIME-ONE-RULE]: a fresh Fable's design, NOT taken (the plan's section 15). Kept for its list of attacks and its measures. Its prototype: `D:/raptor-work/567/redesign/` on his PC.

# The redesign of how an In-time line's times are read ([INTIME-ONE-RULE])

**Status: FINISHED DESIGN, measured on a prototype. Nothing in the project is changed, nothing is built.**
By a second fresh Fable, 23 to 24 Dec 26, on the order `D:/raptor-work/567/order-fable.md`, finishing a first Fable's rough draft (kept as `design.md.bak0`).
The prototype and every script are in `D:/raptor-work/567/redesign/` (section 13). Every figure below was run there, against the branch `claude/intime-n1-n2` as it stood, and all of them on the prototype's last state.

**The verdict on the colleague's draft: its shape is KEPT, twelve things in it are CHANGED (section 2.1).** One pairing over the whole row, the cut coming out of the same pairing: that is right and it stays. But the draft changed a row he had been told, lost typed in-times in silence where a brief stood first, read a brief's own time as everybody's in-time where a word stood between, and still put a man in LATER than typed on 662 rows of a kind the reader's generator never made.

## 0. In short
| | today's code | the draft as found | now, no note | now, note B (section 5) |
|---|---|---|---|---|
| the 241 rows that differ | 0 | 4 (one told to him) | **2** | 2 |
| generator, one formation, 544: right | 543 (1 late) | 544 | **544** | 544 |
| generator, two formations, 3,264: right / noted / silently early / silently LATE | 2,118 / 16 / 902 / 228 | 3,236 / 0 / 28 / 0 | **3,236 / 0 / 28 / 0** | 3,236 / 28 / 0 / 0 |
| mixed generator (mine), 13,056: right / noted / early / LATE / lost | 3,121 / 240 / 6,217 / 3,460 / 18 | 12,074 / 0 / 320 / 662 / 0 | **12,762 / 136 / 158 / 0 / 0** | 12,762 / 294 / 0 / 0 / 0 |
| the reader's own lists, 624: right / noted / early / LATE / lost / other | 397 / 22 / 49 / 36 / 83 / 37 | 537 / 22 / 20 / 2 / 20 / 23 | **541 / 22 / 21 / 0 / 16 / 24** | 541 / 45 / 3 / 0 / 14 / 21 |
| my own lines, 147, wants written first: right / noted / early / LATE / lost / other | 132 / 2 / 4 / 4 / 4 / 1 | 135 / 2 / 4 / 2 / 3 / 1 | **138 / 2 / 3 / 2 / 1 / 1** | 138 / 4 / 3 / 0 / 1 / 1 |
| 18 brief lines with a word between the brief and its time (`brief-words.txt`): read as today's code reads them | 18 | 1 | **18** | 18 |
| the promises (section 9), 60,000 made-up lines | hold | hold | **hold** | hold |

- "Right" is the answer wanted and no stray note. "Noted" is a wrong answer WITH a red note. "Early" and "LATE" are silent: a formation in earlier, or later, than the time typed for it. "Lost": a formation left with no in-time, so the app's default applies (take-off less 3 hours as shipped). "Other": one given an in-time it should not have.
- The mixed generator is new: the reader's 17 ways of writing an in-time, with the two formations written in two DIFFERENT ways on one row (the reader's own always used the same way twice). It is where the draft's remaining late lines were.
- The out-of-order warning is not counted as a note anywhere here, as in the reader's own measure.
- Against today's code, 972 of 20,000 made-up lines (about 1 in 20) read otherwise: 155 are cut otherwise, 817 get another time or none (section 12).

## 1. The cause
- Today three pieces each decide part of the answer: `eventTimes` (which times a brief, a step or a take-off takes), `readPiece` (which of the rest is the in-time) and `cutAt` (whether the row is two formations' lines).
- Each asks only "which case do I match?", takes a winner and stops. None asks "is every time on this row now somebody's, and has every formation named here been given one?".
- `cutAt` is a second set of conditions about the same times. Where it disagrees with the reading, the row is cut in the wrong place (the reader's finding 1) or not at all (findings 5 and 6).
- So a row that falls between two cases is misread in silence, and each fix adds a case that moves the gap somewhere else. The builder said the same of its own code: it could not predict the effect of a new point.
- One more cause, found on the prototype: the code asks ONE question of the whole row, "does it open with a time?", and reads every formation on it by the answer. A row that writes VL name first and RU time first is then read wrongly for one of them. That was 3,460 silently late lines of 13,056 today and 662 in the draft.

## 2. The shape that removes it: every time gets an owner, by one table
One function still serves every reader (`readLine`). Inside it, in this order:
1. **List.** The row's times (and tries: something standing where a time would, that is no time), its formations' names, IN TIME, and the words BRIEF, STEP, T/O.
2. **Who may ask for each time.** One table (section 3.A): a brief, step or take-off; a formation; the whole wave's IN TIME; nobody.
3. **Give them out, all at once.** ONE pairing over the whole row, each time to one owner at most. The best pairing is chosen by one ordered list (3.B). Nothing is decided case by case.
4. **Statements and the cut fall out of the pairing** (3.C). A formation given a time of its own, or with IN TIME against it, is a statement. The row is cut where the second statement begins. There is no second set of conditions.
5. **Each statement keeps one time**, by his D4445 (3.D), from the times no brief took.
6. **What is left** is nobody's: a time *left over*. Whether it gets a note is one switch (section 5), which touches nothing else.

Every piece cut off is asked again by itself, exactly as it will be read when stored. So a cut row is never cut again, and a row reads the same stored as cut (section 9 measures it).

### 2.1 What I changed in the draft, and why
1. **A row he was told is kept.** The draft read `VL IN TIME 0900 1000 RU IN TIME` as RU at 10:00. He was told RU gets the red note there, in the table put to him before "both as recommended" (D4444). Two times side by side now never give the second to the next formation (rule C4). Cost in section 6.
2. **A line only about a brief stays nobody's in-time when a word stands before its time** (reach 7). The draft read `MASS BRIEF IN AUDITORIUM 1020` as the whole wave in at 10:20, and `T/O RWY 02 1240` as in at the take-off: later than the app's default, with no note, against D4458 and against today's code. No row and no list of the reader's holds such a line; I found it by reading what the prototype reads otherwise than today.
3. **Names side by side are two where each side has a time against it** (C2). The draft read `IN TIME 0900 VL, RU REPORT 1000` as VL at 10:00: the reader's finding 1 again, in another dress.
4. **A statement that opens with its own time is read as on a row of its own** (N1's exception). The draft read `VL IN TIME 0900, 1000 RU IN TIME 1120 BRIEF` as RU at 11:20, its brief's time.
5. **The time straight after BRIEF may be the next formation's**, where the brief has its own time before the word (N2's exception).
6. **A time against a name outranks one across other words** (B4).
7. **A typed in-time after a brief is no longer lost** (C7). The draft read `T/O 1240 REPORT 0900` and `BRIEF 1020 SHOW 0900` as nobody in, with no note, while `SHOW 0900 BRIEF 1020` was in at 09:00.
8. **IN TIME's own time is kept from a brief on both sides** (N1). `VL 1240 T/O 0900 IN TIME` had VL in at 12:40.
9. **A brief reaches across a comma only as a last resort** (B5). `BRIEF, 0900 IN TIME` had nobody in.
10. **The order of the day is read round midnight** (B1). `VL 2200 RU 2300 T/O 0030` had RU at VL's time.
11. **`0900 OR 0930` before IN TIME gives the first**, as `0900/0930` does (C1). The rest of the reader's finding 7.
12. **The count of rules is told straight.** The draft said 11. Its code held more: the order of the day, both "never"s and the doubt were unlisted. Below: one table of 14 reaches and 17 sentences.
Also mine: the note's two narrower forms (section 5), the mixed generator, the wider promises check, the count against today's code, and a switch a rule so each can be taken out and measured.

## 3. The rules: one table and 17 sentences
Words: *against*, *beside* and *straight* mean nothing between but marks (and the small words named). *A part* is the row between commas, semicolons, brackets, ` / `, `//` and full stops. *A statement* is a formation, or the whole wave, with its in-time: what becomes one line.
**Taken out** is what the measures gave with that one rule removed and everything else as it is: rows more that differ (of 241), the reader's lines (of 624, 541 right), the generators as in section 0. The full figures: `abl-final-1.txt`, `abl-final-2.txt`; each rule's switch is named in section 13.

### 3.A The table: who may ask for which time
| who | which time | may stand between | example |
|---|---|---|---|
| a brief, step or take-off | 1. straight after the word | marks, AT, IS, TIME | `BRIEF 1020`, `T/O AT 1240` |
| | 2. its place in a row of times, where the word is joined to others by a slash | | `IN/BRIEF/STEP 0900/1020/1155` |
| | 3. after the word, past a formation's name | and names | `BRIEF RU 1020` |
| | 4. straight before the word | marks only | `1020 BRIEF` |
| | 5. its label: the time opens the row or its part, with a colon after it or one word between | | `1020H: MASS BRIEF` |
| | 6. before the word, past its formation's name | names, marks | `1020 VL BRIEF` |
| | 7. the next one after the word across other words: where no time stands beside the word, or a formation wants the one straight before it. It is then *in doubt*: passed over, and counted as left over | words of the same part | `MASS BRIEF IN AUDITORIUM 1020`, `VL 0900 BRIEF RM 12 1020` |
| | 8. after the word across a comma: last of all | | `BRIEF, 1020` |
| a formation | 9. against it, after the name | marks, IN, AT, IS, IN TIME, a count of ships | `VL 0900`, `VL IN TIME 0900` |
| | 10. straight before it | marks, FOR, IN TIME, a wave's label, ships | `0900 VL`, `0900 IN TIME FOR VL` |
| | 11. after it across other words; never across a comma, another name, another time, or a brief with no time straight after it | | `VL TO REPORT AT 0900` |
| | 12. …and past a brief and the time straight after it, in a row that does not say IN TIME | | `VL T/O 1240 REPORT 0900` |
| IN TIME, against no formation | 13. after it | marks, AT, IS, FOR | `IN TIME 0900` |
| | 14. straight before it | marks | `0900 IN TIME` |

A brief never reaches back (4, 5, 6) across a comma, a semicolon or a `+`: `VL 0900 + MASS BRIEF` is VL's 09:00.
**Taken out, one reach at a time:**
- 2: 2 list lines.
- 3: 4 rows more differ (D4458's own `BRIEF RU 1020`).
- 5: 6 rows, 14 list lines, 7 of them late.
- 6: 1 list line.
- 7, the half "no time beside the word": 3 list lines come RIGHT (two `REPORT TO BRIEFING ROOM AT 0900H`, section 4.1), but every line only about a brief with a word before its time puts the wave in at the brief's or the take-off's time. No row and no list measures that; 18 such lines are in `brief-words.txt`, and 732 of 40,000 made-up lines move. Kept: D4458, today's answer, and the safer of the two.
- 7, the half "a formation wants the one before": 1 list line lost (`VL 0900 BRIEF ROOM 2 1020`).
- 8 as a last resort: no measured line; 26 of 40,000 made-up lines (`BRIEF, 0900 IN TIME`).
- 12: 2 list lines, both early.

### 3.B How the times are given out: one pairing, the best by this list, in order
- **B1. The order of the day (his D497).** No in-time later than a brief, step or take-off of its own statement, the clock read round midnight. *Taken out:* 1 row, 1 list line late; without the midnight, `VL 2200 RU 2300 T/O 0030`.
- **B2. Account for the row.** The most briefs, steps, take-offs and formations with a time of their own. *Taken out:* 1 row; 4 one-formation and 48 two-formation lines; 798 mixed lines, 288 of them late and 150 lost; 1 list line late.
- **B3. A brief before a formation, a formation before the whole wave, and a brief's reaches in the table's order**, where two pairings do as well. *Taken out, the brief first:* 5 rows; 16 two-formation and 12 mixed lines LATE. *The table's order:* the same, and 10 list lines.
- **B4. Direction.** A brief, a formation and IN TIME each take the time after them; in a row that opens with a time, the time before. A time against the name outranks one across other words. *Taken out:* 10 list lines, 2 late (the brief's direction); 3, 2 late (the formation's); 2 mixed lines late (against the name).
- **B5. IN TIME's own is counted after all of those, and a brief's reach across a comma last of all.** *Taken out:* see reach 8.

Two "never"s the pairing must keep:
- **N1. IN TIME's own time is never a brief's**: the time straight after IN TIME; and the one straight before IN TIME, where the brief has another straight before itself (`VL 1240 T/O 0900 IN TIME`). But where that formation's statement opens with its own time, the time after its IN TIME may be the brief's (`…, 1000 RU IN TIME 1120 BRIEF`), as it is on a row of its own. *Taken out:* 2 list lines, 1 late; the exception, 432 mixed lines LATE.
- **N2. The time straight after BRIEF is never the next formation's** (`REPORT 0900 BRIEF 1020 VL` is not VL at 10:20). But it is, where the pairing gives that brief its own time before the word, not earlier than this one (`…FOR 1020 BRIEF 1000 RU IN TIME`): in-time before brief, D497 again. *Taken out:* 1 list line late; the exception, 96 mixed lines LATE and 24 early.

### 3.C Statements, and where the row is cut
- **C1. A stretch is one time.** `0900-0930`, `0900 TO 0930`, `TILL 0930`: the far end goes with the first and is nobody's. Before IN TIME a pair (`0900/1000`, `0900 OR 0930`) gives its first, and a time in brackets gives way to the one before it. *Taken out, the stretch:* 1 row, 5 list lines, 3 late.
- **C2. Names side by side are one group** (`VL/RU`, `VL AND RU`). They are two where each side has a time against it: with a comma between them; or where the statement writes its time first and a time follows the last name too (`IN TIME 0900 VL RU 1000`: VL 09:00, RU 10:00). Names tied by a bare `/`, `&` or `+` stay one. *Taken out, the comma:* 240 mixed lines, 36 late; 1 list line late. *The other:* 210 mixed lines, 24 late.
- **C3. IN TIME belongs to the formation it stands against** (`VL IN TIME`, `IN TIME FOR VL`); against none and before the first name it is the whole wave's. (Not taken out: everything rests on it.)
- **C4. A formation starts a statement of its own only at a join**: the row's start, a comma, semicolon, slash, bracket, AND, `&`, straight after a time or a name, or with IN TIME against it. After other words it is only mentioned (`MEET RU 1130`) and shares the statement it stands in. Two times side by side never give the second to the next formation (`VL IN TIME 0900 1000 RU`). *Taken out, the join:* 3 rows put RU in LATER (`VL IN TIME 0900 MEET RU 1130`), 2 list lines and 1 of mine go late; but 28 two-formation, 124 mixed and 4 list lines come right. It is the safe side, and it is the one rule that costs right answers. *Taken out, side by side:* the 2 told rows; 170 mixed lines come right.
- **C5. After a brief's own time, a formation with no IN TIME and no brief of its own is only mentioned** (`VL IN TIME 0900 BRIEF 1020 RU 1120`: 1120 may be RU's brief). *Taken out:* 3 rows; 2 list lines come right.
- **C6. A named brief is a list.** Where a formation's name stands straight against the word, in a row that does not say IN TIME, the `name time` pairs that follow are that word's (`VL T/O 1240 RU 1340`). *Taken out:* 1 row.
- **C7. More times after a brief's own, in the same part of the row, are in doubt: nobody's in-time. But one earlier than the brief's by 8 hours at most is free** (`T/O 1240 REPORT 0900` is in at 09:00; `1020 BRIEF 1155 WALK` puts nobody in). In-time before brief (D497); the 8 hours are D4456's. *Taken out, the doubt:* 1 row, 9 list lines. *The exception:* 5 list lines and 2 of mine lost.
- **C8. The row is cut where a second statement begins.** A statement is the whole wave's IN TIME with its time, or a formation with a time of its own or IN TIME against it. A formation with its own time is cut off, too, from words before it that hold only a brief's time (`VL 1240 T/O RU 1000`). *Taken out, the whole wave's statement:* 5 rows, 17 list lines. *The brief-only words:* 1 row.

### 3.D The one time, and what is left
- **D1 (his D4445, D501). Each statement keeps one time**: the one that opens it, else the one beside IN TIME (after it, else before it), else the first, among the times no brief took and that are not in doubt. A try in that place leaves the statement unread. In a line that says IN TIME, "the first" never takes a time after BRIEF.
- **D2. Every other readable time is left over.**

Lines that say IN TIME and lines that do not use the same table. The differences are three and small: D1's middle step, reach 12, and C6.

### 3.E Can a person hold it?
- The shape, yes: a table, one pairing, statements, one time each. Four steps, each with one job.
- Every line by head, no. 17 sentences and 14 reaches are too many to run in the mind, and they act together. That is honest, and it is why the rows and the generators stay the specification.
- What changed is what a new fault means. Today a fault is a missing case. Here it is a wrong entry in the table or in the order, in one place, and the measures show at once what else moved.
- Joined, because they said the same: the draft's rules 2 to 4 are B2 to B4; its 5, with the "kept" it did not list, is the table and N1; its 9 and 11 are C8; its 1 is C1 with the pair.
- Not joined, though alike: N1 and N2. Each has its own exception, and each exception alone removes hundreds of late lines.
- Every rule is needed by some measure, but three by a made-up line only: reach 8 as a last resort, the midnight in B1 (one line of mine), and a full stop or slash ending N2's "straight after" (1 of 40,000 made-up lines; not listed above). The builder may drop the last without loss.

## 4. The safe side
Where the table cannot tell, it takes the reading that puts nobody in later than a time typed for them:
- A formation only mentioned shares the statement's time, which stands earlier in the row (C4, C5).
- Two times side by side, a pair, a list: the first counts and the other is left over (C1, C4).
- A brief never takes a time from a formation or IN TIME that wants it (N1; B3 gives the brief only what is beside it).
- A typed time earlier than a brief is never dropped as "the brief's" (C7).
- A time the brief only reaches across other words is passed over, never made an in-time, and is counted as left over (reach 7).
- What is still unsure ends as a time left over, which the switch of section 5 can tell.

### 4.1 Every line still silently LATE, with the note off
Measured: none in the generators (16,864 lines), none in the reader's 624, two of my 147. What is left is of three kinds.
1. **His D4445 picks by place, not by value.** Where the line holds a second time for the same formation and it is the earlier one, the app takes the other: `VL IN TIME 1000 CHANGED TO 0900` (10:00), `VL IN TIME 0900 RU IN TIME 1000 CHANGED TO 0930` (RU 10:00), `1000 VL IN TIME0900` (10:00, his own told reading under D4317), `1155 IN TIME 0900` (11:55, the time that opens the line), `WX 1000 VL 0900` (a count or a room read as a time and standing first). On 30,000 made-up lines, 3,570 hold such a time; nearly all are a time that opens the line with an earlier one after it. **Every one is told by the note's form "earlier" (section 5).** Without the note they stay silent: the ruling binds.
2. **A formation left with no in-time falls to the app's default**, take-off less 3 hours, which is later than a time typed for it more than 3 hours ahead. The measures count these as "lost" (16 of the reader's lines, 1 of mine), not as late:
   - **A line for everyone that mentions one formation is that formation's alone (his D500).** `IN TIME 0900 WX BY VL`, `IN TIME 0900 VL BRIEF 1020`, `ALL IN TIME 0900 LESS RU`: the others get nothing. 6 lines. He was told the like (`IN TIME 0900 RU BRING NVG` on one row: VL none). The note's form "on" tells the two that hold a second time; no form tells the other four. Not changed: it is his ruling. The table could carry the other reading (the time is the whole wave's, the formation only mentioned) if he ever asks.
   - **"The rest":** `VL IN TIME 0900 REST 1000`, `…, OTHERS 1000`. 2 lines. REST and OTHERS are no names. Only the note's form "on" tells it.
   - **Two callsigns in short:** `VL1/2 IN TIME 0900`. 5 lines; only VL1 is in. The reading of names, not this job.
   - **A reporting time after the words BRIEFING ROOM:** `REPORT TO BRIEFING ROOM AT 0900H`, `VL REPORT TO BRIEFING ROOM 0900H`. 2 lines, as today (the rest of the reader's finding 4). The time is the brief's by reach 7. Note B tells both. Reading "BRIEFING ROOM" as a place and no brief would set them right and three noted lines with them; not done, because `BRIEF ROOM 2 1020` would then put the wave in at the brief (section 12).
   - `VL TO BE IN 3HRS BEFORE T/O 0940`: the time is the take-off's by reach 1. 1 line.
   - **Nothing read at all:** `VL0900 RU1000`, a callsign typed against its time: no name, no time, no note. As today (D4317's reading: only IN TIME, whole, lets a time stand against it).
3. **Lines nobody has listed.** 817 of 20,000 made-up lines get another time than today, or none; I read a sample, not all (section 12).

## 5. A time left over (his to decide)
One switch, `OPTIONS.leftover` in the prototype, read in ONE place: the notes (`lineNotes`). The reading does not change with it. The promises check proves it on 60,000 lines: every reading and every other note is the same in all five forms.
The note waits for the box to be left and a take-off (D4462), and never stops publishing. A line that already has the red "not read" note should not get this one too (the prototype gives both; the builder gives one).

| form | what gets the note | two-formation 3,264: noted / silent early / LATE | mixed 13,056: noted / early / LATE | reader's 624: wrong and noted / early / LATE / lost+other | mine 147: noted / early / LATE | good lines noted for nothing |
|---|---|---|---|---|---|---|
| **off** | nothing | 0 / 28 / 0 | 136 / 158 / 0 | 22 / 21 / 0 / 40 | 2 / 3 / 2 | 0 |
| **on** | every line with a readable time nobody took | 28 / 0 / 0 | 294 / 0 / 0 | 51 / 1 / 0 / 31 | 6 / 1 / 0 | 49 of the reader's 541 good lines (9%), 8 of my 138, none of the 16,542 good generated lines; 18 of the 241 rows |
| **narrow** (the draft's) | only a row that names two formations | 28 / 0 / 0 | 294 / 0 / 0 | 43 / 3 / 0 / 37 | 2 / 3 / 2 | 1 of 541, 1 of 138, none generated; 7 rows |
| **earlier** | only where the time not used is EARLIER than the report the app is using for that formation (and within 8 hours of its take-off) | 0 / 28 / 0 | 136 / 158 / 0 | 24 / 21 / 0 / 38 | 4 / 3 / 0 | 9 of 541, 3 of 138, none generated; 6 rows |
| **B: both** (recommended) | "earlier", and every row that names two formations | 28 / 0 / 0 | 294 / 0 / 0 | 45 / 3 / 0 / 35 | 4 / 3 / 0 | 10 of 541 (1 in 54), 4 of 138, none generated; 13 rows |

- "Narrow" misses the dangerous side on a one-formation line (`VL IN TIME 1000 CHANGED TO 0900`).
- "Earlier" alone is the least that keeps the promise "never later than typed without a note", but leaves every early misreading silent.
- "On" tells nearly everything and puts a note on 1 good unusual line in 11, such as `VL IN TIME 0900 WALK 1155` and `VL IN TIME 0900 FOR SIM 1000`.
- **Recommended: B.** It tells all that "on" tells of the generated lines and all the late ones, for a fifth of the noise.
- Good lines B still notes: `VL IN TIME 0900 (WAS 0800)`, `VL SIM 0800 IN TIME 1000`, `IN TIME 0900 INSTEAD OF 0800`, `VL WX 0900 IN TIME 0930`, a pasted chat stamp (`[23/12/26, 09:15] OPS: VL IN TIME 0940`).
- The 13 of the 241 rows B marks: `VL 500 FT IN TIME 0900`, `1000 VL IN TIME0900`, the chat stamp, `VL IN TIME 0900 MEET RU 1130`, `VL IN TIME 0900 AAR WITH RU 1330`, `0900 VL IN TIME, T/O AFTER RU 1340`, `VL IN TIME 0900 BRIEF 1020 RU 1120`, `VL IN TIME 0900 STEP 1155 RU 1000`, `VL 0900 BRIEF 1020 RU 1000`, `VL IN TIME 0900 1000 RU`, and three that already have the red note.
- With B, a line only about a brief with a word before its time (reach 7) gets the note where that time is earlier than some formation's default report. `MASS BRIEF IN AUDITORIUM 1020`, VL off at 12:40 and RU at 13:40: RU's default is 10:40, after the brief, so the note shows. It is right to: RU must be in before the brief. `1020H: MASS BRIEF`, the time beside the word, never gets it.

### 5.1 The ONE question for him
> **When the app does not use a time you typed on an In-time line, should it tell you?**
>
> When it happens: you type a wave's In-time lines in a hurry, or change one. A line ends up with two times, and the app takes one and passes over the other without a word.
>
> **Example 1.** You type `VL IN TIME 1000 CHANGED TO 0900`. The app takes the first time, so VL is in at 10:00. You meant 09:00. Crew rest is measured to 10:00, an hour short, and nothing shows.
> **Example 2.** You type `VL IN TIME 0900 + WX/NOTAMS RU 1000`. The app cannot tell whether 1000 is RU's in-time or a remark, so it puts RU in at 09:00 with VL.
> **Example 3.** You type `VL IN TIME 0900 WALK 1155`. The app takes 09:00, which is right.
>
> - **A. No note, as today.** Nothing shows on any of the three. Example 1 stays hidden.
> - **B (recommended). A red note only where it could matter:** the time passed over is earlier than the one the app used (example 1), or the line names two formations (example 2). Example 3 gets none. In the tests about 1 good line in 50 of the unusual ones got the note for nothing, such as `VL IN TIME 0900 (WAS 0800)`. None of the ordinary ones did.
> - **C. A red note on every line with a time the app did not use.** All three get it. About 1 good line in 11 of the unusual ones gets it for nothing.
>
> The note would read something like "a time on In-time line 2 is not used. Check the line." It never stops publishing, and it waits until you leave the box, like the other two notes.

Before it is put to him: the note's words are a sketch, to be drafted by Opus and reviewed by a fresh Opus (D4345); it is something new on screen, so it is drawn for him first (D1625), each choice with its picture of the real app (D853, D3121).

## 6. The 241 rows
239 are kept. Two change. Both are from the list "silent still, to tell him" (the plan, section 12): limits the builder listed, not answers he chose.

| the row | today | new | the ruling that allows it |
|---|---|---|---|
| `0900 IN TIME VL RU 1000` | VL 10:00, RU 10:00 (one line) | **VL 09:00, RU 10:00** (two lines: `09:00 IN TIME VL` and `RU 10:00`) | D4445: the time that opens the line counts, so VL was never in at 10:00. D4444: two formations, each with its own in-time, become two lines. Today's answer has VL in LATER than the time that opens its line. |
| `0900H: WX/NOTAMS + MASS BRIEF` | nobody in, no note | **the whole wave in at 09:00** | D4464: WX and NOTAMS never make the app pass over a time. D4458: only a line ONLY about a brief puts nobody in, and "a time beside BRIEF is passed over"; this one is not beside it, a `+` stands between. It reads now as its neighbours already do: `VL 0900 + MASS BRIEF` and `0900H: WX/NOTAMS + MASS BRIEF, VL IN TIME` are both in at 09:00 today. Today's answer leaves the wave on the app's default, later than the 09:00 typed. |

- Both new answers are the safe side. Both must be TOLD to him as changed readings (D4303: what the test expected, what it expects now). The reader's report says he was told the second line as it reads today; if so it is told again.
- **A row I kept against the draft:** `VL IN TIME 0900 1000 RU IN TIME` stays `0900 -!` (RU the red note), and `VL IN TIME 0900 1000 RU` stays both 09:00. The first was told to him with D4444. The price: 170 of the 13,056 mixed lines are noted or early instead of right (`VL IN TIME 0900 1000 RU`). If he would rather have RU in at 10:00 there, rule C4's second sentence comes out and nothing else moves.

## 7. The prototype's remaining misses, by family
**Two formations, 28 of 3,264, all silently EARLY:** `VL 0900H + WX/NOTAMS RU 1000H + WX/NOTAMS` and its 27 kin. A word tail stands between VL's time and RU's name, so RU is "only mentioned" (C4) and is in at VL's 09:00. Left: the app cannot tell it from `VL 0900 MEET RU 1130`, where the other reading puts RU in later than typed. Notes B, narrow and on tell all 28.

**The mixed generator, 294 of 13,056, none late:** 170 are two times side by side (`…0900H 1000H RU…`, section 6): 136 get the red note, 34 are early. 124 are the word tail again. All told by note B.

**The reader's lists, 83 of 624:**
| family | lines | what the app does | why left |
|---|---|---|---|
| IN TIME, then BRIEF, then the time: `VL IN TIME (BRIEF) 0900`, `IN TIME BRIEFING ROOM 0900` | 13 | no in-time, the red note | D4458: a line that says IN TIME with no other time gets the note. Noted, not silent. |
| a time after the take-off: `DEBRIEF 1500`, `1240H T/O, 1400H LAND`, `SIM 1500` under VL's line | 5 | read as the evening before, the 8-hour note | D1995, D503, D4456. Noted. |
| RU with no time of its own: `RU +30`, `RU SAME` | 2 | RU the red note | told to him as a cost. Noted. |
| rows of one box in an odd order: `VL IN TIME`, `RU IN TIME`, `0900`, `1000` | 3 | a note on 2; on `0900`, `IN TIME`, `VL` RU is in at 09:00 too | the join of rows, not this job. |
| a pair of times for a pair of names: `VL/RU 0900/1000`, `0900/1000 VL/RU IN TIME` | 10 | both at the first | told to him (`VL/RU IN TIME 0900/1000`). Errs EARLY. Note B tells it. |
| words between a time and the next formation: `…0900 + WX/NOTAMS RU 1000`, `…WHILE RU 1000`, `VL REPORT 0900 BRIEF 1020 RU REPORT 1000`, `…BRIEF NLT 1020 RU 1000` | 7 | RU at VL's time | C4 and C5, the safe side. Errs EARLY. Note B tells it. |
| a take-off between a name and its IN TIME, twice: `VL T/O 1240 IN TIME 0900, RU T/O 1340 IN TIME 1000` | 2 | RU at 09:00 | a formation does not reach past a brief in a line that says IN TIME (reach 12). Errs EARLY. Note B tells it. A fix is possible (let IN TIME carry the reach); not made, for two lines. |
| a callsign typed with or without its space, or with a dash: `VL 1` for `VL1`, `VL-1` | 3 | the whole wave at the first time | D4460's own sign: a mistyped name is not bold. Errs EARLY. |
| a line for everyone that mentions one formation: `IN TIME 0900 WX BY VL`, `ALL 0900 EXCEPT RU 1000` | 6 | the others LOST | his D500, section 4.1. |
| "the rest": `VL IN TIME 0900 REST 1000`, `…, OTHERS 1000` | 2 | RU LOST | REST and OTHERS are no names. Note "on" alone tells it. |
| short forms of two callsigns: `VL1/2 IN TIME 0900` | 5 | only VL1 in | the reading of names, not this job. |
| a reporting time after BRIEFING ROOM: `REPORT TO BRIEFING ROOM AT 0900H` | 2 | nobody, no note, as today | reach 7, D4458. Note B tells it. |
| `VL TO BE IN 3HRS BEFORE T/O 0940` | 1 | nobody, no note | the time is the take-off's by reach 1. |
| not the words BRIEF, STEP, T/O: `BRF 1020`, `ETD 1240`, `TO 1240`, `WALK 1155` | 6 | an in-time | D1995; told to him (`BRF`). |
| a formation only mentioned, or left out: `…, MASS BRIEF 1020 WITH RU`, `RU CNX`, `RU NOT FLYING`, `EXCEPT RU` on the next row | 9 | RU in at the line's time | D500 and D4460 as told (`JOIN RU FOR LUNCH`). Errs EARLY. |
| a second time in a brief's line: `1020H: MASS BRIEF (WAS 1000)`, `…AT 0800 BLDG` | 5 | in at that time | C7 and D1995: a time earlier than the brief, in the line, counts. It cannot be told from `1020H: MASS BRIEF, ALL IN BY 0900`. Errs EARLY. |
| a row with a time under a formation's line: `SET UP BY 1000`, `MEET AT OPS 0915` | 2 | the whole wave's in-time | D4353, D1995. |

**All eight of the reader's findings:** 1, 2, 5, 6 and 7 read right now. 3 and 4 read right wherever a comma, a full stop, REPORT, SHOW or IN stands with the time (`1020H MASS BRIEF. ALL IN BY 0900H`, `T/O 1240 REPORT 0900`, `ALL IN 0900H AT BRIEFING ROOM`); what is left of them is the BRIEFING ROOM row and the second-time row of the table above. 8 is D500's, unchanged.

## 8. My own attack (`mine.txt`, wants written before the first run)
147 lines: a scheduler in a hurry, several rows in one box, three formations, callsigns with figures, take-offs after midnight. First run on the draft: 135 right. Now 138. The nine misses:
| line | wanted | the app | kind |
|---|---|---|---|
| `VL IN TIME 1000 CHANGED TO 0900` | 09:00 | 10:00 | LATE, section 4.1 kind 1; note B tells it |
| `VL IN TIME 0900 RU IN TIME 1000 CHANGED TO 0930` | RU 09:30 | RU 10:00 | LATE, the same |
| `VL0900 RU1000` | 09:00, 10:00 | nobody, no note | lost, section 4.1 kind 2 |
| `WX 0830 VL 0900 RU 1000`; `0830 WX, 0900 VL, 1000 RU` | VL 09:00 | VL 08:30 | early: D4445's "the first" inside VL's piece; note B tells it |
| `VL 0900 RU` over `1000` | RU 10:00 | RU 09:00 | early: a row with a time under one that has its own stands alone (D4353) |
| `VL IN TIME 0900 NOT RU` | RU none | RU 09:00 | D500 as told |
| `VL IN TIME RU IN TIME 0900` | both 09:00 | VL the red note | noted |
| `VL IN TIME 0900RU IN TIME 1000` | VL the note, RU 10:00 | one note, RU not read | noted |

What the attack found and I fixed: the midnight in B1; the lost in-times of C7. What it found and I left: the CHANGED TO lines (his D4445), the glued callsign.
The mixed generator is the second part of the attack: 13,056 rows, where 662 silently late lines were.
The third part is the count against today's code (`node run.mjs vs P off`), which found the brief lines of 2.1 point 2. Their 18 lines are in `brief-words.txt`. Those wants were NOT written first: the wanted answer is today's, which D4458 fixes. All 18 read as today now; in the draft 17 did not.

## 9. What stays as it is, and how `props` shows each
`node run.mjs props P off`: 20,000 made-up lines a run, three seeds, no failure, on the prototype's last state; the same check on today's code, no failure.
| what stays | how it is shown |
|---|---|
| the one door `readLine(text, callsigns)` and its callers | crew rest's reader (`resolveReporting`) gives each formation exactly what `readLine`'s pieces give (its own, else the whole wave's, the earliest, the evening before by D503); the sort has a key exactly where a piece has a time |
| `time` for the bold | it lies inside the stored line, holds figures, and is there exactly when the piece has a clock |
| `names` for the bold | each is a callsign of the wave, standing in the stored line; every target has its name |
| `waits` and `fails` on the notes | `fails` names formations of the wave; a note is told at once only where a piece is a try not read, and such a try never waits; none blocks |
| the fold never moves a time; twice is once | the readings of a line and of its fold are the same; the fold of a fold is itself |
| a cut row is never cut again | the pieces, typed again, give themselves |
| a row reads the same stored or cut | the readings of the pieces are the readings of the whole row |
| a visit writes nothing | a box left as it was stored, or as its fold, comes back as it was, though the rule would cut it |
| the join of rows loses no time | the times of the rows are all still there once joined (but a time under a bare BRIEF, which is meant); joined rows are never cut again |
| the switch touches nothing else | every reading and every other note is the same in all five forms |

Also unchanged: the scan (`lineClocks`, the names, the tries, the dates), the fold, the join of rows in one box (`reportingLinesTyped`), the notes' words (D4463), told at once or waiting (D4462), `resolveReporting`, the sort.

## 10. For the builder (a fresh Opus)
**LOUD, for the Opus building the bold in `src/ui/`: the two shapes `ReportingLine` and `ReportingIssue` do NOT change in this design.** `time`, `names`, `targets`, `clock`, `says`, `event`, `rallyAfter`, `malformed`, `fails`, `waits`, `lines`, `code` stay as they are and mean what they mean today.
**Only if he answers B or C in section 5:** `ReportingLine` gains one field, `over` (the places of the readable times nobody took, each with its minutes), and `ReportingIssue.code` gains one value, `'REPORT_LEFTOVER'` (a note that `waits`, never blocks, with `fails` as the others). Nothing that reads the two shapes today needs either. With answer A neither is added.

**The order of the work, tests first.**
1. **The fixtures, before any code.** (a) `intimerule.test.ts`: the 241 rows, the two of section 6 changed, each named old and new in the closing report (D4303). (b) The reader's six lists as a test file: the 541 right lines with their answers, the 83 others pinned as they read now, each with its family, so a change shows. (c) `mine.txt` and `brief-words.txt`, the same way. (d) The generators as properties with fixed counts: one formation 544 right; two formations 3,236 right and none late; mixed 12,762 right, none late, none lost. (e) The promises of section 9. (f) One row for each sentence and each reach of section 3, its example.
2. **Run them on today's code:** (b) to (d) fail in the numbers of section 0, the rest holds. That is the red.
3. **Put the pairing in:** `pair()` replaces `eventTimes` and `cutAt` whole. `readPiece` keeps its D4445 body; it takes `spent` from the pairing (the brief's own, the doubt, the far ends) and the "before IN TIME" step becomes C1's (the pair and the bracket).
4. **Green, in this order:** the rows, the generators, the lists, mine, the promises.
5. **The note, only on his answer.** One place, `lineNotes`; one note a line.
6. **The records:** `engine-rules.md` (the In-time line's grammar becomes section 3), `remarks-vocabulary.md`, the plan gets a section 13 that points here and wins over 1 to 12, the full rows of D4444, D4445 and D4458 get the changed readings of section 11.

**What of today's code goes:** `eventTimes` (63 lines), `cutAt` (51 lines), and the line of `readPiece` that takes the time before IN TIME. Nothing else. `scan`, `tryAt`, `tryBefore`, `pieces`, `readLine`, `reportingLinesTyped`, the fold and the notes stay.

**What is copied from the prototype:** `pairing.ts.txt` is the body to start from, and `before.ts.txt`, `cut.ts.txt`; `splice.mjs` shows exactly where each goes. It is working code, run on every figure here.

**What is only a sketch there, and must be made properly:**
- **The search.** `match()` tries every pairing and stops at 60,000. A line a person types has a handful of words and never comes near; a pasted paragraph could. It needs a real bound: past some number of times on one row, give the row to the old safe answer (one piece, the first time) and say so in a test with a 60-time line. Measure the cost of a long day's lines too: `readLine` runs on every draw.
- **The switches.** `ABL`, `on()` and the `dbg` line are the measuring harness. They go, and each rule's needed-for row becomes its test.
- **The shape of the code.** `pair()` is one 200-line function. Split it by section 3's own parts (the items; one small function a row of the table; the order; the statements), in the engine's style, each named for its sentence here. Same answers, proved by the fixtures.
- **The link kinds' names** (`Ea`, `Nb`…) are mine and the draft's; name them as the table does.
- **The note:** its words, its short name in `validate.ts`, its line on the Logic page, the 8 hours it shares with D4456.
- **The 8 hours of C7** use the same figure as D4456 (`EARLY_INTIME`); one constant.

**Risk:** high (crew rest, OIL, what is published). Readers as D4341 has it; a walk of the running app; the plan read as an important plan before the build.

## 11. Readings changed (the agent's, under his rulings; each to go into its full row and to be told to him)
1. **The plan's section 12, point 1** ("each of BRIEF, STEP and T/O takes its times… to the next such word"). It now reads: the word takes the time beside it; with none beside it, the next one after it in the same part of the row (reach 7); more times after its own, in the same part, are in doubt, but one earlier than its own by 8 hours at most is an in-time (C7). Why: D1995 and D4458 make every time an in-time but the one BESIDE the word; the wide reading dropped `T/O 1240 REPORT 0900` in silence (the reader's findings 3 and 4). A full stop, a slash or a bracket parts the row as a comma did (the draft's).
2. **D4458's reading** "nor the one straight before IN TIME where the brief has a time before it": it now holds in every row, not only one that opens with a time (`VL 1240 T/O 0900 IN TIME`).
3. **D4445's reading** "beside IN TIME: after it, else before it": before it, a pair gives its first and a bracket gives way (`VL/RU 0900/1000 IN TIME` is both 09:00, `VL 0900 (WAS 0800) IN TIME` is 09:00). The reader's finding 7.
4. **The plan's sections 3.1, 11 (points 8 to 10) and 12 (points 7, 8, 10, 21 to 26)**, the cut's and the brief's conditions: replaced by section 3 here. Their rows are kept, all but the two of section 6.
5. **"Silent still" in the plan:** `0900 IN TIME VL RU 1000` and `0900H: WX/NOTAMS + MASS BRIEF` read otherwise (section 6). `VL IN TIME 0900 1000 RU` and the rest of that list read as listed.
6. **New, with no reading before:** C2's second half (`IN TIME 0900 VL RU 1000`), N1's and N2's exceptions, "against the name" in B4, the last resort in B5.
His rulings: none changed, none set aside.

## 12. What I am unsure of, and what was not checked
- **No test file of the project was run.** The 241 rows went through the harness's own copy of the test's `at`. Every other test that touches these lines (the rest of `intimerule.test.ts`, `intimes.test.ts`, the box's, the bold's) was NOT run on the prototype. Some may pin an answer that moves.
- **Nothing was seen in the running app.** No browser, no walk.
- **How much moves in all.** Of 20,000 made-up lines, 972 read otherwise than today: 155 are cut otherwise, 817 get another time or none (`vs-P.txt`). I read a sample of about 30. They were of the kinds this file names: a time before a brief with a `+`, a comma or WX/NOTAMS between now counts (`0900 WX/NOTAMS BRIEF`: 09:00, today nobody); a time after a brief's own and earlier now counts (`1020H STEP 1000`: 10:00, today 10:20); cuts. Nobody has read all 972. The find of 2.1 point 2 came from this count, late; another family may sit in it.
- **BRIEFING ROOM.** `REPORT TO BRIEFING ROOM AT 0900H` stays nobody's, as today, told only by note B. I chose D4458's side over the reader's want. Whether "BRIEFING ROOM" should be read as a place is a reading for the host, or a question for him.
- **The search's bound** (section 10) is not designed, only named.
- **The told row** (section 6): I kept it. Whether he would rather have RU at 10:00 is his.
- **`0900H: WX/NOTAMS + MASS BRIEF`:** whether he was told it puts nobody in, and how. I read it as a listed limit, not his choice.
- **The 8 hours in C7** are borrowed from D4456. A room number such as `RM 501` after a brief's time would now read as 05:01, silently, where `RM 101` does not. Rare; note B tells it.
- **Tries** (times not read) go through the same pairing, but the new exceptions (N1, N2, C7) ask for readable times. Only the rows test tries.
- **Three formations and callsigns with figures:** 36 of my lines and the reader's fourth list, no generator.
- **Names in a group of three or more** are split before the last (C2). Two lines test it.
- **The note's noise** was counted on the reader's lists, which are harsh on purpose. On his real lines it is unknown. Nobody has his real lines.
- **Rightness on made-up lines** is not measured: the promises check only what must hold whatever the rule.
- **The draft's column in section 0:** rows, lists, mine and the two generators were measured as I found it; its mixed and brief-lines figures with its pairing put back under my harness (and my `OR` fix, which neither uses).

## 13. Files (all in `D:/raptor-work/567/redesign/`)
- `design.md`: this. `design.md.bak0`: the draft as found.
- `pairing.ts.txt`, `before.ts.txt`, `cut.ts.txt`, `over.ts.txt`, `note.ts.txt`: the prototype's parts; `splice.mjs` joins them onto today's `reporting.ts` into `proto.ts`. `*.bak0`, `*.bak1`, `*.bak2`: earlier states; `pairing.final.keep` is a copy of the last.
- `run.ts`: the harness. `bash b.sh` rebuilds. `node run.mjs <mode> <C|P> <off|on|narrow|early|both>`, C today's code, P the prototype. Modes: `rows`, `gen` (`--mixed`, `--show=late`, `--shapes`), `lists`, `mine`, `props`, `cmp` (a rule out, on made-up lines), `vs` (against today), `unsafe`, `try`, `diff`.
- **A rule out:** `ABLATE=-name node run.mjs …`. B1 `late`, `midnight`. B2 `count`. B3 `evfirst`, `kinds`. B4 `tforder`, `side`, `against`. B5 and reach 8 `lastresort`, `Ec`. N1 `kept`, `said`, `opens`. N2 `theirs`, `after`, `broke`. C1 `far`. C2 `split`, `split2`. C4 `join`, `twin`. C5 `drop`. C6 `list`. C7 `doubt`, `before`. C8 `wavecut`, `eventonly`. Reaches: 2 `run`, 3 `En`, 5 `El`, 6 `Em`, 7 `words`, `Ep`, 12 `Nx`.
- `m.sh`, `abl.sh`, `sum.mjs`: the five measures, one rule out at a time. `abl-final-1.txt`, `abl-final-2.txt`: every rule out, on the last state. `form-*.txt`: the five forms of the note. `props-P.txt`, `vs-P.txt`.
- `mine.txt`: my lines, wants first. `mine-P-first.txt`: their first run. `brief-words.txt`: the 18 brief lines. `lists-P-final.txt`, `mine-P-final.txt`, `rows-P-both.txt`: what is left.
- `dbg.ts`: one line looked into (`ABLATE=dbg node dbg.mjs "line"`).
