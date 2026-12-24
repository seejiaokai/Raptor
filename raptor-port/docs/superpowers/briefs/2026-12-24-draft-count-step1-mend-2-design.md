# The count of a wave's in-time and traffic lines: one mend for D4531

Design for [DRAFT-COUNT-HANDOVER] step 1, mend 2. Written 24 Dec 26 by a fresh Fable 5.2 on high thinking, from
`raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-mend-2-brief.md`. Nothing in the project was changed.
The final code text is in `D:/raptor-work/573/mend/proto/engine/` (only `listmatch.ts`, `units.ts`, `reporting.ts` and
`count.ts` differ from the project's); the four test files as they should stand are in
`D:/raptor-work/573/mend/tests/`; everything run is in `D:/raptor-work/573/mend/run/`.

## 0. In short

- **One rule, in one place.** Q1 is still one question asked of the whole list before the two tests. It now reads a
  list as *nothing moved* when all that was done to it is words added to lines, lines typed over where they stand that
  are like nothing on the other day (his 1B), and lines typed new; a line given words may leave its old words to a
  line typed new below it (his 2A). Where Q1 does not hold, the two tests decide the whole list exactly as built. So
  no list is ever read partly by one rule and partly by another.
- **1B is sound**, on one condition that the design adds and the tests hold: lines that read exactly the same stay
  the same line unless the old words were plainly typed again, **as a new line**, below the line given words (§1.3).
  On the row's wording alone the wide rule said 4 where 3 is right, and 3 where 2 is right, on lists where nobody
  typed a line again. With the condition, Q1 says more than the two tests only where 2A asks, and that follows from
  how the rule is made (§1.7), not only from trying.
- **1B and 2A never touch the same line.** A typed-over line is like nothing, so it has no copy; and a line that
  reads like an old line which may have been given words is that old line or a line typed new, never what a
  typed-over line became. That is the answer to "will mixing rules create more problems": inside Q1 each line is read
  by exactly one of four things (stood, given words, typed over, typed new), and the only place two of them lean on
  each other is 2A's own.
- **1B can be taken out whole**: hand `null` for `over` at the two calls of `wordsAdded`. The rule is then the narrow
  rule with 2A and the mended readings.
- **Nothing is his to decide.** Four of the agent's readings in the row need restating by the host (§5).
- 3A stays as built. The three readings the reads found are mended (§1.1).

## 1. The rule, whole

### 1.1 How a line is read

A line has its **words** (what is left once its clock times are taken out), its **clock times**, and, an in-time
only, the **formations it names**. That is as built, but for three mends:

1. **A callsign's figures are no clock time, however the app keeps them.** VIPER 101 is the wave's own callsign typed
   so, kept by the In-time box as VIPER 01:01, or typed with a letter after it (VIPER 101 L, VIPER 101 H/O). As built,
   the letter was taken for the clock's own H or L, so `VIPER 101 L 0900` read as the word VIPER at 01:01 and 09:00;
   and a line kept as `VIPER 01:01 …` named no formation, because only the typed callsign was handed to the reader.
   Now only the figures are asked for (`lineWords`), and the reader is handed each formation a second time under its
   saved callsign (`formationsNamed`). The reader itself (`parseReportingLines`) is not changed.
2. **A number with a comma or a point in it, or a range, is one word**: `1,500`, `5.5`, `FL240-260`, `500 - 1000`,
   `500/1000`, `500 TO 1000`. So 500 FT made 1,500 FT, or FL240 made FL240-260, is a word *changed* and never a word
   *added*. A range reads the same however it is joined (`spoken`). Joined only between two figures.
3. **3A, his ruling, as built:** a line with no clock time, given words, is still that line (`VIP` made `VIP WX`).

Numbers the app cannot know are a name (SQ 321, C-130, a frequency) are read as before (D4471, D4314).

### 1.2 Q1, asked first, of the whole list

Put the day with **fewer lines** on the left and the other on the right (with equal lines, either: the answer is the
same). Go down both lists together, never back up, and give every left line a right line **of its own**. A left line
may take a right line that

- **reads exactly the same**: it stood;
- **is it with words added**: the same clock times, every one of its words still there in their order, and at least
  one more (a line changed only by a mark, a capital or the way a clock is typed counts here too);
- **is anything at all, if the left line is like nothing on the right day** (1B): it was typed over where it stands.

Right lines that nobody took were **typed new** (where the right day is the earlier one: deleted).

**"Like nothing" (1B) is asked of the left line alone.** It is like a right line if that line reads exactly the same;
or has the same words apart from clock times; or is it with words added or taken off at the same clock times; or, an
in-time, names the same formations. A line that is like any line of the other day, wherever that stands, is never
"typed over": it may only stand or be given words, and if it can do neither Q1 says nothing. So a line only retimed,
moved or swapped never passes for typed over.

**"Where it stands"** needs no extra test: every left line gets a right line in the same order, so a typed-over line
and what came in its place stand between the same neighbours.

If the list can be read so in **no way**, Q1 says nothing and the two tests decide the whole list (§1.4).
If it can, in one way or several, the way where **the most lines stood** is taken (the fewest changes); of those, the
way whose changed lines are the most alike (D3283); then the earlier place. Then:

- the **number** is the right day's lines less the lines that stood;
- there is **no new order**;
- each line given words is one changed line, each line typed over is one changed line ("JET 1100 became TANKER 1200"),
  each line typed new is one added line.

### 1.3 Lines that read exactly the same (2A, and what keeps it small)

Lines that read exactly the same are the same line. Q1 parts a line from its copy in one case only, his 2A: **the
line was given words, and its old words were typed again exactly, as a new line, below it.** Three checks hold
that, each counted by hand:

- **(a) Copies first.** Count the lines of one reading from the foot of each list: the last with the last, the last
  but one with the last but one. A right line so counted to a left line is that line. It may be a line typed new only
  if its left line has **already been given a line higher up**. So `VL 06:00, RU 07:00` made `VL 06:00 WX, RU 07:00,
  VL 06:00` is VL given WX and one line typed (2A: 2, no new order); and `BUS 0800, TANKER 0900, HELO 1000` made
  `TANKER 0900, HELO 1000, TANKER 0900 WX, HELO 1000 WX` is not Q1 at all: TANKER and HELO stood, and the tests say 3.
- **(b) Typed new, and nothing else.** Take a right line that reads exactly like a left line, where that left line
  **may itself have been given words**: the right day has another line that is it with words added (or with only a
  mark changed). Such a right line is the old line, or a line typed new. It is **never a line given words, and never
  what a typed-over line became.** So `TANKER 0900 WX, TANKER 0900` made `TANKER 0900 WX HOLD, TANKER 0900 WX, BUS` is
  not "each given a word" (the second would take the very words the first left; the tests say 2, that reading 3). And
  `ST 0600, SQ 322 0930` made `ST 0600 WX, ST 0600` is not "ST given WX, SQ typed over by ST 0600": ST 0600 stood,
  SQ 322 went and a line was typed (2 either way). Where no right line is the old line with words added, the old
  line can only have stood, and a spare line that reads like it may be anything: `JET 0640, TANKER 0650, TANKER` made
  `TANKER 0650, TANKER 0650, TANKER WX` is JET typed over by a second TANKER 0650 and TANKER given WX (2).
- **(c) A mark is not a word.** A line changed only by a mark, a capital or the way its clock is typed never leaves
  its old reading to a line below.

With the fewest changes taken first, 2A needs another old line between the line given words and the line typed
again: `TANKER 0900` made `TANKER 0900 WX, TANKER 0900` is 1 (the old line stood, a new one above it), as the row says.

**Where two lines were typed again:** each is one added line. `TANKER 0900, HELO 1000, JET 1100`, all three given TBC
and the first two typed again at the foot, is 5 (three changed, two added), where the two tests alone would say 4.
That is the one kind of list where Q1 says more than the tests, and it is what 2A asks.

### 1.4 Where Q1 says nothing

The two tests (the same words apart from clock times; then, an in-time, the same formation), Q2 (a slip), Q3 (the
nearest time), the new order and the pairing of what is left over are **as built, not a letter changed**. Q1 holds
for the whole list or not at all.

### 1.5 What came out and what went in

Came out: the narrow rule's condition that Q1 parts no two lines that read the same (`most[0][0] === shared`).

Went in, all inside `wordsAdded` and the few lines of `sameLines` that call it:

| | what | where |
|---|---|---|
| 1B | a line like nothing on the other day may take any line | `over`, `kin`, `alone` |
| 2A | copies first, counted from the foot | `until`, `bound` |
| | the old words go to a line typed new and to no other | `tied` |
| | a mark is not a word | `given` |
| | the fewest changes | `most` (as built, now without the `shared` test) |
| readings | one-word numbers; the letter after a callsign; the saved callsign | `spoken`; `lineWords`; `formationsNamed` |

`pairLines`, the two tests, Q2, Q3, `lineup.ts`, `trafficmarks.ts`, `canonical.ts` and what `lineClocks`,
`intimeFold`, `intimeTime`, `parseReportingLines` and `heights` return are untouched (checked: §7).

### 1.6 Every pair of rules that can meet on one list

Q1 holds for the whole list or says nothing, so **no rule inside Q1 ever meets the two tests, Q2, Q3 or a new order
on one list.** What can meet is inside Q1, and the readings with everything:

| the two | an example (earlier day → later day) | what happens |
|---|---|---|
| words added × typed over (1B) | `TANKER 0900, HELO 500 FT 1000, JET FL240 1100` → `TANKER 0900 WX, HELO 600 FT 1000, JET FL250 1100, TANKER 1200` | each line by itself: 4 (his example; 6 as built) |
| words added × its old words typed again (2A) | `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 06:00` | the line given words and one added: 2, no new order |
| 2A × the fewest changes | `TANKER 0900` → `TANKER 0900 WX, TANKER 0900` | the old line stood, one typed above it: 1 |
| 2A × 2A | three given TBC, the first two typed again | 5: each typed again is one added line |
| 1B × 2A, on different lines | `TANKER 0900, HELO 1000, JET 1100, BUS 1200` → `TANKER 0900 TBC, HELO 1000 TBC, JET 1100 TBC, CAR 1200, TANKER 0900` | BUS typed over by CAR, three given TBC, one typed again: 5 (7 as built) |
| 1B × 2A, on one line | `ST 0600, SQ 322 0930` → `ST 0600 WX, ST 0600` | never: a line that reads like the old ST 0600 is ST 0600 or a line typed new, so SQ is not "typed over" by it. Q1 says nothing; the tests: SQ gone, ST 0600 WX typed: 2, as built |
| typed over × an equal copy to spare | `JET 0640, TANKER 0650, TANKER` → `TANKER 0650, TANKER 0650, TANKER WX` | TANKER 0650 stood; JET typed over by the second TANKER 0650; TANKER given WX: 2 (3 as built) |
| typed over × typed new, side by side | `TANKER 0900, BUS 0800, HELO 1000` → `TANKER 0900 WX, TANKER 0900, HELO 1000 WX, HELO 1000` | the fewest changes: both old lines stood, BUS typed over, one line typed: 2 |
| typed over × a look-alike elsewhere | `TANKER 0900, TANKER 1000, HELO 1100` → `TANKER 0900 WX, JET 1000, HELO 1100, TANKER 1200` | TANKER 1000 is like TANKER 1200, so it is not "typed over": Q1 says nothing, the tests say 4 with a new order (a limit, §4) |
| typed over × formation (in-times) | `VL 06:00, RU 07:00` → `RU BRIEF 06:00, VL BRIEF 07:00` | each names a formation the other day names: not typed over; the tests know them by formation: 3 |
| words added × a line given the words another left | `TANKER 0900 WX, TANKER 0900` → `TANKER 0900 WX HOLD, TANKER 0900 WX, BUS` | never (b): Q1 says nothing, the tests say 2 |
| copies × a line deleted | `BUS 0800, TANKER 0900, HELO 1000` → `TANKER 0900, HELO 1000, TANKER 0900 WX, HELO 1000 WX` | copies first: Q1 says nothing, the tests say 3 |
| 3A × 1B | `VIP, TANKER 0900` → `BUS LATE, TANKER 0900 WX` | VIP, like nothing, typed over; with `VIP WX` on the later day it would be the line given WX, never typed over |
| a reading × Q1 | `HELO 500 FT 0900H, TANKER 1000H` → `HELO 1,500 FT 0900H, TANKER 1000H, HELO 500 FT 1100H` | 1,500 is one word, so no word was added; HELO 500 FT has a look-alike, so it is not typed over; the tests: 3 with a new order (2 as built) |
| both ways round | any | the day with fewer lines is always the left one, so the same pairs are found from either side |

### 1.7 Why Q1 says more than the tests only where 2A asks

Q1's number is the longer day's lines less the lines that stood. The two tests can never say fewer than the longer
day's lines less the lines the two days share, copy for copy: every other line of the longer day is counted once,
changed or added. So Q1 can say more than the tests only where it parts a line from its copy. Then:

- the copy is not a line given words and not what a typed-over line became: by (b), since its old line was given
  words, it can only be the old line or a line typed new;
- by (a) it stands below its old line;
- its old line was given words, not typed over: a typed-over line is like nothing, so it has no copy.

So wherever Q1 says more than the tests, a line was given words and its old words were typed again below it as a new
line. That is 2A, and nothing else. It is how the rule is made, and it was also tried (§7).


## 2. The changed code text

The final files are whole in `D:/raptor-work/573/mend/proto/engine/`: `listmatch.ts`, `units.ts`, `reporting.ts`,
`count.ts`. Below is every changed function, cut from those files by script. For the builder:

- Copy the four files over the project's, or apply the functions below; then `diff` against the project: nothing
  else may differ. `lineup.ts`, `trafficmarks.ts` and `canonical.ts` are not touched.
- Every `D4530` in `listmatch.ts` and `units.ts` now reads `D4531`, which restates it whole.
- **To take 1B out whole:** in `sameLines`, hand `null` instead of `alone(0)` and `alone(1)`. Nothing else changes;
  `kin`, `alone` and `names` are then unused and go with it. The prototype with that done was run beside the full one
  on every day below.
- `over` typed-over pairs are handed back as places like every other, so `pairLines` is not changed and the number
  is always the longer day's lines less the lines that stood.
- Cost: `wordsAdded` is still one table, a cell for each line of one day against each of the other. `kin` is asked
  once for each pair of lines (100 lines: 10,000 short comparisons). Timings: §7.

### 2.1 `listmatch.ts`: what a word is (`spoken`)

Replaces the one line `const spoken = …` and the end of the comment above it.

```ts
   D4531: A NUMBER WITH A COMMA OR A POINT IN IT, OR A RANGE, IS ONE WORD (1,500 · 5.5 · FL240-260 · 500 - 1000), so a number
   made another number is a word changed and never a word added: 500 FT made 1,500 FT, FL240 made FL240-260. Only between
   two figures: a comma or a point; or what joins a range, as the reader of heights joins one (reporting.ts, heights): a
   dash of any kind, a slash typed tight, or TO. A range reads the same however it is joined. */
const RANGED = /(\d)(?:\s*[-\u2010\u2011\u2013\u2014\u2212]\s*|\/|\s+TO\s+)(?=\d)/g
const WORD = /(?:[\p{L}\d]*\d[.,-](?=\d))*[\p{L}\d]+/gu
const spoken = (words: string) => words.toUpperCase().replace(RANGED, '$1-').match(WORD) ?? []
```

### 2.2 `listmatch.ts`: `wordsAdded`, whole, with its comment

Its fourth argument was `shared: number`; it is now `over: boolean[] | null`, and `grown` gives back 0, 1 or 2.

```ts
/* Q1 (D4531). EVERY LINE OF THE SHORTER DAY HAS ITS OWN LINE ON THE LONGER ONE, GOING DOWN BOTH LISTS AND NEVER BACK UP. On it:
     - it reads exactly the same: it stood;
     - or it is that line with words only added (`grown`);
     - or, 1B, it was typed over: only a line that is like nothing on the longer day (`over`), and then whatever stands there
       is what came in its place.
   Every other line of the longer day was typed new (or, the days the other way round, deleted). Then nothing was moved,
   retimed or swapped, there is no new order, and the number is the longer day's lines less those that stood.
   2A. A LINE GIVEN WORDS MAY LEAVE ITS OLD WORDS TO A LINE TYPED BELOW IT, AND TO NO OTHER (`bound`). Otherwise lines that
   read the same are the same line, as in the tests: a line of the longer day that reads exactly like lines of the shorter
   day still to come is one of them, unless the longer day has more of that reading from there down than the shorter has
   left. So VL 06:00, RU 07:00 made VL 06:00 WX, RU 07:00, VL 06:00 is the line given WX and one typed; and BUS, TANKER made
   TANKER, TANKER WX is not this at all (TANKER stood, a line went and one came: the tests' to say). No way that parts no
   two equal lines is ever refused by it: such a way leaves no copy over.
   THE OLD WORDS ARE LEFT TO A LINE TYPED NEW, AND TO NO OTHER (`tied`). A line of the longer day that reads exactly like an
   old line which may itself have been given words (the longer day has a line that is it with words added, or a mark
   changed) is that old line, or a line typed new below it: never a line given words, never what a line typed over
   became. So TANKER 0900 WX, TANKER 0900 made TANKER 0900 WX HOLD, TANKER 0900 WX, BUS is not two lines each given a word,
   the second taking the words the first left; and ST 0600, SQ 322 0930 made ST 0600 WX, ST 0600 is not ST given WX with SQ
   typed over by its old words. In both the line that reads the same stood, and the tests say what happened. Where no line
   of the longer day is the old line with words added, the old line can only have stood, and a line to spare that reads
   like it may be anything: JET, TANKER 0650 made TANKER 0650, TANKER 0650 is JET typed over.
   A line changed only by a mark leaves none of its old reading below it either (`given`): a mark is not a word.
   SO WHEREVER THIS SAYS MORE THAN THE TWO TESTS WOULD, A LINE WAS GIVEN WORDS AND ITS OLD WORDS WERE TYPED AGAIN BELOW IT AS A
   NEW LINE: his 2A, and nothing else. The tests never say fewer than the longer day's lines less the lines the two days
   share, so this says more only where it parts a line from its copy; the copy is then a line typed new (`tied`), below
   its old line (`bound`), which was given words (a line typed over is like nothing, so it has no copy).
   Of the ways there are, the one where the most lines stood: the fewest changes. So a line given words and typed again
   straight below, with no old line between, is the old line and a new one above it (TANKER 0900 made TANKER 0900 WX,
   TANKER 0900 is 1). Then the way whose changed lines are the most alike (D3283), then the earlier place.
   It is one table, a cell for each line of the one day against each of the other: most[i][j] is the most lines that can
   stand while short[i..] is placed in long[j..], or NONE. No memory beyond it and no limit.
   Given back: where each line of the shorter day stands, a line typed over with what came in its place. Which of two equal
   copies stood is not settled by it: pairLines keeps only the places that read differently, the lineup takes the copy the
   traffic marks take (D3336), and the number is the same whichever it is, since every line of the shorter day is placed
   either way. */
function wordsAdded(short: string[], long: string[], grown: (i: number, j: number) => number, over: boolean[] | null, like: Like): Place[] | null {
  const n = short.length, m = long.length, NONE = -1
  if (n > m) return null
  // 2A. `until[j]`: the last line of the shorter day that long[j] may still be one of. Counted from the foot: the last line
  // of a reading on the longer day is the last of that reading on the shorter one, the last but one the last but one.
  const copies = new Map<string, number[]>(), theirs = new Map<string, number[]>(), until = new Array<number>(m).fill(-1)
  short.forEach((x, i) => copies.has(x) ? copies.get(x)!.push(i) : copies.set(x, [i]))
  for (let j = m - 1; j >= 0; j--) {
    const at = copies.get(long[j])
    if (!at) continue
    const below = theirs.get(long[j]) ?? []
    theirs.set(long[j], [...below, j])
    if (below.length < at.length) until[j] = at[at.length - 1 - below.length]
  }
  const bound = (i: number, j: number) => i <= until[j]
  // `tied[j]`: long[j] reads exactly like an old line that may itself have been given words: some other line of the longer
  // day is that old line with words added, or with a mark changed. Then long[j] is the old line or a line typed new, and
  // no line given words or typed over stands on it. (Where it is not tied, `bound` only saves work: an old line that
  // cannot have been given words can only stand, so a way that takes its line from it has no end.)
  const grows = new Map<string, boolean>()
  const tied = long.map(x => {
    const at = copies.get(x)
    if (!at) return false
    if (!grows.has(x)) grows.set(x, long.some((y, q) => y !== x && grown(at[0], q) > 0))
    return grows.get(x)!
  })
  // Words given (2), or the same words with only a mark, a letter's case or the spelling of a clock changed (1). Only words
  // given leave a copy of the old reading below: a line that had no word added and reads like a line further down the
  // longer day, more of them than the shorter day has below it, is that line, and the tests say what happened.
  const given = (i: number, j: number) => {
    const how = grown(i, j)
    if (how !== 1) return how > 0
    const mine = copies.get(short[i])!
    return (theirs.get(short[i]) ?? []).filter(q => q > j).length <= mine.length - 1 - mine.indexOf(i)
  }
  const most = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(NONE))
  most[n].fill(0)
  const here = (i: number, j: number) => short[i] === long[j] ? 1 : !tied[j] && !bound(i, j) && (over?.[i] || given(i, j)) ? 0 : NONE
  const stands = (i: number, j: number) => {
    const same = here(i, j), rest = most[i + 1][j + 1]
    return same === NONE || rest === NONE ? NONE : same + rest
  }
  for (let i = n - 1; i >= 0; i--) for (let j = m - (n - i); j >= 0; j--) most[i][j] = Math.max(stands(i, j), bound(i, j) ? NONE : most[i][j + 1])
  if (most[0][0] === NONE) return null
  // The ways that are as good, cell by cell: the line is placed here, or this line of the longer day is one typed new.
  const takes = (i: number, j: number) => stands(i, j) === most[i][j], passes = (i: number, j: number) => !bound(i, j) && most[i][j + 1] === most[i][j]
  // How alike the lines of the best way on from a cell are. Worked out only where some cell has a choice, and only for
  // the cells a best way goes through, last cell first.
  const worth = new Map<number, number>(), key = (i: number, j: number) => i * (m + 1) + j
  const gain = (i: number, j: number) => (short[i] === long[j] ? 0 : like(short[i], long[j])) + (worth.get(key(i + 1, j + 1)) ?? 0)
  const on: [number, number][] = [[0, 0]], seen = new Set([0])
  let choice = false
  for (const [i, j] of on) {
    if (i === n) continue
    const next: [number, number][] = []
    if (takes(i, j)) next.push([i + 1, j + 1])
    if (passes(i, j)) next.push([i, j + 1])
    choice ||= next.length > 1
    for (const [x, y] of next) if (!seen.has(key(x, y))) { seen.add(key(x, y)); on.push([x, y]) }
  }
  // `on` is in the order the cells were reached, each after the cells that lead to it and before none of those it leads to
  // (a step goes one line down the longer day at least), so backwards every cell comes after the cells it leads to.
  if (choice) for (const [i, j] of on.sort((p, q) => q[0] + q[1] - p[0] - p[1])) {
    if (i < n) worth.set(key(i, j), Math.max(takes(i, j) ? gain(i, j) : -Infinity, passes(i, j) ? worth.get(key(i, j + 1)) ?? 0 : -Infinity))
  }
  const places: Place[] = []
  for (let i = 0, j = 0; i < n; j++) {
    // Only a way more alike is taken over standing here, never one just as good: the earlier place.
    if (!takes(i, j) || (passes(i, j) && (worth.get(key(i, j + 1)) ?? 0) > gain(i, j) + 1e-9)) continue
    places.push([i, j])
    i++
  }
  return places
}
```

### 2.3 `listmatch.ts`: the Q1 lines of `sameLines`

From the Q1 comment to the line `const shared = …`, which only moved down (the tests still use it). The rest of `sameLines` is not changed, but for its head comment (the file holds it) and `D4530` now reading `D4531`.

```ts
  // Q1 (D4531), AHEAD OF BOTH TESTS. Words only added, lines typed over where they stand and lines typed; or, the days the
  // other way round, words only taken off, lines typed over and lines deleted. Words added: the same clock times, and the
  // words of the one line all in the other, in their order. A line without words (an empty one) is never a line given words.
  const times = [a, b].map(list => list.map(x => clocks(x).join()))
  const said = [a.map(worded[0]), b.map(worded[1])].map(list => list.map(words => words === null ? null : spoken(words)))
  // 0: not that line. 2: that line with words added. 1: the same words, so only a mark, a letter's case or the way a clock is
  // typed changed (wordsAdded tells the two apart).
  const grown = (few: Side) => (i: number, j: number): 0 | 1 | 2 => {
    const [x, y] = few ? [j, i] : [i, j], less = said[few][i], more = said[1 - few][j]
    // D4531 (his 3A): a line that has no clock time is still that line when given words, so no time is asked for here.
    if (less === null || more === null || times[0][x] !== times[1][y] || !struckFrom(more, less)) return 0
    return more.length > less.length ? 2 : 1
  }
  // 1B (D4531). A LINE TYPED OVER WHERE IT STANDS, WITH NOTHING LIKE IT ANYWHERE ON THE OTHER DAY: nothing there that the
  // tests or the words-added rule could take it for. No line reads the same, none has its words apart from clock times, none
  // is it with words added or taken off at the same clock times, and (an in-time) none names the formations it names. So a
  // line only retimed, moved or swapped is never one, and the tests decide such a list. It is asked of the line typed over
  // alone, on the day with fewer lines; what came in its place may be like anything. To take 1B out whole: hand wordsAdded
  // null for `over`, twice.
  const names = formed ? [a.map(formed[0]), b.map(formed[1])] : null
  const kin = (i: number, j: number) => a[i] === b[j] || wordsA[i] === wordsB[j] ||
    (names !== null && names[0][i] !== null && names[0][i] === names[1][j]) || grown(0)(i, j) || grown(1)(j, i)
  const alone = (side: Side) => side ? b.map((_, j) => !a.some((_x, i) => kin(i, j))) : a.map((_, i) => !b.some((_y, j) => kin(i, j)))
  const typed = a.length > b.length ? null : wordsAdded(a, b, grown(0), alone(0), like)
  if (typed) return { places: typed, whole: false }
  const deleted = b.length > a.length ? null : wordsAdded(b, a, grown(1), alone(1), (x, y) => like(y, x))
  if (deleted) return { places: deleted.map(([j, i]): Place => [i, j]), whole: false }
  const shared = a.length - looseA.length
```

### 2.4 `units.ts`: `formationsNamed`, whole, with its comment

```ts
// D4531. Which formations an in-time names on its own day, as crew rest reads
// it: EVERY ROW whose callsign stands in the line, each by itself. Two formations
// may share a callsign (VL and vl), and a line that names it names both. Each
// goes by its own row where that row is on both days, and by its callsign where
// its row is new or gone: a row that stays never stands in for a namesake that
// left, and two namesakes that left are still two. A line naming none says nothing.
// The reader may give a line more than one reading (a row naming two formations,
// each with its own time), so a line names what all its readings name together.
// A CALLSIGN IS KNOWN AS TYPED AND AS THE IN-TIME BOX SAVES IT (D4531): the box puts a colon into three or four figures,
// so VIPER 101's own line is saved VIPER 01:01 and the reader, asked for the typed callsign alone, found no formation in
// it. The reader is not changed: it is handed each such row a second time under its saved callsign, and either names the row.
function formationsNamed(wave: Wave, other: Wave, lines: string[]): (line: string) => string | null {
  const callsign = (cs?: unknown) => textOf(cs).trim().toLowerCase()
  const saved = (cs?: unknown) => intimeFold(textOf(cs).trim())
  const there = new Set((other.formations || []).map(f => f.rid).filter(Boolean))
  const rows = (wave.formations || []).map(f => ({ said: [callsign(f.cs), callsign(saved(f.cs))],
    name: f.rid && there.has(f.rid) ? 'row ' + f.rid : 'callsign ' + callsign(f.cs) }))
  if (!rows.length) return () => null
  const asSaved = (wave.formations || []).filter(f => saved(f.cs) !== textOf(f.cs).trim()).map(f => ({ ...f, cs: saved(f.cs) }))
  const said = lines.map(() => new Set<string>())
  for (const { index, targets } of parseReportingLines({ ...wave, formations: [...(wave.formations || []), ...asSaved], intimes: lines })) {
    for (const cs of targets) said[index].add(callsign(cs))
  }
  const named = new Map(lines.map((line, i) => {
    const names = rows.filter(r => r.said.some(cs => said[i].has(cs))).map(r => r.name)
    return [line, names.length ? JSON.stringify(names.sort()) : null]
  }))
  return line => named.get(line) ?? null
}
```

### 2.5 `reporting.ts`: one line of `lineWords`, and two lines added to item 0 of its comment

Nothing else in `reporting.ts` is touched: `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines` and `heights` give back what they did.

```ts
        A lone H or L typed after the callsign (VIPER 101 L, VIPER 101 H/O) is taken by the reader above for the clock's own
        letter; it is no part of the name and does not make the figures a time: only the figures are asked for.
```

```ts
    if(min==null||inside(named,at,end-suf.length))return false;   // its H or L aside: the letter after a callsign is no part of the name (D4531)
```

### 2.6 `count.ts`, the count written apart: its Q1, from the row

Its head comment, its own reading of a line's words, and its Q1: every way is tried, nothing is taken from `listmatch.ts`.

```ts
     - Q1 (D4531: 1B, 2A, 3A) is asked first, of the whole list: a list that kept its order and only had words added to
       lines, lines typed over where they stand with nothing like them on the other day, and lines typed; or the reverse,
       words taken off, lines typed over and lines deleted. Every way of giving each line of the shorter day a line of the
       longer one, in order, is tried. A line has its line where that reads the same; where it reads the same clock times
       and has its words, all in their order, with words added; or, a line like nothing on the longer day, anywhere. A way
       is thrown out where a line reads exactly like an old line and is not that line, unless the old line was given
       words and stands above it (2A: "typed again exactly past another old line"), counted copy by copy from the foot;
       where a line changed only by a mark has left its old words to a line below it; and where a line given words, or a
       line typed over, has come to read exactly like an old line that may itself have been given words (the longer day
       has a line that is it with words added, or a mark changed): such a line is the old line or one typed new.
       Of the ways left, those where the most lines read the same: the number is the longer day's lines less those, there
       is no new order, and nothing below is asked. Where no way is left it says nothing.
```

```ts
/* A line's words, one after the other: a word typed twice is there twice. A number with a comma or a point in it is one
   word, and so is a range, two numbers with a dash, a tight slash or TO between them (D4531: 1,500 FT, FL240-260): read run by
   run, a run of figures joining the word before it where that ends in a figure and only such a mark stands between. */
function worded(s: string): string[] {
  const runs = s.toUpperCase().split(/([A-Z0-9]+)/), words: string[] = []
  const blank = (x?: string) => x !== undefined && x !== '' && !x.trim(), figure = (x?: string) => !!x && x >= '0' && x <= '9'
  for (let k = 1; k < runs.length; k += 2) {
    const between = runs[k - 1], word = runs[k], last = words.length - 1
    const after = last >= 0 && figure(words[last].at(-1)), dash = between.trim().length === 1 && '-\u2010\u2011\u2013\u2014\u2212'.includes(between.trim())
    if (after && figure(word[0]) && (between === ',' || between === '.')) words[last] += between + word
    else if (after && figure(word[0]) && (between === '/' || dash)) words[last] += '-' + word
    else if (after && word === 'TO' && blank(between) && blank(runs[k + 1]) && figure(runs[k + 2]?.[0])) { words[last] += '-' + runs[k + 2]; k += 2 }
    else words.push(word)
  }
  return words
}
```

```ts
  // Q1 (D4531), before anything else.
  for (const back of [false, true]) {
    const [short, long] = back ? [b, a] : [a, b], name = names && (back ? [names[1], names[0]] : names)
    if (short.length > long.length) continue
    // that line given words (2); or with the same words, a mark or the way a clock is typed changed (1); or not that line (0)
    const given = (x: L, y: L) => x.words === null || y.words === null || x.times.join() !== y.times.join() ||
      !grew(worded(x.words), worded(y.words)) ? 0 : worded(y.words).length > worded(x.words).length ? 2 : 1
    // 1B: "nothing like it anywhere else in that list": no line of the longer day reads the same, has its words apart from clock
    // times, is it with words added or taken off, or (an in-time) names the formations it names
    const like = (x: L, y: L) => x.text === y.text || (x.words !== null && x.words === y.words) || given(x, y) > 0 || given(y, x) > 0 ||
      (!!name && name[0](x) !== null && name[0](x) === name[1](y))
    const lone = short.map(x => !long.some(y => like(x, y)))
    const may = (i: number, y: L) => short[i].text === y.text || lone[i] || given(short[i], y) > 0
    // every way down the longer day: the next line of the shorter one has some later line of it
    const ways = (i: number, from: number): P[][] => i === short.length ? [[]]
      : long.flatMap((y, j) => j >= from && may(i, y) ? ways(i + 1, j + 1).map(rest => [[i, j] as P, ...rest]) : [])
    const reads = (ls: L[], text: string, from: number) => ls.filter((l, k) => k >= from && l.text === text).length
    // 2A. Lines that read the same are the same line, but for a line given words whose old words were typed again below it.
    // an old line that may itself have been given words: some other line of the longer day is it with words added or a mark changed
    const mayGrow = (x: L) => long.some(y => y.text !== x.text && given(x, y) > 0)
    const sound = (way: P[]) => way.every(([i, j]) => {
      // only a mark changed: it leaves none of its old reading below it
      const marked = short[i].text !== long[j].text && !lone[i] && given(short[i], long[j]) === 1
      if (marked && reads(long, short[i].text, j + 1) > reads(short, short[i].text, i + 1)) return false
      // given words, or typed over, it has not come to read exactly like an old line that may itself have been given words
      return short[i].text === long[j].text || !short.some(x => x.text === long[j].text && mayGrow(x))
    }) && long.every((y, j) => {
      // a line that is no old line, though it reads like old lines placed below it: only where the longer day has more of
      // that reading from here down than there are of those
      if (way.some(([i, q]) => q === j && short[i].text === y.text)) return true
      return reads(long, y.text, j) > way.filter(([i, q]) => q > j && short[i].text === y.text).length
    })
    const stood = (way: P[]) => way.filter(([i, j]) => short[i].text === long[j].text).length
    const whole = ways(0, 0).filter(sound), most = Math.max(...whole.map(stood)), best = whole.filter(way => stood(way) === most)
    if (!best.length) continue
    const seen = new Map(best.flatMap(way => stories(a, b, back ? way.map(([j, i]): P => [i, j]) : way)).map(s => [s.key, s.alike]))
    return { n: long.length - most, order: false, why: 'q1', stories: [...seen].map(([key, alike]) => ({ key, alike })), known: [] }
  }
```


## 3. Cases, before and after

Ninety worked lists, each run through the code as built and through the final text, both ways round
(`run/cases.ts`; every one came out the same the other way round). In order: every worked example of D4531's row,
bare (1 to 24) and in the app's wording (25 to 35); the lists where 1B and 2A meet or might (36 to 48); 1B and its
limits (49 to 59); a callsign's figures (60 to 71); one-word numbers (72 to 79); the test gaps and the finds of the
three reads, named by seat (80 to 90). "With a new order" counts the new order as one of the number. 35 of the 90
changed.

What each group of changes is:

- **1B** (3, 15, 17, 25, 32, 38, 54 to 58, 81, 86): lines typed over where they stand no longer put Q1 out. His
  example is 4 (6 as built); the five- and six-line replans are 6 (10 and 11 as built).
- **2A** (4, 24, 26, 29, 30, 82, 83, 84): the line given words and one added, no new order.
- **2A, more than as built, as the row says** (19: 5 where it was 4).
- **1B and 2A on different lines of one list** (46, 47).
- **A callsign's figures** (60 to 63, 65, 66): 3 with a new order where it was 2 or 4: the lines are now known by
  their callsigns, as the same lists typed with plain callsigns always were (64, 67, 70, 71).
- **One-word numbers** (72, 74 to 77): 3 with a new order where it was 2: a number changed is no word added.
- **Unchanged and asked to stay**: 36, 37, 40, 43 (old words below a line with words added, and a line gone: the
  line that reads the same stood); 39 and 42 (nobody typed a line again); 44 and 45 (a chain); 41, 48, 49 to 53.

The finds of the three reads, by the brief's numbers: (1) 1B: cases 3, 15, 25, 81; (2) 2A and the "+ In-time" button:
24, 30, 31, 82 to 85; where two are typed again: 19; where 1B and 2A might meet: 36 to 48; (3) 3A: 5; (4) a
callsign's figures in every shape: 60 to 71; (5) one-word numbers: 72 to 79; (6) the test gaps: 80 (equal length),
68 and 69 (the times read with the callsigns), and Q2 without a limit (a test of its own, §6).

| # | case | earlier day | later day | as built | now | the lines now |
|---|---|---|---|---|---|---|
| 1 | ST dragged to the top, VL and RU retimed | VL 06:00 · RU 07:00 · ST 08:00 | ST 08:00 · VL 06:10 · RU 06:50 | 3 with a new order | the same | ORDER · RU 07:00 > RU 06:50 · VL 06:00 > VL 06:10 |
| 2 | VL and RU deleted, BM and HK typed under ST | VL 06:00 · RU 07:00 · ST 08:00 | ST 08:00 · BM 06:10 · HK 06:50 | 4 | the same | RU 07:00 > ∅ · VL 06:00 > ∅ · ∅ > BM 06:10 · ∅ > HK 06:50 |
| 3 | 1B his example | TANKER 0900 · HELO 500 FT 1000 · JET FL240 1100 | TANKER 0900 WX · HELO 600 FT 1000 · JET FL250 1100 · TANKER 1200 | 6 | **4** | HELO 500 FT 1000 > HELO 600 FT 1000 · JET FL240 1100 > JET FL250 1100 · TANKER 0900 > TANKER 0900 WX · ∅ > TANKER 1200 |
| 4 | 2A TBC on three, the first typed again | TANKER 0900 · HELO 1000 · JET 1100 | TANKER 0900 TBC · HELO 1000 TBC · JET 1100 TBC · TANKER 0900 | 5 | **4** | HELO 1000 > HELO 1000 TBC · JET 1100 > JET 1100 TBC · TANKER 0900 > TANKER 0900 TBC · ∅ > TANKER 0900 |
| 5 | 3A VIP | VIP · HELO 10:00 | VIP WX · HELO 10:00 · VIP 11:00 | 2 | the same | VIP > VIP WX · ∅ > VIP 11:00 |
| 6 | narrow: VL given WX, VL 07:30 typed | VL 06:00 · RU 07:00 | VL 06:00 WX · RU 07:00 · VL 07:30 | 2 | the same | VL 06:00 > VL 06:00 WX · ∅ > VL 07:30 |
| 7 | narrow: WX on both, VL 07:30 typed | VL 06:00 · RU 07:00 | VL 06:00 WX · RU 07:00 WX · VL 07:30 | 3 | the same | RU 07:00 > RU 07:00 WX · VL 06:00 > VL 06:00 WX · ∅ > VL 07:30 |
| 8 | VL and RU exchange times | VL 06:00 · RU 07:00 | RU 06:00 · VL 07:00 | 3 with a new order | the same | ORDER · RU 07:00 > RU 06:00 · VL 06:00 > VL 07:00 |
| 9 | 1 X VIPER 1 and 2 exchange times | 1 X VIPER 1 0900 · 1 X VIPER 2 1000 | 1 X VIPER 2 0900 · 1 X VIPER 1 1000 | 3 with a new order | the same | 1 X VIPER 1 0900 > 1 X VIPER 1 1000 · 1 X VIPER 2 1000 > 1 X VIPER 2 0900 · ORDER |
| 10 | whole-wave line to the top | VL 06:00 · RU 06:30 · 07:00 | 06:00 · VL 06:30 · RU 07:00 | 4 with a new order | the same | 07:00 > 06:00 · ORDER · RU 06:30 > RU 07:00 · VL 06:00 > VL 06:30 |
| 11 | Q2 slip by the gap | TANKER 0900 · TANKER 1000 · TANKER 1100 | TANKER 1000 · TANKER 1100 · TANKER 1200 | 2 | the same | TANKER 0900 > ∅ · ∅ > TANKER 1200 |
| 12 | Q3 nearest time | TANKER 0600 · TANKER 0700 · TANKER 0800 · HELO | HELO · TANKER 0810 · TANKER 0610 · TANKER 0710 | 4 with a new order | the same | ORDER · TANKER 0600 > TANKER 0610 · TANKER 0700 > TANKER 0710 · TANKER 0800 > TANKER 0810 |
| 13 | cost told: RU also retimed | VL 06:00 · RU 07:00 | VL 06:00 WX · RU 07:10 · VL 07:30 | 4 with a new order | the same | ORDER · RU 07:00 > RU 07:10 · VL 06:00 > VL 07:30 · ∅ > VL 06:00 WX |
| 14 | cost told: a remark moved between three in-times of one formation | VL 06:00 WX · VL 07:00 · VL 08:00 · ST 09:00 | VL 06:00 · VL 07:00 WX · VL 08:00 WX · ST 09:00 | 4 with a new order | the same | ORDER · VL 06:00 WX > VL 07:00 WX · VL 07:00 > VL 06:00 · VL 08:00 > VL 08:00 WX |
| 15 | told with 1B: JET typed over by a TANKER look-alike | TANKER 0900 · JET 1100 | TANKER 0900 WX · TANKER 1200 | 3 | **2** | JET 1100 > TANKER 1200 · TANKER 0900 > TANKER 0900 WX |
| 16 | reading: nothing between, typed again | TANKER 0900 | TANKER 0900 WX · TANKER 0900 | 1 | the same | ∅ > TANKER 0900 WX |
| 17 | reading: HELO given other words and another time is typed over | TANKER 0900 · HELO 1000 · JET 1100 | TANKER 0900 WX · HELO SHELL 1030 · JET 1100 · TANKER 1200 | 4 with a new order | **3** | HELO 1000 > HELO SHELL 1030 · TANKER 0900 > TANKER 0900 WX · ∅ > TANKER 1200 |
| 18 | reading: words added to one, taken off another | TANKER 0900 · TANKER SHELL 1000 | TANKER SHELL 0900 · TANKER 1000 | 3 with a new order | the same | ORDER · TANKER 0900 > TANKER 1000 · TANKER SHELL 1000 > TANKER SHELL 0900 |
| 19 | reading: three given TBC, the first two typed again | TANKER 0900 · HELO 1000 · JET 1100 | TANKER 0900 TBC · HELO 1000 TBC · JET 1100 TBC · TANKER 0900 · HELO 1000 | 4 | **5** | HELO 1000 > HELO 1000 TBC · JET 1100 > JET 1100 TBC · TANKER 0900 > TANKER 0900 TBC · ∅ > HELO 1000 · ∅ > TANKER 0900 |
| 20 | reading: SQ 322 keeps its whole number | SQ 321 0900 · SQ 322 1000 · ST | ST · SQ 322 1010 · SQ 355 1100 | 3 with a new order | the same | ORDER · SQ 321 0900 > SQ 355 1100 · SQ 322 1000 > SQ 322 1010 |
| 21 | D4471 numbered lines | 1.0900 TANKER · 2.1000 HELO · ST | ST · 1.0910 TANKER · 2.1010 HELO | 3 with a new order | the same | 1.0900 TANKER > 1.0910 TANKER · 2.1000 HELO > 2.1010 HELO · ORDER |
| 22 | D4314 height kept, moved and retimed | HELO 500 FT 0900H · TANKER 1000H | TANKER 1000H · HELO 500 FT 0930H | 2 with a new order | the same | HELO 500 FT 0900H > HELO 500 FT 0930H · ORDER |
| 23 | D4314 delete and type another height elsewhere | HELO 500 FT 0900H · TANKER 1000H | TANKER 1000H · HELO 600 FT 0900H | 2 | the same | HELO 500 FT 0900H > ∅ · ∅ > HELO 600 FT 0900H |
| 24 | 2A the row: VL typed again past RU | VL 06:00 · RU 07:00 | VL 06:00 WX · RU 07:00 · VL 06:00 | 2 with a new order | **2** | VL 06:00 > VL 06:00 WX · ∅ > VL 06:00 |
| 25 | 1B in the app wording of traffic | 1 X KC135 / D15HOH / FL240 / 0900H - 1000H · 2 X AH64 / D12 / 500 FT / 1000H - 1100H · 1 X G550 / D15HOH / FL240 / 1300H - 1715H | 1 X KC135 / D15HOH / FL240 / 0900H - 1000H / WX · 2 X AH64 / D12 / 600 FT / 1000H - 1100H · 1 X G550 / D15HOH / FL250 / 1300H - 1715H · 1 X KC135 / D15HOH / FL240 / 1200H - 1300H | 6 | **4** | 1 X G550 / D15HOH / FL240 / 1300H - 1715H > 1 X G550 / D15HOH / FL250 / 1300H - 1715H · 1 X KC135 / D15HOH / FL240 / 0900H - 1000H > 1 X KC135 / D15HOH / FL240 / 0900H - 1000H / WX · 2 X AH64 / D12 / 500 FT / 1000H - 1100H > 2 X AH64 / D12 / 600 FT / 1000H - 1100H · ∅ > 1 X KC135 / D15HOH / FL240 / 1200H - 1300H |
| 26 | 2A in the app wording of traffic | 1 X KC135 / D15HOH / FL240 / 0900H - 1000H · 2 X AH64 / D12 / 500 FT / 1000H - 1100H · 1 X G550 / D15HOH / FL240 / 1300H - 1715H | 1 X KC135 / D15HOH / FL240 / 0900H - 1000H / TBC · 2 X AH64 / D12 / 500 FT / 1000H - 1100H / TBC · 1 X G550 / D15HOH / FL240 / 1300H - 1715H / TBC · 1 X KC135 / D15HOH / FL240 / 0900H - 1000H | 5 | **4** | 1 X G550 / D15HOH / FL240 / 1300H - 1715H > 1 X G550 / D15HOH / FL240 / 1300H - 1715H / TBC · 1 X KC135 / D15HOH / FL240 / 0900H - 1000H > 1 X KC135 / D15HOH / FL240 / 0900H - 1000H / TBC · 2 X AH64 / D12 / 500 FT / 1000H - 1100H > 2 X AH64 / D12 / 500 FT / 1000H - 1100H / TBC · ∅ > 1 X KC135 / D15HOH / FL240 / 0900H - 1000H |
| 27 | narrow, full in-time wording | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS · 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD · 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS · 0730H: FIRST WAVE VL IN TIME + WX/NOTAMS | 2 | the same | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS > 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD · ∅ > 0730H: FIRST WAVE VL IN TIME + WX/NOTAMS |
| 28 | narrow, as the box saves it | 06:00H: FIRST WAVE VL IN TIME + WX/NOTAMS · 07:00H: FIRST WAVE RU IN TIME + WX/NOTAMS | 06:00H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD · 07:00H: FIRST WAVE RU IN TIME + WX/NOTAMS · 07:30H: FIRST WAVE VL IN TIME + WX/NOTAMS | 2 | the same | 06:00H: FIRST WAVE VL IN TIME + WX/NOTAMS > 06:00H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD · ∅ > 07:30H: FIRST WAVE VL IN TIME + WX/NOTAMS |
| 29 | 2A full wording: VL typed again past RU | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS · 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD · 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS · 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS | 2 with a new order | **2** | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS > 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD · ∅ > 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS |
| 30 | 2A the + In-time button: a remark on the whole-wave line, RU between, the button | 06:00H: IN TIME + WX/NOTAMS · 07:00H: FIRST WAVE RU IN TIME + WX/NOTAMS | 06:00H: IN TIME + WX/NOTAMS HOLD FOR TANKER · 07:00H: FIRST WAVE RU IN TIME + WX/NOTAMS · 06:00H: IN TIME + WX/NOTAMS | 2 with a new order | **2** | 06:00H: IN TIME + WX/NOTAMS > 06:00H: IN TIME + WX/NOTAMS HOLD FOR TANKER · ∅ > 06:00H: IN TIME + WX/NOTAMS |
| 31 | the button with no line between | 06:00H: IN TIME + WX/NOTAMS | 06:00H: IN TIME + WX/NOTAMS HOLD FOR TANKER · 06:00H: IN TIME + WX/NOTAMS | 1 | the same | ∅ > 06:00H: IN TIME + WX/NOTAMS HOLD FOR TANKER |
| 32 | 1B full wording: BM typed over RU, VL given a word, VL typed again later | 06:00H: FIRST WAVE VL IN TIME + WX/NOTAMS · 07:00H: FIRST WAVE RU IN TIME + WX/NOTAMS · 08:00H: FIRST WAVE ST IN TIME + WX/NOTAMS | 06:00H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD · 07:10H: FIRST WAVE BM IN TIME + WX/NOTAMS · 08:00H: FIRST WAVE ST IN TIME + WX/NOTAMS · 08:30H: FIRST WAVE VL IN TIME + WX/NOTAMS | 4 with a new order | **3** | 06:00H: FIRST WAVE VL IN TIME + WX/NOTAMS > 06:00H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD · 07:00H: FIRST WAVE RU IN TIME + WX/NOTAMS > 07:10H: FIRST WAVE BM IN TIME + WX/NOTAMS · ∅ > 08:30H: FIRST WAVE VL IN TIME + WX/NOTAMS |
| 33 | exchange in the full wording | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS · 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS | 0600H: FIRST WAVE RU IN TIME + WX/NOTAMS · 0700H: FIRST WAVE VL IN TIME + WX/NOTAMS | 3 with a new order | the same | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS > 0700H: FIRST WAVE VL IN TIME + WX/NOTAMS · 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS > 0600H: FIRST WAVE RU IN TIME + WX/NOTAMS · ORDER |
| 34 | whole-wave to the top, full wording | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS · 0630H: FIRST WAVE RU IN TIME + WX/NOTAMS · 0700H: FIRST WAVE IN TIME + WX/NOTAMS | 0600H: FIRST WAVE IN TIME + WX/NOTAMS · 0630H: FIRST WAVE VL IN TIME + WX/NOTAMS · 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS | 4 with a new order | the same | 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS > 0630H: FIRST WAVE VL IN TIME + WX/NOTAMS · 0630H: FIRST WAVE RU IN TIME + WX/NOTAMS > 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS · 0700H: FIRST WAVE IN TIME + WX/NOTAMS > 0600H: FIRST WAVE IN TIME + WX/NOTAMS · ORDER |
| 35 | full wording cut short | 0600H: VL IN TIME · 0700H: RU IN TIME | 0600H: VL IN TIME + WX · 0700H: RU IN TIME · 0730H: VL IN TIME | 2 | the same | 0600H: VL IN TIME > 0600H: VL IN TIME + WX · ∅ > 0730H: VL IN TIME |
| 36 | ST 0600 WX above ST 0600, SQ 322 gone: the line that reads the same stood | ST 0600 · SQ 322 0930 | ST 0600 WX · ST 0600 | 2 | the same | SQ 322 0930 > ∅ · ∅ > ST 0600 WX |
| 37 | the same, traffic | ST 0600 · SQ 322 0930 | ST 0600 WX · ST 0600 | 2 | the same | SQ 322 0930 > ∅ · ∅ > ST 0600 WX |
| 38 | JET typed over by a copy, TANKER given WX | JET 0640 · TANKER 0650 · TANKER | TANKER 0650 · TANKER 0650 · TANKER WX | 3 | **2** | JET 0640 > TANKER 0650 · TANKER > TANKER WX |
| 39 | a line deleted above, two copies with words typed below: nobody typed anything again | BUS 0800 · TANKER 0900 · HELO 1000 | TANKER 0900 · HELO 1000 · TANKER 0900 WX · HELO 1000 WX | 3 | the same | BUS 0800 > ∅ · ∅ > HELO 1000 WX · ∅ > TANKER 0900 WX |
| 40 | both old lines read the same below two lines with their words and WX, BUS gone: they stood | TANKER 0900 · HELO 1000 · BUS 0800 | TANKER 0900 WX · HELO 1000 WX · TANKER 0900 · HELO 1000 | 3 | the same | BUS 0800 > ∅ · ∅ > HELO 1000 WX · ∅ > TANKER 0900 WX |
| 41 | a copy above the line that would be given words | RU 07:00 · VL 06:00 | VL 06:00 · RU 07:00 · VL 06:00 WX | 2 with a new order | the same | ORDER · ∅ > VL 06:00 WX |
| 42 | BUS above, TANKER and its copy with WX below | BUS 0800 · TANKER 0900 | TANKER 0900 · TANKER 0900 WX | 2 | the same | BUS 0800 > ∅ · ∅ > TANKER 0900 WX |
| 43 | TANKER 0900 WX above TANKER 0900, BUS gone: the line that reads the same stood | TANKER 0900 · BUS 0800 | TANKER 0900 WX · TANKER 0900 | 2 | the same | BUS 0800 > ∅ · ∅ > TANKER 0900 WX |
| 44 | a chain: each of three lines given the next one words | VL 06:00 · VL 06:00 WX · VL 06:00 WX HOLD | VL 06:00 WX · VL 06:00 WX HOLD · VL 06:00 WX HOLD LATE | 2 with a new order | the same | ORDER · VL 06:00 > VL 06:00 WX HOLD LATE |
| 45 | a chain of two | VL 06:00 · VL 06:00 WX | VL 06:00 WX · VL 06:00 WX HOLD | 2 with a new order | the same | ORDER · VL 06:00 > VL 06:00 WX HOLD |
| 46 | 1B and 2A in one list: the replan with the first line typed again as it was | TANKER 0900 · HELO 500 FT 1000 · JET FL240 1100 | TANKER 0900 WX · HELO 600 FT 1000 · JET FL250 1100 · TANKER 0900 | 5 | **4** | HELO 500 FT 1000 > HELO 600 FT 1000 · JET FL240 1100 > JET FL250 1100 · TANKER 0900 > TANKER 0900 WX · ∅ > TANKER 0900 |
| 47 | TBC on three, BUS typed over by CAR, the first typed again | TANKER 0900 · HELO 1000 · JET 1100 · BUS 1200 | TANKER 0900 TBC · HELO 1000 TBC · JET 1100 TBC · CAR 1200 · TANKER 0900 | 7 | **5** | BUS 1200 > CAR 1200 · HELO 1000 > HELO 1000 TBC · JET 1100 > JET 1100 TBC · TANKER 0900 > TANKER 0900 TBC · ∅ > TANKER 0900 |
| 48 | T given words, BUS typed over by T, H stood, a copy of H with words typed above it | TANKER 0900 · BUS 0800 · HELO 1000 | TANKER 0900 WX · TANKER 0900 · HELO 1000 WX · HELO 1000 | 2 | the same | BUS 0800 > HELO 1000 WX · ∅ > TANKER 0900 WX |
| 49 | a line only retimed where it stands is not typed over | TANKER 0900 · HELO 1000 | TANKER 0900 WX · HELO 1010 · TANKER 1200 | 4 with a new order | the same | HELO 1000 > HELO 1010 · ORDER · TANKER 0900 > TANKER 1200 · ∅ > TANKER 0900 WX |
| 50 | an in-time typed over, its formation named elsewhere | VL STEP 06:00 · RU 07:00 | BM BRIEF 06:10 · RU 07:00 · VL BRIEF 07:30 | 3 with a new order | the same | ORDER · VL STEP 06:00 > VL BRIEF 07:30 · ∅ > BM BRIEF 06:10 |
| 51 | in-times exchanged and reworded stay by formation | VL 06:00 · RU 07:00 | RU BRIEF 06:00 · VL BRIEF 07:00 | 3 with a new order | the same | ORDER · RU 07:00 > RU BRIEF 06:00 · VL 06:00 > VL BRIEF 07:00 |
| 52 | a line that went with none in its place | TANKER 0900 · HELO 1000 · JET 1100 | TANKER 0900 WX · JET 1100 · TANKER 1200 | 3 with a new order | the same | HELO 1000 > TANKER 0900 WX · ORDER · TANKER 0900 > TANKER 1200 |
| 53 | typed over, but a look-alike of it elsewhere | TANKER 0900 · TANKER 1000 · HELO 1100 | TANKER 0900 WX · JET 1000 · HELO 1100 · TANKER 1200 | 4 with a new order | the same | ORDER · TANKER 0900 > TANKER 0900 WX · TANKER 1000 > TANKER 1200 · ∅ > JET 1000 |
| 54 | the five-line replan | TANKER 0900-1000 · HELO 1000-1100 · JET 1100-1200 · VAN 1130-1230 · C130 1140-1240 | TANKER 0900-1000 WX · G550 1000-1100 · BUS 1100-1200 · CAR 1130-1230 · A400 1140-1240 · TANKER 1200-1300 | 10 | **6** | C130 1140-1240 > A400 1140-1240 · HELO 1000-1100 > G550 1000-1100 · JET 1100-1200 > BUS 1100-1200 · TANKER 0900-1000 > TANKER 0900-1000 WX · VAN 1130-1230 > CAR 1130-1230 · ∅ > TANKER 1200-1300 |
| 55 | the six-line replan | TANKER 0900 · HELO 1000 · JET 1100 · VAN 1200 · CAR 1300 · BUS 1400 | TANKER 0900 WX · A 1000 · B 1100 · C 1200 · D 1300 · TANKER 1400 | 11 | **6** | BUS 1400 > TANKER 1400 · CAR 1300 > D 1300 · HELO 1000 > A 1000 · JET 1100 > B 1100 · TANKER 0900 > TANKER 0900 WX · VAN 1200 > C 1200 |
| 56 | the everyday size | TANKER 0900 · HELO 1000 · JET 1100 | TANKER 0900 WX · BUS 1000 · TANKER 1200 | 5 | **3** | HELO 1000 > BUS 1000 · JET 1100 > TANKER 1200 · TANKER 0900 > TANKER 0900 WX |
| 57 | the mirror: words taken off, a line typed over, a line deleted | TANKER 0900 WX · HELO 600 FT 1000 · JET FL250 1100 · TANKER 1200 | TANKER 0900 · HELO 500 FT 1000 · JET FL240 1100 | 6 | **4** | HELO 600 FT 1000 > HELO 500 FT 1000 · JET FL250 1100 > JET FL240 1100 · TANKER 0900 WX > TANKER 0900 · TANKER 1200 > ∅ |
| 58 | an empty in-time line filled, VL given WX | VL 06:00 | | VL 06:00 WX · VL 07:30 | 3 | **2** | > VL 07:30 · VL 06:00 > VL 06:00 WX |
| 59 | typed over with no line given words (as built) | TANKER 0900 · HELO 1000 · JET 1100 | TANKER 0900 · BUS 1000 · JET 1100 · CAR 1200 | 2 | the same | HELO 1000 > BUS 1000 · ∅ > CAR 1200 |
| 60 | VIPER 101 L and 102 L exchange times | VIPER 101 L 0900 · VIPER 102 L 1000 | VIPER 102 L 0900 · VIPER 101 L 1000 | 2 | **3 with a new order** | ORDER · VIPER 101 L 0900 > VIPER 101 L 1000 · VIPER 102 L 1000 > VIPER 102 L 0900 |
| 61 | VIPER 101 H/O and 102 H/O exchange times | VIPER 101 H/O 0900 · VIPER 102 H/O 1000 | VIPER 102 H/O 0900 · VIPER 101 H/O 1000 | 2 | **3 with a new order** | ORDER · VIPER 101 H/O 0900 > VIPER 101 H/O 1000 · VIPER 102 H/O 1000 > VIPER 102 H/O 0900 |
| 62 | the same as the box saves it | VIPER 01:01 H/O 09:00 · VIPER 01:02 H/O 10:00 | VIPER 01:02 H/O 09:00 · VIPER 01:01 H/O 10:00 | 2 | **3 with a new order** | ORDER · VIPER 01:01 H/O 09:00 > VIPER 01:01 H/O 10:00 · VIPER 01:02 H/O 10:00 > VIPER 01:02 H/O 09:00 |
| 63 | saved callsigns change places, a word added to each (seat 2, 1) | 06:00H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS · 07:00H: FIRST WAVE VIPER 01:02 IN TIME + WX/NOTAMS | 06:10H: FIRST WAVE VIPER 01:02 IN TIME + WX/NOTAMS + KIT · 07:10H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS + KIT | 2 | **3 with a new order** | 06:00H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS > 07:10H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS + KIT · 07:00H: FIRST WAVE VIPER 01:02 IN TIME + WX/NOTAMS > 06:10H: FIRST WAVE VIPER 01:02 IN TIME + WX/NOTAMS + KIT · ORDER |
| 64 | the same typed | 0600H: FIRST WAVE VIPER 101 IN TIME + WX/NOTAMS · 0700H: FIRST WAVE VIPER 102 IN TIME + WX/NOTAMS | 0610H: FIRST WAVE VIPER 102 IN TIME + WX/NOTAMS + KIT · 0710H: FIRST WAVE VIPER 101 IN TIME + WX/NOTAMS + KIT | 3 with a new order | the same | 0600H: FIRST WAVE VIPER 101 IN TIME + WX/NOTAMS > 0710H: FIRST WAVE VIPER 101 IN TIME + WX/NOTAMS + KIT · 0700H: FIRST WAVE VIPER 102 IN TIME + WX/NOTAMS > 0610H: FIRST WAVE VIPER 102 IN TIME + WX/NOTAMS + KIT · ORDER |
| 65 | times exactly exchanged, a word on each, a third line standing (seat 2, 1) | 06:00H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS · 07:00H: FIRST WAVE VIPER 01:02 IN TIME + WX/NOTAMS · 08:00H: BRIEF | 06:00H: FIRST WAVE VIPER 01:02 IN TIME + WX/NOTAMS + KIT · 07:00H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS + KIT · 08:00H: BRIEF | 2 | **3 with a new order** | 06:00H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS > 07:00H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS + KIT · 07:00H: FIRST WAVE VIPER 01:02 IN TIME + WX/NOTAMS > 06:00H: FIRST WAVE VIPER 01:02 IN TIME + WX/NOTAMS + KIT · ORDER |
| 66 | saved VIPERs retimed and reworded under a dragged RU (rulings, 4) | VIPER 01:01 06:00 · VIPER 01:02 07:00 · RU 08:00 | RU 08:00 · VIPER 01:01 06:10 LATE · VIPER 01:02 07:10 LATE | 4 | **3 with a new order** | ORDER · VIPER 01:01 06:00 > VIPER 01:01 06:10 LATE · VIPER 01:02 07:00 > VIPER 01:02 07:10 LATE |
| 67 | the same typed | VIPER 101 06:00 · VIPER 102 07:00 · RU 08:00 | RU 08:00 · VIPER 101 06:10 LATE · VIPER 102 07:10 LATE | 3 with a new order | the same | ORDER · VIPER 101 06:00 > VIPER 101 06:10 LATE · VIPER 102 07:00 > VIPER 102 07:10 LATE |
| 68 | the times read with the callsigns (seat 1, 3) | 06:00 · RU 07:00 | VIPER 101 06:00 · RU 07:00 · 06:30 | 2 | the same | 06:00 > VIPER 101 06:00 · ∅ > 06:30 |
| 69 | the same as the box saves it | 06:00 · RU 07:00 | VIPER 01:01 06:00 · RU 07:00 · 06:30 | 2 | the same | 06:00 > VIPER 01:01 06:00 · ∅ > 06:30 |
| 70 | one-figure callsigns exchange | VIPER 1 06:00 · VIPER 2 07:00 | VIPER 2 06:00 · VIPER 1 07:00 | 3 with a new order | the same | ORDER · VIPER 1 06:00 > VIPER 1 07:00 · VIPER 2 07:00 > VIPER 2 06:00 |
| 71 | typed three-figure callsigns exchange | VIPER 101 0600 · VIPER 102 0700 | VIPER 102 0600 · VIPER 101 0700 | 3 with a new order | the same | ORDER · VIPER 101 0600 > VIPER 101 0700 · VIPER 102 0700 > VIPER 102 0600 |
| 72 | 500 FT made 1,500 FT, the old line typed again (rulings, 1) | HELO 500 FT 0900H · TANKER 1000H | HELO 1,500 FT 0900H · TANKER 1000H · HELO 500 FT 1100H | 2 | **3 with a new order** | HELO 500 FT 0900H > HELO 500 FT 1100H · ORDER · ∅ > HELO 1,500 FT 0900H |
| 73 | typed 1500 FT | HELO 500 FT 0900H · TANKER 1000H | HELO 1500 FT 0900H · TANKER 1000H · HELO 500 FT 1100H | 3 with a new order | the same | HELO 500 FT 0900H > HELO 500 FT 1100H · ORDER · ∅ > HELO 1500 FT 0900H |
| 74 | 5 MHZ made 5.5 MHZ | HELO 5 MHZ 0900H · TANKER 1000H | HELO 5.5 MHZ 0900H · TANKER 1000H · HELO 5 MHZ 1100H | 2 | **3 with a new order** | HELO 5 MHZ 0900H > HELO 5 MHZ 1100H · ORDER · ∅ > HELO 5.5 MHZ 0900H |
| 75 | FL240 made FL240-260 | JET FL240 0900H · TANKER 1000H | JET FL240-260 0900H · TANKER 1000H · JET FL240 1100H | 2 | **3 with a new order** | JET FL240 0900H > JET FL240 1100H · ORDER · ∅ > JET FL240-260 0900H |
| 76 | 500 FT made 500-1000 FT | HELO 500 FT 0900H · TANKER 1000H | HELO 500-1000 FT 0900H · TANKER 1000H · HELO 500 FT 1100H | 2 | **3 with a new order** | HELO 500 FT 0900H > HELO 500 FT 1100H · ORDER · ∅ > HELO 500-1000 FT 0900H |
| 77 | FL240 made FL240 - 260, with spaces | JET FL240 0900H · TANKER 1000H | JET FL240 - 260 0900H · TANKER 1000H · JET FL240 1100H | 2 | **3 with a new order** | JET FL240 0900H > JET FL240 1100H · ORDER · ∅ > JET FL240 - 260 0900H |
| 78 | a number changed where the line stands, nothing like it elsewhere: one changed line | HELO 500 FT 0900H · TANKER 1000H | HELO 1,500 FT 0900H · TANKER 1000H WX · TANKER 1100H | 3 | the same | HELO 500 FT 0900H > HELO 1,500 FT 0900H · TANKER 1000H > TANKER 1000H WX · ∅ > TANKER 1100H |
| 79 | a word added after a number with a comma | HELO 1,500 FT 0900H · TANKER 1000H | HELO 1,500 FT 0900H WX · TANKER 1000H · HELO 1,500 FT 1100H | 2 | the same | HELO 1,500 FT 0900H > HELO 1,500 FT 0900H WX · ∅ > HELO 1,500 FT 1100H |
| 80 | two lists of equal length (rulings, 2) | VL 06:00 · VL 07:00 WX | VL 06:00 WX · VL 07:00 WX HOLD | 2 | the same | VL 06:00 > VL 06:00 WX · VL 07:00 WX > VL 07:00 WX HOLD |
| 81 | seat 1, 1: heights changed, one more tanker | TANKER 0900 · HELO 500 FT 1000H · JET FL240 1100H | TANKER 0900 WX · HELO 600 FT 1000H · JET FL250 1100H · TANKER 1200 | 6 | **4** | HELO 500 FT 1000H > HELO 600 FT 1000H · JET FL240 1100H > JET FL250 1100H · TANKER 0900 > TANKER 0900 WX · ∅ > TANKER 1200 |
| 82 | seat 1: the button, RU between | 06:00H: IN TIME + WX/NOTAMS · RU 07:00 | 06:00H: IN TIME + WX/NOTAMS HOLD FOR TANKER · RU 07:00 · 06:00H: IN TIME + WX/NOTAMS | 2 with a new order | **2** | 06:00H: IN TIME + WX/NOTAMS > 06:00H: IN TIME + WX/NOTAMS HOLD FOR TANKER · ∅ > 06:00H: IN TIME + WX/NOTAMS |
| 83 | seat 2, 2: three lines given TBC, the first typed again | TANKER TEXACO 0900 · HELO 500 FT 0900H · 1 X G550 / D15HOH / FL240 / 1300H - 1715H | TANKER TEXACO 0900 / TBC · HELO 500 FT 0900H / TBC · 1 X G550 / D15HOH / FL240 / 1300H - 1715H / TBC · TANKER TEXACO 0900 | 5 | **4** | 1 X G550 / D15HOH / FL240 / 1300H - 1715H > 1 X G550 / D15HOH / FL240 / 1300H - 1715H / TBC · HELO 500 FT 0900H > HELO 500 FT 0900H / TBC · TANKER TEXACO 0900 > TANKER TEXACO 0900 / TBC · ∅ > TANKER TEXACO 0900 |
| 84 | seat 2, 2: four in-times given KIT, the first typed again | VL 06:00 · RU 07:00 · VL 08:00 · RU 09:00 | VL 06:00 + KIT · RU 07:00 + KIT · VL 08:00 + KIT · RU 09:00 + KIT · VL 06:00 | 7 | **5** | RU 07:00 > RU 07:00 + KIT · RU 09:00 > RU 09:00 + KIT · VL 06:00 > VL 06:00 + KIT · VL 08:00 > VL 08:00 + KIT · ∅ > VL 06:00 |
| 85 | seat 2, 2: four lines, the last typed again | A 0900 · B 1000 · C 1100 · D 1200 | A 0900 X · B 1000 X · C 1100 X · D 1200 X · D 1200 | 4 | the same | A 0900 > A 0900 X · B 1000 > B 1000 X · C 1100 > C 1100 X · ∅ > D 1200 X |
| 86 | seat 2 cost: two edits on two lines | HELO 500 FT 1110H · 1 X VIPER 1 0600H | 1 X VIPER 1 0810H · 1 X VIPER 1 0600H PAX 4 | 3 | **2** | 1 X VIPER 1 0600H > 1 X VIPER 1 0600H PAX 4 · HELO 500 FT 1110H > 1 X VIPER 1 0810H |
| 87 | rulings: an end time typed on a line | HELO 0900H · TANKER 1000H | HELO 0900H - 0930H · TANKER 1000H · HELO 1100H | 3 with a new order | the same | HELO 0900H > HELO 1100H · ORDER · ∅ > HELO 0900H - 0930H |
| 88 | rulings: a mark changed, a look-alike typed below | T+5 0900 · HELO 1000 | T-5 0900 · HELO 1000 · T+5 1100 | 2 | the same | T+5 0900 > T-5 0900 · ∅ > T+5 1100 |
| 89 | narrow limit 3: words taken off, a look-alike typed with them | VL 06:00 WX · RU 07:00 | VL 06:00 · RU 07:00 · VL 07:30 WX | 3 with a new order | the same | ORDER · VL 06:00 WX > VL 07:30 WX · ∅ > VL 06:00 |
| 90 | narrow limit 6: SQ 321 and SQ 322 exchange | SQ 321 0900 · SQ 322 1000 | SQ 322 0900 · SQ 321 1000 | 2 | the same | SQ 321 0900 > SQ 322 0900 · SQ 322 1000 > SQ 321 1000 |


## 4. The limits left, each with an example

Where a number is higher than a person would say, it is the tests' number as built: this mend raises a number only
where 2A or a mended reading asks (§7 counts them).

1. **A line retimed where it stands puts Q1 out** (told to him, still so). `VL 06:00, RU 07:00` made `VL 06:00 WX,
   RU 07:10, VL 07:30` is 4 with a new order where 3 is right (case 13).
2. **A remark moved between three in-times of one formation** still counts one too high: 4 (case 14).
3. **A line typed over that has a look-alike, or a line naming its formation, anywhere on the other day** is not
   "typed over": that is 1B as he ruled it. `TANKER 0900, TANKER 1000, HELO 1100` made `TANKER 0900 WX, JET 1000, HELO
   1100, TANKER 1200` is 4 with a new order, where a person would say 3 (case 53). `VL STEP 06:00, RU 07:00` made
   `BM BRIEF 06:10, RU 07:00, VL BRIEF 07:30` is 3 with a new order (case 50).
4. **A line deleted, with nothing typed in its place, beside a line given words** is outside Q1 (lines are typed in
   one direction only). `TANKER 0900, HELO 1000, JET 1100` made `TANKER 0900 WX, JET 1100, TANKER 1200` is 3 with a
   new order, as built (case 52).
5. **A line both dragged and reworded cannot be told from one typed over and one typed new.** `TANKER 0900, HELO
   1000, JET 1100 LOW` made `JET 1100 HOLD, TANKER 0900 WX, HELO 1000, TANKER 1300` now reads: TANKER given WX, `JET
   1100 LOW` typed over by `TANKER 1300`, `JET 1100 HOLD` typed new: 3 and no new order (4 with a new order as built).
   The number is nearer what was done; the lines named are not the ones a person who dragged it would name. Told to
   him with D4313 in other words ("a line moved and almost completely rewritten may read as one removed and one
   added"); with 1B it reads as one typed over and one added.
6. **Told with 1B:** `TANKER 0900, JET 1100` made `TANKER 0900 WX, TANKER 1200` is 2, "JET 1100 became TANKER 1200"
   (case 15).
7. **2A says more than the two tests** where two or more lines are typed again: 5 where the tests say 4 (case 19).
   The row tells him so.
8. **Old words that came back any other way than as a new line** are not 2A, and the tests decide: by a word typed
   on another line (`TANKER 0900 WX, TANKER 0900` made `TANKER 0900 WX HOLD, TANKER 0900 WX, BUS` is 2); typed over a
   line like nothing (`ST 0600, SQ 322 0930` made `ST 0600 WX, ST 0600` is 2, read as SQ 322 gone and `ST 0600 WX`
   typed, though a scheduler may have typed WX on the first line and ST 0600 over the second; `TANKER 0900, HELO
   1000, BUS 0800` made `TANKER 0900 WX, HELO 1000 WX, TANKER 0900, HELO 1000` is 3, case 40); or where only the clock
   was typed another way (`TANKER 0900, HELO 1000` made `TANKER 09:00, HELO 1000, TANKER 0900` is 2 with a new order).
   In each the number is the tests', never more than as built; the lines named are the tests' too. And a list where
   a line was given words into the very reading another line left, with a stood line between (`TANKER 0900 WX, BUS,
   TANKER 0900` made `TANKER 0900 WX HOLD, BUS, TANKER 0900 WX`), stays as built: 2, said as one line changed and a
   new order, where two lines each given a word and no new order is what was done.
9. **An end time typed on a line is a clock time, not a word**: `HELO 0900H, TANKER 1000H` made `HELO 0900H - 0930H,
   TANKER 1000H, HELO 1100H` is 3 with a new order, as built (case 87).
10. **Numbers.** `1,500` and `1500` are two different words (cases 72, 73: the same number either way). A dash with
    spaces between two figures joins them (`FL240 - 260`), so `2 - 4` typed after a name ending in a figure joins that
    figure too. Numbers the app cannot know are a name read as before: `SQ 321 0900, SQ 322 1000` made `SQ 322 0900,
    SQ 321 1000` is 2 (case 90).
11. **An empty line** is like nothing, so a line typed into it is one changed line (case 58: 2, where it was 3).
12. **Found, as built, not of this mend, the number right in each:** where the two tests decide and several unlike
    lines are left over, the lines the app pairs are now and then not the pair the count written apart names
    (seen once, in an earlier run of 11,949 traffic days: `HELO 0710, TANKER 1300H, VIPER 101 0800, HELO 500 FT 13:00H`
    made `LATE TANKER 1300H, VIPER 102 0800, HELO 0710, HELO 500 FT 13:00H, JET FL250 0900H, HELO 500 FT 13:00H`), and
    where equal copies stand on both days the lines named can differ when the two days are read the other way round
    (16 of the 57,585 random days; the lineup's choice among equal copies, `lineup.ts`). Neither is touched here; the
    host may file them.
13. **The Traffic window's marks** are not changed. With 2A they mark that edit their own way, as the row tells him
    (the retyped line uncoloured); with a line known again elsewhere they differ as D4313 says. §7 counts both.


## 5. What is his to decide

**Nothing.** His three answers settle every number here, and no list was found where they pull apart.

For the host, not for him: four of the agent's readings in D4531's row need restating (Opus writes the lines, a
fresh Opus checks them), because the design could not be made sound on the row's wording alone.

1. The row reads: "Q1 goes ahead of both tests, also where it parts a line from one that reads exactly the same
   (2A)". As built from that wording alone, Q1 said 4 for `BUS 0800, TANKER 0900, HELO 1000` made `TANKER 0900, HELO
   1000, TANKER 0900 WX, HELO 1000 WX` (the tests: 3) and 3 for `TANKER 0900 WX, TANKER 0900, HELO 1000` made `TANKER
   0900 WX HOLD, TANKER 0900 WX, TANKER 0900` (the tests: 2), though nobody typed a line again; and 4 for `TANKER 0900
   WX, BUS, TANKER 0900 WX, BUS` made `TANKER 0900 WX HOLD, TANKER 0900 WX, TANKER 0900 WX HOLD, TANKER 0900 WX` (the
   tests: 3). The reading as it now stands: **Q1 parts a line from its copy only where the line was given words and
   its old words were typed again exactly below it as a new line. Counted from the foot, lines that read the same are
   otherwise the same line. A line that reads exactly like an old line which may itself have been given words (the
   other day has a line that is it with words added) is that old line or a line typed new: never a line given words,
   never what a line typed over became. A line changed only by a mark leaves none of its old reading below.** (§1.3.)
2. "For an in-time none names its formation" is built as **none names the same formations**: the same test the
   two tests use to know an in-time again, so a line is "like nothing" exactly when neither test could take it for
   another line.
3. **An empty line is like nothing**, so a line typed into it is one changed line (case 58).
4. To add to what was told him with D4313 and 1B: a line both dragged and reworded now reads as one typed over
   where it stood and one typed new (limit 5): one fewer than before, and no new order said.

If the host would rather he saw limit 5 or limit 8 as a question, each is one everyday example and two answers, but
neither changes a ruling: both follow from 1B and 2A as he gave them, and in limit 8 the number is the same either
way.


## 6. The tests

The four test files as they should stand are in `D:/raptor-work/573/mend/tests/` (`units-match.test.ts`,
`units-count.test.ts`, `listmatch.test.ts`, `units-wordings.test.ts`); `proto/engine/` keeps the project's own test
files, so that only the four code files differ there. `D:/raptor-work/573/mend/full/` is the two together, as run.
The changed files are made from the project's by `run/test-changes.mjs`: the exact swaps are in
`run/test-swaps.mjs`, the new tests in `run/new-units-match.test.ts` (appended to `units-match.test.ts`). All four
pass on the final text (§7). On the code as built, the new tests that fail are the ones for what the mend changes;
§7's breaks show which test holds which part.

### 6.1 Every expected value that changes, and the ruling that allows it (D4503)

Each carries a `CHANGED 24 Dec 26` comment in the file saying what it expected and what it expects now.

- `listmatch.test.ts`: One line typed over by another, neither with a wording. It expected no place known ([]). It now expects the place [[0, 0]]: a line typed over where it stands, with nothing like it on the other day, is one changed line and its place is known (D4531, his 1B). The number is 1 either way.
- `listmatch.test.ts`: a1, b1 against a2, c1 by wording alone. It expected only a1 known as a2 ([[0, 0]]). It now expects b1 known in its place too ([[0, 0], [1, 1]]): nothing on the other day is like b1, so it was typed over where it stands (D4531, his 1B). The number is 2 either way.
- `listmatch.test.ts`: x, a1 against a2, y, a3. It expected only a1 known as a3 ([[1, 2]]). It now expects x known in its place too ([[0, 0], [1, 2]]): x is like nothing on the other day, so it was typed over where it stands (D4531, his 1B). The number is 3 either way.
- `units-wordings.test.ts`: A fourth wording of the in-times is added, none changed: the full wording as the In-time box saves it (VIPER 101 kept as VIPER 01:01). The same edits must count the same in it (D4531: a callsign is known as typed and as saved).
- `units-wordings.test.ts`: the import the new wording needs
- `units-match.test.ts`: Three traffic lines changed in their places, one by a word added and two typed over. It expected 5 (D4530: two lines typed over put the rule out). It now expects 3, each line changed where it stands (D4531, his 1B).
- `units-match.test.ts`: A word typed on one in-time and the in-time below typed over. It expected 3 (D4530: a line typed over put the rule out). It now expects 2: VL given HOLD, and RU 07:00 HOLD, which no line of the later day is like, typed over (D4531, his 1B).
- `units-match.test.ts`: One line given a word, another reworded and dragged to the top. It expected 4 with a new order. It now expects 3 and no new order: JET 1100 LOW is like nothing on the later day (JET 1100 HOLD has other words), so the list reads as TANKER given WX, JET 1100 LOW typed over where it stood and JET 1100 HOLD typed new (D4531, his 1B; the fewest changes).
- `units-match.test.ts`: An in-time given a word and typed again exactly below another line. It expected the old line moved: 1 line and a new order. It now expects the line given the word and one line added, no new order (D4531, his 2A).
- `units-count.test.ts`: the check that a list's lines add up to its difference. It used to ask that no reading is said both as an old line and as a new one. It now lets a reading stand on both sides where Q1 decided the list (D4531, 2A: a line given words, its old words typed again exactly, is the line given words and one line added).
- `units-count.test.ts`: the same check, told which lists Q1 decided

No floor or tally in `units-count.test.ts` or `units-wordings.test.ts` changed: the random days there seldom hold a
line typed again, and where they do the count written apart moves with the app. The titles of older tests still say
D4530; the builder may leave them or rename them, no expected value hangs on it.

### 6.2 The new tests, each number worked from the row by hand

All in `units-match.test.ts`, each asked both ways round with the lines named. §7 shows which break each one catches.

- 1B his example: a word on one line, two typed over where they stand, one typed: 4
- 1B the same as the app words traffic: 4
- 1B told to him: typed over by a look-alike of another line, it is still one changed line: 2
- 1B an in-time typed over in the full wording, a word on another, one typed: 3
- 1B a line with no clock time typed over, and an empty line filled: 3
- 1B out: a line only retimed where it stands is that line: 4
- 1B out: the line typed over has a look-alike on the other day: 4
- 1B out: an in-time typed over while another line names its formation: 3
- 1B out: two in-times exchanged and reworded are known by their formations: 3
- 2A the "+ In-time" button after a remark on the whole-wave line, RU between: 2, no new order
- 2A nothing between: the old line stood and the new one is above it, the fewest changes: 1
- 2A three lines given TBC, the first typed again: 4
- 2A three given TBC, the first two typed again: 5, where the two tests alone would say 4
- 2A not asked: a line deleted above, two lines typed with words below their look-alikes: 3
- 2A not asked: the copy stands above the line that would be given words: 2
- 2A not asked: the line that reads the same stands above, so it is the old line dragged up and a line typed at the foot: 2
- 2A not asked: a line given the very words the line above left, nobody typed them again: 2
- 2A not asked: a clock typed another way is no word added, so the line typed again below is the old line: 2
- a line given a word may read like another where the later day has one to spare: 2
- 1B and 2A never meet on a copy: ST 0600 WX typed above ST 0600 and SQ 322 gone, the line that reads the same stood: 2
- the same with two of each: old words never count as typed over a line, so the tests decide: 3
- two lines given a word into the words a third line left: nobody typed them again, so the tests decide: 3
- 1B beside equal copies: JET typed over by a second TANKER 0650, TANKER given WX: 2
- 1B and 2A: the replan with the first line typed again as it was: 4
- 1B and 2A: TBC on three, BUS typed over by CAR, the first typed again: 5
- a letter after a callsign is not its clock's: VIPER 101 L and VIPER 102 L exchange their times: 3
- the same with H/O: 3
- the same as the In-time box saves it: 3
- saved callsigns name their formations: two in-times change places, a word added to each: 3
- saved VIPERs retimed and given a word under a dragged RU: 3
- the times are read with the callsigns: a callsign typed on the whole-wave line is words added: 2
- the same as the box saves it: 2
- 500 FT made 1,500 FT is a number changed, no word added, and the old line typed below at another time is the old line: 3
- 5 MHZ made 5.5 MHZ: 3
- FL240 made FL240-260: 3
- FL240 made FL240 - 260, typed with spaces: 3
- 500 FT made 500-1000 FT: 3
- a number changed where the line stands, nothing like it elsewhere, is one changed line (1B): 3
- a word added after a number with a comma is a word added: 2
- Q1 on two lists of equal length: each line given a word where it stands: 2
- D4531 D4309 Q2 has no limit: a line given a word above forty look-alikes that slipped by one is three changes and no new order

The three gaps the reads named: the rule on two lists of equal length (the last row but one of the table); Q2 without
a limit (the last test: a line given a word above forty look-alikes that slipped by one is 3, and a cap on Q2 at
sixty lines fails it); the times read with the callsigns (`06:00, RU 07:00` made `VIPER 101 06:00, RU 07:00, 06:30`
is 2, typed and as the box saves it).


## 7. What was run on the final text, and what was not

All on this PC as plain Node files bundled by the project's rolldown: no installs, no encoded or inline loaders, never
more than three runs at once. Nothing of the project was run, built or changed: its tree was clean and at the same
commit at the end, and `proto/` differs from it in the four code files only. Seconds are of the last run on the final
text (`run/final.txt`, `run/exh-*.txt`).

| what | how much | result | seconds |
|---|---|---|---|
| the four test files as changed (`tests/`), through a plain-Node stand-in for the test runner | `units-match` 565 tests (524 as built, 41 new), `listmatch` 17, `units-wordings` 2 (now four wordings of the in-times), `units-count` 11 | all pass. With 1B, 2A and the readings taken out (the code as built), 24 of the 565 fail: the 4 changed rows and 20 of the new; the other 21 new tests hold what must stay as built | 31 in all (1, 1, 7, 23) |
| the same four files as the project has them, on the code as built, before anything was changed | 524, 17, 2, 11 | all pass | about 36 |
| the worked cases, both ways round (§3) | 90 | every one as worked by hand, every one the same the other way round; 35 differ from the code as built | under 1 |
| random days, written as people and the app write them | 57,585 different days in six runs: traffic and in-times, up to 5 lines and 5 edits, up to 7 lines and 4 edits, up to 3 lines and 2 edits | no fault | 46 and 32 |
| every pair of lists over a few lines | 328,457 pairs: seven traffic lines, lists of up to 3 (80,200); seven in-time lines, up to 3 (80,200); four lines that are each other with words added, up to 4 (58,311); two such pairs and a line like nothing, up to 3 against up to 4 (109,746) | no fault | 83, 90, 60, 108 |
| each rule broken on purpose (`run/mkvar.mjs`, `run/breaks.sh`) | 23 breaks | every one caught by a named test in the three quick files | about 4 minutes for each half |
| the list beside the Traffic window's marks | 17,820 lists that kept their order | below | 19 |
| speed | 11 shapes of 100 lines or the reads' own | the slowest 14.7 ms | under 10 |
| the four code files type-checked with the project's settings (strict), on the copy | 4 files | no error (the test files show only what the stand-in's missing types cause, the same kinds as on the code as built) | 1 |

**What every random day and every pair is checked for.** The days are made by `run/days.ts`: the full in-time
wording, cut short, bare, the "+ In-time" button's whole-wave line, callsigns of one and three figures typed and as
the box saves them, lines with no time; traffic bare, with heights, in the app's `1 X G550 / D15HOH / FL240 / 1300H -
1715H` wording, numbered, with a letter after a callsign, with numbers holding a comma, a point or a range; then one
to five edits as a scheduler makes them (typed, typed again exactly, a look-alike typed, typed over, typed over by a
copy, words added, taken off, a word changed, retimed, dragged, deleted, times exchanged, a clock typed another way).
Each line is known from how it was made, never from the app's reader, and the count written apart is fed from that.
For each day:

- the number and the new order are the count written apart's (`count.ts`), and where Q1 or Q2 decided, the lines
  named are one of its readings and the most alike of them;
- the same number and order the other way round, and where Q1 decided the same lines;
- something is said exactly when something is stored; every line is said once and the lines add up;
- more than the two tests alone only where a line was given words and its old words typed again as a new line;
- never more with 1B than without it, but for that same case;
- with 1B, 2A and the mended readings all taken out, the prototype is the code as built, day for day (so every
  difference is one of those three, and nothing else changed);
- every day that differs from the code as built is put down to the part or parts whose taking out changes it.

**The days that differ from the code as built, by kind** (740 of the 57,585 random days; 56,845 are as built):

| | 1B | 2A | 1B and 2A | a reading mended | a reading and another | all |
|---|---|---|---|---|---|---|
| fewer | 113 | 1 | 1 | 5 | 2 | 122 |
| the same number, a new order said or no longer said | 0 | 413 | 26 | 39 | 1 | 479 |
| the same number, other lines named | 60 | 10 | 13 | 25 | 1 | 109 |
| **more** | **0** | **5** | **0** | **25** | **0** | **30** |

"More" is where the brief asks "say where": **5 days by 2A** (a line given words and typed again as a new line, as the
row tells him), and **25 by a mended reading** (a callsign's figures no longer a clock time, or a number with a comma,
a point or a range no longer a word added: what finds 4 and 5 asked, e.g. two lines of VIPER 101 L and VIPER 102 L that
exchange times are 3 with a new order where they were 2). **None by 1B.** The two tests alone say less than the final
text on 5 of the 57,585 days, all 2A.

**The breaks**, each with the test that fails on it:

| broken on purpose | caught by |
|---|---|
| copies first taken out (`bound`) | 2A not asked: the line that reads the same stands above … |
| the narrow rule's "parts no copy" put back | 7 tests, the 2A rows among them |
| a mark counted as a word | 2A not asked: a clock typed another way … |
| `tied` taken out; for typed-over lines only; for lines given words only | 2A not asked: a line given the very words …; 1B and 2A never meet on a copy … |
| every copy held `tied` | a line given a word may read like another where the later day has one to spare |
| any line may be typed over | 203 tests |
| a look-alike may be typed over; a formation-mate; a line that is another with words added | 28; 7 (the two "1B out" in-time rows among them); 3 |
| Q1 off on lists of equal length; Q1 one way round only | 7 (the 1B rows); 42 |
| a comma or point no longer joins; a range no longer joins | the 1,500 and 5.5 rows; the three range rows |
| the letter after a callsign taken for the clock's | the three VIPER 101 L and H/O rows |
| the saved callsign names nothing; is not handed to the reader | the two saved-callsign rows and the wordings test |
| the times read without the callsigns | the two "times are read with the callsigns" rows |
| 3A taken out | 5 tests |
| Q2 capped at sixty lines | Q2 has no limit … |
| the most alike no longer chosen; the fewest changes no longer taken | one test each |

**The Traffic window's marks** (not changed), on 17,820 traffic lists that kept their order: on 17,654 the marks
colour exactly the lines the list names, with a dot for each line removed. 140 differ as built (a line known again
elsewhere, D4313: the same lines coloured, another number of dots). 23 are 2A: the list names the line given words
and the one typed again, the marks leave the retyped line uncoloured, as the row tells him. 3 are new and of the
D4313 kind, reached through a mended reading (a line now known again by its callsign or its number).

**Speed** (the best of five, both ways; `run/speed.ts`): 100 lines each given a word and the first typed again 2.0 ms
(2.1 as built, where that list counted 199 and now counts 101); 100 lines with 30 typed over, 30 given a word and 10
typed 2.1 ms; 100 lines every one typed over 1.6 ms (17 as built); 100 equal copies, 50 given a word, 20 more typed
4.5 ms; 100 lines given a word and one retimed, so the tests decide, 11.1 ms (6.9 as built: Q1 is tried first and
gives up); 40 callsigns as the box saves them on 40 in-times 14.7 ms (12.0 as built); 6 wordings of 10 lines and 12 of
5 under 1 ms; Q2 with 50 and 50 look-alikes 2.2 ms; 100 look-alikes turned round 1.9 ms. Nothing over 15 ms.

**Not checked:**

- The project's own test run, its build and the browser were not run here (the brief forbids them on this PC). The
  test files ran through a stand-in for the test runner, so the real runner still has to pass them; GitHub's run does
  that.
- The app was not driven and no screen was looked at: what the Changes list shows for these counts is the walk's.
- Against the count written apart, lists go up to 7 lines and 4 edits (it tries every way, so it is slow beyond
  that). Longer lists were timed, compared both ways round, and are held by the project's own 100-line tests.
- Every pair of lists was tried up to 3 lines (4 for the two small sets). Beyond that the "more only where 2A asks"
  claim rests on §1.7's argument and the random days.
- The new word pattern uses no look-behind, for Safari, but ran only in Node.
- The names where the two tests decide (limit 12) were not looked into: they are as built.
- Other lists of the day (notes, people, ground rows) are untouched code; only the project's own tests on them ran.
- `D:/raptor-work/566/`, `D:/raptor-work/554/` and `D:/raptor-work/573/host/` were not opened.


---

## The host's check and decisions (chat 573, 24 Dec 26, Opus 5.6)

**Accepted, 1B included.** Checked before any build:

- **The host's own separate count**, taught D4531 before this design was seen: every example of his is right on the final text. The random
  lists where the two differ were opened by kind: another way of saying the same number, or one of the limits below; none is 1B counting
  wrongly.
- **Every find of the earlier reads run again:** the seven find scripts give what they gave on the code as built; the older checkers differ
  only where they do not know 1B or 2A.
- **1B:** the lists that looked wrong at first (`VIPER 101 0600`, `VIPER 101/VIPER 101 0750` made `RU 0610`, `VIPER 101 0750`) are the
  mirror, words taken off, and right at 2.

**Decisions:**

1. **2A is for old words typed again BELOW the line, and stays so.** The design says it in §1.3 and does not list the cost: typed again
   above, the two tests decide as built. `TANKER 0900, HELO 1000, JET 1100`, all given TBC, `JET 1100` typed again at the top, is 5 where a
   person would say 4; seven lines, 11 for 7. The app adds a traffic line and an in-time at the foot of the list, and traffic lines cannot
   be dragged, so it takes an in-time typed again and then dragged up over the others, and one that names no formation (`VL`, `RU`, `ST` so changed are 4, right). The question put to him was the line typed again at
   the foot. Limit 14.
2. **Limit 8's other shape:** where a line given words also stands twice, a line typed over by a copy of it is one removed and one added:
   `ST, ST, HELO 0620, TANKER 0740` made `ST WX, ST, HELO 0620 WX, ST` is 4, as built, where 3 is also right.
3. **The four readings of §5** are restated in D4531's row, with decision 1.
4. **Limit 12** (which of several leftover lines is named) is filed in the backlog item, not mended here.
5. Nothing goes back to him before the build. Limit 5 and decision 1 are told to him in the report.
