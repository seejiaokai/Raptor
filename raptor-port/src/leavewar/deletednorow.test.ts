/* [LW-DELETED-NO-ROW-APPROVE] (30 Oct 26) — A DELETED MAN'S LEFTOVER PENDING BID IS NEVER APPROVED, in every door (his D1447,
   reading R21: "a man deleted on Admin → Users keeps the refusal of his leftover pending leave"; R3-6's words, "Posted out —
   refuse or delete it").

   The hole: a man deleted before he ever arrived (his only stint still to come) keeps no row and no posting record on the war
   (store.ts forgetPersonFrom drops both), so the war's own `gone` mark never named him — and a pending bid of his on a day
   already past (the delete keeps everything before its cutoff, D299; an admin may bid a past day, D1211) stayed on Approvals
   and approved, writing a leave input for a man deleted. The app's own delete mark (PEOPLE[id].deleted, D290) is read now.

   And the two doors that ask nothing — Undo and Redo replay a recorded step — must not put such an approval back either: a
   Redo of an approval, or the Undo of a send-back, made after his delete (the scenario list's S1-6).

   Every set-up goes through the production doors: Admin → Users' add (addRosterPerson, with his post-in date — D308) and
   delete (deletePerson), the war's own bid writer (setCell), Approvals' one writer (decideRequests), the bid windows'
   (setBidStates), the top bar's Undo / Redo (globalUndo / globalRedo). Runs in the Leave War project (a hostile time zone). */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { INPUTS, holds } from '../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, writeInputs } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { addRosterPerson } from '../state/roster-add'
import { deletePerson } from '../state/person-delete'
import { setLeaveRemarks } from '../ui/inputedit'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo, globalRedo, undoState } from '../undo'
import { WHOM, act, redoOver } from '../test-support/by-whom'
import { _resetTimeline } from '../undo/timeline'
import {
  changeAbsenceById, decideRequests, getState, initStore as lwInitStore, lwHistInit, moveCells, placeApproved, recordsAt, setBidStates, setCell, setPeople, setShowSans, warPress, type DecideLine,
} from './state/store'
import type { RequestRec } from './engine'
import { memoryBackend } from './state/storage'
import { projectPeople } from './state/raptorRoster'
import { postOut, runPoOutcomes, wireLeaveWarSync } from './sync'

const mem: Record<string, string> = {}
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast
const POSTED = 'Posted out — refuse or delete it'
const PAST = '2026-07-10'                    // before today (15 Jul 26): the delete keeps it (D299)
const PAST2 = '2026-07-13'

const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const req = (p: string, d: string): RequestRec => {
  const l = recordsAt(p, d).filter((r): r is RequestRec => r.kind === 'request')
  expect(l, `${p} has one request on ${d}`).toHaveLength(1)
  return l[0]!
}
const line = (p: string, d: string, to: DecideLine['to']): DecideLine =>
  ({ personId: p, to, parts: [{ date: d, recId: req(p, d).id, code: req(p, d).code, state: req(p, d).state as any }] })
const warLeave = (p: string) => INPUTS.filter((r: any) => holds(r, p) && r.lw)
/* a man added on Admin → Users with his post-in date still to come — never arrived */
const addIncoming = (cs: string, postIn = '2026-07-20'): string => {
  expect(addRosterPerson({ cs, ini: '', seat: 'FCP', cat: 'C' }, postIn)).toBeNull()
  raptorNotify()
  return Object.keys(PEOPLE).find(k => (PEOPLE as any)[k].cs === cs && !(PEOPLE as any)[k].deleted)!
}

/* (since his D4590 a test whose man is deleted or posted out between the Undo and the Redo runs both ways: by another admin, the Redo judged as before; by himself,
   his own change has ended it) */
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); PEOPLE0 = JSON.stringify(PEOPLE) })
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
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
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); resetSession(null) })

