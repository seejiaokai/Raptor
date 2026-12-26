/* The matching on its own, without a day around it. What it means for a day: units-match.test.ts, units-count.test.ts. */
import { expect, it } from 'vitest'
import * as lineup from './lineup'
import { match, pairLines, pairOff, replaced, sameLines, type Entry } from './listmatch'
import * as marks from './trafficmarks'

/* the places alone. Whether they are every line that stood (after a slip, D4531) is asked where it matters, below. */
const same = (...args: Parameters<typeof sameLines>) => sameLines(...args).places

const list = (...words: string[]): Entry[] => words.map((word, at) => ({ word, at }))
const loose = (a: Entry[], b: Entry[]) => {
  const { reordered, left, came } = match(a, b)
  return { reordered, left: left.map(x => x.i), came: came.map(x => x.i) }
}

it('D3279 D3283 the traffic marks and the count read one lineup and one likeness', () => {
  expect(marks.lcsPairs).toBe(lineup.lcsPairs)
  expect(marks.alike).toBe(lineup.alike)
  expect(marks.trCounts).toBe(lineup.trCounts)
  const before = lineup.trCounts.alike
  pairLines(list('HELO 0800', 'TANKER 0900'), list('TANKER 0910'))
  expect(lineup.trCounts.alike).toBeGreaterThan(before)
})

it('D4210 D4309 a new order only where words both lists hold changed places', () => {
  expect(loose(list('A', 'B', 'C'), list('C', 'D', 'E'))).toEqual({ reordered: false, left: [0, 1], came: [1, 2] })
  expect(loose(list('A', 'B', 'C'), list('C', 'A', 'D'))).toEqual({ reordered: true, left: [1], came: [2] })
  expect(loose(list(), list())).toEqual({ reordered: false, left: [], came: [] })
})

it('D4165 the copy whose cell reads the same is the one that stood, and the number stays', () => {
  expect(loose(list('B', 'ALL'), list('ALL', 'ALL', 'B', 'ALL'))).toEqual({ reordered: false, left: [], came: [0, 3] })
  expect(loose(list('X', 'ALL', 'R', 'ALL'), list('R', 'ALL'))).toEqual({ reordered: false, left: [0, 3], came: [] })
  // A cell is where the word stood, not its number in the list: here an empty box lies between.
  const gap: Entry[] = [{ word: 'ALL', at: 'one' }, { word: 'ALL', at: 'three' }]
  expect(loose(gap, [{ word: 'ALL', at: 'three' }])).toEqual({ reordered: false, left: [0], came: [] })
})

it('D3283 leftovers pair the most alike first, a note with the same hidden id before that', () => {
  const a = list('Low cloud', 'Crew bus 0700'), b = list('Crew bus 0710')
  expect(pairLines(a, b).lines).toEqual([[1, 0], [0, undefined]])
  const named = (entries: Entry[], ...ids: string[]) => entries.map((x, i) => ({ ...x, id: ids[i] }))
  expect(pairLines(named(a, 'n', 'm'), named(b, 'n')).lines).toEqual([[0, 0], [1, undefined]])
  expect(pairLines(named(a, 'n', 'm'), named(b, 'other')).lines).toEqual([[1, 0], [0, undefined]])
  // None more alike than another: in order.
  expect(pairLines(list('A', 'B'), list('x')).lines).toEqual([[0, 0], [1, undefined]])
  // Likeness is of the typed words alone: neither line shares a letter with VIP, so again in order.
  expect(pairLines(list('TANKER 0910', 'VIP', 'HELO 0810'), list('VIP', 'VIP')).lines).toEqual([[0, 0], [2, undefined]])
})

/* the clocks of a line, in minutes */
const clock = (x: string) => (x.match(/\d{4}/g) ?? []).map(t => +t.slice(0, 2) * 60 + +t.slice(2))
const letter = (x: string) => x[0], digit = (x: string) => x.at(-1)!
const words = (a: string[], b: string[]) => same(a, b, [letter, letter])
const formed = (a: string[], b: string[]) => same(a, b, [letter, letter], [digit, digit])

