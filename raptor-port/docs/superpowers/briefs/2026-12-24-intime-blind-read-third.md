# Third blind read of the In-time reader, commit aca280cd97 (thinking level: high, as briefed)

## Verdict on the design
**The idea is right: silence only where the line's shape proves it plain. The build is not ready, because the claim is broken.** I found everyday lines that are silent and wrong. One family is new in this commit and was right in the older code.

All the holes share one cause. `beside` judges the name and time only after the line has been divided. When the division gives a word to the wrong time, or the cut saves the halves as separate lines, each half then looks plain. The proof has to look at the whole typed line: "is there any word, or any other time, in this name's own part that the reading gave away?"

Two of the holes each close with a one-condition change. I tried both in my own copy: all 2,181 pinned list lines keep their answers. Finding 4 also needs a rule: a name on the line that ends without a time from that line must be told.

**Where an answer still hangs on a word list**
- `NOUN` decides note or no note, and also whether RU keeps the wave's time (`RU SIM 1020`).
- `EVENT`/`ROOM` knows BRIEFING ROOM but not BRIEF ROOM. A missing word there leaves men out in silence (finding 5).
- `GUEST`: `MEETING VL 1100` is silent, while `INTEL UPDATE VL 1100` moves VL.
- `JOB`/`COMES`: a word not on these lists is normally told, as intended.

## Findings, worst first
Take-offs are VL 12:40, RU 13:40, TG 14:40.

**1. NEW IN THIS COMMIT: "time - name" with no comma swaps two men's times, silent.** Likelihood: high, for anyone who writes with dashes.

| Line | Now | Older code |
|---|---|---|
| `IN TIME 0900 - VL 1000 - RU` | VL 10:00, RU 09:00, no note | right |
| `IN TIME: 0900 - VL / 1000 - RU` | the same swap, no note | right |
| `IN TIME 0900 - VL 1000 - RU 1100 - TG` | 10:00, 11:00, 09:00, no note | right |
| `0900 - VL AND RU 1000 - TG` (also `&`, or `VL, RU`) | RU 10:00, no note, saved as `09:00 - VL` + `RU 10:00 - TG` | right |
| `1100 - VL BFM 1000 - RU ACM` | swapped, no note | right |
| `0900 - VL 1000 - RU 1100 - TG` | RU 11:00, told | right |
| `0900 - VL BFM 1000 - RU ACM` | swapped, only VL told | right |

- It happens at night too: `IN TIME 2200 - VL 2300 - RU`, take-offs 01:30 and 02:30.
- **Size:** in a matrix of 23,760 plain lines (13 ways to write a name and its time), this commit makes 402 wrong that the older code had right. Every one is this dash style.
- **Cause:** `intimeread.ts` line 605, `post.stops>0&&hisTime(...)`. A dash counts as half a stop, so it triggers the 4-point fault and 10:00 is held to be VL's. The note stays silent because `beside`'s look past the time (line 879, `next`) stops at the dash and never sees RU.
- **Cure:** use `post.stops>=1`. Tried: every line in the table comes right except the BFM/ACM ones after IN TIME, no pin moves, and 402 falls to 96 (72 lines still silent). `beside` must also look past a tying dash, for lines such as `IN TIME 1100 - VL BFM 1000 - RU ACM`.

**2. The activity typed BEFORE the name puts him in at the activity's time, silent.** Likelihood: high. Same in the older code.
- `IN TIME 0900. SIM RU 1000`: RU in at 10:00, no note. It is saved as `IN TIME 09:00. SIM` + `RU 10:00`, so his words are torn apart and the proof is gone.
- The same for `NVG FITTING RU 1000`, `PHOTO VL 0945`, `LUNCH RU 1130`, `MEDICAL FOR VL AT 1000`, `DUTY RU 1000-1100`, `SIM: VL 1000, RU 1100`, `(SIM RU 1000)` and `+ SIM RU 1000`.
- With a comma, full stop, `;`, `/`, `-` or `+` between, every one of my 1,680 generated lines of this shape was later and silent.
- `RU SIM 1000`, `SIM 1000 RU` and `PHOTO 0945 VL` are handled. Only this order was not thought of. D4474 asks for the note.
- **Cause:** `partsWord` (lines 556–558) asks that only small words follow the cut. A name follows here, so leaving "SIM" with 09:00 costs nothing.
- **Cure:** let a name follow too (`x.k==='small'||x.k==='name'`). Tried with cure 1: `SIM RU` then keeps 09:00, `NVG FITTING RU` is told, no pin moves, and later-and-silent in that matrix falls from 1,710 to 270.
- **Still open after it:** no stop at all (`IN TIME 0900 SIM RU 1000`), and a list (`IN TIME 0900 || SIM VL 1000, RU 1100` has RU at 11:00, silent).

