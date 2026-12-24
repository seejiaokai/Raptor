**Round 2 of the In-time reader is built and committed, not pushed.** All eight findings are cured or kept as wrong-and-listed. Every score is held or better.

Commits: `40750389a4` (cures, tests, engine-rules) and `685e2610bc` (one test made strict again). Files: `intimeread.ts`, `reporting.ts`, `intimeshare.test.ts` and the reader's paragraphs of `engine-rules.md`. The tree is clean. I could not see my own thinking level, so please take it from how you started me.

## What changed
1. **Finding 1.** `IN TIME 0900, RU IN TIME 1000, VL BRIEF 1020` now has VL in at 09:00. This holds for comma, stop, slash, dash, bracket, rows, two boxes, three formations and night. Two in-times, each followed by another formation's brief, now go one each.
2. **Finding 2.** BEFORE, AFTER, WITH, BY or TO ahead of a stop or a closing bracket takes no name past it.
3. **Finding 3.** Two men's halves count as alike only where neither holds an event or a time without a name. `IN TIME 0900 VL SIM 1000 RU SIM 1100` is told again.
4. **Finding 4.** `VL (WX)`, `VL - WX` and `WX - VL` tie the job to its name, with every stop.
5. **Finding 5.** `VL BFM, IN TIME 0900 || LUNCH 1130` is now told.
6. **Finding 6.** `IN TIME 0900: VL LUNCH 1130, RU LUNCH 1200` gives 09:00 to both.
7. **Finding 7.** `VL / RU 0900 / 1000` gives one time each. `VL LEAD 0900, REST 0930` stays wrong, in STILL.
8. **Finding 8.** `MET BRIEF 0830. VL IN TIME 0900` and `VL BFM - 0900, RU ACM - 1000` lose their needless note.
   - The mission dash does not tie another event's word such as SIM, LUNCH or GYM.

## My own work, turned on itself
I wrote 134 lines meant to abuse the new exemptions, grouped by theme in five lists rather than 20 for each exemption.
- **As I wanted:** 75, against 52 for round 1's build. Most of the other 59 are told, or show a note I had not expected.
- **Quiet with a man later than wanted, or with no time:** 4.
  - Three were the same in round 1: `IN TIME: VL LUNCH 1130, RU 0900`; `STEP 1155 - 1240 T/O, VL 0900`; `IN TIME 0900 WX RU NVG VL 1130`.
  - `VL 1000 BRIEF - 1120 - RU` now gives nobody a time. It gave 10:00 to both before.

I also ran seeded made-up lines, 12,000 at a time, against round 1's build. That found faults my first cures had made, now fixed. Two examples:
- `RU IN TIME 1030, VL BRIEF 1020` had lost its note.
- `1000 VL / RU 1030 / 1100 TG` gave RU 10:00.

On the last seed, run on the committed reader:

| | Round 1 | Now |
|---|---|---|
| Right and quiet | 8,819 | 10,247 |
| Later or left out, in silence | 797 | 27 |

About 30 of those 12,000 were right and quiet before and are not now. They are told, carry a needless note, or are early; the seed's one newly later line was early before.

## Every pinned answer that moved
**22 STILL lines now give the wanted `0900 1000`** and moved to the new list `FOURTH`. That is more than the reader's 18.
- `VL (T/O 1240) 0900, RU (T/O 1340) 1000`
- `VL (T/O 1240): 0900, RU (T/O 1340): 1000`
- `VL T/O 1240, 0900. RU T/O 1340, 1000.`
- `VL STEP 1155…` was not pinned before; it is new in `FOURTH`.
- `IN TIME 0900 BRIEF 1020 VL` then `IN TIME 1000 BRIEF 1120 RU`, joined by `;`, by `,`, and by stops
- The same with `(VL)`/`(RU)`, and with `FOR VL`/`FOR RU`
- The same with RU's half first
- `IN 0900 BRIEF 1020 VL, IN 1000 BRIEF 1120 RU`
- `0900 IN 1020 BRIEF VL, 1000 IN 1120 BRIEF RU`
- `0900 IN TIME 1020 BRIEF VL. 1000 IN TIME 1120 BRIEF RU.`
- `0900 IN TIME, 1020 BRIEF, VL. 1000 IN TIME, 1120 BRIEF, RU`
- `IN TIME 0900 T/O 1240 VL, IN TIME 1000 T/O 1340 RU`, and with the names in brackets
- `REPORT 0900 BRIEF 1020 VL; REPORT 1000 BRIEF 1120 RU`
- `IN TIME 0900 STEP 1155 VL` then `IN TIME 1000 STEP 1255 RU`, by `;` and by `/`
- `IN TIME 0900/BRIEF 1020 VL, IN TIME 1000/BRIEF 1120 RU`
- `IN 0900 BRIEF 1020 STEP 1155 VL, IN 1000 BRIEF 1120 STEP 1255 RU`
- `IN TIME 0900 BRIEF 1020 STEP 1155 T/O 1240 VL. IN TIME 1000 BRIEF 1120 STEP 1255 T/O 1340 RU.`

