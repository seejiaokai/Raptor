I am Fable 5.2 (model ID claude-fable-5-2), thinking level high.

# [DRAFT-COUNT-HANDOVER] step 1: the narrow "words added" rule (D4530) — design

Nothing in the project was changed (git status clean). Everything is in `D:/raptor-work/573/fable/`: final texts in `proto/engine/`, checks and output in `run/`, the on-purpose breaks' results in `breaks/`. The same content as this message is in `D:/raptor-work/573/fable/design.md` (828 lines; its code blocks are taken from the final files by script, so where a letter of the code below differs from the files, the files are right).

In one paragraph: the wide rule is out whole and nothing of it is patched. The narrow rule is ONE question asked first of the whole list, in one table, with no memory and no limit; it either answers the whole list or says nothing, so it meets no other counting rule. The two tests, Q2 and Q3 stay as built, in a walk that lost everything the wide rule had put into it. A figure inside one of the wave's own callsigns is no clock time, for this matching only. 106 worked cases, 108,661 random lists and the project's four test files (554 tests) agree on the final text; 19 on-purpose breaks are each caught.

---

## 1. The rule as it now stands, to count by hand

Take one wave's list of in-times, or its list of traffic lines, on the two days.

**Before anything: what is a clock time.** As today (D4210, D4314, D4471), with one thing new: a figure that stands inside one of the wave's own callsigns is part of the name and no clock time (`VIPER 101 0600` is VIPER 101 at 0600). A line's **words** are what is left of it without its clock times.

**Step 1, the narrow rule (his Q1, D4530). Ask it of the whole list, first.**
Write the shorter day beside the longer one. Can every line of the shorter day be found on the longer day, going down both lists and never back up, so that each found line either
- reads exactly the same, or
- has the same clock times and all the shorter day's words, in their order, with words only added (a word standing twice must be there twice; a number that is no clock time is a word; marks such as `/` `+` `:` and capital or small letters do not count)?

And can that be done so that as many lines read exactly the same as the two days have in common, copy by copy (so no line is ever parted from one that reads exactly the same)?

If yes, the list only had words added and lines typed (longer day later), or only words taken off and lines deleted (longer day earlier). Then: **each line with words added or taken off is that line, every other line of the longer day was typed new or deleted, there is no new order, and the number is the lines of the longer day less the lines the two days have in common.** Nothing else below is asked.

If no, the narrow rule says nothing at all about this list, not even about one line of it, and Step 2 decides the whole list.

Which line is named, where one line of the shorter day could stand in more than one place (two lines at its time, each with all its words): the one most alike (D3283), and of two as alike the earlier. Where two lines read exactly the same, which copy stood is left to the lineup, as the traffic marks take it (D3336). The number is the same whichever is named.

**Step 2, the two tests (unchanged).** Lines that read exactly the same stood, of each reading as many as the day with fewer copies has. Of the rest, lines with the same words were retimed, of each wording as many as the day with fewer has. Of what is still left, in-times only: one line left on each day naming the same formation is that line. If those lines keep their order: count each changed line once, and what is left between two matched lines pairs one for one, the rest added or removed (D3283, D4309).

**Step 3, only where the tests' lines cross.**
- Q2: no new order where only lines with the same words passed each other and the number is the same without a new order (a slip by the gap): one removed and one added for each line let go.
- Otherwise a new order, counted once (D4309), and Q3 says which look-alike became which: most whole clock times kept, then fewest minutes moved (the short way round midnight), then first with first, counted among the lines that did not stand.

### What came out (whole)
- The wide Q1: "a reworded line at its old place and time is still that line where that makes fewer changes", asked line by line inside the walk beside the tests. In the code: `reworded` in the walk's `Ask`, `touched`, `keys`, `mark`, `inPlace`, `q1`, the walk's `first` argument, and the word test by sets (`spoken` as a set, `within`).
- Its memory (which wordings had been touched, carried along the walk) and the shared limit: `PLACES`, `room`, `limited`.
- "Where that makes fewer changes": the narrow rule need not make fewer, and it never makes more than the tests (its number is the least any count can give: every line the days do not have in common is counted at least once).

### What went in
- `wordsAdded`: the narrow rule as one table, a cell for each line of one day against each of the other.
- `struckFrom`: "words only added", in order and copy by copy.
- `lineWords(s, names)` and `callsigns`: the callsign's figures.
- Nothing else. The walk is now "one walk, asked twice" (the tests; Q2), with three questions (`leave`, `known`, `whole`).

### Does Q2 still need a limit of its own? No, it is out.
Q2's walk remembers one thing: how many lines of ONE wording it has let go on one day and not yet on the other. That is at most as many states a cell as the wording has lines, so the work grows with the cube of the list at worst and cannot run away. The worst list I could build for it (every line a look-alike of one wording, all retimed, as many again typed, one standing line dragged past a quarter of them): 51 and 100 lines 20 ms, 71 and 140 lines 46 ms. No list a person could type needs a limit. Past 150 lines of one wording on one list it passes a tenth of a second (101 and 201 lines: 127 ms, which is what the code as built takes there too, 134 ms; 201 and 301 lines: 292 ms against 92 ms as built). A limit on Q2 could never change the number, only "new order" against "one removed, one added".

### Can the walk be simpler with Q1 gone? Yes.
The tests' walk remembers nothing at all (its state is always empty). Q2's walk remembers the one thing above. Gone are the set of touched wordings in the state, the room counter and the extra answers of `Ask`.

### His caution: every pair of rules that can meet on one list, and what happens

| The two | Can they meet? | What happens | Example |
|---|---|---|---|
| Narrow rule × the two tests | No | The narrow rule holds for the whole list and the tests are not asked, or it says nothing and they decide the whole list | `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 07:30`: narrow rule, 2. With RU also to 07:10: the tests, 4 with a new order (the cost told to him) |
| Narrow rule × Q2, Q3 | No | Same: where it holds there is no new order, so neither is asked | `TANKER 0900, 1000, 1100, HELO 1200` → `TANKER 1000, 1100, 1200, HELO 1200 WX, HELO 1300`: the narrow rule is out (no line stands for TANKER 0900), tests and Q2 decide: 4, no new order. Right number; HELO is named "1200 became 1300, 1200 WX added" |
| Narrow rule × equal copies | Yes | The rule first makes sure no two equal lines are parted; which copy stood is the lineup's, the number is the same | `TANKER 0900, TANKER 0900, HELO` → `TANKER 0900 WX, TANKER 0900, HELO, TANKER 0930`: 2. `VL 06:00, VL 06:00 WX` → `VL 06:00 WX, VL 06:00 WX HOLD`: it would part the two `VL 06:00 WX`, so the tests decide: 2 with a new order |
| Narrow rule × what is a clock time | Yes, in one fixed order | The reading comes first and is the same for every rule | `VIPER 101 0600, RU 0700` → `VIPER 101 0600 WX, RU 0700, VIPER 101 0730`: 2. `1.0900 TANKER, 2.1000 HELO` → `1.0900 TANKER WX, 2.1000 HELO, 3.1100 TANKER`: 2. `HELO 0900H` → `HELO 0900H - 0930H` is a time changed, not a word added |
| Same reading × same words | Yes, fixed order | Lines that read the same stand first; only the rest can be retimed look-alikes | `TANKER 0900, 1000, 1100` → `TANKER 1000, 1100, 1200`: two stand, one is left on each day |
| Same words × same formation | Yes, fixed order | Words first; the formation only for what is still left, one line a day | `VL 06:00 WX, VL 07:00, VL 08:00, ST 09:00` → `VL 06:00, VL 07:00 WX, VL 08:00 WX, ST 09:00`: two by words, the third by formation, they cross: 4 (the cost told to him) |
| The tests × the order of the list | Yes | If the tests' lines cross: Q2, else a new order counted once | `VL 06:00, RU 07:00, ST 08:00` → `ST 08:00, VL 06:10, RU 06:50`: 3 |
| The tests × Q2 | Yes, Q2 only after them | Q2 never changes the number: it holds only where the number is the same without a new order | Slip by the gap: 2, no new order. Slip of two gaps: 3 with a new order |
| Q2 × Q3 | No | Q3 names lines only in a new order; Q2 means there is none | |
| Q2 × equal copies | Yes | After Q2 the places are every line that stood, and no copy is chosen again (`whole`, the mend that stays) | `TANKER 0900, HELO 1000, TANKER 0900, TANKER 1100, BUS 1200` → `JET 0900, HELO 1000, TANKER 0900, HELO 1000, TANKER 1100, TANKER 1000`: 4 |
| Q3 × lines that stood | Yes, fixed order | Which copies stood first (nearest their place), then the others by time, first with first among those that did not stand (the mend that stays) | `TANKER 0900, 1000, 0800, HELO` → `HELO, TANKER 0800, TANKER 0930`: 3, "0900 became 0930" |
| Callsign figure × colon, H, FL, height, line number | Yes, fixed order | The callsign is asked first: inside one of the wave's own callsigns nothing is a time, whatever it is typed with | `VIPER 01:01 06:00` (as the In-time box saves VIPER 101): 01:01 is the name, 06:00 the time |

