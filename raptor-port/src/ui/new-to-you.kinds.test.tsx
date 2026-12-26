// @vitest-environment jsdom
/* "N new" (ui/changesmodel.ts) OVER EVERY KIND OF BOX A DAY HAS, each through seven short orders of two people, on a draft
   day and a published one. The random sessions (new-to-you.random.test.tsx) mix many changes over a few kinds; this takes every
   kind through the same few, because the count reads the day itself beside the history: where a kind's line and the day's own
   reading are not spelled alike, the change is lost or never settles, as a wave's In-time lines were (D4580, 26 Dec 26). A new
   kind of box on the schedule adds its line to KINDS. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { ensureRowIds } from '../engine/rowids'
import { afterSchedMutate, writeText, writeSlot } from '../state/store'
import { globalUndo } from '../undo/timeline'
import { setPage, setBoardDay, VWORK, DPREV, toggleNotePub } from '../state/view'
import { markSeen } from '../state/changes'
import { chgDayNew, linesFor, weekRows } from './changesmodel'
import { writeSign } from './oilsign'
import { SCHED, dayApproved, markEdit, markInTimes } from '../engine/publish'
import { noteChange } from '../engine/slots'
import { storesText, STORE_CFG } from '../engine/stores'
import { commitSetDayApproved, schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { setMe } from '../state/auth'
import { PEOPLE } from '../engine/people'

type Any = any
const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  Object.assign(SCHED, { dayOK: {}, orig: {}, cur: {}, sign: {}, signBind: {}, als: [], pending: {}, changes: {}, added: {}, drafts: {}, curDraft: {} })
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const F = 4, D = () => DAYS[F] as Any
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const jet = () => ({ p: '', w: '', area: 'A1', rmks: 'START', opts: {} })
const base = async (pub: boolean) => {
  signInAs('saber'); setPage('editsched'); setBoardDay(F)
  Object.assign(D(), {
    waves: [
      { label: 'AM', night: false, intimes: ['IN TIME 09:00', 'VL IN TIME 09:30'], traffic: ['TANKER 1000', 'HELO 1100'], formations: [{ cs: 'VL', msn: 'BFM', to: '14:00', ld: '15:00', br: '', rl: '', area: 'A1', atime: '1410-1450', aircraft: [jet(), jet()] }] },
      { label: 'PM', night: false, intimes: ['IN TIME 12:00'], traffic: ['TANKER 1000'], formations: [{ cs: 'RU', msn: 'ACM', to: '18:00', ld: '19:00', aircraft: [jet()] }] },
      { label: 'SC', night: false, standalone: true, kind: 'SC', sa: 'SC', intimes: [], traffic: [], formations: [{ cs: 'SC AM', msn: 'SC', to: '07:00', ld: '13:00', aircraft: [{ ...jet(), role: 'MAIN' }, { ...jet(), role: 'SPARE', spare: true }] }] },
    ],
    dutywaves: [{ label: 'SC DAY', rows: [{ role: 'SDO', id: '', str: '13:00', end: '19:00', rmks: '' }] }], sims: { amt: [{ label: 'AMT 1', str: '08:00', end: '09:00', p: '', w: '' }], oft: [] },
    notes: [{ id: 'n1', t: 'START' }], allhands: [{ prog: 'SODB', str: '10:00', end: '11:00', who: '' }], ground: [{ prog: 'PLANNING', str: '11:00', end: '12:00', who: '' }], gman: true,
    prognotes: 'START', dutynotes: 'START', simnotes: 'START', grndnotes: 'START',
  })
  ensureRowIds(DAYS); afterSchedMutate(); await settle()
  if (pub) { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(F, r, PID.saber); commitSetDayApproved(F, true); await settle(); expect(dayApproved(F)).toBe(true) }
  markSeen(weekRows()); expect(chgDayNew(F)).toBe(0)
}
const MEN = () => Object.keys(PEOPLE).filter(p => !([PID.saber, PID.hunter, PID.ranger] as string[]).includes(p)).slice(0, 2)
const text = (key: string, a: string, b: string, c: string): [string, string[], (v: string) => void] => [key, [a, b, c], v => { expect(writeText(key, v), key + ' = ' + v).toBe(true) }]
const seat = (key: string): [string, string[], (v: string) => void] => { const [m, n] = MEN(); return [key, ['', m!, n!], v => writeSlot(key, v)] }
const list = (name: string, wi: number, f: 'intimes' | 'traffic', vals: string[][]): [string, string[], (v: string) => void] => [name, vals.map(v => JSON.stringify(v)), v => {
  schedWriteValue(SCHED_TYPES.text, () => {
    const w = D().waves[wi], was = w[f].slice(); w[f] = JSON.parse(v)
    if (f === 'intimes') markInTimes(F, wi, was); else markEdit(`tr:${F}.${wi}`, was.join(' · '), w[f].join(' · '))
    afterSchedMutate(); return true
  }, { key: name })
}]
const KINDS = [
  text(`ff:${F}.0.0.cs`, 'VL', 'RU', 'BM'), text(`ff:${F}.0.0.msn`, 'BFM', 'ACM 1', 'DCA'), text(`ff:${F}.0.0.to`, '14:00', '14:10', '14:20'), text(`ff:${F}.0.0.ld`, '15:00', '15:10', '15:20'),
  text(`ff:${F}.0.0.br`, '', '12:10', '12:20'), text(`ff:${F}.0.0.rl`, '', '11:10', '11:20'), text(`fr:${F}.0.0.0`, 'START', 'DS WITH VL', ''), text(`ff:${F}.2.0.to`, '07:00', '07:10', '07:20'),
  text(`dn:${F}.0`, 'START', 'NOTE B', 'NOTE C'), text(`pn:${F}`, 'START', 'B', ''), text(`dtn:${F}`, 'START', 'B', ''), text(`sn:${F}`, 'START', 'B', ''), text(`gn:${F}`, 'START', 'B', ''),
  text(`ap:${F}.0.prog`, 'SODB', 'B', 'C'), text(`ap:${F}.0.str`, '10:00', '10:10', ''), text(`ap:${F}.0.end`, '11:00', '11:10', ''), text(`ap:${F}.0.rmks`, '', 'B', 'C'),
  text(`gr:${F}.0.prog`, 'PLANNING', 'B', 'C'), text(`gr:${F}.0.str`, '11:00', '11:10', ''), text(`gr:${F}.0.end`, '12:00', '12:10', ''), text(`gr:${F}.0.rmks`, '', 'B', 'C'),
  text(`dr:${F}.0.0.role`, 'SDO', 'B', 'C'), text(`dr:${F}.0.0.str`, '13:00', '13:10', ''), text(`dr:${F}.0.0.end`, '19:00', '19:10', ''), text(`dl:${F}.0`, 'SC DAY', 'B', 'C'),
  text(`sr:${F}.amt.0.label`, 'AMT 1', 'B', 'C'), text(`sr:${F}.amt.0.str`, '08:00', '08:10', ''), text(`sr:${F}.amt.0.end`, '09:00', '09:10', ''),
  seat(`${F}.0.0.0.p`), seat(`${F}.0.0.0.w`), seat(`${F}.2.0.0.p`), seat(`d:${F}.0.0`), seat(`g:${F}.0`), seat(`a:${F}.0.0`), seat(`s:${F}.amt.0.p`),
  list('in-times, her line with a comma cut in two by him', 1, 'intimes', [['IN TIME 12:00'], ['IN TIME 12:00', 'RU ACM 13:00'], ['IN TIME 12:00, RU ACM 13:00']]),
  list('in-times, her two lines joined by him with a comma', 1, 'intimes', [['IN TIME 12:00'], ['IN TIME 12:00, RU ACM 13:00'], ['IN TIME 12:00', 'RU ACM 13:00']]),
  list('in-times, one line', 1, 'intimes', [['IN TIME 12:00'], ['IN TIME 12:30'], ['IN TIME 11:30']]),
  list('in-times, two lines', 0, 'intimes', [['IN TIME 09:00', 'VL IN TIME 09:30'], ['IN TIME 09:00', 'VL IN TIME 09:45'], ['IN TIME 08:00', 'VL IN TIME 09:45']]),
  list('in-times, a line added', 1, 'intimes', [['IN TIME 12:00'], ['IN TIME 12:00', 'RU IN TIME 13:00'], ['IN TIME 12:00', 'RU IN TIME 13:30']]),
  list('traffic, one line', 1, 'traffic', [['TANKER 1000'], ['TANKER 1100'], ['TANKER 1200']]),
  list('traffic, two lines', 0, 'traffic', [['TANKER 1000', 'HELO 1100'], ['TANKER 1000', 'HELO 1130'], ['TANKER 1000']]),
  [`stores`, ['', 'c', 'cb'], (v: string) => { schedWriteValue(SCHED_TYPES.stores, () => { const a = D().waves[0].formations[0].aircraft[0], was = storesText(a.opts); const k = STORE_CFG[0]![0]; a.opts = v === '' ? {} : v === 'c' ? { [k]: true } : { [k]: true, bombs: '4x GBU' }; markEdit(`st:${F}.0.0.0`, was, storesText(a.opts)); afterSchedMutate(); return true }, { key: 'st' }) }],
  [`flies`, ['', '1'], (v: string) => { schedWriteValue(SCHED_TYPES.text, () => { const a = D().waves[2].formations[0].aircraft[0], was = a.fly ? 'Flies' : 'Standing by'; if (v) a.fly = true; else delete a.fly; markEdit(`fr:${F}.2.0.0`, was, a.fly ? 'Flies' : 'Standing by', 'fly'); afterSchedMutate(); return true }, { key: 'fly' }) }],
  [`main or spare`, ['MAIN', 'SPARE'], (v: string) => { schedWriteValue(SCHED_TYPES.text, () => { const a = D().waves[2].formations[0].aircraft[0], was = a.role; a.role = v; a.spare = v === 'SPARE'; markEdit(`fr:${F}.2.0.0`, was, v, 'role'); afterSchedMutate(); return true }, { key: 'role' }) }],
  [`make public`, ['0', '1'], (want: string) => { schedWriteValue(SCHED_TYPES.notePub, () => { const v = toggleNotePub(`pn:${F}`); noteChange(`pn:${F}`); return v }, { key: JSON.stringify({ note: `pn:${F}`, public: want === '1' }) }) }],
] as [string, string[], (v: string) => void][]

const his = () => setMe(PID.hunter), hers = () => setMe(PID.saber)
const n = () => { hers(); const c = chgDayNew(F), l = linesFor([weekDates(CURWEEK)[F]!]).filter(x => x.fresh).length; return c && !l ? c + ' and no line NEW' : !c && l ? 'nothing, and ' + l + ' lines NEW' : c }
const ORDERS: [string, number, (s: (v: string) => Promise<void>, a: string, b: string, c: string) => Promise<void>][] = [
  ['he changes it', 1, async (s, _a, b) => { his(); await s(b) }],
  ['he changes it, she marks, he puts it back', 1, async (s, a, b) => { his(); await s(b); hers(); markSeen(weekRows()); his(); await s(a) }],
  ['he changes it and puts it back', 0, async (s, a, b) => { his(); await s(b); await s(a) }],
  ['she changes it, he puts it back', 1, async (s, a, b) => { hers(); await s(b); his(); await s(a) }],
  ['he changes it, she changes it, he makes it his again', 1, async (s, _a, b, c) => { his(); await s(b); hers(); await s(c); his(); await s(b) }],
  ['he changes it, she changes it and presses Undo', 1, async (s, _a, b, c) => { his(); await s(b); hers(); await s(c); expect(globalUndo().ok).toBe(true); await settle() }],
  ['he changes it, she marks, he changes it on and back', 0, async (s, _a, b, c) => { his(); await s(b); hers(); markSeen(weekRows()); his(); await s(c); await s(b) }],
]
describe.each([['a draft day', false], ['a published day', true]] as const)('every kind of box, %s with one plan', (_d, pub) => {
  it.each(KINDS.map((k, i) => [k[0], i] as const))('%s', async (_name, i) => {
    const bad: string[] = []
    for (const [name, want, go] of ORDERS) {
      DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
      Object.assign(SCHED, { dayOK: {}, orig: {}, cur: {}, sign: {}, signBind: {}, als: [], pending: {}, changes: {}, added: {}, drafts: {}, curDraft: {} })
      VWORK.clear(); DPREV.clear()
      await base(pub)
      const [key, vals, set] = KINDS[i]!
      if (vals.length < 3 && name.includes('she changes it') && !name.startsWith('she')) continue
      if (vals.length < 3 && name.includes('on and back')) continue
      await go(async v => { set(v); await settle() }, vals[0]!, vals[1]!, vals[2]!)
      const got = n()
      // In a crowd one man out and another in are two changes in this count (one replacement as 1, D4166, waits with the exact count, D4567).
      const due = key === `a:${F}.0.0` && name.includes('makes it his again') ? 2 : want
      if (got !== due) bad.push(`${key} | ${name}: ${got}, should be ${due}`)
    }
    expect(bad).toEqual([])
  })
})
