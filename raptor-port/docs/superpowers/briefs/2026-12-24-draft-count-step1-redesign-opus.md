# [DRAFT-COUNT-HANDOVER] step 1: which line is which, redesigned from D4470 and D4471

Finished by a fresh Opus 5.6, taking over a design another designer had to stop. Blind to the second designer: no other folder under `D:/raptor-work/554/` but this one was opened, nor `566/`, nor `host/`. Nothing in the project was changed. All of it is in `D:/raptor-work/554/opus2/`.

**In short.** Seven small rules, each his or already the app's. One piece of code does what three did. The numbers agree with a count written from the rulings' rows on 145,827 different pairs of lists, both ways, with no wrong number.

**What I changed in the design I took over**
- **A fault in it, mended.** Looking for Q1's lines, it tried both ways out of every clash, and the work tripled with each more line. Seven lines reworded among look-alikes took 3.4 seconds, a few more would have hung the app. The look is now one walk down the lists. The same shapes take at most 21 ms.
- **Q2 now lets go only the look-alikes that must go.** Before, it could part a line that had passed nothing, to save a line, and then keep a new order nobody made (example "4-line slip" in part 4).
- **B19 and B20 are settled: both pieces are needed.** Each now has a case and a test: "Q1 and then the wording before the formation", and "Q2 lets go no look-alike that need not go". The old checks had no day that reached them.
- **Taken out, as nothing could show a need for it:** the search with its two-sided branching, the comparing of whole ways with each other, the table of wordings counted by hand, one bound and two filters in Q2.
- The page, the three `new-*.txt` texts and `proto/` were one text when I took over, and are one text now (`sync.mjs`).

---

## 1. What the four rounds had in common

- Each round answered "which line is which" first and counted afterwards, so it could tell a longer story than the lists need. That is his Q1 and Q2. No patch to the matching could mend it.
- They had no word for the clock. Which look-alike became which was asked of letters, then of places, never of times. That is his Q3.
- One question was answered in two places, or asked of the wrong lines: a line that stood still counted as left over (VIPER 101); a figure and a point counted as a line's number anywhere in the line (HELO 5.540 MHZ).
- Each check was written from the page under test, so it shared the page's mistakes.
- Rules were laid on rules without asking what happens where two meet. Part 2 now lists every such meeting, and part 5 says how often it was reached.

---

## 2. The rule

One wave, one list at a time (in-times, or traffic): the earlier list and the later list.

### Reading a line: its words and its times
The app's own clock reader says which figures are clocks. Ask each one, in this order. The first answer stands.

| | Question | Answer | Example |
|---|---|---|---|
| a | typed with a colon? | a time | `FL 06:10` |
| b | straight after FL? | a level, no time | `FL 240 L TURN` |
| c | typed with its H or L (or whatever the reader takes with it)? | a time | `123.0900H TANKER` |
| d | joined to a digit by a point? | a decimal, no time, unless only one or two figures and that point stand before it at the start of the line | `HELO 5.540 MHZ` no; `1.0900 TANKER` yes |
| e | one of the line's altitudes? | no time | `HELO 500 FT` |
| f | anything else | a time | `TANKER 0900` |

**Words** = the line without its times. **Look-alikes** = lines with the same words. A blank line has no words.

### The seven rules
1. **Reads the same.** Lines that read exactly the same stood. Of each reading, as many as the day with fewer has. Nothing below ever parts them.
2. **Look-alikes.** Of the lines left, look-alikes are the same line, retimed. Of each wording, as many as the day with fewer has.
3. **One formation (in-times only).** Of the lines still left, two naming the same formations are the same line, if each day has exactly one such line left. Nobody can say which look-alike is the one left over, so it counts for every formation that its look-alikes left by rule 1 name.
   Rules 1 to 3 are "the tests". They fix how many lines are the same line.
4. **Reworded in place (Q1).** A line with the same clock times (at least one) and a word kept, which passed no line that is the same line, is that line, **if that makes fewer changes than the tests do** and the list keeps its order. Only as many are taken as it needs. Rules 2 and 3 still hold for every line it leaves.
5. **Slipped by the gap (Q2).** The tests' lines passed each other, and only look-alikes did: let go as few look-alike pairs as put the list in order, each one removed and one added. **If the number is then the same as with a new order, there is no new order.**
6. **New order (Q3).** Otherwise the list is in a new order. Which look-alike became which: the most times kept as they were, then the fewest minutes moved in all (the short way round midnight; a time only one of the two lines has counts as 12 hours), then first with first.
7. **What is left** between the same two matched lines pairs one for one, in order, each pair one changed line. In a new order it pairs across the whole list. Where one day has more, the most alike pair. The same likeness chooses between ways that rules 1 to 5 leave equal (D3283, D3336).

**The number** = lines changed + lines added + lines removed + 1 if there is a new order. With a new order it is always 1 + the longer list - the lines that stood by rule 1.

**One limit.** Rule 4 looks at no more than six wordings at once in one list. A wording counts only where a line of it was reworded in place and lines of it are left on both days. Above six the tests decide, which is today's number. It keeps the work small.

### Where two rules meet
Which goes first, and why. Every example was run both ways.

