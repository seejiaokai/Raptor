/* WHO PUT EACH PERSON ON A PLACE THAT HOLDS SEVERAL, AT RANDOM (engine/waiting.ts `person`; D99, D4780). A person stands on MASS BRIEF once; a
   placeholder ("ALL AVAIL", "ANY") can stand there twice, for two different people, put on by two hands. Held against A RECORD OF ITS OWN:
   it writes down, for each place on the row, who went out in it, who stands in it, and the press that did either, and never looks at the app's.
   A place emptied stays there, empty, as on the page, so of two placeholders alike this record knows which was taken off again, and so
   must the app. One thing alone nobody can tell: a placeholder put back where several alike had been taken off by different presses. */
import { describe, expect, it } from 'vitest'
import { inputRowIds, placeOf } from './canonical'
import { DAYS } from './data'
import { whoId } from './people'
import { ensureRowIds, ridKey } from './rowids'
import type { Day } from './schema'
import { unitsOf } from './units'
import { handsOf, whatChanged, type Act } from './waiting'

const di = 0
const PEOPLE = ['bane', 'pike', 'rocky', 'split'], HOLDERS = ['ALL AVAIL', 'ALL'].map(x => String(whoId(x) || x))
const dice = (seed: number) => { let n = seed * 7919 + 13; return (k: number) => { n = (n * 48271) % 2147483647; return n % k } }
const dayWith = (who: string[]): Day => { ensureRowIds(DAYS as any); const d = structuredClone(DAYS[di]) as any; d.allhands[0].who = who; return d }
/** a place on the row: who went out in it, who stands in it, and the press that put them there, and that took off who went out (null: none). `or`:
 *  another press that may be the one, for which of several alike was put back is not known. `home`: the place it went out in, for one that came back in another */
type Place = { was: string; who: string; put: number | null; took: number | null; or?: number[]; home?: Place }

function round(seed: number, presses: number) {
  const r = dice(seed), start: string[] = []
  for (let k = 1 + r(3); k > 0; k--) { const x = [...PEOPLE, ...HOLDERS][r(6)]!; if (!start.includes(x) || HOLDERS.includes(x)) start.push(x) }
  let places: Place[] = start.map(who => ({ was: who, who, put: null, took: null }))
  const issued = dayWith(start), told: Act<number>[] = [], trail = [JSON.stringify(start)]
  let before = issued
  /** whoever stands in a place now, by this press */
  const set = (p: Place, who: string, by: number) => {
    if (p.home) { p.home.took = by; p.home.or = undefined; p.home = undefined }
    if (who === p.was) {
      Object.assign(p, { who, put: null, took: null, or: undefined })
      for (const x of places) if (x.home === p) { x.home = undefined; x.put = by }
      return
    }
    if (p.who === p.was) p.took = by
    p.who = who; p.put = by
    /* one that comes as one alike is gone is that one again: the last to go */
    const gone = who ? places.filter(x => x.was === who && x.who !== who && x.took != null).sort((x, y) => y.took! - x.took!) : []
    if (!gone.length) return
    const could = gone.flatMap(x => [x.took!, ...(x.or ?? [])])
    p.put = null; p.home = gone[0]!; gone[0]!.took = null
    for (const x of gone.slice(1)) x.or = could
  }
  for (let by = 0; by < presses; by++) {
    const free = [...PEOPLE.filter(p => !places.some(c => c.who === p)), ...HOLDERS], x = free[r(free.length)]!, i = places.length ? r(places.length) : 0, how = r(10)
    if (how < 6 && places.length) { if (places[i]!.who === x) continue; set(places[i]!, x, by) }
    else if (how < 8 && places.length < 5) { places.push({ was: '', who: '', put: null, took: null }); set(places[places.length - 1]!, x, by) }
    else if (places[i]?.who) set(places[i]!, '', by)
    else continue
    /* (the empty places after the last one filled are not kept; what went out in them is) */
    let end = places.length; while (end && !places[end - 1]!.who) end--
    const now = places.slice(0, end).map(c => c.who), after = dayWith(now), did = whatChanged(before, after, di)
    if (did) told.push({ by, did })
    trail.push(`${by}: ${JSON.stringify(now)}`)
    before = after
  }
  return { issued, live: before, told, trail, places }
}

function check(seed: number, presses: number) {
  const { issued, live, told, trail, places } = round(seed, presses), hands = handsOf(told, issued, live, di), rows = inputRowIds(issued, live), bad: unknown[] = []
  const days = [issued, live].map(d => { const l: Day[] = []; l[di] = d; return l })
  let names = 0, nobody = 0, twice = 0
  const units = unitsOf(issued, live, di), alikes = (x: { from: string | null; to: string | null }) => units.filter(u => u.aspect === 'who' && u.boxes.some(b => (b.from || '') === (x.from || '') && (b.to || '') === (x.to || ''))).length
  for (const u of units) for (const b of u.aspect === 'who' ? u.boxes : []) {
    if (!b.addr.startsWith(`a:${di}.0.`)) continue
    const place = placeOf(ridKey(b.addr, days[b.was ? 0 : 1]!), rows), got: ({ by: number; doubt?: true } | null)[] = [], sides: number[][] = []
    let sure = true
    for (const [who, other, on] of [[b.from, b.to || '', false], [b.to, b.from || '', true]] as const) {
      if (!who) continue
      const act = hands.person(u, place, who, on, other)
      const stand = places.filter(p => (on ? p.who === who && p.was !== who && p.put != null : p.was === who && p.who !== who && p.took != null)), very = stand.filter(p => (on ? p.was : p.who) === other)
      const its = very.length >= alikes(b) ? very : stand, may = its.flatMap(p => (on ? [p.put!] : [p.took!, ...(p.or ?? [])]))
      twice += stand.length > 1 ? 1 : 0
      got.push(act ?? null); sides.push(may); sure &&= !its.some(p => p.or)
    }
    /* the line is theirs who did the later of its two halves */
    const last = Math.max(...got.map(g => g?.by ?? -1)), by = got.includes(null) || got.every(g => g!.by !== last || g!.doubt) ? null : last, may = new Set(sides.reduce<number[]>((l, side) => l.flatMap(x => side.map(s => Math.max(x, s))), [-1]))
    names++; if (by == null) nobody++
    if (by == null ? sure && may.size === 1 : !may.has(by)) bad.push({ seed, from: b.from, to: b.to, got, may: [...may], trail })
  }
  return { bad, names, nobody, twice }
}

describe('people on a list, at random', { timeout: 120_000 }, () => {
  it('each coming and each going names the very press, two placeholders alike too', () => {
    const bad: unknown[] = []
    let names = 0, nobody = 0, twice = 0
    for (let seed = 1; seed <= 600 && bad.length < 4; seed++) { const x = check(seed, 2 + seed % 6); bad.push(...x.bad); names += x.names; nobody += x.nobody; twice += x.twice }
    expect(bad.slice(0, 4).map(b => JSON.stringify(b))).toEqual([])
    expect(names).toBeGreaterThan(900)
    expect(twice).toBeGreaterThan(50)
    expect(nobody / names, `${nobody} of ${names}`).toBeLessThan(0.07)
  })
})