**3. `IN TIME 0900 RU 1000 WX/NOTAMS`: VL has NO in-time, silent, and RU is in at 09:00.** Likelihood: high. Same in the older code.
- `IN TIME 0900 RU 1000` alone is right. Any word after the 10:00 with no stop breaks it: BFM, FOR WX, TO DO WX, SIM, DUE SIM, AFTER SIM, GYM FIRST, + WX/NOTAMS.
- With three formations, `IN TIME 0900 TG 1100 AFTER SIM` leaves both VL and RU out, silent.
- Whether anyone is told depends on the clock: `IN TIME 0800 RU 0900 WX/NOTAMS` has a note for VL, but it asks about the 09:00, not the 08:00 that is his.
- **Cause:** the sharing gives RU to the 09:00. `beside` then ignores a time on the name's other side that is unused or has words (lines 883–884). `lineNotes` offers the spare time only if it is earlier than take-off less the report lead.
- **Cure:** where the time is said as the wave's and a name stands between it and another time, the name is not plain, whatever words follow. Ask for the others about the wave's time. Better still, read NAME TIME WORDS as that name's own.

**4. Two formations each with a word, then one shared earlier time: the first is lost, silent.** Likelihood: medium to high. Same in the older code.
- `IN TIME 0900. VL LEAD AND RU LEAD 0830`: VL 09:00, RU 08:30, no note.
- The same with `VL WX AND RU NOTAMS 0830`, `VL (LEAD) & RU (LEAD) IN TIME 0830` and `VL 1 AND RU 1 0830`, in one box or two.
- `VL IN` is lost without a wave line too: `VL 1000, RU (ACM) AND TG (SAT) 0900` has RU at 10:00, silent.
- With no wave time, `VL BFM, RU ACM IN TIME 0900` is told, but badly: "VL: no in-time found… Type a time like 09:00", when 09:00 is on the line.
- **Cause:** words between two names end the list, so VL becomes a name with no time. `lineNotes` skips such a name once the wave gives it a time, and the cut hides the rest.
- **Cure:** join `NAME word AND NAME word TIME` as one list. Or tell any named formation that gets no time from its own line while an earlier time stands after its name.

**5. BRIEF ROOM is taken for a brief.** Likelihood: medium. Same in the older code.
- `VL TO SET UP BRIEF ROOM 0830, RU 0900`: nobody is in, no note.
- `IN TIME 0900 || VL TO SET UP BRIEF ROOM 0830`: VL 09:00, silent. With BRIEFING ROOM it is right.
- **Cause:** `ROOM`, line 151. **Cure:** `BRIEF(?:ING)?\s+ROOM`. The pinned `0900 BRIEF ROOM 1` (nobody in) needs a second look with it.

**6. A missing comma: `IN TIME 0900 1000 RU`: VL has no in-time, RU 09:00, silent.** Likelihood: medium. Same in the older code.
- **Cause:** `bareRuns` (line 331) takes the two times as one stretch, even after IN TIME or ALL.
- **Cure:** no run where the first time is said as the wave's. `markTimes` already makes that test for a dash.

**7. The name on the row under its time.** Likelihood: low to medium (pasted cells). Same in the older code.
- The four rows `IN TIME 0900`, `VL`, `IN TIME 1000`, `RU` give VL 10:00, RU 09:00, silent. The rows `0900`, `VL`, `1000`, `RU` are right.
- **Cause:** `apart`, `reporting.ts` line 72: a row with words (IN TIME) will not take a bare name below it.
- **Cure:** let a row holding only names join a timed row above that names nobody.