| Meet | First | Why | Example, earlier → later | Said |
|---|---|---|---|---|
| 1, 2 | 1 | D4470: same reading first | `TANKER 0900, 1000, 1100` → `0910, 1000, 1100` | 1: 0900 became 0910 |
| 1, 3 | 1 | the same (find 1) | `VIPER 101 STEP 0500, VIPER 101 0600, VIPER 102 0700` → `VIPER 101 0600, VIPER 101 BRIEF 0510` | 3: STEP 0500 became BRIEF 0510, VIPER 102 0700 removed, new order |
| 1, 4 | 1 | the row: Q1 never parts lines that read the same | `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 06:00` | 2: VL 06:00 WX added, new order |
| 1, 5 | 1 | a line that stood is never let go; it may be one of those passed | `TANKER 0900, 1000, 1100` → `1000, 1100, 1200` | 2: 0900 removed, 1200 added |
| 1, 6 | 1 | the same (find 3) | `TANKER 0600H, 0610H, 0600H, ST` → `ST, TANKER 0710H, 0730H, 0600H` | 3: 0600H became 0710H, 0610H became 0730H, new order |
| 2, 3 | 2 | D4470: wording, then formation | `VL 06:00, VL STEP 05:00, RU 07:00` → `RU 07:00, VL 06:10, VL BRIEF 05:10` | 3: VL 06:00 became 06:10, STEP became BRIEF, new order |
| 2, 4 | 4, if fewer | his Q1 | `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 07:30` | 2: VL 06:00 became VL 06:00 WX, VL 07:30 added |
| 2, 5 | 2 | 5 only lets go what 2 joined, and only what must go | `HELO 0600, TANKER 0900, 1000` → `HELO 0610, TANKER 1000, 1100` | 3: HELO became 0610, TANKER 0900 removed, 1100 added |
| 2, 6 | 2 | 2 says how many, 6 says which | `TANKER 0600, 0700, 0800, HELO` → `HELO, TANKER 0810, 0610, 0710` | 4: each ten minutes later, new order |
| 3, 4 | 4, if fewer | the row: Q1 ahead of both tests. The pairs by formation are found once, before it | `VL STEP 05:00, VL 06:00, RU 07:00` → `HK 05:00, VL 06:00 WX, RU 07:00, VL 07:30` | 3: VL 06:00 became VL 06:00 WX, STEP became HK 05:00, VL 07:30 added |
| 3, 5 | 3 | 5 is for look-alikes only | `VL 06:00, VL 06:10, VL 06:00` → `VL 06:10, VL 06:20 WX, VL 06:20` | 3: two lines changed, new order |
| 3, 6 | 3 | one line each day, nothing to choose | `VL 06:00, VL 07:00, ST STEP 08:00, RU 09:00` → `RU 09:00, VL 07:10, VL 06:10, ST BRIEF 08:10` | 4: three lines ten minutes later, new order |
| 4, 5 | 4 | it makes fewer | `TANKER 1000, TANKER 0900, TANKER 1000 HOLD` → `TANKER 1100, TANKER 1000, TANKER 0900 HOLD, TANKER 0900 WX` | 3 (rule 5 alone: 4) |
| 4, 6 | 4, if fewer | it can only win by keeping the order | `VL 06:00, RU 07:00, ST 08:00` → `ST 08:00, VL 06:00 WX, RU 07:00, VL 07:30` | 3, not fewer, so the tests: VL 06:00 became 07:30, WX added, new order |
| 5, 6 | 5, if the same number | his Q2 | `TANKER 0900, 1000, 1100` → `1100, 1200, 1300` | 3, new order (4 without) |
| 7, all | 7 last | it only takes what the others leave | `VIP, TANKER 0900, HELO 1000` → `HELO 1000, BUS, TANKER 0910` | 3: TANKER became 0910, VIP became BUS, new order |

The questions a to f can meet on one line too. The order in the table is the answer: a before b (`FL 06:10`), a before e (`FL100-250: 0600`), b before c (`FL 240 L TURN`), c before d (`123.0900H`), c before e (`0900H - 500 FT`), d before e (`1.500 FT` is line 1, and 500 FT is still a height).

**Made one.** Rules 1 to 3, 4 and 5 are the same walk down the two lists asked three times, each time with one more thing allowed. "Only as many as it needs" (4) and "as few as must" (5) are one price in that walk. I tried making the look-alikes and the pair by formation one rule inside Q1 too. That gave a wrong number on 1 day in 10,524, where the departure below gives 1 in 145,827, so they stay two.

### What it took out
Likeness, and "in order", for look-alikes in a new order; first with first for lines that read the same, as a step of its own; "any one or two figures and a point"; names taken from lines that stood; the two-rank score; the search for Q1.

### Where I depart from a reading of the agent's
- **Rule 3 is asked once, before Q1, not again after it.** The row reads as if it were asked again. The number differs on 2 of 291,654 counts, one fewer (example in part 7, C).
- **Rule 5: as few as must go, and then the number is compared.** The row says only "the number is the same with the new order and without it".
- **Rule 6: "whole numbers as typed" is read as the same clock time,** so 0900 and 09:00H count as kept.

**VIPER 101** needs no rule of its own. Rule 3's last sentence is all there is, and it holds for any wording.

---

## 3. The proposed code text

Three texts. `mkproto.mjs` puts them into copies of today's files. Besides them:
- `units.ts`: the import `clocklessWords` becomes `lineWords`; in `writtenNotes`, `n.rid` becomes `n?.rid` (the empty note).
- `listmatch.ts`: the comment above `pairLines` names D4470 for D4313.
- Unchanged: `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines`, `heights`, `match`, `pairLines`, `lineup.ts`, `trafficmarks.ts`, `canonical.ts`.

