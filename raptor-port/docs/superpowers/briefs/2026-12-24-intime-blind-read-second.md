**Blind read of the In-time reader at `3b0efdace6`. Fresh Opus 5.6, high thinking. Nothing in the project was changed.**

# Verdict on the design: RIGHT, but this build is not ready to go live

**Why right.**
- Giving each time its own words, one table of faults, the safe side and one note is the correct shape.
- The new code beats the old on every score below.
- In a copy, five small changes cured almost everything I found. They moved no in-time on the project's 2,024 pinned lines, and 4 of those lines gained a note.

**Why not ready.**
- The idea of "tied, or only spoken of" is asked only of the wave's own time.
- The sharing step does not know a job. The note does not ask it of a formation's own time. The cut throws the doubt away.
- Finding 1 is an everyday line that swaps two men's in-times with no note.

# Findings, worst first

VL's take-off is 12:40, RU's 13:40, TG's 14:40. Answers are in that order. "‖" means another box.

**1. HIGH. The wave's time, one formation's time, then another's job on one row: the two are swapped, no note.** (The old code does it too.)
- `IN TIME 0900, RU 1000, VL TO DO WX` gives VL 10:00 and RU 09:00. It should be VL 09:00 and RU 10:00. The box saves it as `IN TIME 09:00, RU` and `10:00, VL TO DO WX`.
- The same happens with:
  - `IN TIME 0900. RU IN TIME 1000. VL TO DO WX/NOTAMS`
  - `IN TIME 0900, VL 0830 WX, RU LINEUP`
  - `IN TIME 0900. TG 1100. VL WX, RU NOTAMS` (VL and RU in at 11:00)
  - night waves: `IN TIME 2230, RU 0010, VL TO DO WX` puts VL in at 00:10
- `TG 1100, REST 0900, RU TO DO WX` leaves VL with no in-time and no note.
- On generated lines of this shape, 882 of 900 on one row put VL in later unseen; in the other 18 RU was early instead. The same words on separate rows or in separate boxes are always right. Putting the job before RU's time is also right.
- **Cause:** `shareOne` in `intimeread.ts` charges 3 points (`FAULTS.loose`) for a name left with no time, even one that only has a job. The swapped way costs 2. `doubts` then finds nothing, because `unsure` and `tied` are asked only where the time says it is the wave's.
- **Cure, tried:** a name whose own part of the line, between stops, holds only the name and words wants no time. It costs nothing and takes no other formation's time where the line gives the wave one. No list of words is needed. It moved none of the 2,024 pinned lines.
- **What the cure leaves:**
  - A harmless extra note on about 14 of my everyday lines, because the row is no longer cut.
  - `1000 RU` (time before the name) is still wrong on generated lines.
  - `0900 ALL. 1100 TG. RU TO DO WX` still puts RU in at 11:00.
- **So also:** ask `tied` of every formation's time, and note where it fails and the row has an earlier time.

**2. HIGH, and new in this build. A man on the first time's list is moved to the next formation's later time, no note.**
- `0900 VL, RU ON WX 1000 TG` gives RU 10:00. The old code gave 09:00. The same with `RU LINEUP`, `RU BRING NVG`, and `IN TIME 0900 VL, RU TO DO WX 1000 TG`.
- **Cause:** `endsList` gives the last name on a list the next time, even where another name stands straight after that time.
- **Cure (not tried):** `endsList` should not apply where a different name follows that time with nothing between. The third change under finding 3 puts the note back.

**3. HIGH. The cut loses the note.**
- Read whole, finding 2's row has the right note: "The app uses 10:00, not 09:00". `pieces` cuts it, each half looks plain, and the note is gone.
- New in this build: `1000 RU. VL WX/NOTAMS. IN TIME 0900` now puts VL in at 10:00 unseen, where the old code had 09:00. Of 900 generated lines of that shape on one row, the old code had all right. The new has 30 later unseen and 78 noted.
- Across the project's lists and mine, the cut drops a "not sure" note on 66 lines. Most of those answers are right. About ten are wrong, among them `IN TIME 0900 VL AND RU 1000`, which is in `STILL`.
- **Cure, tried:** do not cut a row where a man's time has words of its own (`aside`) and `doubts` holds an earlier time for him. It adds a note to two pinned lines.

**4. MEDIUM. A listed job word after the time switches the note off.**
- `IN TIME 0900 ‖ RU 1130 COLLECT NVG` puts RU in at 11:30, no note. `RU NVG FITTING 1100` is noted.
- Also silent: `1200 TO MEET OC`, `1100 TO SET UP TV`, `1130 CHECK NVG`, `1100H RU COLLECT NVG`.
- **Cause:** `!JOB.test(…)` in `aside`. A word being on the list makes the line less safe.
- **Cure, tried:** drop that exception. Two pinned lines gain a note.

