# [DRAFT-COUNT-HANDOVER] step 1: the last fix (D4532, "finish and freeze")

Fresh Fable 5.2, thinking level high, 24 Dec 26. Brief: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-last-fix-brief.md`.
Nothing in the project was changed, nothing committed, no agent started. Everything is in `D:/raptor-work/573/last/`.

**The answer in one paragraph.** Both faults can be ended at their cause, with no new rule for the count: one fix of two
small parts, 66 lines added and 29 taken out in four code files (`final/code.diff`). No existing test value changes. The number moves only
where fault 1 itself made it wrong; fault 2's part can never move a number or a new order. One thing in the brief does not
hold as written: "no number goes up". On 12 of 51,964 random days it goes up by one, each a day of fault 1 where D4531's own
2A then applies (§3.3). I read that as inside the row; it is put to the host in §5.

## 0. Where things are

| What | Where |
|---|---|
| the four code files as they should stand | `D:/raptor-work/573/last/final/{reporting,units,listmatch,count}.ts` |
| the four test files as they should stand | `D:/raptor-work/573/last/final/{units-match,listmatch,units-count,units-wordings}.test.ts` (the last is unchanged) |
| the same as patches against the project (commit 53b8523b36) | `final/code.diff` (209 lines), `final/tests.diff` |
| the fix as exact swaps, each found once in the code as built | `run/swaps.mjs` (`F1`, `F2`, `COUNT`; `FIX` is all three) |
| the code as built, copied | `base/` · the fix applied: `proto/` |
| every other shape tried, and every break | `run/variants.mjs`, made by `node run/mkvar.mjs <folder> <sets>` |
| the checks | `run/faults.ts` (30 hand days), `run/rand.ts` + `run/days.ts` (random days, what was done known), `run/cmp.ts` (the readers' fixes side by side), `run/cases.ts` (the design's §3), `run/speed.ts`, `run/breaks.sh` |
| their output | `run/r-1.txt` to `r-6.txt`, `run/cmp-*.txt`, `run/cases.txt`, `run/speed.txt`, `run/breaks-a.txt` to `-c.txt`, `run/tsc-*.txt` |

## 1. The two causes, and the fix

### Fault 1: a number typed after a line's times is read as part of the number before them

**Cause.** The matching asks "did this line only have words added?" of the line's words with its clock times taken out
(`lineWords`). A clock leaves nothing behind, so `1 X C130 0900H - 1000H 20 PAX` reads `1 X C130 - 20 PAX`. The mend before
this one made a range one word ("two figures with a dash, a tight slash or TO between them", so that `FL240 - 260` is one
word). The dash that joined the two times is still there, and now joins `C130` and `20`: the one word `C130-20`, two figures
that never stood side by side. So `C130` is no longer among the new line's words, the line is not "given words", and Q1 (the
rule asked ahead of both tests) says nothing. The two tests then take the C130 typed below for the old line: 3 and a new
order nobody made. `count.ts`, the count written apart, did the same in its own `worded`.

**Fix.** The reader hands on, beside the words, the same words with a mark where each clock stood (`apart`:
`1 X C130 | - | 20 PAX`). Only the one question that asks which figures stand side by side (Q1's `spoken`) reads them; a
figure before a clock and a figure after it are then never one number. Nothing else reads `apart`: `words`, the wordings the
two tests compare and the times are untouched, so a time typed at the other end of a line still leaves the same wording.
`1,500 FT`, `5.5`, `FL240-260`, `FL240 - 260`, `FL240/260`, `FL240 TO 260` and `FL240–260` stay one word each: both figures
stand in one stretch.

`count.ts` in its own way: a line now comes with `parts`, its words in the stretches between its clock times, as the test
made it (it reads nothing). Its words are those of each stretch, one stretch after the other.

### Fault 2: the number right, the lines named wrongly

**Cause.** In Q1 a line typed over where it stands (1B) may have become any line below the one placed before it. Among the
ways with as many lines standing, the choice was by likeness alone. A line typed over is by definition like nothing on the
other day, so that likeness is noise: `HELO 0900H` is 0.545 like `TANKER 1000H` and 0.526 like `BUS 0930H` (they share
`00H`). So HELO was sent past BUS to the TANKER. Once Q1 has pinned HELO to a TANKER, the lineup's own rule for which of two
equal copies stood (D3336: the one added is the one at the foot) is never asked.

**Fix.** One step ahead of likeness, inside the same choice: among the ways with as many lines standing, a line typed over
is not placed on a line that reads exactly like a line of the shorter day (a copy) while a line that reads like none of them
is passed over above it as typed new. BUS reads like no old line, so HELO became BUS, and which TANKER stood is the
lineup's to say: the one at the foot is new. Likeness decides everything else exactly as before. The number is not touched:
the step only orders ways that already stand the same number of lines (`most`), and Q1 never says a new order.

`count.ts` in its own way: of the ways with the most lines standing it keeps those where the fewest lines typed over stand
on a copy while a line that is no copy is left above with nothing placed on it. The test's own check that the app names the
most alike of the count's ways (`lessAlike`) then holds unchanged.

### Which of the readers' three fixes holds in every case

Tried side by side on days where what was done is known (`run/cmp.ts`; each copy has part 1, so they differ in part 2 alone).
"As done": the lines named are the ones the maker of the day typed over, added and removed.

**Days of fault 2's kind** (lines typed over where they stand, copies of standing lines typed again, words added, 2A): 12,000 days.

| Way of mending fault 2 | Named as done | of them with 2A | with words added | Worse than as built | Other lines named the other way round | A number or a new order moved |
|---|---|---|---|---|---|---|
| as built | 7,472 | 663 | 4,385 | | 72 | |
| **the fix**: a line typed over not on a copy below a new line that is no copy | 8,696 | 768 | 4,834 | 0 | 72 | 0 |
| seat 1: every changed line worth less on a copy | 8,695 | 768 | 4,835 | 1 | 72 | 0 |
| seat 2: such a list handed to the two tests | 7,849 | 663 | 4,385 | 4 | 484 | 0 |
| the rulings' reader: the pairing left to the lineup | 7,960 | 663 | 4,497 | 0 | 592 | 0 |
| set aside: a line typed over never on a copy | 8,694 | 768 | 4,834 | 1 | 72 | 0 |
| set aside: what stands above forgotten once a line is placed | 8,368 | 737 | 4,735 | 0 | 72 | 0 |

**Ordinary days** (every kind of edit, lines dragged and retimed too): 15,978 days.

| Way of mending fault 2 | Named as done | Worse than as built | Other lines named the other way round | A number or a new order moved |
|---|---|---|---|---|
| as built | 12,466 | | 7 | |
| **the fix** | 12,477 | 1 | 7 | 0 |
| seat 1 | 12,471 | 8 | 7 | 0 |
| seat 2 | 12,469 | 1 | 15 | 0 |
| the rulings' reader | 12,471 | 0 | 16 | 0 |

- **Seat 2 (hand such a list to the two tests)** and **the rulings' reader (leave the pairing to the lineup)** do not hold
  with 2A or with another line given words: both step out of Q1, and Q1 is what holds those lists together. On the days
  with 2A they name nothing better than the code as built. They also stop naming the same lines with the days the other way
  round on 484 and 592 of the 12,000 days (72 as built): the lineup's choice among equal copies is not the same both ways.
- **Seat 1 (lower the worth of landing on a copy)** holds in every case, 2A and another line given words included, because
  it stays inside Q1's own choice. As written, for every changed line and every copy, it goes too far: a line typed over
  by a copy of the line above it, with a new line typed at the foot (`TEXACO, VIPER` made `TEXACO, TEXACO, F16`), is then
  said as "VIPER became F16, a TEXACO added", where the code as built said it as done.
- **The fix is seat 1's, narrowed to the fault:** only a line typed over, and only where a line that is no copy would be
  left above as new. On fault 2's own days the two are level (8,696 and 8,695 of 12,000 named as done, 7,472 as built); on
  ordinary days seat 1 names 8 days worse than the code as built and the fix 1 (that one is in §3.2). The fix never moves
  a number or a new order (checked on every random day, §7) and names the same lines both ways round wherever Q1 decides.

Two shapes of my own were set aside on the way, both kept as variants: "never on a copy" (`p-all`, the same as seat 1 for a
line typed over) and "what stands above is forgotten once a line is placed" (`b-f2-reset`), which missed lists with two
lines typed over one under the other.

## 2. The changed code

`final/code.diff` is the whole of it. In words, file by file:

- `reporting.ts`: `lineWords`' body becomes `lineRead`, which also gives `apart`; `lineWords` stays, with the two fields its
  test pins (`toEqual({ words, times })`), as a one-line wrapper. 5 lines of code.
- `units.ts` (`waveLines`): reads with `lineRead`, hands `[apart, apart]` to `sameLines` as a new last argument. 4 lines.
- `listmatch.ts`:
  - `sameLines(…, apart: [Naming, Naming] = worded)`; `said` (Q1's words) is made from `apart`. 2 lines.
  - `wordsAdded`: the walk that picks among the ways with the most lines standing carries one more thing, `past` (a line
    that reads like no line of the shorter day has been passed over): the cell key, `gain`, the walk forward, the worth
    table and the placing loop each take it. `COPY = n + 1` outweighs every likeness (at most 1 a line). About 12 lines.
- `count.ts`: `L` gains `parts`; `said(l)`; `given` reads `said`; among `fewest` (the ways with the most lines standing)
  `best` are those with the fewest `past`. About 10 lines.

The cost in size: the table Q1 walks has two states a cell where it had one, only on lists where some cell has a choice.
Speed: §7.

## 3. What it changes

### 3.1 The faults as given (hand days, `run/faults.ts`, both ways round)

| Day | As built | Now |
|---|---|---|
| `1 X C130 0900H - 1000H`, `TANKER 1000H` made `1 X C130 0900H - 1000H 20 PAX`, `TANKER 1000H`, `1 X C130 1400H - 1500H` | 3, a new order | 2: the C130 given 20 PAX, one line typed |
| the same with `1 X KC135 … 4 PAX`, `JET FL240 0900H - 1000H 2 SHIPS`, the in-time `VIPER 1 0900H-1000H 500 FT`, `TANKER TEXACO 1 0900 TO 1000 2 SHIPS`, `…0900-1000 2 SHIPS`, `2 X F16 0900H - 2 CHICKS`, `TANKER FL240 0900-1100 20 KLBS` | 3, a new order | 2 |
| three lines given passengers after their times, one typed | 6 | 4 |
| `2 X F16 0900H - 1000H` made `2 X F16 0900H 10 KLBS - 1000H 4 PAX`, and one typed | 2 | 2 (it was right: no figure stood before the dash) |
| `HELO 0900H`, `TANKER 1000H` made `BUS 0930H`, `TANKER 1000H`, `TANKER 1000H` | 2: "HELO became TANKER 1000H, BUS added" | 2: "HELO became BUS 0930H, TANKER 1000H added" |
| the same in the app's traffic wording, for in-times (the whole-wave line added again by the button), with another line given words, with 2A on the same list | the right number, the copy named as what the line became | the right number, the line in its place named |
| `1,500 FT`, `5.5`, `FL240-260`, `FL240 - 260`, `FL240/260`, `FL240 TO 260`, `FL240–260`, `500-1000 FT` (a number changed, the old line typed again below) | 3, a new order | the same |
| filed by D4532, not mended: the three `TANKER 0900 WX` lines; `FL240-FL260` | 3 for 2; 2 | the same |

30 hand days: 0 not as asked, 16 differ from the code as built, each one a fault's.

### 3.2 Beside the code as built, on random days

51,964 different days (six runs: traffic and in-times, lists of up to 5 and up to 8 lines; and days of fault 2's kind). Each
day was also run with each part of the fix taken out, so every difference is put down to a part.

| | Days |
|---|---|
| says the same as the code as built (number, new order and every line) | 49,664 |
| **fault 1 alone** | 224 |
| · the number goes down | 67 |
| · the same number, a new order nobody made is gone | 65 |
| · the same number and order, other lines named | 80 |
| · the number goes UP by one (§3.3) | 12 |
| **fault 2 alone**: the same number and order, other lines named | 2,053 |
| both on one list (part 1 moves it and part 2 names other lines) | 20 |
| either part alone mends it | 3 |
| **unexplained** | **0** |

Fault 2's 2,053 days: on 1,834 the lines are now named as it was done and were not; on 217 neither or both; on 2 the code
as built named them as the maker of the day did them and the fix does not. Both are lists where one line was typed in the
middle AND another was typed over with a copy of a standing line, so two stories of the same number fit:

- `HELO, JET A, F16, JET B` made `HELO, JET A, SHELL, JET A, JET B`. Done: SHELL typed in the middle, F16 typed over with
  a copy of JET A. Now said: F16 became SHELL, which stands where F16 stood, and a JET A was added. The reading the brief
  asks.
- `2.0900 TANKER, 1.0630 HELO` made `2.0900 TANKER, 2 X AH64 …, 2.0900 TANKER, JET FL240 0700H`. Done: AH64 typed in the
  middle, HELO typed over with a copy of the TANKER, JET typed. Now said: HELO became the JET, an AH64 and a TANKER added.
  HELO is kept off the copy because a new line stands above it, and between the two lines that are no copy likeness picks
  the JET, as it always has. The number is right; the line named is arguable. It is one day in 51,964; by D4532 a line
  named slightly wrongly on a rare edit is for the backlog, not for this fix.

### 3.3 "No number goes up": 12 days where it does

All 12 are fault 1 and nothing else: lines given a number after their times, and their old words typed again below. Smallest
case, now a test row:

`1 X C130 0900H - 1000H`, `1 X KC135 1100H - 1200H`, `JET 1300H` made
`1 X C130 0900H - 1000H 20 PAX`, `1 X KC135 1100H - 1200H 4 PAX`, `JET 1300H WX`, `1 X C130 0900H - 1000H`, `1 X KC135 1100H - 1200H`

- As built: 4 ("JET removed, three lines added"), because the two lines given passengers were not seen as given words.
- Now: 5: three lines given words, two typed again. This is the row's own example with TBC in place of passengers ("three
  given TBC, the first two typed again: 5, where the two tests alone would say 4"), which the code as built already counts
  as 5. The number was low only because of where on the line the words were typed.

The check for it: no day says more than the two tests alone unless a line was given words and its old words stand again
below (2A). 134 such days in all; 0 others. The speed check shows the other end of the same fault: 100 lines each given
`20 PAX` after their two times, the first typed again, was 199 as built and is 101.

### 3.4 What does not change

- Every example of D4531's row and every case of the design's §3: 90 cases, 0 say anything other than the code as built,
  number, new order or lines, either way round (`run/cases.txt`).
- The four test files as they stand in the project pass on the fix with no value changed: every tally of
  `units-count.test.ts` is the same (the bars 10 and 30, 60 made lists, 8,115 / 814 / 225, the three tallies).
- The filed limits of D4532 and the design's §4 are as built.

## 4. The reading of D4531's row to restate

Today (the agent's reading in the row): "in a list that keeps its order, where several ways of matching copies give the same
number, the one whose changed lines are most alike is taken".

It must now say, in this order:

> In a list that keeps its order, where several ways of matching give the same number: first the way in which the fewest
> lines typed over are said to have become a copy of another old line while a line that is no copy of an old line is said
> to be typed new above it; then, among those, the way whose changed lines are most alike.

Worked example for the row: `HELO 0900H`, `TANKER 1000H` made `BUS 0930H`, `TANKER 1000H`, `TANKER 1000H` is "HELO became
BUS 0930H, TANKER 1000H added" (D4532; which TANKER is the new one is D3336's: the one at the foot). Where only copies stand
above, likeness decides as before: `TEXACO`, `VIPER` made `TEXACO`, `TEXACO`, `F16 HOLD` is "VIPER became TEXACO, F16 added".

And one sentence for fault 1, beside "a number with a comma or a point in it, or a range, is one word": "only where both
its figures stand side by side on the line as typed: a number typed after a line's times is a word of its own".

## 5. For the owner

Nothing needs his decision that I can see. One thing for the host to weigh before saying so: the brief says no number goes
up, and §3.3 shows 12 days in 51,964 where it does, by one, each to the number D4531's 2A asks. If the host reads that as
outside "finish and freeze", the only way to keep those numbers down is to leave fault 1 in (the two cannot be parted: the
same reading that makes the brief's day 2 makes these 5). I would not put it to him as a question: it is his 2A.

## 6. The tests

**No existing expected value changes.** All 565 + 17 + 2 + 12 tests of the four files pass on the fix as they are.

New, all in `final/`:

- `units-match.test.ts`: one table, 22 rows, `D4532 D4531 …`, each both ways round with the lines named. 9 rows of a number
  after the times; 1 row for the number that goes up (§3.3); the three range gaps (`FL240/260`, `FL240 TO 260`,
  `FL240–260`: 3 and a new order, as the dash rows already there); 6 rows of fault 2 (the brief's day, the app's wording,
  in-times, with another line given words, with 2A, two lines typed over); 3 rows that must stay as built (typed over by a
  copy of the line above; by a look-alike; a line given words still goes to the most alike copy).
- `listmatch.test.ts`: one test at the matching itself: told where the clocks stood and not told; a range in one stretch;
  the brief's day both ways; two typed over; only a copy above.
- `units-count.test.ts`:
  - `count.ts` needs each line's `parts`. `ruled` takes a reader of them (`Read`), by default the stretches between the
    clocks the test's own `wordsOnly` takes out; the second and third sets give them from their patterns. No tally moves.
  - a fourth set of days, `laden(4532)`, 2,000 days, held against the count written apart both ways, the lines named, the
    most alike way, the hidden ids renamed. It holds what the brief lists as missing: a number typed after a line's times
    (1,310 days), a number before the times and one straight after them (618), a callsign as the In-time box saves it
    (1,059), a callsign with a letter after it (995), a number with a comma (170), a range by a slash, TO or a long dash
    (330), a line typed over beside a copy typed again (304); Q1 decided on 1,887, a new order on 399. Each tally is pinned,
    so the set cannot go hollow.

What each catches, the code broken on purpose (`run/breaks-*.txt`):

Failing tests in each file; 31 breaks, every one caught. "Random days" is `units-count.test.ts`: its new fourth set, and
where the number is above 1 its older sets too. Full output: `run/breaks-a.txt`, `-b.txt`, `-c.txt`.

| What was broken (the set in `run/variants.mjs`) | Rows, `units-match` | `listmatch` | Random days |
|---|---|---|---|
| **the code as built**, only `count.ts` mended (`COUNT`) | 14 | 1 | 3 |
| fault 2 left in: part 1 alone (`F1,COUNT`) | 5 | 1 | 3 |
| fault 1 left in: part 2 alone (`F2,COUNT`) | 9 | 1 | 1 |
| *Part 1.* no mark where a clock stood (`b-f1-mark`) | 9 | 0 | 1 |
| a space for the mark (`b-f1-space`) | 9 | 0 | 1 |
| `units.ts` hands on the plain words (`b-f1-handed`) | 9 | 0 | 1 |
| Q1 reads the plain words (`b-f1-said`) | 9 | 1 | 1 |
| one day's words marked, the other's not (`b-f1-one-day`) | 9 | 1 | 1 |
| the mark also put into the wording the two tests compare (`b-f1-words`) | 133 | 0 | 1 |
| *Part 2.* taken out (`b-f2-out`) | 5 | 1 | 3 |
| for every changed line, not only a line typed over (`b-f2-any-line`) | 1 | 0 | 0 |
| whatever stands above: never on a copy (`b-f2-no-past`, `p-all`) | 1 | 1 | 2 |
| too weak to outweigh likeness (`b-f2-weak`) | 5 | 1 | 2 |
| turned round: a copy preferred (`b-f2-turned`) | 6 | 1 | 6 |
| a copy passed over counts as a new line too (`b-f2-past-copies`) | 0 | 0 | 1 |
| what stands above forgotten once a line is placed (`b-f2-reset`) | 0 | 0 | 2 |
| the placing loop not told what stands above (`b-f2-walk`) | 1 | 0 | 3 |
| *`count.ts`.* reads the plain words (`b-count-f1`) | 0 | 0 | 1 |
| no step for a line typed over (`b-count-f2`) | 0 | 0 | 2 |
| *The gaps of the mend before.* a range by a slash (`g-slash`) | 1 | 0 | 1 |
| a range by TO (`g-to`) | 1 | 0 | 1 |
| a range by a long dash (`g-longdash`) | 1 | 0 | 1 |
| a range by any dash (`g-dash`) | 2 | 1 | 1 |
| a number with a comma (`g-comma`) | 1 | 0 | 1 |
| a number with a point (`g-point`) | 1 | 0 | 0 |
| the letter after a callsign (`g-suffix`) | 3 | 0 | 1 |
| a callsign as the box saves it: the name, the reader (`g-saved-name`, `g-saved-reader`) | 2 each | 0 | 1 each, and 1 of `units-wordings` |
| a line's times read without the callsigns; the callsigns of one day only (`g-times-callsigns`, `g-one-day-callsigns`) | 2, 1 | 0 | 0 |

So the three range gaps (a slash, TO, a long dash), which no test held, are now each held by a row and by the random days;
a number with a comma, the letter after a callsign and the saved callsign, held by rows before, by the random days too. A
number with a point and the last two are still held by rows alone: the brief did not ask for them and I added no days for them.

Two things the new tests alone do not catch and the older random days do: `b-f2-reset` (my own set-aside shape) is caught
only by the first set's `lines` and `timed lines`. That is enough, and it shows the older days already exercise fault 2
once `count.ts` knows the rule.

## 7. What I ran, and what I did not

Plain Node, bundled with the project's rolldown; the stand-in for vitest of the mend before this one. Never more than three
at once. Seconds are wall time on his PC.

| Check | Result | Seconds |
|---|---|---|
| the four test files as in the project, on the code as built | 565, 17, 2, 12: all pass | 1, 0, 7, 25 |
| the four test files as they should stand, on the fix | 587, 18, 2, 13: all pass | 2, 1, 7, 37 (side by side; the count file alone 30) |
| 30 hand days, both ways | 0 not as asked; 16 differ from built | under 1 |
| 90 cases of the design's §3 and D4531's row | 0 not as asked; 0 differ from built | under 1 |
| random days, six runs (seeds 21 to 26) | 51,964 days; 0 unexplained; 0 where the count written apart differs; 0 where a number or order differs backwards; 0 where part 2 moves a number or a new order; 0 lines read otherwise than made | 238 added up (about 105 by the clock) |
| the readers' fixes side by side | §1 | 181 by the clock (27,978 days, each on seven copies, both ways) |
| speed, 14 shapes of 40- to 100-line lists, each both ways, best of five | slowest 15.8 ms (as built 17.8); none slower beyond noise | a few, not timed |
| type-check of my copy with the project's settings | 0 errors in the four code files; the test files' errors are the stand-in's missing types, the same five kinds as on the code as built | under a minute, not timed |
| breaks | §6 | about a quarter of an hour by the clock, three lanes; not timed exactly |

**Not checked, and why.**

- No project test run, build or browser: the brief forbids them on his PC. So `npm test`, `npm run build`, the lint, the
  rule check and the document check have not seen these files. The real vitest may time the tests differently.
- Nothing on screen: the counts are not built into any screen yet.
- The project took `main` in while I worked (53b8523b36 to 6cc61cdadb). The nine files this fix reads or changes are byte
  for byte the same, and both patches still apply (`git apply --check`, nothing applied). Of the rest of the engine,
  `inputs.ts` and `publish.ts` differ from my copy: they are in the bundle of `units-count.test.ts` and not on the path of
  a wave's lines, so I did not run again on them.
- The random days are made by one maker of mine (`run/days.ts`). Words it never types are not covered: other letters after
  a time than H, times typed as words, a line with three or more clock times and numbers between each.
- Lists longer than 8 lines were checked only for speed and for the number, not against the count written apart (it tries
  every way and is too slow there).
- Where the two tests decide (not Q1), which of two equal copies is named still differs the two ways round on 117 days in
  51,964, as built: the lineup's own choice (D3336), not touched.
- Fault 2's fix is in Q1 alone. A list where something was also retimed or moved goes to the two tests as before, and a line
  typed over there is paired by the lineup as built.


---

## The host's check and decisions (chat 573, 24 Dec 26, Opus 5.6)

**Accepted as it stands.** The code difference was read whole. Every find of the three readers gives what was asked; nine recorded case files of the earlier rounds are unchanged to the letter; the host's own
separate count shows the same known kinds of difference as on the mend, none new; the wordings check the one known naming difference.

1. **The 12 days that go up by one** are his 2A reaching a line that is now rightly read as given words (three lines given a number of passengers, two typed again: 5). He was told that number for TBC; accepted.
2. **The two readings of §"to restate"** go into D4531's row, checked by a fresh Opus.
3. **The one day still named arguably** is filed under D4532, not mended.
4. After this fix is built and read, the matching is frozen (D4532).
