// @vitest-environment jsdom
/* PROOF (blind read of job 2's fixes): with the squadron in view now asked too, a line its giver may file in neither its
   own squadron nor the one in view is dropped. A 142 member with View of 149, 149 in view, changes his own input (its
   line goes to 142 — kept test) and presses Undo: the Undo line carries no man and no unit, so it is asked of 149 only,
   and is lost — in no squadron's history at all. */
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, store } from '../engine/hooks'
import { initStore, resetSession, notify, switchUnit, writeInputsBatch } from './store'
import { INPUTS, leadOf } from '../engine/inputs'
import { signIn, sessionFor, accountsLoad } from './accounts'
import { setSession } from './auth'
import { installGlobalUndo } from './undo-wire'
import { _resetTimeline, globalUndo } from '../undo/timeline'
import { ELOG, elogFlush } from '../engine/editlog'
import { setCurWeek } from '../engine/waves'
import { linesFor } from '../ui/changesmodel'
import { setUnitSeeds, setGrant } from './units'

const mem: Record<string, string> = {}
const fake = {
  getItem: (k: string) => (k in mem ? mem[k]! : null),
  setItem: (k: string, v: string) => { if (v === 'null') delete mem[k]; else mem[k] = v },
  keys: () => Object.keys(mem),
}
const signInAs = (name: string, pass: string) => { const r = signIn(name, pass); resetSession(sessionFor(r)); notify(); return r }
const lines = () => store.keys('elog:').map(k => store.get(k, null)).filter(Boolean) as any[]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 10, 18, 9))
  Object.keys(mem).forEach(k => delete mem[k])
  storeBackend.impl = fake
  setUnitSeeds(true)
  initStore()
  accountsLoad()
  resetSession(null)
  _resetTimeline()
  installGlobalUndo()
})
afterEach(() => { setSession(null); resetSession(null); _resetTimeline(); vi.useRealTimers() })
afterAll(() => { storeBackend.impl = null })

function run(view149: boolean) {
  signInAs('ad', 'a')
  expect(setGrant('acus', 'u149', 'view', 'bane').ok).toBe(true)
  signInAs('us', 'us')
  if (view149) switchUnit('u149')
  const mine = INPUTS.find((x: any) => String(leadOf(x)) === 'bane' && (!Array.isArray(x.people) || x.people.length === 1)) as any
  expect(writeInputsBatch(() => { mine.remarks = 'changed' })).toBeTruthy()
  elogFlush()
  expect(lines().some(x => x.sub === 'bane' && /remarks/.test(String(x.lbl)))).toBe(true)
  const r = globalUndo()
  expect(r.ok).toBe(true)
  elogFlush()
  return lines().filter(x => /^Undo/.test(String(x.lbl)))
}

describe("a member's own Undo line, made with another squadron in view", () => {
  it('control: 142 in view — his Undo line is kept, in 142', () => {
    const u = run(false)
    expect(u.length).toBeGreaterThan(0)
    expect(u.every(x => x.u === 'u142')).toBe(true)
  })
  it('149 in view (View only) — his Undo line should be kept in his own 142, not lost', () => {
    const u = run(true)
    expect(u.length, 'the Undo line is in no history at all').toBeGreaterThan(0)
    expect(u.every(x => x.u === 'u142')).toBe(true)
  })
})

/* R6 of chat 346's reads (Fable F2): a person who may file in BOTH squadrons (Saber, the master admin), 149 in view,
   changes a 142 man's input and presses Undo. The change is filed in the man's own 142; the Undo's line, naming nobody,
   went to 149 — so the two never met in one list (D3461). */
describe('R6: an Undo is filed where its change was, though another squadron is in view', () => {
  it('the master admin, 149 in view, a 142 man\'s input changed and undone → both lines in 142, the Undo\'s naming the change it took back', () => {
    signInAs('ad', 'a')
    switchUnit('u149')
    const his = INPUTS.find((x: any) => String(leadOf(x)) === 'bane' && (!Array.isArray(x.people) || x.people.length === 1)) as any
    expect(his, 'Ranger has an input of his own in the demo').toBeTruthy()
    expect(writeInputsBatch(() => { his.remarks = 'changed by R6' })).toBeTruthy()
    elogFlush()
    const chg = lines().filter(x => x.sub === 'bane' && /remarks/.test(String(x.lbl)))
    expect(chg.length, 'the change is kept').toBeGreaterThan(0)
    expect(chg.every(x => x.u === 'u142'), 'the change is filed in his own 142').toBe(true)
    expect(globalUndo().ok, 'the top bar\'s Undo').toBe(true)
    elogFlush()
    const undo = lines().filter(x => x.rv === 'undo')
    expect(undo.length, 'the Undo line is kept').toBeGreaterThan(0)
    expect(undo.every(x => x.u === 'u142'), 'the Undo line is filed with its change, in 142').toBe(true)
    expect(undo[0].steps).toContain(chg[0].step)
    switchUnit('u142')
    const d = new Date(chg[0].date + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
    const p = (n: number) => String(n).padStart(2, '0')
    setCurWeek(`${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`)
    expect(ELOG.rows.some(r => r.rv === 'undo'), '142\'s list holds the Undo').toBe(true)
    /* the two stand together in that day's list, the Undo above its change, with who and when */
    const day = linesFor([chg[0].date]).flatMap(l => l.rows).filter(r => r.step === chg[0].step || r.rv)
    expect(day.map(r => [r.rv, r.steps, r.u, r.pid, r.t])).toEqual([
      ['undo', [chg[0].step], 'u142', 'stiff', undo[0].t],
      [undefined, undefined, 'u142', 'stiff', chg[0].t],
    ])
    switchUnit('u149')
    expect(ELOG.rows.some(r => r.rv === 'undo' || r.step === chg[0].step), '149\'s list holds neither').toBe(false)
  })
})
