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

/* WHICH LINES OF A WAVE ARE THE SAME LINE ON BOTH DAYS (D4470), as places: where it stood, where it stands.
   THE TWO TESTS say how many, before any place is looked at:
     - lines that read the same stood, of each reading as many as the day with fewer copies has. Nothing ever parts them;
     - of the rest, look-alikes (one wording, what `worded` leaves of them) were retimed, of each wording as many as the day
       with fewer of them left has;
     - of what is still left, and only where `formed` is given, two lines naming the same formations, where each day has
       exactly one such line left.
   WHAT IS SAID is then the first of these that can be had:
     1. a line with words added or taken off, at its old place and time, is that line, where that makes fewer changes than the
        tests do (Q1);
     2. the tests' lines, the list keeping its order;
     3. no new order, where only look-alikes passed each other and the number is the same without one (Q2);
     4. the tests' lines and a new order, which look-alike became which by the nearest time (Q3).
   In 1 to 3, of the ways with the fewest changes the one whose changed lines are the most alike (D3283, D3336).
   `whole`: the places are every line that stood, and nothing may choose among equal copies again. So it is after Q2 alone,
   which lets lines go by what stands between them. Elsewhere any choice of equal copies gives the same number, and the
   lineup takes the one the traffic marks take (pairLines). */
type Naming = (line: string) => string | null
type Place = [was: number, is: number]
type Side = 0 | 1
/* Q1 and Q2 are asked only while they have, between them, no more places to remember than this. Above it the tests decide
   (Q1) or the new order is said (Q2), which is what was said before the two were asked at all: for Q1 more lines and
   perhaps a new order nobody made, for Q2 the same number. It is what keeps a list of a hundred lines quick. A wave's own
   lists stay far below it: a hundred lines of which three were given a word and typed again need 700 places, and a hundred
   lines that were ALL given a word, one of them typed again, 19,800. The tests' own walk has one place for each pair of
   lines and is never stopped. */
const PLACES = 20000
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
/* Q1's words: every run of letters and figures, in either letter case. A height, a number of aircraft and a callsign's
   number are words; a mark is none. */
const spoken = (words: string | null) => new Set((words ?? '').toUpperCase().match(/[\p{L}\d]+/gu))
/* Words were only added, or only taken off: every word of the one line is in the other. Never "a word kept": the words
   every line has (IN TIME, X, FT) would then make any two lines at one time the same line. */
const within = (x: Set<string>, y: Set<string>) => {
  const [few, many] = x.size <= y.size ? [x, y] : [y, x]
  return [...few].every(word => many.has(word))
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
  const among = (list: string[], loose: Set<string>) => list.map(x => loose.has(x))
  const free = [among(a, new Set(looseA)), among(b, new Set(looseB))]
  const joint = new Map([...linked].map(([was, is]) => [is, was])), kindOf = (words: string) => joint.get(words) ?? words
  const kinds = looseWords.map(list => list.map(kindOf))
  const most = [new Set(without(kinds[0], kinds[1])), new Set(without(kinds[1], kinds[0]))]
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
  let room = PLACES
  const walk = ({ leave, known, reworded, whole = () => true }: Ask, first = '', wanted = (_lines: number) => true,
    limited = false): { lines: number, places: Place[] } | null => {
    type Step = { to: Here, price: number, changed: boolean, place: boolean }
    type Here = { i: number, j: number, state: string, price: number, steps: Step[], worth: number, on: boolean }
    // Every step goes on to a later layer, so the layers are gone down once and come back up once, and nothing calls itself.
    const layers: Here[][] = Array.from({ length: LINE }, () => []), seen = new Map<number, Map<string, Here>>()
    const reach = (i: number, j: number, state: string): Here => {
      const states = seen.get(i * LINE + j) ?? new Map<string, Here>()
      const here = states.get(state) ?? { i, j, state, price: Infinity, steps: [], worth: 0, on: false }
      if (!states.has(state)) { layers[i + j].push(here); if (limited) room-- }
      seen.set(i * LINE + j, states.set(state, here))
      return here
    }
    const start = reach(0, 0, first)
    for (const layer of layers) for (const { i, j, state, steps } of layer) {
      if (room < 0) return null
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
  const tests = walk({ leave: still, known: (_was, _is, state) => state })
  const newOrder = 1 + Math.max(n, m) - (n - looseA.length)

  // WIDER THAN HIS RULING, to be narrowed: D4530 keeps this only for a list where nothing else changed but new lines typed
  // (or, in reverse, lines deleted).
  // Q1. A LINE WITH WORDS ADDED OR TAKEN OFF WHERE IT STANDS is that line, where that makes fewer changes: the same clock
  // times, at least one, and every word of the one line in the other. It goes ahead of the tests, so a look-alike it leaves
  // behind need not be found again.
  const times = [a, b].map(list => list.map(x => clocks(x).join()))
  const said = [a.map(worded[0]), b.map(worded[1])].map(list => list.map(spoken))
  const reworded = (i: number, j: number) => free[0][i] && free[1][j] && wordsA[i] !== wordsB[j] &&
    times[0][i] !== '' && times[0][i] === times[1][j] && within(said[0][i], said[1][j])
  const touched = new Set<string>()
  // Two lines the tests join by their formation are one kind: taking them leaves as many of it on each day as before, so
  // there is nothing to remember of it.
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (reworded(i, j)) {
    const [was, is] = [wordsA[i], wordsB[j]].map(kindOf)
    if (was !== is) for (const kind of [was, is]) if (kinds.every(day => day.includes(kind))) touched.add(kind)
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
  const q1 = touched.size ? walk(inPlace, '.'.repeat(keys.length), lines => lines < (tests?.lines ?? newOrder), true) : null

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
  const kept = q1 ?? tests
  if (kept) return { places: kept.places, whole: false }
  const slipped = walk(slip, '', lines => lines === newOrder, true)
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

/* The lines of a wave and the day's notes: what is left between the same two standing lines pairs one for one, as many
   pairs as there can be, each pair one changed line. In order, and where one side has more the most alike in that order, as
   the traffic marks pair them (D3283): "HELO removed, TANKER 0900 to 0910", never "HELO to TANKER 0910".
   `same` is where a wave's known lines stand on the two days (sameLines, D4470). One that reads differently is one word to
   the lineup, so it stands, a new order is asked of it as of any other line (D4309), and it is one changed line besides.
   One that reads the same keeps its typed word: which of its equal copies stood is then settled as in the marks, by the
   likeness of what is left (D3336), and the number is the same whichever it is. Not so where `whole` says the places are
   every line that stood (after Q2, sameLines): then each of them is one word to the lineup too, and no copy is chosen again. */
export function pairLines(a: Entry[], b: Entry[], same: Place[] = [], like: Like = remembered(), whole = false) {
  const differs = ([i, j]: Place) => a[i].word !== b[j].word
  const changed = whole ? same : same.filter(differs)
  // One word for the two readings of such a line, which no typed line can equal; likeness is asked of what was typed.
  const lineup = (list: Entry[], side: 0 | 1) => list.map((x, i): Entry => {
    const k = changed.findIndex(p => p[side] === i)
    return { ...x, word: k < 0 ? 'line ' + x.word : 'same ' + k }
  })
  const typed = (word: string, side: 0 | 1) =>
    word.startsWith('line ') ? word.slice(5) : [a, b][side][changed[+word.slice(5)][side]].word
  const { reordered, left, came } = match(lineup(a, 0), lineup(b, 1), (x, y) => like(typed(x, 0), typed(y, 1)))
  const lines: Pair<number>[] = changed.filter(differs)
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
