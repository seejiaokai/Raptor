/* WHO PUT EACH PERSON ON A PLACE THAT HOLDS SEVERAL, AT RANDOM (engine/waiting.ts `person`; D99, D4780). A person stands on MASS BRIEF once; a
   placeholder ("ALL AVAIL", "ANY") can stand there twice, for two different people, put on by two hands. Held against A RECORD OF ITS OWN:
   it writes down, at each press, who left the list and who came for them, and never looks at the app's. Of two placeholders alike nobody can
   see which was taken off again, so then either coming will do, and "earlier" too. */
import { describe, expect, it } from 'vitest'
import { inputRowIds, placeOf } from './canonical'
import { DAYS } from './data'
import { whoId } from './people'
import { ensureRowIds, ridKey } from './rowids'
import type { Day } from './schema'
import { unitsOf } from './units'
import { handsOf, whatChanged, type Act } from './waiting'

const di = 0
const PEOPLE = ['bane', 'pike', 'rocky', 'split'], HOLDERS = ['ALL AVAIL', 'ANY'].map(x => String(whoId(x) || x))
const dice = (seed: number) => { let n = seed * 7919 + 13; return (k: number) => { n = (n * 48271) % 2147483647; return n % k } }
const dayWith = (who: string[]): Day => { ensureRowIds(DAYS as any); const d = structuredClone(DAYS[di]) as any; d.allhands[0].who = who; return d }
/** one coming or going the day still shows: who, by which press, and who went or came for them in it */
type Step = { who: string; by: number; other: string }

function round(seed: number, presses: number) {
  const r = dice(seed), start: string[] = []
  for (let k = 1 + r(3); k > 0; k--) { const x = [...PEOPLE, ...HOLDERS][r(6)]!; if (!start.includes(x) || HOLDERS.includes(x)) start.push(x) }
  /* each cell: who is in it, and the coming that put them there (null: they were there as the day went out) */
  let cells: { who: string; came: Step | null }[] = start.map(who => ({ who, came: null }))
  const issued = dayWith(start), told: Act<number>[] = [], trail = [JSON.stringify(start)], gone: Step[] = [], all = { true: [] as Step[], false: [] as Step[] }
  let before = issued
  for (let by = 0; by < presses; by++) {
    const free = [...PEOPLE.filter(p => !cells.some(c => c.who === p)), ...HOLDERS], x = free[r(free.length)]!, i = cells.length ? r(cells.length) : 0, how = r(10)
    /* (somebody who was there as the day went out and is put back has not gone; nor has a placeholder of the same words) */
    const comes = (other: string): Step | null => { const k = gone.findIndex(g => g.who === x); all.true.push({ who: x, by, other }); if (k < 0) return { who: x, by, other }; gone.splice(k, 1); return null }
    const goes = (other: string) => { const c = cells[i]!; all.false.push({ who: c.who, by, other }); if (!c.came) gone.push({ who: c.who, by, other }) }
    if (how < 6 && cells.length) { if (cells[i]!.who === x) continue; const old = cells[i]!.who; goes(x); const came = comes(old); cells = cells.map((c, j) => (j === i ? { who: x, came } : c)) }
    else if (how < 8 && cells.length < 4) cells = [...cells, { who: x, came: comes('') }]
    else if (cells.length) { goes(''); cells = cells.filter((_, j) => j !== i) } else continue
    const after = dayWith(cells.map(c => c.who)), did = whatChanged(before, after, di)
    if (did) told.push({ by, did })
    trail.push(`${by}: ${JSON.stringify(cells.map(c => c.who))}`)
    before = after
  }
  return { issued, live: before, told, trail, all, gone, came: cells.flatMap(c => (c.came ? [c.came] : [])) }
}

function check(seed: number, presses: number) {
  const { issued, live, told, trail, all, gone, came } = round(seed, presses), hands = handsOf(told, issued, live, di), rows = inputRowIds(issued, live), bad: unknown[] = []
  const days = [issued, live].map(d => { const l: Day[] = []; l[di] = d; return l })
  let names = 0, nobody = 0, twice = 0
  const units = unitsOf(issued, live, di), alikes = (x: { from: string | null; to: string | null }) => units.filter(u => u.aspect === 'who' && u.boxes.some(b => (b.from || '') === (x.from || '') && (b.to || '') === (x.to || ''))).length
  for (const u of units) for (const b of u.aspect === 'who' ? u.boxes : []) {
    if (!b.addr.startsWith(`a:${di}.0.`)) continue
    const place = placeOf(ridKey(b.addr, days[b.was ? 0 : 1]!), rows), got: ({ by: number; doubt?: true } | null)[] = [], sides: Step[][] = []
    let sure = true
    for (const [who, other, on, mine] of [[b.from, b.to, false, gone], [b.to, b.from, true, came]] as const) {
      if (!who) continue
      const act = hands.person(u, place, who, on, other || ''), stand = mine.filter(s => s.who === who), alike = HOLDERS.includes(who) ? all[`${on}`].filter(s => s.who === who) : stand
      /* (come and gone both: nobody saw which of two alike it was) */
      const mixed = HOLDERS.includes(who) && all[`${!on}`].some(s => s.who === who)
      /* (whom they came for, or went for, of those the day still shows gone, or come) */
      const forWhom = (s: Step) => ((on ? gone : came).some(g => g.who === s.other) ? s.other : '')
      const its = stand.filter(s => forWhom(s) === (other || '')), may = mixed ? alike : its.length && alikes(b) < 2 ? its : stand
      twice += stand.length > 1 ? 1 : 0
      got.push(act ?? null); sides.push(may); sure &&= !mixed
    }
    /* the line is theirs who did the later of its two halves */
    const last = Math.max(...got.map(g => g?.by ?? -1)), by = got.includes(null) || got.every(g => g!.by !== last || g!.doubt) ? null : last, may = new Set(sides.reduce<number[]>((l, side) => l.flatMap(x => side.map(s => Math.max(x, s.by))), [-1]))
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
