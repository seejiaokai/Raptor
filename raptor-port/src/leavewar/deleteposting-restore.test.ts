/* D4242. A Delete posting alone stops no approval, including one restored by Undo or Redo.
   Once it runs, the date still matters, even on days kept because it ran late.

   Every set-up goes through the production doors: the war's bid writer (setCell), Approvals' one writer (decideRequests), the
   bid windows' place-and-approve (placeApproved), the bid window's Post out (postOut) and its "Undo post out" (undoPostOut),
   the posting's run (runPoOutcomes), the top bar's Undo / Redo (globalUndo / globalRedo). Runs in the Leave War project (a
   hostile time zone). */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { INPUTS, holds } from '../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo, globalRedo } from '../undo'
import { WHOM, act, redoOver } from '../test-support/by-whom'
import { _resetTimeline } from '../undo/timeline'
import {
  changeAbsenceById, clearCells, decideRequests, initStore as lwInitStore, lwHistInit, movableRecords, moveCells, moveRecords,
  placeApproved, recordsAt, setBidStates, setCell, setPeople, setPostOut, type DecideLine,
} from './state/store'
import type { RequestRec } from './engine'
import { setMemberTodayForTests } from './engine/opendates'
import { memoryBackend } from './state/storage'
import { projectPeople } from './state/raptorRoster'
import { leaveInputAt, postOut, runPoOutcomes, undoPostOut, wireLeaveWarSync } from './sync'

const mem: Record<string, string> = {}
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast
/* On 15 Jul the posting is still ahead. Run it late so 20 and 21 Jul survive
   and a refusal cannot pass just because the bid was erased. */
const PO = '2026-07-18'
const BEFORE = '2026-07-16'
const AFTER = '2026-07-20'
const AFTER2 = '2026-07-21'
function runLate() {
  vi.setSystemTime(new Date(2026, 6, 23, 9))
  setMemberTodayForTests('2026-07-23')
  runPoOutcomes()
  raptorNotify()
  expect(PEOPLE.bane.deleted).toBe(true)
}

function approvedOn(day: string) {
  expect(leaveInputAt('bane', day)).toBeTruthy()
  expect(recordsAt('bane', day).filter(r => r.kind === 'request')).toEqual([])
}

function redoUntilDeleted(day: string) {
  const redo = globalRedo()
  expect(redo.ok, redo.reason).toBe(true)
  approvedOn(day)
  expect(globalUndo().ok).toBe(true)
  expect(req('bane', day).state).toBe('pending')
  runLate()
  expect(globalRedo().ok).toBe(false)
  expect(warDays('bane')).toEqual([])
  expect(req('bane', day).state).toBe('pending')
}

const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const req = (p: string, d: string): RequestRec => {
  const l = recordsAt(p, d).filter((r): r is RequestRec => r.kind === 'request')
  expect(l, `${p} has one request on ${d}`).toHaveLength(1)
  return l[0]!
}
const line = (p: string, d: string, to: DecideLine['to']): DecideLine =>
  ({ personId: p, to, parts: [{ date: d, recId: req(p, d).id, code: req(p, d).code, state: req(p, d).state as any }] })
/* his leave the war approved, by the Inputs' own date words ("Jul 20") */
const warDays = (p: string) => INPUTS.filter((r: any) => holds(r, p) && r.lw).map((r: any) => String(r.date))
const approve = (p: string, d: string) => { expect(decideRequests([line(p, d, 'approved')])[0]!.kind).toBe('done') }
const post = (from = PO, outcome: 'delete' | 'overseas' | 'none' | 'sans' = 'delete') => { expect(postOut('bane', from, outcome)).toBe(true); raptorNotify() }

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); PEOPLE0 = JSON.stringify(PEOPLE) })
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
  setMemberTodayForTests('2026-07-15')
  Object.keys(mem).forEach(k => delete mem[k])
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } }
  const p0 = JSON.parse(PEOPLE0)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, p0); indexCallsigns()
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  lwInitStore(memoryBackend())
  raptorInitStore()
  accountsLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  HOOKS.toast = () => {}
  signInAs('ad', 'a')
})
afterEach(() => { setMemberTodayForTests(null); HOOKS.toast = toast; _resetTimeline(); resetSession(null) })

