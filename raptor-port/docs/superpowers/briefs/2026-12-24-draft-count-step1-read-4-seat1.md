<!-- The mend for D4531, blind reader 1 (Fable 5.2, high), 24 Dec 26, word for word. -->

READ REPORT, SEAT 1 — [DRAFT-COUNT-HANDOVER] step 1, the mend for D4531

Who and what
- Model: Fable 5.2 (claude-fable-5-2), thinking level high.
- Copy: D:/raptor-work/573/fix-seat1, an export of ca4b12d5db (its own history holds one commit, 82b5d02 "copy").
- Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the mend for D4531 (chat 573, 24 Dec 26)", last heading "Your copy".
- Withheld material seen: none. The row of D4531 names three withheld files (his words, Fable's view, the mend's design); I did not open them. After my context was compacted once mid-job, a start-up hook told me to open HANDOFF.md; I did not. I carried on from my own scratch files and re-ran or re-read everything cited below.
- Nothing in the copy was changed. Only untracked throwaway files: `raptor-port/src/engine/zz-*` and `scratch-seat1/`. Nothing committed or pushed, no other agent started.

THE MAIN QUESTION — 1B (a line typed over where it stands): KEEP IT.
I found no day where 1B counts wrongly and the code before this change counted right.
- Against the same code with only 1B taken out, on roughly a quarter of a million different random pairs of days (written as the app writes them, traffic and in-times, with callsigns FL, FT, VIPER 1/101/102, heights, frequencies, numbered lines): 1B changed the answer on about 4,800. The number came DOWN to exactly what was done 2,034 times, UP to exactly what was done 80 times, stayed the same with other lines named about 2,660 times. It never gave a number above what was done.
- It gave one fewer than was done 42 times. The 13 of those I read are all long scrambles (four to six edits) where a shorter true story gives the same list, for example a line given a word with its old words typed again directly under it, which the ruling itself reads as one line added. That is counting as he ruled, not counting wrongly.
- On 1,174,158 pairs tried exhaustively (every pair of short lists from three small sets of look-alike lines): the rule ahead of the two tests never said a new order, never gave a different number with the days turned round, never left "0" beside a stored change, and said more than the two tests only in 2A's own case.
- Two rules on one list: 1B and 2A sit together without trouble (about 41,500 random pairs made for that, no disagreement with my own count). 1B never meets the slip rule or the nearest-time rule, because the rule ahead of the tests either holds for the whole list or stays out.
- Its real costs, both as ruled: (a) a line dragged AND reworded, with another typed where it stood, reads as one typed over and one typed (3, was 4). For traffic that is the truth, since a traffic line cannot be dragged. For in-times it needs a line that names no formation, and that in-time day already gave 3 before this change. This is one of the agent's readings in the row, marked "not put to him". (b) finding 2 below, where the number is right and the two lines are named the less natural way.
The two things this change did let in come from the guard built for 2A and from the tie-break, not from 1B counting.