### 3a. `listmatch.ts`: from "WHICH LINES OF A WAVE ARE THE SAME LINE" to just before "The lines of a wave and the day's notes"
```ts
/* WHICH LINES OF A WAVE ARE THE SAME LINE ON BOTH DAYS (D4470), as places: where it stood, where it stands.
   THE TWO TESTS say how many, before any place is looked at:
     - lines that read the same stood, of each reading as many as the day with fewer copies has. Nothing ever parts them;
     - of the rest, look-alikes (one wording, what `worded` leaves of them) were retimed, of each wording as many as the day
       with fewer of them left has;
     - of what is still left, and only where `formed` is given, two lines naming the same formations, where each day has
       exactly one such line left.
   WHAT IS SAID is then the first of these that can be had:
     1. a reworded line at its old place and time is that line, where that makes fewer changes than the tests do (Q1);
     2. the tests' lines, the list keeping its order;
     3. no new order, where only look-alikes passed each other and the number is the same without one (Q2);
     4. the tests' lines and a new order, which look-alike became which by the nearest time (Q3).
   In 1 to 3, of the ways with the fewest changes the one whose changed lines are the most alike (D3283, D3336). */
type Naming = (line: string) => string | null
type Place = [was: number, is: number]
type Side = 0 | 1
/* Q1 looks at no more wordings than this in one list, or the tests decide: what it has to remember doubles with each. A
   wording counts where a line of it was reworded in place and lines of it did not stand on either day. */
const MOST = 6
/* what the first list holds and the second does not, copy by copy */
const without = (list: string[], other: string[]) => {
  const copies = [...other]
  return list.filter(x => {
    const k = copies.indexOf(x)
    if (k >= 0) copies.splice(k, 1)
    return k < 0
  })
}
/* How alike two lines are, each pair worked out once. One of these is handed to sameLines and to pairLines, so that both
   ask one likeness and no pair is worked out twice. */
type Like = (x: string, y: string) => number
export function remembered(): Like {
  const known = new Map<string, number>()
  return (x, y) => {
    const key = x.length + ':' + x + y
    let v = known.get(key)
    if (v === undefined) known.set(key, v = alike(x, y))
    return v
  }
}
/* ONE FOR ONE, IN ORDER (D3283): how the lines left over in one place pair. As many pairs as the shorter run has, and no
   pair crossing another. Likeness is asked only where one run is longer, to say which of its lines go without; where none
   is more alike, the first ones are taken. */
function inOrder(old: string[], live: string[], like: Like): Place[] {
  const pairs = Array.from({ length: Math.min(old.length, live.length) }, (_, k): Place => [k, k])
  if (old.length === live.length || !pairs.length) return pairs
  const likeness = old.map(x => live.map(y => like(x, y)))
  const best = likePairs(likeness)
  return best.score > pairsScore(likeness, pairs) + 1e-9 ? best.pairs : pairs
}
/* ONE FOR ONE AT THE LEAST COST (the Hungarian method): for each row its column, in a square table. */
function assign(cost: number[][]): number[] {
  const n = cost.length, u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), row = Array(n + 1).fill(0)
  for (let i = 1; i <= n; i++) {
    const least = Array(n + 1).fill(Infinity), back = Array(n + 1).fill(0), used = Array(n + 1).fill(false)
    let j = 0
    row[0] = i
    do {
      used[j] = true
      let delta = Infinity, next = 0
      for (let k = 1; k <= n; k++) if (!used[k]) {
        const over = cost[row[j] - 1][k - 1] - u[row[j]] - v[k]
        if (over < least[k]) { least[k] = over; back[k] = j }
        if (least[k] < delta) { delta = least[k]; next = k }
      }
      for (let k = 0; k <= n; k++) if (used[k]) { u[row[k]] += delta; v[k] -= delta } else least[k] -= delta
      j = next
    } while (row[j])
    for (; j; j = back[j]) row[j] = row[back[j]]
  }
  const out: number[] = Array(n)
  for (let k = 1; k <= n; k++) out[row[k] - 1] = k - 1
  return out
}
/* Q3. How far a line was retimed: the times both readings hold, and the minutes the others moved, first with first and the
   short way round midnight. A time only one of them has counts as half a day, the furthest there is. */
function moved(old: number[], live: number[]): { same: number, far: number } {
  const left = [...live], gone = old.filter(t => {
    const k = left.indexOf(t)
    if (k >= 0) left.splice(k, 1)
    return k < 0
  })
  let far = 0
  for (let k = 0; k < Math.max(gone.length, left.length); k++) {
    const by = Math.abs((gone[k] ?? 0) - (left[k] ?? 0))
    far += k < gone.length && k < left.length ? Math.min(by, 1440 - by) : 720
  }
  return { same: old.length - gone.length, far }
}
const spoken = (words: string | null) => new Set((words ?? '').toUpperCase().match(/[\p{L}\d]*\p{L}[\p{L}\d]*/gu))
export function sameLines(a: string[], b: string[], worded: [Naming, Naming], formed?: [Naming, Naming],
  like: Like = () => 0, clocks: (line: string) => number[] = () => []): Place[] {
  // A line without a wording goes by its reading: it can stand, and is never a line that was retimed.
  const wordings = (lines: string[], name: Naming) => lines.map(x => {
    const words = name(x)
    return words === null ? 'line ' + x : 'words ' + words
  })
  const wordsA = wordings(a, worded[0]), wordsB = wordings(b, worded[1])
  // THE TESTS. What did not stand, and of that what no look-alike is left for on the other day.
  const looseA = without(a, b), looseB = without(b, a)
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
  const free = [a.map(x => looseA.includes(x)), b.map(x => looseB.includes(x))]
  const joint = new Map([...linked].map(([was, is]) => [is, was])), kindOf = (words: string) => joint.get(words) ?? words
  const kinds = looseWords.map(list => list.map(kindOf)), most = [new Set(without(kinds[0], kinds[1])), new Set(without(kinds[1], kinds[0]))]
  const spare = (side: Side, words: string) => most[side].has(kindOf(words))

  /* ONE WALK, ASKED THREE TIMES. Down both lists, step by step: a line that stood or is known again, a reworded line, two
     lines left over side by side, a new one passed over, an old one. What each asking allows is all in its Ask, and what it
     has to remember on the way is in `state`:
       leave     may this line be left over? The states that leads to, each with what it adds to the price;
       known     may these two be the same line? The state that leads to, or null;
       reworded  Q1 alone: may they be one line reworded where it stands?
       whole     may the way end in this state? */
  type Ask = {
    leave: (side: Side, words: string, state: string) => [state: string, extra: number][]
    known: (was: string, is: string, state: string) => string | null
    reworded?: (i: number, j: number) => boolean
    whole?: (state: string) => boolean
  }
  const n = a.length, m = b.length, LINE = n + m + 1
  /* The cheapest way: LINE for a line changed, added or removed; for a line that Q1 takes from the tests one more, so that
     none is taken for nothing; for a pair that Q2 lets go more than all the lines together, so that only those go which must.
     Of the cheapest the one whose changed lines are the most alike, and of those the earlier step. Likeness is asked only
     of a way that is wanted, and only where there is a choice. */
  const walk = ({ leave, known, reworded, whole = () => true }: Ask, first = '', wanted = (_lines: number) => true):
    { lines: number, places: Place[] } | null => {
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
    const start = reach(0, 0, first)
    for (const layer of layers) for (const { i, j, state, steps } of layer) {
      const add = (down: number, across: number, to: string, price: number, changed: boolean, place = false) =>
        steps.push({ to: reach(i + down, j + across, to), price, changed, place })
      const leaving = (side: Side, state: string) => free[side][side ? j : i] ? leave(side, side ? wordsB[j] : wordsA[i], state) : []
      if (i < n && j < m) {
        const stood = a[i] === b[j], same = wordsA[i] === wordsB[j] || linked.get(wordsA[i]) === wordsB[j]
        const to = stood || (same && free[0][i] && free[1][j]) ? known(wordsA[i], wordsB[j], state) : null
        if (to !== null) add(1, 1, to, stood ? 0 : LINE, !stood, true)
        if (reworded?.(i, j)) add(1, 1, state, LINE + 1, true, true)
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
  const tests = walk({ leave: still, known: (_was, _is, state) => state }), newOrder = 1 + Math.max(n, m) - (n - looseA.length)

  // Q1. A LINE REWORDED WHERE IT STANDS is that line, where that makes fewer changes: the same clock times, at least one, and
  // a word kept. It goes ahead of the tests, so a look-alike it leaves behind need not be found again.
  const times = [a, b].map(list => list.map(x => clocks(x).join()))
  const said = [a.map(worded[0]), b.map(worded[1])].map(list => list.map(spoken))
  const reworded = (i: number, j: number) => free[0][i] && free[1][j] && wordsA[i] !== wordsB[j] &&
    times[0][i] !== '' && times[0][i] === times[1][j] && [...said[0][i]].some(word => said[1][j].has(word))
  const touched = new Set<string>()
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (reworded(i, j)) {
    for (const kind of [wordsA[i], wordsB[j]].map(kindOf)) if (kinds.every(day => day.includes(kind))) touched.add(kind)
  }
  // Of the wordings it touches, never are two look-alikes left over, one on each day; nor two lines of wordings joined by
  // their formation; and a line goes by its formation only where no look-alike of it is left. `state` has a figure for each
  // such wording, and for each such pair of wordings: the day on which a line of it was left over.
  const keys = [...touched].flatMap(kind => linked.has(kind) ? [kind, linked.get(kind)!, 'both ' + kind] : [kind])
  const mark = (state: string | null, key: string, side: Side) => {
    const k = keys.indexOf(key)
    return state === null || k < 0 ? state : state[k] === String(1 - side) ? null : state.slice(0, k) + side + state.slice(k + 1)
  }
  const inPlace: Ask = { reworded,
    leave: (side, words, state) => {
      if (!touched.has(kindOf(words))) return still(side, words, state)
      const to = mark(mark(state, words, side), 'both ' + kindOf(words), side)
      return to === null ? [] : [[to, 0]]
    },
    known: (was, is, state) => was === is ? state : mark(mark(state, was, 0), is, 1) }
  const q1 = touched.size && touched.size <= MOST ? walk(inPlace, '.'.repeat(keys.length), lines => lines < (tests?.lines ?? newOrder)) : null

  // Q2. The tests' lines cross. No new order where the ones that passed each other are all look-alikes and the number is the
  // same without: as few of them as can be are let go, one removed and one added for each. `state` says how many of which
  // wording were let go on the earlier day and not yet on the later (below nought, the other way round).
  const owing = (state: string): [number, string] => [parseInt(state) || 0, state.slice(state.indexOf(' ') + 1)]
  const slip: Ask = { whole: state => state === '',
    leave: (side, words, state) => {
      const [owed, kind] = owing(state), now = owed + (side ? -1 : 1)
      if (owed && kind !== words) return still(side, words, state)
      return [...still(side, words, state), [now ? now + ' ' + words : '', Math.abs(now) > Math.abs(owed) ? LINE ** 2 : 0]]
    },
    // Between two look-alikes let go only their own look-alikes stand: nothing else passed them.
    known: (was, is, state) => !state || [was, is].every(words => words === owing(state)[1]) ? state : null }
  const way = q1 ?? tests ?? walk(slip, '', lines => lines === newOrder)
  if (way) return way.places

  // Q3. A new order. The number is the same whichever look-alike became which. Of each wording, lines that read the same
  // stood; of the others as many as can be, first the most times kept, then the fewest minutes moved, then first with first.
  const where = (words: string[]) => {
    const places = new Map<string, number[]>()
    words.forEach((x, i) => places.has(x) ? places.get(x)!.push(i) : places.set(x, [i]))
    return places
  }
  const stood: Place[] = [], retimed: Place[] = [], whereB = where(wordsB)
  for (const [words, old] of where(wordsA)) {
    const live = whereB.get(words) ?? [], size = Math.max(old.length, live.length), NEVER = Infinity
    if (!live.length) continue
    const how = old.map(i => live.map(j => moved(clocks(a[i]), clocks(b[j]))))
    const PLACE = size ** 3 + 1, FAR = PLACE * (1 + size * how.flat().reduce((most, x) => Math.max(most, x.far), 0))
    const cost = Array.from({ length: size }, (_, p) => Array.from({ length: size }, (_, q) => {
      const i = old[p], j = live[q]
      if (i === undefined) return free[1][j] ? 0 : NEVER
      if (j === undefined) return free[0][i] ? 0 : NEVER
      if (a[i] === b[j]) return (p - q) ** 2
      return free[0][i] && free[1][j] ? (p - q) ** 2 + how[p][q].far * PLACE - how[p][q].same * FAR : NEVER
    }))
    assign(cost).forEach((q, p) => {
      if (p < old.length && q < live.length) (a[old[p]] === b[live[q]] ? stood : retimed).push([old[p], live[q]])
    })
  }
  const down = (x: Place, y: Place) => x[0] - y[0], taken = [...stood.sort(down), ...retimed.sort(down)]
  // By formation there is one line each day and nothing to choose.
  for (const [was, is] of linked) {
    const i = wordsA.findIndex((x, i) => x === was && !taken.some(p => p[0] === i)), j = wordsB.findIndex((x, j) => x === is && !taken.some(p => p[1] === j))
    taken.push([i, j])
  }
  return taken
}
```