it('D4313 the same line, though it reads differently: as many of a wording as the day with fewer has', () => {
  expect(words(['a1', 'b2'], ['b3', 'a4'])).toEqual([[0, 1], [1, 0]])
  expect(words(['a1', 'a2'], ['a1', 'a3'])).toEqual([[0, 0], [1, 1]])
  expect(words(['a1', 'a1'], ['a1', 'a3'])).toEqual([[0, 0], [1, 1]])
  // Copies count: of two on one day and one on the other, one is known again.
  expect(words(['a1', 'a2'], ['a3'])).toEqual([[0, 0]])
  expect(words(['a3'], ['a1', 'a2'])).toEqual([[0, 0]])
  // A line without a wording is known only where it reads the same.
  const nothing = () => null
  // CHANGED 24 Dec 26 (D4531, his 1B). It used to expect no place ([]): the two lines were paired later, as what is left over.
  // It now expects [[0, 0]]: a line typed over where it stands, with nothing like it on the other day, is known in its place.
  expect(same(['a1'], ['b1'], [nothing, nothing])).toEqual([[0, 0]])
  expect(same(['a1', 'b1'], ['b1'], [nothing, nothing])).toEqual([[1, 0]])
})

it('D4313 by formation only what the wording leaves, and only where one such line is left on each day', () => {
  // CHANGED 24 Dec 26 (D4531, his 1B). It used to expect [[0, 0]] alone. b1 is like nothing on the other day, so it is the line
  // typed over where it stands, and its place is known as well.
  expect(words(['a1', 'b1'], ['a2', 'c1'])).toEqual([[0, 0], [1, 1]])
  expect(formed(['a1', 'b1'], ['a2', 'c1'])).toEqual([[0, 0], [1, 1]])
  // Two left on either day: nothing says which.
  expect(formed(['a1', 'b1'], ['c1'])).toEqual([])
  expect(formed(['c1'], ['a1', 'b1'])).toEqual([])
  // One of two copies of a wording is left over, and they name different formations: nothing says which of them it is.
  expect(formed(['a1', 'a2'], ['a3', 'c1'])).toEqual([[0, 0]])
  expect(formed(['a3', 'c1'], ['a1', 'a2'])).toEqual([[0, 0]])
  // Nor does the last of them speak for both.
  expect(formed(['a1', 'a2'], ['a3', 'c2'])).toEqual([[0, 0]])
  expect(formed(['a3', 'c2'], ['a1', 'a2'])).toEqual([[0, 0]])
})

it('D4313 which copy is which: the list keeps its order if any choice does that, then the fewest lines are left over', () => {
  expect(words(['a1', 'b', 'a2'], ['b', 'a3'])).toEqual([[1, 0], [2, 1]])
  expect(words(['a1', 'b', 'a1'], ['a1', 'b', 'a2'])).toEqual([[0, 0], [1, 1], [2, 2]])
  expect(words(['a1', 'b', 'a1'], ['a2', 'b', 'a1'])).toEqual([[0, 0], [1, 1], [2, 2]])
  // CHANGED 24 Dec 26 (D4531, his 1B). It used to expect [[1, 2]] alone. x is like nothing on the other day, so it is a line typed
  // over where it stands (by a2, the earlier of the two places), and its place is known as well.
  expect(words(['x', 'a1'], ['a2', 'y', 'a3'])).toEqual([[0, 0], [1, 2]])
  // A line that reads the same is the same line, before any other of its wording, though the order is new by it.
  expect(words(['a1', 'a2'], ['a2', 'a1'])).toEqual([[0, 1], [1, 0]])
  // CHANGED 24 Dec 26. It used to expect [[1, 0], [0, 1]]: a1 became a3, past a2, in a new order. It now expects a1 gone and
  // a3 come. Allowed by D4530 (his Q2): look-alike lines that slip by exactly the gap between them are no new order.
  expect(words(['a1', 'a2'], ['a2', 'a3'])).toEqual([[1, 0]])
})

