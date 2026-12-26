# [DRAFT-COUNT-HANDOVER] step 1 — the matching redesigned from his answers: the design in full (the finisher, Fable 5.2, high)

**Where everything is:** `D:/raptor-work/554/fable2/`. The three files as they would stand in the project: `final/src/listmatch.ts`, `final/src/reporting.ts`, `final/src/units.ts`; the difference against today's: `final/final.diff` (607 lines). The stopped designer's draft as I found it: `draft-kept/`. The short form of this message: `design.md`. Results: `out/` (the `z-*` files are the last runs).

**Blind:** I met nothing of the other designer's, and opened none of the folders I was told not to. I changed nothing in the project.

**"Final text"** below means the code printed in part 3. The last full round of checks (the `z-*` files) ran on exactly that text. The 23 breaks and the speed figures ran on a text that differs from it by one comment line only (I compared the two files: one line, a comment).

**What I did to the draft, judged against the rulings' rows:** I kept its shape (count as the words say; Q1 and Q2 each a second look at the whole list; Q3 by the clock; "exactly one line left" asked line by line; the reader's one decimal test). I changed five things: (1) Q3's weights were wrong as written (one rank did not outweigh the ranks below it): now there are no weights, the clock is asked one rank at a time; (2) Q3 has a last rank, so the answer is the same whichever day is called the earlier; (3) Q2's "only look-alikes passed each other" is asked without choosing which copy is which (the draft asked it of one reading and answered differently forwards and backwards on about 2 lists in 45,000); (4) Q2 says outright that every line that reads the same must stand; (5) the walk that keeps the order prefers, of two readings otherwise level, the one that knows more lines by their formation (needed by Q2, one list in about 37,000 showed it).

---

## 1. What the four rounds had in common

- Every mend went **inside** the one walk that also fixes the number, so each new rule bent the rule beside it: the formation test read a whole wording, lines that stood among them (find 1); the decimal test was a list of shapes (find 2); which look-alike is which fell out of the order of pairing (finds 3, 4).
- Look-alikes were told apart by place, or by how alike their letters are. The only thing that tells two look-alikes apart is the clock.
- His answers were not there yet, so each round guessed at Q1 to Q3 and the next reader guessed otherwise.
- The checks took part of their truth from the code's own reading ("left over", "which twin stood"), and the callers assumed every line is text (find 5).

## 2. The rule, exact enough to count by hand

### Reading one line
A line's **words** are the line without its clock times, spaces squeezed. A blank line has no words. What the app's reader (`lineClocks`, unchanged) takes for a clock is a **time** unless one of these says otherwise, asked in this order, first answer wins:
1. typed with a colon: a time, wherever it stands (`FL 06:10` is formation FL in at 06:10, D4317);
2. straight after `FL`: a level, no time (`FL 240`, `FL 240 L TURN`, D4314);
3. typed with its H or L (or whatever ending the reader takes: nothing here lists them): a time (`1.0900H TANKER`, `123.0900H TANKER`);
4. a point joins it to a figure behind it (`0900.5`), or to a figure before it (`HELO 5.540 MHZ`, `HELO ALT 1.500`, `TANKER 1.0900`): a decimal, no time. **Except** one or two figures and a point that **open** the line (nothing but spaces before them): they number the line, and question 5 is asked (`1.0900 TANKER`: line 1 at 09:00) — D4471;
5. one of the line's altitudes (`heights`, unchanged): no time;
6. anything else: a time.

The **times** of a line are those clocks, in minutes, in the order typed.

### The count of one list (old day, new day)
1. **Stood.** Lines that read exactly the same: of each reading, as many as the day with fewer copies has. They are never said.
2. **Look-alikes.** Of the rest, lines with the same words (a blank has none) are one line retimed: of each wording, as many as the day with fewer has.
3. **By formation** (in-times only). Of the rest, an old and a new line that name the same formations are one line, where **exactly one** line is left on each day that names them. Which line of a wording is the spare one is not known, so "exactly one" must hold whichever of its lines that did not stand is taken as the spare. (This only bites where lines of one wording name different formations: VIPER 101 beside VIPER 102.)
4. **Order.** If some choice of which copy is which lets every known line (1 to 3) be read top to bottom with none passing another, the list has **no new order**. Of those choices: all lines that read the same stand, then the fewest lines left over, then the changed lines most alike (as the traffic marks, D3283). Lines left over between the same two known lines pair one for one, each pair one changed line; the rest are added or removed. If no choice keeps the order: **one more for the new order**, and what is left over pairs across the whole list.
5. **The number** = known lines that read differently + left-over pairs + lines added or removed + 1 for a new order.

Then his three answers, each a second look at the whole count, never inside it:

- **Q1 (a line given other words where it stands).** A *reworded line* is an old and a new line with the same clock times (at least one), other words that share a word, neither reading the same as any line of the other day. Where a line has several such partners it goes with the most alike, and only if that one would choose it too; a tie is no pair. Count once more with **all** those pairs known first (each pair a wording of its own). That count is the answer **only where it has no new order and is smaller**. A tie stays as steps 1 to 4 say ("where it does not make fewer changes, the two tests decide").
- **Q2 (look-alikes that slipped by their gap).** Asked only where the count (after Q1) has a new order. Write each day's known lines top to bottom, each without its clock times (a line known by its formation counts as itself). Q2 holds where (a) the two days then read the same, and every line that stood sits in the same run of look-alikes on both days — so only look-alikes passed each other; (b) the reading that keeps the order (step 4's walk: every same-reading line standing, the most known lines, the fewest left over, then the most formation lines) has every same-reading line standing and as many formation lines; (c) it gives the **same number**. Then that reading is said: no new order, each look-alike that would have passed another is one removed and one added. A slip of two gaps stays a new order (it is the shorter way to say it), and so does a line retimed and dragged past a line not like it.
- **Q3 (which look-alike became which).** Only in a list that still has a new order. For each wording, all its lines at once (those that read the same among them), as many pairs as the day with fewer has; of all ways of pairing them: (1) the most that read the same; (2) then the most clock times kept as typed; (3) then the times moved least in total, first time with first time, the short way round midnight, twelve hours for a time that came or went; (4) then first with first (the squares of the places moved, added up, the least); (5) then the earlier lines. The line the clock leaves over is the one its formation may know (step 3).

Q2 moves no number. Q3 moves no number. Only Q1 does, and only downwards.

### What it took out, and what it had to add
Out: the likeness pairing of look-alikes in a new order, and its separate "twins first, then look-alikes" pass (two naming rules, now one: the clock); "three figures or more before the point" (a list of shapes, now one test); a wording standing for every formation its lines name, lines that stood among them (now line by line); `sameLines` + `pairLines` called from units.ts (now one `lineChanges`); `String(x ?? '')`.
In, because his answers ask it: Q1, Q2, Q3; `clockTimes` (the same spans the words leave out); one assignment solver (`cheapest`, 30 lines) for Q3; one last rank in the walk that keeps the order.
Honest size: listmatch.ts goes from 342 to 531 lines. The rules are not fewer than today's; they are the ones the rulings name, each standing beside the others and not inside them.

### VIPER 101, weighed again
It needs **no rule of its own**. Find 1 goes with "exactly one line left" asked line by line. What remains is only "whichever line is the spare", which is the letter of the ruling where lines of one wording name different formations. Such callsigns cannot be typed today (the In-time box rewrites `VIPER 101 0600`); see part 7 for what changes when chat 560's reader lands.

### Every pair of rules that can act on one list (his caution on mixing rules)
"Met" is how many of the 292,766 different pairs of lists in the last runs had both act (part 5). One rule always goes wholly before the other; none reaches into another.

