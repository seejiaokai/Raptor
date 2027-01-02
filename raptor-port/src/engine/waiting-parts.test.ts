/* EACH PART OF A BOX IS ITS OWN MAKER'S (engine/waiting.ts partsOf; D99, D4780). A row's name, its cancel, the reason and its red box ride one
   box of the day (engine/restore.ts dayKeys), and nothing in the app lists those parts any more: they are read off the box by their place.
   So here is the list, and it is held against the boxes themselves: a part, or a box of several parts, added to the app later fails this
   test until it is written here too, with how it is changed; and then it is changed by one person beside every other part changed by
   another, and each must be kept and named by itself. */
import { describe, expect, it } from 'vitest'
import { DAYS } from './data'
import { dayKeys } from './restore'
import { ridKey } from './rowids'
import type { Day } from './schema'
import { unitsOf } from './units'
import { handsOf, whatChanged, type Act } from './waiting'

const di = 0, U = '␟'
type Set = (d: any) => void
const pub = (blk: string): Set => d => { d.npub = [...(d.npub || []), blk] }
const on = (at: (d: any) => any) => (field: string, value: unknown): Set => d => { at(d)[field] = value }
const crew = on(d => d.allhands[0]), wave = on(d => d.waves[0]), form = on(d => d.waves[0].formations[0]), jet = on(d => d.waves[0].formations[0].aircraft[0])
const block = on(d => d.dutywaves[0]), duty = on(d => d.dutywaves[0].rows[0]), sim = on(d => d.sims.oft[0]), ground = on(d => d.ground[0])
const store = (k: string, v: unknown): Set => d => { d.waves[0].formations[0].aircraft[0].opts[k] = v }
/** every box of several parts: how each part is changed, in the box's own order. null: never changed by itself, for the reason beside it */
const BOXES: Record<string, (Set | null)[]> = {
  [`sn:${di}`]: [d => { d.simnotes = 'NEW WORDS' }, pub('sn')],
  [`pn:${di}`]: [d => { d.prognotes = 'NEW WORDS' }, pub('pn')],
  [`dtn:${di}`]: [d => { d.dutynotes = 'NEW WORDS' }, pub('dtn')],
  [`gn:${di}`]: [d => { d.grndnotes = 'NEW WORDS' }, pub('gn')],
  [`ap:${di}.0.prog`]: [crew('prog', 'NEW NAME'), crew('cx', true), crew('cxr', 'WX'), crew('flag', true), crew('info', true)],
  [`wl:${di}.0`]: [wave('label', 'NEW NAME'), wave('night', true), wave('kind', 'sc'), wave('standalone', true), wave('noconf', true)],
  [`ff:${di}.0.0.cs`]: [form('cs', 'NEW'), form('cx', true), form('shift', 'NIGHT'), form('cxr', 'WX')],
  [`fr:${di}.0.0.0`]: [jet('rmks', 'NEW WORDS'), jet('cx', true), jet('cxr', 'WX'), jet('flag', true), jet('role', 'ALERT'), jet('spare', true), jet('fly', true)],
  [`st:${di}.0.0.0`]: [store('tpod', true), store('nav', true), store('bombs', '2 X GBU'), store('tk2', false)],
  [`dl:${di}.0`]: [block('label', 'NEW NAME'), block('sa', 'w9'), block('noconf', true)],
  [`dr:${di}.0.0.role`]: [duty('role', 'NEW NAME'), duty('cx', true), duty('flag', true), duty('cxr', 'WX')],
  [`sr:${di}.oft.0.label`]: [sim('label', 'NEW NAME'), sim('who', 'NEW'), sim('cx', true), sim('flag', true), sim('cxr', 'WX')],
  /* (the last: the input a row came from, which is the row itself) */
  [`gr:${di}.0.prog`]: [ground('prog', 'NEW NAME'), ground('cx', true), ground('flag', true), ground('info', true), ground('cxr', 'WX'), null],
}

/* a day with one of each, every part of it as it is before anybody touches it */
const plain = (): Day => {
  const d = structuredClone(DAYS[di]) as any
  Object.assign(d, { simnotes: 'WORDS', prognotes: 'WORDS', dutynotes: 'WORDS', grndnotes: 'WORDS', npub: [] })
  d.waves = [{ rid: 'w1', label: 'WAVE 1', night: false, intimes: [], traffic: [], formations: [{ rid: 'f1', cs: 'VL', msn: 'BFM', to: '09:00', ld: '10:00', br: '07:30', rl: '', aircraft: [{ rid: 'j1', p: 'rocky', w: '', rmks: '', area: null, atime: null, opts: { tk2: true } }] }] }]
  d.allhands = [{ rid: 'a1', prog: 'BRIEF', str: '06:00', end: '06:30', who: [] }]
  d.dutywaves = [{ rid: 'b1', label: 'Duty', rows: [{ rid: 'd1', role: 'SDO', id: 'yeti', str: '07:30', end: '17:30' }] }]
  d.sims = { oft: [{ rid: 's1', label: 'EP-4', str: '09:00', end: '10:30', pax: ['boosh'] }] }
  d.ground = [{ rid: 'g1', prog: 'FITNESS', str: '08:00', end: '09:00', who: 'dice' }]
  return d as Day
}
const boxesOf = (d: Day) => dayKeys(d, di) as Map<string, string>
const after = (d: Day, ...sets: Set[]) => { const n = structuredClone(d); for (const s of sets) s(n); return n }
const every = (box: string) => BOXES[box]!.filter((s): s is Set => !!s)

describe('each part of a box is its own maker’s', () => {
  it('the list here holds every box the app makes of several parts, and every part', () => {
    const all = after(plain(), ...Object.keys(BOXES).flatMap(every)), several = [...boxesOf(all)].filter(([, v]) => v.includes(U) || v.startsWith('{'))
    expect(several.map(([k]) => k).sort()).toEqual(Object.keys(BOXES).sort())
    for (const [k, v] of several) expect([k, v.startsWith('{') ? Object.keys(JSON.parse(v)).length + 1 : v.split(U).length]).toEqual([k, BOXES[k]!.length])
  })

  it.each(Object.keys(BOXES))('%s: two people, two parts, each part kept and named by itself', box => {
    const day = plain(), days: Day[] = []
    days[di] = day
    const key = ridKey(box, days), sets = every(box)
    const about = (acts: Act<number>[], live: Day) => { const u = unitsOf(day, live, di).filter(x => x.boxes.some(b => b.addr === box)); expect(u, box).toHaveLength(1); return handsOf(acts, day, live, di).unit(u[0]!) }
    for (const [i, first] of sets.entries()) for (const [j, second] of sets.entries()) {
      if (i === j) continue
      const a = after(day, first), b = after(a, second), one = whatChanged(day, a, di), two = whatChanged(a, b, di), back = whatChanged(b, a, di), its = (d: typeof one) => Object.keys(d?.at ?? {}).filter(k => k.startsWith(`b|${key}|`))
      expect(its(one), `part ${i}`).toHaveLength(1)
      expect(its(two), `part ${j}`).toHaveLength(1)
      expect(its(one)).not.toEqual(its(two))
      /* the second is the newest; taken back by its own maker, the first person's part waits alone, and is theirs */
      expect(about([{ by: 1, did: one! }], a)).toBe(1)
      expect(about([{ by: 1, did: one! }, { by: 2, did: two! }], b)).toBe(2)
      expect(about([{ by: 1, did: one! }, { by: 2, did: two! }, { by: 2, did: back! }], a), `${box}: part ${i}, with ${j} changed and put back`).toBe(1)
    }
  })
})
