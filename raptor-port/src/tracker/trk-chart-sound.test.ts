/* [TRK-EVENTS-LIST-UNCHECKED] THE ONE RULE FOR A SOUND CHART (app/fileFormat.js: eventFault, firstCycle, openable), by
   itself, in plain Node — no page, no store. The two doors that use it, Import and a stored chart being opened, are
   pressed in trk-events-list.test.ts (the engine) and trk-events-list-app.test.tsx (the whole app). */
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
/* a whole list against the rule: every kind of fault it holds. The app has no one function for it since the window where
   a chart was typed is gone (his D4822): Import asks eventFault and firstCycle, and takes a code twice. */
function faultsOf(list: any[]): string[] {
  const out = new Set<string>(), seen = new Set()
  for (const e of list) {
    const w = F.eventFault(e); if (w) out.add(w); if (w === 'code') continue
    if (!e.type) out.add('type')
    if (seen.has(e.id)) out.add('twice')
    seen.add(e.id)
  }
  /* a circle is only looked for where every event can be filed, as Import does */
  if (!out.has('code') && !out.has('prereqs')) { const l = F.firstCycle(list); if (l) out.add(l.split(' → ').length === 2 ? 'own' : 'loop') }
  return [...out]
}

describe('one event against the rule', () => {
  it('a sound event has no fault', () => {
    expect(F.eventFault(ev('A'))).toBeNull()
    expect(F.eventFault({ id: 'A' }), 'prerequisites left out are none').toBeNull()
    expect(F.eventFault({ id: 'A', prereqs: null })).toBeNull()
    expect(F.eventFault(ev('A', { prereqs: ['NOT-ON-THE-CHART', ''] })), 'a prerequisite naming no event stays legal').toBeNull()
    expect(F.eventFault(ev('A', { label: 'Alpha', num: '3', seq: 4, phase: 'P', _b: 2, notes: null, x: true })), 'a field the app never reads may hold any plain value').toBeNull()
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
  it.each([['phase', ['kept']], ['notes', { any: 1 }], ['__proto__x', []], ['label', 12], ['label', true], ['label', {}], ['label', ['x']], ['label', { toString: null }], ['type', {}], ['type', ['sim']], ['num', { a: 1 }], ['num', [1]], ['seq', {}], ['seq', [1]], ['seq', { toString: null, valueOf: null }]])('%s as %j cannot be printed', (f, v) => {
    expect(F.eventFault(ev('A', { [f]: v }))).toBe('field')
  })
})

describe('a whole chart against the rule', () => {
  it('each shipped chart is sound, and opens as the very list shipped', () => {
    const names = Object.keys(SYLLABI as any)
    expect(names.length).toBeGreaterThanOrEqual(4)
    for (const n of names) {
      const list = (SYLLABI as any)[n], before = JSON.stringify(list)
      expect(faultsOf(list), n).toEqual([])
      expect(F.openable(list), n + ': the same list, not a copy').toBe(list)
      expect(JSON.stringify(list), n + ': untouched').toBe(before)
      expect(importSays(list), n).toBeNull()
    }
  })
  it('Import tells the event at fault, the first in the list; a circle by the events on it, never one that only waits for it', () => {
    expect(importSays('x')).toMatch(/The “X” chart in that file is damaged/)
    expect(importSays([ev('A'), null, ev('B', { prereqs: 'A' })])).toMatch(/has an event with no name/)
    expect(importSays([ev('A'), ev('B', { prereqs: 'A' }), null])).toMatch(/lists a bad prerequisite on B,/)
    expect(importSays([ev('A'), ev('C', { prereqs: 'A' }), ev('B', { prereqs: 'A' })])).toMatch(/lists a bad prerequisite on C,/)
    expect(importSays([ev('A', { prereqs: ['A'] })])).toMatch(/runs in a circle \(A → A\)/)
    expect(importSays([ev('A', { prereqs: ['B'] }), ev('B', { prereqs: ['A'] })])).toMatch(/runs in a circle \(A → B → A\)/)
    expect(importSays([ev('Z', { prereqs: ['B'] }), ev('A', { prereqs: ['B'] }), ev('B', { prereqs: ['A'] })]), 'Z only waits for the circle').toMatch(/runs in a circle \(B → A → B\)/)
    /* what nothing can be filed under comes before a circle; and what the opening door puts right, or copes with, is taken */
    expect(importSays([ev('A', { prereqs: ['A'] }), ev('A'), null])).toMatch(/has an event with no name/)
    for (const l of [[ev('A'), ev('B', { label: {} })], [ev('A'), ev('B'), ev('A')], [ev('A'), { id: 'B' }]]) expect(importSays(l), JSON.stringify(l)).toBeNull()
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

/* ---- RANDOM, FIXED SEEDS: lists made at random and broken at random, through the rule ---- */
describe('random lists, fixed seeds', () => {
  it('Import refuses what cannot be filed or runs in a circle and takes the rest, all that is sound with it; whatever is stored comes out openable', () => {
    let sound = 0, faulty = 0, mended = 0
    const kinds: Record<string, number> = {}
    for (let seed = 1; seed <= 4000; seed++) {
      const r = rng(seed), list = randomList(r, seed % 4 !== 0), before = JSON.stringify(list)
      const all = faultsOf(list), bad = all.length > 0
      if (bad) { faulty++; for (const w of all) kinds[w] = (kinds[w] || 0) + 1 } else sound++
      /* Import refuses just these: nothing can be filed under them, or the drawing would never end */
      expect(importSays(list) !== null, 'seed ' + seed + ' ' + before).toBe(all.some(w => ['code', 'prereqs', 'own', 'loop'].includes(w)))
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
      for (const w of faultsOf(got)) expect(['twice', 'own', 'loop', 'type'], 'seed ' + seed + ' ' + JSON.stringify(got)).toContain(w)
    }
    /* the generator reaches every kind of fault, or the test proves nothing */
    expect(Object.keys(kinds).sort()).toEqual(['code', 'field', 'loop', 'own', 'prereqs', 'twice', 'type'])
    expect(sound).toBeGreaterThan(900); expect(faulty).toBeGreaterThan(1500); expect(mended).toBeGreaterThan(800)
  })
})
