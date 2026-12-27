<!-- The narrow rule: rulings, design and tests, a fresh Opus (high), 24 Dec 26, word for word. -->

I am Opus 5.6 (claude-opus-5-6).

**Copy:** D:/raptor-work/573/read-opus, an export of 11bf4f1373.
**Brief:** first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1…", last heading "Your copy".
**Withheld material:** none opened. The narrow "his words" file named in D4530's row is not in the copy, so I checked the row against the words quoted in the row itself.

The four matching test files pass (524, 11, 2 and 17). `units.test.ts` passed only in my own harness.

## F1 to F6
- **F1: done.** 2, 3 and 4 as asked.
- **F2: done.** Holds typed and saved. The exception is a number no formation of the wave carries, a known limit.
- **F3: done.** 100 lines given a word plus one typed took 2 ms. My hardest shape for the new table, 100 long lines, took 53 ms. Twelve formations took 4 ms. I did not time a whole full day.
- **F4: done.**
- **F5: done, but it shares one mistake with the code** (finding 1).
- **F6: partly done** (findings 2 to 4).

## Findings, worst first
All were run through the bundled code, both ways. None is written into the repo as a test.

**1. A changed number passes as "a word added" when the new number contains the old one across a comma or point.**
- Days: `HELO 500 FT 0900H, TANKER 1000H` → `HELO 1,500 FT 0900H, TANKER 1000H, HELO 500 FT 1100H`.
- Given: 2 ("500 FT became 1,500 FT", "500 FT 1100H added").
- Asked: 3. The row says "a word or an altitude changed where a line stands is not Q1's". Typed `1500 FT`, the same edit gives 3 with the new order, so two spellings of one edit count differently.
- `5 MHZ` → `5.5 MHZ` also gives 2.
- Cause: `spoken` in `listmatch.ts` splits `1,500` into 1 and 500. `worded` in `count.ts` splits the same way, so the independent count cannot see it (past miss 13).
- Fix: in `spoken`, match `/\d+(?:[.,]\d+)+|[\p{L}\d]+/gu`, do the same in `count.ts`, and add this row. With the `listmatch.ts` change alone, all 674 test cases still pass.
- Would it be typed? Occasionally in traffic. Sure.
- Related, for the row to settle: `FL240` → `FL240-260` and `500 FT` → `500-1000 FT` also give 2. They are words added, yet also an altitude changed.

**2. No test holds the narrow rule on two lists of equal length.**
- Days: `VL 06:00, VL 07:00 WX` → `VL 06:00 WX, VL 07:00 WX HOLD`.
- The code gives 2, which is right. With the rule switched off for equal-length lists that differ, it gives 3 and every test still passes.
- Fix: add this row to the narrow table. A scheduler would type it.

**3. "D4530 Q2 has no limit" does not test that.**
- Its day has a new order either way, so the old kind of cap can return unseen.
- Days: `HELO 0400` and 40 TANKERs ten minutes apart → `HELO 0400 WX` and the TANKERs slipped by one gap.
- The code gives 3 with no new order. With a cap at 60 lines in all it says a new order, and all tests pass.
- Fix: add that day and assert no new order. The number does not move, only the wording.

**4. The wordings test leaves out the only form the In-time box saves for a three-figure callsign.**
- It tests `VIPER 101 06:00`, but the box saves `VIPER 01:01 06:00`.
- Days: `VIPER 01:01 06:00, VIPER 01:02 07:00, RU 08:00` → `RU 08:00, VIPER 01:01 06:10 LATE, VIPER 01:02 07:10 LATE`.
- Given: 4 (two removed, two added). Asked: 3. Typed without the colon it gives 3.
- This is the rule page's limit 7 and, from reading, no worse than before this change. But the page does not say it can make the count one too high, or that this is the normal saved form.
- It could be mended here without touching the reader: in `formationsNamed` (`units.ts`), turn the wave's saved callsigns back to their typed form before calling `parseReportingLines`. I have not built or run that.