(So 21 pinned shapes are listed here plus the STEP pair counted twice; the exact lines are in the commit's diff of `STILL`.)

**One STILL line moved to a different wrong answer:** `IN TIME 0900 BRIEF 1020 VL IN TIME 1000 BRIEF 1120 RU`, with no stop between. It gave 10:00 to both; it now gives VL 10:00 and RU 09:00. Both are silent.

**Other movements:**
- `IN 0900 VL STEP 1155; IN 1000 RU STEP 1255`, a quoted line read with three formations: `1000 1000 0900` told, now `0900 1000 -` told.
- `IN TIME 1000 VL, ALL ELSE IN 0900` (STILL): same times, and RU is now told as well as VL.
- The list of rows that lose a note when cut in two lost 6 of its 16 lines and gained none.
- Three lines are new in STILL: `VL LEAD 0900, REST 0930`; `IN TIME 0900 VL WX RU NOTAMS LUNCH 1130`; `ALL IN 0900 - VL - 1000 - RU (BRIEF 1020)`.

No in-time moved in any list above STILL.

## The every-order test
It gains seven jobs: your three, and four ways of writing a man with only a brief.
- **The first seven jobs** must still be right in every shape but the one already known. I had loosened that by mistake; the second commit puts it back.
- **The rest:** a man not at his own time is told, except in 12 pinned lines where RU is early.
- **Those 12 are not the same 12.** The four with `RU IN AT 1000` are now told. Four with `RU IN TIME 1000 / BRIEF 1020 VL` replace them; round 1's test did not cover that shape.
- **VL may now be handed RU's time, always told,** for `WX BY VL` (as before), `VL (WX)` and the brief-only men.

On my wider set of 26,460 such lines: 24,440 right, 2,008 told, 12 early, none later. Mid-way, round 1's build had 22,930 right and 724 later in silence.

## Still wrong
- The three new STILL lines, the no-stop line above, and `REST`.
- A wave's time followed by `VL - 1000 - RU - 1030 - TG`: the dashes can be read either way, and the times land on the wrong men in silence. Round 1 did the same.
- `MASS BRIEF 1020. VL IN TIME 1030` lost its note, the price of finding 8. I found no small test that separates it from `MASS BRIEF 0830, VL 0900`.
- `ALL IN 0900 / VL STEP 1155 / RU BY 1030` has RU in early, at 09:00, in silence. Round 1 had it right.
- `IN TIME 0900, VL (WX), RU BFM 1030` now has RU at 09:00, told, as `VL TO DO WX` already did. Round 1 gave 10:30.

## Checks
- **GitHub, the 30 files:** 1,615 passed, on the first commit. The second changes one test only; its file passed here (128).
- **The four engine test files here:** 704 passed. Type-check, lint and the document check are clean.
- **Scores:** `cmp2.mjs` is the same. The everyday, odd, hunt, mission and event sets are unchanged. The second reader's lists are up by one each (277 and 176 right). The plain matrix has 13,204 right (was 13,192) and 1,052 needless (was 1,064), none later.
- **Speed:** no slower. A pasted page takes 1.1 s the first time and 14 ms after.

## Not checked
- The app on screen.
- The sealed sets, which I did not open.
- The fourth reader's own line files in `577/read4`. I used your `repro6.txt`, which reads as wanted but for `REST`.