describe('D4242 — approval while a Delete posting is still to run', () => {
  it('T-A1 Approve takes both sides of the date until the posting runs', () => {
    setCell('bane', AFTER, 'LL')
    setCell('bane', BEFORE, 'LL')
    post()
    const after = line('bane', AFTER, 'approved')
    const decision = decideRequests([after])[0]
    expect(decision?.kind, JSON.stringify(decision)).toBe('done')
    approvedOn(AFTER)
    approve('bane', BEFORE)
    expect(warDays('bane').sort()).toEqual(['Jul 16', 'Jul 20'])
    expect(globalUndo().ok).toBe(true)
    expect(globalUndo().ok).toBe(true)
    runLate()
    expect(decideRequests([after])[0]).toEqual({ kind: 'refused', why: 'He posted out on 18 Jul: refuse or delete it' })
    expect(req('bane', AFTER).state).toBe('pending')
    approve('bane', BEFORE)
    expect(warDays('bane')).toEqual(['Jul 16'])
  })

  it('T-A4 Auto-approve places approved leave until the posting runs', () => {
    post()
    const cells = [{ personId: 'bane', date: AFTER }]
    expect(placeApproved(cells, 'LL')).toMatchObject({ approved: 1, pending: [], why: [] })
    approvedOn(AFTER)
    expect(globalUndo().ok).toBe(true)
    runLate()
    expect(placeApproved(cells, 'LL')).toMatchObject({ approved: 0, pending: cells, why: ['He posted out on 18 Jul: refuse or delete it'] })
    expect(req('bane', AFTER).state).toBe('pending')
    expect(warDays('bane')).toEqual([])
  })

  it('T-A9 Approve is the first press when Delete comes due with the app open', () => {
    setCell('bane', AFTER, 'LL')
    post()
    const after = line('bane', AFTER, 'approved')
    expect(PEOPLE.bane.deleted).toBeFalsy()
    vi.setSystemTime(new Date(2026, 6, 18, 9))
    setMemberTodayForTests(PO)
    expect(decideRequests([after])[0]?.kind).toBe('refused')
    expect(PEOPLE.bane.deleted).toBe(true)
    expect(warDays('bane')).toEqual([])
    expect(recordsAt('bane', AFTER)).toEqual([])
  })
})