describe('a man deleted before he ever arrived: his leftover pending bid (the item’s own case — S1-1)', () => {
  /* CHANGED 22 Nov 26 (Astra's read of D2328, finding 2 — d2328-astra.test.ts): his posting record used to go too, and with it
     his post-in date, so the ALL AVAIL crowd counted him on every day before his delete — days he was never ours (D2328,
     D308). What is kept is his post-in date alone: no row, no end, no outcome to run, `gone`. */
  it('the premise: deleted, he keeps no row on the war — only his post-in date — and his bid on a past day stays', () => {
    const id = addIncoming('Newby')
    expect(setCell(id, PAST, 'LL')).toBe(true)
    expect(req(id, PAST).state).toBe('pending')
    const from = getState().postOuts[id]?.from
    expect(from, 'a man still to arrive has a post-in date').toBeTruthy()
    expect(deletePerson(id)).toBeNull()
    raptorNotify()
    expect((PEOPLE as any)[id].deleted).toBe(true)
    expect(getState().people.find(p => p.id === id), 'no row').toBeUndefined()
    const kept = getState().postOuts[id]
    expect(kept && { from: kept.from, to: kept.to, gone: kept.gone, out: kept.poOutcome, past: kept.past },
      'only his post-in date is kept').toEqual({ from, to: null, gone: true, out: undefined, past: undefined })
    expect(req(id, PAST).state, 'the bid is left on the day').toBe('pending')
  })

  it('Approvals’ Approve is refused with the delete’s words; no leave is written; Refuse still works', () => {
    const id = addIncoming('Newby')
    setCell(id, PAST, 'LL')
    expect(deletePerson(id)).toBeNull()
    raptorNotify()
    expect(decideRequests([line(id, PAST, 'approved')])[0]).toEqual({ kind: 'refused', why: POSTED })
    expect(warLeave(id), 'no leave input for a man deleted').toHaveLength(0)
    expect(decideRequests([line(id, PAST, 'refused')])[0]!.kind, 'Refuse still works (D1436)').toBe('done')
    expect(req(id, PAST).state).toBe('refused')
  })

  it('the bid windows’ door refuses the same, with the same words', () => {
    const id = addIncoming('Newby')
    setCell(id, PAST, 'LL')
    deletePerson(id); raptorNotify()
    const r = setBidStates([{ personId: id, date: PAST }], 'approved')
    expect(r.why).toEqual([POSTED])
    expect(warLeave(id)).toHaveLength(0)
  })

  it('Approve all over a mixed list: his line answers for itself, the others go through, one Undo takes back both (S1-5)', () => {
    const id = addIncoming('Newby')
    setCell(id, PAST, 'LL'); setCell('bane', PAST, 'LL'); setCell('rocky', PAST2, 'OL')
    deletePerson(id); raptorNotify()
    const out = decideRequests([line(id, PAST, 'approved'), line('bane', PAST, 'approved'), line('rocky', PAST2, 'approved')])
    expect(out.map(o => o.kind)).toEqual(['refused', 'done', 'done'])
    expect(warLeave(id)).toHaveLength(0)
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 10')).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(req('bane', PAST).state, 'one Undo: both approvals back to pending').toBe('pending')
    expect(req('rocky', PAST2).state).toBe('pending')
    expect(req(id, PAST).state, 'and nothing of his').toBe('pending')
  })

  it('his callsign given to a new man: the new man’s bid approves, the old one stays refused — the rule reads the id (S1-9)', () => {
    const old = addIncoming('Newby')
    setCell(old, PAST, 'LL')
    deletePerson(old); raptorNotify()
    const neo = addIncoming('Newby')
    expect(neo).not.toBe(old)
    setCell(neo, PAST, 'LL')
    expect(decideRequests([line(neo, PAST, 'approved')])[0]!.kind).toBe('done')
    expect(decideRequests([line(old, PAST, 'approved')])[0]).toEqual({ kind: 'refused', why: POSTED })
  })
})

describe('the date rule is not reached by the delete mark (D1447 R20, the reader’s warning)', () => {
  it('a SANS man with SANS off — no row and no record, and no one deleted — still approves (S1-4)', () => {
    expect(setShowSans(true)).toBe(true)
    expect(getState().people.some(p => p.id === 'vinci'), 'the SANS man is on the war').toBe(true)
    setCell('vinci', PAST, 'LL')
    expect(setShowSans(false)).toBe(true)
    expect(getState().people.some(p => p.id === 'vinci'), 'SANS off: his row goes').toBe(false)
    expect(decideRequests([line('vinci', PAST, 'approved')])[0]!.kind).toBe('done')
    expect(warLeave('vinci').length).toBeGreaterThan(0)
  })
})

