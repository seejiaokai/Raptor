**Status: READY FOR INDEPENDENT REVIEW.** K is narrowed, committed on `claude/intime-n1-n2`, not pushed. The commit is titled "a formation's own In-time line keeps its own time (D500)". It touches `intimeread.ts`, `reporting.ts`, `intimeshare.test.ts` and the reader's paragraphs of `engine-rules.md`. Thinking level: high. No helper started.

**Across lines, every own line in your `more.txt` now keeps RU at 10:00.** On the wave's own line some still give RU 09:00 in silence; see "Still wrong".

## What changed
1. **A formation's own line keeps its own time (D500).** Where the words may be what the time is for, the note tells of the wave's earlier time, now for words before the time too: `RU BFM 1000`, `RU LEAD 1000`, `RU MEET OPS 1000`, `RU WX 0930`, `1000 BFM RU`.
2. **A noun plainly another event's leaves RU in at 09:00, silent.** The reader had no such list, so I made a short one, `NOUN`, beside the work words: SIM, OFT, AMT, GYM, BREAKFAST, LUNCH, DINNER, SUPPER, MEDICAL, DENTAL, LECTURE, ACADEMICS, DEBRIEF, TAXI, LANDING, DOORS.
   - The noun must stand straight at the time. `RU SIM MOVED TO 1020` counts as the sim's own time.
   - Any other word falls to rule 1.
   - After FROM, AFTER, BEFORE, POST or NO the noun does not count.
   - `RU SIM, 1020`, with a comma between, keeps 10:20 with the note.
3. **Plain words need no note:** DELAYED, LATE, MOVED, CHANGED, PUSHED, SLIPPED, REVISED, NOW, ARRIVE, COME, FROM, AFTER.
   - Only when they run from the name to the time, so `RU COLLECT NVG FROM STORES 1000` still gets the note.
   - `RU DELAYED TILL 1000` was 09:00 in the old code too; it is 10:00 now.
4. **The same line, where no pinned line moves.** Your two examples now give 10:00 with no note. `0900 VL, RU DELAYED TO 1000` is 10:00 again; my first build had taken that away. `IN TIME 0900, 1000 BFM RU` is 10:00 with the note.

**One fault of my first build, also mended:** `RU T/O DELAYED TO 1400` under `IN TIME 0900` was offered "14:00 (previous day)" in the note. Now there is no note.

## Failing first
GitHub run 51502686371: 2 failed (the list, and the new note message), 95 passed. The guard lines I added later were not seen failing on their own.

## Answers that moved
- **Only two pinned answers moved, both ones my K had moved:** `IN TIME 0900 || RU DELAYED TO 1000` and `IN TIME 0900 || RU MEET OPS 1000`. RU goes from 09:00 to 10:00, the second with the note. Both left `STILL`.
- Nothing else pinned moved, in 2,041 lines. The 295 lines quoted in the tests moved no in-time.

## Needless notes, for "wave line, then a formation's own line"
I ran 7 kinds of wave line against made-up own lines, with RU's time at 10:00.

| Own line | RU at 10:00, no note | RU at 10:00, note | RU at 09:00, silent |
|---|---|---|---|
| 33 plain forms (`RU 1000`, `RU IN TIME 1000 + WX/NOTAMS`, `RU REPORT TO OPS 1000`, `RU 1000 TO DO WX`…) | all 33 | 0 | 0 |
| 45 wordings before the time (`RU … 1000`) | 13 | 24 | 8 |
| the same 45 after the time (`RU 1000 …`) | 6 | 39 | 0 |

- **The 8 silent ones are all sims, lunch or the gym.** Two could be argued either way: `RU LATE TO SIM 1000` and `RU LATE DUE SIM 1000`.
- **The notes a scheduler may find needless** are mission or role words where 10:00 really is the in-time: BFM, ACM, LEAD, NIGHT, DS, RED AIR, SPARE. That is rule 1 as you gave it.

## Scores, against my first build
- **The four score sets, the 600 hidden lines, the note counts, the night shift and the second save are all identical.** Later unseen 0 and left out unseen 0 in the four sets; needless notes still 2, 0 and 1.
- **My hunt of 16,778 lines:** none silently wrong that the old code had right; 348 still silently wrong, was 349.
- **Speed:** no clear change on repeated asks. A pasted 8,000 characters takes 1.3 to 1.5 seconds the first time, against 1.1 to 1.3, on a busy PC.

## Still wrong, on the wave's own line
- **`IN TIME 0900, RU BFM 1000`:** RU at 09:00, silent, as in the old code.
- **`ALL IN 0900, RU BFM 1000` and `REPORT 0900, RU BFM 1000`:** RU at 09:00, silent, where the old code had 10:00.
- **Why I left those three:** the wider rule moved 11 pinned lines away from their answers, among them `IN TIME 0900 VL WX 0930`, `IN TIME 2300, RU MIDNIGHT SNACK 0001` and `ALL IN 2245. VL COLLECTS GOGGLES 0010`.
- **`0900 VL, RU BFM 1000` and `IN TIME 0900 VL, RU BFM 1000`:** RU at 09:00, silent, where the old code had 10:00. This could be cured with no other pinned line moving. I left it because `IN TIME 0900 VL, RU SQN PHOTO 0950` would, by my reading, then put RU in at 09:50 in silence. I did not run that line. **Your call.**
- **Where they are listed:** `STILL` holds `IN TIME 0900, RU BFM 1000`, `ALL IN 0900, RU BFM 1000` and, for the VL shape, `0900 VL, RU MEET OPS 1000`. The REPORT form is only named here.
- `BRIEF WITH VL` and the three "later, silent" shapes are unchanged.

## Checks
- **GitHub run 51503626101, the 20 report-reading files:** 1,124 passed, on the code as committed. I added one `STILL` line afterwards and ran `intimeshare.test.ts` here: 97 passed.
- **Type-check** clean, **lint** no new finding, **document check** OK.

## Not checked
- The running app: nobody has looked at the notes, the bold or the box on screen.
- The full unit suite, browser tests, probes and speed gate.
- Whether the noun list matches what this squadron types. It is my own short list.