/* (since his D4590 each runs both ways: posted out by another admin between, the Redo is judged as before; by himself, his own change has ended it) */
describe.each(WHOM)('Redo of a war approval after his posting out is set %s', who => {
  const set = (...a: Parameters<typeof post>) => act(who, () => post(...a))
  it('T-A2 approve, Undo, post him out (Delete), Redo restores the approval until the posting runs', () => {
    setCell('bane', AFTER, 'LL')
    approve('bane', AFTER)
    expect(globalUndo().ok).toBe(true)
    expect(warDays('bane')).toEqual([])
    set()
    if (redoOver(who)) return
    redoUntilDeleted(AFTER)
  })

  /* HIS D1541: every other posting refuses nothing — Overseas Sqn, or no outcome chosen ("off the manpower, nothing else") —
     so the live Approve takes the day and the Redo goes back. (Since his D3164 no door makes a posting with no outcome:
     that one is written with the war's store — a posting stored with no choice, practice data, D56) */
  it('an Overseas Sqn posting, or one stored with no outcome chosen (practice data), refuses nothing: the Redo goes back (D1541)', () => {
    for (const outcome of ['overseas', 'none'] as const) {
      setCell('bane', AFTER, 'LL'); approve('bane', AFTER)
      expect(globalUndo().ok).toBe(true)
      if (outcome === 'none') { act(who, () => { expect(setPostOut('bane', PO, 'none'), 'stored with no choice (practice data)').toBe(true); raptorNotify() }) }
      else set(PO, outcome)
      if (redoOver(who)) return
      expect(globalRedo().ok, `${outcome}: the Redo goes back`).toBe(true)
      expect(warDays('bane'), outcome).toEqual(['Jul 20'])
      /* taken away for the next outcome: the posting undone, the approved leave deleted */
      expect(undoPostOut('bane')).toBe(true); raptorNotify()
      const iid = String((INPUTS.find((r: any) => holds(r, 'bane') && r.lw) as any).iid)
      expect(changeAbsenceById('bane', AFTER, iid, 'removed')).toBeNull()
      expect(warDays('bane')).toEqual([])
    }
  })

  it('his day BEFORE the posting’s date: the Redo puts the approval back', () => {
    setCell('bane', BEFORE, 'LL'); approve('bane', BEFORE)
    expect(globalUndo().ok).toBe(true)
    set()
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    expect(warDays('bane')).toEqual(['Jul 16'])
  })

  /* once it has run he is deleted, and the deleted man's own refusal holds (deletedRestoreProblem — refusedFrom, the
     posting's date), decided once and kept */
  it('the Delete posting has RUN (dated before today): he is deleted, and the Redo is refused', () => {
    setCell('bane', '2026-07-14', 'LL'); approve('bane', '2026-07-14')
    expect(globalUndo().ok).toBe(true)
    set('2026-07-13')
    if (redoOver(who)) return
    runPoOutcomes(); raptorNotify()
    expect((PEOPLE as any).bane.deleted, 'the posting ran: he is deleted').toBe(true)
    expect(globalRedo().ok).toBe(false)
    expect(warDays('bane')).toEqual([])
  })

  it('a SANS posting keeps his leave (D283): the Redo goes back', () => {
    setCell('bane', AFTER, 'LL'); approve('bane', AFTER)
    expect(globalUndo().ok).toBe(true)
    set(PO, 'sans')
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    expect(warDays('bane')).toEqual(['Jul 20'])
  })

  it('the posting taken back ("Undo post out"): the Redo goes back before and after take-back', () => {
    setCell('bane', AFTER, 'LL'); approve('bane', AFTER)
    expect(globalUndo().ok).toBe(true)
    set()
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    approvedOn(AFTER)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(undoPostOut('bane')).toBe(true); raptorNotify() })
    expect(globalRedo().ok, 'the posting taken back: the same Redo goes back').toBe(true)
    expect(warDays('bane')).toEqual(['Jul 20'])
  })

  it('the posting moved LATER than the day: the Redo goes back; moved back EARLIER: still approved', () => {
    setCell('bane', AFTER, 'LL'); approve('bane', AFTER)
    expect(globalUndo().ok).toBe(true)
    set()
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    approvedOn(AFTER)
    expect(globalUndo().ok).toBe(true)
    set('2026-07-25')
    expect(globalRedo().ok, 'his day now falls before the posting').toBe(true)
    expect(warDays('bane')).toEqual(['Jul 20'])
    expect(globalUndo().ok).toBe(true)
    set('2026-07-19')
    redoUntilDeleted(AFTER)
  })

  it('the posting’s outcome changed from Delete to Overseas Sqn: the Redo goes back; to Delete again: still approved (D4242)', () => {
    setCell('bane', AFTER, 'LL'); approve('bane', AFTER)
    expect(globalUndo().ok).toBe(true)
    set()
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    approvedOn(AFTER)
    expect(globalUndo().ok).toBe(true)
    set(PO, 'overseas')
    expect(globalRedo().ok, 'an Overseas posting refuses nothing').toBe(true)
    expect(warDays('bane')).toEqual(['Jul 20'])
    expect(globalUndo().ok).toBe(true)
    set(PO, 'delete')
    redoUntilDeleted(AFTER)
  })

  it('a place-and-approve (Auto-approve on): placed, Undo, posted out, Redo restores approved leave until the posting runs', () => {
    expect(placeApproved([{ personId: 'bane', date: AFTER }], 'LL').approved).toBe(1)
    expect(globalUndo().ok).toBe(true)
    set()
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    approvedOn(AFTER)
    expect(globalUndo().ok).toBe(true)
    runLate()
    expect(globalRedo().ok).toBe(false)
    expect(warDays('bane')).toEqual([])
    expect(recordsAt('bane', AFTER).filter(r => r.kind === 'request'), 'no bid put back either').toHaveLength(0)
  })

  it('an approval of two days, one each side of the date: restored whole — one Redo is one step', () => {
    setCell('bane', '2026-07-17', 'LL'); setCell('bane', PO, 'LL')
    expect(decideRequests([{ personId: 'bane', to: 'approved', parts: [
      { date: '2026-07-17', recId: req('bane', '2026-07-17').id, code: 'LL', state: 'pending' },
      { date: PO, recId: req('bane', PO).id, code: 'LL', state: 'pending' },
    ] }])[0]!.kind).toBe('done')
    expect(globalUndo().ok).toBe(true)
    set()
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    approvedOn('2026-07-17')
    approvedOn(PO)
    expect(globalUndo().ok).toBe(true)
    runLate()
    expect(globalRedo().ok).toBe(false)
    expect(warDays('bane')).toEqual([])
    expect(req('bane', PO).state).toBe('pending')
    expect(req('bane', '2026-07-17').state).toBe('pending')
  })

  it('D1545 D4069 — Redo carries approved leave over a refusal after the Delete posting is set', () => {
    setCell('bane', BEFORE, 'LL'); approve('bane', BEFORE)
    setCell('bane', AFTER, 'OL')
    expect(decideRequests([line('bane', AFTER, 'refused')])[0]!.kind).toBe('done')
    expect(moveCells([{ personId: 'bane', date: BEFORE }], 4)).toBe('moved')
    expect(warDays('bane')).toEqual(['Jul 20'])
    expect(globalUndo().ok).toBe(true)
    expect(req('bane', AFTER).state).toBe('refused')
    set()
    if (redoOver(who)) return
    const redo = globalRedo()
    expect(redo.ok, redo.reason).toBe(true)
    expect(warDays('bane')).toEqual(['Jul 20'])
    expect(recordsAt('bane', AFTER)).toEqual([])
  })

  const cells = (...dates: string[]) => dates.map(date => ({ personId: 'bane', date }))
  function redoOverRefusal(days: string[], target: string, expected: string[]) {
    expect(setCell('bane', target, 'OL')).toBe(true)
    expect(setBidStates(cells(target), 'refused').decided).toBe(1)
    const moving = movableRecords(cells(...days))
    expect(moving).toHaveLength(expected.length)
    expect(moveRecords(moving, 1)).toBe('moved')
    expect(globalUndo().ok).toBe(true)
    expect(req('bane', target).state).toBe('refused')
    set()
    if (redoOver(who)) return
    const redo = globalRedo()
    expect(redo.ok, redo.reason).toBe(true)
    expect([...days, target].filter(date => leaveInputAt('bane', date))).toEqual(expected)
    expect(recordsAt('bane', target)).toEqual([])
  }

  it('D1545 D4069: Redo of a Move of leave with a gap, over a refused bid, is not an approval', () => {
    const days = [AFTER, AFTER2, '2026-07-22', '2026-07-23']
    expect(placeApproved(cells(...days), 'LL').approved).toBe(4)
    expect(clearCells(cells('2026-07-22')).written).toBe(1)
    redoOverRefusal(days, '2026-07-24', [AFTER2, '2026-07-22', '2026-07-24'])
  })

  it('D1545 D4069: Redo moves 20–21 Jul onto a refused bid on 22 Jul after a Delete posting', () => {
    const days = [AFTER, AFTER2]
    expect(placeApproved(cells(...days), 'LL').approved).toBe(2)
    redoOverRefusal(days, '2026-07-22', [AFTER2, '2026-07-22'])
  })

  it('a move of his approved leave adds no days: its Redo goes back after the posting is set (as the live Move would)', () => {
    setCell('bane', BEFORE, 'LL'); approve('bane', BEFORE)
    expect(moveCells([{ personId: 'bane', date: BEFORE }], 1)).toBe('moved')
    expect(warDays('bane')).toEqual(['Jul 17'])
    expect(globalUndo().ok).toBe(true)
    set()
    if (redoOver(who)) return
    expect(globalRedo().ok, 'a move adds no approved days').toBe(true)
    expect(warDays('bane')).toEqual(['Jul 17'])
  })
})

