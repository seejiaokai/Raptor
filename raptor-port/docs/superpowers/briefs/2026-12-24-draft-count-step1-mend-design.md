<!-- The mended design, a fresh Fable (high), for chat 566, 24 Dec 26, word for word. -->

# [DRAFT-COUNT-HANDOVER] step 1: the cause and the mend (fresh Fable, 24 Dec 26, finished 04:02)

Nothing in the project was changed, nothing committed. Everything is in `D:/raptor-work/566/fable/`.
- The same text as this message, with every changed line at its foot: `D:/raptor-work/566/fable/design.md`.
- The mended files, with the project's own import paths, ready to copy: `D:/raptor-work/566/fable/final/listmatch.ts`, `final/units.ts`, `final/count.ts`, each beside its `.diff` from the project's file (104, 4 and 37 changed lines).
- sha1: listmatch `635dd42e42940d8504fe9acf410979f3a982894e`, units `bfaafeb5f3f04ab0769285590686c9f35cccb4f1`, count `1b5d5e397a2e399dbad31a7b6f7a80f4f02720ff`.
- "Ran" below means run by me on exactly these texts, unless it says "earlier text".

## 1. The causes

| Find | Cause | Shares it with |
|---|---|---|
| 1. "a word kept" | Q1 asked a weaker question than he was asked. He was asked about "words ADDED to an in-time". The reading built was "same time and any one word in common". So words every line carries (IN TIME, X, FT, TANKER) made any two lines at one time "the same line reworded". | seat 1's find 1 |
| 2. the limit bites early; seat 1: used up by lines nobody reworded; seat 1: the slow shape | The limit measured the wrong thing: wordings, not work. (a) Wordings the tests already join by formation were counted, though Q1 has nothing to remember of them. (b) With find 1's loose word test, neighbours that slipped onto each other's old time were counted. (c) It did not bound the work: six wordings of many lines were slow, and Q2 had no limit at all. | (b) is find 1 again |
| 3. twins chosen twice after Q2 | Which equal copies stood was settled in two places. Q2 decides by what stands between two lines; then the lineup in `pairLines` chose the copies again and found a shorter story the rules do not allow. | find 4 |
| 4. first with first among all look-alikes | The same: in a new order, "which copy stood" and "which look-alike became which" were weighed in one sum, with places counted among all look-alikes, those that stood too. | find 3 |
| 5. test gaps | `count.ts` took the page's reading of Q1, and no test day was written in the app's own wording. | - |

Two causes, not one: Q1's question was too wide (1, 2b, seat 1's 1), and equal copies were settled twice (3, 4). The limit (2a, 2c, seat 1's 2) is a third, smaller one.

**Seat 1's question, answered.** The change to "a word kept" cures its find 1 by itself, for in-times and for traffic lines that share TANKER. Ran: 6 and 7 slipped in-times in the app's words give 8 and 9, seven slipped `SQx TANKER` lines give 9, none with a new order. The limit had to change too, but for its other two faults (2a and the speed).

## 2. The rule as it now stands, to count by hand

One wave, one list (in-times, or traffic). Words = the line without its clock times. Look-alikes = lines with the same words.

1. **Reads the same.** Lines that read exactly the same stood, of each reading as many as the day with fewer has. Nothing parts them.
2. **Look-alikes.** Of the lines left, look-alikes are the same line, retimed, as many as the day with fewer has.
3. **One formation (in-times only).** Of the lines still left, two naming the same formations are the same line, if each day has exactly one such line left. Unchanged, with its reading "asked once, before rule 4".
4. **Words added or taken off in place (Q1). CHANGED.** A line at its old place, with the same clock times (at least one), whose words were only added to or only taken off, is that line, **if that makes fewer changes than rules 1 to 3 do** and the list keeps its order. "Only added or taken off" means every word of the one line is in the other. A word is any run of letters and figures, so a height and a callsign's number count. Only as many lines as it needs.
5. **Slipped by the gap (Q2).** The tests' lines passed each other, and only look-alikes did: let go as few look-alike pairs as put the list in order. If the number is then the same as with a new order, there is no new order. **CHANGED: the lines Q2 keeps are the lines that stood; no equal copy is chosen again afterwards.**
6. **New order (Q3). CHANGED, into two steps.** First which copies stood: of each reading as many as both days hold, the ones nearest their place among the look-alikes. Then which of the others became which: the most times kept, then the fewest minutes moved (the short way round midnight; a time only one line has counts 12 hours), then first with first **among the lines that did not stand**.
7. **What is left** between the same two known lines pairs one for one, in order, the most alike where one day has more. Unchanged.

**The number** = lines changed + added + removed + 1 for a new order. Unchanged.

**The one limit. CHANGED.** Q1 and Q2 are tried only while they need, between them, no more than 20,000 "places" (steps of the walk down the two lists). Above that the tests decide (Q1) or the new order is said (Q2), which is what was said before Q1 and Q2 existed. Measured:
- a hundred lines of which three were given a word and typed again: 700 places;
- a hundred lines ALL given a word, one typed again: 19,800 (still asked);
- eleven different lines each given a word and each typed again: about 16,000 (asked); twelve: about 33,000 (not asked).

**Out:** "a word kept"; "words changed" as a rewording; the limit of six wordings; Q3's one sum of places. **In:** nothing new to count by. In the code: one switch (`whole`: after Q2 the lineup keeps Q2's copies) and the room of places.