describe('Undo and Redo never put back an approval for a man since deleted (S1-6)', () => {
  it.each(WHOM)('(a) approve, Undo, delete him, Redo: refused — no leave written — %s', who => {
    const id = addIncoming('Inco')
    setCell(id, PAST, 'LL')
    expect(decideRequests([line(id, PAST, 'approved')])[0]!.kind).toBe('done')
    expect(warLeave(id)).toHaveLength(1)
    expect(globalUndo().ok).toBe(true)
    expect(warLeave(id)).toHaveLength(0)
    act(who, () => { expect(deletePerson(id)).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    globalRedo()
    expect(warLeave(id), 'the Redo wrote no leave for a man deleted').toHaveLength(0)
    expect(req(id, PAST).state, 'his bid is still pending').toBe('pending')
  })

  it('(b) approve, the second tap sends it back, delete him, Undo: refused — no leave written', () => {
    const id = addIncoming('Incb')
    setCell(id, PAST, 'LL')
    const [a] = decideRequests([line(id, PAST, 'approved')])
    expect(a!.kind).toBe('done')
    const parts = (a as any).parts
    expect(decideRequests([{ personId: id, to: 'pending', parts }])[0]!.kind, 'the second tap: back to pending').toBe('done')
    expect(warLeave(id)).toHaveLength(0)
    expect(deletePerson(id)).toBeNull(); raptorNotify()
    globalUndo()
    expect(warLeave(id), 'the Undo wrote no leave for a man deleted').toHaveLength(0)
  })

  it('a man NOT deleted: the same Redo puts his approval back (the restore is refused for the delete alone)', () => {
    const id = addIncoming('Stays')
    setCell(id, PAST, 'LL')
    decideRequests([line(id, PAST, 'approved')])
    expect(globalUndo().ok).toBe(true)
    expect(globalRedo().ok).toBe(true)
    expect(warLeave(id)).toHaveLength(1)
  })
})

/* THE REFUSAL IS THE APPROVAL ALONE: a leave of his filed on the Inputs page over his bid — not one the war approved — is
   his past kept when a Redo puts it back after his delete (D299, D321: leave may still be added on a deleted man's past
   days); only the war's approval of his leftover bid is refused (R21) */
describe('a Redo of an Inputs-page leave that replaced his bid still comes back after his delete', () => {
  it.each(WHOM)('filed over his pending bid, Undo, delete him, Redo: his leave is back, the war never approved it — %s', who => {
    const id = addIncoming('Filed')
    setCell(id, PAST, 'LL')
    const row = { iid: 'dn-in-1', person: id, type: 'LL', date: 'Jul 10', yr: 2026, allday: true, remarks: '', mod: '2026-07-01', by: 'stiff', at: 1 }
    expect(writeInputs(() => { INPUTS.push(row) })).toBe(true)
    expect(recordsAt(id, PAST).some(r => r.kind === 'request'), 'the filing replaced his bid').toBe(false)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson(id)).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    globalRedo()
    expect(INPUTS.some((r: any) => r.iid === 'dn-in-1'), 'his leave filed on the Inputs page is back').toBe(true)
  })
})

/* THE BLIND CODE READ OF 14403cf57 (`docs/handpass/parts/lw-sf1030/read-opus.md`), each claim reproduced here first.
   Finding 1: Auto-approve places AND approves in one gesture (`placeApproved` — the bid window and the drag window), so its
   step takes no request off the war — the restore refusal, which looked for one, let its Redo write approved leave for a man
   deleted since. Finding 2: a Delete POSTING that has run marks him deleted too, and the restore refusal refused his days
   before the posting's date, which the live door approves (D1447 R20, D1436, R3c-1). Every twin path is listed below, a test
   each (the bug-check order §5: Undo AND Redo, each kind of step that can carry his approval). */
describe('the reader’s finding 1: Redo of an Auto-approve placement after his delete', () => {
  const warOn = (p: string, d: string) => warLeave(p).filter((r: any) => r.date === d)
  it('the live door, for comparison: Auto-approve on his past day after his delete lands pending', () => {
    const id = addIncoming('Newby')
    expect(deletePerson(id)).toBeNull(); raptorNotify()
    placeApproved([{ personId: id, date: PAST }], 'LL')
    expect(warLeave(id)).toHaveLength(0)
  })
  it.each(WHOM)('the bid window, a man never arrived: placed approved, Undo, delete him, Redo — no approved leave — %s', who => {
    const id = addIncoming('Newby')
    expect(placeApproved([{ personId: id, date: PAST }], 'LL').approved).toBe(1)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson(id)).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    /* the step is passed over for good, so Redo is not offered (the walk's "Redo offered false") — the timeline's dead-step
       ask is handed the step itself, whose module tells a war step from an Inputs-page one */
    expect(undoState().canRedo, 'Redo not offered').toBe(false)
    globalRedo()
    expect(warLeave(id), 'the Redo wrote no approved leave').toHaveLength(0)
  })
  it.each(WHOM)('the bid window, a man who had arrived (Ranger): the same — %s', who => {
    expect(placeApproved([{ personId: 'bane', date: PAST }], 'LL').approved).toBe(1)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson('bane')).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    globalRedo()
    expect(warOn('bane', 'Jul 10')).toHaveLength(0)
  })
  it.each(WHOM)('the drag window: two days of one man placed approved at once, Undo, delete him, Redo — none written — %s', who => {
    const id = addIncoming('Newby')
    expect(placeApproved([{ personId: id, date: '2026-07-09' }, { personId: id, date: PAST }], 'LL').approved).toBe(2)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson(id)).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    globalRedo()
    expect(warLeave(id)).toHaveLength(0)
  })
  it.each(WHOM)('placed approved over his pending bid already there: Undo, delete, Redo — none written — %s', who => {
    const id = addIncoming('Newbz')
    setCell(id, PAST, 'LL')
    expect(placeApproved([{ personId: id, date: PAST }], 'LL').approved).toBe(1)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson(id)).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    globalRedo()
    expect(warLeave(id)).toHaveLength(0)
  })
  it.each(WHOM)('an approval that EXTENDS his leave (the day beside approved leave): Undo, delete, Redo — the leave stays one day — %s', who => {
    const id = addIncoming('Ext')
    setCell(id, PAST, 'LL'); setCell(id, '2026-07-11', 'LL')
    expect(decideRequests([line(id, PAST, 'approved')])[0]!.kind).toBe('done')
    expect(decideRequests([line(id, '2026-07-11', 'approved')])[0]!.kind).toBe('done')
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson(id)).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    globalRedo()
    expect(warLeave(id).map((r: any) => [r.date, r.endDate ?? r.date]), 'only the first day approved').toEqual([['Jul 10', 'Jul 10']])
  })
  it('Approve → Refuse (D1428), then delete him, Undo: the approval is not put back', () => {
    const id = addIncoming('Swap')
    setCell(id, PAST, 'LL')
    const [a] = decideRequests([line(id, PAST, 'approved')])
    expect(decideRequests([{ personId: id, to: 'refused', parts: (a as any).parts }])[0]!.kind).toBe('done')
    expect(warLeave(id)).toHaveLength(0)
    expect(deletePerson(id)).toBeNull(); raptorNotify()
    globalUndo()
    expect(warLeave(id)).toHaveLength(0)
  })
  it('his approved leave deleted on the war, then he is deleted, Undo: it comes back — his past kept, no request taken', () => {
    const id = addIncoming('Kept')
    setCell(id, PAST, 'LL')
    expect(decideRequests([line(id, PAST, 'approved')])[0]!.kind).toBe('done')
    const iid = String(warLeave(id)[0].iid)
    expect(changeAbsenceById(id, PAST, iid, 'removed')).toBeNull()
    expect(warLeave(id)).toHaveLength(0)
    expect(deletePerson(id)).toBeNull(); raptorNotify()
    expect(globalUndo().ok).toBe(true)
    expect(warLeave(id), 'the Undo of a delete puts his past back').toHaveLength(1)
  })
  it.each(WHOM)('his approved leave deleted on the war, Undo, then he is deleted, Redo: the delete goes through (no leave added) — %s', who => {
    const id = addIncoming('Gone')
    setCell(id, PAST, 'LL')
    decideRequests([line(id, PAST, 'approved')])
    const iid = String(warLeave(id)[0].iid)
    expect(changeAbsenceById(id, PAST, iid, 'removed')).toBeNull()
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson(id)).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    expect(warLeave(id)).toHaveLength(0)
  })
})