### 3b. `reporting.ts`: in place of the block "THE WORDS OF A LINE WITHOUT ITS CLOCK TIMES" with `clocklessWords`
```ts
/* THE WORDS OF A LINE AND ITS CLOCK TIMES, APART (D4470) — how the count of changes knows a wave's line again once it is
   retimed, and by how much it was. A clock goes with its H or L, and the spaces it leaves behind say nothing, so a time
   typed at the other end of the line, or taken off it, leaves the same words. What the reader above takes for a clock is
   asked these questions, in this order, so that no answer hides another:
     1. it is typed with a colon: a time, wherever it stands. No level is typed with one, and a formation may be called
        FL (D4317): FL 06:10 is that formation in at 06:10;
     2. it stands straight after FL: a level, with an H or L behind it too (FL 240, FL 240 L TURN, D4314);
     3. it is typed with its H or L: a time, whatever stands beside it (1.0900H TANKER, 0900H - 500 FT, FL240 - 1300H);
     4. a point joins it to a digit: a decimal, no time (123.450 MHZ, HELO 5.540 MHZ, 121.5). Only one or two figures that
        open the line number it (1.0900 TANKER is line 1 at 0900, D4471);
     5. it is one of the line's altitudes (heights, above): no time;
     6. anything else: a time. A number with no mark is no altitude (D4314), so BLOCK 150-200 is read as the reader
        above reads it, and so are a heading and a squawk: each would need a list of words nobody sees. */
export function lineWords(s:string):{words:string; times:number[]}{
  const bare=(x:string)=>x.split(/\s+/).filter(Boolean).join(' ');
  if(!/\d\d/.test(s))return {words:bare(s),times:[]};   // no time is written without two figures together
  const high=heights(s);
  const isTime=({at,end,min,suf}:LineClock)=>{
    if(min==null)return false;
    const before=s.slice(0,at);
    if(s.slice(at,end).includes(':'))return true;
    if(/(^|[^A-Za-z0-9])FL\s*$/i.test(before))return false;
    if(suf)return true;
    if((/\d\.$/.test(before)&&!/^\s*\d{1,2}\.$/.test(before))||/^\.\d/.test(s.slice(end)))return false;
    return !high.some(([from,to])=>from<=at&&end<=to);
  };
  const clocks=lineClocks(s).filter(isTime);
  return {words:bare(clocks.reduceRight((x,{at,end})=>x.slice(0,at)+x.slice(end),s)),times:clocks.map(c=>c.min!)};
}
export const clocklessWords=(s:string)=>lineWords(s).words;
```

