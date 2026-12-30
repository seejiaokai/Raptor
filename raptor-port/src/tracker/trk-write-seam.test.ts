// @vitest-environment jsdom
/* [CMDL-FINISH] P2 — the Tracker per-record write() seam (§3, M1/R4-003/R4-004)
   + capture/restore of history & selection (R3-005). Proves: a marks record
   round-trips into the live `marks` let for the loaded course+syllabus, a delete
   removes it, and trkStore.capture/restore snapshot + restore the selection
   (`active`) and the durable-version signature advances. The full pointer-change
   re-derive is foundation consumed by the [GLOBAL-UNDO] step; the vendored smoke
   suite is the comprehensive behaviour check. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import * as core from './app/core.js'
import { commit, definePermission, anyone, isOk, onCommit } from '../command'
import type { RecordEntry, CommitResult, CommitEnvelope } from '../command'
import { addEvent, answered } from '../test-support/trk-put-events'

let board: HTMLDivElement

beforeAll(async () => {
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  await core.init()
})
afterAll(() => { board.remove() })
beforeEach(() => { definePermission('test.restore', anyone) })

function restore(entries: RecordEntry[]): CommitResult {
  return commit({
    type: 'test.restore', scope: { module: 'trk', courseId: (core as any).course, sylId: (core as any).curSylId() },
    apply: (txn) => { txn.enlist((core as any).trkStore); (core as any).trkStore.write(entries) },
  })
}

describe('Tracker write() — marks record round-trips into the live let', () => {
  it('puts then deletes a marks record for the loaded course+syllabus', () => {
    const c = (core as any).course, syl = (core as any).curSylId()
    const s = (core as any).active
    expect(s).toBeTruthy()
    const key = `v3:${c}:${syl}:m:${s}`
    let r = restore([{ collection: 'trk.marks', id: key, value: JSON.stringify({ 'ST-01': { g: 2 } }), op: 'put' }])
    expect(isOk(r)).toBe(true)
    expect((core as any).marks[s]).toEqual({ 'ST-01': { g: 2 } })
    r = restore([{ collection: 'trk.marks', id: key, op: 'delete' }])
    expect(isOk(r)).toBe(true)
    expect((core as any).marks[s]).toEqual({})   // absent record re-reads as empty
  })
})

/* the road back from memory (core.js trkLoadStudentsFromMem: a record put back, a save refused and rolled back) reads a
   student's records as the opening does ([TRK-EVENTS-LIST-UNCHECKED]) */
describe('Tracker write() and restore() — a student\'s records are read, never trusted', () => {
  it('a count no one could reach, days, pace and lulls that are none: each read as it can be, put back or rolled back', () => {
    const C = core as any, c = C.course, syl = C.curSylId(), s = C.active, bad = { toString: 1, valueOf: 1 }, store = C.trkStore
    const at: [string, string, unknown][] = [['trk.marks', `v3:${c}:${syl}:m:${s}`, { 'ST-01': { g: 0, f: 2000 }, 'ST-02': 'x' }], ['trk.dates', `v3:${c}:${syl}:d:${s}`, { lastSyll: bad, lastCurr: bad }],
      ['trk.pace', `v3:${c}:pace:${s}`, { epw: bad, target: bad, courseStart: 5 }], ['trk.lulls', `v3:${c}:lulls:${s}`, { a: 1 }]]
    const asRead = (what: string) => {
      expect(C.marks[s], what).toEqual({ 'ST-01': { g: 0, f: 99 } })
      expect([C.dates[s].lastSyll, C.dates[s].lastCurr], what).toEqual([null, null])
      expect([C.pace[s].epw, C.pace[s].target, C.pace[s].courseStart], what + ': pace').toEqual([null, null, null]); expect(C.lulls[s], what + ': lulls').toEqual([])
    }
    expect(isOk(restore(at.map(([collection, id, v]) => ({ collection, id, value: JSON.stringify(v), op: 'put' }) as RecordEntry)))).toBe(true)
    asRead('put back'); const snap = store.capture()
    expect(isOk(restore(at.map(([collection, id]) => ({ collection, id, op: 'delete' }) as RecordEntry)))).toBe(true)
    expect(C.marks[s], 'the premise: taken away').toEqual({})
    store.restore(snap); asRead('rolled back')
    expect(isOk(restore(at.map(([collection, id]) => ({ collection, id, op: 'delete' }) as RecordEntry)))).toBe(true)
  })
})