F1 to F6
- F1 (1B): DONE, with one small side effect (finding 2: lines named, number right). His example is 4 (6 before), bare and in the app's traffic wording.
- F2 (2A): DONE BUT BROKE SOMETHING ELSE, rarely (finding 1). TBC on three lines and the first typed again is 4 (5 before). "Nowhere else does the rule ahead of the tests say more than the two tests": true on every pair I ran.
- F3 (a callsign's figures): DONE. `VIPER 101 L` and `VIPER 101 H/O` read as words; `VIPER 01:01` names the formation. Only the reading used for this matching changed; the callers of the changed function are this count alone, so crew rest and the In-time box read as before.
- F4 (a number with a comma, a point or a range is one word): DONE. As ruled, a day such as 500 FT made 1,500 FT where the line stands, with the old line typed below at another time, is now 3 with a new order where it was 2 by accident.
- F5 (the independent count): DONE in form: it is written apart from the code. But it is written from the same agent readings in the row, so it agrees with the code on finding 1 and could not have caught it.
- F6 (the tests): DONE. Every changed expected value names D4531 and says what it was (I read each one); the loosened "adds up" check says so and has its own test. I broke the code 15 ways through throwaway copies; every one was caught. The three gaps are closed (equal-length lists, a slip on a long list, times read with the callsigns). One weakness, finding 3.
- Not touched by the patch, confirmed: `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines`, `heights`, `lineup.ts`, `trafficmarks.ts`, `canonical.ts`. The patch changes eight files: `count.ts`, `listmatch.ts`, `reporting.ts` (one line of `lineWords`), `units.ts` (`formationsNamed` only), and four test files.

FINDINGS, worst first

1. A count that was right before is now one too high, with a new order nobody made. Rare.
- Days (traffic): `TANKER 0900 WX | TANKER 0900 | TANKER 0900 WX HOLD` becomes `TANKER 0900 WX | TANKER 0900 WX | TANKER 0900 WX HOLD | TANKER 1000`. The scheduler added WX to the second line and typed TANKER 1000.
- Gives 3, both ways: "TANKER 0900 became TANKER 1000", "TANKER 0900 WX added", and a new order.
- Asked for 2, no new order: "TANKER 0900 became TANKER 0900 WX", "TANKER 1000 added". Place: D4531's row, Q1 (words added to a line and a line typed, order kept). The test "a line given a word may read like another where the later day has one to spare: 2" holds the same day without the third line; adding a line that stood untouched on both days flips it. Before this change: 2.
- Cause: `listmatch.ts`, `wordsAdded`, the `tied` check (its `grows` test). It forbids "this line was given words" whenever the later day also holds that wording with a word more, without asking whether that longer line is simply an old line that stood. The row's reading says the same in words ("which may itself have been given words"), so the reading needs the same narrowing, and `count.ts` carries it too (it also says 3).
- Fix: count the longer line as proof only where the later day has more copies of it than the earlier day: `long.some((y, q) => y !== x && grown(at[0], q) > 0 && long.filter(z => z === y).length > (copies.get(y)?.length ?? 0))`.
- Run: yes. Failing test written, fails on the code as it stands, passes both ways with the fix. With the fix alone the main test file (565) and the random-days file (12) still pass. Exhaustively, 110 days went up from the earlier right number; the fix brings back 48, none goes up, nothing differs both ways. The other 62 are the cost the row already states (its "ST, ST, HELO, TANKER" example). I did not change or re-run `count.ts` with the fix.
- Would a scheduler type it: almost never. It needs three lines for one aircraft at one clock time whose remarks build on each other. It never appeared in the random days.
- How sure: certain of the numbers. It counts as the agent's reading literally says, against what Q1 means.

2. Number right, lines named the less natural way: a line typed over, plus a standing line typed again. Low.
- Days (traffic): `2 X AH64 / D12 / 500 FT / 1000H - 1100H | 1 X KC135 / D15HOH / FL240 / 0900H - 1000H` becomes `1 X G550 / D15HOH / FL240 / 1300H - 1715H | KC135 line | KC135 line`.
- Gives 2: "AH64 line became the KC135 line", "G550 line added".
- Asked for 2: "AH64 line became the G550 line" (it stands in its place), "KC135 line added" (at the foot, where the app adds a line). Place: design-v6 §2.2a step 6 ("where a line reads the same in the same place on both days, that copy is the one that stood"). But the row's reading says "the one whose changed lines are most alike is taken", and the code does exactly that. The two sources differ; by the brief the row wins, so this is "as the reading says, and I would read it otherwise".
- Before this change: named as done with the earlier day first; with the days turned round it already named them this way. So the change also made the two directions agree.
- Cause: `listmatch.ts`, `wordsAdded`, the likeness tie-break (`gain`).
- Fix: among ways with the same number, a changed line should not land on a line that reads exactly like an old line: `like(short[i], long[j]) - (copies.has(long[j]) ? 2 : 0)`. Measured: four failing tests pass both ways, the main test file still passes, the number and order never move, 263 more random days named as done and 1 fewer. The random-days file then fails one check, because that check and `count.ts` hold the "most alike" reading, so the reading, that check and the fix would have to change together.
- Would a scheduler type it: rarely. It needs an exact copy of a standing line typed again and a line above it fully retyped. A line merely edited where it stands is named right.
- How sure: certain; run.

3. The random days do not hold F3 or F4. Low; a test gap, not a code fault.
- With the callsign-letter change undone, numbers with a comma or range read the old way, the saved callsign form not known, times read without the callsigns, or callsigns taken from one day only, all 12 random-day tests still pass. Each is held only by one to five hand-written examples in the main test file.
- Fix: add to the random days' words a callsign with a letter after it, a callsign as the In-time box saves it, and a number with a comma and a range.

Pre-existing, not worsened (one line each)
- Where the two tests decide, the lines named can differ when the days are given the other way round; the number never does. Same before the patch; the rule page lists it.
- `VIPER 101-102` still reads 102 as a clock time.
- `VIPER 101L` typed tight is still read as a time (in the row).
- In the app's in-time wording, a formation's line at the same clock time as the whole-wave line counts as "like" it, so 1B stays out and the two tests decide as before. Cautious, not wrong.
- Three lines given TBC: one typed again is 4, two is 5, all three is 3. The 5 was told to him; the 3 is unchanged.

WHAT I CHECKED AND FOUND SOUND
- My own count, written from the rows of D4531 and D4471 and the rule page, set beside the code both ways on the random pairs: it never disagreed on whether the rule ahead of the tests holds or on its number, and my reading of each line never disagreed with the code's.
- Files rebuilt as before the patch and compared whole. On 82,243 random pairs, 3,268 differ from before: F1 is involved in 1,174, F2 in 2,277, F3 in 1,661, F4 in 1,088 (they overlap); none unexplained. Number down 559, up 212, same with other lines 2,497. My "F2" label also covers anything that changes when the 2A guard is taken out, so finding 1 sits under it.
- Crew, notes, Ground and every other kind of line: the three changed functions are called only for a wave's in-time and traffic lines. I also ran the earlier code beside every call in three test files: 187,561 different pairs of days, 2,736 differ in a wave's lines, none in any other kind. Three tests failed only because every call ran twice (one time limit, two counters of work done).
- No stored change is ever left with no line: never, on any pair.
- About 100 hand-made days, including every example in the row: every number as I worked it from the row.
- Long lists (30 and 120 lines): right both ways, at most 0.2 seconds, quicker than before.
- Test files run on the code as it stands, one file to a command, all pass: units 120, units-match 565, units-count 12, listmatch 17, pendunits 22, trafficmarks 45, intimes 206, intimes-order 11, canonical 6, canonical.wire 4, state/inputcount 66, units-wordings 2.
- Design-v6 §2.2a and the build plan's step 1 agree with the row, apart from step 6 against the "most alike" reading (finding 2).

THE 14 PAST MISSES
1. Boxes, item, jump, keys: built by lines the patch does not touch; only which line pairs with which changed, and the tests keep each "from > to" together.
2. Closing up counted as a reorder, or a reorder lost: no new case. The 180 days where a drag left no trace read as before.
3. Ties: settled by likeness then earlier place, never a row id. Finding 2 lives here.
4. Moved and edited: the row's reading (3 for dragged and reworded); same as before for in-times.
5. "0" beside a stored change: never.
6. Tests that pass whatever: 15 breaks, all caught. The random days are 61,453 different pairs of 64,274, and 521 of them meet the new rules.
7. Slow or cut short on a full day: no.
8. Look-alikes, a level or frequency taken for a time: sound, apart from the pre-existing `VIPER 101-102`.
9. Two of a thing: both findings need two copies of a line. Two formations sharing one callsign I did not make myself; the suite's own random test for it passes and showed no other-kind difference.
10. Mends the example, not the class: finding 1 is the case next to a held example.
11. Number differing both ways: never.
12. Which line became which: finding 2.
13. A check that shares the words under test: yes. `count.ts` and my own count both come from the row's readings; only the comparison with the earlier code showed finding 1.
14. A limit or a memory on long lists: none found.

Not checked: any screen (none in this step); `count.ts` with either fix; the Traffic window's marks beyond running its test file.

TIDINESS, changed lines only
- `listmatch.ts`: `given` inside `wordsAdded` has a different meaning from `given` in `count.ts`; hard to follow side by side.
- `kin` rebuilds `grown(0)` and `grown(1)` on every call; build them once.
- The long comment above `wordsAdded` repeats the rule page; a pointer and the three local rules would do.
- `units.ts`, `formationsNamed`: the saved form of a callsign is worked out three times per row.
- `units-match.test.ts`: two titles now carry the ruling twice ("D4531 D4471 D4531 one in-time left…", "…the same with nothing dragged"), left by the renaming.
- `shared` in `sameLines` is now worked out after the first rule and used only by the slip rule; fine, just moved.

Where the evidence is
- The failing tests: D:/raptor-work/573/fix-seat1/raptor-port/src/engine/zz-seat1.test.ts (5 tests, all fail on the code as it stands; all pass with both fixes).
- Scripts and results: D:/raptor-work/573/fix-seat1/scratch-seat1 (results in its `out` folder; the broken-rule runs in `out/zz`).