**8. Up to three notes for one man on one line.** Likelihood: low (needs a slip more than 8 hours early). New for this shape.
- `IN TIME 0400, RU ACM 1000`: RU gets "two times", the wave gets "more than 8h", and RU gets "more than 8h" again.
- **Cause:** a formation moved to the wave's time keeps a reading of its own, so the 8-hour loop runs twice. **Cure:** skip readings marked `lent`.

**9. Earlier than typed, silent (the safe side).** Same in the older code.
- `VL IN TIME 0900 LEAD BRIEF, RU 1000` and `VL IN TIME 0900 TO SETUP BRIEF ROOM, RU 1000`: RU 09:00.
- `IN TIME 0900 RU (1000)`, `RU LATE 1000`, `RU AT 1000` and `RU BY 1000` with no comma: VL is told, RU is 09:00 unsaid.
- `RU 1000, IN TIME 0900`: the note asks about VL only and never says RU's 10:00 was dropped (D500).
- `VL 0900 JOINED BY`, `FOLLOWED BY` or `WITH RU 1000`: RU 09:00.
- `VL RU 0900 1000`; `VL01 0900 RU01 1000`.

## Score of my lines
Wants were written before each run.

| | Everyday, 242: older / now | Odd, 220: older / now |
|---|---|---|
| Right (of these, needlessly noted) | 234 (7) / 234 (8) | 187 (0) / 191 (7) |
| Right, but a due note missing (in the line above) | 2 / 0 | 9 / 6 |
| Wrong and noted | 3 / 4 | 13 / 13 |
| Earlier, unseen | 2 / 1 | 11 / 10 |
| In when not meant, unseen | 1 / 1 | 2 / 2 |
| **Later, unseen** | **2 / 2** | **5 / 3** |
| **Left out, unseen** | 0 / 0 | **2 / 1** |

These two lists did not contain findings 1, 3 or most of 4. I found those afterwards in about 290 aimed lines and the matrices.

**Everyday misses now**
- Later, unseen: `IN TIME 0900, SIM VL 1000`; `IN TIME 0900. NVG FITTING RU 1000`.
- Earlier, unseen: `VL IN TIME 0900 TO SETUP BRIEF ROOM, RU 1000`.
- Extra: `VL IN TIME 0900; RU 1HR LATER` (known).
- Wrong and noted: `IN TIME 0900 WX/NOTAMS VL`; `IN TIME 0900 RU PLANNING`; `IN TIME 0900 (BRIEF WITH RU 1020)`; `IN TIME 0900, RU TO JOIN AT 1000`.

**Odd misses now**
- Later, unseen: `IN TIME 0900 VL 1 AND RU 1 0830`; `IN TIME 0900, VL 1 AND RU 1 TO SET UP AT 0830`; the four rows of finding 7.
- Left out, unseen: `IN TIME 0900 1000 FOR RU`.
- Earlier, unseen:
  - `VL 0900` + `JOINED BY RU 1000`, `WITH RU 1000`; `0900 VL FOLLOWED BY RU 1000` (with IN TIME too)
  - `VL01 0900 RU01 1000`; `IN TIME VL, RU 0900, 1000`
  - `IN TIME 0900. RU ON LEAVE TILL 1000`; `… RU HAS SIM 0730`
  - `WX: VL, NOTAMS: RU, IN TIME: 0900, RU 1000`; `VL 0900, RU 1000, TG SIM 1000 IN 1200`