describe('the reader’s finding 2: a Delete POSTING that has run — the restore agrees with the live door', () => {
  const postRun = () => { expect(postOut('bane', '2026-07-12', 'delete')).toBe(true); runPoOutcomes(); raptorNotify(); expect((PEOPLE as any).bane.deleted).toBe(true) }
  it('the live door, for comparison: after the posting ran, his day before the date approves', () => {
    setCell('bane', PAST, 'LL')
    postRun()
    expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done')
  })
  it.each(WHOM)('approved, Undo, the posting runs, Redo: the approval of his day before the date goes back — %s', who => {
    setCell('bane', PAST, 'LL')
    expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done')
    expect(globalUndo().ok).toBe(true)
    act(who, () => { postRun() })
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 10')).toBe(true)
  })
  it('approved, sent back, the posting runs, Undo: the approval of his day before the date comes back', () => {
    setCell('bane', PAST, 'LL')
    const [a] = decideRequests([line('bane', PAST, 'approved')])
    expect(decideRequests([{ personId: 'bane', to: 'pending', parts: (a as any).parts }])[0]!.kind).toBe('done')
    postRun()
    expect(globalUndo().ok).toBe(true)
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 10')).toBe(true)
  })
  it.each(WHOM)('placed approved, Undo, the posting runs, Redo: his day before the date is approved again — %s', who => {
    expect(placeApproved([{ personId: 'bane', date: PAST }], 'LL').approved).toBe(1)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { postRun() })
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 10')).toBe(true)
  })
})

/* THE NARROW READ OF fdc66f528 (`docs/handpass/parts/lw-sf1030/read-fix1.md`), its cases moved in. Finding 1: a Delete
   posting dated BEFORE the day it ran (dated 12 Jul, run on 15 Jul) deletes him from the run day, so his days from the
   posting's date up to then (13, 14 Jul) keep their records — the live door refuses them ("He posted out on 12 Jul: refuse or
   delete it"), and the restore must too. Finding 2: an admin's lengthening of his war-approved leave on the Inputs page keeps
   the war's mark, so a Redo of it after his delete is no approval — the live edit is allowed (D321 (10)). */
