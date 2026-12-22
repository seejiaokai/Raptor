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

/* WHICH LINES ARE THE SAME LINE THOUGH THEY READ DIFFERENTLY (D4313): the words of each on the earlier day and on the later.
   The lines that read exactly the same are taken out first, copy by copy. Of what is left each test names a line on either
   day, or says nothing of it (null), and two lines of one name are the same line where each day has just one such line
   left: with two, nothing on the page says which became which. */
type Naming = (line: string) => string | null
export function sameLines(a: string[], b: string[], ...tests: (readonly [was: Naming, is: Naming])[]): [string, string][] {
  const without = (lines: string[], other: string[]) => {
    const copies = [...other]
    return lines.filter(x => {
      const k = copies.indexOf(x)
      if (k >= 0) copies.splice(k, 1)
      return k < 0
    })
  }
  let left = without(a, b), came = without(b, a)
  const same: [string, string][] = []
  for (const [was, is] of tests) {
    const old = left.map(was), live = came.map(is)
    const once = (names: (string | null)[], name: string | null) => names.filter(x => x === name).length === 1
    const found = left.flatMap((x, i): [string, string][] =>
      old[i] !== null && once(old, old[i]) && once(live, old[i]) ? [[x, came[live.indexOf(old[i])]]] : [])
    same.push(...found)
    left = left.filter(x => !found.some(([y]) => y === x))
    came = came.filter(x => !found.some(([, y]) => y === x))
  }
  return same
}

/* Where each line of `same` stands on the two days. Copies of its words may stand beside it, and then the copy that
   changed is the one that leaves the list in its order, if one does. Every copy of these words stands, so in a list that
   kept its order the first of them on one day is the first on the other, the second the second, and so on. Where no copy
   keeps the order the number is the same whichever is taken. */
function placesOf(a: Entry[], b: Entry[], same: [string, string][]): [number, number][] {
  const linked = new Set(same.flat())
  const standing = (list: Entry[]) => list.flatMap((x, i) => linked.has(x.word) ? [i] : [])
  const p = standing(a), q = standing(b)
  return same.map(([old, live]) => {
    const k = p.findIndex((i, k) => a[i].word === old && b[q[k]].word === live)
    return k < 0 ? [a.findIndex(x => x.word === old), b.findIndex(x => x.word === live)] : [p[k], q[k]]
  })
}

/* The lines of a wave and the day's notes: what is left between the same two standing lines pairs one for one, as many
   pairs as there can be, each pair one changed line. The most alike pair first and, where none is more alike, in order, as
   the traffic marks pair them (D3283): "HELO removed, TANKER 0900 to 0910", never "HELO to TANKER 0910".
   `same` is a wave's lines known again though they read differently (sameLines, D4313). Each is one word to the lineup, so
   it stands, a new order is asked of it as of any other line (D4309), and it is one changed line besides. */
export function pairLines(a: Entry[], b: Entry[], same: [string, string][] = []) {
  const known = new Map<string, number>()
  const like = (x: string, y: string) => {
    const key = x.length + ':' + x + y
    let v = known.get(key)
    if (v === undefined) known.set(key, v = alike(x, y))
    return v
  }
  const places = placesOf(a, b, same)
  // One word for the two readings of a known line, which no typed line can equal; likeness is asked of what was typed.
  const lineup = (list: Entry[], side: 0 | 1) => list.map((x, i): Entry => {
    const k = places.findIndex(p => p[side] === i)
    return { ...x, word: k < 0 ? 'line ' + x.word : 'same ' + k }
  })
  const typed = (word: string, side: 0 | 1) => word.startsWith('line ') ? word.slice(5) : same[+word.slice(5)][side]
  const { reordered, left, came } = match(lineup(a, 0), lineup(b, 1), (x, y) => like(typed(x, 0), typed(y, 1)))
  const lines: Pair<number>[] = [...places]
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
      const inOrder = Array.from({ length: Math.min(old.length, live.length) }, (_, k): [number, number] => [k, k])
      let chosen = inOrder
      // As many on each side leaves one way to pair them without crossing.
      if (old.length !== live.length) {
        const likeness = old.map(i => live.map(j => like(a[i].word, b[j].word)))
        const best = likePairs(likeness)
        if (best.score > pairsScore(likeness, inOrder) + 1e-9) chosen = best.pairs
      }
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
