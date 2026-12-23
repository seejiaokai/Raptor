/* [DRAFT-COUNT-HANDOVER] step 1: WHICH COPIES STOOD, and what is left over, between two lists of words. One body for a
   crew place, the two lists of lines a wave has and the notes written on the day; units.ts turns the answer into lines.
   THE NUMBER AND THE NAMING ARE KEPT APART. How many lines there are, and whether the list was put in a new order, are
   read from the words alone. Which cell a line names is settled afterwards and never moves the number: one match that
   answered all three at once gave a wrong number each time it was mended for one of them. */
import { alike, lcsPairs, likePairs, pairsScore } from './lineup'

/* one word of a list: where it stands, and a note's hidden id */
export type Entry = { word: string, at: string | number, id?: string }
/* a word left over, and the gap between two standing lines it lies in */
type Loose = { i: number, gap: number }
/* one side of a pair may be missing: the word came, or it left */
type Pair<T> = [T | undefined, T | undefined]

export function match(a: Entry[], b: Entry[], like: (x: string, y: string) => number = () => 0) {
  const to: number[] = Array(a.length).fill(-1), from: number[] = Array(b.length).fill(-1)
  const gapA: number[] = Array(a.length).fill(0), gapB: number[] = Array(b.length).fill(0)
  const stand = (i: number, j: number) => { to[i] = j; from[j] = i }
  // The lineup of the traffic marks: the longest run, and of several the one leaving the fewest lines (D4210).
  const run = lcsPairs(a.map(x => x.word), b.map(x => x.word), like)
  run.forEach(([i, j], g) => { stand(i, j); gapA.fill(g + 1, i + 1); gapB.fill(g + 1, j + 1) })
  a.forEach((x, i) => {
    if (to[i] >= 0) return
    const j = b.findIndex((y, j) => from[j] < 0 && y.word === x.word)
    if (j >= 0) stand(i, j)
  })
  // A new order only where lines that stayed as they were changed places (D4309). That it would read fewer lines is
  // never a reason: two deleted at the top and two typed at the foot are four, and nobody moved a line.
  const reordered = to.filter(j => j >= 0).length > run.length
  if (reordered) { gapA.fill(0); gapB.fill(0) }
  // A cell that reads the same on both days is the copy that stood, so no line names it. Its twin takes over the
  // partner it had, and with it the gap, so that neither the leftovers nor their number change.
  const place = new Map(b.map((y, j) => [y.at, j]))
  a.forEach((x, i) => {
    const j = place.get(x.at)
    if (j === undefined || b[j].word !== x.word || to[i] === j) return
    const oldTo = to[i], oldFrom = from[j]
    stand(i, j)
    if (oldFrom >= 0) { to[oldFrom] = oldTo; gapA[oldFrom] = gapA[i] }
    if (oldTo >= 0) { from[oldTo] = oldFrom; gapB[oldTo] = gapB[j] }
  })
  const loose = (other: number[], gap: number[]): Loose[] => other.flatMap((x, i) => x < 0 ? [{ i, gap: gap[i] }] : [])
  return { reordered, left: loose(to, gapA), came: loose(from, gapB) }
}

/* WHICH LINES OF A WAVE ARE THE SAME LINE ON BOTH DAYS (D4313), as places: where it stood, where it stands.
   HOW MANY is fixed by the words alone, before any place is looked at:
     - lines that read the same stood, of each reading as many as the day with fewer copies of it has;
     - of the rest, lines of one wording (what `worded` leaves of them) were retimed, of each wording as many as the day
       with fewer such lines left has. Copies count here: his "exactly one" is asked of the formations alone;
     - of what is still left, and only where `formed` is given, two lines naming the same formations, where each day has
       exactly one such line left.
   WHICH COPY is which is chosen afterwards, so that the list keeps its order if any choice does that, and of those choices
   by the fewest lines left over, and of those by how alike the lines then named as changed are. A new order said where
   another copy kept the old one would be a drag nobody made. */
type Naming = (line: string) => string | null
type Place = [was: number, is: number]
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
/* ONE FOR ONE, IN ORDER (D3283): how the lines of two runs pair where any of the one could be any of the other. As many
   pairs as the shorter run has, and no pair crossing another. Likeness is asked only where one run is longer, to say which
   of its lines go without; where none is more alike, the first ones are taken. One body for the lines left over between
   two standing lines (pairLines) and for the copies of one wording in a list put in a new order (sameLines): written
   twice, the second let the most alike pair go first and crossed two lines nobody had swapped. */
