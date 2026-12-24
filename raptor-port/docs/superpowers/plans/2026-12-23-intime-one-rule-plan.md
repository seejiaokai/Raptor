# [INTIME-ONE-RULE] — the design and the plan (chat 553, Opus, 23 Dec 26)

**Status:** read blind by a fresh Fable and a fresh Opus, both READY WITH CHANGES; MENDED in section 11, then, after a reader against all his answers (D4171), in section 12. The later section wins wherever they differ. Being built by chat 560. High risk (crew rest, the flying count, OIL, what is published): FULL check.
**Rulings built:** D4444, D4445 and D4456 to D4460 (scheduler; the last five replace D4446 to D4449). **Bound by:** D4317, D4318, D4319, D4353, D4404, D4405, D4406, D4407, D4409,
D4423, D4425, D500, D501, D503, D505, D509, D1648, D1995, D2022, D2064. His words and each question as put:
`../briefs/2026-12-23-intime-night-his-words.md`. The two advices: `../briefs/2026-12-23-timing-rules-fable.md`, `-opus.md`.

## 1. What changes for him
1. One time to a line, read by one rule; a brief's time is never an in-time.
2. One row naming two formations, each with its own in-time, becomes two lines when the box is left.
3. One red note wherever he wrote a line for a formation and the app has no in-time for it; one more when the in-time is more
   than 8 hours before take-off. Neither stops publishing.
4. SC, AVALON or BB typed over a wave's title on Edit Schedule turns the wave, as the board's list does; a flying title turns it back.

## 2. Job 1: one reading of a line (`src/engine/reporting.ts`)
Everything that asks a line for its time (crew rest, OIL, the bold, the sort, the header, the note, the join, the split) asks ONE
function. Today `intimeClock` takes the first clock. It becomes `readLine(text, callsigns)`; the callsigns are a REQUIRED argument,
since a brief's time may stand beyond a formation's name (`BRIEF RU 1020`), so a caller that forgets them does not compile.

**2.1 The marks of a line,** found by one scan, in order:
- **time**: today's clock (`lineClocks`), with `HR` or `HRS` allowed where `H` or `L` is. It may have no minutes (`2590`).
- **try**: something standing where a time would, that is no time. Only looked for in two places: opening the line, and straight
  after IN TIME. Shapes: today's half-typed and unread ones; one or two figures, then `.` `;` `,` `-` `:` or a space, then two
  figures (`10.00`, `10 00`); three or more figures with letters against them (`1040Z`, `0900VL`); figures with the letter O
  (`O900`); `10AM`; `10H`. After IN TIME, or straight after a formation's name where a row is being split, also `TBC`, `TBD`,
  `TBA`, and one or two figures ending the line or followed by a mark. Never: `2 SHIPS`, `1.`, `1)`, `24 DEC`, `23/12`, or the
  slip after a wave's label (`WAVE 1:900`). Only in a line that says IN TIME: elsewhere today's tests alone tell. `10 10:00` is no try: the
  second 10 is an hour. A bare figure BEFORE IN TIME is none either (`VL 0900 WAVE 2 IN TIME`); the note still catches `RU 10 IN TIME`.
- **IN TIME**: the words as today; not the ones inside `RALLY AFTER IN TIME` (D2022).
- **BRIEF**, `BRIEFS`, `BRIEFING`, whole words.
- **a formation's name**: this wave's callsigns; where two could match at one place, the longer.

**2.2 The brief first (D4449).** Each BRIEF takes one time or try: the one after it, else the one before it, with nothing between
but spaces, marks, formation names or `AT`, `IS` (section 8, question 4). Never the one straight after IN TIME. What it takes is not looked at again.

**2.3 Then which time (D4445),** among what is left: (a) the time or try that opens the line, a wave's label before it allowed;
(b) else the one beside IN TIME: after it, else before it, with nothing between but spaces, marks, `AT`, `IS`, `FOR` or formation
names; (c) else the first time. If (a) or (b) lands on a try, or on a time with no minutes, the line has NO in-time and is
**unread**: no other time is taken.

**2.4 What a line knows:** `clock`, its place (the bold), `unread`, `saysInTime`, `briefOnly` (a brief took a time and none is left),
`targets`. What a brief took is blanked before today's tests are asked, so `BRIEF 10.20` tells nothing. `malformed` stays for what is told at once, before a take-off: `unread` (but `TBC` waits, being no slip), or today's tests where the line has no clock.

**2.5 The fold** (`intimeFold`) keeps its promise and gains one: the line folded reads the SAME in-time as the line typed.

## 3. Rows in one box, and one row cut in two (`reportingLinesTyped`)
**3.1 Cut first (D4444).** Only a row naming two or more formations. Names side by side, with only spaces, marks, `AND`, `&`, `+` or
`/` between, are one group (`VL/RU`). Walking left to right, the row is cut before a group that names a formation the piece so far does
not, where EITHER both sides say IN TIME, OR each side has a time or try of its own standing against its name (only spaces, marks,
`IN`, `AT`, `IS` or IN TIME between). A time a brief took is nobody's own. Where the row opens with a time before the first name, and a
time stands straight before the next group, the cut is before that time (`0900 VL IN TIME 1000 RU IN TIME`). Joining marks and `AND`
left hanging at a cut go; every other word stays.
**3.2 Then join.** Today's walk down the rows, with three hard stops. A row opens a line of its own when: it says IN TIME and the line
above does; it names a formation the line above does not, and that line names one already or is a whole wave's finished in-time (says IN
TIME and has a time); it, or the line above, is a brief's row and the other has its own in-time. The look-ahead for "the next time" stops
at a hard stop.
**3.3 The guard, wider:** no two rows join if either one's in-time would then be lost, changed, or neither read nor told. A row that is only
a time under the bare word BRIEF still joins it.
**3.4 A visit writes nothing.** A box left as it was stored is never cut, though the new rule would cut it: a row saved before is
cut only when its box is next changed (the reading under D4444). The live note under the box follows the same test.