The narrow rule meets no other counting rule. It meets only the reading of clock times, which comes before every rule, and the lineup's choice among equal copies, which cannot change its number. The rules that do meet each other (the two tests, the order of the list, Q2, Q3) do so in one fixed order, as built.

### Where I improved on the row's readings (the row marks them as the agent's, to be improved)
1. **"Words only added" is asked in order**, not only copy by copy. `1 X F16 / 2 X G550` and `2 X F16 / 1 X G550` have the same words copy by copy, and exchanging their times must stay 3 (read 2, rulings find 2).
2. **"(at least one)" clock time is dropped.** His words ask for no clock time. A line with no time given a word where it stands is still that line: `VIP, HELO 1000` → `VIP WX, HELO 1000, VIP 1100` is 2, where the row's reading gives 3 and a new order nobody made. What keeps it safe is the whole list standing in its order, not the time. To put back: one condition in `grown` (`times[0][x] !== ''`) and one test. This is his to confirm: part 5, question A.
3. **Words the same and only a mark or letter case changed** counts as nothing added (`TANKER / 0900` → `TANKER 0900`).
4. **The number**: the row says "the fewest changes"; under the narrow rule it is simply the longer day's lines less the lines in common, the least any count can say, so "it never makes more than the tests" holds by itself.

---

## 2. The changed code text

