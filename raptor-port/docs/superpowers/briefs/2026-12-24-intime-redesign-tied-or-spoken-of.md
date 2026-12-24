# The In-time reader's silent faults: cause and redesign (Fable, chat 577, 24 Dec 26)

Thinking level: high. Nothing in the project was changed, no commit, no helper, no browser, no project test suite. Everything is in `D:/raptor-work/577/fable/`. It took well over the 45 minutes asked.

## 1. The cause

There is not one bug. The reader has four places where a formation can be carried away from the line's plain in-time and nothing says so:

1. **Whose a time is hangs on a list of work words.** A name with unknown words beside it silently makes the wave's time that one formation's. A name only spoken of (BY, FROM, WITH) narrows it the same way.
2. **A list of names can be cut anywhere for free**, and a remark's time (`SIM 1020`) may then own the second name. Worse, the safe-side step (`remark()`) takes a whole other way for one formation's sake even where another formation ends later in it. That is why `IN TIME 0900 VL AND RU SIM 1020` stayed wrong after the reader's cure.
3. **Clocks are compared as bare numbers** in ten places, so past midnight the safe side and the note turn round.
4. **The note is only asked of lines that give the formation its time**, and it offers a brief's or a step's time as a "maybe in-time" whenever the line names the formation.

## 2. The design: tied, or only spoken of