| Pair | Which goes first, and why | One meeting, worked | Met |
|---|---|---|---|
| Stood × look-alike | Stood. A line that reads the same was not retimed. | `T 0900, T 1000` → `T 1000, T 1100`: T 1000 stood; 0900 and 1100 are the look-alikes. | 96,111 |
| Stood × formation | Stood. A line that stood is not "left" (find 1). | `VIPER 101 STEP 0500` … with a VIPER line that stood: 3, not today's 2 (part 4, find 1). | 5,261 |
| Look-alike × formation | Look-alike (D4470: words before formations). The line the wording leaves is the one its formation knows. | `VL 09:00 WX, VL 06:00 WX, RU 08:00` → `RU 08:00, VL 09:10 WX, VL 06:30 STEP`: 3. | 2,918 |
| Order kept × which copy | "Any choice of copies keeps the order" is asked before Q2 and Q3; they are asked only where none does. | `T 0900, T 1500` → `T 1510, T 0910`: 2, each retimed where it stands (no new order, though the clock alone would cross them). | every list |
| Q1 × stood | Stood. Q1 never parts lines that read the same. | `VL 0600, X` → `X, VL 0600, VL 0600 WX`: 2 (WX added, new order). | 2,288 |
| Q1 × look-alike | Q1, but only if fewer. | `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 07:30`: 2 (his example). Alone, `VL 06:00` → `VL 06:00 WX, VL 07:30` is 2 either way, so as built. | 541 |
| Q1 × formation | Q1's pairs first, formations among the rest. | `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:10 HOLD, VL 07:30`: 3 (RU by formation). | 40 |
| Q1 × Q2 | Q1. If taken, its count has no new order, so Q2 is not asked. If not, Q2 is asked of the first count. Never both. | `VL 0600, T 0900, T 1000` → `VL 0600 WX, T 1000, T 1100`: 3, no new order (Q1 makes nothing fewer; Q2 holds). | 320 |
| Q1 × Q3 | Never on one answer: Q1 only where the order is kept, Q3 only in a new order. | `VL 06:00, RU 07:00, ST 08:00` → `ST 08:00, VL 06:00 WX, RU 07:00, VL 07:30`: 3 with a new order, as built. | 7,950 (Q1 asked and not taken) |
| Q2 × Q3 | Q3 names first; Q2 is asked of the lines Q3 says are known. Where Q2 holds, the reading that keeps the order is said and Q3's names are not. | `T 0900, T 1000, T 1100` → `T 1000, T 1100, T 1200`: Q3 says 0900 became 1200 with a new order (2); Q2: 0900 removed, 1200 added (2). | 3,388 taken; 25,408 refused |
| Q2 × stood | Every same-reading line must stand in Q2's reading, else no Q2. | `T 0810, T 0710` → `T 0710, T 0810, T 0810`: two lines that read the same changed places: 2 with a new order. | 3,388 |
| Q2 × formation | Q2 gives up only look-alikes, never a formation's line. | `VL 10:10 HOLD, VL 11:10 HOLD, VL 10:10 HOLD` → `VL 11:10 HOLD, VL 12:10 HOLD, 00:50 VL IN TIME STEP`: 3, no new order. Refused: `VL HOLD 2350, VL HOLD 2250, VL HOLD 2350` → `VL HOLD 2250, VL HOLD 2350, VL WX 0050`: 2 with a new order. | 32 taken; 1,676 refused |
| Q2 × left-over pairing | Q2, then the lines it parted pair in place like any left-over lines (D3283). | `T 0900, T 1000, U 0900, U 1000` → `T 1000, T 1100, U 1000, U 1100`: 3: "T 0900 removed, U 0900 > T 1100, U 1100 added". **See part 7.** | 3,388 |
| Q3 × stood (twins) | One pairing for the whole wording; rank 1 keeps every line that reads the same. | `T 2350, T 2350, T 0600, X` → `X, T 0010, T 2350, T 0610`: 3. | 48,904 |
| Q3 × formation | Q3. The look-alike the clock leaves is the one its formation knows. | `09:10 VL IN TIME WX, 09:00 … WX, 10:00 … WX` → `09:10 VL IN TIME STEP, 10:00 … WX, FT + BM 10:10, 09:20 … WX`: 4 with a new order. | 1,790 |
| Formation × left-over pairing | Formation. | — | 3,105 |
| Reader: colon × FL | Colon. | `FL 09:10 STEP` | 1,041 clocks |
| Reader: FL × its H or L | FL. | `HELO FL 240 L TURN 1040` | 514 |
| Reader: H or L × the point | H or L. | `123.1200H TANKER`: a time | 1,883 |
| Reader: opening number × H or L, colon | Either way a time. | `2.0010H HELO`, `1.09:00` | 630; 852 |
| Reader: point before × point behind | Both say decimal. | `12.540.5` | 2,262 |

**Could two be made one, or one come out?** I looked at each. (a) Q1 cannot be folded into "take the reading that keeps the order whenever it is shorter": that breaks the ruling's own words (part 7, point 1) and does not cover Q1 in a list that keeps its order (`VL 0600, M` → `VL 0600 WX, N, VL 0730`: 3 by Q1, 4 without). (b) The "whichever line is spare" half of the formation test acts **only** on lists the rulings leave open (the break that takes it out moved no other list); it could come out if he rules those lists another way (part 7, point 3). (c) Q2's three conditions are each the ruling's own words; each one taken out is caught (part 5).

## 3. The proposed code, whole

### `raptor-port/src/engine/listmatch.ts`
The head (to the end of `match`) and the foot (`pairLines`, `pairOff`, `replaced`) are today's text, unchanged. Everything between them is replaced by this:

