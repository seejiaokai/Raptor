# Fourth blind read of the In-time reader, commit `ccfa3da598`
Thinking level: high. Nothing in the project was changed. My scripts, lines and a trial copy of the code are in `D:/raptor-work/577/read4/`.

## Verdict against the bar
**On the count, everyday typing meets it. Odd lines miss it.**

| | lines | right | noted | early, unseen | given a time nobody meant, unseen | later, unseen | left out, unseen |
|---|---|---|---|---|---|---|---|
| **Everyday, written before opening the code (the score that counts)** | 306 | 302 (99%) | 0 wrong | **2 (0.7%)** | 2 | **0** | **0** |
| the same, older code | 306 | 301 | 0 | 3 | 2 | 0 | 0 |
| Everyday hunt, written after reading the code | 113 | 99 | 6 | 8 | 0 | 0 | 0 |
| the same, older code | 113 | 99 | 4 | 10 | 0 | 0 | 0 |
| Odd hunt | 92 | 79 | 7 | 1 | 3 | **2 (2.2%)** | 0 |
| the same, older code | 92 | 79 | 7 | 2 | 3 | 1 | 0 |
| 79 more, aimed at faults already found | 79 | 35 | 14 | 17 | 0 | 13 | 0 |
| the same, older code | 79 | 35 | 23 | 19 | 0 | 2 | 0 |

One older everyday line I counted as early had both men's times swapped, so VL was later: `IN TIME 0900 - VL / 1000 - RU`. It is right now.

**But finding 1 is natural typing that puts a man in an hour late, with nothing said.** My 306 lines did not happen to hold it. I would not call the job done until it is cured, and the cure I tried is one condition.

## The design: right
The faults left are not in how the line is shared out. Each is a place that excuses a name from the note, or a shape one step does not recognise.
- I tried five small cures on a copy, against the 2,375 pinned lines.
- Three move no pinned line. The fourth moves only lines on the `STILL` list. The fifth moves one line, and to the right answer.
- With all five, my first 306 lines have no unseen early or late, and the later-unseen count over all my lines falls from 15 to 4.
- **Word lists:** a word not on a list falls to the safe side (its own time, with the note). The one list that does harm is `GUEST` (finding 2), where being on the list hurts.

## Findings, worst first

**1. The wave's time, one formation's own time, then another formation's brief: that other man is in at the wrong time, silently later.** *Seldom, at the upper end. Natural; I would guess every few months for one squadron.*
- `IN TIME 0900, RU IN TIME 1000, VL BRIEF 1020` gives VL **10:00**; it should be 09:00. No note.
- These fail the same way:
  - `IN TIME 0900. RU IN TIME 1000. VL BRIEF 1020. RU BRIEF 1120`
  - `IN TIME 0900 (RU 1000), VL BRIEF 1020, RU BRIEF 1120`
  - `... VL STEP 1155`, `... VL T/O 1240`, `... VL TO SET UP FOR MASS BRIEF 1030`
  - `IN TIME 0900` in one box and `RU IN TIME 1000, VL BRIEF 1020` in another
  - night: `IN TIME 1600, RU IN TIME 1700, VL BRIEF 1740` (VL 17:00)
- With three formations two men go wrong. The note then names the brief's 10:20, not the 09:00.
- 14 of 25 ways of writing it are silent; 19 of 25 when both briefs are given. On rows of their own it is right. The older code does the same.
- The only clue on screen is VL going bold beside 10:00.
- **Cause:** `intimeread.ts` line 975. A name with a brief's time of its own is excused (`!briefed(c)`) from "only spoken of", so another man's time counts as his own and beats the wave's.
- **Cure tried:** drop `!briefed(c)`. With commas and stops, 14 silent falls to 1, and 19 to 5. With slashes and dashes it falls to about 6. It moves 18 pinned lines, all on `STILL` and wrong already: RU goes from 10:00 to 09:00 there.

**2. BEFORE, AFTER, WITH, BY or TO just ahead of a comma or bracket swallows the next formation's name: silently early.** *Ordinary. One of my first 306 hit it.*
- `VL IN TIME 2100 (DAY BEFORE), RU IN TIME 2200` gives RU 21:00.
- Also `VL IN TIME 0900 (GYM BEFORE), RU IN TIME 1000` and `VL IN TIME 0900, SIM AFTER, RU IN TIME 1000`.
- With RU typed first, VL is an hour late, but every such line I tried was noted. The older code is the same, with fewer noted.
- **Cause:** `GUEST`, line 158, ends in `[^A-Za-z0-9]*$`, so it reaches across stops.
- **Cure tried:** let only spaces, a colon, an opening bracket or a quote stand between. No pinned line moves.

**3. What this build made worse: two men's own events with no stops.** *Seldom.*
- `IN TIME 0900 VL SIM 1000 RU SIM 1100` gives RU 10:00, silent. The older code gave the same time **with** the note.
- Also LUNCH, GYM and MEDICAL/DENTAL, `REPORT 0900 ...`, `0900 IN TIME ...`, three formations, and night (`IN TIME 1600 VL DINNER 1800 RU DINNER 1830`).
- 12 of my lines went from noted to silent. None that was right became wrong or needlessly noted.
- **Cause:** the new "the two halves are alike" exemption in `mayTurn` (line 942), added for `IN TIME 0900 VL BFM 1000 RU ACM`.
- **Cure tried:** no exemption where a time with no name follows the last name's words. No pinned line moves. The two-man lines are noted again; the three-man one still is not.

