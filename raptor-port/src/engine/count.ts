/* [DRAFT-COUNT-HANDOVER] step 1: A WAVE'S LIST COUNTED FROM THE RULINGS' ROWS (D4530, D4471, D4314, D4309, D3283), for
   units-count.test.ts to hold the app's own count against. No part of the app reads it. It was written apart from units.ts,
   listmatch.ts, lineup.ts and the readers and takes nothing from them: it tries every choice instead of finding the best one,
   so it is slow, and the two cannot be wrong in the same way by copying each other. A line comes with its words and its
   times as the test made it, so nothing is read here either.
     - Lines that read the same always stand, as many as both days hold. Of the rest, one wording is the same line, as many as
       both days hold; then one line left on each day naming the same formations.
     - In a list that keeps its order: each of those that reads differently, and what is left between the same two matched
       lines, one for one. In a new order: one for it, and the rest paired across the list.
     - Q1 (D4530, his narrow rule) is asked first, of the whole list: a list that only had words added to lines and lines
       typed, or only words taken off and lines deleted. Every way of standing each line of the shorter day on a line of the
       longer one, in order, is tried: a line stands where it reads the same, or where it reads the same clock times and
       its words are all there, in their order, with words added. It holds where one such way has as many lines that read
       the same as the two days have in common, so that no two of those are parted. Then the number is the longer day's
       lines less those, there is no new order, and nothing below is asked. Where it does not hold it says nothing.
     - Q2: only look-alike lines passed each other, and the number is the same without a new order: there is none.
     - Q3: in a new order the times say which became which, then first with first among the lines that did not stand. */
export type L = { text: string, words: string | null, times: number[] }
type P = [was: number, is: number]
type Name = (l: L) => string | null
export type Story = { key: string, alike: number }
/* `stories`: every way of saying it, in a list that keeps its order. `known`: every set of retimed look-alikes, in a new one. */
type Got = { n: number, order: boolean, why: 'tests' | 'q1' | 'q2' | 'order', stories: Story[], known: string[] }

/* how alike two lines are (D3283): the letters they share in order, over their average length */
const memo = new Map<string, number>()
function like(a: string, b: string) {
  const key = JSON.stringify([a, b]), had = memo.get(key)
  if (had !== undefined) return had
  const best = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0))
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    best[i][j] = a[i - 1] === b[j - 1] ? best[i - 1][j - 1] + 1 : Math.max(best[i - 1][j], best[i][j - 1])
  }
  const value = a.length + b.length ? 2 * best[a.length][b.length] / (a.length + b.length) : 1
  memo.set(key, value)
  return value
}
function picks<T>(xs: T[], k: number): T[][] {
  if (!k) return [[]]
  if (xs.length < k) return []
  return [...picks(xs.slice(1), k - 1).map(p => [xs[0], ...p]), ...picks(xs.slice(1), k)]
}
const perms = <T,>(xs: T[]): T[][] => xs.length < 2 ? [xs]
  : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map(p => [x, ...p]))
const times = <T,>(xs: T[], x: T) => xs.filter(y => y === x).length
const crosses = (p: P, q: P) => (p[0] - q[0]) * (p[1] - q[1]) < 0
const straight = (m: P[]) => m.every((p, k) => m.slice(k + 1).every(q => !crosses(p, q)))
/* a line's words, one after the other: a word typed twice is there twice */
const worded = (s: string) => s.split(/[^A-Za-z0-9]+/).filter(w => w).map(w => w.toUpperCase())
/* words only added: take words away from the longer line until the shorter one is left, each word in its place */
const grew = (less: string[], more: string[]): boolean => !less.length ||
  (more.length >= less.length && ((less[0] === more[0] && grew(less.slice(1), more.slice(1))) || grew(less, more.slice(1))))