describe('D4242 — Undo after deletion tests the hours approved', () => {
  const late = () => {
    expect(postOut('bane', '2026-07-12', 'delete')).toBe(true)
    runPoOutcomes()
    raptorNotify()
    expect(PEOPLE.bane.deletedFrom).toBe('2026-07-15')
  }

  it.each([PAST2, PAST])('T-A6 removes the bid and restores the approved half’s remark on %s', date => {
    expect(setCell('bane', date, 'LL*', { remarks: 'Trip' })).toBe(true)
    expect(decideRequests([line('bane', date, 'approved')])[0]?.kind).toBe('done')
    const original = structuredClone(warLeave('bane'))
    expect(original).toMatchObject([{ remarks: 'Trip' }])
    const press = warPress('lw.edit', () => {
      const placed = setCell('bane', date, '*LL')
      const changed = setLeaveRemarks(warLeave('bane')[0], 'Wedding', 'bane')
      return { placed, changed }
    })
    expect(press).toEqual({ saved: true, out: { placed: true, changed: true } })
    if (date === PAST2) late()
    else {
      expect(deletePerson('bane')).toBeNull()
      raptorNotify()
    }
    expect(PEOPLE.bane.deleted).toBe(true)
    expect(warLeave('bane')).toMatchObject([{ remarks: 'Wedding' }])
    expect(req('bane', date)).toMatchObject({ code: '*LL', state: 'pending' })
    const undo = globalUndo()
    expect(undo.ok, undo.reason).toBe(true)
    expect(recordsAt('bane', date)).toEqual([])
    expect(warLeave('bane')).toEqual(original)
  })

  it.each([false, true])('T-A7 a late Delete still stops Undo restoring the afternoon (morning approved in exchange %s)', swap => {
    expect(setCell('bane', PAST2, 'LL*')).toBe(true)
    const [pm] = decideRequests([line('bane', PAST2, 'approved')])
    if (pm?.kind !== 'done') throw Error('PM was not approved')
    const decisions: DecideLine[] = []
    if (swap) {
      expect(setCell('bane', PAST2, '*LL')).toBe(true)
      decisions.push(line('bane', PAST2, 'approved'))
    }
    decisions.push({ personId: 'bane', to: 'pending', parts: pm.parts })
    expect(decideRequests(decisions).map(r => r.kind)).toEqual(swap ? ['done', 'done'] : ['done'])
    late()
    const leave = structuredClone(warLeave('bane'))
    expect(leave).toHaveLength(swap ? 1 : 0)
    const bid = structuredClone(req('bane', PAST2))
    expect(bid).toMatchObject({ code: 'LL*', state: 'pending' })
    expect(globalUndo().ok).toBe(false)
    expect(warLeave('bane')).toEqual(leave)
    expect(req('bane', PAST2)).toEqual(bid)
  })
})

describe('the narrow read’s finding 1: a Delete posting run late — the days between its date and the day it ran', () => {
  const GAP = '2026-07-13'
  const postLate = () => { expect(postOut('bane', '2026-07-12', 'delete')).toBe(true); runPoOutcomes(); raptorNotify(); expect((PEOPLE as any).bane.deletedFrom).toBe('2026-07-15') }
  const onGap = () => warLeave('bane').some((r: any) => r.date === 'Jul 13')
  it('the live door, for comparison: his 13 Jul refused, his 10 Jul approved', () => {
    setCell('bane', GAP, 'LL'); setCell('bane', PAST, 'LL')
    postLate()
    expect(decideRequests([line('bane', GAP, 'approved')])[0]).toEqual({ kind: 'refused', why: 'He posted out on 12 Jul: refuse or delete it' })
    expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done')
  })
  /* the posting's own date is the first day refused (D1447 R20, "from his posting-out date on"), the day before it approves:
     the live door and the restore read that first day from one place (sync.ts postingOutFrom) */
  it.each(WHOM)('the posting’s own date, 12 Jul: refused live and on Redo; 11 Jul approves — %s', who => {
    setCell('bane', '2026-07-12', 'LL'); setCell('bane', '2026-07-11', 'LL')
    expect(decideRequests([line('bane', '2026-07-12', 'approved')])[0]!.kind).toBe('done')
    expect(globalUndo().ok).toBe(true)
    act(who, () => { postLate() })
    if (redoOver(who)) return
    globalRedo()
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 12'), 'the Redo wrote no leave on the posting’s date').toBe(false)
    expect(decideRequests([line('bane', '2026-07-12', 'approved')])[0]).toEqual({ kind: 'refused', why: 'He posted out on 12 Jul: refuse or delete it' })
    expect(decideRequests([line('bane', '2026-07-11', 'approved')])[0]!.kind).toBe('done')
  })
  it.each(WHOM)('Redo of an approval of his 13 Jul after the posting ran: refused — %s', who => {
    setCell('bane', GAP, 'LL')
    expect(decideRequests([line('bane', GAP, 'approved')])[0]!.kind).toBe('done')
    expect(globalUndo().ok).toBe(true)
    act(who, () => { postLate() })
    if (redoOver(who)) return
    globalRedo()
    expect(onGap()).toBe(false)
  })
  it('Undo of a send-back of his 13 Jul after the posting ran: refused', () => {
    setCell('bane', GAP, 'LL')
    const [a] = decideRequests([line('bane', GAP, 'approved')])
    expect(decideRequests([{ personId: 'bane', to: 'pending', parts: (a as any).parts }])[0]!.kind).toBe('done')
    postLate()
    globalUndo()
    expect(onGap()).toBe(false)
  })
  /* a request taken back BEFORE the first refused day is no approval the live door refuses, even where the leave it joins
     runs on into the refused days: his 11 Jul approved beside his approved 12 Jul is one leave of two days, and the live door
     approves 11 Jul (it is before the posting's date) — so its Undo and Redo go through too */
  it('his 11 Jul beside his approved 12 Jul: the Undo of its send-back and the Redo of its approval come back after the posting ran late', () => {
    setCell('bane', '2026-07-12', 'LL'); setCell('bane', '2026-07-11', 'LL')
    expect(decideRequests([line('bane', '2026-07-12', 'approved')])[0]!.kind).toBe('done')
    const [a] = decideRequests([line('bane', '2026-07-11', 'approved')])
    expect(a!.kind).toBe('done')
    const span = () => warLeave('bane').map((r: any) => [r.date, r.endDate ?? r.date])
    expect(span()).toEqual([['Jul 11', 'Jul 12']])
    expect(decideRequests([{ personId: 'bane', to: 'pending', parts: (a as any).parts }])[0]!.kind).toBe('done')
    expect(span()).toEqual([['Jul 12', 'Jul 12']])
    postLate()
    expect(globalUndo().ok, 'the Undo of the send-back').toBe(true)
    expect(span()).toEqual([['Jul 11', 'Jul 12']])
    expect(globalUndo().ok).toBe(true)
    expect(span()).toEqual([['Jul 12', 'Jul 12']])
    expect(globalRedo().ok, 'the Redo of the approval').toBe(true)
    expect(span()).toEqual([['Jul 11', 'Jul 12']])
  })
  it.each(WHOM)('Redo of a place-and-approve on his 13 Jul: refused — %s', who => {
    expect(placeApproved([{ personId: 'bane', date: GAP }], 'LL').approved).toBe(1)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { postLate() })
    if (redoOver(who)) return
    globalRedo()
    expect(onGap()).toBe(false)
  })
  it.each(WHOM)('Redo of an approval of his 10 Jul, before the posting’s date, after it ran late: goes back — %s', who => {
    setCell('bane', PAST, 'LL')
    expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done')
    expect(globalUndo().ok).toBe(true)
    act(who, () => { postLate() })
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 10')).toBe(true)
  })
})