it('D4313 D3283 which copy, where the number does not say: the most alike, once a likeness is handed in', () => {
  const like = (a: string[], b: string[]) => same(a, b, [letter, letter], undefined, lineup.alike, clock)
  const kept: [string[], string[]] = [['T 0900', 'T 1000'], ['T 1010']], dragged: [string[], string[]] = [['T 0900', 'T 1000', 'S'], ['S', 'T 1010']]
  // Without one the first way is taken, as before.
  expect(words(...kept)).toEqual([[0, 0]])
  expect(words(...dragged)).toEqual([[2, 0], [0, 1]])
  expect(like(...kept)).toEqual([[1, 0]])
  expect(like(...dragged)).toEqual([[2, 0], [1, 1]])
  // Two lines left over side by side count as much as a known one: TANKER LOW was a TANKER, so the other one was retimed.
  const bare = (x: string) => x.replace(/[0-9]+/, '')
  const three: [string[], string[]] = [['HELO', 'TANKER 0900', 'TANKER 0900'], ['TANKER LOW', 'TANKER 0910']]
  expect(same(...three, [bare, bare])).toEqual([[1, 1]])
  expect(same(...three, [bare, bare], undefined, lineup.alike)).toEqual([[2, 1]])
  // Each way as alike as the other: the earlier.
  expect(like(['T 1', 'T 1'], ['T 2'])).toEqual([[0, 0]])
  expect(like(['T 1', 'T 1', 'S'], ['S', 'T 2'])).toEqual([[2, 0], [0, 1]])
})

it('D4313 a likeness is asked only where there is a choice', () => {
  const asked = (a: string[], b: string[]) => {
    let times = 0
    same(a, b, [letter, letter], undefined, () => { times++; return 0 })
    return times
  }
  expect(asked(['a1', 'b1', 'c1'], ['a2', 'b2', 'c2'])).toBe(0)
  expect(asked(['a1', 'b1', 'c1'], ['c2', 'a2', 'b2'])).toBe(0)
  expect(asked(['a1', 'a2'], ['a3'])).toBeGreaterThan(0)
  // CHANGED 24 Dec 26. It used to expect a likeness asked (more than 0): it said which look-alike went without. It now
  // expects none. Allowed by D4530 (his Q3): in a new order the nearest time says which became which.
  expect(asked(['a1', 'a2', 'c1'], ['c1', 'a3'])).toBe(0)
})

it('D4313 a line known again stands, and is one changed line, wherever it now sits', () => {
  const a = list('A1', 'B1', 'C'), b = list('C', 'A2', 'B2')
  expect(pairLines(a, b, [[2, 0], [0, 1], [1, 2]])).toEqual({ reordered: true, lines: [[0, 1], [1, 2]] })
  expect(pairLines(a, b)).toEqual({ reordered: false, lines: [[0, undefined], [1, undefined], [undefined, 1], [undefined, 2]] })
  expect(pairLines(list('A', 'R', 'A'), list('A', 'R', 'A2'), [[0, 0], [1, 1], [2, 2]])).toEqual({ reordered: false, lines: [[2, 2]] })
  expect(pairLines(list('A2', 'A'), list('H', 'A', 'A'), [[0, 1], [1, 2]])).toEqual({ reordered: false, lines: [[0, 1], [undefined, 0]] })
  expect(pairLines(list('X', 'A', 'A'), list('A', 'Y', 'A2'), [[1, 0], [2, 2]])).toEqual({ reordered: false, lines: [[2, 2], [0, undefined], [undefined, 1]] })
})

it('D3336 which of two equal copies stood goes by the likeness of what is left, as in the marks', () => {
  // HELO removed and a TANKER reworded to TANKER LOW, never HELO reworded and a TANKER removed.
  expect(pairLines(list('HELO', 'TANKER', 'TANKER'), list('TANKER LOW', 'TANKER'), [[1, 1]]))
    .toEqual({ reordered: false, lines: [[2, 0], [0, undefined]] })
})

it('D109 one out with one in, the first test before the second, and the rest alone', () => {
  const near = (x: number, y: number) => Math.abs(x - y) === 1
  expect(pairOff([1, 5, 9], [2, 5], (x, y) => x === y, near)).toEqual([[5, 5], [1, 2], [9, undefined]])
  expect(pairOff([1], [2, 0, 7], near)).toEqual([[1, 2], [undefined, 0], [undefined, 7]])
})

