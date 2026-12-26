<!-- The mend for D4531, the builder's report, 24 Dec 26, word for word. -->

**Status: READY FOR INDEPENDENT REVIEW.** The mend for D4531 is built as designed. Nothing is committed or pushed, apart from the temporary branches the send command makes.

**Changes**
- In `raptor-port/src/engine/`: `listmatch.ts`, `units.ts`, `reporting.ts` (`lineWords` and its comment only) and `count.ts`. All four are byte for byte the design's final files. I shortened no comment.
- Tests: `listmatch`, `units-match`, `units-count`, `units-wordings`.
- `raptor-port/docs/file-map.md`: three rows (`listmatch.ts`, `count.ts`, `reporting.ts`).
- Not touched: `lineup.ts`, `trafficmarks.ts`, `canonical.ts`.

**The first send failed as it should** (code as built: 28 failed, 57 s, run 51509257066; output in `D:/raptor-work/573/build2/send1.txt` and `send1-report/`)
- 3 changed tests in `listmatch`
- 4 changed rows in `units-match`
- 20 of the 41 new tests
- the in-times wordings test, because of the added saved wording

The other 21 new tests passed there, as the design says:
- **1B:** a line with no clock time typed over, and an empty line filled.
- **1B out:** all four rows.
- **2A:** nothing between.
- **2A not asked:** all five rows.
- A line given a word may read like another.
- 1B and 2A never meet on a copy; the same with two of each.
- Two lines given a word into the words a third line left.
- The times read with the callsigns (typed and saved).
- A number changed where the line stands.
- A word added after a number with a comma.
- Q1 on equal lengths.
- Q2 has no limit.

My own extra test (below) also passed there, because it tests the check and not the mend.

**Expected values changed: exactly the design's list, each with its comment**

| Test | Was | Now | Ruling |
|---|---|---|---|
| `listmatch`: one line typed over another | `[]` | `[[0,0]]` | D4531 1B |
| `listmatch`: a1, b1 → a2, c1 | `[[0,0]]` | `[[0,0],[1,1]]` | 1B |
| `listmatch`: x, a1 → a2, y, a3 | `[[1,2]]` | `[[0,0],[1,2]]` | 1B |
| `units-match`: TANKER/HELO/JET → TANKER WX/BUS/TANKER 1200 | 5 | 3 | 1B |
| `units-match`: VL 07:00, RU 07:00 HOLD → VL 07:00 HOLD, VL 08:30 | 3 | 2 | 1B |
| `units-match`: JET 1100 LOW reworded and dragged | 4 with a new order | 3, no new order | 1B |
| `units-match`: VL given WX and typed again past RU | WX line added + new order (2) | WX given + one added (2) | 2A |
| `units-count`: the "adds up" check | no reading on both sides | allowed only as 2A | 2A |

The wordings test gains a fourth in-time wording, as the In-time box saves it. No floor, bar or tally changed.

**The 41 new numbers.** I worked the less obvious ones from the rows by hand and found none different from the design's. A script confirmed that all 40 table titles match the number of lines named.

**The "adds up" check**
- The design's version was too loose: it accepted a line that stood but was said as both removed and added.
- Now, for each time a reading stands on both sides, a line must have been given words from that very reading and a line of it added. The days the other way round, a line must have lost its words to it and one been removed.
- I added one test beyond the 41, with double counts made on purpose. The check refuses them. Put back to the design's looseness, only that test fails.
- The random timed days do hold real 2A cases, so the check is used there.

**The 23 breaks,** on copies of these files against the four test files: all caught.
- Caught by one test only: the cap on Q2 (`b-q2-cap`), by "Q2 has no limit".
- Caught by two: `b-marks`, `b-tied-given`, `b-comma`, `b-times-callsigns`.
- Details: `D:/raptor-work/573/build2/breaks-summary.txt`.
- These ran through the designer's plain-Node stand-in for the test runner, not the real one.

**Checks**

| Check | Result |
|---|---|
| Send (a), 5 files | PASSED, 716 tests, 60 s (run 51509578511) |
| Send (b), 10 files | PASSED, 401 tests, 60 s (run 51509580572) |
| `npm run build` (typecheck included) | PASS, 9 s |
| `npm run lint:changed` | PASS, no new finding, 39 s |
| `npm run docsize`, `npm run rulecheck` | both OK |

After the sends I changed one comment in `units-match.test.ts` ("The narrow rule" to "The rule (Q1, D4531)"). I did not send again for it.

**Where I left the design's files, and why**
- `units-count.test.ts`: the tighter check and its test, as your order asks.
- Titles and comments that cited D4530 as the rule in force now cite D4531. The `CHANGED` and "Allowed by D4530" notes keep the old number.
- Three comments that described the narrow rule, or said a line typed over puts it out, now say what holds.

**Read into the design:** nothing in the code. In the check, "given words" is judged from how the test made each line: the same clock times and every old word kept in order. It compares whole space-separated words, so `FL240` made `FL240 - 260`, typed with spaces, would pass there as words added. `count.ts` still holds the number for such a list.

**Not checked**
- The app was not opened: no screen uses these counts yet.
- The full test suite, the browser tests and the speed check were not run.
- The design's own runs (57,585 random days, 328,457 pairs, the timings) were not repeated. They ran on code identical to this.
- The limits in the design's §4 and your decisions 1, 2 and 4 stay as they are.

**Open items:** none. **Readings:** none new. The code follows the agent's readings in D4531's row and the design's §5; I did not re-read the row after your commit restated four of them.