describe('Tracker write() — a chart and its layout put back together', () => {
  it('a link its lines do not make is let go once the events are in hand too', async () => {
    const C = core as any, home = C.curSylId(); await answered(C, () => C.dupSyl(), () => 'MINE'); await addEvent(C, 'PUT-BACK'); await C.persistSyl()
    const syl = C.curSylId(), rows = [...C.trkStore.records().values()].filter((r: any) => (r.collection === 'trk.syls' || r.collection === 'trk.layout') && r.id.includes(syl)).map((r: any) => ({ ...r, op: 'put' })), lay = rows.find((r: any) => r.collection === 'trk.layout')
    expect(new Set(rows.map((r: any) => r.collection)).size, 'the premise: both').toBe(2); C.openEdit('PUT-BACK'); await answered(C, () => C.deleteFromEditModal()); await C.persistSyl(); expect(C.byid['PUT-BACK']).toBeUndefined()
    const v = JSON.parse(lay.value), first = C.SYL[0].id; delete v['PUT-BACK']; v.__lines = []; v.__derived = [first + '▸PUT-BACK']; lay.value = JSON.stringify(v)
    expect(isOk(restore([lay, ...rows.filter((r: any) => r !== lay)]))).toBe(true); expect(C.byid['PUT-BACK'], 'the event is back').toBeTruthy(); expect(C.layout.__derived).toEqual([])
    C.openEdit('PUT-BACK'); await answered(C, () => C.deleteFromEditModal()); await C.persistSyl(); await C.switchSyllabus(home); await C.whenLoaded(); expect(C.active).toBeTruthy()
  })
})

describe('Tracker capture/restore — selection + signature (R3-005/C9)', () => {
  it('restore() puts back the selection captured before a mutation', () => {
    const store = (core as any).trkStore
    const before = (core as any).active
    const other = ((core as any).roster.find((r: any) => r.id !== before) || {}).id
    if (!other) return   // single-student roster — nothing to switch to
    const snap = store.capture()
    ;(core as any).setActive(other)
    expect((core as any).active).toBe(other)
    store.restore(snap)
    expect((core as any).active).toBe(before)   // selection restored (R3-005)
  })

  it('restore() preserves an unsaved flow DRAFT (SYL), not a rebuild from the persisted def (CMDLF-005/006)', async () => {
    const store = (core as any).trkStore
    const ids = () => (core as any).SYL.map((e: any) => e.id), saved = ids()
    // an unsaved structural edit, by + Flight: SYL diverges from the persisted def, dirty flag up
    await addEvent(core, 'DRAFT-EV', 'flight')
    expect(ids()).toEqual([...saved, 'DRAFT-EV'])
    expect((core as any).sylDirty).toBe(true)
    const snap = store.capture()
    // the draft moves on (as a rejected gesture's interim state might)
    // (taken off in Edit poke-ball, then + Flight again: a delete makes a new list, which is what a snapshot is held against)
    ;(core as any).openEdit('DRAFT-EV')
    await answered(core, () => (core as any).deleteFromEditModal())
    await addEvent(core, 'OTHER-EV', 'flight')
    expect(ids()).toEqual([...saved, 'OTHER-EV'])
    // rollback restores the EXACT draft, not the def rebuilt from mem
    store.restore(snap)
    expect(ids()).toEqual([...saved, 'DRAFT-EV'])
    expect((core as any).byid['DRAFT-EV']).toBeTruthy()
    expect((core as any).byid['OTHER-EV']).toBeUndefined()
  })

  it('the durable-version signature advances on a write', () => {
    const store = (core as any).trkStore
    const s0 = store.signature()
    const c = (core as any).course, syl = (core as any).curSylId(), st = (core as any).active
    restore([{ collection: 'trk.marks', id: `v3:${c}:${syl}:m:${st}`, value: JSON.stringify({ 'ST-02': { g: 1 } }), op: 'put' }])
    expect(store.signature()).not.toBe(s0)
  })
})

describe('Tracker gesture grouping — one gesture = one envelope (§4, Class A)', () => {
  it('popGrade emits ONE trk.gesture envelope for the whole grade', async () => {
    const ev = (core as any).SYL[0] && (core as any).SYL[0].id
    expect(ev).toBeTruthy()
    const caught: CommitEnvelope[] = []
    const unsub = onCommit(e => caught.push(e))
    ;(core as any).openPop(ev, { clientX: 1, clientY: 1 })
    await (core as any).popGrade('1')
    unsub()
    expect(caught.length).toBe(1)                                          // ONE envelope, not one per write
    expect(caught[0].type).toBe('trk.gesture')
    expect(caught[0].changes.some(c => c.collection === 'trk.marks')).toBe(true)
  })
})

describe('Tracker gesture grouping — a cross-syllabus relabel is ONE envelope (§4, Class C)', () => {
  it('renameStudent emits ONE trk.gesture envelope for the whole relabel', async () => {
    const id = (core as any).active
    expect(id).toBeTruthy()
    const caught: CommitEnvelope[] = []
    const unsub = onCommit(e => caught.push(e))
    const p = (core as any).renameStudent(id)          // opens the rename prompt synchronously
    ;(core as any).dlgClose('RENAMED ' + Date.now())   // answer it (unique — no name clash)
    await p
    unsub()
    const gestures = caught.filter(e => e.type === 'trk.gesture')
    expect(gestures.length).toBe(1)                    // the whole relabel, not one write per roster
    expect(gestures[0].changes.some(c => c.collection === 'trk.roster')).toBe(true)
  })
})
