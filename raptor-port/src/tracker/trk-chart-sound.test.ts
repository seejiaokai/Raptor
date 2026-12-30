/* [TRK-EVENTS-LIST-UNCHECKED] THE ONE RULE FOR A SOUND CHART (app/fileFormat.js: eventFault, chartFault, openable,
   respeltNumbers), by itself, in plain Node — no page, no store. The three doors that use it are pressed in
   trk-events-list.test.ts (the engine) and trk-events-list-app.test.tsx (the whole app). */
import { describe, expect, it } from 'vitest'
import * as FMT from './app/fileFormat.js'
import { SYLLABI } from './data/syllabi.js'
import { rng } from '../test-support/undo-rng'
import { randomList } from '../test-support/trk-chart-random'
const F: any = FMT
const ev = (id: any, more: any = {}) => ({ id, type: 'sim', prereqs: [], ...more })
const fileOf = (events: any) => ({ format: 'ocu-tracker', version: 2, contains: { charts: true }, charts: { order: ['X'], syllabi: { X: events } } })
const importSays = (events: any): string | null => { try { F.readFile(fileOf(events)); return null } catch (e: any) { return String(e.message) } }
/* every name a plain table in the browser already carries */
const INHERITED = Object.getOwnPropertyNames(Object.prototype)

describe('one event against the rule', () => {
  it('a sound event has no fault', () => {
    expect(F.eventFault(ev('A'))).toBeNull()
    expect(F.eventFault({ id: 'A' }), 'prerequisites left out are none').toBeNull()
    expect(F.eventFault({ id: 'A', prereqs: null })).toBeNull()
    expect(F.eventFault(ev('A', { prereqs: ['NOT-ON-THE-CHART', ''] })), 'a prerequisite naming no event stays legal').toBeNull()
    expect(F.eventFault(ev('A', { label: 'Alpha', num: '3', seq: 4, phase: ['kept', 'as', 'typed'], notes: { any: 1 } })), 'a field the app never reads may hold anything').toBeNull()
  })
  it.each([[null], ['word'], [7], [[]], [{}], [{ id: '' }], [{ id: 7 }], [{ id: true }], [{ id: ['A'] }], [{ id: { a: 1 } }]])('no usable code: %j', (e) => {
    expect(F.eventFault(e)).toBe('code')
  })
  it.each(INHERITED)('the browser\'s own word %s is no code and no prerequisite', (w) => {
    expect(F.eventFault(ev(w))).toBe('code')
    expect(F.eventFault(ev('A', { prereqs: [w] }))).toBe('prereqs')
  })
  it.each([['ST-01'], [7], [true], [{ a: 1 }], [''], [0], [false], [[7]], [[true]], [[null]], [[['A']]], [[{ toString: null }]]])('prerequisites that are no list of codes: %j', (p) => {
    expect(F.eventFault(ev('A', { prereqs: p }))).toBe('prereqs')
  })
  it.each([['label', 12], ['label', true], ['label', {}], ['label', ['x']], ['label', { toString: null }], ['type', {}], ['type', ['sim']], ['num', { a: 1 }], ['num', [1]], ['seq', {}], ['seq', [1]], ['seq', { toString: null, valueOf: null }]])('%s as %j cannot be printed', (f, v) => {
    expect(F.eventFault(ev('A', { [f]: v }))).toBe('field')
  })
})