function inOrder(old: string[], live: string[], like: Like): Place[] {
  const pairs = Array.from({ length: Math.min(old.length, live.length) }, (_, k): Place => [k, k])
  if (old.length === live.length || !pairs.length) return pairs
  const likeness = old.map(x => live.map(y => like(x, y)))
  const best = likePairs(likeness)
  return best.score > pairsScore(likeness, pairs) + 1e-9 ? best.pairs : pairs
}
export function sameLines(a: string[], b: string[], worded: [Naming, Naming], formed?: [Naming, Naming],
  like: Like = () => 0): Place[] {
  // A line without a wording goes by its reading: it can stand, and is never a line that was retimed.
  const wordings = (lines: string[], name: Naming) => lines.map(x => {
    const words = name(x)
    return words === null ? 'line ' + x : 'words ' + words
  })
  const wordsA = wordings(a, worded[0]), wordsB = wordings(b, worded[1])
  const over = [without(wordsA, wordsB), without(wordsB, wordsA)]
  // The wordings joined by their formations. Nothing says which line of a wording is the one left over, so a wording left
  // over stands for every formation its lines of that day name. It is joined only where they all name the same, and
  // where they do not it still counts against "exactly one" for each of them: a line of it may be that formation's
  // second line left (VIPER 101 0600 and VIPER 102 0700 are one wording, as the reader takes both numbers for times).
  const linked = new Map<string, string>()
  if (formed) {
    const named = (left: string[], wording: string[], lines: string[], name: Naming) =>
      left.map(words => [...new Set(lines.filter((_, i) => wording[i] === words).map(name))])
    const old = named(over[0], wordsA, a, formed[0]), live = named(over[1], wordsB, b, formed[1])
    const once = (names: (string | null)[][], name: string) => names.filter(x => x.includes(name)).length === 1
    old.forEach(([name, ...others], i) => {
      if (name === null || others.length || !once(old, name) || !once(live, name)) return
      const j = live.findIndex(x => x.length === 1 && x[0] === name)
      if (j >= 0) linked.set(over[0][i], over[1][j])
    })
  }
  const stood = (i: number, j: number) => a[i] === b[j]
  const retimed = (i: number, j: number) => wordsA[i] === wordsB[j]
  const reformed = (i: number, j: number) => linked.get(wordsA[i]) === wordsB[j]
  const allStood = a.length - without(a, b).length, all = a.length - over[0].length + linked.size

  // The best way down both lists without crossing, scored as the lineup of the traffic marks is, but with two ranks: a
  // line that stood outweighs every line known again, and that outweighs every line left over. The lineup knows only words
  // that are equal or not, and the marks read it, so it is not the place for a second rank.
  const n = a.length, m = b.length, KNOWN = n + m + 1, STOOD = KNOWN * KNOWN
  const score = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i === n ? j - m : i - n))
  const joined = (i: number, j: number) => score[i + 1][j + 1] +
    (stood(i, j) ? STOOD : retimed(i, j) || reformed(i, j) ? KNOWN : -Infinity)
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
    score[i][j] = Math.max(joined(i, j), score[i + 1][j + 1] - 1, score[i][j + 1] - 1, score[i + 1][j] - 1)
  }
  // The steps out of a cell that keep the best score, in the lineup's own order of preference: a known line, two left-over
  // lines side by side, a new line passed over, an old one. A step names a line as changed where it takes a known line that
  // reads differently or two left-over ones.
  type Step = { down: 0 | 1, across: 0 | 1, known: boolean, changed: boolean }
  const steps = (i: number, j: number): Step[] => {
    const out: Step[] = []
    if (score[i][j] === joined(i, j)) out.push({ down: 1, across: 1, known: true, changed: !stood(i, j) })
    if (score[i][j] === score[i + 1][j + 1] - 1) out.push({ down: 1, across: 1, known: false, changed: true })
    if (score[i][j] === score[i][j + 1] - 1) out.push({ down: 0, across: 1, known: false, changed: false })
    if (score[i][j] === score[i + 1][j] - 1) out.push({ down: 1, across: 0, known: false, changed: false })
    return out
  }
  // WHICH OF THE WAYS THAT GIVE THE NUMBER. The score above is the number and nothing else, and several ways can share it:
  // which of two copies was retimed, which of them was left over. Taking the first of them named a line that nobody
  // touched (a TANKER "removed" where the HELO was). So of those ways the one whose changed lines are the most alike is
  // taken: a known line with its earlier reading, a left-over line with the one beside it. That is how the traffic marks
  // settle it (D3283, D3336). Only cells on a best way are looked at, and only where there is more than one way, so a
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
  const places: Place[] = []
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
    if (pick.known) places.push([i, j])
    i += pick.down
    j += pick.across
  }
  if (places.length === all && places.filter(([i, j]) => stood(i, j)).length === allStood) return places

  // No choice keeps the order. The number is then the same for every one of them, but the lines named are not. Lines that
  // read the same are taken first with first, as nothing tells them apart. The lines of one wording still free are then
  // taken one for one in their own order (inOrder, D3283), so the list's new order never crosses two lines that look
  // alike: TANKER 0600, TANKER 0610 under a line dragged above them are still the first and the second TANKER.
  const taken: Place[] = []
  const goneA = new Set<number>(), goneB = new Set<number>()
  const take = (i: number, j: number) => {
    taken.push([i, j])
    goneA.add(i)
    goneB.add(j)
  }
  a.forEach((_, i) => {
    const j = b.findIndex((_, j) => !goneB.has(j) && stood(i, j))
    if (j >= 0) take(i, j)
  })
  const free = (wording: string[], gone: Set<number>) => {
    const places = new Map<string, number[]>()
    wording.forEach((words, i) => {
      if (gone.has(i)) return
      const list = places.get(words)
      if (list) list.push(i)
      else places.set(words, [i])
    })
    return places
  }
  const freeA = free(wordsA, goneA), freeB = free(wordsB, goneB)
  const again: Place[] = []
  for (const [words, old] of freeA) {
    const live = freeB.get(words) ?? []
    for (const [x, y] of inOrder(old.map(i => a[i]), live.map(j => b[j]), like)) again.push([old[x], live[y]])
  }
  for (const [i, j] of again.sort((x, y) => x[0] - y[0])) take(i, j)
  // By formation there is one line each day and nothing to choose.
  a.forEach((_, i) => {
    if (goneA.has(i)) return
    const j = b.findIndex((_, j) => !goneB.has(j) && reformed(i, j))
    if (j >= 0) take(i, j)
  })
  return taken
}