describe('the narrow read’s finding 2: an Inputs-page edit of his war-approved leave is no approval', () => {
  const approved10 = () => { setCell('bane', PAST, 'LL'); expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done'); return warLeave('bane').find((r: any) => r.date === 'Jul 10') as any }
  it('the live edit, for comparison: after his delete an admin lengthens it on the Inputs page', () => {
    const row = approved10()
    expect(deletePerson('bane')).toBeNull(); raptorNotify()
    expect(writeInputs(() => { row.endDate = 'Jul 11' })).toBe(true)
  })
  it.each(WHOM)('lengthened on the Inputs page, Undo, he is deleted, Redo: the lengthening is back — %s', who => {
    const row = approved10()
    expect(writeInputs(() => { row.endDate = 'Jul 11' })).toBe(true)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson('bane')).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 10' && r.endDate === 'Jul 11')).toBe(true)
  })
  it('shortened on the Inputs page, he is deleted, Undo (which lengthens it back): it comes back', () => {
    const row = approved10()
    expect(writeInputs(() => { row.endDate = 'Jul 11' })).toBe(true)
    const r2 = warLeave('bane').find((r: any) => r.date === 'Jul 10') as any
    expect(writeInputs(() => { delete r2.endDate })).toBe(true)
    expect(deletePerson('bane')).toBeNull(); raptorNotify()
    expect(globalUndo().ok).toBe(true)
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 10' && r.endDate === 'Jul 11')).toBe(true)
  })
  it.each(WHOM)('a remarks edit on the Inputs page, Undo, he is deleted, Redo: goes through — %s', who => {
    const row = approved10()
    expect(writeInputs(() => { row.remarks = 'Bali' })).toBe(true)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson('bane')).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
  })
  it.each(WHOM)('a war move of his approved leave, Undo, he is deleted, Redo: goes through (adds no days) — %s', who => {
    approved10()
    expect(moveCells([{ personId: 'bane', date: PAST }], -1)).toBeTruthy()
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson('bane')).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    expect(globalRedo().ok).toBe(true)
  })
})

/* THE NARROW READ OF THE SECOND FIX ROUND (`docs/handpass/parts/lw-sf1030/read-fix2.md`), its two over-refusals —
   [LW-DELETED-RESTORE-OVERREFUSE], built 31 Oct 26. Finding A: a war move of his approved leave that CROSSES the first refused
   day nets no days, yet counted as adding days from that day, so its Redo was refused for good though the same move live goes
   through. Finding B: an admin's Inputs-page lengthening of his war-approved leave over his own pending bid — the inputs door
   swaps the bid for a notice — fell to the request test on its Redo and was refused, though the live edit is allowed
   (D321 (10)). */
