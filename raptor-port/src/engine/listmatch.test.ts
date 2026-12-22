/* The matching on its own, without a day around it. What it means for a day: units-match.test.ts, units-count.test.ts. */
import { expect, it } from 'vitest'
import * as lineup from './lineup'
import { match, pairLines, pairOff, replaced, type Entry } from './listmatch'
import * as marks from './trafficmarks'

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