describe('a whole chart against the rule', () => {
  it('each shipped chart is sound, and opens as the very list shipped', () => {
    const names = Object.keys(SYLLABI as any)
    expect(names.length).toBeGreaterThanOrEqual(4)
    for (const n of names) {
      const list = (SYLLABI as any)[n], before = JSON.stringify(list)
      expect(F.chartFault(list, (e: any) => e.type ? null : 'type'), n).toBeNull()
      expect(F.openable(list), n + ': the same list, not a copy').toBe(list)
      expect(JSON.stringify(list), n + ': untouched').toBe(before)
      expect(importSays(list), n).toBeNull()
    }
  })
  it('the first fault in list order is the one told', () => {
    expect(F.chartFault('x')).toEqual({ what: 'list' })
    expect(F.chartFault([ev('A'), null])).toEqual({ what: 'code', at: 1, id: null })
    expect(F.chartFault([ev('A'), ev('B', { prereqs: 'A' })])).toEqual({ what: 'prereqs', at: 1, id: 'B' })
    expect(F.chartFault([ev('A'), ev('B', { label: {} })])).toEqual({ what: 'field', at: 1, id: 'B' })
    expect(F.chartFault([ev('A'), ev('B'), ev('A')])).toEqual({ what: 'twice', at: 2, id: 'A' })
    expect(F.chartFault([ev('A', { prereqs: ['A'] })])).toEqual({ what: 'own', at: 0, id: 'A' })
    expect(F.chartFault([ev('A', { prereqs: ['B'] }), ev('B', { prereqs: ['A'] })])).toEqual({ what: 'loop', at: 0, loop: 'A → B → A' })
    expect(F.chartFault([ev('Z', { prereqs: ['B'] }), ev('A', { prereqs: ['B'] }), ev('B', { prereqs: ['A'] })]), 'an event that only waits for the circle is not the one told').toEqual({ what: 'loop', at: 2, loop: 'B → A → B' })
    /* a door's own demand comes after the event's shape and before the code met earlier */
    const type = (e: any) => e.type ? null : 'type'
    expect(F.chartFault([ev('A'), { id: 'A' }], type)).toEqual({ what: 'type', at: 1, id: 'A' })
    /* Astra's order: A needing itself first, A again second, null third — the first event at fault is told */
    expect(F.chartFault([ev('A', { prereqs: ['A'] }), ev('A'), null]).what).toBe('own')
    expect(F.chartFault([null, ev('A', { prereqs: ['A'] }), ev('A')]).what).toBe('code')
  })
})

describe('a stored chart made openable', () => {
  it('puts right what has one meaning, and leaves out what has none', () => {
    expect(F.openable('x')).toEqual([])
    expect(F.openable(null)).toEqual([])
    expect(F.openable([{ id: 'A', type: 'sim' }])).toEqual([{ id: 'A', type: 'sim', prereqs: [] }])
    expect(F.openable([{ id: 'A', prereqs: null }])).toEqual([{ id: 'A', prereqs: [] }])
    expect(F.openable([ev('A'), ev('B', { prereqs: 'A' })])[1].prereqs, 'the brackets left off').toEqual(['A'])
    for (const p of [7, true, { a: 1 }, '', 'constructor']) expect(F.openable([ev('B', { prereqs: p })])[0].prereqs, JSON.stringify(p)).toEqual([])
    expect(F.openable([ev('B', { prereqs: ['A', true, 7, null, { a: 1 }, 'toString', 'C'] })])[0].prereqs).toEqual(['A', 'C'])
    expect(F.openable([ev('A', { label: 12 })])[0].label).toBe('12')
    for (const l of [{}, ['x'], true, { toString: null }]) expect('label' in F.openable([ev('A', { label: l })])[0], JSON.stringify(l)).toBe(false)
    expect(F.openable([ev('A', { type: {}, num: [1], seq: { a: 1 } })])[0]).toEqual({ id: 'A', prereqs: [] })
    expect(F.openable([null, 'word', 7, [], {}, { id: '' }, { id: 7 }, ev('constructor'), ev('__proto__'), ev('A')])).toEqual([ev('A')])
  })
  it('leaves a code twice and a circle as stored (nothing says which he meant), and never writes on the list given', () => {
    const twice = [ev('A'), ev('A', { type: 'flight' })], loop = [ev('A', { prereqs: ['B'] }), ev('B', { prereqs: ['A'] })]
    expect(F.openable(twice)).toBe(twice)
    expect(F.openable(loop)).toBe(loop)
    const broken = [ev('A'), { id: 'B', type: 'sim', prereqs: 'A', label: 12 }], before = JSON.stringify(broken)
    const got = F.openable(broken)
    expect(JSON.stringify(broken), 'the stored list is not written').toBe(before)
    expect(got[0], 'a sound event is the same record').toBe(broken[0])
    expect(got[1]).toEqual({ id: 'B', type: 'sim', prereqs: ['A'], label: '12' })
  })
})