```ts
/* WHICH LINES OF A WAVE ARE THE SAME LINE ON BOTH DAYS (D4470), as places: where it stood, where it stands.
   HOW MANY is fixed by the words alone, before any place is looked at:
     - lines that read the same stood, of each reading as many as the day with fewer copies of it has;
     - of the rest, lines of one wording (what `worded` leaves of them) were retimed, of each wording as many as the day
       with fewer such lines left has;
     - of what is still left, and only where `formed` is given, two lines naming the same formations, where each day has
       exactly one such line left.
   WHICH COPY is which is chosen afterwards. The list keeps its order if any choice does that: of those choices the one
   with the fewest lines left over, and of those the one whose changed lines are the most alike (D3283). A new order said
   where another copy kept the old one would be a drag nobody made. Where no choice keeps the order, the clock says which
   look-alike became which (`nearest`, his Q3). His Q1 and Q2 are asked of the whole count afterwards (lineChanges). */
type Naming = (line: string) => string | null
type Timing = (line: string) => number[]
type Place = [was: number, is: number]
/* where the first list holds what the second does not, copy by copy; and those things themselves */
const beyond = (list: string[], other: string[]) => {
  const copies = [...other]
  return list.flatMap((x, i) => {
    const k = copies.indexOf(x)
    if (k >= 0) copies.splice(k, 1)
    return k < 0 ? [i] : []
  })
}
const without = (list: string[], other: string[]) => beyond(list, other).map(i => list[i])
/* How alike two lines are, each pair worked out once. One of these is handed to every count of one list, so that all ask
   one likeness and no pair is worked out twice. */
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
/* ONE FOR ONE, IN ORDER (D3283): how the lines left over between two standing lines pair. As many pairs as the shorter run
   has, and no pair crossing another. Likeness is asked only where one run is longer, to say which of its lines go without;
   where none is more alike, the first ones are taken. */
function inOrder(old: string[], live: string[], like: Like): Place[] {
  const pairs = Array.from({ length: Math.min(old.length, live.length) }, (_, k): Place => [k, k])
  if (old.length === live.length || !pairs.length) return pairs
  const likeness = old.map(x => live.map(y => like(x, y)))
  const best = likePairs(likeness)
  return best.score > pairsScore(likeness, pairs) + 1e-9 ? best.pairs : pairs
}
/* THE CHEAPEST WAY TO GIVE EVERY ROW A COLUMN OF ITS OWN, as many rows as columns (the Hungarian method; whole numbers
   only, so that "costs the same" is exact). With the answer come the prices that prove it: a way is one of the cheapest
   exactly where every pair of it costs its row's price plus its column's (`spare` is nought). `nearest` reads them to
   go on choosing among the ways that cost the same. */
function cheapest(cost: number[][]) {
  const n = cost.length
  const rowPrice: number[] = Array(n + 1).fill(0), colPrice: number[] = Array(n + 1).fill(0)
  const rowOf: number[] = Array(n + 1).fill(0), cameFrom: number[] = Array(n + 1).fill(0)
  for (let r = 1; r <= n; r++) {
    rowOf[0] = r
    const least: number[] = Array(n + 1).fill(Infinity), seen: boolean[] = Array(n + 1).fill(false)
    let c = 0
    do {
      seen[c] = true
      const row = rowOf[c]
      let step = Infinity, next = 0
      for (let k = 1; k <= n; k++) {
        if (seen[k]) continue
        const spare = cost[row - 1][k - 1] - rowPrice[row] - colPrice[k]
        if (spare < least[k]) { least[k] = spare; cameFrom[k] = c }
        if (least[k] < step) { step = least[k]; next = k }
      }
      for (let k = 0; k <= n; k++) {
        if (seen[k]) { rowPrice[rowOf[k]] += step; colPrice[k] -= step } else least[k] -= step
      }
      c = next
    } while (rowOf[c] !== 0)
    do { const back = cameFrom[c]; rowOf[c] = rowOf[back]; c = back } while (c)
  }
  const col: number[] = Array(n).fill(0)
  for (let k = 1; k <= n; k++) col[rowOf[k] - 1] = k - 1
  return { col, spare: (r: number, k: number) => cost[r][k] - rowPrice[r + 1] - colPrice[k + 1] }
}
/* WHICH LOOK-ALIKE BECAME WHICH where the list is in a new order whatever is taken (his Q3, D4470). All the lines of one
   wording at once, those that read the same among them, so that a twin never turns its look-alikes round. Of all the
   ways of putting the lines of the two days together, as many pairs as the day with fewer has:
     1. the most lines that read the same together;
     2. then the most clock times kept as they were (SQ 322 1000 became SQ 322 1010, not SQ 321 0900 became it);
     3. then the times moved least in total, the short way round midnight, first time with first time; a time that came
        or went counts as far as a time can move, twelve hours;
     4. then first with first: the lines moved least from their own order (the squares of the places moved, added up);
     5. then the earlier lines (of two equal lines as far from it, the one higher up).
   One rank at a time: the cheapest ways by the first, of those the cheapest by the next. So no rank is weighed against
   another, and the answer is the same whichever day is called the earlier. */
function nearest(old: string[], live: string[], timed: Timing): Place[] {
  const size = Math.max(old.length, live.length)
  if (!old.length || !live.length) return []
  const timesA = old.map(timed), timesB = live.map(timed)
  const most = Math.max(...timesA.map(t => t.length), ...timesB.map(t => t.length))
  // two lines put together; a line that goes without (the longer day's) costs nothing, nor do two that read the same
  const pair = (i: number, j: number) => i < old.length && j < live.length
  const changed = (i: number, j: number) => pair(i, j) && old[i] !== live[j]
  const lost = (x: number[], y: number[]) => {
    const rest = [...y]
    let kept = 0
    for (const t of x) {
      const k = rest.indexOf(t)
      if (k >= 0) { rest.splice(k, 1); kept++ }
    }
    return most - kept
  }
  const moved = (x: number[], y: number[]) => {
    let far = 720 * Math.abs(x.length - y.length)
    for (let k = 0; k < Math.min(x.length, y.length); k++) far += Math.min(Math.abs(x[k] - y[k]), 1440 - Math.abs(x[k] - y[k]))
    return far
  }
  const ranks: ((i: number, j: number) => number)[] = [
    (i, j) => changed(i, j) ? 1 : 0,
    (i, j) => changed(i, j) ? lost(timesA[i], timesB[j]) : 0,
    (i, j) => changed(i, j) ? moved(timesA[i], timesB[j]) : 0,
    (i, j) => pair(i, j) ? (i - j) * (i - j) : 0,
    (i, j) => pair(i, j) ? (i + j) * (i + j) : 0,
  ]
  let open = Array.from({ length: size }, () => Array<boolean>(size).fill(true)), col: number[] = []
  for (const rank of ranks) {
    const cost = open.map((row, i) => row.map((_, j) => rank(i, j)))
    // A pair that is in none of the ways still open is priced out: at more than any whole way can cost.
    const OUT = size * cost.reduce((top, row) => Math.max(top, ...row), 0) + 1
    const found = cheapest(cost.map((row, i) => row.map((price, j) => open[i][j] ? price : OUT)))
    col = found.col
    open = open.map((row, i) => row.map((is, j) => is && found.spare(i, j) === 0))
  }
  return old.flatMap((_, i): Place[] => col[i] < live.length ? [[i, col[i]]] : [])
}
/* What the words say of two lists, for one count of them (lineChanges below makes up to two):
     kept      the best reading that keeps the order: every line that reads the same stands if they all can, then as many
               other lines are known as can be without one passing another;
     stand     every line that reads the same stands in it (they cannot where two of them changed places);
     whole     it also knows every other line that can be known, so the list has no new order;
     anywhere  every known line, for a list in a new order.
   `reworded` are pairs already known as one line reworded where it stands (his Q1): each is a wording of its own. */
function known(a: string[], b: string[], worded: [Naming, Naming], formed: [Naming, Naming] | undefined, like: Like,
  timed: Timing, reworded: Place[] = []) {
  // A line without a wording goes by its reading: it can stand, and is never a line that was retimed.
  const wordings = (lines: string[], name: Naming, side: 0 | 1) => lines.map((x, i) => {
    const pair = reworded.findIndex(p => p[side] === i), words = name(x)
    return pair >= 0 ? 'pair ' + pair : words === null ? 'line ' + x : 'words ' + words
  })
  const wordsA = wordings(a, worded[0], 0), wordsB = wordings(b, worded[1], 1)
  const over = [without(wordsA, wordsB), without(wordsB, wordsA)]
  // BY FORMATION (D4470): "exactly one line left" is asked of the lines that did not stand and were not retimed, line by
  // line. Of a wording with lines to spare, any of its lines that did not stand may be the one left over, so a formation
  // has one line left only where that is so WHICHEVER of them is taken: the fewest and the most lines that can be left
  // naming it are both one, on each day. (The two differ only where lines of one wording name different formations: a
  // callsign whose number reads as a clock, VIPER 101 beside VIPER 102.)
  const formedA: (string | null)[] = a.map(() => null), formedB: (string | null)[] = b.map(() => null)
  let single = 0
  if (formed) {
    const left = (spare: string[], wording: string[], lines: string[], other: string[], name: Naming, out: (string | null)[]) => {
      const loose = beyond(lines, other), least = new Map<string, number>(), most = new Map<string, number>()
      for (const words of new Set(spare)) {
        const copies = spare.filter(x => x === words).length, mine = loose.filter(i => wording[i] === words).map(i => lines[i])
        // either of two lines that read the same may be the one that did not stand
        lines.forEach((x, i) => { if (wording[i] === words && mine.includes(x)) out[i] = name(x) })
        for (const key of new Set(mine.map(name))) {
          if (key === null) continue
          const naming = mine.filter(x => name(x) === key).length
          least.set(key, (least.get(key) ?? 0) + Math.max(0, copies - (mine.length - naming)))
          most.set(key, (most.get(key) ?? 0) + Math.min(copies, naming))
        }
      }
      return (key: string | null) => key !== null && least.get(key) === 1 && most.get(key) === 1
    }
    const old = left(over[0], wordsA, a, b, formed[0], formedA), live = left(over[1], wordsB, b, a, formed[1], formedB)
    const one = (key: string | null) => old(key) && live(key)
    single = new Set(formedA.filter(one)).size
    formedA.forEach((key, i) => { if (!one(key)) formedA[i] = null })
    formedB.forEach((key, j) => { if (!one(key)) formedB[j] = null })
  }
  const stood = (i: number, j: number) => a[i] === b[j]
  const retimed = (i: number, j: number) => wordsA[i] === wordsB[j]
  const reformed = (i: number, j: number) => formedA[i] !== null && formedA[i] === formedB[j]
  const allStood = a.length - beyond(a, b).length, all = a.length - over[0].length + single

  // The best way down both lists without crossing, scored as the lineup of the traffic marks is, but with ranks: a line
  // that stood outweighs every line known again, that outweighs every line left over, and of two ways still level the one
  // that knows more lines by their formation (a look-alike has others like it, a formation's line has none: his Q2 gives
  // up only look-alikes). The lineup knows only words that are equal or not, and the marks read it, so it is not the place
  // for a second rank.
  const n = a.length, m = b.length, LEFT = Math.min(n, m) + 1, KNOWN = (n + m + 1) * LEFT, STOOD = KNOWN * (n + m + 1)
  const score = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === n ? j - m : i - n) * LEFT))
  const joined = (i: number, j: number) => score[i + 1][j + 1] +
    (stood(i, j) ? STOOD : retimed(i, j) ? KNOWN : reformed(i, j) ? KNOWN + 1 : -Infinity)
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
    score[i][j] = Math.max(joined(i, j), score[i + 1][j + 1] - LEFT, score[i][j + 1] - LEFT, score[i + 1][j] - LEFT)
  }
  // The steps out of a cell that keep the best score, in the lineup's own order of preference: a known line, two left-over
  // lines side by side, a new line passed over, an old one. A step names a line as changed where it takes a known line that
  // reads differently or two left-over ones.
  type Step = { down: 0 | 1, across: 0 | 1, known: boolean, changed: boolean }
  const steps = (i: number, j: number): Step[] => {
    const out: Step[] = []
    if (score[i][j] === joined(i, j)) out.push({ down: 1, across: 1, known: true, changed: !stood(i, j) })
    if (score[i][j] === score[i + 1][j + 1] - LEFT) out.push({ down: 1, across: 1, known: false, changed: true })
    if (score[i][j] === score[i][j + 1] - LEFT) out.push({ down: 0, across: 1, known: false, changed: false })
    if (score[i][j] === score[i + 1][j] - LEFT) out.push({ down: 1, across: 0, known: false, changed: false })
    return out
  }
  // WHICH OF THE WAYS THAT GIVE THE NUMBER. The score above is the number and nothing else, and several ways can share it:
  // which of two copies was retimed, which of them was left over. Of those ways the one whose changed lines are the most
  // alike is taken: a known line with its earlier reading, a left-over line with the one beside it. That is how the traffic
  // marks settle it (D3283, D3336). Only cells on a best way are looked at, and only where there is more than one way, so a
  // list with one works out no likeness here.
  const on = score.map(row => row.map(() => false))
  let open = false
  on[0][0] = true
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (on[i][j]) {
    const out = steps(i, j)
    if (out.length > 1) open = true
    for (const { down, across } of out) on[i + down][j + across] = true
  }
  // How alike the changed lines still to come are, from each such cell to the end of the lists.
  const worth = open ? score.map(row => row.map(() => 0)) : []
  const gain = (i: number, j: number, { down, across, changed }: Step) =>
    (changed ? like(a[i], b[j]) : 0) + worth[i + down][j + across]
  if (open) for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) if (on[i][j]) {
    worth[i][j] = Math.max(...steps(i, j).map(step => gain(i, j, step)))
  }
  const kept: Place[] = []
  for (let i = 0, j = 0; i < n && j < m;) {
    const out = steps(i, j)
    let pick = out[0]
    if (open && out.length > 1) {
      let best = -Infinity
      // Only a better way is taken over an earlier step, never one just as good.
      for (const step of out) {
        const value = gain(i, j, step)
        if (value > best + 1e-9) { best = value; pick = step }
      }
    }
    if (pick.known) kept.push([i, j])
    i += pick.down
    j += pick.across
  }
  const allStand = kept.filter(([i, j]) => stood(i, j)).length === allStood

  // No choice keeps the order. The number is then the same for every one of them, but the lines named are not: each
  // wording's lines are told apart by the clock (`nearest`). By formation there is one line each day and nothing to choose.
  // Given as before: the lines that stood, then the retimed ones, then those known by formation, each in the old order.
  const anywhere = (): Place[] => {
    const byWording = new Map<string, [number[], number[]]>()
    const linesOf = (words: string) => {
      let lines = byWording.get(words)
      if (!lines) byWording.set(words, lines = [[], []])
      return lines
    }
    wordsA.forEach((words, i) => linesOf(words)[0].push(i))
    wordsB.forEach((words, j) => linesOf(words)[1].push(j))
    const taken: Place[] = []
    for (const [old, live] of byWording.values()) {
      for (const [x, y] of nearest(old.map(i => a[i]), live.map(j => b[j]), timed)) taken.push([old[x], live[y]])
    }
    taken.sort((x, y) => +!stood(...x) - +!stood(...y) || x[0] - y[0])
    const goneA = new Set(taken.map(p => p[0])), goneB = new Set(taken.map(p => p[1]))
    a.forEach((_, i) => {
      if (goneA.has(i)) return
      const j = b.findIndex((_, j) => !goneB.has(j) && reformed(i, j))
      if (j < 0) return
      taken.push([i, j])
      goneB.add(j)
    })
    return taken
  }
  return { kept, stand: allStand, whole: allStand && kept.length === all, anywhere }
}
/* The places alone, as the tests of the matching ask them: the reading that keeps the order where there is one, else every
   known line. */
export function sameLines(a: string[], b: string[], worded: [Naming, Naming], formed?: [Naming, Naming],
  like: Like = () => 0, timed: Timing = () => []): Place[] {
  const { kept, whole, anywhere } = known(a, b, worded, formed, like, timed)
  return whole ? kept : anywhere()
}

/* A LINE REWORDED WHERE IT STANDS (his Q1, D4470): an earlier and a later line with the same clock times, at least one,
   whose words differ and share a word. Neither reads the same as any line of the other day, since such a line stands. Where
   a line has several such lines to go with, it goes with the one most alike, and only where that one would go with it too:
   nothing here chooses between two that are as alike. Whether the two also kept their place is asked by the count itself
   (lineChanges). */
function rewordedLines(a: string[], b: string[], worded: [Naming, Naming], timed: Timing, like: Like): Place[] {
  const read = (lines: string[], name: Naming, other: string[]) => lines.map(x => {
    const words = name(x), times = words === null || other.includes(x) ? [] : timed(x)
    return words === null || !times.length ? null : { words, parts: words.split(' ').filter(Boolean), times: times.join() }
  })
  const old = read(a, worded[0], b), live = read(b, worded[1], a)
  const may = (i: number, j: number) => {
    const x = old[i], y = live[j]
    return !!x && !!y && x.times === y.times && x.words !== y.words && x.parts.some(word => y.parts.includes(word))
  }
  // the one most alike of those it may go with; none where two are as alike, or there is none
  const most = (count: number, fits: (k: number) => boolean, likeness: (k: number) => number) => {
    let top = -Infinity, at = -1
    for (let k = 0; k < count; k++) {
      if (!fits(k)) continue
      const value = likeness(k)
      if (value > top + 1e-9) { top = value; at = k } else if (value > top - 1e-9) at = -1
    }
    return at
  }
  const pairs: Place[] = []
  old.forEach((x, i) => {
    if (!x) return
    const j = most(b.length, k => may(i, k), k => like(a[i], b[k]))
    if (j >= 0 && most(a.length, k => may(k, j), k => like(a[k], b[j])) === i) pairs.push([i, j])
  })
  return pairs
}
/* THE CHANGES TO ONE LIST OF A WAVE'S LINES (D4309, D4470): the lines as pairLines gives them, and whether the list was put
   in a new order. Counted as the words say (`known`), with his two answers on top. Each is a second look at the whole
   list, set beside the first, so neither can bend the count from inside:
     Q1. Counted once more with every reworded line taken as that line, ahead of the two tests. That count is the answer
         only where the list then keeps its order (the line is at its old place) and the changes are fewer.
     Q2. Where the count has a new order, and only look-alikes passed each other: the reading that keeps the order, in
         which a line that would have passed another is one removed and one added. It is the answer only where every line
         that reads the same stands in it, it still knows every line known by its formation, and the changes are as many.
         A slip of two gaps stays a new order, the shorter way to say it; so does a line retimed and dragged past a line
         not like it.
   So the number is the count as the words say, or Q1's smaller one. Q2 moves no number, and Q3 (`nearest`) names lines
   only in a list that has a new order when all this is done. */
export function lineChanges(a: Entry[], b: Entry[], worded: [Naming, Naming], formed: [Naming, Naming] | undefined, timed: Timing) {
  const like = remembered()
  const from = a.map(x => x.word), to = b.map(x => x.word)
  const size = (count: { reordered: boolean, lines: unknown[] }) => count.lines.length + (count.reordered ? 1 : 0)
  const first = known(from, to, worded, formed, like, timed)
  const same = first.whole ? first.kept : first.anywhere()
  const built = pairLines(a, b, same, like)
  const said = rewordedLines(from, to, worded, timed, like)
  if (said.length) {
    const second = known(from, to, worded, formed, like, timed, said)
    const again = second.whole ? pairLines(a, b, second.kept, like) : built
    if (!again.reordered && size(again) < size(built)) return again
  }
  if (first.whole || !first.stand) return built
  // ONLY LOOK-ALIKES PASSED EACH OTHER? Asked of the known lines without choosing which copy is which, as nothing but the
  // clock tells look-alikes apart. Each day's known lines in their order, each read without its clock times (one known by
  // its formation is itself), fall into runs of one wording. No line passed a line of another wording where both days
  // read the same that way, and every line that stood is in the same run on both days.
  const wordsA = from.map(worded[0]), wordsB = to.map(worded[1])
  const runs = (day: 0 | 1) => {
    const lines = same.map(([i, j], k) => ({ at: day ? j : i, text: day ? to[j] : from[i],
      words: wordsA[i] === wordsB[j] ? 'words ' + wordsA[i] : 'line ' + k })).sort((x, y) => x.at - y.at)
    let run = 0
    const texts = new Map<string, number>()
    lines.forEach((line, k) => {
      if (k && line.words !== lines[k - 1].words) run++
      const key = run + '\n' + line.text
      texts.set(key, (texts.get(key) ?? 0) + 1)
    })
    return { read: lines.map(line => line.words).join('\n'), texts }
  }
  const old = runs(0), live = runs(1)
  let stoodInRun = 0
  for (const [key, copies] of old.texts) stoodInRun += Math.min(copies, live.texts.get(key) ?? 0)
  if (old.read !== live.read || stoodInRun !== same.filter(([i, j]) => from[i] === to[j]).length) return built
  const byFormation = (places: Place[]) => places.filter(([i, j]) => wordsA[i] !== wordsB[j]).length
  if (byFormation(first.kept) !== byFormation(same)) return built
  const parted = pairLines(a, b, first.kept, like)
  return !parted.reordered && size(parted) === size(built) ? parted : built
}
```