**4. A job written with a dash or a bracket, after the wave's time and another man's own: the two times are swapped.** *Seldom.*
- `IN TIME 0900. RU IN TIME 1000. VL (WX)`, and `VL - WX/NOTAMS`, give VL 10:00 and RU 09:00, silent.
- `... WX - VL` swaps them too, but VL is told; RU is not.
- `IN TIME 0900. MD IN TIME 1100. VL (WX), RU (NOTAMS)` puts VL and RU in at 11:00, silent.
- `VL WX`, `VL: WX`, `WX: VL`, `WX (VL)` and `VL TO DO WX` are right. The older code does the same.
- **Cause:** `jobs` (line 238) parts the line at every dash and bracket, so the name and its job fall in different parts.
- **Cure tried:** do not part between a name and a word at a dash, or at a bracket that a stop follows. No pinned line moves, and it is all right with commas and stops. `VL (WX)` and `VL - WX` between slashes or dashes stay wrong.

**5. A LUNCH or SIM row underneath takes away a note that is due.** *Seldom.*
- `VL BFM, IN TIME 0900` over `LUNCH 1130` gives RU in at 11:30, silent. Without the lunch row RU has the note D4466 asks for.
- Also `IN TIME 0900 VL ON WX` and `IN TIME 0900 VL BRIEF 1020` over the same row. The older code is the same.
- **Cause:** `reporting.ts` line 223. Once another line gives RU any time, this line is no longer asked about him.
- **Cure (not tried):** ask still where this line's time is said as the wave's, is earlier, and RU's comes from a line naming nobody.

**6. A colon after the wave's time, then each man's event.** *Seldom.*
- `IN TIME 0900: VL LUNCH 1130, RU LUNCH 1200` gives RU 12:00, silent; likewise with SIM. With a comma or a dash for the colon it is right. The older code is the same.
- **Cause:** the colon ties 09:00 to VL, and RU is cut off with a time surely another event's.
- **Cure (not tried):** where a man's only time is surely another event's, tell him of the wave's earlier one.

**7. Names in order, times in order, with spaced slashes: RU silently early.** *Seldom. One of my first 306 hit it.*
- `VL / RU 0900 / 1000`, `VL / RU: 0900 / 1000` and `VL/RU IN TIME: 0900 / 1000` put both in at 09:00. `VL/RU 0900/1000` is right.
- **Cause:** `pairs` (line 442) stops at the spaced slash.
- **Cure tried:** step over it. One pinned line moves, `IN TIME 0900 / 1000 VL / RU`, from noted to right.

**8. Small.**
- `VL LEAD 0900, REST 0930` puts RU in at 09:30 (REST read as everyone else). *Seldom.*
- `IN TIME 0900 VL WX RU NOTAMS LUNCH 1130` gives RU 11:30, silent. *Contrived.*
- `MET BRIEF 0830. VL IN TIME 0900` is noted for the brief's time, though the engine rules say a plain brief's time is not offered. It happens where the brief is earlier than the in-time. *Seldom.*

## The red notes
- **True in every case:** over 12,590 lines the time used, the time passed over, the line number, and "two" or "more than one" never misstated the line. Where the reading itself is wrong, the note still points at the right line.
- **Two notes for one man and line:** "not sure" with "more than 8 hours" can come together; they are different facts. "Can't read the time" with "no in-time found" came for one man 10 times in 12,000 made-up lines (`VL 9AM, RU IN BY 0700, VL (WX)`), contrived.
- **Needless, everyday, missions apart:** 1 of 288 on the first set, 1 to 7 of 98 on the hunt. That is under the 3 to 5 he was told.
- **Lines giving each formation a mission:** 1 of 18 on the first set, 5 of 33 over both everyday sets. All five put a dash, slash or comma between mission and time: `VL BFM - 0900` over `RU ACM - 1000`, `VL, BFM, 0900`. A dash straight before the time could tie there, as it does after a name.

## What rests on it
- **A second save** moved no time, line or note over the 12,590 lines. **No bold** overlapped, and nothing threw.
- **The sort and the 8 hours:** no fault seen by reading.
- **Speed:** 100 new lines read and noted in under 0.1 s. One wave redrawn 10,000 times took 0.14 s. A pasted line of 1,900 letters took 0.07 s, 3,800 letters 0.23 s, and 60 pasted rows 6 ms.

## The tests
- **None weakened.** Every line pinned at `3dc557b88c` still gives its answer. `intimerule` and `intimeslip` are unchanged.
- **One expected note changed:** `RU AT 1000, IN TIME 0900` now also tells RU of his 10:00. That is right, and D4467 allows it.
- **The every-order test** is truly stricter and its exceptions are honest. But its jobs leave out `VL (WX)`, `VL - WX`, `WX - VL` and any brief, so "whatever the order" passes while findings 1 and 4 stand. Add those.
- `IN TIME 0900 VL BFM 1000 RU ACM` being silent is right in itself; its exemption is what opened finding 3.

## Not checked
- The running app and the box on a screen.
- The project's own test suite, as the brief says. I asked its pinned lists with a script of my own.
- OIL's and crew rest's results from end to end. I read their code; both take the one report time.
- Hiding a note, and the Logic page's words.
- Callsigns with figures, beyond the pinned lines.
- The cures against sealed lines.