**5. MEDIUM. A name after WITH, BY, TO, FROM, MEETING or ESCORT takes the time, no note.**
- `IN TIME 0900 ‖ LUNCH WITH RU 1130` gives RU 11:30. So do `SIM WITH RU 1100`, `HANDOVER TO RU 1100`, `TOUR BY VL 1100`, `PHOTO WITH VL AND RU 1130`. LUNCH and SIM are already on the list meant to stop this.
- **Cause:** `aside` and `remark` ask only for a name of its own (`own.length`, `r.named`), and these count as guests.
- **Cure, tried:** ask it of whoever the time goes to. No pinned line changed.

**6. MEDIUM. The words that say how a man comes (`COMES`) hide what the time is for.**
- `IN TIME 0900 ‖ RU AFTER LUNCH 1300 ACADEMICS` gives RU 13:00, no note. On one row this is new: the old code had 09:00.
- Also `RU AFTER ACM 1130 DEBRIEF`, `RU FROM 1100 IN SIM`, `RU MOVED TO 1100 SIM SLOT`, `RU COMES BACK 1300`.
- `RU AFTER VL 1000` puts VL in at 10:00 too, no note.
- **Cure, tried in part:** not `COMES` where another word follows the time. It cures the ACADEMICS, DEBRIEF and SIM SLOT lines. `FROM 1100 IN SIM`, `COMES BACK` and `AFTER VL` stay. No pinned line changed.

**7. LOW. Two notes for one man from one typed row, and a scrap line.**
- `VL WX, RU NOTAMS, IN TIME 0900` is saved as `VL` and `WX, RU NOTAMS, IN TIME 09:00`. VL gets "can't tell who the 09:00 … is for" and "no in-time found on In-time line 1".
- **Cure:** never cut off a piece that has no time and no IN TIME. This is an everyday line, and D4473 wants everyone in at 09:00.

**8. LOW. Notes that say too much, or the wrong time.**
- `IN TIME 0930 ‖ IN TIME 0900 ‖ RU ACM 1000` tells RU twice, once about a 09:30 nobody uses. Compare only with the wave time that counts.
- `VL IN TIME 0300 CHANGED TO 0200` gives VL two notes on one line, both true.
- `IN TIME 0900 RU 0915 WX` asks VL about the 09:15, not the 09:00.

**9. LOW. Others, the same on the old code.**
- `IN TIME 0900 - 1000 RU` is read as a stretch: RU 09:00, VL none, no note.
- `RU CREW REST TILL 1000` under the wave's 09:00 leaves RU at 09:00 with no note, which can invent a short rest.
- `VL IN TIME 0900RU 1000` gives RU no in-time, and only VL is told.

# Score of my lines

There are 595, each with its answer written before it was run.

| | right | noted | early unseen | later unseen | left out unseen |
|---|---|---|---|---|---|
| **First set, 162 everyday: old** | 141 | 2 | 3 | 6 | 10 |
| **First set: new** | **156** | 4 | 2 | **0** | **0** |
| **All 320 everyday: old** | 256 | 12 | 6 | 32 | 14 |
| **All 320 everyday: new** | **273** | 18 | 5 | **21** | **3** |
| **275 odd: old** | 138 | 15 | 10 | 98 | 14 |
| **275 odd: new** | **160** | 65 | 10 | **39** | **1** |

- The first set is the fair sample. I wrote the second and third to chase the weak spots, so their rates are not everyday rates.
- A line whose only harm is an early time is counted there, by hand, for five lines the script called "left out".
- With all five trial changes: later unseen falls from 21 to 1 (everyday) and from 39 to 4 (odd).
- Generated lines, 11,004: later unseen 1,746 old and 1,776 new, nearly all finding 1.

**Every unseen miss, new code**
- **Everyday, later (21):**
  - 17 of finding 1's shape or its close kin, one of them `RU 1000, VL TO DO WX, REST IN 0900`
  - 2 of finding 2
  - 3 of finding 5, less the overlap: `LUNCH WITH`, `SIM WITH`, `HANDOVER TO RU`
  - The exact list is in `outall.txt`; treat this split as approximate and the total of 21 as counted.