it('D4166 D4308 the copies that wait are the ones that make the most replacements', () => {
  const at = (place: string, token: string, kept = true) => ({ place, token, kept })
  // ALL left two rows and came to a third; Ranger came only to the second, so the second waits for him.
  const off = [at('a', 'all'), at('b', 'all')], on = [at('b', 'bane'), at('c', 'all')]
  expect([...replaced(off, on)]).toEqual([off[1], on[0]])
  const first = [at('a', 'bane'), at('c', 'all')]
  expect([...replaced(off, first)]).toEqual([off[0], first[0]])
  // As many arrivals as departures: every copy moves and none waits.
  expect(replaced(off, [...on, at('d', 'all')]).size).toBe(0)
  // A copy on a removed row never waits: its row's own line covers it.
  expect(replaced([at('a', 'all', false)], [at('a', 'bane')]).size).toBe(0)
})

it('D3283 D4313 D4531 in a new order look-alike lines go by the nearest time, and first with first where the times cannot tell', () => {
  const like = (a: string[], b: string[]) => same(a, b, [letter, letter], undefined, lineup.alike, clock)
  // The times cannot tell: 150 minutes either way. The most alike pair first (T 0610 with T 0710) would cross them.
  expect(like(['T 0600', 'T 0610', 'S'], ['S', 'T 0710', 'T 0730'])).toEqual([[2, 0], [0, 1], [1, 2]])
  // CHANGED 24 Dec 26. It used to expect [[2, 0], [0, 1], [1, 2]], first with first: 0600 became 0910. It now expects 0600 to
  // be 0610 and 0900 to be 0910. Allowed by D4530 (his Q3): the nearest time says which became which.
  expect(like(['T 0600', 'T 0900', 'S'], ['S', 'T 0910', 'T 0610'])).toEqual([[2, 0], [0, 2], [1, 1]])
  // One day has more: the nearest time says which goes without.
  expect(like(['T 0600', 'T 0610', 'T 0900', 'S'], ['S', 'T 0710', 'T 0910'])).toEqual([[3, 0], [1, 1], [2, 2]])
  expect(like(['S', 'T 0710', 'T 0910'], ['T 0600', 'T 0610', 'T 0900', 'S'])).toEqual([[0, 3], [1, 1], [2, 2]])
  // Two wordings, each in its own order, whatever the other does.
  expect(like(['T 1', 'U 1', 'T 2', 'U 2', 'S'], ['S', 'U 3', 'T 3', 'T 4', 'U 4'])).toEqual([[4, 0], [0, 2], [1, 1], [2, 3], [3, 4]])
  // As many on each day: nothing is asked.
  let times = 0
  same(['T 0600', 'T 0610', 'S'], ['S', 'T 0710', 'T 0730'], [letter, letter], undefined, () => { times++; return 0 })
  expect(times).toBe(0)
})

it('D3283 D4313 two retimed lines of one wording never cross, whatever else moved', () => {
  // a source that cannot fall into a short cycle
  let state = 554
  const rnd = (n: number) => {
    state = (state + 0x6D2B79F5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) % n
  }
  const line = () => 'TSU'[rnd(3)] + ' 0' + (6 + rnd(4)) + rnd(6) + '0'
  let newOrder = 0
  for (let k = 0; k < 4000; k++) {
    const a = Array.from({ length: 2 + rnd(5) }, line), b = Array.from({ length: 2 + rnd(5) }, line)
    const places = same(a, b, [letter, letter], undefined, lineup.alike)
    // No clock is handed in, so nothing but their order tells two look-alikes apart (D4531).
    if (places.some(([i, j]) => places.some(([p, q]) => i < p && j > q))) newOrder++
    const again = places.filter(([i, j]) => a[i] !== b[j])
    for (const [i, j] of again) for (const [p, q] of again) if (a[i][0] === a[p][0] && i < p) expect(j < q, JSON.stringify([a, b])).toBe(true)
  }
  expect(newOrder).toBeGreaterThan(1000)
})

it('D4313 a wording whose lines name different formations counts against "exactly one" for each of them', () => {
  // a1 and a2 are one wording and both are left over; b1 names formation 1 as well: two lines are left for it.
  expect(formed(['a1', 'a2', 'b1'], ['c1'])).toEqual([])
  expect(formed(['c1'], ['a1', 'a2', 'b1'])).toEqual([])
  // With a2 gone it is the only line left for formation 1, as before.
  expect(formed(['a2', 'b1'], ['c1'])).toEqual([[1, 0]])
})

