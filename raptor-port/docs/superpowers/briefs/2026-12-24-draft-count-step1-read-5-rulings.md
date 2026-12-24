<!-- The last fix, the blind reader of his rulings and the tests (Opus 5.6, high), 24 Dec 26, word for word. -->

Model: Claude Opus 5.6. Copy: D:/raptor-work/573/last-opus, an export of c145b53ce8. Brief headings: first "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the last small fix", last "Your copy". Nothing withheld was opened. In OUTSTANDING.md I read only this job's item.

**F1 done. F2 done. F3 done. F4 done.**
- **F3:** the count takes each line's stretches from how the line was made. The first set of random days is the exception: it splits the line with its own small pattern, not the code's.
- **F4:** no expected value, floor or tally changed and no test was weakened. Two existing test titles lost a repeated "D4531".

**SERIOUS: nothing found.**

**RARE**
1. **Wrong lines named, number right; new with this patch (ran it; sure).**
   - Case: the earlier day holds two identical lines, a line above them is deleted, and one of the two is typed over.
   - Days: `BUS 0800H, HELO 500 FT 1000H, TANKER 1100H, TANKER 1100H` to `HELO 600 FT 1000H, VIP LATE, TANKER 1100H`.
   - Now 3: BUS became HELO 600, HELO 500 became VIP LATE, a TANKER removed.
   - Before 3: BUS removed, HELO 500 became HELO 600, TANKER became VIP LATE, which is what was done.
   - With more lines between, every one is named one place off.
   - Cause: the `COPY` penalty in `wordsAdded` (listmatch.ts). It follows D4531's reading to the letter ("the fewest… anywhere above it", likeness only after), so code and row agree.
   - A scheduler would seldom type it; it needs two identical lines. In about 172,000 made-up edit pairs the patch turned right names wrong 13 times and wrong names right 957 times.

**Could a person sign for a change he was not shown?** I found no way. Every changed, added or removed line was still said, wrong names included, and no new order went missing against the count.

**Breaking the changed lines** (35 breaks, each tried on listmatch.test and units-match.test; those that survived both were also tried on units-count.test). Breaks no test catches:
- **`COPY` made 1 or 0.8 instead of n + 1:** names other lines, never the number. `JET FL240 0900H, HELO 500 FT 1000H, 1 X G550 / D15HOH / FL200 / 1300H - 1715H, BUS, TANKER 1100H` to `VAN 0800H`, the first three at new heights, then `TANKER 1100H` twice: `COPY` 1 says VAN added and BUS became TANKER; the real code says JET became VAN. "Fewest first, likeness only among those" is therefore not held on long lists.
- **The memory key without `past`** (`key` ignoring it): names other lines, never the number. `VIP, TANKER 1100H, BUS 0930H` to `VIP, VIP, TANKER 1000H WX, VIP` should name TANKER 1100H become TANKER 1000H WX; the break says it became VIP. Needs three copies.
- **The clock mark typed tight or as a comma, or put only at the first or only at the last clock:** from reading, no change on a line anyone would type. I did not hunt for an exception.

Every other break was caught, including F1 off, F2 off, the mark as a word, one day or one list not told, a blank line given words, and each range joiner removed.

**Could the new random days pass whatever the code does?** No. With F1 off the new set fails; with F2 off the new set and two older ones fail. All 2,000 days are different.

**Checked and sound**
- Vitest: units-count 13, units 120 and units-match 587 all pass. listmatch.test's 18 pass in my own runner only.
- About 81,000 small list pairs of hand-made lines (up to 4 against 4, or 3 against 5) and 27,000 random edits, both ways round, against `count.ts`: no difference in number or order, nor in names where the list kept its order.
- Lists without a number after the times: no number and no new order moved from before the patch.
- With such numbers the count rose only in a 2A-type case (C130 lines given words, the old one typed again). In the random edits it never rose.
- `C130 0900H - 1000H` given 20 PAX with a space, comma, slash or brackets, and with the times first: 2. FL240-260, `FL240 - 260`, /, TO and the long dash stay one word.
- Names that differ when the days are swapped round come only with equal copies on a day (limit 12, already filed).
- Three made-up edits per 60,000 went from right to one low: a line given a number, another deleted, a look-alike typed at the foot. That is the reading he was told (JET 1100 became TANKER 1200), and far more edits went from wrong to right.

**Tidiness, changed lines only**
- `key`'s default `past = 0` is never used.
- `lineWords` and `clocklessWords` now serve only the tests.
- The F2 comment above `worth` repeats the one above `wordsAdded`.
- The `gain` and `worth.set` lines are long and hard to follow.

My throwaway files are all in scratch-opus; no existing file was changed.