/* every full answer of the two tests on the lines given: stood, by wording, by formation */
type M = { stood: P[], words: P[], formed: P[] }
function tests(a: L[], b: L[], ia: number[], ib: number[], names?: [Name, Name]): M[] {
  let all: M[] = [{ stood: [], words: [], formed: [] }]
  for (const text of new Set(ia.map(i => a[i].text))) {
    const x = ia.filter(i => a[i].text === text), y = ib.filter(j => b[j].text === text), k = Math.min(x.length, y.length)
    if (!k) continue
    const ways = picks(x, k).flatMap(p => picks(y, k).map(q => p.map((i, n): P => [i, q[n]])))
    all = all.flatMap(m => ways.map(w => ({ ...m, stood: [...m.stood, ...w] })))
  }
  // what did not stand, as readings: the same whichever copies stood
  const over = (x: L[], xs: number[], y: L[], ys: number[]) => {
    const texts = ys.map(j => y[j].text)
    return xs.map(i => x[i]).filter(l => {
      const k = texts.indexOf(l.text)
      if (k >= 0) texts.splice(k, 1)
      return k < 0
    })
  }
  const la = over(a, ia, b, ib), lb = over(b, ib, a, ia)
  const wordings = [...new Set([...la, ...lb].map(l => l.words))].filter((w): w is string => w !== null)
  const need = new Map(wordings.map(w => [w, Math.min(times(la.map(l => l.words), w), times(lb.map(l => l.words), w))]))
  // by formation: a line left over may stand for every formation that the lines of its wording which did not stand name
  const link: [string, string][] = []
  if (names) {
    const side = (ls: L[], name: Name) => wordings.flatMap(w => {
      const mine = ls.filter(l => l.words === w), said = [...new Set(mine.map(name))]
      return Array.from({ length: mine.length - need.get(w)! }, () => ({ w, said }))
    })
    const x = side(la, names[0]), y = side(lb, names[1])
    for (const { w, said: [name, ...others] } of x) if (name && !others.length) {
      const [xs, ys] = [x, y].map(list => list.filter(l => l.said.includes(name)))
      if (xs.length === 1 && ys.length === 1 && ys[0].said.length === 1) link.push([w, ys[0].w])
    }
  }
  return all.flatMap(m => {
    const fa = ia.filter(i => !m.stood.some(p => p[0] === i)), fb = ib.filter(j => !m.stood.some(p => p[1] === j))
    let ways: P[][] = [[]]
    for (const [w, k] of need) if (k) {
      const x = fa.filter(i => a[i].words === w), y = fb.filter(j => b[j].words === w)
      const mine = picks(x, k).flatMap(p => picks(y, k).flatMap(q => perms(q).map(r => p.map((i, n): P => [i, r[n]]))))
      ways = ways.flatMap(v => mine.map(u => [...v, ...u]))
    }
    return ways.flatMap(words => ends(a, b, link, fa, fb, words).map(formed => ({ stood: m.stood, words, formed })))
  })
}
/* every way of giving the wordings joined by their formation a line each day, of the lines nothing else has taken */
function ends(a: L[], b: L[], link: [string | null, string | null][], fa: number[], fb: number[], used: P[]): P[][] {
  let all: P[][] = [[]]
  for (const [u, v] of link) {
    const x = fa.filter(i => a[i].words === u && !used.some(p => p[0] === i)), y = fb.filter(j => b[j].words === v && !used.some(p => p[1] === j))
    if (x.length && y.length) all = all.flatMap(e => x.flatMap(i => y.map(j => [...e, [i, j] as P])))
  }
  return all
}
/* the gaps between matched lines that keep the order */
function gaps(a: L[], b: L[], m: P[]) {
  const out: [number[], number[]][] = []
  let i = 0, j = 0
  for (const [x, y] of [...m].sort((p, q) => p[0] - q[0]).concat([[a.length, b.length]])) {
    out.push([Array.from({ length: x - i }, (_, k) => i + k), Array.from({ length: y - j }, (_, k) => j + k)])
    i = x + 1
    j = y + 1
  }
  return out.filter(([x, y]) => x.length || y.length)
}
/* the number, in a list that keeps its order */
const kept = (a: L[], b: L[], m: P[]) => m.filter(([i, j]) => a[i].text !== b[j].text).length +
  gaps(a, b, m).reduce((n, [x, y]) => n + Math.max(x.length, y.length), 0)