- Extra: `VL1 IN TIME 0900`; `IN TIME 0900 VL. NIL FOR RU`.
- Wrong and noted, after `IN TIME 0900`: `INCL RU`, `INCLUDING RU`, `NOT INCL RU`, `RU CHANGE TO 1000`, `RU (1000)`, `, WX/NOTAMS-VL`, `+ WX/NOTAMS (VL)`, `VIP VISIT 1000 RU`, `. RU COMING FROM SIM 1000`, `. RU START 1000`, and RU ACM / 1000 on the rows below. Also `RU SIM 0800, IN TIME 0900`; `VL WX, RU NOTAMS IN TIME 0900`.
- Due note missing:
  - after `IN TIME 0900`: `, RU HAS SIM TILL 1000`; `RU SIM 0800`; `BRING JACKET RU 1000`; `VL, RU, TG 1000`
  - `VL 0900, RU SAME, TG 1100`; `VL 0900. RU SAME TIME. TG 1000`

**What got worse than the older code**
- The dash family (finding 1).
- `IN TIME 0900 VL BFM, RU ACM` (also `VL WX, RU NOTAMS`, with a colon or `/`, and with a third formation): everyone was in; now only VL, with the others told. Safe, but an everyday line got worse.
- Newly noted though right:
  - `IN TIME 0900 VL BFM 1000 RU ACM`; `0900 - VL BFM, 1000 - RU ACM`; `VL: BFM, IN TIME 0900. RU: ACM, IN TIME 1000`
  - `IN TIME 0900 VL, RU 1000 TG`; `VL 0900 RU, TG 1000`
  - `IN TIME 0900, RU 1000 (SIM)`; `RU DELAYED 1 HR, IN TIME 1000. VL 0900`

**What got better:** D4467's note works. `ALL IN 0900, TG 1100, VL WX`, `WX: VL, NOTAMS: RU, IN TIME: 0900`, and `IN TIME 0900. RU ACM 1000. TG 1100` are cured.

## The red notes
- **Needless:** 8 of 242 everyday lines, 3.3 in 100, inside what he was told. It is not even: in the matrix 2,542 of 23,760 right lines (11 in 100) gained one, mostly "IN TIME, name, mission, next time, name, mission". A squadron that types missions this way will see more than 3 to 5.
- **Truth:** checked over 6,682 lines, 6,000 of them random. The time used, the time passed over, the line number and "two" or "more than one" were never false.
- **Misleading:** the note in finding 4 ("no in-time found" with 09:00 on the line), and the one in finding 3 (asks about the wrong time).
- **Two for one man on one line:** finding 8, plus rare mixes of kinds. D4479's words and BY are as ruled.

## What rests on it
Over the same 6,682 lines: a second save never changed a line or a time, no place was bold twice, Auto sort never moved an in-time, and a visit never wrote. The cut is the weak part: it destroys the evidence in findings 1, 2 and 4.

**Speed:** about 0.9 ms the first time a line is read and 0.03 ms when redrawn, as before. A 4,000-letter paste takes about a third of a second once, then under 1 ms.

## Tests
- `intimeslip`: unchanged. `intimerule`: only stricter.
- `intimeshare`: about 25 pinned lines gain a note, and no in-time moves. D4474 or D4467 allows each. `WX BY VL 0900`, `0900, BRIEF 1020, VL` and `VL NOT 1000 BUT 0900` are needless but allowed.
- **The every-order test:** it did not exist at the older commit, so nothing old was weakened. The door for VL ("told" is enough) is fair. **The door for RU is too loose.** It accepts RU at 09:00 without asking for a note: 240 of 14,112 lines pass that way, 200 of them `RU AT 1000`. The 95% bar would also let some 700 lines be off (it is 98.0% today). Name the known shapes, or require a note.
- `CUT_SILENT` pins lines that lose their note by being cut. That is the same door findings 1, 2 and 4 go through.

## Not checked
- No browser and no project test suite.
- The hide and publish rules (D4476 to D4478), OIL figures and crew-rest results themselves: I only listed the callers and saw they all use the one reader.
- The cures were tried only on my copy, against the pinned lists and my own lines. The project's other tests were not run on them.
- How often his schedulers really type each shape is my judgement.

My scripts and lines are in `D:/raptor-work/577/read3/t/`: `every.txt`, `odd.txt`, `hunt1.txt` to `hunt3.txt`, `regress.mjs`, `gen.mjs`, `props.mjs`, `order.mjs`, and the two tried cures `patch.mjs` and `patch2.mjs`. Nothing in the project was changed.