**5. Limit 2 costs more than the page or the row says.**
- Days: `TANKER 0900, HELO 1000, JET 1100, VAN 1200, CAR 1300, BUS 1400` → `TANKER 0900 WX, A 1000, B 1100, C 1200, D 1300, TANKER 1400`.
- Given: 11, where a person says 6. The gap grows with the list. The page says "2 higher".
- The code follows his ruling, so there is no code fix. But the costs recorded as told to him are "4 where 3 is right" and "one too high", so the real size should be told to him. Rare: a list retyped line by line.

## D4530's readings, against his words in the row
- **Dropped: changes that are neither a word nor a time.** A mark, letter case or a time respelt (`0600` to `06:00`) also counts as "still that line". So `T+5` → `T-5` with a look-alike typed below is 2. A test holds the mark case, but the row says only "exactly the same, or words only added".
- **Open to misreading: "for this matching a figure inside one of the wave's own callsigns…"** It sits inside the Q1 sentence, so it reads as Q1 only. The code applies it to both tests, Q2 and Q3. The row also omits that the callsign may come from either day, that the colon form counts, and that traffic lines are covered.
- **Open to misreading: "a number the wave does not name… is still read as one".** That holds only for a number that makes a real time. SQ 321 does; SQ 361 does not.
- **Added by the agent, stricter than his words, and marked as readings:** the old words in their order, and a repeated word counting twice. Both are sensible.
- **Not recorded as told:** an end time typed on a line puts the rule out. `HELO 0900H, TANKER 1000H` → `HELO 0900H - 0930H, TANKER 1000H, HELO 1100H` is 3 where a person says 2. That is an ordinary traffic edit.
- **Open reading on a line with no clock time:** stated correctly, and the code gives its 2. Unlike the other open reading, the two choices give different numbers (2 or 3), so he should be asked before it goes live.

## Changed expected values (D4303)
- **Resting on his ruling:** the Q1 rows now at 3, 5, 6, 5, 3, 4 and 9; "makes no fewer" (still 2); the twelve lines at 24; the long list at 72. Each names D4530 and is right. The new-order tallies 310→311 and 429→431 also follow from it.
- **Resting only on agents' readings:**
  - The VIP line (3→2), on the open reading.
  - The VIPER 101/102 row (still 3, now with a new order) and its tallies (361→0, 292→394, part of 1,044→1,060), on the callsign reading.
  - His approval or a plain report line is needed for both.
- **Coverage lost:** "a wording that names two formations" is now met on 0 random days. A direct `listmatch` test still holds it.
- **Bars:** none lowered. The random days alone now reach 5 and 20 against bars of 10 and 30, so 60 made days were added to each. This is stated openly in the file.
- **Random tests:** the counted one checks against a separate count and caught breaks. The wordings one checks only that wordings agree with each other, as its header says.

## Breaks
I made 52 and 28 were caught. Of those missed:
- **Moves a number:** equal-length lists (finding 2); a callsign saved with a trailing space, no longer trimmed (3 becomes 2).
- **Changes the new-order line only:** the Q2 cap (finding 3).
- **Names another line:** choosing the more alike line without looking ahead (8 of 5,622 random days).
- **Finding 1's fix**, tried as a break: nothing objects.
- **No difference on my random days:** first callsign match only, no escaping, no empty-callsign filter, overlap, the H and strict-end checks, unturned likeness, no tolerance, counting equal lines.
- **Not compared, or no real change:** the others, including clock times compared in any order.

## Checked and sound
- **Lost work:** on about 36,000 random days, the old list with the named changes applied always gave the new list, so I found no wrong match that hides a change.
- **The number:** my own count of the narrow rule agreed on about 28,000 days where it holds, both ways and in every wording.
- **Rules meeting:** the narrow rule and the two tests never both decide one list.
- **Untouched functions:** the patch does not change them.

## Tidiness
- `same + rest` and the starting `seen` entry can be changed freely with no test noticing.
- The "CHANGED 24 Dec 26" notes now stack two or three deep in `units-count.test.ts`. One final note each would read better.