describe('the second narrow read’s finding A: a war move across the posting’s date', () => {
  const postLate = () => { expect(postOut('bane', '2026-07-12', 'delete')).toBe(true); runPoOutcomes(); raptorNotify(); expect((PEOPLE as any).bane.deletedFrom).toBe('2026-07-15') }
  const on = (d: string) => warLeave('bane').some((r: any) => r.date === d)
  it.each(WHOM)('D1545 D4069 — Redo carries approved leave onto the refused 13 Jul after the posting ran late — %s', who => {
    setCell('bane', PAST, 'LL')
    expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done')
    setCell('bane', PAST2, 'OL')
    expect(decideRequests([line('bane', PAST2, 'refused')])[0]!.kind).toBe('done')
    expect(moveCells([{ personId: 'bane', date: PAST }], 3)).toBe('moved')
    expect(globalUndo().ok).toBe(true)
    expect(req('bane', PAST2).state).toBe('refused')
    act(who, () => { postLate() })
    if (redoOver(who)) return
    expect(undoState().canRedo).toBe(true)
    expect(globalRedo().ok).toBe(true)
    expect(on('Jul 13')).toBe(true)
    expect(on('Jul 10')).toBe(false)
    expect(recordsAt('bane', PAST2)).toEqual([])
  })
  it('the live door, for comparison: after the posting ran late, his approved 10 Jul moves to 13 Jul', () => {
    setCell('bane', PAST, 'LL'); expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done')
    postLate()
    expect(moveCells([{ personId: 'bane', date: PAST }], 3)).toBeTruthy()
    expect(on('Jul 13')).toBe(true)
  })
  it.each(WHOM)('moved 10 → 13 Jul, Undo, the posting runs late, Redo: the move goes back — not refused, not passed over — %s', who => {
    setCell('bane', PAST, 'LL'); expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done')
    expect(moveCells([{ personId: 'bane', date: PAST }], 3)).toBeTruthy()
    expect(on('Jul 13')).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(on('Jul 10')).toBe(true)
    act(who, () => { postLate() })
    if (redoOver(who)) return
    expect(undoState().canRedo, 'Redo still offered').toBe(true)
    expect(globalRedo().ok, 'the Redo of the move').toBe(true)
    expect(on('Jul 13')).toBe(true)
    expect(on('Jul 10')).toBe(false)
  })
})

/* THE SCENARIO DESIGNER'S S1 AND F1 (1 Nov 26): the per-day rule asked only whether the DAY held his war-approved leave
   before — so one step approving his refused morning and sending back his approved afternoon of the SAME day left the day
   held both before and after, and the Redo passed. It asks what time of the day the step adds (inputWindow's half). */
describe('[LW-DELETED-REDO-NETSUM] — the same day’s two halves', () => {
  it.each(WHOM)('one war step approving his 13 Jul morning and sending back his 13 Jul afternoon, Undo, the posting runs late, Redo: refused — %s', who => {
    setCell('bane', PAST2, 'LL*')
    const [a] = decideRequests([line('bane', PAST2, 'approved')])
    expect(a!.kind).toBe('done')
    setCell('bane', PAST2, '*LL')
    const out = decideRequests([line('bane', PAST2, 'approved'), { personId: 'bane', to: 'pending', parts: (a as any).parts }])
    expect(out.map(o => o.kind)).toEqual(['done', 'done'])
    const am = () => warLeave('bane').some((r: any) => r.date === 'Jul 13' && (r.half === 'am' || (r.allday === false && Number(r.s) < 720)))
    expect(am(), 'the morning approved').toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(am()).toBe(false)
    act(who, () => { expect(postOut('bane', '2026-07-12', 'delete')).toBe(true); runPoOutcomes(); raptorNotify() })
    if (redoOver(who)) return
    globalRedo()
    expect(am(), 'no approval of his refused morning written').toBe(false)
  })
})

/* [LW-DELETED-REDO-NETSUM]'s caution (RR-A): the per-day test must never refuse a step the live door allows. A war move
   takes no request away — a bid it carries lands with its own id — so a block of his approved leave and his pending bid
   slid one day, the leave landing where the bid stood, is no approval of that day, though a request leaves it and his
   approved leave arrives there */
describe('[LW-DELETED-REDO-NETSUM] — a move is no approval, even where a bid leaves the day the leave lands on', () => {
  const postLate = () => { expect(postOut('bane', '2026-07-12', 'delete')).toBe(true); runPoOutcomes(); raptorNotify(); expect((PEOPLE as any).bane.deletedFrom).toBe('2026-07-15') }
  const on = (d: string) => warLeave('bane').some((r: any) => r.date === d)
  const block = () => {
    setCell('bane', '2026-07-11', 'LL'); expect(decideRequests([line('bane', '2026-07-11', 'approved')])[0]!.kind).toBe('done')
    expect(setCell('bane', '2026-07-12', 'LL')).toBe(true)
    expect(moveCells([{ personId: 'bane', date: '2026-07-11' }, { personId: 'bane', date: '2026-07-12' }], 1)).toBe('moved')
    expect(on('Jul 12'), 'his approved leave on 12 Jul').toBe(true)
    expect(req('bane', '2026-07-13').state, 'his bid carried to 13 Jul').toBe('pending')
  }
  it.each(WHOM)('his approved 11 Jul and pending 12 Jul slid one day, Undo, the posting runs late, Redo: the move goes back — %s', who => {
    block()
    expect(globalUndo().ok).toBe(true)
    expect(on('Jul 11')).toBe(true)
    act(who, () => { postLate() })
    if (redoOver(who)) return
    expect(globalRedo().ok, 'the Redo of the move').toBe(true)
    expect(on('Jul 12')).toBe(true)
    expect(req('bane', '2026-07-13').state).toBe('pending')
  })
})