/* THE SCENARIO DESIGNER'S S1 AND F1 (1 Nov 26): the same day's two halves in one step — his refused morning approved, his
   approved afternoon sent back — must not pass as "the day already held leave" */
describe.each(WHOM)('one step: his refused morning approved and his afternoon of the same day sent back, then posted out %s', who => {
  const set = (...a: Parameters<typeof post>) => act(who, () => post(...a))
  it('D4069 — a refused AM really approved in exchange for a PM is no Move', () => {
    setCell('bane', AFTER, 'LL*')
    const [pm] = decideRequests([line('bane', AFTER, 'approved')])
    if (pm?.kind !== 'done') throw Error('PM was not approved')
    setCell('bane', AFTER, '*LL')
    expect(decideRequests([line('bane', AFTER, 'refused')])[0]!.kind).toBe('done')
    expect(req('bane', AFTER).state).toBe('refused')
    const pair = decideRequests([line('bane', AFTER, 'approved'), { personId: 'bane', to: 'pending', parts: pm.parts }])
    expect(pair.map(o => o.kind)).toEqual(['done', 'done'])
    expect(globalUndo().ok).toBe(true)
    set()
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    expect(warDays('bane')).toEqual(['Jul 20'])
    expect(req('bane', AFTER)).toMatchObject({ code: 'LL*', state: 'pending' })
    expect(globalUndo().ok).toBe(true)
    runLate()
    expect(globalRedo().ok).toBe(false)
    expect(req('bane', AFTER)).toMatchObject({ code: '*LL', state: 'refused' })
  })

  it('Undo, the Delete posting set, Redo approves the morning until the posting runs', () => {
    setCell('bane', AFTER, 'LL*')
    const [a] = decideRequests([line('bane', AFTER, 'approved')])
    expect(a!.kind).toBe('done')
    setCell('bane', AFTER, '*LL')
    const out = decideRequests([line('bane', AFTER, 'approved'), { personId: 'bane', to: 'pending', parts: (a as any).parts }])
    expect(out.map(o => o.kind)).toEqual(['done', 'done'])
    const am = () => INPUTS.some((r: any) => holds(r, 'bane') && r.lw && r.date === 'Jul 20' && (r.half === 'am' || (r.allday === false && Number(r.s) < 720)))
    expect(am(), 'the morning approved').toBe(true)
    expect(globalUndo().ok).toBe(true)
    set()
    if (redoOver(who)) return
    const r = globalRedo()
    expect(r.ok, r.reason).toBe(true)
    expect(am()).toBe(true)
    expect(req('bane', AFTER)).toMatchObject({ code: 'LL*', state: 'pending' })
    expect(globalUndo().ok).toBe(true)
    runLate()
    expect(globalRedo().ok).toBe(false)
    expect(am()).toBe(false)
  })
})

