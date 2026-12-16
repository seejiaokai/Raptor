import { describe, expect, it } from 'vitest'
import { _carriedDays } from '../../state/person-delete'
import { carriedShift } from './carried'

const iso = (n: number) => new Date(Date.UTC(2026, 6, n)).toISOString().slice(0, 10)
function perms<T>(a: T[]): T[][] {
  return a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]))
}

const july = (...days: number[]) => new Set(days.map(iso))

describe('D1545 D4069 — a move pairs each carried day with its landing', () => {
  it('follows the overlapping pair and the day after the gap', () => {
    expect(carriedShift(july(20, 21, 23), july(21, 22, 24))).toEqual(new Map([
      [iso(20), iso(21)], [iso(21), iso(22)], [iso(23), iso(24)],
    ]))
  })
  it('leaves unmoved days out of a partial move', () => {
    expect(carriedShift(july(20, 21, 22, 23), july(20, 21, 25, 26))).toEqual(new Map([
      [iso(22), iso(25)], [iso(23), iso(26)],
    ]))
  })
  it('returns no pairs without a common shift', () => {
    expect(carriedShift(july(20, 23), july(22, 24))).toEqual(new Map())
  })
  it('returns no pairs for unequal counts', () => {
    expect(carriedShift(july(20, 21), july(22, 23, 24))).toEqual(new Map())
  })
  it('returns no pairs for unchanged dates', () => {
    expect(carriedShift(july(20, 21), july(21, 20))).toEqual(new Map())
  })
  it('follows the overlapping day back across New Year', () => {
    const before = new Set(['2027-01-01', '2027-01-02', '2027-01-04'])
    const after = new Set(['2026-12-31', '2027-01-01', '2027-01-03'])
    expect(carriedShift(before, after)).toEqual(new Map([
      ['2027-01-01', '2026-12-31'], ['2027-01-02', '2027-01-01'], ['2027-01-04', '2027-01-03'],
    ]))
  })

  it('D4069: the posting guard tries the landing dates in their given order', () => {
    const before = new Set([iso(21), iso(22)])
    expect(_carriedDays(before, new Set([iso(20), iso(21)]))).toEqual(new Set([iso(20)]))
    expect(_carriedDays(before, new Set([iso(21), iso(20)]))).toEqual(new Set([iso(20), iso(21)]))
  })

  it('keeps the posting guard’s first explanation by default', () => {
    const before = july(21, 22), after = july(20, 21)
    const pairs = carriedShift(before, after)
    expect(pairs).toEqual(new Map([[iso(22), iso(20)]]))
    expect(new Set(pairs.values())).toEqual(_carriedDays(before, after))
  })
  it('D1142: nearest first carries both days back one day in either order', () => {
    for (const after of [july(20, 21), july(21, 20)]) {
      expect(carriedShift(july(21, 22), after, { nearestFirst: true })).toEqual(new Map([
        [iso(21), iso(20)], [iso(22), iso(21)],
      ]))
    }
  })
})

/* D1545, D1142 — try all subsets and shifts below, independently of how a candidate is chosen.
   A mapping must reproduce the dates after the move with every unpaired day left in place. */
describe.each(['posting guard', 'given order', 'nearest first'])('small moves through %s', mode => {
  function landings(before: Set<string>, after: Set<string>) {
    if (mode === 'posting guard') return _carriedDays(before, after)
    const pairs = carriedShift(before, after, { nearestFirst: mode === 'nearest first' })
    if (pairs.size) {
      const shifts = new Set([...pairs].map(([from, to]) => Date.parse(to) - Date.parse(from)))
      const result = new Set([...before].map(day => pairs.get(day) ?? day))
      if (shifts.size !== 1 || shifts.has(0) || [...pairs.keys()].some(day => !before.has(day)) ||
          result.size !== after.size || [...after].some(day => !result.has(day))) {
        throw new Error(JSON.stringify({ before: [...before], after: [...after], pairs: [...pairs] }))
      }
    }
    return new Set(pairs.values())
  }

  it('accepts every one-shift move of part of a leave, whatever order the days are listed in, and names every newly held day', () => {
    const bad: string[] = []
    for (let mask = 1; mask < 64; mask++) {
      const lost = [0, 1, 2, 3, 4, 5].filter(i => mask & (1 << i)).map(i => i + 10)
      for (let sub = 1; sub < (1 << lost.length); sub++) {
        const S = lost.filter((_, i) => sub & (1 << i)), stay = lost.filter(d => !S.includes(d))
        for (const k of [-4, -3, -2, -1, 1, 2, 3, 4]) {
          const land = S.map(d => d + k)
          if (land.some(d => stay.includes(d))) continue
          const gained = [...stay, ...land]
          if (gained.every(d => lost.includes(d))) continue
          const orders = gained.length <= 5 ? perms(gained) : [gained, [...gained].reverse()]
          for (const order of orders) {
            const got = landings(new Set(lost.map(iso)), new Set(order.map(iso)))
            const fresh = gained.filter(d => !lost.includes(d)).map(iso)
            if (!got.size || fresh.some(d => !got.has(d))) bad.push(JSON.stringify({ lost, S, k, order, got: [...got] }))
          }
        }
      }
    }
    expect(bad.slice(0, 5)).toEqual([])
  })

  it('refuses a change that no single shift explains', () => {
    const bad: string[] = []
    const sets: number[][] = []
    for (let mask = 1; mask < 256; mask++) sets.push([0, 1, 2, 3, 4, 5, 6, 7].filter(i => mask & (1 << i)).map(i => i + 10))
    for (const lost of sets) for (const gained of sets) {
      if (lost.length > 4 || gained.length !== lost.length) continue
      const got = landings(new Set(lost.map(iso)), new Set(gained.map(iso)))
      if (!got.size) continue
      let ok = false
      for (let sub = 1; sub < (1 << lost.length) && !ok; sub++) for (let k = -8; k <= 8 && !ok; k++) {
        if (!k) continue
        const S = lost.filter((_, i) => sub & (1 << i)), stay = lost.filter(d => !S.includes(d))
        const g = [...stay, ...S.map(d => d + k)]
        ok = new Set(g).size === g.length && g.length === gained.length && g.every(d => gained.includes(d))
      }
      if (!ok) bad.push(JSON.stringify({ lost, gained, got: [...got] }))
    }
    expect(bad.slice(0, 5)).toEqual([])
  })
})