/* The lines of a wave and the day's notes: what is left between the same two standing lines pairs one for one, as many
   pairs as there can be, each pair one changed line. In order, and where one side has more the most alike in that order, as
   the traffic marks pair them (D3283): "HELO removed, TANKER 0900 to 0910", never "HELO to TANKER 0910".
   `same` is where a wave's known lines stand on the two days (sameLines, D4313). One that reads differently is one word to
   the lineup, so it stands, a new order is asked of it as of any other line (D4309), and it is one changed line besides.
   One that reads the same keeps its typed word: which of its equal copies stood is then settled as in the marks, by the
   likeness of what is left (D3336), and the number is the same whichever it is. */
export function pairLines(a: Entry[], b: Entry[], same: Place[] = [], like: Like = remembered()) {
  const changed = same.filter(([i, j]) => a[i].word !== b[j].word)
  // One word for the two readings of such a line, which no typed line can equal; likeness is asked of what was typed.
  const lineup = (list: Entry[], side: 0 | 1) => list.map((x, i): Entry => {
    const k = changed.findIndex(p => p[side] === i)
    return { ...x, word: k < 0 ? 'line ' + x.word : 'same ' + k }
  })
  const typed = (word: string, side: 0 | 1) =>
    word.startsWith('line ') ? word.slice(5) : [a, b][side][changed[+word.slice(5)][side]].word
  const { reordered, left, came } = match(lineup(a, 0), lineup(b, 1), (x, y) => like(typed(x, 0), typed(y, 1)))
  const lines: Pair<number>[] = [...changed]
  for (const gap of new Set([...left, ...came].map(x => x.gap))) {
    let old = left.filter(x => x.gap === gap).map(x => x.i), live = came.filter(x => x.gap === gap).map(x => x.i)
    // A note with the same hidden id first. Only the wording hangs on it: the number of pairs is the same without.
    for (const i of [...old]) {
      const j = live.find(j => a[i].id && a[i].id === b[j].id)
      if (j === undefined) continue
      lines.push([i, j])
      old = old.filter(x => x !== i)
      live = live.filter(x => x !== j)
    }
    if (old.length && live.length) {
      const chosen = inOrder(old.map(i => a[i].word), live.map(j => b[j].word), like)
      lines.push(...chosen.map(([x, y]): Pair<number> => [old[x], live[y]]))
      const paired = [new Set(chosen.map(p => p[0])), new Set(chosen.map(p => p[1]))]
      old = old.filter((_, k) => !paired[0].has(k))
      live = live.filter((_, k) => !paired[1].has(k))
    }
    lines.push(...old.map((i): Pair<number> => [i, undefined]), ...live.map((j): Pair<number> => [undefined, j]))
  }
  return { reordered, lines }
}