/* THE FRESH CODE READ'S FINDING 1 (1 Nov 26): the Undo branch judged "a request taken off" one record at a time, so a block
   move that carries his approved leave AND his pending bid read, on its Undo, as a bid taken off a refused day beside
   war-approved leave written there — and the Undo was refused, though the live Move refuses no posting day. A request
   carried to another day by the same step is not taken (the Redo branch's whole-step rule, now both directions'). */
describe('a block move of his approved leave and his bid across the date is no approval, either way', () => {
  const moveBlock = () => {
    setCell('bane', AFTER, 'LL'); approve('bane', AFTER)
    setCell('bane', AFTER2, 'LL')
    expect(moveCells([{ personId: 'bane', date: AFTER }, { personId: 'bane', date: AFTER2 }], 2)).toBe('moved')
    expect(warDays('bane')).toEqual(['Jul 22'])
    expect(req('bane', '2026-07-23').state).toBe('pending')
  }
  it('moved, the Delete posting set, Undo: goes — the leave back on 20 Jul, the bid on 21 Jul; Redo: goes', () => {
    moveBlock()
    post()
    const u = globalUndo()
    expect(u.ok, u.reason).toBe(true)
    expect(warDays('bane')).toEqual(['Jul 20'])
    expect(req('bane', AFTER2).state).toBe('pending')
    expect(globalRedo().ok).toBe(true)
    expect(warDays('bane')).toEqual(['Jul 22'])
  })
  it('the posting set first, then moved (the live Move goes), Undo: goes', () => {
    setCell('bane', AFTER, 'LL'); approve('bane', AFTER)
    setCell('bane', AFTER2, 'LL')
    post()
    expect(moveCells([{ personId: 'bane', date: AFTER }, { personId: 'bane', date: AFTER2 }], 2), 'the live Move').toBe('moved')
    const u = globalUndo()
    expect(u.ok, u.reason).toBe(true)
    expect(warDays('bane')).toEqual(['Jul 20'])
  })
})