it('D4531 after a slip the places are every line that stood, and no equal copy is chosen again', () => {
  const slip: [string[], string[]] = [['T 0900', 'H 1000', 'T 0900', 'T 1100', 'B 1200'], ['J 0900', 'H 1000', 'T 0900', 'H 1000', 'T 1100', 'T 1000']]
  const { places, whole } = sameLines(...slip, [letter, letter], undefined, lineup.alike, clock)
  // The first T 0900 stood, below an H, and the second is let go, as T 1100 alone passed it.
  expect({ places, whole }).toEqual({ places: [[0, 2], [1, 3], [3, 4]], whole: true })
  const said = (whole: boolean) => pairLines(list(...slip[0]), list(...slip[1]), places, lineup.alike, whole)
  expect(said(true).reordered).toBe(false)
  expect(said(true).lines).toHaveLength(4)
  // Left to choose among the equal copies again, the lineup finds a story one line shorter that the ruling does not allow.
  expect(said(false).lines).toHaveLength(3)
  // Wherever the tests themselves decide, the lineup may choose, as the traffic marks do (D3336).
  expect(sameLines(['a1', 'b'], ['a2', 'b'], [letter, letter]).whole).toBe(false)
  expect(sameLines(['a1', 'b'], ['b', 'a2'], [letter, letter]).whole).toBe(false)
})

/* D4532 (24 Dec 26). The two faults the last readers found, at the matching itself. A line here is written with @ where a clock
   stands: its words are the line without them, and `apart` the same words with a mark where each clock stood (units.ts). */
it('D4532 D4531 Q1 reads a line\'s words stretch by stretch, and a line typed over is not sent past a new line to a copy of another', () => {
  const bare = (x: string) => x.replace(/@/g, ' ').split(' ').filter(Boolean).join(' '), apart = (x: string) => x.replace(/@/g, ' | ')
  const at = (x: string) => (x.match(/@/g) ?? []).map((_c, k) => 540 + 60 * k)
  const q1 = (a: string[], b: string[], told = true) => same(a, b, [bare, bare], undefined, lineup.alike, at, told ? [apart, apart] : undefined)
  // 20 PAX typed after the C130's two times: words added, and its old words typed again below are a line added (2A)
  const pax: [string[], string[]] = [['C130 @ - @', 'TANKER @'], ['C130 @ - @ 20 PAX', 'TANKER @', 'C130 @ - @']]
  expect(q1(...pax)).toEqual([[0, 0], [1, 1]])
  expect(q1(pax[1], pax[0]), 'backwards').toEqual([[0, 0], [1, 1]])
  // not told where the clocks stood, 130 - 20 reads as a range, one word: the line typed again is taken for the old line
  expect(q1(...pax, false)).toEqual([[0, 2], [1, 1]])
  // a range typed in one stretch is one word still, so FL240 made FL240 - 260 is no word added
  expect(q1(['JET FL240 @', 'TANKER @'], ['JET FL240 - 260 @', 'TANKER @', 'JET FL240 @'])).toEqual([[0, 2], [1, 1]])
  // HELO typed over by BUS, a TANKER typed again at the foot: BUS stands in HELO's place, and the lineup says which TANKER stood
  expect(q1(['HELO @', 'TANKER @'], ['BUS @', 'TANKER @', 'TANKER @'])).toEqual([[0, 0], [1, 1]])
  expect(q1(['BUS @', 'TANKER @', 'TANKER @'], ['HELO @', 'TANKER @']), 'backwards').toEqual([[0, 0], [1, 1]])
  expect(q1(['HELO @', 'TANKER @', 'VAN @', 'JET @'], ['BUS @', 'TANKER @', 'CAR @', 'JET @', 'TANKER @', 'JET @'])).toEqual([[0, 0], [1, 1], [2, 2], [3, 3]])
  // with nothing but a copy above it, a line typed over goes to the most alike as before (D3283): no new line is in its place
  expect(q1(['HELO @', 'TANKER @'], ['TANKER @', 'BUS @', 'TANKER @'])).toEqual([[0, 0], [1, 2]])
})