**Readings of the agent's that I improved, as the brief allows.** D4470's "words taken off or changed as well as added" and "keep at least one word" become "words only added or only taken off". "Then first with first" becomes "first with first among the lines that did not stand". The rule lines themselves are Opus's to write and a fresh Opus's to check (D4349).

### Every pair of rules a change touches (each ran, both ways)

| Change | Meets | Example, earlier → later | Said |
|---|---|---|---|
| 4 (words) | 2 | `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 07:30` | 2, his Q1, as before |
| 4 | 2 | `VL IN TIME 06:00, RU IN TIME 07:00` → `RU IN TIME 06:00, VL IN TIME 07:00` | 3: both retimed, new order (built: 2). Rule 2 decides; 4 is not asked |
| 4 | 2, 7 | `VL IN TIME 06:00, RU.. 07:00, ST.. 08:00` → `RU.. 06:00, ST.. 07:00, BM.. 08:00` | 4: VL removed, two retimed, BM added (built: 3) |
| 4 | 2, 6 | `VL IN TIME 06:00, RU.. 07:00` → `BM.. 06:00, RU.. 07:00, VL.. 08:00` | 3: VL became 08:00, BM added, new order (built: 2) |
| 4 | 3, 7 | `VL 07:00, RU 07:00 HOLD` → `VL 07:00 HOLD, VL 08:30` | 2: VL 07:00 became VL 07:00 HOLD; the other pair by rule 7 (the reader's case, kept) |
| 4 | 7 | `06:00, RU 07:00` → `06:00 WX, RU 07:00, 07:30` | 2 (built: 3 with a new order): a line that is only a time may be given words |
| 4 | 5 | how they meet is untouched: Q1 first where it makes fewer | the earlier design's row stands |
| limit | 4, 3 | twelve in-times each given a word, one typed again | 13 (built: 14 with a new order) |
| limit | 4 | eleven lines each given a word, each typed again below a line that stood | 22; twelve: 25 with a new order |
| 5 (copies) | 1, 7 | `TANKER 0900, HELO 1000, TANKER 0900, TANKER 1100, BUS 1200` → `JET 0900, HELO 1000, TANKER 0900, HELO 1000, TANKER 1100, TANKER 1000` | 4: TANKER 0900 removed, BUS became TANKER 1000, JET and HELO added (built: 3) |
| 6 (two steps) | 1 | `TANKER 0900, 1000, 0800, HELO` → `HELO, TANKER 0800, 0930` | 3: 0900 became 0930 (built: 1000 became 0930) |

Rules 1 to 3 and 7, the reading of a line (`lineWords`), and the order in which 4, 5 and 6 are tried are untouched. `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines`, `heights`, `lineup.ts`, `trafficmarks.ts`, `canonical.ts`, `reporting.ts`: not touched at all.

Rule 4 does not ask the formations. An in-time's callsign is one of its words, so a VL line never "becomes" an RU line. One rule serves in-times and traffic, which is why none was added. What that leaves is in part 5.

## 3. The changed code

Every changed line is in `final/*.diff` and at the foot of `design.md`. The whole functions are in `final/listmatch.ts` (`sameLines`, `pairLines`), `final/units.ts` (`waveLines`) and `final/count.ts` (`nearest`). `sameLines` is some 200 lines, of which these blocks are all that changed; every other line is as built.

**`listmatch.ts`: `MOST` goes, in its place**
```ts
/* Q1 and Q2 are asked only while they have, between them, no more places to remember than this. Above it the tests decide
   (Q1) or the new order is said (Q2), which is what was said before the two were asked at all: for Q1 more lines and
   perhaps a new order nobody made, for Q2 the same number. It is what keeps a list of a hundred lines quick. A wave's own
   lists stay far below it: a hundred lines of which three were given a word and typed again need 700 places, and a hundred
   lines that were ALL given a word, one of them typed again, 19,800. The tests' own walk has one place for each pair of
   lines and is never stopped. */
const PLACES = 20000
```

**`spoken`, and the new `within`**
```ts
/* Q1's words: every run of letters and figures, in either letter case. A height, a number of aircraft and a callsign's
   number are words; a mark is none. */
const spoken = (words: string | null) => new Set((words ?? '').toUpperCase().match(/[\p{L}\d]+/gu))
/* Words were only added, or only taken off: every word of the one line is in the other. Never "a word kept": the words
   every line has (IN TIME, X, FT) would then make any two lines at one time the same line. */
const within = (x: Set<string>, y: Set<string>) => {
  const [few, many] = x.size <= y.size ? [x, y] : [y, x]
  return [...few].every(word => many.has(word))
}
```

**`sameLines`: its head, and the head of `walk`**
```ts
export function sameLines(a: string[], b: string[], worded: [Naming, Naming], formed?: [Naming, Naming],
  like: Like = () => 0, clocks: (line: string) => number[] = () => []): { places: Place[], whole: boolean } {
  ...
  let room = PLACES
  const walk = ({ leave, known, reworded, whole = () => true }: Ask, first = '', wanted = (_lines: number) => true,
    limited = false): { lines: number, places: Place[] } | null => {
    ...
      if (!states.has(state)) { layers[i + j].push(here); if (limited) room-- }
    ...
    for (const layer of layers) for (const { i, j, state, steps } of layer) {
      if (room < 0) return null
```

**Q1**
```ts
  const reworded = (i: number, j: number) => free[0][i] && free[1][j] && wordsA[i] !== wordsB[j] &&
    times[0][i] !== '' && times[0][i] === times[1][j] && within(said[0][i], said[1][j])
  const touched = new Set<string>()
  // Two lines the tests join by their formation are one kind: taking them leaves as many of it on each day as before, so
  // there is nothing to remember of it.
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (reworded(i, j)) {
    const [was, is] = [wordsA[i], wordsB[j]].map(kindOf)
    if (was !== is) for (const kind of [was, is]) if (kinds.every(day => day.includes(kind))) touched.add(kind)
  }
  ...
  const q1 = touched.size ? walk(inPlace, '.'.repeat(keys.length), lines => lines < (tests?.lines ?? newOrder), true) : null
```

**Q2's end**
```ts
  const kept = q1 ?? tests
  if (kept) return { places: kept.places, whole: false }
  const slipped = walk(slip, '', lines => lines === newOrder, true)
  if (slipped) return { places: slipped.places, whole: true }
```

**Q3, whole, from `const stood` to the end of the function**
```ts
  const stood: Place[] = [], retimed: Place[] = [], whereB = where(wordsB)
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
    stood.push(...here)
    const was = old.filter(i => !here.some(place => place[0] === i)), is = live.filter(j => !here.some(place => place[1] === j))
    if (!was.length || !is.length) continue
    const how = was.map(i => is.map(j => moved(clocks(a[i]), clocks(b[j])))), size = Math.max(was.length, is.length)
    const PLACE = size ** 3 + 1, FAR = PLACE * (1 + size * how.flat().reduce((most, x) => Math.max(most, x.far), 0))
    retimed.push(...paired(was, is, (p, q) => (p - q) ** 2 + how[p][q].far * PLACE - how[p][q].same * FAR, 0))
  }
  const down = (x: Place, y: Place) => x[0] - y[0], taken = [...stood.sort(down), ...retimed.sort(down)]
  // By formation there is one line each day and nothing to choose.
  const left = (list: string[], words: string, side: Side) =>
    list.findIndex((x, at) => x === words && !taken.some(place => place[side] === at))
  for (const [was, is] of linked) taken.push([left(wordsA, was, 0), left(wordsB, is, 1)])
  return { places: taken, whole: false }
}
```

**`pairLines`: its head; the rest as built**
```ts
export function pairLines(a: Entry[], b: Entry[], same: Place[] = [], like: Like = remembered(), whole = false) {
  const differs = ([i, j]: Place) => a[i].word !== b[j].word
  const changed = whole ? same : same.filter(differs)
  ...
  const lines: Pair<number>[] = changed.filter(differs)
```

**`units.ts`, `waveLines`**
```ts
  const { places, whole } = sameLines(from, to, [worded, worded],
    addr.startsWith('it:') ? [formationsNamed(was, is, from), formationsNamed(is, was, to)] : undefined, like, line => read.get(line)!.times)
  const { reordered, lines } = pairLines(a, b, places, like, whole)
```

**`count.ts`** (the check written apart): Q1's `may` asks `inside([...new Set(worded(x.words))], [...new Set(worded(y.words))])`, where `worded` splits on everything but letters and figures and keeps the figures, and `inside` is "every word of the shorter in the longer". `nearest` scores `[-same, far, stood]` (the copies that stood, by their place among the look-alikes), and for each choice of copies keeps the stories that go first with first among the lines that did not stand. Whole text: `final/count.ts`.

The comments above `sameLines`, Q1, Q3 and `pairLines` are reworded to match; they are in the diff.

## 4. The cases, before (built) and after

Ran: `out/cases-final.txt`, 53 cases, all as wanted, each the same number backwards.

| Case | Built | Mended |
|---|---|---|
| His seven examples (D4470 first and second, Q1, Q2, Q3, D4471, D4309) | 3, 4, 2, 2, 4, 3, 2 | the same numbers, the same lines |
| His Q1 in the app's words, short and full; in traffic; in traffic with X and FT | 2 | 2 |
| Find 1: VL and RU change times, app's words short / full / bare | 2 / 2 / 3 | 3 / 3 / 3 |
| Find 1: one cancelled, two moved up, one new, app's words / bare | 3 / 4 | 4 / 4 |
| Find 1: BM typed in VL's slot, VL typed below, short / full | 2 / 2 | 3 / 3 |
| Find 1: RU to 05:45, VL to 07:00, ST unmoved | 2 | 3 |
| Find 1: VIPER 1 and VIPER 2 change times | 2 | 3 |
| Find 1: ST dragged to the top, slots kept, app's words | 3 | 4 |
| Find 1: `TANKER TEXACO 0900, TANKER SHELL 1000` change times | 2 | 3 (his to confirm, part 5) |
| Find 1: `HELO 500 FT / TANKER 5000 FT` change times, with a space / glued | 2 / 3 | 3 / 3 |
| Find 1: `TANKER FL 240` typed over by `JET FL 300`, the old one typed below, spaced / glued | 2 / 3 | 3 / 3 |
| Find 1: two lines in the `1 X G550 / D15HOH / FL240 / 1300H - 1715H` style change times | 2 | 3 |
| Find 1: `2 X F16 / 2 X F15`, `TANKER 1 / TANKER 2` change times | 2 | 3 |
| Find 2: seven in-times each given WX, VL typed at the foot: bare / app's words / as traffic | 9 with a new order / 9 / 8 | 8 / 8 / 8 |
| Seat 1: six or seven in-times slip half an hour, one given WX and typed again | 9, 10, each with a new order | 8, 9 |
| Seat 1: seven `SQx TANKER` lines slip | 10 with a new order | 9 |
| Find 3: the twins after Q2 | 3 | 4 |
| Find 4: `TANKER 0900, 1000, 0800, HELO` → `HELO, TANKER 0800, 0930` | 1000 became 0930 | 0900 became 0930 |
| Find 5: `TANKER 0900, ST` → `ST, TANKER, TANKER 1200` | 0900 became 1200 | the same, now held by a case |
| Find 5: `HELO LOW, TANKER, VIP, ST` → `ST, VIP, TANKER WX` | TANKER became TANKER WX | the same, now held by a case |
| The reader's five cases of the build order (in `units-match`, such as `VL 07:00, RU 07:00 HOLD` → `VL 07:00 HOLD, VL 08:30`: 2) | pass | pass, unchanged |
| A word CHANGED in place, the old line typed again: `JET FL100-250: 0600` → `JET FL100-240: 0600 … JET FL100-250: 0800H` | 2 | 3 with a new order, as before the redesign |
| `TANKER 0900, TANKER SHELL 1000` → `TANKER SHELL 0900, TANKER 1000` | 2 | 2 (a limit, part 5) |

## 5. His to decide (three)

**1. Two tankers change times: 3 or 2?** This is the brief's question, and it settles what "reworded" means.
Traffic: `TANKER TEXACO 0900`, `TANKER SHELL 1000` becomes `TANKER SHELL 0900`, `TANKER TEXACO 1000`.
- A (built in this mend, recommended): 3. "TEXACO 0900 became 1000", "SHELL 1000 became 0900", new order. The same as VL and RU changing times, and as it counted before the redesign.
- B: 2. "TEXACO 0900 became SHELL 0900", "SHELL 1000 became TEXACO 1000".
- To tell him with it: with A his own Q1 example stays 2, in any wording. With A, a line whose word is CHANGED where it stands while the old line is typed again elsewhere (`JET FL100-250` made `FL100-240`, and `JET FL100-250` typed lower at another time) reads 3, the line moved and a new one added, not 2. B cannot be had for tankers alone: the app cannot tell TEXACO from IN TIME, so B brings find 1 back.
- Until he answers, the one changed test expectation that rests on it (part 6, first row) may not go live (D4303).

**2. A line given a word, and another typed straight under it: which is "the old line"?** Seat 2's remark 3 and seat 1's c.
`VL 06:00, RU 07:00, ST 08:00` becomes `VL 06:00, RU 07:00, ST 08:00 WX, ST 09:00`. 2 either way.
- A (as built, his own bold words "if that makes fewer changes"): "ST 08:00 became ST 09:00", "ST 08:00 WX added".
- B: "ST 08:00 became ST 08:00 WX", "ST 09:00 added", the way his Q1 example reads when RU stands between.
- Recommendation: B is the better reading for a scheduler, but not in this mend. It changes "fewer" to "no more", two tests, and how every tie in every list is named. I did not build or prove it. Leave A now; take B up as a step of its own if he wants it.

**3. A look-alike dragged up past its look-alikes and retimed.** Seat 1's a.
`TANKER 0600, 0700, 0800` becomes `TANKER 0750, 0600, 0700`. 2 either way.
- A (as built): "0800 removed", "0750 added", no new order. His Q2 words say "slip by exactly the gap"; the code asks only that look-alikes alone passed each other.
- B: "0800 became 0750", new order.
- Recommendation: leave A. B needs Q2 to read the times, one more place where rules meet, for a name only.

Not put again: the earlier design's own question A (a slip with a line added above it) and seat 1's b (rule 5 with rule 7). Both stand as that design left them; I changed neither.

**Limits left, said plainly.**
- (a) Two lines where one's words hold all of the other's change times (`TANKER 0900, TANKER SHELL 1000`; a whole-wave in-time and RU's in-time): 2, read as a word moved from one line to the other. The rulings leave this open and I did not choose silently: it follows from answer A to question 1, and it is the price of one rule for both lists.
- (b) Rule 3 is still asked once, before rule 4, as built. On 1 day of 14,000 in-time days (and on 1 of another 14,000 on an earlier text) this gave 3 where my own count, which asks it again as the row reads, gave 4 with a new order. Both days had a whole-wave in-time given a formation's name where it stood.
- (c) Above the limit the answer is the tests': six wordings over 100 lines, all given a word, six typed again, says 110 where Q1 would say 106. Hand-made only.

## 6. Tests

**Expected values that change (D4303).**

| File, test | Used to expect | Expects now | Allowed by |
|---|---|---|---|
| `units-match`, "Q1 another altitude typed on a line where it stood: 2" | `JET FL100-250: 0600 > JET FL100-240: 0600`, `∅ > JET FL100-250: 0800H` (2) | `JET FL100-250: 0600 > JET FL100-250: 0800H`, `∅ > JET FL100-240: 0600`, ORDER (3) | D4470 Q1 as put to him ("words added"); the agent's reading "or changed" narrowed. **Needs his answer to question 1 before it goes live.** |
| `units-match`, "Q1 six lines reworded … of seven the retimed ones are said" | `said(7)` is `[15, true]` | `[14, false]`: the limit of six wordings is gone. Put `said(11)` `[22, false]` and `said(12)` `[25, true]` beside it, the new limit. Ran on the test's own shape (`out/last-final.txt`; 8, 9 and 10 give 16, 18, 20, no new order). | D4470 Q1 (fewer changes). The limit was the agent's own. |
| `units-count`, tallies of what the random days met | "a new order as well" 308, "open, and a new order" 95; "a choice of copies" 125; "a new order" 1034 | 310, 96; 126; 1044 | D4470 Q1 narrowed: fewer lines are "reworded", so more new orders. The days themselves agree with `count.ts` as mended. |

No expected value changes in `listmatch.test.ts`. `sameLines` now gives `{ places, whole }`, so its calls go through one helper line, `const same = (...args: Parameters<typeof sameLines>) => sameLines(...args).places`. Ran so: 16 of 16 pass.

**New tests**, each both ways, with number, order and the named line. They are the 19 hand cases of `breaks.ts`:
- find 1 in the app's words, short and full; one cancelled and one new; another formation typed in its place; two tankers; a height with a space; the X-and-slash style;
- his Q1 in the app's words; a word changed is 3; a bare time given a word;
- seven in-times each given a word; seat 1's six slipped in-times; twelve in-times each given a word (13);
- the limit at eleven and twelve;
- find 3; find 4; a time only one line has; the most alike of what is left in a new order.

Also:
- In `units-count`, write some of its random days in the app's wording too, and hold that **adding the same words to every line never moves the number or the order**. My run held it on every day (part 7).
- Likeness bounds: 1,000 down to 200 (126 is the most seen).
- Opus's gap "the most alike in lists Q1 or Q2 decided": use `Story.alike` in `count.ts` to hold the story named. **Not built, not run by me.**
- A time bound on seat 1's slow shape, 61 and 73 lines: under 1 second (mended 29 ms; with the old limit 548 ms).

**Broken on purpose** (ran, `out/breaks-final.txt`; each break is the mended text with one changed rule put back):

| Break | Caught by |
|---|---|
| W, "a word kept" back | 18 of 36: every find-1 case, "a word changed", "a bare time given a word" |
| K, lines the tests join remembered again | "twelve in-times each given a word": 14 with a new order |
| H, the copies chosen again after Q2 | find 3's case, both ways: 3 |
| R, first with first among all look-alikes | find 4's case: the line not named |
| L, six wordings and no limit for Q2 | "eleven": 23 with a new order; and the time (548 ms against 29 ms) |

## 7. What I ran on the final text, and what I did not

**Ran, on the final text** (checksums checked again after the runs):
- 53 hand cases, both ways: all as wanted.
- The project's four test files in a stand-in runner of mine, not the project's: `listmatch` 16 of 16; `units-match` 474 of 476; `units-count` 8 of 11. The five failures are exactly the rows of part 6. `units` 118 of 120: the same two seeded tests fail on the built code in my runner, so they are my runner's, not the mend's.
- The type check of the three files with the project's own settings (`tsc`, strict), from my folder: clean. A file wrong on purpose is refused, so it bites.
- Random days of up to 6 lines, each made by one to three scheduler's edits (retime, word on or off, name typed over, delete, add, typed again, drag, two lines change times, two names typed over, the wave slips), each in every wording. In-times: bare, `VL IN TIME 0600`, `0600H: FIRST WAVE VL IN TIME + WX/NOTAMS`. Traffic: bare with FL and FT, and `1 X … / DELTA / … 0600H`. Callsigns of two words among them. 28,000 days, 57,398 different lists (seeds 41, 42).
  - Against my own count, written from the rows and trying every way (`own.ts`): the number and the new order agree on all but 1 day (2 lists), limit (b) above. In a new order the look-alikes named are always a story my count allows.
  - The same day in every wording: the same number and order on all 18,491 days that could be compared. (A line with no time has no `0600H:` in the full wording, so those 5,789 days are counted apart.)
  - The same number backwards: always.
  - Against the built code: 1,334 lists differ in number or order, every one by find 1's change alone. Names only: 2 by find 1, 3 by find 4, and 1 day (2 lists) where the copy that stood is now settled first. That last is find 4's change; my single break did not reproduce it, I read it by hand. Unexplained otherwise: none. Finds 2 and 3 never came up in lists this short; their hand cases hold them.
- Longer lists, 4 to 16 lines, one to five edits: 12,000 days, 28,350 different lists (seeds 51, 52), with no count of my own. The same number backwards always; the same number in every wording on all 5,763 days that could be compared. Against the built code: 1,209 lists differ in number or order by find 1 alone; 2 lists (1 day) by find 1 and the limit together, seat 1's find met in the wild (built 10 with a new order, mended 9). Names only: 10 by find 1, 28 by find 4, 5 lists in a new order where the copy that stood is settled first.
- Speed, one count, the best of three on the shared PC:

| Shape | Mended |
|---|---|
| Seat 1's slow shape, 13 / 21 / 31 / 61 / 101 lines | 3 / 4 / 13 / 29 / 71 ms |
| the same at 61 lines with the old limit put back | 548 ms (the host saw about 1 s a count on the built code, 4 s at 101) |
| A hundred lines in eleven other shapes, three with every line at one time | 2 to 59 ms |

So a hundred lines stay in the tens of milliseconds; the slowest seen is 71 ms. The mended rule costs, on seat 1's shape, about a fortieth of the built code at 61 lines.

**Ran on an earlier text only** (the same but for the limit, then 5,000 or 8,000 places): six more random runs, about 120,000 lists, the same picture; the places each asking makes with no limit set (`vm/`, a measuring copy).

**Tried and taken back, so nobody tries it again.** Leaving lines the tests already join out of Q1 altogether moved a number on one random day; they are still asked, and only give nothing to remember. A fixed 5,000 or 8,000 places gave the tests' number (197 for 101) on a hundred lines all given a word with one typed again; 20,000 shared by Q1 and Q2 does not.

**Not run:** the project's own runner, build and browser; the marks comparison beyond the project's own test in my runner (it passes there; on find 3's day, worked by hand, the coloured lines are the same three and the count has one removed line where the window has no dot); lists longer than 6 lines against my own count; the `Story.alike` test; question 2's B.

**Assumed, not proved:** that the two ways round always need the same number of places, so the limit cannot give one number forwards and another backwards. Seen equal on every shape measured, and the walk mirrors itself step for step, but I did not prove it. That the 71 ms holds on GitHub's machines.

**My own count is not wholly apart either.** Where the row is silent I took the page's reading for Q2 (let go as few as must, then compare), and the first version of it wrongly left lines that stood out of "look-alikes that passed"; his own Q2 example showed that, and I mended my count, not the code.
