<!-- The builder's report on the mend (a fresh Opus, high) for chat 566, 24 Dec 26, word for word. -->

**Status: READY FOR INDEPENDENT REVIEW**, finished 04:26. Two things need you before a commit or going live:
1. **The document check (`npm run docsize`) is RED, 2 problems, both from my comments.** They tag the unanswered question as `READING D4470`, and D4470's full row has no "READING, OPEN" mark. Records are not mine to write. Either add the mark to the row (is a line whose word was CHANGED in place still that line: no, as built now; the other: yes), or reword the two comments.
2. **Two expected values wait for his answer to the design's question 1:** the altitude typed over a line, and the two tankers changing times. The comments beside them say so.

Nothing committed, pushed to the branch or switched.

## Files changed (`D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/raptor-port/`)
- `src/engine/listmatch.ts` and `src/engine/units.ts`: byte for byte the design's files (sha1 checked).
- `src/engine/count.ts`: the design's file plus the lint mends below.
- `src/engine/listmatch.test.ts`, `units-match.test.ts`, `units-count.test.ts`.
- `src/engine/units-wordings.test.ts`: NEW, the wording test in a file of its own.
- `docs/file-map.md`: the `listmatch.ts` and `units.ts` rows.

## The tests against the code as built
GitHub run 51427149714: FAILED, 30 failed.
- **`units-match`, 17 failed:**
  - the altitude row;
  - VL and RU change times, short and in full; VIPER 1 and 2; one cancelled and one new; BM typed over VL;
  - two tankers; heights with a space before FT; 1 X and slashes;
  - a bare time given a word; seven given a word; six slipped;
  - the twins after Q2; first with first;
  - the limit test (six/seven, now eleven/twelve); twelve in-times; the time bound (1,507 ms).
- **`units-wordings`, both failed:** the wordings disagreed on 101 of 1,939 in-time days and 26 of 2,020 traffic days.
- **`units-count`, 3 failed:** at least two on the tallies; the third stopped first at a floor of mine that I later removed. The old test file run on the mended code also fails exactly 3 of 11.
- **`listmatch`, the other 8:** nearly hollow. `sameLines` used to return a plain list, so the new helper found nothing. Only the new after-a-slip test there says anything about behaviour.
- **New tests that already passed on the old code:** heights with no space before FT; his Q1 example, short and in full; "a line with no time is further"; "the most alike pair in a new order". The likeness bound of 200 was not in the failures either.

## Expected values changed (the design's table, no other)
| Test | Was | Now | Ruling |
|---|---|---|---|
| `units-match`, another altitude typed over a line | 2 | 3 with a new order | D4470 Q1, narrower reading, WAITS FOR HIS ANSWER |
| `units-match`, seven lines given a word | 15, new order | 14, none (beside it: eleven 22 none, twelve 25 new order) | D4470 Q1 |
| `units-count`, timed lines | 308 and 95 | 310 and 96 | D4470 Q1 |
| `units-count`, a choice of copies | 125 | 126 | D4470 Q1 |
| `units-count`, a new order | 1,034 | 1,044 | D4470 Q1 |

- The likeness bounds went from 1,000 to 200 in three places; I found no fourth.
- Two test titles changed with their values: the altitude row and the limit test. No test was removed or loosened.

## New tests
- **Wording test:** the same edits written in three in-time wordings and two traffic wordings, both ways. Every line has a time, because a line without one has no `0600H:` in the full wording.
  - Met: 1,939 and 2,020 different days, of which 386 and 229 have a new order.
  - Floors held: 1,900 and 2,000 days, 380 and 220 new orders, 800 each with a line on another's old time.
- **The most alike in lists Q1 or Q2 decided:** it holds as it stands, using `Story.alike`. It is thin: only 11 timed-line lists and 33 in the third set had more than one way to say it (floors 10 and 30). The second set had none, so I left it out there.

## The breaks
Run on copies, in a stand-in runner built from the design's, not the project's own runner. Unbroken copy: everything passes except two seeded tests in `units`, which fail the same way with and without a break (the design saw the same two on the old code). They pass on GitHub.

| Break | Caught by |
|---|---|
| W | 10 in `units-match`, 3 in `units-count`, both wording tests |
| K | twelve in-times each given a word |
| H | `units-match` "Q2 of two equal lines…", `listmatch` "after a slip…" |
| R | "Q3 first with first among the lines that did not stand" |
| L | the eleven/twelve test only; the 1-second bound did not catch it on this PC |
| My own: likeness ignored in Q1 and Q2 | the third random set in `units-count` |

K, R and L each hang on a single test.

## Checks on the mended code
- **The 13 files you listed plus the new one:** PASSED, 1,036 tests in 14 files, 75 s (run 51428098129). After that I changed only comments.
- **The four changed test files, final text:** PASSED, 526 tests, 248 s, of which 182 s was waiting for a machine (run 51429733884).
- **`npm run build`:** pass, final text. **`npm run lint:changed`** (new file included): no new finding.
- **`units-count` took 25 s on GitHub tonight,** and 27 s with the old code, not 15 s. My additions cost about 1 to 2 s on this PC. No days were cut. The wording test takes about 6 s there.

## Where I left the design's files, and why
Only `count.ts`:
- Q1's words are sets, which mends the finding you named.
- `nearest` had three new lint findings in the design's own text (one array lookup in a loop, two non-null assertions). Same logic, rewritten with sets and a local variable.
- `Story` is exported for the test.

The random days still agree with it.

## What I read into the design
- The third break test in its list ("the lines the tests join") uses a wave with a formation for every callsign, as its hand cases did.
- The two-tankers test is new, but rests on the same unanswered question, so I marked it too.

## Not checked
- The app in a browser: no screen uses this count yet.
- The design's own long random runs (28,000 and 12,000 days): not repeated.
- The design's limit (a), `TANKER 0900, TANKER SHELL 1000` with SHELL moved to the other line, reads 2: no test holds it, as part 6 does not list it.
- The design's unproved assumption that the limit is reached alike forwards and backwards: held only by the cases tested.

Scratch, outputs and break copies: `D:/raptor-work/566/build2/`.