**The job rule (finding 4).** No structure tells `VL BFM, IN TIME 0900` (VL's own) from `VL SETTING UP, IN TIME 0900` (a job). The project's own lists want `IN TIME 0900 VL GYM 1100` and `VL CREW REST 2100, IN TIME 0900` as VL's alone; the blind reader wants the same shapes with job words as the wave's. So the design is:

- **Tied** means the name stands in the time's own part of the line, before it (`VL BFM IN TIME 0900`), or after it with no words of its own (`IN TIME 0900 VL`, `0900 VL`), or alone in its part (`VL, IN TIME 0900`). These stay that formation's, with no note. `0900 VL TO DO WX` stays VL's: the line does not say the wave's time.
- **The times stay as built.** The work-word list remains as a shortcut that makes known jobs the wave's. Nothing hangs on it any more.
- **Where the time is said as the wave's is (IN TIME, REPORT, IN BY, ALL, EVERYONE) and only an untied name makes it one formation's, the note speaks** for every formation left with no in-time from any line. It uses the words he has seen: "RU: no in-time. The app can't tell who the 09:00 on In-time line 1 is for. Check the line."
- **The safe side for the time is the wave's.** It is taken only where structure decides: ALL said beside the time, a name spoken of by BY, FROM or WITH with no owner, and known job words.

**The rest, each one rule:**
- A remark's time never puts a formation in later than the wave's own in-time, on the same line or another.
- A list of names is cut only before a name with a time of its own beside it. So AND, &, + and commas hold a group, and `0900 VL, RU 1000` is still two.
- A word goes with the time straight after it, not with one across a stop.
- Of two ways that move one formation alike, the one where nobody else is later wins.
- One compare of two clocks, round the clock.
- A row break is a stop.
- One place is bold once.
- The note asks every line that names the formation.
- A time plainly a brief's or a step's is never offered as a maybe in-time.

## 3. Work order for the builder

Every change is in `D:/raptor-work/577/fable/mk.mjs` by letter, as exact old text and new text. `node mk.mjs` rebuilds the prototype from the untouched copy. The diff is `D:/raptor-work/577/fable/proto.diff` (249 lines, the two engine files only). **It was never type-checked**: the bundler strips types.

| | Change and place | Failing line first |
|---|---|---|
| D | `intimeread.ts`: `timesOf`, `choose` (the sort and compare), `waved`, `remark`, `doubts` all ask `later()`. `reporting.ts` `lineNotes`: `loose` through `day0` with a 12-hour limit. This is the reader's cure 3 whole, plus the sort. | VL 01:30, RU 02:30: `IN TIME 2200, VL TO SET UP BY 0015` gives VL 00:15 |
| A3 | `wavesOwn`: IN TIME, a REPORT word, or ALL/EVERYONE in the time's own part (new `allSaid`) says the wave's time. | `ALL IN 0900, VL TO DO WX` leaves RU out |
| A2 | `Piece` gets `spoke`. In `readingsOf`, a name spoken of by BY, FROM, WITH adds to an owner (D504) but never narrows a time with no owner. | `IN TIME 0900. WX/NOTAMS BY VL` leaves RU out |
| N | `Reading.unsure` in `readingsOf` (new `ownWords`, `wordsBefore`, `tiedTo`); `doubts` offers that time to each formation left with none, before its early return. | `VL SETTING UP, IN TIME 0900`: RU out, no note |
| B | `Reading.remark`; `choose`'s last step also moves a named reading that is only a remark's. | `IN TIME 0900, SIM 1020 FOR RU` gives RU 10:20 |
| C | `shareOne` `part()`: new fault `list:4` for a cut inside a list before a name with no time beside it; one `apart` where a word is left across a stop from the time straight after it. | `IN TIME 0900 VL AND RU, SIM 1020`; `IN TIME 0900 VL AND RU. TG IN TIME 1100` |
| C | `remark()`: `fuller` also prefers the way where nobody else is later. | `IN TIME 0900 VL AND RU SIM 1020` gives RU 10:20 |
| E | `reportingLinesTyped`: a row that says IN TIME and names nobody opens its own line where "above, comma, this row" would be the wave's or unsure. This is the reader's cure 2, widened. | rows `VL ORGANISES TRANSPORT` / `IN TIME 0900` leave RU out |
| F | `readLine`: a reading that takes another's time carries no place of its own. | `IN TIME 0900, VL BRIEF 1020, IN TIME 1000` is bold twice |
| G | `lineNotes`: still ask a line that names the formation and gives nobody a time (the reader's cure 4). | box 1 `IN TIME 1000`, box 2 `0900 VL BRIEF CANX`: no note |
| H | `doubts`: a time is offered to a named formation only if not plainly an event's: the word straight before it, or straight after it with nothing said of it (new `PLAIN_AFTER`). | `BRIEF 1020, STEP 1155, VL IN TIME` and `VL IN TIME 0900, RU IN TIME TBC, 1020 BRIEF, 1155 STEP` must give "no in-time found" |
| I | `lineNotes`: no "not sure" for a man whose line has a time tried and not read. The half-typed note is told at once and alone (D4462). | `RU SIM 0830, IN TIME 10:0` |
| J | `doubts` kept by text and callsigns, as `readings` is. Past 12 times (`PAGE`) the close ways are not weighed for the note. | speed, below |
| K | `ReportingLine.remark`; `resolveReporting` `scope()`: where all a formation's own readings are remarks, the wave's in-time counts too and the earliest wins. | rows `IN TIME 0900` / `RU SIM 1020` give RU 10:20 |

**The reader's cures, judged:**
- Cure 1 was a patch: three shapes stayed open. The causes are C and `fuller`. `sure()` in `doubts` needs no change.
- Cures 2, 3 and 4 are at the cause and are kept.
- Finding 6: the cause is `choose` handing the wave's place to a second reading. It is cured in `readLine`. I counted places, not the drawing code.
- Finding 8: the doubled note beside a half-typed time is cured (I). The two notes about one 09:00 in `VL IN TIME 1000 CHANGED TO 0900` are not.

## 4. Scores, before and after

"Unseen" means later than typed, or left out, with no note. Missing notes count as left out.

| Set | Lines | Right | Noted | Later unseen | Left out unseen |
|---|---|---|---|---|---|
| Reader, everyday | 146 | 142 → 144 | 2 → 2 | 1 → 0 | 1 → 0 |
| Reader, odd | 90 | 64 → 67 | 15 → 21 | 1 → 0 | 9 → 0 |
| Reader, hunting | 131 | 48 → 93 | 16 → 30 | 25 → 2 | 36 → 0 |
| Mine (wants written first; 44 are jobs in words no list holds) | 91 | 50 → 74 | 4 → 14 | 12 → 0 | 19 → 0 |

- **The project's lists** (1,660 lines outside "still wrong", the `intimerule` lists, and 295 lines tested one by one): no in-time moved.
- **Night**, every clock moved 14½ hours, 2,032 lines: later or lost in silence 39 → 0; note lost 45 → 1. That one is the shifting script's own slip (a time after a slash is not moved). At 6 hours: 0 and 2, both the same slip.
- **Needless notes:** the project's READER and MINE lists 25 → 27 of 1,066, about 2.5 in 100. The reader's everyday lines 0 of 146. Mine 1 of 91.
- **Bold twice:** 2 lines → 0. Both notes for one man and line: 0.
- **A second save:** 2,272 lines cut no line again and moved no time.
- **Speed** (a shared PC, so noisy):
  - An ordinary week: 7.3 ms each asking → 0.4 to 0.8 ms after the first.
  - A pasted line of 2,000 characters: 0.2 to 0.3 s at every asking → the same once, then under 1 ms.
  - 8,000 characters: 1.7 to 2.0 s at every asking → 1.3 to 2.2 s once, then 3 ms.

## 5. Every answer that changes

**Times on pinned lines:** two, both in "still wrong":
- `IN TIME 0900, WX 0930 VL`: 0930 0900 → 0900 0900 (wanted 0900 -).
- `IN TIME 0900 VL + WX 0930, IN TIME 1000 RU + BIRDS 1030`: 0900 1030 with a note → 0900 0900 with none (wanted 0900 1000). RU is now early, not late.

**Times not pinned:**
- Rows `VL WX/NOTAMS` over `IN TIME 0900`: was one line, VL alone and silent; now two lines, everyone 09:00 (D4318, D4473).
- 99 lines of the reader's and mine change, all to the earlier or fuller answer. 70 match their written want. The full list is `D:/raptor-work/577/fable/cmp-all.txt`.

**Notes on lines whose times stay:**
- "No in-time found" in place of "not sure": the two lines in H.
- Now with RU's "can't tell who" note (VL's for the RU line):
  - `VL T/O AS PLANNED, IN TIME 0900`
  - `VL CREW REST TILL 0900, IN TIME 0930`
  - `VL CREW REST 2100, IN TIME 0900`
  - `IN TIME 0900 VL GYM 1100` (in two lists)
  - `IN TIME 0900, REST 12HRS FOR VL`
  - `IN TIME 0900 VL DOORS 1200`, `VL TAXI 1220`, `VL LAND 1400`
  - `IN TIME 0900 RU SIM 1000`
  - from the one-by-one tests: `0900 IN TIME VL WX/NOTAMS`, `VL WX/NOTAMS, IN TIME 0900`, `VL BFM, IN TIME 0900`
  - TG in `VL TO DO WX, IN TIME 0900. RU TO DO NOTAMS, IN TIME 1000` with three formations

## 6. Still wrong after it

- `IN TIME 0900 + SIM 1020 FOR RU` and `IN TIME 0900 WITH SIM 1020 FOR RU` give RU 10:20 with no note. The remark's word is joined to the wave's time by + or WITH, not a stop.
- Jobs in unknown words are noted, not read: 14 of my 91 and 30 of the reader's hunting set stay "noted".
- `0900 VL SETTING UP` (no IN TIME) is VL's alone with no note, as told to him.
- `IN TIME 0900, DENTAL 0730 FOR VL` puts VL in at 07:30 with no note.
- `IN TIME 0900 VL (4), RU (2). TG (2) 1100` puts TG in at 09:00: a count of jets breaks the tie in C.
- The cut's scraps (finding 9) are untouched: `VL X4 + RU X2 IN TIME 0900` and `VL BFM, RU ACM IN TIME 0900` still leave VL out, with a note.
- Two times 12 hours or more apart cannot be put in order by `later`.
- A pasted page still costs a second or two, once.
- Finding 5's `crewrest-ui` count was not looked at.

## 7. Not checked

- The running app, any screen, and the drawing and fold code of finding 6.
- The sort, OIL and crew rest, beyond what `resolveReporting` gives.
- A typecheck or the project's tests on the prototype.
- The re-pinned marks: my lists are those at `6808d7631a`.

## 8. His to decide

One question, with my recommendation built into the prototype:

**"You type `VL BFM, IN TIME 0900` and nothing for RU. The app cannot tell this from `VL SETTING UP, IN TIME 0900`. Should it (A) keep 09:00 for VL alone and give RU a red note, "can't tell who the 09:00 is for", or (B) put everyone in at 09:00 with no note?"**

- I recommend A. No answer he has seen moves, and about 2 or 3 good lines in 100 get the note.
- B would move about 20 lines of the lists from VL alone to everyone.
- Either way `0900 IN TIME VL WX/NOTAMS` falls under the same choice. Under A it gets RU's note.