## 4. The red note (`reportingIssuesForWave`)
For each formation not cancelled, with a take-off, `t` its in-time from the typed lines (own line, else the whole wave's):
| the line, which gives no in-time | the note |
|---|---|
| names the formation, `t` is none | yes |
| names it, `t` comes from the whole wave's line | only if it says IN TIME |
| names it, `t` comes from another line of its own | only if unread, as today |
| names nobody, `t` is none | only if it says IN TIME, or is unread |
| `RALLY AFTER IN TIME` with no time | never (D2022) |
| `briefOnly`, or a brief time not read, and does not say IN TIME | never (D4449) |

No take-off yet: only `malformed`, at once, as today. No formation left: as today.
**The 8 hours (D4447):** `t` more than 480 minutes before the take-off, after the evening-before reading (D503): a note of its own,
`REPORT_EARLY`, never blocking, pointing at the lines that gave `t`. A constant beside the code, not a Logic setting: he was told it
changes on his word.
**Also:** `validate.ts` gives the new code its short name; the Logic page's line for `REPORT_UNRESOLVED` no longer tells the whole truth
("cannot read the clock") and gets new words, with one line for the 8 hours.

## 5. Job 2: a typed title turns the wave
**5.1 One body,** `turnWave(w, title)`, lifted out of the board's `data-wsel` branch and called by both pages: it sets `standalone`,
`kind`, `noconf`, `night`, `label` exactly as the board does today. The crew, times and in-time lines stay (D4425).
**5.2 On Edit Schedule** the `wl:` box asks first (`textedit.ts`, before `txtSet`):
| typed | over a flying wave | over SC, AVALON, BB |
|---|---|---|
| exactly `SC`, `AVALON`, `BB`, any case | turns it | turns it to that kind |
| a flying title: `WAVE 1`, `1ST WAVE`, `FIRST WAVE`, `NIGHT WAVE` | name only, as today | turns it back; night only for NIGHT WAVE |
| anything else (`SC 1`, `BFM 4-SHIP`, nothing) | name only | name only |

**5.3 One change:** one command, one Undo, one mark (`wl:`), one history line; a published day waits for its next amendment.
**5.4 The page at once.** A turned wave loses or gains its in-time lines, "+ In-time" and Traffic. The repaint today waits while the caret
is in another box, and Tab from the title goes INTO the first in-time line: he would type into a line that is no longer shown. So a turn
repaints the day at once and puts the caret in the box he was going to if it still stands, else in the next box of the same wave.

## 6. Every case, and what it must give
VL take-off 12:40, RU 13:40. `|` = next row of one box, `||` = another box, `!` = the note. `*` = the 8-hour note, `<` = the evening before.
The list is the test list, one row each. A throwaway model of sections 2 to 4 gives every row as written (123 of 123; a planted wrong row
fails it), and over about 90,000 different made-up lines: the fold never moved the in-time, a cut row was never cut again, and no join lost a
time but one typed under the word BRIEF, which is meant. The model, not code to copy: `D:/raptor-work/553/model.mjs`, `check.mjs all`
(today beside the new rules), `props.mjs`.
**Silent still, as today:** `VL IN TIME 0800 CHANGED TO 0900` (08:00), `VL IN TIME 0900 RU STEP 1200`
(both 09:00), `IN TIME 0900` with `RU 10` in its own box (RU 09:00).

```
# line ; what VL and RU must give (- none, ! the note, * the 8-hour note, < the evening before). VL off 12:40, RU 13:40
# | the next row of one box, || another box
# his words and the rulings D4444 to D4449
VL IN TIME 0900 RU IN TIME 1000 ; 0900 1000
0900 VL in time 1000 ru in time ; 0900 1000
VL/RU IN TIME 0900 ; 0900 0900
VL IN TIME 0900 BRIEF 1020 ; 0900 -
VL IN TIME 0800 CHANGED TO 0900 ; 0800 -
0900 VL 1000 RU ; 0900 1000
VL 0900 RU 1000 IN TIME ; 0900 1000
0900 VL IN TIME 10 RU IN TIME ; 0900 -!
VL IN TIME 0900 1000 RU IN TIME ; 0900 -!
VL IN TIME 0900 RU IN TIME TBC ; 0900 -!
VL IN TIME 0900 / RU 1000 ; 0900 1000
VL IN TIME 0900 BRIEF RU 1020 ; 0900 0900
VL IN TIME 0900 | RU IN TIME TBC ; 0900 -!
RU IN TIME TBC | VL IN TIME 0900 ; 0900 -!
VL IN TIME | 0900 ; 0900 -
VL IN TIME 0900 | WX/NOTAMS ; 0900 -
VL IN TIME | RU IN TIME | 0900 ; -! 0900
VL IN TIME 0900 | BRIEF 1020 ; 0900 -
VL BRIEF 0800 ; - -
BRIEF 1020 VL IN TIME 0900 ; 0900 -
1020 BRIEF VL IN TIME 0900 ; 0900 -
VL 0900 BRIEF 1020 ; 0900 -
BRIEF 1020 VL IN TIME TBC ; -! -
VL IN TIME BRIEF 1020 ; -! -
BRIEF 10.20 ; - -
1020 BRIEF 0900 VL IN TIME ; 0900 -
VL 500 FT IN TIME 0900 ; 0900 -
09:40H: FIRST WAVE VL IN TIME + WX/NOTAMS ; 0940 -
VL IN TIME 0900HRS ; 0900 -
VL IN TIME 0900HR ; 0900 -
RU IN TIME 10.00 ; - -!
RU IN TIME 10 00 ; - -!
RU IN TIME 10AM ; - -!
RU IN TIME O900 ; - -!
RU IN TIME 1040Z ; - -!
RU IN TIME 10.00 BRIEF 1120 ; - -!
WAVE 1:900 VL IN TIME 1000 ; 1000 -
10 RU IN TIME ; - -!
RU 10 IN TIME ; - -!
RU IN TIME 10 WX ; - -!
VL IN TIME 0900 | 10 RU IN TIME ; 0900 -!
VL IN TIME 0900 | SAME FOR RU ; 0900 -!
VL IN TIME 0900 | WITH RU ; 0900 -!
RU BRING NVG ; - -!
IN TIME 0900 || RU BRING NVG ; 0900 0900
IN TIME 0900 | RU BRING NVG ; 0900 0900
IN TIME 0900 || RU IN TIME TBC ; 0900 0900!
IN TIME 0900 || RU 10 ; 0900 0900
WX/NOTAMS ; - -
IN TIME + WX/NOTAMS ; -! -!
VL RALLY AFTER IN TIME ; - -
RALLY AFTER IN TIME ; - -
RALLY AFTER IN TIME 0700 ; 0700 0700
VL IN TIME 1900 ; <1900* -
RU IN TIME 100 ; - 0100*
IN TIME 0600 ; 0600 0600
IN TIME 0400 ; 0400* 0400*
RU IN TIME 0530 ; - 0530*
RU IN TIME 0540 ; - 0540
# D4317 to D4409, as they stand
VL IN TIME0900 ; 0900 -
VL IN TIME09:00 ; 0900 -
09:00IN TIME VL ; 0900 -
1000 VL IN TIME0900 ; 1000 -
VL IN TIME 0900 | RU IN TIME 1000 ; 0900 1000
VL IN TIME | 0900 | RU IN TIME | 1000 ; 0900 1000
0900 | VL IN TIME | 1000 | RU IN TIME ; 0900 1000
VL IN TIME 0900 | RU IN TIME 10:0 ; 0900 -!
VL IN TIME 0900 | RU IN TIME 10 ; 0900 -!
VL IN TIME 0900 | RU IN TIME | 10:0 ; 0900 -!
VL IN TIME 0900 | RU IN TIME | 10 ; 0900 -!
WAVE 1:0900 ; 0900 0900
WAVE 1:09:00 VL IN TIME ; 0900 -
WAVE 1:900 VL IN TIME ; -! -
WAVE 2: VL IN TIME | 0900 ; 0900 -
RU IN TIME 2590 ; - -!
2590 RU IN TIME ; - -!
VL IN TIME 2 SHIPS | 0900 ; 0900 -
VL RALLY 0830 ; 0830 -
DOORS 0900 ; 0900 0900
# honest lines
VL IN TIME AT 0900 ; 0900 -
VL AND RU IN TIME 0900 ; 0900 0900
VL & RU 0900 ; 0900 0900
0900 VL + RU IN TIME ; 0900 0900
VL IN TIME 0900 + 2 SHIPS ; 0900 -
VL IN TIME 0900-0930 ; 0900 -
2 SHIP VL IN TIME 0900 ; 0900 -
1. VL IN TIME 0900 ; 0900 -
1) VL 0900 | 2) RU 1000 ; 0900 1000
1: VL IN TIME 0900 | 2: RU IN TIME 1000 ; 0900 1000
1ST WAVE VL IN TIME 0900 ; 0900 -
24 DEC VL IN TIME 0900 ; 0900 -
23/12 VL IN TIME 0900 ; 0900 -
QNH 1013 VL IN TIME 0900 ; 0900 -
T/O 1240 VL IN TIME 0900 ; 0900 -
VL STEP 1200 IN TIME 0900 ; 0900 -
[23/12/26, 09:15] OPS: VL IN TIME 0940 ; 0940 -
BRIEF RM 101 VL IN TIME 0900 ; 0900 -
VL IN TIME 0900 JOIN RU FOR BRIEF 1020 ; 0900 0900
VL IN TIME 0900 RU STEP 1200 ; 0900 0900
VL IN TIME 0900 RU IN TIME 1000 BOTH BRIEF 1020 ; 0900 1000
VL IN TIME 0900 + WX/NOTAMS RU IN TIME 1000 + WX/NOTAMS ; 0900 1000
0900H: VL IN TIME + WX/NOTAMS | 1000H: RU IN TIME + WX/NOTAMS ; 0900 1000
0900 VL IN TIME, 1000 BRIEF ; 0900 -
0900H VL IN TIME, BRIEF 1040H, STEP 1155H ; 0900 -
0900 VL IN TIME BRIEF 1020 1000 RU IN TIME ; 0900 1000
0900 VL IN TIME RU IN TIME 1000 ; 0900 1000
VL 0900 AND RU 1000 ; 0900 1000
VL IN 0900 RU IN 1000 ; 0900 1000
VL | IN TIME 0900 ; 0900 -
FIRST WAVE | VL IN TIME | 0900 ; 0900 -
MASS BRIEF AT BLDG 12 || VL IN TIME 0900 || RU IN TIME 1000 ; 0900 1000
VL IN TIME 0900 | RU IN TIME 1000 | BRIEF AT BLDG 12 ; 0900 1000
VL IN TIME 0900 || VL: BRING NVG ; 0900 -
VL IN TIME 0900 | BRIEF | 1020 ; 0900 -
VL IN TIME | BRIEF 1020 | 0900 ; 0900! 0900
VL IN TIME 0900 | BRIEF RU 1020 ; 0900 -
BRIEF AT 1020 ; - -
VL IN TIME 0900 RU TBC ; 0900 -!
VL 0900 | RU 10 ; 0900 -!
VL IN TIME 0900 RU IN TIME 1000 VL IN TIME 0930 ; 0900 1000
VL IN TIME + RU IN TIME 0900 ; -! 0900
VL IN TIME 0900 RU SAME ; 0900 0900
T/O 1240 VL IN TIME TBC ; -! -
```

## 7. Tests that will expect the new way (D4303: each named to him, old and new)
Known: `VL IN TIME` over `RU IN TIME` over `0900`; `BRIEF 1020` as an in-time (D4353); "the FIRST valid time in the line wins"; the two
"known limit" tests of D4409; any that pins the note's old words. The full list is made by running the suite on the build.

## 8. Before building, to him (with the drawing, D1625)
1. The note's words, and the wait for a take-off. 2. `IN TIME 0600` for the whole wave, RU off at 14:30: recommended, measured against the
wave's FIRST take-off, so no note. 3. RU with a rally in its R box, no in-time, and `RU BRING NVG` typed: recommended, no note unless the
line says IN TIME. 4. `BRIEF AT 1020`: recommended, `AT` counts as beside, so it is ignored too.
**Told, no answer needed:** the costs in the backlog item.

## 9. Order of the build
1. `readLine` and its tests (section 2). 2. Cut and join (3). 3. The note and the 8 hours (4). 4. The callers: bold, box, "+ In-time",
sort, header. 5. `turnWave`, both pages, the repaint (5). 6. `engine-rules.md`, `ui-contracts.md`, `feature-impact.md`, the Logic page,
`find-your-way.md`, the walk scripts that type these lines. Each step red first; a read after step 3 (all the rest stands on it, D4054).

## 10. Must not
Put RU in at 10:20 on `VL IN TIME 0900 BRIEF RU 1020`; note `RALLY AFTER IN TIME`; write anything on a visit; stop publishing; change SC's
own B and R boxes, D503's evening before, or the rally.

## 11. The mend after the two reads (23 Dec 26, the host; each finding it ran holds)
Reports: `D:/raptor-work/553/sealed/plan-fable.md` (F), `plan-opus.md` (O). The mended rules run in `D:/raptor-work/553/model3.mjs`; `check3.mjs`: 185 of
186 rows as written (`cases.txt`, `cases2.txt`), nothing lost by fold, cut or join over 11,205 made-up lines.
The one: `VL IN TIME | BRIEF 1020 | 0900` now gives a line `0900` for the whole wave and VL the note. `1020 BRIEF 0900 VL IN TIME` is now 09:00.

**The reading**
1. **The cut is made where a line is READ** (`parseReportingLines`: one reading a piece, the same line number), not only as the box is left, so a row stored
   before its callsigns reads right (F1, O4). Each piece's time is bold. Leaving the box only decides how it is shown.
2. **A line about a brief** (says BRIEF, not IN TIME): every time after the word is the brief's (`BRIEF 1020 STEP 1200`, `1020-1050`), up to a formation first named
   after the brief's own time (`BRIEF 1020 VL 0900`); none after it, the nearest before, whatever words stand between (`1020H: MASS BRIEF`) (F6, O2).
3. BRIEF joined to IN TIME or RALLY by `/`, `&` or AND shares the time: `IN TIME/BRIEF 0900/1020` is 09:00. The other way round with two times: the note (F6, O3).
4. In a line that says IN TIME, "else the first" never takes a time after BRIEF; a time straight before IN TIME is not a brief's if the brief has one before it.
5. A try that opens the line gives way to a readable time beside IN TIME (`23.12 VL IN TIME 0900`) (F13): the reading under D4445 is to be reworded, and he is told.
6. After IN TIME, TWO figures are a try whatever follows (`10 STEP 1155`); ONE figure and a word is a count (`2 SHIPS`). Dates are never a try (F7, O13).
7. The rally exemption holds only where the line's one IN TIME is the rally's (O12).

**The cut**
8. In a row that opens with a time, the time before a name goes with it only if that name has none after it or its IN TIME (O1); a wave's label, FOR or IN TIME may
   stand between (`10:00H: FIRST WAVE RU`, `1000 IN TIME RU`) (F12, O8, O10).
9. A whole wave's in-time before the first name is cut off from it: `IN TIME 0900 RU 1000` (F3, O9).
10. Where the right side does not say IN TIME, cut only if nothing but marks, AND, THEN or BUT stands since the last time, or a comma or slash stands before the name
    (`MEET RU 1130` is no cut) (O11). The same word on both sides counts as beside: `VL RALLY 0830 RU RALLY 0930` (F5).

**The join.** 11. A row naming a new formation also stops under a line with a time and words of its own (`DOORS 0900`), but for a row that says IN TIME and has no time (F4).

**The note.** 12. The 8 hours: a whole wave's line from the wave's first take-off (his words, D4456), a line naming formations from the first of theirs, none cancelled (F14, O14). 13. While he types, only what is told at once shows; the
rest when the box is left (O15). 14. In the table's third row, TBC gets no note.

**The box** (`textedit.ts`)
15. The other-window rule: one row that cuts in two is not "one line", so nothing is saved half typed (F8a). 16. A visit to a stored uncut row must gate the write, the repaint of the
box AND the boxes put in under it: tab through twice on a published day, 0 pending, the row whole (F8b).

**The typed title.** Section 5.4 is REPLACED (F2; O5 agrees on the fault):
17. No repaint inside the leave. Tab: `routeScheduleTab`, after its own blur, if a wave of the day turned, redraws, finds the title again and goes to the box after it.
18. Every other way in: an in-time line of a standby wave refuses the caret and its leave branch writes nothing. Traffic's button refuses a standby wave.
19. Only a title that differs from what the box showed can turn a wave (F8c, O7). History names a turn by the labels. The box heals to `SC`.
20. A flying title: holds the whole word WAVE and none of SC, AVALON, BB. His words are kept; night where they say NIGHT (F10, O18).
21. A night wave turned to SC and back keeps its night (O6): one saved mark, gone once turned back; `data-schema.md`, `data-model.md`.

**Tests to add:** both lists; the callsigns typed after; three formations; callsigns with figures; a take-off after midnight; one line, one time in the bold, the note, crew rest,
OIL, the sort and the header, each caller with `BRIEF RU 1020`; a look back passing its own callsigns; after typing SC: Tab, Shift+Tab, a click on an in-time line, "+ Line",
Traffic, an in-time's ✕, Enter, Escape, Undo; a published day; `sc`, `SC 1`, nothing, NIGHT WAVE; over AVALON; the board's list after it.
**Words to change too:** the Logic page's "its first clock is used" (a test pins it), `ui-contracts.md` "The first clock wins", `remarks-vocabulary.md` (BRIEF switches a rule).

**His answers (23 Dec 26, evening: *"Ohh yes agree"*), in place of section 8:** D4456 (the whole wave's 8 hours), D4457 (a rally in the R box), D4458 (a line only about a brief, a step or
a take-off; STEP and T/O are read as BRIEF is, in points 2 to 4 too), D4459 (BB), D4460 (the formation bold with its time, drawn first). They replace D4446 to D4449 wherever this plan names those.
**His answers to the drawing (23 Dec 26, *"All as recommended"*), in place of the next line:** D4461 (BB hides its lines), D4462 (the two new notes wait for the box to be left and the take-off, the out-of-order warning still showing as he types, D509; a time tried and not read is told at once, as today), D4463 (the words and the bold's look, as drawn: `../briefs/2026-12-23-intime-notes-words.md`, whose five points the build tests), D4464 (`0900 WX NOTAMS` is the whole wave's in-time, as today).
**Was still to him, with the drawing:** does a wave turned into BB hide its in-time lines, as SC does (D4425's open reading; recommended yes); the notes' words, the wait for a take-off, the quiet while he types; and D4460's look.
**Told, no answer needed:** a wave with a B or R typed still flies once turned SC, so it stays in the flying count (F11); a brief-only line sorts last; `BRF` and `PREBRIEF` are no BRIEF.
**Silent still:** `VL IN TIME 0800 CHANGED TO 0900`; `VL/RU IN TIME 0900/1000`; `IN TIME 0900 RU BRING NVG` on one row (VL none); `VL IN TIME 0900 RU STEP 1200` (RU at 09:00).

## 12. The mend after the reader on section 11 (23 Dec 26, chat 560; it wins over sections 1 to 11)
A fresh Opus read section 11 against all his answers (D4171): READY WITH CHANGES. The host ran each claim the model can show (`D:/raptor-work/560/repro.mjs`): each holds. Its report: `D:/raptor-work/560/reader-report.md`.
These wordings are not in a model: the build's tests are the proof. The test list is section 6, `cases2.txt` and the list below; `check3.mjs`'s properties (fold, cut, join) run on the real code too.

**The reading**
1. In a line that does not say IN TIME, EACH of BRIEF, STEP and T/O takes its times, not only the first. The stretch after one runs to the next such word, or to a formation first named after that word's own time. TAKE OFF, with a space, is T/O too.
2. Where a time stands straight before such a word (spaces and marks only) and another after it has a formation's name beside it, the one before is the word's. A time straight before the first formation named after the word's own time is that formation's, unless `-` or TO joins it to the word's.
3. A time that stands against a formation's name, with a `+` or a comma between it and the word, is not the word's (`VL 0900 + MASS BRIEF`).
4. BRIEF joined to IN TIME by `+`, before IN TIME, shares the time (`0900H: BRIEF + IN TIME`).
5. A figure followed by a month's name is a date.
6. TBC, TBD and TBA are no time. A readable time straight after one (spaces, marks, AT or IS between) is the line's in-time. With none there the line is unread, and its note waits. `RU IN TIME 10.00 1000` stays unread. This settles the words' point 3.

**The cut and the join**
7. In a row that opens with a time, a time after a name or its IN TIME that stands straight before BRIEF, STEP or T/O, or straight before the next formation's name, is not that name's own.
8. Point 10's "since the last time": a brief's, step's or take-off's time does not count as that time, unless the right side also has such a word with a time of its own.
9. The guard's row under the bare word BRIEF (3.3) covers STEP and T/O too, words before them (`MASS BRIEF`) and AT after them.
10. Point 9 holds with the time first (`0900 IN TIME, RU 1000`); the model has this wrong.

**The notes: section 4's table is REPLACED by this**
11. Told at once, whatever else is typed: a time tried and not read, by today's tests alone, asked with the brief's, step's and take-off's times blanked. The newly known slips (`O900`, `10AM`, `10 00`) wait, as TBC does.
12. Once the box is left and the formation has a take-off, for each formation the line speaks for:

| the line, which gives no in-time | the note |
|---|---|
| names it; it has no in-time and no rally in its R box | yes |
| names it; it has a rally, or the whole wave's in-time | only if the line says IN TIME |
| names it; it has another line of its own | no |
| names nobody; the formation has no in-time | only if the line says IN TIME |
| RALLY AFTER IN TIME as point 7 of section 11 has it | never |
| says BRIEF, STEP or T/O and not IN TIME, a time in it or not | never |

13. A line naming nobody gives ONE note, headed by the wave's name, whichever formations it fails. A line naming several gives one each, with that formation's own take-off (the words' point 1).
14. The 8 hours: a note only where the in-time is more than 8 hours before BOTH the first take-off (section 11, point 12) AND the take-off of a formation the line puts in, each after D503. `VL IN TIME 0900` with `IN TIME 1300` in another box: RU, off at 13:40, gets none. In finding the first, a take-off more than 12 hours earlier by the clock than another of the wave counts as after midnight.
15. Only the box being typed in is quiet. Other lines keep their notes as the saved wave gives them.

**What a builder would have guessed**
16. Auto sort needs one key a stored line: the earliest of its pieces (D594).
17. The ✕ on a stored row that reads as two but was never cut takes the whole row; on one newly typed, the first part only (D4404).
18. "All changes" for one row cut in two: the two lines with " / " between (D4406).
19. A typed turn back restores the kept night (section 11, point 21); the board's list sets night by the title picked and drops the kept mark. 5.1 and 5.2 are read so.
20. Sections 2.1 and 2.3 still say an unread time that opens the line stops it: point 5 of section 11 overrides them.

**Agent's readings to put in the full rows as the job closes, and to tell him:** 1's TAKE OFF, 2, 3, 4, 6, 14's 12 hours and "both", 17's stored row. **Silent still, to tell him:** `VL IN TIME 0900 STEP 1155 RU 1000` (RU at 09:00). `VL IN TIME BRIEF 1020 0900` gets the note.

```
# section 12's lines, same key as section 6
VL T/O 1240 RU T/O 1340 ; - -
VL IN TIME 0900 || VL T/O 1240 RU T/O 1340 ; 0900 -
VL STEP 1155 RU STEP 1255 ; - -
VL BRIEF 1020 RU BRIEF 1120 ; - -
BRIEF 1020 VL STEP 1155 ; - -
TAKE OFF 1240 ; - -
1020 BRIEF VL 0900 ; 0900 -
1020 BRIEF 0900 VL ; 0900 -
1240 T/O VL 0900 ; 0900 -
T/O 1240, 0900 VL ; 0900 -
BRIEF 1020 0900 VL 1000 RU ; 0900 1000
BRIEF 1020-1050 VL ; - -
0900H: VL IN TIME, 1240H: T/O, 1000H: RU IN TIME, 1340H: T/O ; 0900 1000
0900 VL IN TIME, 1020 BRIEF, 1000 RU IN TIME, 1120 BRIEF ; 0900 1000
VL IN TIME 0900 | STEP | 1155 ; 0900 -
VL IN TIME 0900 | T/O | 1240 ; 0900 -
RU MASS BRIEF ; - -
RU BRIEF AT BLDG 12 ; - -
RU T/O DELAYED ; - -
VL IN TIME 0900 | BRIEF WITH RU ; 0900 -
IN TIME 0900 || RU 1040Z ; 0900 0900!
VL IN TIME 0900 || RU IN TIME 1000 || 1040Z ; 0900! 1000!
VL IN TIME 0900 || IN TIME 1300 ; 0900 1300
VL IN TIME 24 DEC 0900 ; 0900 -
0900 IN TIME, RU 1000 ; 0900 1000
VL 0900 BRIEF 1020 RU 1000 BRIEF 1120 ; 0900 1000
VL IN TIME 0900 BRIEF 1020 RU 1120 ; 0900 0900
VL IN TIME 0900 STEP 1155 RU 1000 ; 0900 0900
VL 0900 + MASS BRIEF ; 0900 -
0900 VL, STEP WITH RU ; 0900 0900
0900 VL + WX/NOTAMS + MASS BRIEF BLDG 12 ; 0900 -
RU IN TIME TBC 1000 ; - 1000
RU IN TIME TBC | 1000 ; - 1000
RU IN TIME 10.00 1000 ; - -!
VL IN TIME BRIEF 1020 0900 ; -! -
```
Tested apart, the lists having no room for them: `0900 VL 1000 RU 1100 TG`, three formations, each at its own time; RU with a rally in its R box; VL off 23:30 and RU 00:30 with `IN TIME 1600` (no note: 7½ hours); RU off 14:30 with `VL IN TIME 0900` and `IN TIME 0600` (no note).

**After the first build (23 Dec 26, chat 560): what builder A met and the host settled.** Its report: `D:/raptor-work/560/a/report.md`.
21. In a line that says IN TIME too, BRIEF, STEP or T/O with no time straight after it takes the nearest time before it, whatever words stand between (`1020H: MASS BRIEF`, his own example in D4458), unless IN TIME, a formation's name, a `+` or a comma stands between. Never the one straight after IN TIME.
22. In a line that does not say IN TIME, a formation named straight before the word makes a list of that word's times, as one straight after it does: `VL T/O 1240 RU 1340`, `VL BRIEF 1020 RU 1100` put nobody in.
23. A time straight after the word is the word's own. With none there, one straight before it is: `VL 1240 T/O RU 1000` has RU in at 10:00, VL at nothing. A formation that so starts its own words is cut off from the words before it.
24. A count of ships between a name and its time counts as beside it: `VL 2-SHIP 0900, RU 4-SHIP 1000`.

Agent's readings too, for the full rows and to tell him: 21 to 24. **Silent still, to tell him:** `VL IN TIME 0900 1000 RU` (both 09:00), `0900 IN TIME VL RU 1000` (both 10:00), `0900H: WX/NOTAMS + MASS BRIEF` (nobody), `VL IN TIME 0900, BRIEF 1020, RU 1120` (RU 11:20).

```
# points 21 to 24, same key
1020H: MASS BRIEF, VL IN TIME 0900 ; 0900 -
0900H: VL IN TIME, 1000H: RU IN TIME, 1020H: MASS BRIEF ; 0900 1000
VL IN TIME, 1020H: MASS BRIEF ; -! -
0900H: WX/NOTAMS + MASS BRIEF, VL IN TIME ; 0900 -
0900H: VL IN TIME + WX/NOTAMS + MASS BRIEF ; 0900 -
VL IN TIME 0900 MASS BRIEF ; 0900 -
VL BRIEF 1020 RU 1100 ; - -
VL T/O 1240 RU 1340 ; - -
VL 1240 T/O RU 1000 ; - 1000
VL 2-SHIP 0900, RU 4-SHIP 1000 ; 0900 1000
```

**After the second round (23 Dec 26, chat 560), the last added before the blind read:**
25. A time straight after a formation's name, before BRIEF, is that formation's, not the brief's, where another time follows the word: D4458's own `BRIEF RU 1020`. Point 23 stays for STEP and T/O.
26. Where a time stands before the word and a comma straight after the word, the time before is the word's and the next one is not (`1020H: MASS BRIEF, 0900 VL, 1000 RU`).

Agent's readings too: 25 and 26; that a comma, a semicolon or a `+` straight after IN TIME parts it from a brief's time (`VL IN TIME, 0900 BRIEF` gets the note); that a list (22) stops at a time the next word leaves to a formation. **Silent still, to tell him:** `VL 0900 BRIEF 1020 RU 1000` (both 09:00), `VL BRIEF 1020, 1000 RU` (nobody), `1240 T/O VL, 1000 RU` (both 10:00).

```
# points 25 and 26, same key
VL 0900 BRIEF RU 1020 ; 0900 0900
1020H: MASS BRIEF, 0900 VL, 1000 RU ; 0900 1000
1020H: MASS BRIEF, 0900 VL ; 0900 -
VL 0900 BRIEF 1020 RU 1000 ; 0900 0900
VL BRIEF 1020, 1000 RU ; - -
```

## 13. The redesign, and how it is tested (chat 567, 23 Dec 26)
**His choice, 23 Dec 26, for this job (no ruling number, D4229):** he asked *"should we ask opus to redesign alongside and see which design is better"*. Put to him: a second design by Opus from the start, or Fable's design tested on hidden lines first, with Opus designing its own only if it does badly. Told: a wrong in-time can hide short crew rest, and Fable's score is on lines it can see. His answer: *"Hidden test lines"*.
**How:** a fresh Opus, blind to the design, the code and the known lines, writes 300 lines with their answers, in two halves, A and B (kept apart; the host knows where). Fable is never shown them. The finished design runs on A. B stays unopened until any change A leads to is made, then tests that.
**The mark, set before any line was run (the agent's figures):** (1) no line silently later than typed, on any answer a ruling or plain sense fixes; (2) at least 95 of every 100 everyday lines right; (3) the awkward ones not clearly worse than on the lines Fable knows (86 of 100). A miss of any of the three: Opus designs its own version, blind, and both run on the same hidden lines, as he was told. Lines marked `?` count for neither side.
**Tightened the same night, still before the redesign was run on any of them:** the first build, run on half A as a yardstick, would pass (2) by itself, so that mark proves little. Added: (4) the redesign gets more of half A right than the first build does, and no line the first build reads right comes out later than meant; (5) in (1), "later" takes in a formation silently given no in-time where the app's own 3 hours before take-off is later than the time meant.

## 14. What the first walk of the typed title changed (chat 567, 24 Dec 26)
1. **The page at once, by every way out of the title.** Section 11's point 17 covered Tab only: a press straight into another box left the old wave on screen until every box was left, though D4425 hides its lines on every page. The turned wave is redrawn once the press has landed, the pressed box keeping its caret. Still no redraw inside the leave.
2. **It replaces section 12's point 19 (the agents' reading, not a ruling):** a night wave turned SC, AVALON or BB by either door, the board's title list or a typed title, keeps its night, through a change of kind too; a flying title typed restores it; a flying title picked on the board sets night by the title picked. Before, one turned on the board and typed back by the very title it had came back a day wave and left the published day pending. To be told to him.

## 15. The reading rule, chosen: the second design (chat 567, 24 Dec 26). It wins over every section above on which time counts, whose it is and where a row is cut
**How it was chosen.** Fable's design missed the mark of section 13 by its point (5), so a fresh Opus made its own, blind. Both ran on hidden half A, seen by neither:

| Half A | everyday, of 100 | awkward, of 46 | silently later, or left with none where the default is later |
|---|---|---|---|
| the first build | 96 | 39 | 4 |
| Fable's design | 99 | 40 | 3 |
| Opus's design | 100 | 43 | 2 (`ALL BUT RU IN TIME 0930`, and with a third formation) |

It is also the smaller to hold: nine rules and one table of 11 faults, against 17 rules and 14 reaches. It misses point (5) on one shape, mended in the build (below); half B, unopened, then tests the build. **The design, whole:** `../briefs/2026-12-24-intime-design-opus.md`; the one not taken: `../briefs/2026-12-24-intime-design-fable.md`.
**The host's decisions on it:**
1. **His D504 stands** ("a token matching an actual formation callsign keeps its existing formation meaning, including in free-text remarks"): built with the design's switch `letter` that way, so `IN TIME 0900, VL TO DO WX` is VL's alone, as today. The score on half A is the same either way. The other way, everyone in at 09:00, is a question to him, one line to change.
2. **The nine rows of its section 6 change** and are told to him before "merge live": D4444's and D4445's own words ask for eight, and in the ninth 11:20 is RU's brief (D4458). The three of them on the "Silent still" lists were told to him as lines the app misreads, not as answers he chose. `VL IN TIME 0900 1000 RU IN TIME` was told with D4444 as leaving RU with the note; it now has RU in at 10:00.
3. **EXCEPT, BUT, LESS, NOT RU takes RU out** of a line for everyone; today RU alone gets the time. To be told to him.
4. **Mended in the build, each a line first seen failing:** `ALL BUT RU`; `0900 VL T/O AS PLANNED 1000 RU` (nobody in); `T/O REPORT 1240` (everyone in at take-off); `0900 1020 1155 1240 VL` (VL at 12:40). None may end later than typed without a note.
5. **The note on a left-over time is not built** until he answers: off, or only where the time passed over is earlier than the one used (both designers recommend that one). The prototype holds it.

**Built, and tried on hidden half B (24 Dec 26, 03:21; opened then for the first time):** everyday 96 of 100, awkward 44 of 46, none later than typed and none left out unseen; the first build on the same lines 96 and 41, with one later and two left out. The mark of section 13 is met. The six misses are on the safe side: two needless notes (`VL n RU in time 0930`, `4 SHIP VL / 2 SHIP RU IN TIME 0930`, both to be mended), two early (`VL IN TIME 0900 WITH RU AT 1000`, `VL, RU IN TIME 0910, 1010`), two given a time not meant (`RALLY 0930 VL IN TIME 0900`, `VL IN TIME 0915 USE RU LOCKERS`, the second by D504).

## 16. How the reader chooses (24 Dec 26, 04:30): wins over section 15 where they differ
A blind read of the build (`../briefs/2026-12-24-intime-blind-read-choosing.md`) found the shape right and the choosing wrong: the table counts untidiness and has no safe side. A fresh Fable found the cause and redesigned it (`../briefs/2026-12-24-intime-choosing-fable.md`; prototype `D:/raptor-work/567/choice/`, `mk.mjs` makes it from the project's files).

**The design:** the table still says how a line reads; three rules add the safe side (a remark never puts a man in later than a plain IN TIME; the whole wave's in-time stays the wave's; nearness alone never makes a man later than the wave), and ONE red note says when the app is not sure or passes over an earlier time. The note is a switch, OFF until he answers (the page, question 2).

**The scores, by the host.** The hidden lines are three halves by blind writers, 300 everyday and 139 awkward; half D is still sealed.

| | everyday right, of 300 | awkward right, of 139 | later or left out, unseen | needless note, everyday |
|---|---|---|---|---|
| today's build | 298 | 136 | none | none |
| the redesign, note off | 297 | 136 | none | none |
| the redesign, note on | 297 | 136 | none | 3 |
| the same, with the walk's signal (`lone`) in it, as it is to be built | 297 | 136 | none | 6 (and 8 of 139 awkward) |

On the 604 lines written to break it (the reader's 433, Fable's 171): later with no note 68 today, 41 with the rules, **5 with the note**; left out with no note 58, 45, **13**. So most of the gain is the NOTE, and that is his to decide.

**Corrected 04:33:** the first count of needless notes (3 of 300) was taken without `lone`; with it, 6 of 300. On the project's held lines it is 57 of 1,175 and on Fable's everyday lines 6 of 113 (its report, section 3). The page tells him "between 2 and 5 good lines in every 100".

**From the page's reviewer, for the build of the note:** a line that names the formation (`0900 VL BRIEF CANX`) may not be told "can't tell who the 09:00 is for": it needs its own words, which he is then told ("VL: no in-time. The app can't tell if the 09:00 on In-time line 1 is an in-time. Check the line." is suggested); with three times or more "has two times" is false ("has more than one time"). `VL TO DO WX, IN TIME 0900`, the same slip in the other order, stays VL's under question 1's A as worded: ask him if he takes A.

**Decided by the host:** the redesign is built, with the reader's two ready cures (its findings 4 and 8), the walk's signal (`lone`) as part of the same note, the BRIEF property's excuse tightened, and the cut's scraps tidied (a hanging `)`, EXCEPT). The close ways are kept inside the one search (the prototype reads every way in turn: too slow). One everyday line of the hidden half A gains an extra man by the new rules: found and mended without opening half D. Then hidden half D, a fresh blind read, what changed walked again.
**His first:** question 1 (a name only mentioned, D504), question 2 (the note; it narrows D4458's "no red note" for a line that may be only about a brief), the note's words. **Agent's reading, to tell him:** `VL IN TIME 0830. IN TIME 0900` puts everyone else in at 09:00 (D500).

**BUILT, 24 Dec 26, 05:16** (b374530e18 to 1b32fdfa01), the note off by `TELL_UNSURE` in `src/engine/reporting.ts`. The prototype's whole-wave rule was too wide (it took a formation's next step, `VL IN TIME 0900, RALLY 0930`, for everyone's in-time): it now asks for IN TIME, or ALL, EVERYONE, WAVE. Half D and the misses left: the evidence sheet, §The reads. **On his yes to question 2:** the switch, its heading in the warning list (`validate.ts` `WCODE`) and its line on the Logic page together, those two worded by Opus and reviewed by another (D4345).

## 17. His last answers (24 Dec 26, chat 571): win over every section above
His words: `../briefs/2026-12-23-intime-night-his-words.md`, last section. The rules: D4473 to D4477.
1. **D4473, built** (`intimeread.ts`, `jobOf` and `wavesOwn`): `IN TIME 0900, VL TO DO WX` and `VL TO DO WX, IN TIME 0900` are the whole wave's. It asks for: IN TIME said beside the time; every formation of that part of the line only given a job; one such time in the line (two, each beside a job, stay each formation's own). A job: words of work straight after the name (TO and a verb, DO, BRING, COLLECT and the like), or any words of its own past a stop from a time before it. Before the time a stop must part them. `VL BFM, IN TIME 0900` and `0900 IN TIME VL WX/NOTAMS` stay VL's.
2. **With it, two misses of hidden half D:** PLUS is a +, and a count of jets in brackets parts no names (`VL (4) + RU (2)`). No more single lines after these.
3. **D4474, built (chat 577; the switch `TELL_UNSURE` taken out, the note always on):** its heading (`validate.ts` `WCODE`) and its Logic line, both by Opus and reviewed by another (D4345). The words: `../briefs/2026-12-24-intime-unsure-words.md`. The two wordings he had not seen are on the page of point 6.
4. **D4475, built (chat 575; `.sa-checks`, 620 wide or less, `standbyflies.test.tsx`, `e2e/sched-phone.spec.ts`, both green on GitHub, 24 Dec):** the label under 640 wide or so, `ui/html.ts` and `ui/peek.ts` (`.satag`); "· FLIES" stays; a test names D4475.
5. **D4476 and D4477, built (chat 577; `LINE_NOTES` in `engine/reporting.ts`, `src/ui/intimehide.test.tsx`; Insights leaves the three out for everyone, a scheduler too, as one week has one count on every page, D478: the agent's reading), their pictures shown to him on 24 Dec 26:** View-only Sched's list, count and colour (`ui/html.ts` `dayWarnHTML`, about line 1306, and the day head's count, about 2900), the look back (`ui/board.ts` `boardWarnHTML` with `look`), the ⓘ window and Insights for a member; the red text (`reportNote`, `typingNote`, `refreshWaveReports`) reads the hides, which it does not today (seen on the board, walk C5's picture `R30-hidden-D`).
6. **D4478, built (chat 577; filtered in `HOOKS.hideNow` and `untouchedKept`; a load leaves such a hide as it is: the agent's reading) (answered 24 Dec 26, *"A"*):** on a published day, hiding one of the three is no pending change and leaves the sign-offs; every other hide still waits (D471), an in-time later than the brief among them. It goes live with D4476, never before it (the agent's reading). Where: `engine/publish.ts` `hidePending`, which the day's comparison, the pending list and the load's count all read, fed by `validate.ts` `HOOKS.hideNow`. A test: hide each of the three on a published day, nothing pending; hide a crew-rest line beside it, one pending. The question and its pictures: https://claude.ai/artifact/Vr8CbPhNMPj2UVWDuGUiCZ, drawn by `../../mock/2026-12-24-intime-hide-and-view/draw.mjs`. The four sign-off boxes are blank as soon as a day is published, so a hide does not drop them: it makes the day read "1 pending" and "Not yet signed", with Publish AL1 locked until four sign again.

## 18. Tied, or only spoken of (24 Dec 26, chat 577): wins over sections 15 to 17 where they differ
The blind read of the finished reader (`../briefs/2026-12-24-intime-blind-read-finished.md`) found men put in later than typed, or left out, with no note. D4473's job rule had failed its read, so a fresh Fable found the causes and redesigned it (D4340): `../briefs/2026-12-24-intime-redesign-tied-or-spoken-of.md`, whose work order (its section 3, changes D to K) is what is built. The host reproduced each finding (`D:/raptor-work/577/repro.txt`, `repro2.txt`) and scored the prototype itself (`cmp2.txt`): none of the 600 hidden lines moves, and each reproduced fault is cured or noted.

**The design in short.** A name is TIED to a time where it stands in the time's own part of the line, before it (`VL BFM IN TIME 0900`), after it with no words of its own (`IN TIME 0900 VL`), or alone in its part (`VL, IN TIME 0900`): that time is the formation's and no note is due. Where the line says the time is the wave's (IN TIME, REPORT, IN BY, ALL, EVERYONE) and only a name that is NOT tied makes it one formation's, the time stays as read and the "not sure" note speaks for each formation left with none. The list of work words is only a shortcut now: nothing is lost in silence where a word is not on it.

**Decided by the host:**
1. **Fable's question (`VL BFM, IN TIME 0900`: keep it VL's and give RU the note, or put everyone in?) is not put to him: D4474 answers it.** It is "a time that may be the in-time of a formation left with none", so RU gets the note and no time moves. The needless notes stay inside what he was told (27 of 1,066 lines, 2 to 5 in 100). To be told him at his look (the agent's reading).
2. **Change G needs words of its own.** Where another line gives the time, "In-time line 2 has two times" is false: that line has one. Shown to him before it goes live (D1625), with the hides' question.
3. **`IN TIME 0900 + SIM 1020 FOR RU`, and the same with WITH, are to be cured with change B** if the same rule covers them: a remark joined by a + or WITH is still a remark. They put RU in at 10:20 and say nothing.
4. **The cut's scraps** ([INTIME-WALK-SMALL-FINDS] 5) ride with this build.
5. **Left as known, listed in the tests:** `IN TIME 0900, DENTAL 0730 FOR VL` (VL early at 07:30); two times 12 hours or more apart; a line of more than 12 times, where the close ways are not weighed for the note.

**His answer of 24 Dec 26, about 12:35** (the page https://claude.ai/artifact/2xYttAyxnT6hZpG93QGGAd): *"yes, show the red note for the slip, the rest fine"*.
- **D4479, to build with the next change to the reader:** every time typed and not read takes words of its own, "the app can’t read the time on In-time line 2. Type a time like 09:00.", in both branches of `lineNotes` (`engine/reporting.ts`): the one told at once (`p.malformed`) and the one that waits (`RU 07:0`, `RU IN TIME 10AM`, `O900`, `10 00`, `7PM`, `10 RU IN TIME`), else a slip there stays hidden behind the note hidden on `TBC`. A number that is no try at a time (`RU IN TIME 2 SHIPS`), `TBC` and a line with no time keep "no in-time found". When each shows does not change. Failing tests first, one of them the hide on `TBC` and then the slip.
- **D4466:** `VL BFM, IN TIME 0900` and `VL SETTING UP, IN TIME 0900` keep VL and give RU the note; it was point 1 above, the agent's reading, and is now his. The words of point 2 are passed as drawn.

## 19. Prove it plain (24 Dec 26, chat 577): wins over sections 15 to 18 where they differ
The second blind read (`../briefs/2026-12-24-intime-blind-read-second.md`) found the design right and the build not ready: an everyday line that swaps two men's times in silence, and shapes nobody had listed, silent too. A second fresh Fable found why it kept coming back (D4340): each round listed where the note must speak, and silence was whatever was left. Its report and work order (its section 3, letters A to H): `../briefs/2026-12-24-intime-redesign-prove-it-plain.md`. The host scored it on the 600 hidden lines (no change, none later or left out unseen: `D:/raptor-work/577/cmp-fable2.txt`) and on its own (`host7.txt`).

**The design in short.** A line may stay silent only where its shape proves it plain: the formation's name and its time in one stretch, nothing between them that could be another time or another man's. Not proven, the formations it touches are told of the earlier time, or that the app can't tell who a time is for. A name with only a job, between two stops, wants no time and never takes another formation's. A row is cut only where every time in it is plain, so a cut loses no doubt; the doubt is never stored, only worked out from the text.

**Decided by the host:**
1. Built as designed, letters A to H, by a fresh Opus (brief: `D:/raptor-work/577/build2-brief.md`). The sixteen pinned lines that gain the note (its section 5) are allowed by D4474: each has an earlier time than the one used, or leaves a formation with none. No in-time moves.
2. Beside it, to be cured or told: the job line with no comma at all, a word in brackets after the time, `0900RU` with no space.
3. **ANSWERED 24 Dec 26, A, yes: D4467** (its row has the test for when the note shows: the same words on a line of their own would put the formation in at the later time). Built after letters A to H, as a change of its own; the Logic page's line for this note changes with it. **His question, as put to him** (its section 10): on one line, `IN TIME 0900, RU ACM 1000` puts RU in at 09:00 and says nothing, where on two lines RU is in at 10:00 with the note. Should the note speak of a LATER time beside the formation's own name too? D4474 has it speak only of an earlier one. Recommended: yes.
4. The third blind read attacks `beside` (the test of plain) first.

## 20. The third blind read, and the bar for being done (24 Dec 26, chat 577)
The third blind read (`../briefs/2026-12-24-intime-blind-read-third.md`) broke section 19's claim: everyday lines still silent and wrong, one family (times and names parted by dashes) new in that build. The reader judged each piece after dividing the line, so a word given to the wrong time left both pieces looking plain, and the cut then saved them apart. A fresh Fable has the cause and the redesign (D4340); what it finds goes below.

**The bar, set by the host before the redesign, so that being done is a count and not a feeling.** Measured on lines nobody working on the reader has seen (`D:/raptor-work/577-sealed3/`, E for the build, F for the end):
- everyday lines: none later than typed or left out in silence; at most 1 in 100 earlier in silence; needless notes within 5 in 100 (he was told 3 to 5), and the lines that give each formation a mission counted apart;
- odd lines: at most 1 in 100 later or left out in silence;
- if the two cannot both be met, the choice goes to him as numbers.

**The third redesign, and what the host decided** (`../briefs/2026-12-24-intime-redesign-third.md`). The cause: the test of plain asks its questions of the reader's own division, so a word given to the wrong time makes both halves look plain. Two ways were built as prototypes and scored:

| | needless notes, third reader's 242 everyday lines | later or left out in silence, 23,760 plain lines | hidden set E, 150 everyday lines |
|---|---|---|---|
| as it was | 8 | 198 | 150 right |
| five small mends to the reader | 8 | 72 | 150 right |
| the mends and a second judge that may overrule | 8 | 0 | 149, a due note lost; two more lost on odd lines |
| silent only where a second judge calls the whole line plain | 58 | 0 | not run |

**Built: the mends** (letters R1 to R6), with the items the prototype left: two named men and one time after them, nobody left out in silence, the activity before the name, the two kinds the rule's check found, one note a man. **Not built: the second judge.** Its strict form notes one ordinary line in four; its loose one takes away notes that are due, and it would be a second reader to keep.

**Built and measured (24 Dec 26, evening).** On hidden set E: everyday 150 of 150 right, mission lines 37 right and 3 needlessly noted, nobody later or left out in silence on any of the 265. The fourth blind read (`../briefs/2026-12-24-intime-blind-read-fourth.md`): the design right; 306 everyday lines written before it opened the code, none later or left out in silence, 0.7 in 100 early in silence, 1 needless note in 288. Eight small holes, each a place that excuses a name from the note: cured in one last round, or told, or listed in `STILL`. The bar being met, the walk follows and no fifth blind read.

**Done (24 Dec 26, night).** The eight findings cured or listed (`../briefs/2026-12-24-intime-build-fourth.md`). On the second hidden set, F, opened once for this: everyday 148 of 150 fully right and the other two right in their times, mission lines 40 of 40, nobody later or left out in silence on any of the 265 lines; 4 odd lines early in silence. The bar is met. What is known wrong: the list `STILL` and that report's "Still wrong".