/* One out with one in, test by test, each side in the order given. What finds nobody comes back alone. */
export function pairOff<T>(off: T[], on: T[], ...tests: ((x: T, y: T) => boolean)[]): Pair<T>[] {
  const pairs: Pair<T>[] = []
  let left = off, came = on
  for (const test of tests) {
    left = left.filter(x => {
      const y = came.find(y => test(x, y))
      if (y === undefined) return true
      came = came.filter(z => z !== y)
      pairs.push([x, y])
      return false
    })
  }
  return [...pairs, ...left.map((x): Pair<T> => [x, undefined]), ...came.map((y): Pair<T> => [undefined, y])]
}

/* WHICH COPIES OF A NAME WAIT TO BE REPLACED rather than move. The moves alone fix how many copies of a name are left
   without a partner; only WHERE they are left can change the number, since two people in one place are one replacement
   (D4166, D4308) and in two places two lines. So the most replacements are sought at once: one copy at a time is sent from
   a name that left, through the place it left, to a name that came there, and a later one may turn an earlier aside.
   Simpler rules ("first come, first moved"; going down the day) were tried and gave a line too many on some days. */
export function replaced<T extends { token: string, place: string, kept: boolean }>(offs: T[], ons: T[]): Set<T> {
  // The later rows wait first, so in the plain case the earlier row is the one that moved. Steady, never promised.
  const off = [...offs].reverse(), on = [...ons].reverse()
  // At most this many copies of a name can wait: those off rows that stay, less every arrival of it, and the reverse.
  const spare = (side: T[], other: T[]) => {
    const n = new Map<string, number>()
    for (const x of side) if (x.kept) n.set(x.token, (n.get(x.token) ?? 0) + 1)
    for (const y of other) {
      const copies = n.get(y.token)
      if (copies !== undefined) n.set(y.token, copies - 1)
    }
    return n
  }
  const out = spare(off, on), into = spare(on, off)
  const room = new Map<string, Map<string, number>>()
  const roomFrom = (u: string) => {
    let ways = room.get(u)
    if (!ways) room.set(u, ways = new Map())
    return ways
  }
  const edge = (u: string, v: string, count: number) => {
    const there = roomFrom(u), back = roomFrom(v)
    there.set(v, (there.get(v) ?? 0) + count)
    if (!back.has(u)) back.set(u, 0)
  }
  for (const [name, n] of out) if (n > 0) edge('start', 'off ' + name, n)
  for (const [name, n] of into) if (n > 0) edge('on ' + name, 'end', n)
  const waits = (x: T, n: Map<string, number>) => x.kept && (n.get(x.token) ?? 0) > 0
  for (const x of off) if (waits(x, out)) edge('off ' + x.token, 'at ' + x.place, 1)
  for (const y of on) if (waits(y, into)) edge('at ' + y.place, 'on ' + y.token, 1)
  const stay = new Set<T>()
  if (!room.has('start') || !room.has('end')) return stay
  const send = (u: string, seen: Set<string>): boolean => {
    if (u === 'end') return true
    seen.add(u)
    const there = roomFrom(u)
    for (const [v, count] of there) {
      if (!count || seen.has(v) || !send(v, seen)) continue
      const back = roomFrom(v)
      there.set(v, count - 1)
      back.set(u, (back.get(u) ?? 0) + 1)
      return true
    }
    return false
  }
  while (send('start', new Set())) { /* one more replacement */ }
  // What was sent stands on the way back. The last copies of a name in a place are the ones that wait.
  const take = (side: T[], way: (x: T) => [string, string]) => {
    for (const x of side) {
      const [u, v] = way(x), back = roomFrom(v), sent = back.get(u) ?? 0
      if (!x.kept || !sent) continue
      back.set(u, sent - 1)
      stay.add(x)
    }
  }
  take(off, x => ['off ' + x.token, 'at ' + x.place])
  take(on, y => ['at ' + y.place, 'on ' + y.token])
  return stay
}