(`inOrder`, `remembered` and the walk in `known` from "The steps out of a cell" to the end of the loop are today's text; they are printed so the block is whole. `pairLines` keeps its place after this block, unchanged.)

### `raptor-port/src/engine/reporting.ts`
In the comment above `clocklessWords`: `(D4313)` becomes `(D4470)`, item 4 and the comment's last lines become those below, and the function is replaced by the three below. Nothing else in the file changes (`lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines`, `heights` untouched).

```ts
     4. a point joins it to a digit behind it, or to a digit before it: a decimal, no time (123.450 MHz, 121.5,
        HELO 5.540 MHZ). Only a number that opens the line is the line's own (D4471): one or two figures with nothing
        but spaces before them, and what stands behind their point is asked the next question (1.0900 TANKER);
     5. it is one of the line's altitudes (heights, above): no time;
     6. anything else: a time. A number with no mark is no altitude (D4314), so BLOCK 150-200 is read as the reader
        above reads it, and so are a heading and a squawk: each would need a list of words nobody sees.
   Which figures are a clock, and where one ends (its H or L, or whatever the reader comes to take), is the reader's
   alone to say: nothing here lists them a second time. */
function clockSpans(s:string):LineClock[]{
  if(!/\d\d/.test(s))return [];   // no time is written without two figures together
  const high=heights(s);
  return lineClocks(s).filter(({at,end,min,suf})=>{
    if(min==null)return false;
    if(s.slice(at,end).includes(':'))return true;
    const before=s.slice(0,at);
    if(/(^|[^A-Za-z0-9])FL\s*$/i.test(before))return false;
    if(suf)return true;
    if(/\d\.$/.test(before)&&!/^\s*\d{1,2}\.$/.test(before))return false;
    return !(/^\.\d/.test(s.slice(end))||high.some(([from,to])=>from<=at&&end<=to));
  });
}
export function clocklessWords(s:string):string{
  return clockSpans(s).reduceRight((x,{at,end})=>x.slice(0,at)+x.slice(end),s).split(/\s+/).filter(Boolean).join(' ');
}
/* THE CLOCK TIMES THOSE WORDS LEAVE OUT, in minutes, in the order typed (D4470): they say that a reworded line kept its
   time (Q1), and which of several look-alike lines became which (Q3). */
export function clockTimes(s:string):number[]{return clockSpans(s).map(c=>c.min as number);}
```

### `raptor-port/src/engine/units.ts`
Imports: `import { lineChanges, match, pairLines, pairOff, replaced, type Entry } from './listmatch'` and `import { clockTimes, clocklessWords, parseReportingLines } from './reporting'`. Then four places:

```ts
// What a line that is no text reads as (hand-made data): its figures, nothing as a blank line, and a thing that cannot
// be read as text at all as it is stored. So whatever the stored comparison takes, the count takes too.
const typed = (x: unknown): string => {
  if (typeof x === 'string') return x
  if (x === null || x === undefined) return ''
  try { return String(x) } catch { return JSON.stringify(x) ?? '' }
}
```
In `formationsNamed`, in place of the `const named = new Map(parseReportingLines(...).map(...))` statement:
```ts
  // The reader may give one typed line more than one reading (a line naming two formations, each with its own time). They
  // are one line here, so they are joined by the line's place in the list, never by its text.
  const said = lines.map(() => new Set<string>())
  for (const { index, targets } of parseReportingLines({ ...wave, intimes: lines })) for (const cs of targets) said[index]?.add(callsign(cs))
  const named = new Map(lines.map((line, i) => {
    const names = rows.filter(r => said[i].has(r.cs)).map(r => r.name)
    return [line, names.length ? JSON.stringify(names.sort()) : null]
  }))
```
In `waveLines`: `return (Array.isArray(list) ? list : [list]).map(typed)` in `texts`, and in place of the `like` / `sameLines` / `pairLines` lines:
```ts
  const { reordered, lines } = lineChanges(a, b, [worded, worded],
    addr.startsWith('it:') ? [formationsNamed(was, is, from), formationsNamed(is, was, to)] : undefined, clockTimes)
```
In `writtenNotes`: `id: n?.rid` (was `n.rid`). The comments' `D4313` become `D4470`.

## 4. The cases (said both ways in every row; "today" is today's code)

**His examples first**

| Ruling | Old → new | Told to him | Final | Today |
|---|---|---|---|---|
| D4470, first | ST dragged to the top, VL and RU retimed | 3 | 3: VL 06:00>06:10, RU 07:00>06:50, new order | 3 |
| D4470, second | VL and RU deleted, BM and HK typed under ST | 4 | 4 | 4 |
| D4470 Q1 | `VL 06:00, RU 07:00` → `VL 06:00 WX, RU 07:00, VL 07:30` | 2 | 2: VL 06:00 > VL 06:00 WX; VL 07:30 added | 3 with a new order |
| D4470 Q2 | `TANKER 0900, 1000, 1100` → `1000, 1100, 1200` | 2 | 2: 0900 removed, 1200 added, no new order | 2, but said as a new order |
| D4470 Q2, told | a slip of two gaps | new order stays | 3 with a new order | 3 |
| D4470 Q3 | `TANKER 0600, 0700, 0800, HELO` → `HELO, TANKER 0810, 0610, 0710` | 4, each ten minutes later | 4: 0600>0610, 0700>0710, 0800>0810, new order | 4, named 0600>0810, 0700>0610, 0800>0710 |
| D4470 Q3 reading | `SQ 321 0900, SQ 322 1000, ST` → `ST, SQ 322 1010, SQ 355 1100` | SQ 322 1000 became SQ 322 1010 | 3, so named | 3, named SQ 321 0900 > SQ 322 1010 |
| D4471 | `1.0900 TANKER, 2.1000 HELO` retimed, in a new order | 3 | 3 | 3 |
| D4471 | `HELO 5.540 MHZ, JET 6.630 MHZ` → `5.550`, `6.640`, in a new order | 4 (other lines) | 4 | 3 with a new order |
| D4314 | `HELO 500 FT 0900H` moved and retimed | 2 | 2 | 2 |
| D4314 | deleted, `HELO 600 FT 0900H` typed elsewhere | 2 | 2 | 2 |
| D4309 | the last of three dragged to the top, RU retimed | 2 | 2 | 2 |
| D3283 card C | HELO removed, the TANKER under it retimed | 2 | 2 | 2 |
| D3336 card K | HELO removed, the first of two equal TANKERs retimed | 2 | 2 | 2 |

**The five finds**

| Find | Case | Asked | Final | Today |
|---|---|---|---|---|
| 1 | a VIPER line that stood beside `VIPER 101 STEP 0500` → `VIPER 101 BRIEF 0510`, `VIPER 102 0700` gone, a line dragged | 3 | 3 | 2 |
| 1b | the same, nothing dragged | 3 | 3 | 2 |
| 1c | the rulings reader's case | 4 | 4 | 3 |
| 1d | F6 as it was given | 4 | 4 | 4 |
| 1e | X, VIPER 102 0700, VIPER 101 0600 there before | 3 | 3 | 2 |
| 2 | `HELO 5.540 MHZ` (a frequency further in) | 4 | 4 | 3 |
| 2b | `HELO ALT 1.500` | 4 | 4 | 3 |
| 3a | a twin that stood, its look-alikes not crosswise | 3, 0600H>0710H, 0610H>0730H | so | 3, crosswise |
| 3b | the same in in-times | 3, VL 06:00>06:10, 07:00>07:10 | so | 3, crosswise |
| 3c | the first retimed to the very time of the third | 3 | 3: T 0600>0800, T 0700>0710 | 3, T 0600>0710 |
| 4a | SQ 321 / 322 | 3 | 3, SQ 322 1000 > SQ 322 1010 | 3, wrong line |
| 4b | T 0600, 0700, 0800 slipped, one line dragged | 4 | 4, each ten minutes later | 4, crosswise |
| 4c | F1 as it was given | 3 | 3 | 3 |
| 4d | round midnight: T 2300>2320, T 2350>0010 | 3 | 3 | 3 |
| 5a | a day note that is nothing | 1 | 1 | stops |
| 5b, 5c | a line with its own `toString`, traffic and in-times | 2 | 2 | stops |

**Beside them** (all run): Q1 not in place: 3 as built. Q1 in a list that kept its order (`VL 0600, M` → `VL 0600 WX, N, VL 0730`): 3, today 4. Q1 a tie: as built. Q1 never parts lines that read the same: 2. Q1 for traffic (`TANKER 0900H` → `TANKER 0900H HOLD`, `TANKER 1100H` added): 2, today 3. Q2 only for look-alikes (a HELO retimed and dragged): 2 with a new order. Look-alikes swapped, nothing retimed: 1, the new order. A slip of one gap and a HELO dragged: 2 with a new order. Two look-alikes swapped and retimed, nothing else: 2, each in its place. One old line made into two (chat 560's rows): `VL 0900 RU 1000` → `VL 0900`, `RU 1000`: **2**, one changed and one added, no new order. Nine more with the lines and the order flag asked, for the parts random days seldom reach (`cases-rare.ts`): all as asked.

**The words** (final / today): `HELO 5.540 MHZ` → `HELO 5.540 MHZ` / `HELO 5. MHZ`; `1.0900 TANKER` → `1. TANKER` / same; `12.0900 TANKER` → `12. TANKER` / same; `123.0900 TANKER` stays / same; `123.0900H TANKER` → `123. TANKER` / same; `TANKER 1.0900` stays / `TANKER 1.`; `HELO 1.500 NM` stays / `HELO 1. NM`; `HF 6.730` stays / `HF 6.`; `MACH 0.850` stays / `MACH 0.`; `1.0900 TANKER 2.1000 HELO` → `1. TANKER 2.1000 HELO` / `1. TANKER 2. HELO`; `5.540 MHZ HELO` → `5. MHZ HELO` / same (see part 7); `TOWER 123.450 0900` → `TOWER 123.450` / same; `0900.5 X` stays / same.

## 5. What I ran, what I did not, what is left out

### Ran and saw, on the final text
- **My own count against the prototype.** `own.ts` and `own2.ts` try every way of saying which line is which, from the rulings' rows; they share no walk, weight or tie rule with the code (they import only the project's two unchanged readers). Six kinds of days (mixed; twins; VIPER 101/102; numbers and decimals; heights; mixed to 7 lines), 50 s each, both ways: **292,766 different pairs of lists, no fault** (and 242,516 more on the text before the one comment changed). Held on each: the number; the same number and order flag backwards; a new order said exactly where my count says one; the lines said are an allowed reading; in a new order the look-alikes named are a best way rank by rank, every way tried; every line stood or is said once; unitsOf says what the list alone says; the traffic lines coloured by the app's marks are the lines named (112,450 lists that keep their order, 0 differences).
  In those lists: Q1 taken 2,476; Q2 taken 3,388; a new order 69,276; Q3 had look-alikes to choose among 54,622; by formation 7,541. The meetings of each pair of rules are in the table in part 2.
- **Longer lists** (my own count stops at seven lines): 13,112 pairs up to 62 lines: the same number and order flag both ways, every line once, the marks. No fault.
- **Where none of the points can act** (no two lines of a wording, no reworded pair, nothing the readers read differently): 14,298 lists, said exactly as today's code says them.
- **Hand-made data:** 41,628 pairs of days with lines, callsigns and notes that are no text: the count never stops, never nothing beside a stored change, the same number backwards. Today's code stops on 23,580 of them.
- **The reader alone:** 1,443,044 different lines (the day-maker's and lines thrown together from the pieces a reader stumbles on). 21,463 read otherwise than today: every one has one or two figures and a point, further in, before a clock (find 2). Nothing else differs.
- **The whole against today's code:** 464,460 different pairs: 398,455 said the same; 50,732 today stops (find 5); **15,273 said otherwise, each put to a point by a test of its own, 0 not explained**: Q1 3,216; Q2 4,234; Q3 5,412 (and 88 more where the other naming also changes which left-over lines are said side by side); Q1 or Q2 together with Q3 530; find 2 1,465; find 1 22, and 22 more where lines of one wording name different formations; several points on one list 284. Units that are no line of these lists: never different.
- **Broken on purpose, 23 ways** (`variants.mjs`, `breaks.sh`): 22 caught. Q1 out (hand cases, and the number in every run); Q1 on a tie; Q1 with a new order; Q2 out; Q2 without each of its conditions (the two seldom-reached ones by a hand case each and by the VIPER or numbers days); the last rank of the walk (a hand case); Q3 without the clock and without each of its five ranks; the long way round midnight; a line that stood counting against "exactly one" (hand cases at once, random days in 50 s runs); today's decimal test; a number that opens the line read as a decimal; `String` for `typed`; `n.rid`. **The 23rd** (dropping "the fewest" from "whichever line is spare") changed only lists the rulings leave open: so that half of the formation test acts nowhere else.
- **Speed, 100 lines:** 5 to 17 ms a list (today 2 to 10): 99 look-alikes shuffled and retimed 13 ms; one fewer on one day 17 ms; 99 that slipped one gap (Q2) 16 ms; 99 reworded where they stand (Q1) 17 ms; 99 equal lines 11 ms.
- **The project's four test files**, copied with only their imports turned, in plain Node through a stand-in for vitest: listmatch 13 pass / 3 fail; units-match 412 / 4; units-count 8 / 3; units 120 / 0. The ten are in part 6. Today's code through the same stand-in: all pass.
- **Chat 560's reader** (its `reporting.ts`, read only, with this design's reader of words put in unchanged): `TANKER 0900HR`, `0900HRS TANKER`, `TANKER 0900 HRS HOLD`, `1.0900HRS TANKER` all lose the clock with its ending; `FL 240 HRS` stays a level; its reader gives `VL 0900 RU 1000` as two readings with one index, and the join by index takes both.

### Did not run
- No project test suite, build or browser, as ordered. The stand-in for vitest is not vitest.
- My own count on lists longer than seven lines (it tries every way). Longer lists have the weaker checks above.
- Nothing on the screens: the count's lines beside the marks were compared through the marks' own function, not by eye.
- Q3 and Q2 with more than two clock times a line: only what the day-maker types (two at most) and two hand cases.

### What I assume, not saw
- That the builder's file has the same head and foot of listmatch.ts as today's `main` of that branch (I built from the worktree as it stood).
- That chat 560's branch lands its reader without `clocklessWords`: on that branch the function is absent, so the two changes to reporting.ts must be joined by hand.

### Changes I made to the checks while finishing (so a reader can judge them)
Where my own count and the prototype disagreed I decided each from D4470's row, five times: (1) my count allowed Q1 on a tie: tightened to "fewer" (the row: "where it does not make fewer changes, the two tests decide"); (2) Q2's "the number without the new order" is the best reading that keeps the order, not any reading: tightened, and it then found a real fault in my prototype, mended; (3) in Q2's reading which copy stands is free, as in any list that keeps its order: loosened; (4) "only look-alikes passed each other" holds if **some** naming of equal copies has it: loosened, three small classes stay counted below; (5) the runner now holds Q1 to the design's own statement written apart (before that a missing Q1 could hide in the "left out" class; the break "Q1 out" showed it).

### Left out on purpose, and what it costs
1. **One of two identical lines reworded where it stands, and a look-alike of the old words added elsewhere** (`T 0800, T 0800, X` → `T 0800 HOLD, T 0800, X, T 1000`): 3 with a new order where a person would say 2. Q1 never takes a line that reads the same as a line of the other day, and both twins do. 496 of 292,766 lists, in days made to hold twins. A scheduler: seldom (two identical lines, one reworded, and a third typed in the same edit).
2. **Q2 hangs on which equal copy is which**, in 14 of 292,766 lists (4 + 2 + 8): the number is the same either way; only "new order" against "one removed, one added" differs. Same answer both ways in all of them.
3. **Lines of one wording naming different formations** (VIPER 101 beside VIPER 102): 700 of 52,068 lists in the VIPER days, 6 of them counted otherwise than one reading of the letter would. Not typeable today.
4. Every other line of the comparison with today is a point of the brief.

## 6. The tests

### Expected values that change, each with the ruling that allows it (D4303)
1. `listmatch.test.ts`, "which copy, where the number does not say…": `like(['T 0900','T 1000','S'], ['S','T 1010'])` expected `[[2,0],[1,1]]`. With no clock handed in it is now `[[2,0],[0,1]]`; with the clock handed in (`sameLines(a, b, [letter, letter], undefined, lineup.alike, clockTimes)`) it is `[[2,0],[1,1]]` again. **Was:** likeness names the look-alike in a new order. **Now:** the clock does. D4470 Q3.
2. Same file, "a likeness is asked only where there is a choice": `asked(['a1','a2','c1'], ['c1','a3'])` was more than 0, now 0. D4470 Q3.
3. Same file, "in a new order the lines of one wording are taken one for one in their own order": `['T 0600','T 0610','T 0900','S']` → `['S','T 0710','T 0910']` was `[[3,0],[1,1],[2,2]]`: without a clock now `[[3,0],[0,1],[1,2]]` (and backwards `[[0,3],[1,0],[2,1]]`); with the clock `[[3,0],[1,1],[2,2]]` and `[[0,3],[1,1],[2,2]]` as before. And **with the clock** `['T 0600','T 0900','S']` → `['S','T 0910','T 0610']` is `[[2,0],[0,2],[1,1]]`, where the test's comment says "nobody swapped two TANKERs": **was** first with first, **now** the nearest time. D4470 Q3. I would split the test in two: without a clock (first with first, rank 4) and with one.
4. `units-match.test.ts`, row "two look-alike lines swapped and retimed read as each retimed in its place, with a line dragged above them: 3": the number stays 3; **was** `TANKER 0600H > 0910H`, `0900H > 0610H`; **now** `0600H > 0610H`, `0900H > 0910H`. D4470 Q3. The title must change. (The row after it, nothing dragged, stays 2, each in its place.)
5. Same file, "the same for in-times: 3": **was** `VL 06:00 > VL 07:30`, `VL 07:00 > VL 06:10`; **now** `VL 06:00 > VL 06:10`, `VL 07:00 > VL 07:30`. D4470 Q3.
6. Same file, "100 lines a list: no pair of lines has its likeness worked out twice, nor any where there is no choice": `{ said: 100, asked: 0 }` both ways becomes `{ said: 100, asked: 20 }` (measured). The 20 are the lineup's own asks among runs of equal length, now that the look-alikes are named by the clock and cross. D4470 Q3. I would hold "at most 100".
7. Same file, "100 lines of one wording in a new order…": the two `asked: 0` become 20 as above; with one fewer on one day `asked` **was** more than 99×98−1 (9,702 measured), **now** 126 (measured): the clock, not likeness, says which line goes without. D4470 Q3. The title's "each pair once where not" goes.
8–10. `units-count.test.ts`, the three random tests ("random days agree with a count written apart…", "…formations share a callsign…", "…heights with signs, formations called FL and VIPER 101…"): they fail on "a new order said or missed" because the count written apart in that file is the old rule: it has no Q1 and no Q2. Their recorded tallies (`'a new order': 1100` and the rest) will move too: the builder records the new ones from a run it watched and says which answer moved each. D4470 Q1, Q2.

No test now expects the opposite number for a case told to him. `1.0900 TANKER` and the other rows of the words table in that file pass unchanged.

### New tests
- Q1: his example (2, with the two lines named); a tie stays as built; not in its place; never parts lines that read the same; traffic; a list that kept its order (3 where today 4); the twin case left out (3, recorded as the known cost).
- Q2: his example **with the lines and the absence of the order line asked, not only the number** (with Q2 taken out the number is still 2: the hand cases that ask only the number did not catch that break); two gaps; a HELO retimed and dragged; refused where a stood line passed a line of another wording; refused where it would give up a formation's line; taken with a formation's line kept; two wordings side by side (the 3 of part 7, point 2, as ruled).
- Q3: 0600/0700/0800; SQ 322; round midnight; a time that came or went; a tie in time goes first with first; the same names both ways.
- Finds 1 (four cases), 2 (the words rows above, and the two counts of 4), 3 and 4 (seven cases), 5 (a note that is nothing; a line with its own `toString` in each list).
- 100 lines for Q1 and for Q2, by likenesses worked out, never by a clock.
- **The gaps the readers named:**
  - *The H asked before the point:* `123.0900H TANKER` → `123. TANKER`; `HELO 5.540H MHZ` → `HELO 5. MHZ`; `1.0900H TANKER` → `1. TANKER`; and beside them the same lines without the H.
  - *A line that is nothing read as blank* (all run): `[null, 'VL 0600']` → `['', 'VL 0600']` is one line for the whole list (the stored comparison sees a change, no line reads differently); `['VL 0600']` → `['VL 0600', null]` is 1, a blank line added; `[null, 'VL 0600', '']` → `['', 'VL 0610', null]` is 1, the retime; `undefined` beside `null` is nothing stored and nothing said.
  - *The random test that takes "left over" and "which twin stood" from the code's own reading:* replace its counter by one that tries every way of saying which line is which, as `own.ts` and `own2.ts` here do (lists to six lines: about a thousand pairs a second with every check). It must hold the lines named and Q3's names, not only the number; and it must state Q1 as the design does (all the reworded pairs or none), or a missing Q1 hides.

## 7. Still his to decide (and what the rulings leave open)

1. **A reworded line that also moved a little, with a look-alike added.** `VL 06:00, RU 07:00` → `VL 06:15 WX, RU 07:00, VL 07:30`. By the rulings as they stand: 3 with a new order ("VL 06:00 became VL 07:30, VL 06:15 WX added, new order"). A person would say 2 ("VL 06:00 became VL 06:15 WX, VL 07:30 added"). Q1 does not reach it: the clock time changed. The rulings' own readings forbid the general cure ("the fewest changes is no rule of its own"). The same shape without a reworded line is about 3 lists in 100 of the made-up days (8,902 of 292,766), 1,164 of them with a reworded pair somewhere in the list; among them are lists where the new order is the truer story, so I left it. His call whether Q1 should also take a line whose time moved.
2. **Q2 with two wordings side by side.** `T 0900, T 1000, U 0900, U 1000` → `T 1000, T 1100, U 1000, U 1100`. Q2 and D3283 together give 3: "T 0900 removed, U 0900 became T 1100, U 1100 added". With the new order it is also 3: "T 0900 became T 1100, U 0900 became U 1100, new order". The number is the same; the first wording names a pair nobody made. Both rulings are followed to the letter; they meet badly here. His call: leave it, or say that Q2 does not hold where the lines it parts would pair with a line of another wording.
3. **Lines of one wording that name different formations** (no answer in the rulings). `VIPER 102 0610, VIPER 101 0610, 0700` → `VIPER 102 0710, 0800, 0700, VIPER 101 WX 0910`. The reader takes 101 and 102 for clocks, so the first two are look-alikes; one of them is retimed, and nothing says which is the one left over to be known by its formation. The design links a formation only where that is so whichever is taken, and gives 3 here; taking the lines one by one gives 4. Not typeable today. **It becomes typeable when chat 560's reader lands** (it keeps a figure inside a formation's name as no time, but only where the wave's callsigns are known: the count's reader of words still reads `VIPER 101 0600` as `VIPER` with two times — I ran it). The clean cure is outside this job: let the count's words ask the reader that knows the callsigns. Until he rules, the cost is a number one too low or too high in such lists (6 in 700).
4. **Q1 only where the line kept its place.** I read "in its place" as: the list has no new order once the reworded line is known. `HELO 0910, VIP WX, VIP STEP, VIP WX` → `VIP WX, VIP WX, HELO 0910 HOLD, HELO 0610 STEP` stays 4 as built; the looser reading gives 3 by putting two unrelated left-over lines together. A reading, recorded here so it is his if he wants it otherwise.
5. **`5.540 MHZ HELO`**: a frequency that opens the line is read as line 5 at 05:40, as D4471's words say (only a number that opens the line is the line's own). `HELO 5.540 MHZ` is right. Likelihood: a scheduler who starts a traffic line with a frequency.
6. **`HF 7.1300`**: by D4471 a decimal, so `HF 7.1300` → `HF 7.1240` is one line removed and one added, never a retime. If traffic is ever typed "HF 7" then a time after a point, it would need its H.
7. **Two look-alikes swapped and retimed with nothing else touched** still read as each retimed where it stands (2, no new order), as built and as the test holds, though Q3's clock would cross them. Kept: "the order is kept where any choice keeps it" comes before Q3.

### Changes to files I did not make (all in my folder; the project untouched)
`own.ts`: backed up as `draft-kept/own-as-found.ts`; four edits (the Q1 tie in `ownAccepts`; the kinds returned; `partings` may take any copies; `anyKept` returned). `run-own.ts`: one word in a print filter. `design.md`: replaced (as found in `draft-kept/`). `assemble.mjs` was run once (it rewrites `proto/` and `today/` from the draft's parts, the same content). Everything else in the folder that is new is mine: `final/`, `v/`, `v560/`, `own2.ts`, `run-final.ts`, `run-junk.ts`, `run-reader.ts`, `run-long.ts`, `diff-today.ts`, `cases-final.ts`, `cases-rare.ts`, `measure.ts`, `variants.mjs`, `breaks.sh`, `tests.sh`, `assemble-final.mjs`, the `dbg*`, `try-*`, `edit-*`, `t-*` and `vv-*` files, and `out/`.