describe('the second narrow read’s finding B: an Inputs-page lengthening over his own pending bid', () => {
  it.each(WHOM)('lengthened 10 → 10–11 Jul over his pending 11 Jul bid, Undo, he is deleted, Redo: the lengthening is back — %s', who => {
    setCell('bane', PAST, 'LL'); expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done')
    expect(setCell('bane', '2026-07-11', 'LL')).toBe(true)
    expect(req('bane', '2026-07-11').state).toBe('pending')
    const row = warLeave('bane').find((r: any) => r.date === 'Jul 10') as any
    expect(writeInputs(() => { row.endDate = 'Jul 11' })).toBe(true)
    expect(recordsAt('bane', '2026-07-11').some(r => r.kind === 'request'), 'the inputs door took his bid').toBe(false)
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(deletePerson('bane')).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    expect(undoState().canRedo, 'Redo still offered').toBe(true)
    expect(globalRedo().ok, 'the Redo of the lengthening').toBe(true)
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 10' && r.endDate === 'Jul 11')).toBe(true)
  })
  it('the live edit, for comparison: after his delete the same lengthening over his pending bid goes through', () => {
    setCell('bane', PAST, 'LL'); expect(decideRequests([line('bane', PAST, 'approved')])[0]!.kind).toBe('done')
    expect(setCell('bane', '2026-07-11', 'LL')).toBe(true)
    expect(deletePerson('bane')).toBeNull(); raptorNotify()
    const row = warLeave('bane').find((r: any) => r.date === 'Jul 10') as any
    expect(writeInputs(() => { row.endDate = 'Jul 11' })).toBe(true)
  })
})

/* THE SECURITY READ OF 7d0c12b24 (`docs/handpass/parts/lw-rr1031/read-security.md` 4) — two admin-side leads older than the
   fix round, each given one red test before it is filed or fixed. */
describe('the security read’s older leads', () => {
  /* (a) the restore check's last test asked only an input's START against his cutoff: an input that starts before it and
     runs past it, put back by Undo / Redo after his delete, put him back on days from his cutoff */
  it.each(WHOM)('an input of his lengthened past his cutoff, Undo, he is deleted, Redo: refused — he is not put back on his days from it — %s', who => {
    const row = { iid: 'dn-in-span', person: 'bane', type: 'LL', date: 'Jul 10', yr: 2026, allday: true, remarks: '', mod: '2026-07-01', by: 'stiff', at: 1 }
    expect(writeInputs(() => { INPUTS.push(row as any) })).toBe(true)
    const r = () => INPUTS.find((x: any) => x.iid === 'dn-in-span') as any
    expect(writeInputs(() => { r().endDate = 'Jul 20' })).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(r().endDate).toBeUndefined()
    act(who, () => { expect(deletePerson('bane')).toBeNull(); raptorNotify() })
    if (redoOver(who)) return
    globalRedo()
    expect(r().endDate, 'his input still ends where it did, before his cutoff of 15 Jul').toBeUndefined()
  })
  /* (b) the war count is a net sum: one war step that approves a day the late posting refuses AND sends back another
     approved day of his adds nothing overall, so its Redo passed. No screen sends that pair in one command (Approvals and
     the bid windows decide one way at a time). Marked `it.fails` while the fault stood; FIXED 1 Nov 26
     ([LW-DELETED-REDO-NETSUM]): a war step's Redo is refused, too, when it takes a request of his off a day from the first
     refused day and writes his war-approved leave on that same day — an approval of that day, whatever else the step did
     (state/person-delete.ts replaysApproval) */
  it.each(WHOM)('one war step approving his refused 13 Jul and sending back his 10 Jul, Undo, the posting runs late, Redo: refused ([LW-DELETED-REDO-NETSUM]) — %s', who => {
    setCell('bane', PAST, 'LL'); setCell('bane', '2026-07-13', 'LL')
    const [a] = decideRequests([line('bane', PAST, 'approved')])
    expect(a!.kind).toBe('done')
    const out = decideRequests([line('bane', '2026-07-13', 'approved'), { personId: 'bane', to: 'pending', parts: (a as any).parts }])
    expect(out.map(o => o.kind)).toEqual(['done', 'done'])
    expect(globalUndo().ok).toBe(true)
    act(who, () => { expect(postOut('bane', '2026-07-12', 'delete')).toBe(true); runPoOutcomes(); raptorNotify() })
    if (redoOver(who)) return
    globalRedo()
    expect(warLeave('bane').some((r: any) => r.date === 'Jul 13'), 'no approval written on a day the posting refuses').toBe(false)
  })
})
