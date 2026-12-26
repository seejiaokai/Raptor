<!-- The builder's report (a fresh Opus, high) for chat 566, 24 Dec 26, word for word. -->

**Status: READY FOR INDEPENDENT REVIEW.** Two things for you to judge: the limit stays at six, and `units-count.test.ts` is over 10 seconds. Nothing committed or pushed. The only branches pushed were the tests-send tool's own spare ones.

## Files changed (`D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/raptor-port/`)
- `src/engine/listmatch.ts`, `units.ts` and `reporting.ts`: the design's part 3. In `reporting.ts` only the "THE WORDS OF A LINE…" block with `clocklessWords` changed.
- `src/engine/count.ts`: new. The count written from the rulings' rows, read by the tests only.
- `src/engine/units-match.test.ts`, `units-count.test.ts`, `listmatch.test.ts`
- `docs/file-map.md`: the rows for the three files, and a new row for `count.ts`.

## The new tests failed first
With today's code: **FAILED, 43 failed** (run 51396083150, output in `D:/raptor-work/566/build/send1-before.txt`).
- `listmatch`: 3. `units-count`: 3 (timed lines, shared callsigns, heights).
- `units-match`: 37. These are the changed values, 28 of the worked cases (four of the reader's five among them), the empty note, four reader words, and the limit test.
- The reader's fifth case, `VL 10:00, VL 08:00, RU 07:00`, is one of the 28 only in the sense that it also failed: all five of his cases failed on today's code.

New tests that already passed on today's code, because they hold what works now:
- **Q1:** reworded and retimed; no word left; a dash is no word; no time; no fewer; only ties; never one look-alike removed and another added; same words before same formation (the first case); a line that read the same (would make fewer); one in-time left for a formation.
- **Q2:** known by formation, dragged; two gaps; past one not like it; dragged as it was; number not the same.
- **Q3:** times cannot tell; lost its time; of two equal lines the one in its place.
- **Others:** the H before the point; one row saved as two; five of the nine D4471 words; the list of 500.

## Expected values changed
Exactly the design's list, each with a comment giving old, new and ruling. No other value needed changing.

| File | Case | Used to expect | Expects now | Ruling |
|---|---|---|---|---|
| listmatch | a1, a2 → a2, a3 | a1 became a3, crossing | a1 gone, a3 come | D4470 Q2 |
| listmatch | T 0600, T 0900, S → S, T 0910, T 0610 | first with first | nearest time | D4470 Q3 |
| listmatch | likeness asked in a new order | more than 0 | 0 | D4470 Q3 |
| units-match | TANKER 0600H, 0900H swapped under ST | 0600H became 0910H | 0600H became 0610H; still 3 | D4470 Q3 |
| units-match | VL 06:00, 07:00 under RU | 06:00 became 07:30 | 06:00 became 06:10; still 3 | D4470 Q3 |
| units-match | 100 look-alikes, likeness asked (two tests) | 0 | under 1,000 | D4470 Q3 |
| units-match | the same, one fewer on one day | 9,702 to 9,801 | under 1,000 | D4470 Q3 |
| units-count | timed lines: new order / open with a new order | 334 / 118 | 308 / 95 | D4470 Q1, Q2 |
| units-count | shared callsigns: new order / choice of copies | 452 / 126 | 429 / 125 | D4470 Q1, Q2 |
| units-count | heights: known by formation / new order | 283 / 1,100 | 292 / 1,034 | D4470 |

- As the design says, the waves' count now comes from `count.ts`, and every name is held against it.
- The two crosswise tallies (494, 264) went with their check and its helper `uncrossed`.
- Four existing titles were reworded to stay true, and two more took a D4470 prefix.
- The words of `1.0900 TANKER` did not change.

## The limit: left at six
Milliseconds on this PC, which other chats were also using. The slower of both directions:

| Shape | 6 | 7 | 8 | 9 |
|---|---|---|---|---|
| Design's own growing shapes (slowest seen) | 27 | 33 | 25 | 26 |
| Twelve formations reworded, one line added | 2 | 2 | 2 | 2 |
| As many in-times as the limit, at different times, reworded, one added | 3 | 6 | 12 | 19 |
| The same, all at one time | 11 | 21 | 83 | 226 |
| 100 lines at one time all reworded, no look-alike left | 50–82 at every limit, today's noise | | | |
| 100 lines at one time all reworded, look-alikes of some dragged below | **2,100** | 3,500 | 7,200 | 15,900 |

- **By your rule:** no limit keeps every shape under 60 ms, six included, so I left six.
- **What the slow shape is:** I built the last row myself. The design's page did not see it (its slowest was 57 ms). It needs 100 lines, so hand-made data. With 20 lines the same shape takes 7 to 14 ms at every limit.
- **What six costs, seen:** seven in-times each given a word, with one line added, count 9 with a new order where 8 is right. Eight count 10.
- **If you weigh only lists a person would type:** seven stays under 27 ms. It is one number plus the limit test (`said(6)` / `said(7)`).
- Six and one past it are held by a test, and the known limit is written beside the number.

## Breaks
All 38, on copies of the built files, against the project's four test files and beside the whole text. **37 are caught.**

| Break | Tests failing | Break | Tests failing |
|---|---|---|---|
| B1 | 16 | C6 | 8 |
| B2 | 11 | C7 | 2 |
| B3 | 7 | C9 | 1 |
| B4 | 5 | D1 | 2 |
| B5 | 8 | D2, D4, D5, D6 | 1 each |
| B6 | 4 | D3, D7 | 7 each |
| B7 | 2 | E1 | 18 |
| B8, B9, B10, B11 | 1 each | E2 | 20 |
| C1 | 10 | E3, E4 | 3 each |
| C2 | 41 | E5 | 7 |
| C3 | 2 | E6 | 30 |
| C4 | 3 | R1 | 5 |
| C5 | 1 | R2, R4 | 1 each |
| | | R3, R5 | 3 each |

- `units-match` catches every one of the 37.
- **E7** (an old line passed over before a new one) fails no test, as the design says. Beside the whole text it changed names on 14 of 498,600 pairs, never the number.

## Checks

| Check | Result |
|---|---|
| All 13 test files on GitHub, final code | **PASSED, 1,013 tests, 82 s** (run 51405041764). After it only one comment was reworded |
| `npm run build` | passed, final text |
| `npm run lint:changed` | no new finding. It first found two array lookups in `listmatch.ts`; fixed with a set |
| `docsize`, `rulecheck` | OK |
| Built files beside the prototype | 264,344 different random days, both ways: every line identical, in the same order. The project's `count.ts` against the design's: 105,734 pairs of lists, no difference |
| Design's count beside the built files | 69,121 pairs of lists, both ways: no wrong number or order. 8 are the known "formations asked once" departure. 3 "less alike" labels are identical twins, as on the design's page |
| Whole days beside today's code | 7,800 pairs: every difference is Q1, Q2, Q3 or the empty note |
| Odd data | 31,550 pairs: never stops where the stored comparison does not |
| 100 lines a list, run in turn with the prototype | the same times (slowest shape 30–45 ms each) |

**Not met: `units-count.test.ts` under about 10 seconds.** Alone on GitHub it took 15.3 s. On this PC it took 25–34 s under load, where today's version took 22–31 s in the same minutes. Most of the time is `unitsOf` and the stored comparison on the existing days; the new count is about a tenth. I cut no days or runs.

## Where I left the prototype
No behaviour differs.
- `listmatch.ts`: long lines split, one small helper for the formation pairs, sets for two lookups, comments.
- `count.ts`: tidied. The unused switches (`again`, `noQ1`, `t3`) and the cap of four reworded lines were taken out.

## What I read into the design
- "Every shape" for the limit includes look-alikes left on both days, since only those make Q1's work grow.
- `clocklessWords` stays exported, as the design has it. Only tests use it now.

**Readings:** I met none beyond those already in the rows of D4470, D4471 and D4314. The design's questions A to D are built as its page says.

## Not checked
- The whole test suite, and any browser or screen; nothing calls this count yet.
- The other chat's coming `reporting.ts` changes.
- 7, 8 and 9 were tried only on scratch copies, not against the project's tests.
- Speed on a quiet PC: other chats were running throughout.

Scratch: `D:/raptor-work/566/build/`.