/* every way of saying it, with how alike its changed lines are */
function stories(a: L[], b: L[], m: P[]): Story[] {
  const changed = m.filter(([i, j]) => a[i].text !== b[j].text)
  const say = (i?: number, j?: number) => JSON.stringify([i === undefined ? null : a[i].text, j === undefined ? null : b[j].text])
  const sum = (pairs: P[]) => pairs.reduce((n, [i, j]) => n + like(a[i].text, b[j].text), 0)
  let out = [{ said: changed.map(([i, j]) => say(i, j)), alike: sum(changed) }]
  for (const [x, y] of gaps(a, b, m)) {
    const k = Math.min(x.length, y.length)
    const ways = picks(x, k).flatMap(p => picks(y, k).map(q => ({
      said: [...p.map((i, n) => say(i, q[n])), ...x.filter(i => !p.includes(i)).map(i => say(i)), ...y.filter(j => !q.includes(j)).map(j => say(undefined, j))],
      alike: sum(p.map((i, n): P => [i, q[n]])) })))
    out = out.flatMap(s => ways.map(w => ({ said: [...s.said, ...w.said], alike: s.alike + w.alike })))
  }
  return out.map(s => ({ key: s.said.sort().join(' '), alike: s.alike }))
}
/* Q3: how far a line was retimed: the times kept, then the minutes moved, the short way round midnight */
function judged(x: number[], y: number[]): [same: number, far: number] {
  const p = [...x], q = [...y]
  let same = 0, far = 0
  for (const t of x) {
    const k = q.indexOf(t)
    if (k < 0) continue
    q.splice(k, 1)
    p.splice(p.indexOf(t), 1)
    same++
  }
  for (let k = 0; k < Math.max(p.length, q.length); k++) {
    const by = Math.abs(p[k] - q[k]) % 1440
    far += k < p.length && k < q.length ? Math.min(by, 1440 - by) : 720
  }
  return [same, far]
}
const less = (x: number[], y: number[]) => {
  const k = x.findIndex((v, k) => v !== y[k])
  return k >= 0 && x[k] < y[k]
}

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
/* Q3: of every answer of the two tests, the ones that keep the most times, then move the fewest minutes, then have the copies
   that stood nearest their places among the look-alikes; and of those, for each choice of copies, the ones that go first
   with first among the lines that did not stand */
function nearest(a: L[], b: L[], base: M[]): string[] {
  let score: number[] | null = null, best = new Map<string, { place: number, known: Set<string> }>()
  const none = new Set<number>()
  const rank = (ls: L[], k: number, out: Set<number>) => ls.slice(0, k).filter((l, at) => l.words === ls[k].words && !out.has(at)).length
  for (const m of base) {
    let same = 0, far = 0, stood = 0, place = 0
    for (const [i, j] of m.words) {
      const [kept, by] = judged(a[i].times, b[j].times)
      same += kept
      far += by
    }
    for (const [i, j] of m.stood) if (a[i].words !== null) stood += (rank(a, i, none) - rank(b, j, none)) ** 2
    const outA = new Set(m.stood.map(p => p[0])), outB = new Set(m.stood.map(p => p[1]))
    for (const [i, j] of m.words) place += (rank(a, i, outA) - rank(b, j, outB)) ** 2
    const mine = [-same, far, stood]
    if (!score || less(mine, score)) {
      score = mine
      best = new Map()
    }
    if (less(score, mine)) continue
    const copies = JSON.stringify([...m.stood].sort((p, q) => p[0] - q[0]))
    let had = best.get(copies)
    if (!had || place < had.place) best.set(copies, had = { place, known: new Set() })
    if (place === had.place) had.known.add(m.words.map(([i, j]) => JSON.stringify([a[i].text, b[j].text])).sort().join(' '))
  }
  return [...new Set([...best.values()].flatMap(x => [...x.known]))]
}