### 3c. `units.ts`: in place of `formationsNamed` and `waveLines`, with their comments
```ts
// What is no text (hand-made data) as the in-time reader reads it: a number is its figures, nothing is empty. An object with
// a toString of its own has no text at all, so it is said as it is stored. None of them stops the count.
const textOf = (x: unknown): string => {
  try { return String(x ?? '') } catch { return JSON.stringify(x) }
}

// D4470. Which formations an in-time names on its own day, as crew rest reads
// it: EVERY ROW whose callsign stands in the line, each by itself. Two formations
// may share a callsign (VL and vl), and a line that names it names both. Each
// goes by its own row where that row is on both days, and by its callsign where
// its row is new or gone: a row that stays never stands in for a namesake that
// left, and two namesakes that left are still two. A line naming none says nothing.
// The reader may give a line more than one reading (a row naming two formations,
// each with its own time), so a line names what all its readings name together.
function formationsNamed(wave: Wave, other: Wave, lines: string[]): (line: string) => string | null {
  const callsign = (cs?: unknown) => textOf(cs).trim().toLowerCase()
  const there = new Set((other.formations || []).map(f => f.rid).filter(Boolean))
  const rows = (wave.formations || []).map(f => ({ cs: callsign(f.cs),
    name: f.rid && there.has(f.rid) ? 'row ' + f.rid : 'callsign ' + callsign(f.cs) }))
  if (!rows.length) return () => null
  const said = lines.map(() => new Set<string>())
  for (const { index, targets } of parseReportingLines({ ...wave, intimes: lines })) for (const cs of targets) said[index].add(callsign(cs))
  const named = new Map(lines.map((line, i) => {
    const names = rows.filter(r => said[i].has(r.cs)).map(r => r.name)
    return [line, names.length ? JSON.stringify(names.sort()) : null]
  }))
  return line => named.get(line) ?? null
}

// D4197, D4210, D4293, D4309. Each line changed, added or removed counts once,
// and a new order once for the list. The lines pair as the traffic marks beside
// them do (D3283, D3336). An absent line (null) differs from a blank one.
// D4470. Before that a line is known again wherever it now sits: by its words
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
  const read = new Map([...from, ...to].map(line => [line, lineWords(line)]))
  const worded = (line: string) => line.trim() ? read.get(line)!.words : null
  const like = remembered()
  const same = sameLines(from, to, [worded, worded],
    addr.startsWith('it:') ? [formationsNamed(was, is, from), formationsNamed(is, was, to)] : undefined, like, line => read.get(line)!.times)
  const { reordered, lines } = pairLines(a, b, same, like)
  const result: Unit[] = lines.map(([i, j]) => ({ item, aspect: 'line', jump, keys,
    boxes: [{ addr, from: i === undefined ? null : a[i].word, to: j === undefined ? null : b[j].word }] }))
  if (reordered) result.push({ item: keys[0], aspect: 'order', boxes: [orderBox(addr, words(a), words(b))], jump, keys })
  return result
}
```

---

## 4. Cases, his examples first

Every row was run both ways on the final text and gives the same number backwards. "Today" is the code now in the project.

