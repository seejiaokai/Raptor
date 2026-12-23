> [INTIME-ONE-RULE]: the design CHOSEN on 24 Dec 26 (the plan's section 15 says how and with what changes). Its prototype and lists stay on his PC, `D:/raptor-work/567/design2/`.

# How an In-time line's times are read: the second design (24 Dec 26, Opus 5.6 at high, made blind)

Prototype: `proto.ts`, built by `bash go.sh` from `today.ts` (an untouched copy of today's code), `reader.part.ts` (the new reader) and
`swaps.mjs` + `left.mjs` (the few lines outside it). `bash b.sh` bundles it. It exports today's names, and five more for the harness.
VL takes off 12:40 and RU 13:40 in every example. "Silently late" = put in later than typed with no red note, or left with no in-time.

## 1. The cause
Today's reader hunts for one time at a time. It takes the brief's times out, then takes the opener's, or the one beside IN TIME, or the
first, and never asks what became of the others. The words between two times are looked at from both sides, by different steps with
different conditions, so one word can serve two times and a time can be served by none. Then the line is cut in two by a further test
that asks something else again. Every fault was mended by one more condition on one of those steps. The next line that fell between two
conditions lost a time, or gave it to the other formation, and nothing in the code could notice, because no step holds the whole line.

## 2. The shape
**Every time has its own words.** The line is shared out among its times: each word goes to the time just before it or just after it, and
to one only. A time is then read by its own words alone. Nothing is hunted for and nothing is left unaccounted for: each time ends as an
in-time, a brief's (or step's, or take-off's), one that no longer holds, or a left-over (section 5).

### The rules, one sentence each
1. **Words.** The line is read as a row of marks: times, formations' names, IN TIME or REPORT, BRIEF or STEP or T/O, other words, and stops.
2. **Share.** Each word belongs to the time just before or just after it, and of all the ways to divide them the one with the fewest points
   in one table of faults wins.
3. **Mean.** A time whose words hold BRIEF, STEP or T/O is nobody's, one marked as past (WAS, NOT, UNTIL, MOVED FROM) no longer holds, and
   every other is an in-time.
4. **Whose.** An in-time is for the formation among its words, or, with none, for the one the line spoke of last, or for the whole wave.
5. **Spoken of.** A name that is only spoken of (MEET RU, WITH RU, "VL TO DO WX") does not take the time away from the others, EXCEPT RU
   takes RU out, and OTHERS or REST is every formation the line has not named.
6. **One each.** As many times as names, or as words, beside them are given out in order: `VL/RU 0900/1000`, `IN TIME/BRIEF 0900/1020`.
7. **The order of a day.** A time that says nothing of itself, and comes after a brief's, a step's or a take-off's and is later, is nobody's.
8. **Gather.** Each formation the line gives a time to is one reading (D4444), and where it has several times the one that opens the line
   counts, else the one that says IN TIME, else the first (D4445).
9. **Cut.** A row becomes several lines only if each part, read by itself, still says the same.

### The table of faults (rule 2), all of it
3 = something is left over, 2 = it makes no sense, 1 = it only reads unevenly.

| points | fault |
|---|---|
| 3 | `loose`: a name is left with no time |
| 3 | `unused`: an IN TIME, a REPORT, a BRIEF, a STEP or a T/O is left with no time |
| 3 | `bare`: a time is left with no words, or a brief is given to a time that is over |
| 3 | `colon`: a time is parted from what its colon or its FOR points to (`0900H: VL`, `0900 FOR VL`) |
| 3 | `beside`: a brief is parted from the time right after it (`BRIEF 1020`), unless each time has its own after it (`1020 BRIEF 1155 STEP`) |
| 2 | `order`: an in-time comes after the brief, step or take-off beside it |
| 2 | `nobody`: an in-time goes to nobody, since whoever it is for has one already, or the line names every formation |
| 2 | `remark`: a time has only words that say neither what it is nor whose (`SIM 1000`) |
| 1 | `apart`: a stop stands between a time and its words |
| 1 | `around`: a brief's time stands between its word and a name (`VL 1020 BRIEF`) |
| 1 | `turned`: a name stands on the other side of its time than the line's others |

The points are not finely tuned. Each was moved by a third to a half, one at a time, while the table had finer steps: at most 3 lines
in 26,265 changed, except that `remark` at 0 or 1 cost 7 to 10 and `order` at 2 (its value now) then cost one row, which the last table
holds. `behind`, `split`, `way` (three more faults I had) earned nothing and are gone.

### Each needed: what breaks when it is taken out
Rows = of the 241 (9 differ with nothing taken out). Lists = wrong of 1,086 lines with a wanted answer (60 with nothing taken out). Made up =
wrong of 25,179 (83 with nothing taken out). All on the last state; every example line was seen to break.

| taken out | rows | lists | made up | a line that breaks, and how |
|---|---|---|---|---|
| `nobody` | 8 | 62 | 1,033, 648 of them late | `IN 0900 VL STEP 1155; IN 1000 RU STEP 1255`: VL at 10:00 |
| `bare` | 10 | 77 | 978 | `0900 (VL) / BRIEF 1020 & RU BY 1000 (GYM FIRST)`: RU at 09:00 |
| rule 1, the take-off only talked of | 9 | 60 | 265 | `0900 (VL), 1000 (RU) T/O AS PLANNED`: RU at 09:00 |
| `around` | 9 | 62 | 186 | `0900 - VL 1020 BRIEF 1155 STEP 1000 - RU / BRIEF 1120, MASS BRIEF 1130`: RU at 09:00 |
| `loose` | 9 | 65 | 184 | `1000 RU REPORT (T/O 1340) - VL IN 0900 BRIEF AT 1020 - IN BY 1100 TG AT OPS`: TG at 09:00 |
| `apart` | 9 | 60 | 128, 30 late or lost | seen in the figures only, no short line found |
| `turned` | 9 | 60 | 108 | the line under `around` |
| `colon` | 9 | 60 | 105 | seen in the figures only |
| `remark` (set to 0) | 9 | 60 | 91 | seen in the figures only |
| `order` | 10 | 60 | 85 | `VL 1240 T/O RU 1000`, a row: both at 12:40 |
| `beside` | 9 | 60 | 83 | `VL 0900 BRIEF 1020 STEP`, held outside the 241: VL left with none |
| rule 7, the order of a day | 13 | 72 | 82 | `VL T/O 1240 RU 1340`: RU at 13:40 |
| rule 5, MEET and WITH | 11 | 63 | 83 | `VL IN TIME 0900 MEET RU 1130`: RU at 11:30 |
| rule 5, OTHERS and REST | 9 | 65 | 83 | `VL IN TIME 0900, OTHERS 1000`: RU left with none |
| rule 5, "VL TO DO WX" | 9 | 66 | 75 | `IN TIME 0900, VL TO DO WX`: RU left with none |
| rule 6, one each | 9 | 74 | 83 | `VL/RU 0900/1000`: RU at 09:00 |
| rule 3, WAS and NOT | 9 | 68 | 83 | `VL WAS 0800 NOW 0900`: VL at 08:00 |
| in rule 2, a stop before the words | 10 | 60 | 83 | `VL IN TIME, 1020H: MASS BRIEF`: VL at 10:20 |
| in rule 8, an opening time that says nothing | 9 | 60 | 73 | `0900 WX, VL IN TIME 1000`: VL at 10:00, against D4445's letter |

Rules 1, 4, 8 and 9 are the shape itself and were not taken out whole. The five faults at the foot of the table's effect (`colon`, `remark`,
`order`, `beside`, `turned`) earn little on the figures; if the builder wants it smaller, start there, with the held lines as the judge.

## 3. The figures
Right = right, with or without a note. Late and lost are the silent ones.

| set | lines | today: right / early / late / lost | this: right / early / late / lost |
|---|---|---|---|
| the 241 rows | 241 | 241 | 232 (section 6) |
| the reader's six lists | 624 | 397 / 49 / 36 / 83 | 584 / 1 / 1 / 4 |
| `mine.txt` (given) | 147 | 132 / 4 / 4 / 4 | 140 / 1 / 2 / 0 |
| `mine2.txt` (mine, wants first; shaped on) | 191 | 134 / 22 / 4 / 24 | 182 / 2 / 0 / 0 |
| `mine3.txt` (mine, wants first; first run 118) | 124 | 91 / 14 / 3 / 13 | 120 / 2 / 0 / 0 |
| `mine4.txt` (mine, wants first, NOT shaped on; first run 87) | 88 | 70 / 11 / 1 / 6 | 88 / 0 / 0 / 0 |
| the reader's generator, one formation | 544 | 543 / 0 / 1 / 0 | 540 / 0 / 4 / 0 (see below) |
| the same, two formations | 3,264 | 2,118 / 902 / 228 / 0 | 3,264 / 0 / 0 / 0 |
| the same, two forms mixed | 13,056 | 3,121 / 6,217 / 3,460 / 18 | 13,056 / 0 / 0 / 0 |
| my generator, two formations | 2,914 | 1,092 / 1,256 / 542 / 4 | 2,914 / 0 / 0 / 0 |
| my generator, three | 2,914 | 942 / - / 580 / - | 2,912 / 2 / 0 / 0 |
| my generator, whole wave and one own | 727 | 235 / 0 / 7 / 485 | 715 / 12 / 0 / 0 |
| my generator, briefs only | 1,582 | 1,582 | 1,582 |
| my generator, one formation | 1,423 | not on this seed (1,213 of 1,324 on another, 111 lost) | 1,349, 74 with RU put in too |

- The 4 "late" of the first generator are RU, not named, ALSO given 09:00 on `IN TIME 0900H VL BRIEF 1020H`: it reads as everyone in and
  VL briefing. The 74 are the same shape. Nobody is later than typed. It is the second choice below (section 8).
- `mine4` is the fair measure: 87 of 88 as first run, 70 today. Its one true miss (`WITH EXCEPTION OF RU`) was then mended with one word. (The
  harness counts 89 lines there; one asks two answers of a wave of three and cannot be right.)
- Both generators were looked at while shaping, so their near-perfect figures say the ordinary forms are covered, not that nothing is left.
- `props`: no failure in 20,000 lines on each of five seeds, two on the last state (about 2,900 cuts and 4,400 joins a seed): the fold moves no
  time and twice is once, a cut row is never cut again and reads the same stored or cut, the bold lies on what was read, the note's
  switch touches nothing else.
- Today's own row file asked of the prototype in this folder through a small stand-in (`held.mjs`, `shim2.ts`; nothing run in the project): 324 groups, 10
  differ: the 9 rows of section 6 and one property (section 7). 35 other row files that touch in-times: the same answers as
  today's code but for ONE assertion (section 7). Two more, and the screens' own, could not be asked this way (no browser), and 13
  groups in the 35 fail for both, for want of a real test runner.

## 4. The safe side: every line I know of that is still silently late, or left with none
| line | what happens | why it is left |
|---|---|---|
| `VL IN TIME 1000 CHANGED TO 0900`, `... RU IN TIME 1000 CHANGED TO 0930` | in at the first, 10:00 | D4445's letter; told to him as not caught |
| `VL WX 0900 IN TIME 0930` | in at 09:30 | D4445: beside IN TIME counts over one that does not open the line |
| `0900 1020 1155 1240 VL` | VL 12:40, RU 09:00 (today VL 09:00) | the name goes with the time beside it. The app's order warning is up (12:40 is after the brief). WORSE THAN TODAY |
| `0900 VL T/O AS PLANNED 1000 RU`, `0900 VL STEP AS BRIEFED 1000 RU` | nobody in, no note (today both at 09:00) | found too late to mend here. A take-off that is only talked of is passed over only when no time follows its words, for the sake of `T/O DELAYED TO 1400`. WORSE THAN TODAY. The cure is one line in `words`: after AS it is always passed over. With a comma after VL, or names before their times, it is right |
| `T/O REPORT 1240` | everyone 12:40 (today nobody) | REPORT stands beside the time; the order warning is up. WORSE THAN TODAY |
| `VL T/O 1240 RU 1000`, `VL BRIEF 1020, 1000 RU` | nobody in | a list of take-offs or briefs running on (rule 7). The second is a row, kept |
| `0900H: WX/NOTAMS + MASS BRIEF` | nobody in | a row he was told of, kept |
| `WX BRIEF 0800, DOORS 0900` | nobody in | the order of a day (rule 7). DOORS might be the in-time |
| `BRIEF 1020, WALK 1155`, `1020H MASS BRIEF. 1155H WALK` | nobody in; the app's 3 hours put them in earlier than 11:55 | the same |
| `IN / BRIEF / STEP / TO 0900 / 1020 / 1155 / 1240` | nobody in (as today) | TO is not read as T/O, so four words do not match |
| `VL TO BE IN 3HRS BEFORE T/O 0940` | nobody in; the 3 hours happen to give 09:40 | the T/O is right before the time |
| `0900 VL STEP 900 RU` and such nonsense | VL none | the first time is the step's |
| a bare run of times, `1020 0900`, `1240 1020 1000` | in at the first | D4445's letter ("else the first"). 1,542 of 15,000 random strings hold an unused earlier time, nearly all of this kind |

Told, not silent, and still not read: `VL0900 RU1000`, `VL IN TIME/WX/BRIEF 0900`, `VL IN TIME + BRIEF 0900`, `IN TIME, BRIEF, STEP: 0900, 1020, 1155`,
`RU SAME` on its own row, `RU +30`.
Early rather than late: `RU 1HR LATER`, `RU CNX`, `RU NOT FLYING` and names joined by WITH give RU VL's time; `WX 0900 TO 1000` is one stretch.
Take-off's other names (`BRF`, `WALK`, `ETD`, `TO`, `T.O.`) with a time and nothing else put people in at that time, as today (D1995).

## 5. The note on a left-over time (the owner's to decide)
A readable time that ends as nobody's. One switch, `OPTIONS.leftover`; one function, `leftOver`, asks it and `lineNotes` tells it
(`REPORT_LEFTOVER`, waiting like the others by D4462). It moves no time, no cut and no other note (`props` checks that). Three settings:
**off**; **on**, every left-over time; **early**, only one earlier than the time the app then has that formation report at (its in-time, or
take-off less 3 hours), so only where somebody may be told to come too late.

| measure | off | early | on |
|---|---|---|---|
| of the 241 rows, now with a note | 0 | 4 | 12 |
| right lines told all the same, of the 1,174 on the lists | 4 | 13 | 61 |
| silently late or lost on the lists | 7 | 3 | 1 |
| ordinary made-up lines told all the same, of 16,860 right | 0 | 0 | 0 |

(The counts of late and lost leave out the line of `mine4` that cannot be right.)
**Recommended: early.** It halves the silent ones and is quiet on every ordinary line. `on` tells a LAND, a DEBRIEF and a taxi time, which
teaches people to ignore the red. What neither can catch is a time that WAS given a meaning (`T/O REPORT 1240`,
`0900 VL T/O AS PLANNED 1000 RU`).
The 4 rows with a note under early: `VL 500 FT IN TIME 0900`, `1000 VL IN TIME0900`, `VL BRIEF 1020, 1000 RU`, and `RU IN TIME 10.00 1000`, which
is told already (the builder should skip a formation the same line has told). Three of them say "no note" today, so early needs his yes.
The words of the note in `left.mjs` are a sketch.

## 6. The 241 rows: 232 kept, 9 change
| row | today | this | why it may |
|---|---|---|---|
| `VL IN TIME 0900 1000 RU IN TIME` | 0900 -! | 0900 1000 | D4444: two formations, each with its own time |
| `VL IN TIME` / `BRIEF 1020` / `0900` (three rows of a box) | 0900! 0900 | 0900 - | D4318, D4458: one line, the brief passed over, the other time is VL's |
| `VL BRIEF/IN TIME 1020/0900` | -! - | 0900 - | D4458: one each, in order |
| `VL IN TIME 0900 STEP 1155 RU 1000` | 0900 0900 | 0900 1000 | D4444 |
| `VL IN TIME BRIEF 1020 0900` | -! - | 0900 - | D4458: the note is only for IN TIME with no other time, and here is one |
| `VL 0900 BRIEF 1020 RU 1000` | 0900 0900 | 0900 1000 | D4444 |
| `VL IN TIME 0900 1000 RU` (SILENT) | 0900 0900 | 0900 1000 | D4444 |
| `0900 IN TIME VL RU 1000` (SILENT) | 1000 1000 | 0900 1000 | D4444, D4445: VL was put in an hour late |
| `VL IN TIME 0900, BRIEF 1020, RU 1120` (SILENT) | 0900 1120 | 0900 0900 | the safe side: 11:20 reads as RU's brief |

The three SILENT ones were told to him as they are, "a row here changes only with his answer". **They need that answer before the build.**
What moves later than today: RU, from 09:00 to the 10:00 typed beside it, in three rows (the fourth, sixth and seventh); and in the
second RU loses the 09:00 it had, since that row of the box is now part of VL's line. Nothing else.

## 7. Two held assertions outside the rows that change
- `rulesfirst-1-report-times.test.ts`, "names read ... inside remarks": `08:00 IN TIME + WX, brief with Vl lead` is held as VL's alone; here it is
  the whole wave's. It is the second choice of section 8, and **needs his answer**: with that switch on, the assertion holds.
- `intimerule.test.ts`, the property "a time straight after BRIEF, STEP or T/O is nobody's in-time": 10 of 872 made-up strings break it, all of
  them `t1 BRIEF t2 NAME` with an odd word between (`0900 10 T/O 0900HRS VL`). The test already excuses that shape when nothing stands
  between; its excuse has to be widened.

## 8. Readings changed (the agent's, not his bold words), and why
1. **A name that is only spoken of does not take the time from the others** (D504's reading "a token matching a callsign keeps its meaning in
   free-text remarks"). `IN TIME 0900, VL TO DO WX`, `IN TIME 0900 RU BRING NVG`, `IN TIME 0900 VL BRIEF 1020`: everyone at 09:00, where today
   the formation not named is silently left with none. D500's bold sentence says a named formation gets the line, and it still does; the
   others now get it too. **This is close enough to D500 to be his to settle.** It is one line, `letter` in `gather`; switched the other
   way, 17 wanted answers go to "lost" (10 of them on the reader's own lists), the rows do not move, and the first generator is right on all 544.
2. D1995 "whatever its words": a time with no word of its own, after a brief and later, is nobody's (rule 7).
3. D4458 "BRIEFING is the same word": BRIEFING ROOM is a place, and BRIEF PREP and BRIEF SET UP are work.
4. As many times as names are one each (`VL/RU 0900/1000`, told before as both 09:00).
5. A formation named after another's brief with only a later time shares the line's in-time (row 9 above).
6. EXCEPT, LESS, NOT RU takes RU out; OTHERS and REST are the rest of the wave; WAS, NOT, INSTEAD OF, MOVED FROM, UNTIL no longer hold.
7. Plan points 12.1 to 12.3 and 21 to 26 (who may take a brief's time, where a row may be cut) are replaced by rule 2 and the table.
8. `VL0900` glued to a callsign gets the note (today silent).
9. `RM 101`, `BLDG 212`, `QNH 1013` are numbers: no time is read from them and the fold no longer rewrites them (`RM 01:01`).
10. `VL 1`, `VL-1` and `VL1` are one callsign, and `VL1/2` or `VL1 AND 2` names both where the wave has both.
11. `0900 WX, VL IN TIME 1000`: the opening time still counts (D4445), now for everyone and not VL alone.

## 9. What stays
The one door `readLine` and its callers; `time` and `names` for the bold; `waits` and `fails`; the shapes `ReportingLine` and `ReportingIssue` (one new
code only if the note is wanted); `lineClocks`, the fold, `resolveReporting`, `reportingSortKeys`, `scReport`, the 8-hour and order notes; the box's
join. Reading writes nothing.

## 10. For the builder
**Order.** (a) His answers: the three SILENT rows, the choice in 8.1, the note. (b) The new answers into the row file as failing tests: the 9 rows, then
`mine2`, `mine3`, `mine4`. (c) The word marks and names (`words`, `namesIn`, `clocksIn`), with the fold's own tests green. (d) `share` with its
table, `mean`, `gather`, `pieces`, `readLine`. (e) The three lines of the box's join. (f) The note, if wanted. (g) The two assertions of section 7.
**Goes:** everything in today's file between the mark "THE ONE READER OF AN IN-TIME LINE" and `parseReportingLines` (lines 143 to 392): `scan`, `tryBefore`,
`eventTimes`, `readPiece`, `cutAt`, `pieces`, `readLine`, with their comments. 250 lines go, about 420 come.
**Copied from today into the new reader:** the shapes a time nobody can read may have (`SHAPES`, `LATE`, `DATE`, `LABELS`), what is told at once (`tried`, with `ATTEMPTS`,
`halfTyped`, `bareHour`), `RALLY AFTER IN TIME`.
**Outside the reader:** `swaps.mjs` (numbers that are no time; callsigns with figures) and the three swaps in `splice.mjs` (the join asks `readRow` and
`pieces`).
**Only a sketch:** `ABL` and `off()`, `OPTIONS` as an export, `TRACE`, `debug`, `weighed` and the line that reads `process.env` (all must go); the names; the comments'
wording; the note's words; `gather`, which is the longest function and wants dividing. The table must stay one table.
**Speed:** a usual line takes 0.1 ms (today 0.04), a full line of three formations 1.6 ms (today 0.4), forty times in one line 10 ms. If the
schedule asks often, keep each line's reading by its text and the wave's callsigns.

## 11. Not sure of, not checked
- Not run: the project's test suite, the build and its type check, the app, any screen. The callers in the screens were read, not run.
- Rule 2 picks a winner even when two ways are close. I did not find a use for "too close to tell", but it could be a second kind of note.
- Three names side by side with briefs on both sides in one unpunctuated line: 2 early in 2,914 on one seed, 6 late or lost in 8,281 on
  another before the last changes.
- Callsigns that are ordinary words (WX, TO, STEP) were tried in 6 lines only (one early).
- Wave labels, dates and the rally box are today's rules copied, and rest on today's tests.
- Blindness: none of the forbidden files or folders was opened and the hidden lines were not looked for. Seen by accident: the forbidden
  folders' names in a listing, and in the branch's commit titles that another design was done and scored just short.
