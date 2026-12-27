<!-- The last fix, the builder's report, 24 Dec 26, word for word. -->

**Status: READY FOR INDEPENDENT REVIEW.** The last fix is built to the design. Nothing is committed or pushed; the changes sit in the working tree.

**Changes** (under `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3/raptor-port/`)
- `src/engine/listmatch.ts`, `units.ts`, `reporting.ts`, `count.ts`, and the tests `listmatch.test.ts`, `units-count.test.ts`: byte for byte the design's final files. `units-wordings.test.ts` needed no change.
- `src/engine/units-match.test.ts`: the design's file, less the repeated D4531 in the two titles.
- `docs/file-map.md`: three rows made true (`reporting.ts`, `listmatch.ts`, `units.ts`).
- Line endings are unchanged.

**How the new tests failed first**
- I sent the three test files with the new `count.ts`, the other code as it was. GitHub: FAILED, 18 failed, 69 s.
- The 18 were 14 of the 22 new rows, the new `listmatch` test, the new fourth set of days, and two older random-day sets ("lines" and "timed lines"). Those two failed because `count.ts` already knew the new rule.
- **Eight new rows pass on the old code:**
  - fuel between the two times
  - FL240/260
  - FL240 TO 260
  - FL240–260
  - two lines typed over, with copies typed again
  - TEXACO copied above VIPER
  - JET typed over by a second TANKER 0650
  - a line given a word below a new line
- The two-lines-typed-over row is listed under fault 2 but does not show the fault. Of the 18 breaks I ran, none was caught by that row alone, though my output names only the first four failures per file.

**Expected values changed:** none. I worked the 22 rows out from D4531's row by hand, and each number agrees. The fourth set's tallies I did not work out; they hold on GitHub's run.

**Breaks:** 18 breaks, each on a copy of the built files against the project's own four test files. All 18 were caught.
- 15 are the design's breaks of this fix's parts. The other 3 are the range gaps (slash, TO, long dash).
- I skipped `p-all`, which makes the same change as `b-f2-no-past`.
- Two are caught only by random days: `b-f2-past-copies` and `b-f2-reset`. `b-f2-any-line` is caught by a single row.
- These ran in the designer's stand-in for vitest, not the real one. The unbroken copy passed there first: 587, 18, 13 and 2 tests.

**Checks**

| Check | Result | Time |
|---|---|---|
| Send (a), five files, GitHub | PASSED, 740 tests | 71 s |
| Send (b), eleven files, GitHub | PASSED, 492 tests | 169 s |
| `npm run build` | passed on the second ask | 293 s, mostly queueing |
| Type-check alone | passed | 4 s |
| `npm run lint:changed` | no new finding | 46 s |
| Breaks, two lanes | all caught | 21 to 45 s each |
| `npm run docsize` | OK | not timed |

- The build's first ask did not run: chat 580's database-limits check held the PC for the full 5-minute wait.
- `docsize` defers two size overruns, neither from my files: `HANDOFF.md` by 57 and `OUTSTANDING.md` by 37.

**Where I left the design's files:** only the two titles, as ordered. My first send went out before that edit. A guard refused my in-place shell edit, so I made it with the Edit tool; the second sends include it.

**What I read into the design:** nothing in the code. One leftover: a comment above `callsigns` in `units.ts` still names `lineWords`, where that file now calls `lineRead`. I left it because the code was to be copied exactly.

**Not checked**
- The full unit suite, the browser tests and `rulecheck`: not in the order.
- Nothing on screen: these counts are not built into any screen yet.
- The design's own random-day, speed and side-by-side runs: not repeated. Its 12 days where the number goes up by one are its finding; I confirmed only the one that is now a test row.
- The design's other breaks of the earlier mend (dash, comma, point, callsigns): not run, being outside this fix's parts.

Outputs are in `D:/raptor-work/573/build3/`: `send1.txt`, `send2a.txt`, `send2b.txt`, `build2.txt`, `lint.txt`, `breaks-a.txt`, `breaks-b.txt`.