| Case | Earlier → later | Today | New |
|---|---|---|---|
| D4470, first | `VL 06:00, RU 07:00, ST 08:00` → `ST 08:00, VL 06:10, RU 06:50` | 3 | **3**: two times, new order |
| D4470, second | the same → `ST 08:00, BM 06:10, HK 06:50` | 4 | **4**: two removed, two added |
| Q1 | `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 07:30` | 3 | **2**: VL 06:00 became VL 06:00 WX, VL 07:30 added |
| Q2 | `TANKER 0900, 1000, 1100` → `1000, 1100, 1200` | 2, new order | **2**: 0900 removed, 1200 added |
| Q2, two gaps | the same → `1100, 1200, 1300` | 3 | **3**: two retimed, new order |
| Q3 | `TANKER 0600, 0700, 0800, HELO` → `HELO, TANKER 0810, 0610, 0710` | 4, crosswise | **4**: each ten minutes later, new order |
| Q3, the row's SQ case | `SQ 321 0900, SQ 322 1000, ST` → `ST, SQ 322 1010, SQ 355 1100` | 3, 321 became 322 | **3**: SQ 322 1000 became SQ 322 1010, SQ 321 0900 became SQ 355 1100, new order |
| Q4, D4471 | `1.0900 TANKER, 2.1000 HELO, ST` → `ST, 1.0910 TANKER, 2.1010 HELO` | 3 | **3** |
| D4309 | `VL 06:00, RU 07:00, ST 08:00` → `ST 08:00, VL 06:00, RU 06:50` | 2 | **2** |
| D4314, retimed | `HELO 500 FT 0900H, ST` → `ST, HELO 500 FT 0930H` | 2 | **2** |
| D4314, another height | the same → `ST, HELO 600 FT 0900H` | 2 | **2**: one removed, one added |
| D3336, twins | `HELO 0800, TANKER 0900, TANKER 0900` → `TANKER 0910, TANKER 0900` | 2 | **2**: TANKER 0900 became 0910, HELO removed |
| Find 1 | `VIPER 101 STEP 0500, VIPER 101 0600, VIPER 102 0700` → `VIPER 101 0600, VIPER 101 BRIEF 0510` | 2 | **3**: STEP became BRIEF, VIPER 102 removed, new order |
| Find 1, nothing dragged | `VIPER 101 0600, VIPER 101 STEP 0500, VIPER 102 0700` → `VIPER 101 0600, BUS, VIPER 101 BRIEF 0510` | 2 | **3** |
| Find 1, Opus's day | `VIPER 101 STEP 0500, X, VIPER 101 0600, VIPER 102 0700` → `Y, VIPER 101 BRIEF 0510, VIPER 101 0600` | 3 | **4** |
| F6 of the last round | the same → `Y, VIPER 101 BRIEF 0510` | 4 | **4** |
| Find 2 | `HELO 5.540 MHZ, JET 6.630 MHZ, ST` → `ST, HELO 5.550 MHZ, JET 6.640 MHZ` | 3 | **4** |
| Find 2 | `HELO ALT 1.500, JET ALT 2.000, ST` → `ST, HELO ALT 1.200, JET ALT 2.500` | 3 | **4** |
| Find 3 | `TANKER 0600H, 0610H, 0600H, ST` → `ST, TANKER 0710H, 0730H, 0600H` | 3, crosswise | **3**: 0600H became 0710H, 0610H became 0730H |
| Find 3 | `T 0600, T 0700, T 0800, S` → `S, T 0800, T 0710, T 0800` | 3, crosswise | **3**: 0600 became 0800, 0700 became 0710 |
| Find 5 | an empty day note → the note `A` | stops | **1** |
| Find 5 | an object with its own `toString`, `TANKER 0900` → `TANKER 0910`, the object | stops | **2** |
| 4-line slip | `T 0610, T 0600, T 0620 HOLD` → `T 0620, T 0610, T HOLD, T 0620 WX` | 4, new order | **4**: 0600 removed, 0620 added, HOLD changed, WX added |
| Q1, two at once | `VL 06:00, RU 07:00, ST 08:00` → `VL 06:00 WX, RU 07:00 WX, ST 08:00, VL 07:30, RU 08:30` | 5 | **4** |
| Q1, not at its time | `VL 06:00, RU 07:00` → `VL 06:10 WX, RU 07:00, VL 07:30` | 3 | **3** |
| Q3, one fewer | `T 0900, T 1000, S` → `S, T 1010` | 3 | **3**: 1000 became 1010 |
| One row for two formations, saved as two | `VL 0600 RU 0700, ST 08:00` → `VL 06:00, RU 07:00, ST 08:00` | 2 | **2**: it became VL 06:00, RU 07:00 added |
| The same, ST dragged up | the same → `ST 08:00, VL 06:00, RU 07:00` | 3 | **3**: one removed, two added |
| 6c | `VIPER 101 0600, VIPER 102 0700` → `VIPER 102 STEP 0710, VIPER 101 BRIEF 0610` | 2 | 2; with VIPER 1 and 2 it is 3 |

**Chat 560's reader.** Its branch's reader file was read as pushed (tip e09f52028c, 23 Dec). Two readings with one `index` join, so the line names both formations. `0900HR` and `0900HRS` are read as times with no list here. Seen on a prototype over that file, not on its merged code.

---

## 5. What was run, and what was not

### Run and seen, on the final text
The three texts had the same checksum before and after the runs (`out/z-*`, `final2.sh`).