- **Everyday, left out (3):** `ALL IN TIME 0900 EXCEPT TG 1100. RU TO DO WX` (TG), `TG 1100, REST 0900, RU TO DO WX` (VL), `TG IN TIME 1100. ALL OTHERS 0900. RU TO DO WX` (VL).
- **Everyday, early (5):** `RU TO FOLLOW`; `RU 1 HR LATER` (known); `VL 0900, RU 1000, TG TO DO WX` (D504); `VL IN TIME 0900 ‖ LUNCH 1130`; `IN TIME 0900, RU ACM 1000` (known).
- **Odd, later (39):** findings 1, 2, 4, 5 and 6 only.
- **Odd, left out (1):** `VL IN TIME 0900RU 1000`.
- **Odd, early (10):** two TILL lines, `RU MIN REST 1015`, `TG LATER`, `TG SIM 1100` after RU's time, `VL (T/O 1240) 0900…` (known), `VL 2000 RU TAKEOFF 0030`, `RU SIM FIRST THEN IN AT 1030`, `RU 1 HOUR AFTER`, `IN TIME 0900 RU 0915 WX`.

**Worse than the old code**
- **Wrong now, right before:** the four lines of finding 2; `IN TIME 0900, RU AFTER LUNCH 1300 ACADEMICS`; `1000 RU, VL LINEUP CARDS, IN TIME 0900` (VL now 10:00, noted); and with full stops, `1000 RU. VL WX/NOTAMS. IN TIME 0900` (unseen).
- **Right, but now noted needlessly:** `RU 1000 DUE MEDICAL`, `RU 1000 AFTER SIM` (three lines), `RU COMING FROM TENGAH 1000`, `RU TO JOIN AT 1000`, `RU ON SIM TILL 1000, IN TIME 1030`.

# The "not sure" note
- **Needless on everyday lines:** 2 of 162 in the fair set, and 10 of 320 in all (about 3 in 100). That is inside the 2 to 5 he was told.
- `RU AFTER SIM 1000` is silent and `RU 1000 AFTER SIM` is noted. Reading AFTER and DUE straight after the time as "how he comes" would spare that one.
- "Two" and "more than one" were true wherever I looked.
- **Two notes for one man and one line:** 3 of 2,619 lines, each a "not sure" with an "8 hours" note. One typed row giving one man two notes: 8 lines (finding 7).

# Where an answer still hangs on a word list
- **Safe when a word is missing:** `NOUN` (SIM, LUNCH and the like). The line gets the note.
- **Unsafe when a word is ON the list:** `JOB` after the time, `COMES`, and the WITH/BY/TO list. Being listed is what silences the note (findings 4, 5, 6).
- **Silent and early:** TILL and UNTIL (finding 9).

# What rests on the reader
- **Callers:** crew rest, OIL, the wave header, the sort, the notes and the bold all use the one reader. I found no second reading.
- **Second save:** no line changed on being saved again, and the cut moved no in-time, over 2,619 lines.
- **Bold twice:** none now. The old code had 4.
- **Speed:** a day of 18 lines takes 1.0 ms on first draw (was 2.1) and 0.2 ms drawn again (was 1.0). A pasted 60-time line takes 61 ms (was 125), and a 300-time one 0.73 s once (was 1.5 s). Thousands of spaces, brackets or figures stay under 50 ms.

# Tests
- **`intimerule.test.ts`** is unchanged. **`intimeshare.test.ts`** lost no line and no check was loosened.
- **Answers that changed:**
  - 13 gained the "not sure" note with the in-time unmoved, such as `VL BFM, IN TIME 0900`. That is right, and D4474 allows it.
  - Two in `STILL` changed. `IN TIME 0900, WX 0930 VL` is better. `… 1000 RU + BIRDS 1030` went from RU 10:30 with a note to RU 09:00 with none; 10:00 is wanted, so it is now early and silent.
- **Two new pins hold finding 4 in place:** `0900H: IN TIME, 1000H: RU BRING NVG` and `ALL IN 0900 AND 1000 RU TO DO WX`, both pinned with no note.
- **Gaps:**
  - No pinned line has the wave's time, a formation's own time and another's job on one row.
  - Nothing checks that a cut row keeps the note it had whole.
  - The "never both notes" test compares one saved line, so it misses finding 7.

# Not checked
- The running app: the box as it is typed in, the red text on screen, hiding a note, publishing.
- OIL and crew-rest totals. I checked only that they use this reader.
- The "8 hours" note beyond a few lines, and cancelled formations.
- The project's own test suite, as the brief said.
- The trial changes are proof the cures work, not finished code.

**Files, in `D:/raptor-work/577/read2/`:** `all.txt` (my lines), `outall.txt` (each result, old and new), `gen.mjs` and `gen.txt` (generated lines), `cutnote.mjs` and `cut.txt` (lost notes, second save, bold), `mkproto.mjs` and `mkproto2.mjs` (the trial cures), `speed.mjs`.
