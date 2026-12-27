import { describe, expect, it } from 'vitest'
import { _carriedDays } from '../../state/person-delete'
import { carriedShift } from './carried'
import { addDays } from './period'

const iso = (n: number) => new Date(Date.UTC(2026, 6, n)).toISOString().slice(0, 10)
function perms<T>(a: T[]): T[][] {
  return a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]))
}

const july = (...days: number[]) => new Set(days.map(iso))

describe('D4242 D4069 — a move pairs each carried day with its landing', () => {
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
})

/* D1545 — try all subsets and shifts below, independently of how a candidate is chosen.
   A mapping must reproduce the dates after the move with every unpaired day left in place. */
describe.each(['posting guard', 'given order'])('small moves through %s', mode => {
  function landings(before: Set<string>, after: Set<string>) {
    if (mode === 'posting guard') return _carriedDays(before, after)
    const pairs = carriedShift(before, after)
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

/* D1541, D1545 — the posting guard before the bell shared its calculation. Keep this independent of
   carriedShift so a different choice between two possible moves cannot change both sides of the test. */
function oldCarried(lost: ReadonlySet<string>, gained: ReadonlySet<string>): Set<string> {
  if (lost.size !== gained.size) return new Set()
  const gone = [...lost].filter(day => !gained.has(day)).sort()
  if (!gone.length) return new Set()
  const first = Date.parse(gone[0]!)
  for (const target of gained) {
    const shift = (Date.parse(target) - first) / 86_400_000
    const moved = new Set(gone), landings = new Set<string>()
    for (const day of moved) {
      const to = addDays(day, shift)
      if (!gained.has(to)) break
      landings.add(to)
      if (lost.has(to)) moved.add(to)
    }
    if (landings.size === moved.size) return landings
  }
  return new Set()
}

describe('D4242 — the guard after deletion across New Year', () => {
  const days = Array.from({ length: 9 }, (_, i) => addDays('2026-12-27', i))
  const subsets = Array.from({ length: 1 << days.length }, (_, mask) => days.filter((_, i) => mask & (1 << i)))
  const small = subsets.filter(set => set.length <= 5)
  function checkOrder(before: Set<string>, after: Set<string>) {
    const expected = [...oldCarried(before, after)], actual = [..._carriedDays(before, after)]
    if (expected.join() !== actual.join()) {
      throw new Error(JSON.stringify({ before: [...before], after: [...after], expected, actual }))
    }
    return actual
  }

  it('agrees with the old guard on every equal-size pair of subsets in both landing orders', () => {
    let count = 0
    for (const b of subsets) for (const a of subsets) {
      if (b.length !== a.length) continue
      const before = new Set(b)
      checkOrder(before, new Set(a))
      checkOrder(before, new Set([...a].reverse()))
      count += 2
    }
    expect(count).toBe(97_240)
  })

  it('keeps the same landings in the same order for four orders of each side through five days', () => {
    const rank = (d: string) => (d.charCodeAt(9) * 7 + d.charCodeAt(8)) % 5
    const orders = small.flatMap(a => [
      new Set(a), new Set([...a].reverse()), new Set([...a.slice(1), ...a.slice(0, 1)]),
      new Set([...a].sort((x, y) => rank(x) - rank(y))),
    ])
    let count = 0
    for (const before of orders) for (const after of orders) {
      checkOrder(before, after)
      count++
    }
    expect(count).toBe(2_334_784)
  })

  it('every answer reproduces the dates with a single shift and all other days left in place', () => {
    const sets = small.map(a => new Set(a))
    for (const before of sets) for (const after of sets) {
      const pairs = carriedShift(before, after)
      if (!pairs.size) continue
      const shifts = new Set([...pairs].map(([from, to]) => Date.parse(to) - Date.parse(from)))
      const rebuilt = new Set([...before].map(day => pairs.get(day) ?? day))
      if (shifts.size !== 1 || shifts.has(0) || [...pairs.keys()].some(day => !before.has(day)) ||
          rebuilt.size !== after.size || [...rebuilt].some(day => !after.has(day))) {
        throw new Error(JSON.stringify({ before: [...before], after: [...after], pairs: [...pairs] }))
      }
    }
  })

  it('explains every shift of any subset landing clear of the days that stay', () => {
    for (const b of small) for (let mask = 1; mask < 1 << b.length; mask++) {
      const moving = b.filter((_, i) => mask & (1 << i)), stay = b.filter(d => !moving.includes(d))
      const before = new Set(b)
      for (let shift = -8; shift <= 8; shift++) {
        if (!shift) continue
        const land = moving.map(d => addDays(d, shift))
        if (land.some(d => stay.includes(d))) continue
        if (!checkOrder(before, new Set([...stay, ...land])).length) {
          throw new Error(JSON.stringify({ before: b, moving, shift }))
        }
      }
    }
  })
})