| Check | How much | Result |
|---|---|---|
| Beside a count written from the rulings' rows | 145,827 different pairs of lists, both ways (9 runs: plain, odd, VIPER, tight; up to 4, 5 or 6 lines) | no wrong number, no new order said or missed; the same number backwards; every line stood or named once; never nothing beside a stored change; names as the rule says |
| Traffic with no new order, beside the app's marks | 57,395 lists | agrees |
| Beside today's code, whole days | 33,250 different pairs of days, both ways, 133,000 lists | every difference is one of the points below |
| Odd data | 40,600 pairs; 6,818 stop the stored comparison itself | never stops on the rest, same number both ways (today's count stops on 10,611 in all) |
| Long random lists (20 to 100 lines) | 25,730 pairs | middle 1.2 ms, 99 in 100 under 4.5 ms, slowest 50 ms |
| 100 lines a list, 16 shapes | both ways | 0.5 to 57 ms; the slowest is 100 lines against 50 with nothing shared (today 34 ms) |
| Shapes built to make Q1's work grow | 33,065 | slowest 21 ms |
| The project's four test files with the changes of part 6, in a stand-in runner | 618 tests | all pass |
| Type check of the three files with the project's strict settings | - | clean |

**Against today's code**, by cause (counts of lists): Q1 another number 832; Q2 the new order gone 3,170; Q3 other names 991; decimals 48; "exactly one" (find 1) 26. The rest of each day is identical, line for line.

**Labels in the output that need a word.** Four of the 291,654 counts are printed as "less alike than could be". All four are identical twins, where the marks say which one stood (D3336), and the number is the same.

**The count beside it is not wholly apart from the design.** The stopped designer wrote it from the rows, before the rule page. I read it against the rows, and changed one thing in it with rule 5 (as few as must go first). A mistake both of us made in reading a row would not show. The host's own check is the guard for that.

### How often two rules met, in those 145,827 pairs
| Meet | Times | Meet | Times |
|---|---|---|---|
| 1, 2 | 21,982 | 3, 4 | 89 |
| 1, 3 | 5,310 | 3, 5 | 165 |
| 1, 4 (twins, not as many each day) | 204 | 3, 6 | 516 |
| 1, 5 | 3,676 | 4, 5 (both could; 4 makes fewer) | **1** |
| 1, 6 (with twins: 497) | 1,978 | 4, 6 (4 took the order off) | 829 |
| 2, 3 | 2,056 | the same, 6 would have had a choice | 166 |
| 2, 4 | 1,023 | 4, no order either way | 193 |
| 2, 5 (others beside the slip) | 967 | 5, 6 (only look-alikes passed, number not the same) | 1,147 |
| 2, 6 | 3,903 | | |

- 4 with 5 is nearly never reached: once here, once in a million pairs of a run made to look for it. It rests on that example and on the reason (4 makes fewer).
- The six-wording limit was never reached by the days. It rests on its own test (6, 7, and 8 reworded with one look-alike typed).

**Rule 7 with the others, and two questions on one line** (three more runs, `meet2.ts`):

| Meet | Times |
|---|---|
| a pair by place and a line without one, no new order: likeness says which | 9,123 |
| a pair by place, with Q1 | 274 |
| a pair by place, with Q2 | 236 |
| a pair by place, with a look-alike retimed | 6,324 |
| a pair by place, with a new order | 1,706 |
| a pair by place, with a pair by formation | 240 |
| a pair by place, with the tests alone | 21,137 |
| different lines with a colon straight after FL (1 before 2) | 218 |
| different lines with a colon behind a height (1 before 5) | 136 |
| different lines with an H behind a point (3 before 4) | 140 |
| different lines with an H beside a height (3 before 5) | 105 |
| different lines with a point behind the number that opens the line (4) | 281 |
| different lines with a point further in, or behind three figures (4) | 280 |
| different lines with a height that reads as a clock (5 before 6) | 561 |

### Broken on purpose
38 breaks, one at a time, on the final text: against the 618 tests (the last one, for B9, was added after the others had run and was run with B9 and with the whole text), and against the whole text on small dense lists (`vs-body.ts`). In the last column 0 means that those lists did not reach it; the tests do.

| | The break | Tests that fail | Pairs of lists that say something else |
|---|---|---|---|
| B1 | Q1 off | 12 | 706 of 49,200 (706 in number or order) |
| B2 | Q1 at any time | 11 | 2176 of 45,800 (2124 in number or order) |
| B3 | Q1 without a word kept | 7 | 742 of 46,800 (728 in number or order) |
| B4 | Q1 where it only ties | 5 | 122 of 46,200 (121 in number or order) |
| B5 | Q1 leaves look-alikes over on both days | 8 | 583 of 47,000 (505 in number or order) |
| B6 | Q1 two wordings joined by formation may both be left over | 4 | 113 of 47,600 (97 in number or order) |
| B7 | Q1 the formation before the wording | 2 | 4 of 48,400 (4 in number or order) |
| B8 | Q1 not the fewest reworded | 1 | 3 of 47,200 (0 in number or order) |
| B10 | Q1 wordings of one day only are remembered too (speed) | 1 | 1 of 49,200 (1 in number or order) |
| B11 | Q1 a line with no time | 1 | 21 of 52,000 (21 in number or order) |
| R1 | D4471 one or two figures anywhere | 5 | a reader or units break: the tests |
| B9 | Q1 also of a line that stood | 1 | 3 of 48,200 (2 in number or order) |
| C1 | Q2 off | 9 | 196 of 50,200 (196 in number or order) |
| C2 | Q2 past lines that are no look-alikes | 41 | 1051 of 40,400 (1050 in number or order) |
| C3 | Q2 only the earlier wording asked | 2 | 1 of 44,800 (1 in number or order) |
| C4 | Q2 also where it makes fewer | 3 | 57 of 41,800 (57 in number or order) |
| C5 | Q2 lets go for nothing | 1 | 5 of 38,000 (0 in number or order) |
| C6 | Q2 a wording let go only on one day | 8 | 119 of 35,600 (119 in number or order) |
| C7 | side by side: the earlier day first only | 2 | 0 of 46,600 (0 in number or order) |
| C9 | Q2 the fewest lines before the fewest let go | 1 | 0 of 38,400 (0 in number or order) |
| D1 | Q3 times kept not asked | 2 | 77 of 44,600 (0 in number or order) |
| D2 | Q3 the long way round midnight | 1 | 90 of 43,600 (0 in number or order) |
| R2 | D4471 any number that opens the line | 1 | a reader or units break: the tests |
| R3 | the point before the H | 3 | a reader or units break: the tests |
| D3 | Q3 no first with first | 7 | 128 of 58,600 (0 in number or order) |
| D4 | Q3 place of the ones that stood not asked | 1 | 5 of 59,800 (0 in number or order) |
| D5 | Q3 a time gone counts nothing | 1 | 419 of 58,200 (0 in number or order) |
| D6 | Q3 a line that must stand may go without | 1 | 0 of 62,600 (0 in number or order) |
| D7 | Q3 a line that must stand may be retimed | 7 | 396 of 61,000 (396 in number or order) |
| E1 | T1: a copy parted from its own | 16 | 3283 of 59,000 (2313 in number or order) |
| E2 | T3 off | 20 | 2221 of 56,000 (1466 in number or order) |
| E3 | T3 names from lines that stood (find 1 back) | 3 | 9 of 57,200 (8 in number or order) |
| E4 | T3 a wording of two formations joined by the first | 3 | 2 of 58,600 (1 in number or order) |
| E5 | T3 without "exactly one" | 7 | 2590 of 40,000 (1233 in number or order) |
| E6 | the most alike not asked | 29 | 4735 of 39,800 (3328 in number or order) |
| E7 | an old line passed over before a new one | 0 | 1 of 41,000 (0 in number or order) |
| R4 | nothing read as the word null | 1 | a reader or units break: the tests |
| R5 | readings keyed by the last one of a line | 3 | a reader or units break: the tests |

E7 fails no test, and is no extra piece: two steps that are equally good have to come in some order, and this is the marks' own (D3279, D3283). It moves a name now and then, never the number.

### Not run
- The project's own test runner, its build and its whole suite; no browser; no screen (nothing calls this count yet).
- Chat 560's code as merged. Days whose rows have no hidden ids, beyond the project's own tests.

### Left out, and what it costs
| Left out | Cost | How likely typed |
|---|---|---|
| 6c: two formations whose numbers read as clocks, both reworded and swapped | 2 for 3 | hardly ever: the In-time box writes `VIPER 101 0600` as `VIPER 01:01 06:00` |
| Rule 3 asked again after Q1 | one fewer, 2 in 291,654 | hardly ever |
| Q1 above six wordings | today's number, a false new order at worst | never seen |
| A line opening with a one- or two-figure frequency (`5.540 MHZ HELO`) reads as line 5 at 05:40 | may say "changed" for removed and added | rare; D4471's row accepts it |
| 1,500 identical lines, one gone: 2.2 seconds (today 0.4) | slow | hand-made data only |

---

## 6. Tests

### Expected values that change (D4303), each with the ruling that allows it
| File | Used to expect | Expects now | Ruling |
|---|---|---|---|
| `listmatch.test.ts` | a1, a2 → a2, a3: a1 is a3, crossing | a1 went, a3 came | D4470, Q2 |
| `listmatch.test.ts` | T 0600, T 0900, S → S, T 0910, T 0610: first with first | by the nearest time | D4470, Q3 |
| `listmatch.test.ts` | in a new order likeness is asked | it is not (0) | D4470, Q3 |
| `units-match.test.ts` | TANKER 0600H, 0900H, ST → ST, 0910H, 0610H: 0600H became 0910H | 0600H became 0610H, 0900H became 0910H; still 3 | D4470, Q3 |
| `units-match.test.ts` | VL 06:00, 07:00 → under RU, 07:30, 06:10: 06:00 became 07:30 | 06:00 became 06:10, 07:00 became 07:30; still 3 | D4470, Q3 |
| `units-match.test.ts` | 100 look-alikes in a new order: likeness asked 0 times, or 9,702 to 9,801 with one fewer | fewer than 1,000 | D4470, Q3 (the times say which) |
| `units-count.test.ts` | the waves' count came from the code's own reading of "left over" and "which twin stood" | from the count written from the rows (`count.ts`), which also checks the names; nothing is skipped in a new order | D4470 |
| `units-count.test.ts` | tallies of what the random days met: 334, 118, 452, 126, 283, 1100 | 308, 95, 429, 125, 292, 1034; the two crosswise tallies go, as the names are now checked whole | D4470, Q1, Q2, find 1 |

The words of `1.0900 TANKER` stay `1. TANKER`, now allowed by D4471.

### New tests (`add-units-match.txt`), each both ways, number and names
- **Q1:** his example; the same in traffic; words taken off; two lines at once; another altitude; fewer with no order in play; not at another time; not without a word kept; a mark is no word; not where the line has no time; not where it makes no fewer; not where it only ties; no excuse to leave two look-alikes over; the wording before the formation (two cases; the second is B19); takes no more lines than it needs; never takes a line that read the same; never parts two lines their formation joins; the limit of six.
- **Q2:** his example; the same in-times; two gaps; a line that passed one not like it; a look-alike dragged as it was; two wordings slip; only where the number is the same; lets go none that need not go (B20); not even where that would save a line; a line known by its formation passed another.
- **Q3:** his example; the whole number kept first; round midnight; first with first; three twin days; a line that read the same is never parted; the twin that stood is the one in its place; a line that lost its time is matched last.
- **D4471, D4314:** a frequency moved to another; nine lines and their words.
- **Find 1:** two days. **One row saved as two:** 2.
- **The gaps the readers named:** the H asked before the point (`123.0900H TANKER`); a line that is nothing read as a blank line, beside a blank one; the random test, now counted from the rows.
- **Never stops:** an empty note, an object with its own `toString`, a list of 500.

`edit-tests.mjs` holds every edit to today's test files. `count.ts` goes into the project beside `units-count.test.ts`.

---

## 7. Still his to decide

**A. A slip by the gap, with another line added above it. New order or not?**
The row says Q2 holds "only where the number is the same". Here, saying no new order is shorter.
- Earlier: `TANKER 0900, TANKER 1000`. Later: `BUS, TANKER 1000, TANKER 1100`.
- **As the row says (built so): 3.** "TANKER 0900 became TANKER 1100", "BUS added", new order.
- **The other way: 2.** "TANKER 0900 became BUS", "TANKER 1100 added". Nobody moved a line.
- My recommendation is the other way: "the same number **or fewer**". It fits his Q2 answer and what he was told about two gaps ("the shorter way to say it"). It changes one sign in the code (`===` to `<=`) and one test. It came up in about 1 count in 310 of my dense days, so it is the one here a scheduler could meet.

**B. A line stood, and its look-alike has words added. No conflict, but he may not expect it.**
- Earlier: `VL 06:00, RU 07:00`. Later: `VL 06:00 WX, RU 07:00, VL 06:00`.
- The row says lines that read the same are never parted. So: 2, "VL 06:00 WX added", new order. Q1's way would also be 2: "VL 06:00 became VL 06:00 WX", "VL 06:00 added".
- Recommendation: leave it.

**C. For the record, not worth his time: rule 3 asked once.**
- Earlier: `RU HOLD 06:10, VL 06:10`. Later: `VL 06:10 STEP, VL HOLD 06:10, RU HOLD 07:10`.
- Asked once: 3. RU HOLD 06:10 became VL HOLD 06:10 (same time, HOLD kept), VL 06:10 became RU HOLD 07:10, VL 06:10 STEP added.
- Asked again after Q1: 4, because VL would then have one line left each day.
- Recommendation: leave it.

**D. Names that read oddly though the number is right.** What is left pairs by place, so where two wordings slip side by side a line can be said to have become an unlike one.
- Earlier: `TANKER 0900, TANKER 1000, HELO 0900, HELO 1000`. Later: each an hour on.
- Said: 3. "TANKER 0900 removed", "HELO 0900 became TANKER 1100", "HELO 1100 added". The other way to say 3 is two retimed lines and a new order nobody made.
- His Q2 answer gives the first. Recommendation: leave it.

I found no two rulings in conflict. D4470's own readings differ from his bold words only in A.