/* THE NARROW READ OF THE FIXES (1 Nov 26): three branches of the whole-step reading nothing exercised */
describe('the narrow read’s three: each branch of the whole-step reading pinned', () => {
  it('the same-day mixed step (morning approved, afternoon sent back), the Delete posting set, Undo restores the afternoon until the posting runs', () => {
    setCell('bane', AFTER, 'LL*')
    const [a] = decideRequests([line('bane', AFTER, 'approved')])
    expect(a!.kind).toBe('done')
    post(PO, 'overseas')                                     // an Overseas posting refuses nothing: the step is made
    setCell('bane', AFTER, '*LL')
    const out = decideRequests([line('bane', AFTER, 'approved'), { personId: 'bane', to: 'pending', parts: (a as any).parts }])
    expect(out.map(o => o.kind)).toEqual(['done', 'done'])
    post(PO, 'delete')
    const pm = () => INPUTS.some((r: any) => holds(r, 'bane') && r.lw && r.date === 'Jul 20' && (r.half === 'pm' || (r.allday === false && Number(r.s) > 700)))
    expect(pm()).toBe(false)
    const r = globalUndo()
    expect(r.ok, r.reason).toBe(true)
    expect(pm()).toBe(true)
    expect(req('bane', AFTER)).toMatchObject({ code: '*LL', state: 'pending' })
    expect(globalRedo().ok).toBe(true)
    runLate()
    expect(globalUndo().ok).toBe(false)
    expect(pm(), 'the afternoon not approved back').toBe(false)
  })
  it('Approve, then Refuse (D1428), the Delete posting set, Undo restores the approval until the posting runs', () => {
    setCell('bane', AFTER, 'LL')
    const [a] = decideRequests([line('bane', AFTER, 'approved')])
    expect(a!.kind).toBe('done')
    expect(decideRequests([{ personId: 'bane', to: 'refused', parts: (a as any).parts }])[0]!.kind).toBe('done')
    post()
    const r = globalUndo()
    expect(r.ok, r.reason).toBe(true)
    approvedOn(AFTER)
    expect(globalRedo().ok).toBe(true)
    runLate()
    expect(globalUndo().ok).toBe(false)
    expect(warDays('bane')).toEqual([])
    expect(req('bane', AFTER).state).toBe('refused')
  })
  it('a block move whose bid is carried back to a day before the date, the Delete posting set, Undo: goes', () => {
    setCell('bane', BEFORE, 'LL'); approve('bane', BEFORE)       // approved 16 Jul
    setCell('bane', '2026-07-17', 'LL')                          // pending 17 Jul
    expect(moveCells([{ personId: 'bane', date: BEFORE }, { personId: 'bane', date: '2026-07-17' }], 3)).toBe('moved')   // 19 and 20 Jul
    expect(warDays('bane')).toEqual(['Jul 19'])
    post()
    const u = globalUndo()
    expect(u.ok, u.reason).toBe(true)
    expect(warDays('bane')).toEqual(['Jul 16'])
    expect(req('bane', '2026-07-17').state).toBe('pending')
  })
})

describe('Undo of a send-back after his posting out is set', () => {
  it('T-A3 approve, the second tap sends it back, post him out (Delete), Undo restores the approval until the posting runs', () => {
    setCell('bane', AFTER2, 'LL')
    const [a] = decideRequests([line('bane', AFTER2, 'approved')])
    expect(a!.kind).toBe('done')
    expect(decideRequests([{ personId: 'bane', to: 'pending', parts: (a as any).parts }])[0]!.kind).toBe('done')
    post()
    const r = globalUndo()
    expect(r.ok, r.reason).toBe(true)
    approvedOn(AFTER2)
    expect(globalRedo().ok).toBe(true)
    runLate()
    expect(globalUndo().ok).toBe(false)
    expect(warDays('bane')).toEqual([])
    expect(req('bane', AFTER2).state).toBe('pending')
  })

  it('his approved leave deleted on the war, then the Delete posting set, Undo: it comes back — no request taken, no approval', () => {
    setCell('bane', AFTER, 'LL'); approve('bane', AFTER)
    const iid = String((INPUTS.find((r: any) => holds(r, 'bane') && r.lw) as any).iid)
    expect(changeAbsenceById('bane', AFTER, iid, 'removed')).toBeNull()
    expect(warDays('bane')).toEqual([])
    post()
    expect(globalUndo().ok, 'the Undo of a delete is no approval').toBe(true)
    expect(warDays('bane')).toEqual(['Jul 20'])
  })
})
