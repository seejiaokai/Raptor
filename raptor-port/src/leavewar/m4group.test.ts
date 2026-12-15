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
import { inputGate } from '../state/inputgate-hook'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, tryInputsBatch } from '../state/store'
import { NOTICES, noticesFor, noticeWords } from '../state/notices'
import { makeSchema } from '../storage/schema'
import { SCHEMA_VERSION } from '../storage/reset'
import { Whiteboard } from '../storage/whiteboard'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo, globalRedo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { commitEditMedChoices, commitInput, draftOf, medAskFor, setInpField } from '../ui/inputedit'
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
  NOTICES.length = 0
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

  function startStorage() {
    const board = new Whiteboard()
    board.set('settings', 'schema', JSON.stringify(makeSchema(SCHEMA_VERSION, true)))
    wireRows(board)
    writeSeedRows(board)
    const storage = memoryBackend()
    lwInitStore(storage)
    setPeople(projectPeople())
    wireLeaveWarSync()
    saber()
    return () => {
      _resetTimeline()
      INPUTS.length = 0
      hydrate(board)
      lwInitStore(storage)
      raptorInitStore()
      setPeople(projectPeople())
      wireLeaveWarSync()
    }
  }

  it('a reload reads Bane’s refused bid whole', () => {
    const reload = startStorage()
    const { press, check } = prepare()
    expect(press()).toBe(true)
    reload()
    check()
  })

  function bid(p: string, refused = true) {
    expect(setCell(p, TO, 'LL', wedding)).toBe(true)
    if (refused) expect(setBidStates([{ personId: p, date: TO }], 'refused').decided).toBe(1)
    return structuredClone(reqs(p, TO))
  }

  function swap() {
    const { before } = prepare()
    const rocky = bid('rocky')
    expect(commitInput(group(), D(TO), ['ammo', 'rocky'])).toBe(true)
    function check() {
      expect(group().date).toBe('Feb 4')
      expect(idsOf(group())).toEqual(['ammo', 'rocky'])
      expect(reqs('ammo', TO)).toEqual([])
      expect(reqs('rocky', TO)).toEqual([])
      expect(reqs('bane', TO)).toEqual(before.bane)
    }
    return { before, rocky, check }
  }

  it('move and swap in one save, Undo and Redo follow the final pair', () => {
    const { before, rocky, check } = swap()
    check()
    expect(globalUndo().ok).toBe(true)
    expect(group()).toEqual(before.input)
    expect(reqs('ammo', TO)).toEqual(before.ammo)
    expect(reqs('bane', TO)).toEqual(before.bane)
    expect(reqs('rocky', TO)).toEqual(rocky)
    expect(globalRedo().ok).toBe(true)
    check()
  })

  it('reload reads the swap and only the outgoing man’s whole bid', () => {
    const reload = startStorage()
    const { check } = swap()
    reload()
    check()
  })

  it('retyping a Meeting to OL excludes the person removed in the same save', () => {
    openAll()
    const before = bid('bane')
    expect(commitInput(null, { ...D(TO), type: 'Meeting' }, [...MEN])).toBe(true)
    const meeting = INPUTS.find(r => r.type === 'Meeting' && r.date === 'Feb 4' && holds(r, 'bane'))
    expect(meeting).toBeDefined()
    expect(commitInput(meeting, D(TO), ['ammo'])).toBe(true)
    expect(idsOf(group())).toEqual(['ammo'])
    expect(reqs('bane', TO)).toEqual(before)
  })

  it('only the staying man loses his pending bid and gets a replacement notice, bell line and warning', () => {
    openAll()
    bid('ammo', false)
    const before = bid('bane', false)
    expect(commitInput(null, D(FROM), [...MEN])).toBe(true)
    NOTICES.length = 0
    const said: string[] = []
    HOOKS.toast = s => { said.push(s) }
    expect(commitInput(group(), D(TO), ['ammo'])).toBe(true)
    expect.soft(recordsAt('bane', TO)).toEqual(before)
    expect(recordsAt('ammo', TO)).toMatchObject([{ kind: 'notice', was: 'pending', code: 'LL', ...wedding }])
    const bell = (p: string) => noticesFor(p).map(n => noticeWords(n).what)
    expect.soft(bell('bane')).toEqual(['You were taken off'])
    expect.soft(bell('ammo').join(' ')).toContain('replaces your LL bid')
    expect(said).toEqual(["This replaces Cinder's LL bid on 4 Feb on the Leave War"])
  })

  it.each(['LL', 'ATT C'])('the outgoing man’s own %s on the new day does not block the save', type => {
    expect(commitInput(null, { ...D(TO), type }, ['bane'])).toBe(true)
    expect(commitInput(null, D(FROM), [...MEN])).toBe(true)
    expect(commitInput(group(), D(TO), ['ammo'])).toBe(true)
    expect(group().date).toBe('Feb 4')
    expect(idsOf(group())).toEqual(['ammo'])
    expect(INPUTS.some(r => r.date === 'Feb 4' && r.type === type && holds(r, 'bane'))).toBe(true)
  })

  it.each(['move and add', 'new group', 'move unchanged'])('%s clears all covered refusals', mode => {
    openAll()
    for (const p of MEN) bid(p)
    if (mode !== 'new group') expect(commitInput(null, D(FROM), mode === 'move and add' ? ['ammo'] : [...MEN])).toBe(true)
    expect(commitInput(mode === 'new group' ? null : group(), D(TO), [...MEN])).toBe(true)
    expect(idsOf(group())).toEqual([...MEN])
    for (const p of MEN) expect(reqs(p, TO)).toEqual([])
  })

  it('the staying man’s LL still blocks both the trial and the save, leaving both stores whole', () => {
    openAll()
    bid('bane')
    expect(commitInput(null, { ...D(TO), type: 'LL' }, ['ammo'])).toBe(true)
    expect(commitInput(null, D(FROM), [...MEN])).toBe(true)
    const state = () => ({ inputs: INPUTS, recs: getState().wars.map(w => w.recs) })
    const before = structuredClone(state())
    const press = () => commitInput(group(), D(TO), ['ammo'])
    expect(tryInputsBatch(press)).toBe(false)
    expect(state()).toEqual(before)
    const said: string[] = []
    HOOKS.toast = s => { said.push(s) }
    expect(press()).toBe(false)
    expect(said).toEqual(["Blocked: Cinder already has LL on 4 Feb — OL can't overlap it. Nothing was saved."])
    expect(state()).toEqual(before)
  })

  it('a trial leaves both bids whole during the nested edit and rolls the final decision back', () => {
    const { before, press } = prepare()
    let during: RequestRec[][] = []
    let judged: RequestRec[][] = []
    // The outer write judges the final people after the nested edit, immediately before rollback.
    const gate = inputGate()!
    const apply = gate.apply.bind(gate)
    const watch = vi.spyOn(gate, 'apply').mockImplementation(snapshot => {
      apply(snapshot)
      judged = structuredClone(MEN.map(p => reqs(p, TO)))
    })
    try {
      expect(tryInputsBatch(() => {
        const ok = press()
        during = structuredClone(MEN.map(p => reqs(p, TO)))
        return ok
      })).toBe(true)
    } finally { watch.mockRestore() }
    expect(judged).toEqual([[], before.bane])
    expect(group()).toEqual(before.input)
    expect(MEN.map(p => reqs(p, TO))).toEqual([before.ammo, before.bane])
    expect(during).toEqual([before.ammo, before.bane])
  })

  it('changing one man’s remark splits his own row and keeps both refusals on the other day', () => {
    const { before } = prepare()
    expect(setInpField(group(), 'rmks', 'Family', 'bane')).toBe(true)
    const rows = INPUTS.filter(r => r.type === 'OL' && r.date === 'Feb 3')
    expect(rows).toHaveLength(2)
    expect(rows.map(r => [idsOf(r), r.remarks])).toEqual([[['ammo'], ''], [['bane'], 'Family']])
    expect(MEN.map(p => reqs(p, TO))).toEqual([before.ammo, before.bane])
  })

  it('the medical sheet keeps the middle status, makes both pieces and cuts leave', () => {
    const file = (type: string, start: string) => expect(commitInput(null, { ...D(start), type }, ['ammo'])).toBe(true)
    file('ATT C', FROM)
    file('ATT B', '2026-02-05')
    file('LL', TO)
    const row = INPUTS.find(r => r.type === 'ATT C' && r.date === 'Feb 3' && holds(r, 'ammo'))
    const draft = { ...draftOf(row), end: '2026-02-06' }
    const ask = medAskFor(row, draft)
    if (!ask || ask === 'refused' || ask.kind !== 'clash') throw new Error('expected a medical clash')
    expect(commitEditMedChoices(row, draft, ask, ['old'], [])).toBe(true)
    const rows = INPUTS.filter(r => holds(r, 'ammo') && String(r.date).startsWith('Feb'))
    expect(rows.map(r => [r.type, r.date, r.endDate || r.date]).sort()).toEqual([
      ['ATT B', 'Feb 5', 'Feb 5'], ['ATT C', 'Feb 3', 'Feb 4'], ['ATT C', 'Feb 6', 'Feb 6'],
    ])
    expect(new Set(rows.map(r => r.iid).filter(Boolean)).size).toBe(3)
  })
})