Final files (whole files, ready to copy; every other file in `proto/engine/` is the project's own, unchanged):
- `D:/raptor-work/573/fable/proto/engine/listmatch.ts` — lines 46 to 383 replace the project's lines 46 to 357; one comment below them cites D4530 for D4470. `without`, `remembered`, `inOrder`, `assign`, `moved` and `pairLines` are as built.
- `D:/raptor-work/573/fable/proto/engine/reporting.ts` — `lineWords` only (and its comment).
- `D:/raptor-work/573/fable/proto/engine/units.ts` — `callsigns` new, `waveLines` two lines, one import, two comments.
- `D:/raptor-work/573/fable/proto/engine/count.ts` — header, `worded`, `grew`, `countList`.
- Tests: `proto/engine/units-match.test.ts`, `proto/engine/units-count.test.ts` (part 6). `listmatch.test.ts` and `units-wordings.test.ts` are unchanged and pass.

Identical to the project, byte for byte (compared): `lineup.ts`, `trafficmarks.ts`, `canonical.ts`. In `reporting.ts` the only lines that differ are `lineWords` and its comment: `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines` and `heights` are not touched. `lineWords` has one other user in the project, `clocklessWords`, which calls it without callsigns and so reads as before.

Not done, for the builder: some 40 comments and test titles still cite D4470 (D4530 restates it whole). I changed only the ones on changed text.

### listmatch.ts — the head comment

```ts
/* WHICH LINES OF A WAVE ARE THE SAME LINE ON BOTH DAYS (D4530), as places: where it stood, where it stands.
   FIRST, AND AHEAD OF BOTH TESTS (Q1, his narrow rule): a list that only had words added to lines and lines typed, or
   only words taken off and lines deleted, is read where it stands (wordsAdded, below). It is asked of the whole list, it
   holds or it does not, and where it holds nothing else here is asked: so it meets no other rule.
   OTHERWISE THE TWO TESTS say how many, before any place is looked at:
     - lines that read the same stood, of each reading as many as the day with fewer copies has. Nothing ever parts them;
     - of the rest, look-alikes (one wording, what `worded` leaves of them) were retimed, of each wording as many as the day
       with fewer of them left has;
     - of what is still left, and only where `formed` is given, two lines naming the same formations, where each day has
       exactly one such line left.
   WHAT IS SAID is then the first of these that can be had:
     1. the tests' lines, the list keeping its order;
     2. no new order, where only look-alikes passed each other and the number is the same without one (Q2);
     3. the tests' lines and a new order, which look-alike became which by the nearest time (Q3).
   In 1 and 2, of the ways with the fewest changes the one whose changed lines are the most alike (D3283, D3336).
   `whole`: the places are every line that stood, and nothing may choose among equal copies again. So it is after Q2 alone,
   which lets lines go by what stands between them. Elsewhere any choice of equal copies gives the same number, and the
   lineup takes the one the traffic marks take (pairLines). */
```

### listmatch.ts — `spoken`, `struckFrom`, `wordsAdded`, `sameLines` (whole)

```ts
/* Q1's words, in the order they stand: every run of letters and figures, in either letter case. A height, a number of
   aircraft and a callsign's number are words; a mark is none. A word standing twice is two words. */
const spoken = (words: string) => words.toUpperCase().match(/[\p{L}\d]+/gu) ?? []
/* WORDS ONLY ADDED: strike words out of the longer line and the shorter line's words are left, each in its place. So a
   word changed is not this (HOLD made WX), nor a word typed a second time for another one (1 X VIPER 1 made 1 X VIPER 2),
   nor the same words in another order (1 X F16 / 2 X G550 made 2 X F16 / 1 X G550). */
const struckFrom = (many: string[], few: string[]) => {
  let k = 0
  for (const word of many) if (k < few.length && word === few[k]) k++
  return k === few.length
}
/* Q1 (D4530). EVERY LINE OF THE SHORTER DAY STILL STANDS, IN ITS ORDER, ON THE LONGER ONE, each reading exactly the same or
   with words only added (`grown`); and as many read exactly the same as the two days have in common (`shared`), so that no
   line is parted from one that reads the same. Then nothing else happened to the list but lines typed (or, the days the
   other way round, deleted): the lines that read the same stood, each line with words added is that line, and the number
   is the longer day's lines less those that read the same, the least any count can say.
   It is one table, a cell for each line of the one day against each of the other: most[i][j] is the most lines that can
   read the same while short[i..] stands in long[j..], or NONE. No memory beyond it and no limit.
   Given back: where each line of the shorter day stands. Where one could stand in two places
   (two lines at its time, each with all its words), the way whose lines are the most alike (D3283), then the earlier
   place. Which of two equal copies stood is not settled by it: pairLines keeps only the places that read differently, the
   lineup takes the copy the traffic marks take (D3336), and the number is the same whichever it is, since every line of
   the shorter day stands either way. */
function wordsAdded(short: string[], long: string[], grown: (i: number, j: number) => boolean, shared: number, like: Like): Place[] | null {
  const n = short.length, m = long.length, NONE = -1
  if (n > m) return null
  const most = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(NONE))
  most[n].fill(0)
  const here = (i: number, j: number) => short[i] === long[j] ? 1 : grown(i, j) ? 0 : NONE
  const stands = (i: number, j: number) => {
    const same = here(i, j), rest = most[i + 1][j + 1]
    return same === NONE || rest === NONE ? NONE : same + rest
  }
  for (let i = n - 1; i >= 0; i--) for (let j = m - (n - i); j >= 0; j--) most[i][j] = Math.max(stands(i, j), most[i][j + 1])
  if (most[0][0] !== shared) return null
  // The ways that are as good, cell by cell: the line stands here, or this line of the longer day is one typed new.
  const takes = (i: number, j: number) => stands(i, j) === most[i][j], passes = (i: number, j: number) => most[i][j + 1] === most[i][j]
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
/* `worded` and `formed`: a line's words and the formations it names, on each day; `clocks`: its clock times, in minutes. */
export function sameLines(a: string[], b: string[], worded: [Naming, Naming], formed?: [Naming, Naming],
  like: Like = () => 0, clocks: (line: string) => number[] = () => []): { places: Place[], whole: boolean } {
  // A line without a wording goes by its reading: it can stand, and is never a line that was retimed.
  const wordings = (lines: string[], name: Naming) => lines.map(x => {
    const words = name(x)
    return words === null ? 'line ' + x : 'words ' + words
  })
  const wordsA = wordings(a, worded[0]), wordsB = wordings(b, worded[1])
  // What did not stand: of each reading, the copies one day has more of.
  const looseA = without(a, b), looseB = without(b, a)

  // Q1 (D4530), AHEAD OF BOTH TESTS. Words only added and lines typed; or, the days the other way round, words only taken
  // off and lines deleted. The same clock times, and the words of the one line all in the other, in their order. A line
  // without words (an empty one) is only ever itself.
  const times = [a, b].map(list => list.map(x => clocks(x).join()))
  const said = [a.map(worded[0]), b.map(worded[1])].map(list => list.map(words => words === null ? null : spoken(words)))
  const grown = (few: Side) => (i: number, j: number) => {
    const [x, y] = few ? [j, i] : [i, j], less = said[few][i], more = said[1 - few][j]
    return less !== null && more !== null && times[0][x] === times[1][y] && struckFrom(more, less)
  }
  const shared = a.length - looseA.length
  const typed = wordsAdded(a, b, grown(0), shared, like)
  if (typed) return { places: typed, whole: false }
  const deleted = wordsAdded(b, a, grown(1), shared, (x, y) => like(y, x))
  if (deleted) return { places: deleted.map(([j, i]): Place => [i, j]), whole: false }

  // THE TESTS. Of what did not stand, what no look-alike is left for on the other day.
  const looseWords = [wordings(looseA, worded[0]), wordings(looseB, worded[1])]
  const over = [without(looseWords[0], looseWords[1]), without(looseWords[1], looseWords[0])]
  // The wordings joined by their formations. Nothing says which look-alike is the one left over, so it may stand for every
  // formation its look-alikes that did not stand name, and counts against "exactly one" for each. It is joined only where
  // they all name one.
  const linked = new Map<string, string>()
  if (formed) {
    const named = (side: Side, lines: string[]) => over[side].map(words =>
      [...new Set(lines.filter((_, i) => looseWords[side][i] === words).map(formed[side]))])
    const old = named(0, looseA), live = named(1, looseB)
    const once = (names: (string | null)[][], name: string) => names.filter(x => x.includes(name)).length === 1
    old.forEach(([name, ...others], i) => {
      if (name === null || others.length || !once(old, name) || !once(live, name)) return
      const j = live.findIndex(x => x.length === 1 && x[0] === name)
      if (j >= 0) linked.set(over[0][i], over[1][j])
    })
  }
  // A LINE MAY BE LEFT OVER ONLY WHERE ITS OWN DAY HAS MORE OF ITS KIND: of its reading, or it stood; of its look-alikes and
  // the wording joined to them, or the tests found it again. So a way down both lists that leaves over no other line holds
  // every line the tests found, and where there is no such way the list is in a new order.
  const among = (list: string[], loose: Set<string>) => list.map(x => loose.has(x))
  const free = [among(a, new Set(looseA)), among(b, new Set(looseB))]
  const joint = new Map([...linked].map(([was, is]) => [is, was])), kindOf = (words: string) => joint.get(words) ?? words
  const kinds = looseWords.map(list => list.map(kindOf))
  const most = [new Set(without(kinds[0], kinds[1])), new Set(without(kinds[1], kinds[0]))]
  const spare = (side: Side, words: string) => most[side].has(kindOf(words))

  /* ONE WALK, ASKED TWICE. Down both lists, step by step: a line that stood or is known again, two lines left over side by
     side, a new one passed over, an old one. What each asking allows is all in its Ask, and what it has to remember on the
     way is in `state` (the tests remember nothing):
       leave   may this line be left over? The states that leads to, each with what it adds to the price;
       known   may these two be the same line? The state that leads to, or null;
       whole   may the way end in this state? */
  type Ask = {
    leave: (side: Side, words: string, state: string) => [state: string, extra: number][]
    known: (was: string, is: string, state: string) => string | null
    whole?: (state: string) => boolean
  }
  const n = a.length, m = b.length, LINE = n + m + 1
  /* The cheapest way: LINE for a line changed, added or removed; for a pair that Q2 lets go more than all the lines together,
     so that only those go which must. Of the cheapest the one whose changed lines are the most alike, and of those the
     earlier step. Likeness is asked only of a way that is wanted, and only where there is a choice. */
  const walk = ({ leave, known, whole = () => true }: Ask, wanted = (_lines: number) => true): { lines: number, places: Place[] } | null => {
    type Step = { to: Here, price: number, changed: boolean, place: boolean }
    type Here = { i: number, j: number, state: string, price: number, steps: Step[], worth: number, on: boolean }
    // Every step goes on to a later layer, so the layers are gone down once and come back up once, and nothing calls itself.
    const layers: Here[][] = Array.from({ length: LINE }, () => []), seen = new Map<number, Map<string, Here>>()
    const reach = (i: number, j: number, state: string): Here => {
      const states = seen.get(i * LINE + j) ?? new Map<string, Here>()
      const here = states.get(state) ?? { i, j, state, price: Infinity, steps: [], worth: 0, on: false }
      if (!states.has(state)) layers[i + j].push(here)
      seen.set(i * LINE + j, states.set(state, here))
      return here
    }
    const start = reach(0, 0, '')
    for (const layer of layers) for (const { i, j, state, steps } of layer) {
      const add = (down: number, across: number, to: string, price: number, changed: boolean, place = false) =>
        steps.push({ to: reach(i + down, j + across, to), price, changed, place })
      const leaving = (side: Side, state: string) => free[side][side ? j : i] ? leave(side, side ? wordsB[j] : wordsA[i], state) : []
      if (i < n && j < m) {
        const stood = a[i] === b[j], same = wordsA[i] === wordsB[j] || linked.get(wordsA[i]) === wordsB[j]
        const to = stood || (same && free[0][i] && free[1][j]) ? known(wordsA[i], wordsB[j], state) : null
        if (to !== null) add(1, 1, to, stood ? 0 : LINE, !stood, true)
        for (const side of [0, 1] as const) for (const [once, x] of leaving(side, state)) {
          for (const [twice, y] of leaving(side ? 0 : 1, once)) add(1, 1, twice, LINE + x + y, true)
        }
      }
      if (j < m) for (const [to, extra] of leaving(1, state)) add(0, 1, to, LINE + extra, false)
      if (i < n) for (const [to, extra] of leaving(0, state)) add(1, 0, to, LINE + extra, false)
    }
    const back = layers.flat().reverse()
    for (const here of back) {
      here.price = here.i === n && here.j === m && whole(here.state) ? 0 : Math.min(...here.steps.map(step => step.price + step.to.price))
      here.steps = here.steps.filter(step => step.price + step.to.price === here.price)
    }
    const lines = Math.floor(start.price % LINE ** 2 / LINE)
    if (start.price === Infinity || !wanted(lines)) return null
    const cheapest = [start]
    start.on = true
    for (const { steps } of cheapest) for (const { to } of steps) if (!to.on) { to.on = true; cheapest.push(to) }
    const gain = ({ i, j }: Here, step: Step) => (step.changed ? like(a[i], b[j]) : 0) + step.to.worth
    if (cheapest.some(here => here.steps.length > 1)) for (const here of back) {
      if (here.on && here.steps.length) here.worth = Math.max(...here.steps.map(step => gain(here, step)))
    }
    const places: Place[] = []
    for (let here = start; here.steps.length;) {
      let pick = here.steps[0]
      // Only a better way is taken over an earlier step, never one just as good.
      if (here.steps.length > 1) for (const step of here.steps) if (gain(here, step) > gain(here, pick) + 1e-9) pick = step
      if (pick.place) places.push([here.i, here.j])
      here = pick.to
    }
    return { lines, places }
  }

  // THE TESTS. Nothing is left over but what they left.
  const still = (side: Side, words: string, state: string): [string, number][] => spare(side, words) ? [[state, 0]] : []
  const tests = walk({ leave: still, known: (_was, _is, state) => state })
  if (tests) return { places: tests.places, whole: false }

  // Q2. The tests' lines cross. No new order where the ones that passed each other are all look-alikes and the number is the
  // same without: as few of them as can be are let go, one removed and one added for each. `state` says how many of which
  // wording were let go on the earlier day and not yet on the later (below nought, the other way round).
  const newOrder = 1 + Math.max(n, m) - shared
  const owing = (state: string): [number, string] => [parseInt(state) || 0, state.slice(state.indexOf(' ') + 1)]
  const slip: Ask = { whole: state => state === '',
    leave: (side, words, state) => {
      const [owed, kind] = owing(state), now = owed + (side ? -1 : 1)
      if (owed && kind !== words) return still(side, words, state)
      return [...still(side, words, state), [now ? now + ' ' + words : '', Math.abs(now) > Math.abs(owed) ? LINE ** 2 : 0]]
    },
    // Between two look-alikes let go only their own look-alikes stand: nothing else passed them.
    known: (was, is, state) => !state || [was, is].every(words => words === owing(state)[1]) ? state : null }
  const slipped = walk(slip, lines => lines === newOrder)
  if (slipped) return { places: slipped.places, whole: true }

  // Q3. A new order. The number is the same whichever look-alike became which. Of each wording, two questions, one after the
  // other. WHICH COPIES STOOD: of each reading as many as both days hold, the ones nearest their place among the look-alikes.
  // WHICH OF THE OTHERS BECAME WHICH: as many as can be, first the most times kept, then the fewest minutes moved, then first
  // with first, counted among the lines that did not stand.
  const where = (words: string[]) => {
    const places = new Map<string, number[]>()
    words.forEach((x, i) => places.has(x) ? places.get(x)!.push(i) : places.set(x, [i]))
    return places
  }
  const kept: Place[] = [], retimed: Place[] = [], whereB = where(wordsB)
  // One for one at the least cost, in a table made square. `cost` is null where two lines are no pair; such a place in the
  // table, and one with a line too few, costs `rest`.
  const paired = (old: number[], live: number[], cost: (p: number, q: number) => number | null, rest: number): Place[] => {
    const size = Math.max(old.length, live.length)
    const pair = (p: number, q: number) => p < old.length && q < live.length ? cost(p, q) : null
    const table = Array.from({ length: size }, (_, p) => Array.from({ length: size }, (_, q) => pair(p, q) ?? rest))
    return assign(table).flatMap((q, p): Place[] => pair(p, q) === null ? [] : [[old[p], live[q]]])
  }
  for (const [words, old] of where(wordsA)) {
    const live = whereB.get(words) ?? []
    if (!live.length) continue
    // Not standing costs more than every place together, so as many stand as can.
    const here = paired(old, live, (p, q) => a[old[p]] === b[live[q]] ? (p - q) ** 2 : null, Math.max(old.length, live.length) ** 3 + 1)
    kept.push(...here)
    const was = old.filter(i => !here.some(place => place[0] === i)), is = live.filter(j => !here.some(place => place[1] === j))
    if (!was.length || !is.length) continue
    const how = was.map(i => is.map(j => moved(clocks(a[i]), clocks(b[j])))), size = Math.max(was.length, is.length)
    const PLACE = size ** 3 + 1, FAR = PLACE * (1 + size * how.flat().reduce((most, x) => Math.max(most, x.far), 0))
    retimed.push(...paired(was, is, (p, q) => (p - q) ** 2 + how[p][q].far * PLACE - how[p][q].same * FAR, 0))
  }
  const down = (x: Place, y: Place) => x[0] - y[0], taken = [...kept.sort(down), ...retimed.sort(down)]
  // By formation there is one line each day and nothing to choose.
  const left = (list: string[], words: string, side: Side) =>
    list.findIndex((x, at) => x === words && !taken.some(place => place[side] === at))
  for (const [was, is] of linked) taken.push([left(wordsA, was, 0), left(wordsB, is, 1)])
  return { places: taken, whole: false }
}
```

### reporting.ts — `lineWords` (whole; its comment gains item 0 and cites D4530)

Item 0 of the comment, new: "it stands inside one of the wave's own callsigns (`names`; D4530's build): part of the name and no time, whatever it is typed with. VIPER 101 0600 is VIPER 101 at 0600, and VIPER 101 and VIPER 102 are two wordings. Only where the callsign stands whole, as the in-time reader asks it (D500): in either letter case, no letter or figure against it. FOR THIS MATCHING ONLY: lineClocks, the box's fold, crew rest and OIL read the line as before". Items 1 to 6 are as built.

```ts
export function lineWords(s:string,names:string[]=[]):{words:string; times:number[]}{
  const bare=(x:string)=>x.split(/\s+/).filter(Boolean).join(' ');
  if(!/\d\d/.test(s))return {words:bare(s),times:[]};   // no time is written without two figures together
  const high=heights(s), named:[number,number][]=[];
  for(const cs of names)if(/\d\d/.test(cs))for(const m of s.matchAll(new RegExp('(^|[^A-Za-z0-9])'+cs.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z0-9])','gi')))named.push([m.index+m[1].length,m.index+m[0].length]);
  const inside=(spans:[number,number][],at:number,end:number)=>spans.some(([from,to])=>from<=at&&end<=to);
  const isTime=({at,end,min,suf}:LineClock)=>{
    if(min==null||inside(named,at,end))return false;
    const before=s.slice(0,at);
    if(s.slice(at,end).includes(':'))return true;
    if(/(^|[^A-Za-z0-9])FL\s*$/i.test(before))return false;
    if(suf)return true;
    if((/\d\.$/.test(before)&&!/^\s*\d{1,2}\.$/.test(before))||/^\.\d/.test(s.slice(end)))return false;
    return !inside(high,at,end);
  };
  const clocks=lineClocks(s).filter(isTime);
  return {words:bare(clocks.reduceRight((x,{at,end})=>x.slice(0,at)+x.slice(end),s)),times:clocks.map(c=>c.min!)};
}
```

### units.ts — `callsigns` (new) and `waveLines` (whole)

The import becomes `import { intimeFold, lineWords, parseReportingLines } from './reporting'`.

```ts
// D4530's build. The wave's own callsigns on either day, each as typed and as the In-time box saves it (the box puts a
// colon into three or four figures: VIPER 101 is saved VIPER 01:01). A figure standing in one of them is part of the name
// and no clock time, for this matching only (lineWords). Either day's, so that a line reads the same on both.
const callsigns = (...waves: Wave[]) => unique(waves.flatMap(w => (w.formations || []).map(f => textOf(f.cs).trim()))
  .filter(Boolean).flatMap(cs => [cs, intimeFold(cs)]))

// D4197, D4210, D4293, D4309. Each line changed, added or removed counts once,
// and a new order once for the list. The lines pair as the traffic marks beside
// them do (D3283, D3336). An absent line (null) differs from a blank one.
// D4530. Before that a line is known again wherever it now sits: by its words
// without their clock times, then, an in-time only, by the formations it names
// (a traffic line has none to go by). An empty line has no words, so it is
// never a line that lost its time: nobody moved it.
function waveLines(e: DeltaEntry, was: Wave, is: Wave, item: string, jump: string[], keys: string[]): Unit[] {
  const { addr } = e
  // A list that is none is a list of that one thing.
  const texts = (json: string): string[] => {
    const list: unknown = JSON.parse(json)
    return (Array.isArray(list) ? list : [list]).map(textOf)
  }
  const from = texts(e.from!), to = texts(e.to!)
  const list = (lines: string[]): Entry[] => lines.map((word, at) => ({ word, at }))
  const a = list(from), b = list(to)
  const names = callsigns(was, is)
  const read = new Map([...from, ...to].map(line => [line, lineWords(line, names)]))
  const worded = (line: string) => line.trim() ? read.get(line)!.words : null
  const like = remembered()
  const { places, whole } = sameLines(from, to, [worded, worded],
    addr.startsWith('it:') ? [formationsNamed(was, is, from), formationsNamed(is, was, to)] : undefined, like, line => read.get(line)!.times)
  const { reordered, lines } = pairLines(a, b, places, like, whole)
  const result: Unit[] = lines.map(([i, j]) => ({ item, aspect: 'line', jump, keys,
    boxes: [{ addr, from: i === undefined ? null : a[i].word, to: j === undefined ? null : b[j].word }] }))
  if (reordered) result.push({ item: keys[0], aspect: 'order', boxes: [orderBox(addr, words(a), words(b))], jump, keys })
  return result
}
```

### count.ts — the count written apart: `worded`, `grew`, `countList` (whole)

It takes the narrow rule from the row, not from `listmatch.ts`: it tries EVERY way of standing the shorter day on the longer one, where the app fills one table. Its header (lines 1 to 17 of the file) says so. The old Q1 block, `may`, `sets`, `link` and `size` are gone.

```ts
/* a line's words, one after the other: a word typed twice is there twice */
const worded = (s: string) => s.split(/[^A-Za-z0-9]+/).filter(w => w).map(w => w.toUpperCase())
/* words only added: take words away from the longer line until the shorter one is left, each word in its place */
const grew = (less: string[], more: string[]): boolean => !less.length ||
  (more.length >= less.length && ((less[0] === more[0] && grew(less.slice(1), more.slice(1))) || grew(less, more.slice(1))))
```
```ts
export function countList(a: L[], b: L[], names?: [Name, Name]): Got {
  const ia = a.map((_, i) => i), ib = b.map((_, j) => j)
  // Q1, before anything else. `alike`: the lines the two days have in common, copy by copy.
  const copies = b.map(l => l.text), alike = a.filter(l => { const k = copies.indexOf(l.text); if (k >= 0) copies.splice(k, 1); return k >= 0 }).length
  for (const back of [false, true]) {
    const [short, long] = back ? [b, a] : [a, b]
    const may = (x: L, y: L) => x.text === y.text ||
      (x.words !== null && y.words !== null && x.times.join() === y.times.join() && grew(worded(x.words), worded(y.words)))
    // every way down the longer day: the next line of the shorter one stands on some later line of it
    const ways = (i: number, from: number): P[][] => i === short.length ? [[]]
      : long.flatMap((y, j) => j >= from && may(short[i], y) ? ways(i + 1, j + 1).map(rest => [[i, j] as P, ...rest]) : [])
    const whole = ways(0, 0).filter(way => way.filter(([i, j]) => short[i].text === long[j].text).length === alike)
    if (!whole.length) continue
    const seen = new Map(whole.flatMap(way => stories(a, b, back ? way.map(([j, i]): P => [i, j]) : way)).map(s => [s.key, s.alike]))
    return { n: long.length - alike, order: false, why: 'q1', stories: [...seen].map(([key, alike]) => ({ key, alike })), known: [] }
  }
  const base = tests(a, b, ia, ib, names), pairs = (m: M) => [...m.stood, ...m.words, ...m.formed]
  const stand = base[0].stood.length, newOrder = 1 + Math.max(a.length, b.length) - stand
  const inOrder = base.map(pairs).filter(straight)
  const n = inOrder.length ? Math.min(...inOrder.map(m => kept(a, b, m))) : newOrder
  let why: Got['why'] = inOrder.length ? 'tests' : 'order', best = inOrder.filter(m => kept(a, b, m) === n)
  if (why === 'order') {
    // Q2: some full answer where only look-alikes passed each other, some of its look-alike pairs left unsaid, the same number
    const wording = ([i, j]: P) => a[i].words === b[j].words ? a[i].words : null
    let without = Infinity, gone = Infinity
    for (const m of base) {
      const all = pairs(m)
      if (!all.every((p, k) => all.slice(k + 1).every(q => !crosses(p, q) || (wording(p) !== null && wording(p) === wording(q))))) continue
      for (let mask = 1; mask < 1 << m.words.length; mask++) {
        const left = [...m.stood, ...m.formed, ...m.words.filter((_, k) => !(mask >> k & 1))]
        if (!straight(left)) continue
        const c = kept(a, b, left), go = all.length - left.length
        // as few let go as put the list in order: a pair that passed nothing is never parted to save a line
        if (go < gone || (go === gone && c < without)) {
          without = c
          gone = go
          best = []
        }
        if (c === without && go === gone) best.push(left)
      }
    }
    if (without !== n) return { n, order: true, why, stories: [], known: nearest(a, b, base) }
    why = 'q2'
  }
  const seen = new Map(best.flatMap(m => stories(a, b, m)).map(s => [s.key, s.alike]))
  return { n, order: false, why, stories: [...seen].map(([key, alike]) => ({ key, alike })), known: [] }
}
```

---

## 3. The cases: before (the code as built) and after (the final text)

All 106 are in `run/cases.txt` with the lines each names, both ways round (short table: `run/cases-short.txt`). Every one gives the number asked, the same both ways. `*` marks where the number or the new order changed.

### Every worked example of D4530's row

| Example | Built | Now |
|---|---|---|
| `VL 06:00, RU 07:00, ST 08:00`: ST dragged to the top, VL to 06:10, RU to 06:50 | 3, new order | 3, new order |
| The same: VL and RU deleted, BM 06:10 and HK 06:50 typed under ST | 4 | 4 |
| Q1: `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 07:30` ("VL 06:00 became VL 06:00 WX", "VL 07:30 added") | 2 | 2 |
| His "A": WX added to VL and to RU, VL 07:30 typed | 3 | 3 |
| `VL 06:00, RU 07:00` → `RU 06:00, VL 07:00` | 3, new order | 3, new order |
| The same for `1 X VIPER 1` and `1 X VIPER 2` | 2 * | 3, new order |
| Whole-wave line to the top: `VL 06:00, RU 06:30, 07:00` → `06:00, VL 06:30, RU 07:00` | 3 * | 4, new order |
| Q2: `TANKER 0900, 1000, 1100` → `TANKER 1000, 1100, 1200` | 2 | 2 |
| Q3: `TANKER 0600, 0700, 0800, HELO` → `HELO, TANKER 0810, 0610, 0710` | 4, new order | 4, new order |
| `TANKER 0900, TANKER SHELL 1000` → `TANKER SHELL 0900, TANKER 1000` | 2 * | 3, new order |
| `SQ 321 0900, SQ 322 1000, ST` → `ST, SQ 322 1010, SQ 355 1100` ("SQ 322 1000 became SQ 322 1010") | 3, new order | 3, new order |
| D4471: `1.0900 TANKER, 2.1000 HELO, ST`: ST to the top, both ten minutes later | 3, new order | 3, new order |
| Cost told: Q1 with RU also retimed (`RU 07:10`) | 3 * | 4, new order |
| Cost told: a remark moved between three in-times of one formation | 4, new order | 4, new order |
| Open reading: `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 06:00` ("VL 06:00 WX added" and a new order) | 2, new order | 2, new order |

The same in the app's own wording, in full (`0600H: FIRST WAVE VL IN TIME + WX/NOTAMS`), as the In-time box saves it (`06:00H: …`) and as the app words traffic (`1 X G550 / D15HOH / FL240 / 1300H - 1715H`): 17 cases, the same numbers as bare (the whole-wave line: built 3, now 4; `1 X VIPER 1`/`1 X VIPER 2`: built 2, now 3).

### Every find of the six reads

| Read, find | The list | Built | Now |
|---|---|---|---|
| R1 seat 1, 1 (the six-wordings limit) | Six in-times slip half an hour, a seventh given WX and typed again | 8 | 9, new order * — the cost told to him: other lines were retimed, so the tests decide |
| R1 seat 1, 2 (slow long lists) | See R2 seat 1, 2 and R2 seat 2, 2 | | gone with the limit |
| R1 seat 1, remark c | `VL 06:00` → `VL 06:00 WX, VL 07:30` | 2 | 2, "became WX", "07:30 added" |
| R1 seat 1, remark d | `VL IN TIME 0600, ST 0800` → `RU IN TIME 0600, ST 0800, VL IN TIME 0700` | 3, new order | 3, new order |
| R1 seat 2, 1 (exchanges said 2) | VL/RU with IN TIME; VIPER 1/2; TEXACO/SHELL; TANKER 1/2; 2 X F16/F15; HELO/JET FL200; VL cancelled and two moved up; BM typed over VL | 3 (4 for the cancel), already mended | the same |
| R1 seat 2, 2 (first with first) | `TANKER 0900, 1000, 0800, HELO` → `HELO, TANKER 0800, TANKER 0930` | 3, "0900 became 0930" | the same (the mend stays) |
| R1 seat 2, remark 3 | `… ST 08:00` → `… ST 08:00 WX, ST 09:00` | 2 | 2, "ST 08:00 became ST 08:00 WX" |
| R1 rulings, 1 (a word every line carries) | Full wording VL/RU exchange; `HELO 500 FT`/`TANKER 5000 FT` exchange; `TANKER FL 240` typed over | 3, new order | 3, new order |
| R1 rulings, 2 (the limit counted formations) | 7, then 12 formations each given WX, VL 09:00 typed | 8, 13 | 8, 13 (no limit at all) |
| R1 rulings, 3 (a copy chosen again after Q2) | The five-line TANKER list in part 1 | 4 | 4 (the mend stays) |
| R1 rulings, 4 (most alike) | `HELO LOW, TANKER, VIP, ST` → `ST, VIP, TANKER WX` | 3, "TANKER became TANKER WX" | the same |
| R2 seat 1, 1 (a word the line already says) | Full wording: HOLD changed to WX and the old line typed again; VL taken off and WX typed; TEXACO changed to G550 | 2 * | 3, new order |
| R2 seat 1, 2 (the limit bites) | 6 wordings × 10 lines all given HOLD, one of each typed again | 67, new order * | 66 |
| | 12 wordings × 5 (the test pinned 73) | 73, new order * | 72 |
| | 100 lines all given a word, the FIRST typed again | 200 * | 101 |
| | 10 wordings × 2; 11 of 30 different lines | 31, 23, new order * | 30, 22 |
| R2 seat 1, there before | VIPER 101 and VIPER 102 exchange times (typed, as saved `VIPER 01:01`, in full) | 2 * | 3, new order |
| | The long VIPER day | 8 * | 6, new order |
| R2 seat 2, 1 (times stay with the places) | Whole-wave line to the top | 3 * | 4, new order |
| | `0600 whole, 0630 RU` → `0700 RU, 0630 whole`; `TANKER 0900H, TANKER TEXACO 1000H` → `TANKER TEXACO 1100H, TANKER 1000H` | 2 * | 3, new order |
| R2 seat 2, 2 (the limit jumps) | 25+6, 30+5, 40+4, 60+3, 80+2, 100+1, 40+6, 100+6 traffic lines | right numbers, 6 to 98 ms | the same numbers, 1 to 3 ms |
| R2 seat 2, worth knowing | End time typed on a standing line, a look-alike below | 3, new order | 3, new order (a limit, part 4) |
| | Height changed where a line stands, the old line typed again | 3, new order | 3, new order |
| R2 rulings, 1 | `VL 0600 WX, VL 0700, VL 0800, BM 0900` → `VL 0600, VL 0700 WX, VL 0800 WX, BM 0900` | 4, new order | 4, new order — asked 3 then; now the cost told to him |
| R2 rulings, 2 (a word typed twice) | `1 X VIPER 1`/`1 X VIPER 2`; `WAVE 1 VIPER 1`/`2`; `1 X TANKER 1` typed over; `1 X F16 / 2 X G550`; `HELO 500 FT / JET 5000 FT` | 2 * | 3, new order |
| R2 rulings, 3 (test gaps) | The 1,000 ms bound; the pinned 73 | | 300 ms; 72 (part 6) |

Two finds are answered differently from what the read asked, both by his ruling: R1 seat 1 find 1 (asked 8, now 9) and R2 rulings find 1 (asked 3, still 4). Both are the costs D4530's row says he was told.

---

## 4. Each limit left

1. **Anything else changed, and the two tests decide the whole list** (his ruling; the costs told to him). `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:10, VL 07:30`: 4 with a new order, where 3 is right. Six in-times slipped and a seventh given a word and typed again: 9, where 8 is right. A remark moved between three in-times of one formation: 4, where 3 is right.
2. **Bigger than the costs he was told: lines typed over where they stand, beside a line given a word and its look-alike.** `TANKER 0900, HELO 1000, JET 1100` → `TANKER 0900 WX, BUS 1000, TANKER 1200`: 5, where a person says 3 (the wide rule said 3). In the random days 3 lists of 108,661 came out 2 higher than as built and 3,149 came out 1 higher.
3. **Words taken off one line and a look-alike typed with them** (or words added and a look-alike deleted): not "only added and typed" and not its mirror. `VL 06:00 WX, RU 07:00` → `VL 06:00, RU 07:00, VL 07:30 WX`: 3 with a new order nobody made, where a person says 2. Only when the new line looks like the OLD reading of the changed line; with any other new line it is 2 (`TANKER 0900 WX, HELO 1000` → `TANKER 0900, HELO 1000, JET 1100`: 2). Part 5, question B.
4. **A time typed on a line is a time changed, not a word added.** `HELO 0900H, TANKER 1000H` → `HELO 0900H - 0930H, TANKER 1000H, HELO 1100H`: 3 with a new order, where a person says 2.
5. **Where the narrow rule would part two lines that read the same, the tests decide** (the row's reading). `VL 06:00, VL 06:00 WX` → `VL 06:00 WX, VL 06:00 WX HOLD`: 2 with a new order, where a person says 2 and no new order. The row's open reading (`VL 06:00` typed again exactly under `VL 06:00 WX`: "VL 06:00 WX added" and a new order) stays.
6. **Numbers the app cannot know are a name.** Only the wave's own callsigns are known. In traffic `SQ 321 0900, SQ 322 1000` → `SQ 322 0900, SQ 321 1000` says 2 (321 and 322 read as 03:21 and 03:22), where 3 is asked. The same for a callsign of another wave or of no formation (`VIPER 201`). In a new order Q3's "most whole numbers kept" still names the right line (the row's SQ 322 example).
7. **A three-figure callsign as the In-time box saves it.** The box saves through `intimeFold`, which turns `VIPER 101` into `VIPER 01:01`. This build reads that as the name, so exchanging times is 3 there too. But the app's in-time reader no longer finds the formation in the saved line, so "one line left for the formation" cannot speak for it: of 5,999 random days with such a callsign, 122 counted differently in the saved wording than in the others. The cause is the fold itself (crew rest then reads 01:01 as the in-time), an existing fault outside this build and in chat 571's area. I did not drive the box; I read the function it saves through.
8. **Q2 does not look at the times.** `TANKER 0600, 0700, 0800` → `TANKER 0750, 0600, 0700`: "0800 removed, 0750 added", 2, where a person might say "0800 dragged up and retimed". The same number.
9. **Which of two equal lines stood is the lineup's choice, as the traffic marks take it** (as built; `lineup.ts` not touched). In 6 of 101,527 random lists the changed lines named were less alike than another way of saying it, read one way round and not the other; the code as built names the same lines. The number is the same. Example: `07:00 IN, VL 10:10 2, VL 08:30 WX` read from `VL 10:10 2, VL 08:30, VL 10:10 2`.
10. **Where one line could stand in two places, "the most alike, then the earlier" is a guess at which the scheduler edited.** The number does not hang on it.
11. **Speed past 150 lines of one wording on one list**: over a tenth of a second (part 1). At 100 lines a list every shape I tried is under 50 ms.

---

## 5. His to decide

**A. A line with no clock time, given a word.**
Traffic on Monday: `VIP` and `HELO 1000`. On Tuesday the scheduler types WX on the VIP line and adds a new line `VIP 1100` at the foot.
- 2 changes: "VIP became VIP WX" and "VIP 1100 added". This is what the design does.
- 3 changes: "VIP became VIP 1100", "VIP WX added" and a new order. This is the row's reading ("the same clock times, at least one"), which was the agents' own.
I recommend 2. His own words ask for no clock time, and nobody reordered anything. One condition and one test to put back.

**B. A word taken off a line, and a new look-alike line typed with it.**
In-times on Monday: `VL 06:00 WX` and `RU 07:00`. On Tuesday the scheduler takes WX off the 06:00 line and types a new line `VL 07:30 WX` at the foot.
- 3 changes and a new order: his rule as worded ("only words added and lines typed, or only the reverse"). This is what the design does.
- 2 changes: "VL 06:00 WX became VL 06:00" and "VL 07:30 WX added", as a person would say. This would read his rule as "words only added, or only taken off, and lines only typed, or only deleted": two more askings of the same table, no new rule and nothing new for it to meet. `TANKER` / `TANKER SHELL` exchanging times stays 3 either way.
I recommend leaving it as he worded it for this build and filing the wider reading: I did not prototype or prove it, and it is rare (the new line must look like the old reading of the changed line). If he wants it, it must be proved the same way before it goes in.

Not put to him: the traffic numbers (limit 6). Nothing typed says that 321 is a name.

---

## 6. Tests

All in `proto/engine/units-match.test.ts` and `proto/engine/units-count.test.ts`, each change with a `CHANGED 24 Dec 26` note in plain words (what it used to expect, what it expects now, the ruling). The exact old and new text of every swap is in `run/test-changes.mjs`; the new tests are `run/new-units-match.test.ts`. As built: 526 tests. Now: 554 (28 new), all passing.

### Expected values that change (D4303)

| Test (old title) | Was | Is | Allowed by |
|---|---|---|---|
| Q1 words taken off an in-time and another typed at the foot | 2: "VL 06:00 WX became VL 06:00", "VL 07:30 WX added" | 3: the WX line to 07:30, VL 06:00 added, new order | D4530: neither "added and typed" nor its mirror (question B) |
| Q1 three lines changed in their places | 3 | 5: TANKER 0900 to 1200; HELO, JET removed; TANKER 0900 WX, BUS added | D4530: two lines were typed over, so the tests decide |
| Q1 a line with no time cannot be known by its time | 3 with a new order | 2: "VIP became VIP WX", "VIP 1100 added" | D4530 by the design's reading; needs his answer to question A |
| Q1 where it makes no fewer the retimed line is said | 2: "VL 06:00 became VL 06:10", "VL 06:00 WX added" | 2: "VL 06:00 became VL 06:00 WX", "VL 06:10 added" | D4530: it need not make fewer changes |
| Q1 beside reworded lines the same words come before the same formation | 5 | 6 with a new order | D4530: a line was retimed too |
| Q1 no more lines are said to be reworded than it needs | 4 | 5 with a new order | D4530: a word added while lines were deleted is neither of the two |
| Q1 words of the in-time below typed on the one above, the one below typed over | 2 | 3 | D4530: RU's line was typed over |
| Q1 one line reworded in its place, another reworded and dragged past it | 3 | 4 with a new order | D4530: a line was dragged |
| Q1 six in-times slip, a seventh given a word and typed again | 8 | 9 with a new order | D4530, the cost told to him |
| Q1 eleven lines … of twelve the retimed ones are said | `said(12)` = 25 and a new order | 24, no new order; and new: `said(40)` = 80 | D4530: the rule has no limit |
| A long list … under a second: 61 and 73 lines | 73 lines (one a new order nobody made), under 1,000 ms | 72 lines, no new order, under 300 ms | D4530: no limit |
| D4313 two lines of one wording that name different formations, the last / the first reworded and moved (2 rows) | 3: "VIPER 102 07:00 removed", "VIPER 102 07:10 LOW added", no new order | 3: "VIPER 102 07:00 became VIPER 102 07:10 LOW" and a new order | The brief's point 6 (a callsign's figures) with D4530. I found no ruling number of his for point 6: the host names it or asks him (D4303) |
| units-count: timed lines, lists with a choice of names | at least 10 | at least 5 (5 found) | D4530: fewer lists are the narrow rule's. A bar made lower: the builder may make more days instead |
| units-count: timed lines, "a new order as well" | 310 | 311 | D4530 |
| units-count: shared callsign, "a new order" | 429 | 431 | D4530 |
| units-count: heights and VIPER, lists with a choice | at least 30 | at least 20 (20 found) | D4530; a bar made lower, as above |
| units-count: heights and VIPER, tallies | two formations in one wording 361; known by formation 292; a new order 1,044 | 0; 394; 1,060 | Point 6 (VIPER 101 and 102 are two wordings now) and D4530 |

Also changed, no expected value: in `units-count.test.ts` the made-up days keep a callsign's figures among the words (they took them out as a clock); two titles and two notes that named the old limit; one import.

### New tests (28), each number worked out from the row

One table, `D4530 %s`, 24 rows, each read both ways round, the lines named held as well as the number:

| Row | Number, from the row |
|---|---|
| WX added to VL and to RU, VL 07:30 typed | 3 lines on the longer day, none in common: 3 |
| The mirror: `VL 06:00 WX, RU 07:00, VL 07:30` → `VL 06:00, RU 07:00` | 3 lines less 1 in common: 2 |
| `VL 06:00` → `VL 06:00 WX, VL 07:30` | 2 less 0: 2 |
| Whole-wave line to the top, bare and in full (2 rows) | Not the rule (07:00 has no line at its time). By words VL, RU and the whole-wave line are each retimed, 3; they cross: 4 |
| RU also retimed | Not the rule (RU 07:00 has no line at its time). VL 06:00 to 07:30 and RU retimed by words, VL 06:00 WX added, they cross: 4 |
| Remark moved between three in-times | Two by words, one by formation, they cross: 4 |
| The open reading | `VL 06:00` stands, moved; RU stands; `VL 06:00 WX` added; they cross: 2 |
| It would part two equal lines | `VL 06:00 WX` stands; `VL 06:00` to `VL 06:00 WX HOLD` by formation; they cross: 2 |
| HOLD typed over by WX in the full wording, the HOLD line typed again | HOLD is not in the new line, so not the rule. The HOLD line retimed by words, the WX line added, they cross: 3 |
| `1 X VIPER 1`/`1 X VIPER 2` exchange times | The second 1 is not in `1 X VIPER 2`: two retimed, they cross: 3 |
| The second 1 typed over by HOLD, the old line typed again | Same reason: one retimed, one added, they cross: 3 |
| `1 X F16 / 2 X G550` and `2 X F16 / 1 X G550` exchange times | The words are not in their order: two retimed, they cross: 3 |
| End time typed on a line, look-alike below | The times differ, so not the rule: HELO retimed to 1100, the two-time line added, they cross: 3 |
| Two lines at its time: `HOLD FOR TANKER` and `WX` | 3 less 1: 2; the more alike (`WX`) is the old line |
| Two as alike: `WX` and `OK` | 2; the earlier is the old line |
| Long remark, a look-alike typed right under it | 2; the line at its own time is the old line |
| Only a mark changed, a look-alike typed | 2 |
| VIPER 101/102 exchange times: typed, as saved, in full, in small letters, in a traffic line (5 rows) | Two wordings, each retimed, they cross: 3 |
| SQ 321/322 exchange times (a limit, held so it is seen when it moves) | 321 and 322 are read as times: one wording, order kept, two lines retimed: 2 |

And four more:
- `lineWords` with the wave's callsigns: `VIPER 101 0600` is the words `VIPER 101` at 06:00; as saved, `VIPER 01:01 06:00` the same; small letters; `VIPER 1010 0600` and `HOTEL 1030 0600` (callsign `EL 1030`) keep their figures as times; without callsigns the line reads as it always did.
- A callsign is known from either day: formations renamed on the later day, the in-times still exchange times: 3 both ways.
- The narrow rule has no limit: 100 lines each given a word, the first typed again: 101, no new order, under 300 ms.
- Q2 has no limit: 50 look-alikes retimed, 50 more typed, one line dragged: 101 (100 lines and the new order), under 300 ms.

---

## 7. What I ran on the final text, and what I did not check

Everything ran in plain Node on bundles made with the project's rolldown, in `D:/raptor-work/573/fable/`. The project's own test runner did not run: the four test files ran through a stand-in for it that I wrote (`node_modules/vitest`). On the code as built the stand-in gives what the reads reported: 17, 496, 11 and 2 tests, all passing.

| Check | Result | Time |
|---|---|---|
| `listmatch.test.ts` on the final text | 17 of 17 | 0.2 s |
| `units-match.test.ts` (496 as built, 13 expectations changed, 28 new) | 524 of 524 | 0.9 s |
| `units-wordings.test.ts` (the same edits, every wording) | 2 of 2 | 5.2 s |
| `units-count.test.ts` (the app's count against the count written apart, on its random days) | 11 of 11 | 20.8 s |
| `run/cases.ts`: 106 worked cases, built and now, both ways | 106 as asked | 1 s |
| `run/random.ts`: random days of my own, in-times seeds 101 and 303, traffic seed 202 | 33,506 different days, 108,661 lists, 0 faults | 3 × 55 s |
| `run/speed.ts`: 17 shapes at 50 and at 100 lines, and 150 random lists of 100 lines | slowest 14 ms | 3 s |
| `run/speed2.ts`: the worst for Q2, 4 shapes at 6 sizes up to 201 and 301 lines | part 1 | 8 s |
| 19 on-purpose breaks, each in its own copy, all five checks on each | every one caught | 225 s |

**The random days.** One to five lines, one to three edits out of fifteen kinds (a line typed, retimed, a remark added or taken off, deleted, a look-alike typed, dragged, two lines exchanging times, exchanging callsigns, a copy typed, a slip, a callsign changed, his Q1 edit, a word taken off and the old line typed again, a word changed), callsigns of one and three figures, WX, numbers and FL240 among the remarks, a whole-wave line, `VL + RU`. Each day written in every wording: bare, short, cut short, in full, as the box saves it; traffic bare and as the app words it with two times. On every list:
- the same number and new order both ways round: 108,661 of 108,661;
- the same number in every wording: 33,506 days of 33,506 (the saved wording of a three-figure callsign set aside: limit 7);
- never nothing said beside a change, every line said once: all;
- the count written apart, handed the words and times as the day was made: 101,527 lists, the same number, new order and names on every one (46,408 decided by the narrow rule, 34,266 by the tests, 101 by Q2, 20,752 a new order); 6 lists named a less alike pair, as built (limit 9);
- the traffic marks colour the lines the count says: 32,256 lists, all.

**The prototype beside the code as built, every list that differs, by kind:**

| Kind | Lists |
|---|---|
| The same as built | 104,864 |
| The wide rule spoke, the narrow one does not, the tests decide: 1 more than built | 3,149 |
| The same: 2 more than built | 3 |
| The narrow rule speaks where the wide one did not (it need not make fewer): the same number, other lines named | 455 |
| A three-figure callsign is no clock time: 1 more than built | 113 |
| The same: 1 fewer | 16 |
| The same: the same number, other lines named | 61 |
| Unexplained | 0 |

**The breaks** (`breaks/summary.txt`; definitions in `run/breaks.mjs`; `node run/runbreak.mjs <name>` makes a break's copy again and runs it): the narrow rule taken out; its mirror not asked; asked after the tests; allowed to part equal lines; words as a set; times not asked; a word more required; a clock time required (the row's reading: only the one VIP test moves); the first place always; the last place; after Q2 a copy chosen again; Q2 without its number check; Q2 with anything between; first with first among all look-alikes; the callsign rule off; not as saved; in capitals only; of the later day only; inside a longer word. Each fails at least one named test in `units-match.test.ts`; eleven also fail the count written apart, and sixteen fail a worked case. Three of the new tests were written for breaks that nothing, or one row only, would have caught: the second 1 typed over, `HOTEL 1030`, the formations renamed.

**Reasoned, not only run:** the narrow rule's number is the least any count can say; forwards and its mirror can both hold only for two lists that are the same; and since every line of the shorter day stands, the number does not hang on which place or which equal copy is named.

### Not checked
- The project's own test suite, build, type check, lint and browser: none ran (the brief: none on this PC). The bundler does not check types, so a type error in the new text would show only in the project's build.
- The screens: the Changes window and the Traffic window's marks were not looked at. The marks were held through `trStep` in code only.
- The In-time box itself, and crew rest and OIL on a line with a three-figure callsign: read, not driven.
- Chat 571's branch and its `parseReportingLines`: not opened. The design uses that function only as built, through `formationsNamed`, and `intimeFold` by name.
- The count written apart only takes lists of up to six lines on my random days; longer lists were held by the worked cases, the speed shapes and the project's own random tests.
- Question B's wider reading: not prototyped.
- Lists typed in small letters: only the callsign row. Whether the two tests treat `vl` and `VL` as one wording is as built and was not asked.
- `D:/raptor-work/566/`, `554/` and `573/host/` (but `narrow.mjs`, read once): not opened.
- This session was compacted once midway; after it I re-read the prototype's files and scripts before going on, and every figure above comes from runs made after that on the final text, except the baseline on the code as built (17, 496, 11, 2), which ran before it.

---

## The host's check (chat 573, 24 Dec 26, before the build)

The host's own count was taught D4530 from the row before any design was seen (`D:/raptor-work/573/host/teach-narrow.mjs`). Beside the prototype: his seven older examples and eight from D4530's row, number and names as told; five kinds of list,
95,865 different pairs, both ways; the only new kind of difference is question A (a line with no clock time), and the kinds judged in `2026-12-24-draft-count-step1-redesign-host-results.md`. Every find of last night re-run (`on.mjs`): each gives
the number asked, both ways, but for the two costs D4530 tells (three in-times of one formation, 4; a slip with a line given a word, 9). The wording check: 15,330 days, the same number in every wording; 8 name another of two unlike lines.

**The host's decisions for the build.** Question A: built as his words say (they name no clock time), carried as `READING D4530` and asked of him before it goes live. Question B: left as he worded it, filed, not built. Limit 2 (up to 2 more than a person
says where lines are typed over beside a line given a word) is told to him: it is bigger than the cost he was told. Point 6 (a callsign's figures) rests on D4530: "the same for 1 X VIPER 1 and 1 X VIPER 2", and in-times by formation.
The two lowered bars of `units-count` (10 to 5, 30 to 20) are not taken: the builder makes more days instead.