describe('the numbers the browser does not give back as typed', () => {
  it.each([['4503599627370496.1', 4503599627370496], ['1e-400', 0], ['9007199254740993', 9007199254740992], ['1.10', 1.1], ['1.0', 1], ['1e2', 100], ['12345678901234567890', 12345678901234567000]])('%s is respelt', (typed, read) => {
    const set = F.respeltNumbers('[{"id":' + typed + ',"type":"sim"}]')
    expect(JSON.parse(typed)).toBe(read)
    expect(set.has(read)).toBe(true)
  })
  it('a number kept as typed is not, and text in quotes is passed over', () => {
    expect([...F.respeltNumbers('[{"id":101,"seq":2.5,"prereqs":[7,-3]}]')]).toEqual([])
    expect([...F.respeltNumbers('[{"id":"1.10","label":"say \\"1.0\\" and 1e2","x":"\\\\"},{"id":"007"}]')]).toEqual([])
    expect([...F.respeltNumbers('[{"id":"A\\"","seq":1.50}]')]).toEqual([1.5])
    expect(F.respeltNumbers('[{"id":-0}]').has(0), 'minus nought reads as nought').toBe(true)
  })
})

/* ---- RANDOM, FIXED SEEDS: lists made at random and broken at random, through the rule ---- */
describe('random lists, fixed seeds', () => {
  it('whatever the rule calls sound, Import takes; whatever is stored comes out openable', () => {
    let sound = 0, faulty = 0, mended = 0
    const kinds: Record<string, number> = {}
    for (let seed = 1; seed <= 4000; seed++) {
      const r = rng(seed), list = randomList(r, seed % 4 !== 0), before = JSON.stringify(list)
      const bad = F.chartFault(list, (e: any) => e.type ? null : 'type')
      if (bad) { faulty++; kinds[bad.what] = (kinds[bad.what] || 0) + 1 } else { sound++; expect(importSays(list), 'seed ' + seed + ' ' + before).toBeNull() }
      /* the opening door: never throws, and what comes out is sound event by event, every list filled */
      const got = F.openable(list)
      expect(JSON.stringify(list), 'seed ' + seed + ': the list given is not written').toBe(before)
      for (const e of got) { expect(F.eventFault(e), 'seed ' + seed + ' ' + JSON.stringify(e)).toBeNull(); expect(Array.isArray(e.prereqs), 'seed ' + seed).toBe(true) }
      expect(F.openable(got), 'seed ' + seed + ': a second pass changes nothing').toBe(got)
      if (got !== list) mended++
      /* and a sound list is never touched (one whose prerequisites were left out has them filled in: none) */
      if (!bad && list.every((e: any) => Array.isArray(e.prereqs))) expect(got, 'seed ' + seed).toBe(list)
      if (!bad) expect(JSON.stringify(got.map((e: any) => ({ ...e, prereqs: undefined }))), 'seed ' + seed).toBe(JSON.stringify(list.map((e: any) => ({ ...e, prereqs: undefined }))))
      /* what is left wrong after the opening door is only what nothing can put right */
      const left = F.chartFault(got)
      if (left) expect(['twice', 'own', 'loop'], 'seed ' + seed + ' ' + JSON.stringify(got)).toContain(left.what)
    }
    /* the generator reaches every kind of fault, or the test proves nothing */
    expect(Object.keys(kinds).sort()).toEqual(['code', 'field', 'loop', 'own', 'prereqs', 'twice', 'type'])
    expect(sound).toBeGreaterThan(900); expect(faulty).toBeGreaterThan(1500); expect(mended).toBeGreaterThan(800)
  })
})
