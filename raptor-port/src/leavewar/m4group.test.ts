/* D4069 — A GROUP LEAVE EDITED IN ONE SAVE: its date moved onto a day where two men hold refused bids, and one of them
   taken out of it in the same save. Only the man still in the leave has his refused bid replaced; the man taken out
   keeps his whole — through the save, Undo, Redo and a reload (Astra's read of round 15's 1a–1c and fix B1, its HIGH
   finding: Seat B judged the new date with the old people, because the editor changes the dates in an inner write
   before it takes anyone out). Through the real editor path, `commitInput`.

   Runs in the Leave War project (a hostile time zone). */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { INPUTS, holds, idsOf } from '../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession } from '../state/store'
import { makeSchema } from '../storage/schema'
import { SCHEMA_VERSION } from '../storage/reset'
import { Whiteboard } from '../storage/whiteboard'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo, globalRedo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { commitInput } from '../ui/inputedit'
import { getState, initStore as lwInitStore, lwHistInit, openDates, recordsAt, setBidStates, setCell, setPeople } from './state/store'
import type { RequestRec } from './engine'
import { memoryBackend } from './state/storage'
import { projectPeople } from './state/raptorRoster'
import { wireLeaveWarSync } from './sync'

const mem: Record<string, string> = {}
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast

const T = (h: number, day = 15): number => { const d = new Date(2026, 6, day, h, 0, 0); vi.setSystemTime(d); return d.getTime() }
const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const saber = () => signInAs('ad', 'a')        // the admin — person `stiff`

const reqs = (p: string, d: string): RequestRec[] => recordsAt(p, d).filter((r): r is RequestRec => r.kind === 'request')
const openAll = () => { const p = getState().period; openDates(p.start, p.end) }

function boot() {
  lwInitStore(memoryBackend())
  raptorInitStore()
  accountsLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
}

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); PEOPLE0 = JSON.stringify(PEOPLE) })
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  T(8)
  Object.keys(mem).forEach(k => delete mem[k])
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } }
  const p0 = JSON.parse(PEOPLE0)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, p0); indexCallsigns()
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  boot()
  HOOKS.toast = () => {}
  saber()
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); resetSession(null) })

describe('D4069 — a group leave moved onto two refused bids with one man taken out, in one save (commitInput)', () => {
  const MEN = ['ammo', 'bane'] as const
  const FROM = '2026-02-03', TO = '2026-02-04'
  const wedding = { remarks: 'Wedding', docIds: ['paper'] }
  const D = (start: string) => ({ type: 'OL', allday: true, half: '', start, end: '', sTime: '', eTime: '', remarks: '', sans: null, docIds: [] })
  const group = () => { const l = INPUTS.filter((r: any) => r.type === 'OL' && String(r.date).startsWith('Feb') && MEN.some(p => holds(r, p))); expect(l, 'one group OL').toHaveLength(1); return l[0] as any }

  function prepare() {
    openAll()
    const refused: Record<string, RequestRec> = {}
    for (const p of MEN) {
      expect(setCell(p, TO, 'LL', wedding), `${p}'s bid`).toBe(true)
      expect(setBidStates([{ personId: p, date: TO }], 'refused').decided).toBe(1)
      const l = reqs(p, TO)
      expect(l, `${p} has one refused bid`).toHaveLength(1)
      expect(l[0]).toMatchObject({ state: 'refused', code: 'LL', ...wedding })
      refused[p] = l[0]!
    }
    expect(commitInput(null, D(FROM), [...MEN]), 'the group OL filed').toBe(true)
    expect(idsOf(group()).map(String).sort()).toEqual([...MEN])
    const before = { ammo: reqs('ammo', TO), bane: reqs('bane', TO), input: structuredClone(group()) }
    /* one save: the date moved onto the refused day AND Bane taken out */
    const press = () => commitInput(group(), D(TO), ['ammo'])
    function check() {
      const g = group()
      expect(idsOf(g).map(String)).toEqual(['ammo'])
      expect(g.date).toBe('Feb 4')
      expect(reqs('ammo', TO), 'Ammo is in the leave: his refused bid is replaced').toEqual([])
      expect(reqs('bane', TO), 'Bane was taken out: his refused bid stays whole').toEqual([refused.bane])
    }
    return { before, press, check }
  }

  it('the save replaces only the man still in the leave; Undo restores both; Redo repeats it', () => {
    const { before, press, check } = prepare()
    expect(press()).toBe(true)
    check()
    expect(globalUndo().ok).toBe(true)
    expect(reqs('ammo', TO)).toEqual(before.ammo)
    expect(reqs('bane', TO)).toEqual(before.bane)
    expect(group()).toEqual(before.input)
    expect(globalRedo().ok).toBe(true)
    check()
  })

  it('a reload reads Bane’s refused bid whole', () => {
    const board = new Whiteboard()
    board.set('settings', 'schema', JSON.stringify(makeSchema(SCHEMA_VERSION, true)))
    wireRows(board)
    writeSeedRows(board)
    const storage = memoryBackend()
    lwInitStore(storage)
    setPeople(projectPeople())
    wireLeaveWarSync()
    saber()
    const { press, check } = prepare()
    expect(press()).toBe(true)
    _resetTimeline()
    INPUTS.length = 0
    hydrate(board)
    lwInitStore(storage)
    raptorInitStore()
    setPeople(projectPeople())
    wireLeaveWarSync()
    check()
  })
})
