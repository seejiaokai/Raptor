// @vitest-environment jsdom
/* HOW A CURE OF "WHERE AN INPUT'S ROW STANDS" COULD FAIL (D4882, D4785, D4781, D98; the check of a redesign under D4870). Step four: what a saved day holds, beside the day on screen. By the app's own controls. */
import { beforeEach, describe, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, file, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, remove, said, save, settle, two, type, useFriday, version, withdraw } from '../test-support/waiting-doors'
import { arrow, press, route } from '../test-support/waiting-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan, draftDelete } from '../engine/drafts'
import { DAYS } from '../engine/data'
import { ELOG, weekDates } from '../engine/editlog'
import { idsOf, inputAtIso, INPUTS, isPlaceholderInput, placeOf } from '../engine/inputs'
import { drawnGround } from '../engine/order'
import { whoId } from '../engine/people'
import { dayApproved, dayDiscardCount, dayShownPendCount, SCHED, signShown } from '../engine/publish'
import { CURWEEK } from '../engine/waves'
import { deletePerson } from '../state/person-delete'
import { initStore, loadWeek, notify, switchUnit, writeSlot } from '../state/store'
import { HIST, histInit, histPush, histSnap, redo as histRedo, undo as histUndo } from '../state/history'
import { NOTICES } from '../state/notices'
import { writeFileSync } from 'node:fs'
import { Whiteboard } from '../storage/whiteboard'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { setStoredRowProbe } from '../state/perms'
import { commitSetDayApproved } from '../state/store'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { globalUndoEngine } from './topstate'
import { OILWAIT, restArmed, setBoardDay, setDayPreview, setOilWait, setPage } from '../state/view'
import { _timelineEntries, globalRedo, globalUndo, undoState } from '../undo/timeline'
import { openScheduler, pickDayTpl } from './board'
import { commitChipMove } from './caldrag'
import { commitInput, draftOf, setInpField } from './inputedit'
import { rowLeaveTo, rowMark, rowMove, rowPut, rowTake } from './reqdoor'
import { writeSign } from './oilsign'
import { reqRowText } from './reqrow'
import { accCtl } from './html'
import { takeMeOutOf } from './shareddelete-model'
import { postOut, postOutProblem } from '../leavewar/sync'
import { schedWriteValue } from '../state/sched-commit'
import { SCHED_TYPES } from '../state/sched-commit'

useMsqWorld(); useFriday()
const rowsOn = (di: number) => drawnGround(DAYS[di]).map(x => x.row.prog).join(' ')
const rows = (d: any = friday()) => drawnGround(d).map(x => x.row.prog).join(' ')
const at = (p: string) => friday().ground.findIndex((g: any) => g.prog === p)
const look = (id: string) => rows(dayFromPlan(FRI, dayDrafts(FRI).find((x: any) => String(x.id) === id)!.d, { id }).day)
const count = () => (dayApproved(FRI) ? dayShownPendCount(FRI) : 0)
const order = () => said().filter(l => /order changed/i.test(`${l.where} ${l.what}`)).map(l => l.who).join()
const see = (names: string, n: number, who = '') => expect([rows(), count(), order()]).toEqual([names, n, who])
const drag = async (p: string, q: string) => { arrow(`mv:g.${FRI}.${at(p)}`, `mv:g.${FRI}.${at(q)}`); await settle() }
const sort = async () => { press({ sortsec: `g.${FRI}` }); await settle() }
/* (an Undo may show another page, and a week opened has no day on the board: the board is opened again, or its buttons do nothing) */
const board = () => { setPage('editsched'); setBoardDay(FRI) }
const undo = async () => { globalUndo(); board(); await settle() }, redo = async () => { globalRedo(); board(); await settle() }
const line = async (p: string, t = '09:00') => { press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1; await type(`gr:${FRI}.${i}.prog`, p); if (t) await type(`gr:${FRI}.${i}.str`, t); await type(`gr:${FRI}.${i}.end`, '16:00') }
const del = async (p: string) => { press({ grdel: `${FRI}.${at(p)}` }); await settle() }
const retime = (t: string, title = 'Review') => save({ sTime: t, eTime: `${String(+t.slice(0, 2) + 1).padStart(2, '0')}:00` }, title)
const own = async (t: string, p = 'REVIEW') => { expect(reqRowText(`gr:${FRI}.${at(p)}.str`, t)).toBe('saved'); await settle() }
const iso = (d: number) => weekDates(CURWEEK)[d]!
const fileAt = async (who: string[], title: string, t: string, day: number | string = FRI, till?: number) => {
  const s = +t.slice(0, 2) * 60 + +t.slice(3), draft = draftOf({ person: who[0], type: 'Meeting', title, date: 'Jul 17', yr: 2026, allday: false, s, e: s + 60, remarks: '' })
  const start = typeof day === 'string' ? day : iso(day)
  expect(commitInput(null, { ...draft, start, end: till == null ? start : iso(till) } as any, who)).toBe(true); await settle()
}
/* the place of a person on an input's row; on and off it by the row's own doors */
const place = (p: string, man: string) => { const r = friday().ground[at(p)]; return String(whoId(r.who)) === man ? `g:${FRI}.${at(p)}` : `g:${FRI}.${at(p)}.x${(r.more || []).findIndex((v: any) => String(whoId(v)) === man)}` }
const on = async (p: string, man: string) => { expect(rowPut(`g:${FRI}.${at(p)}.+`, man)).toBe('done'); await settle() }
const off = async (p: string, man: string) => { expect(rowTake(place(p, man))).toBe('done'); await settle() }
const again = async () => { const v = String(CURWEEK); loadWeek('20/07/2026'); await settle(); loadWeek(v); board(); await settle() }
let clock = 0
const by = (who: 'saber' | 'hunter') => { clock += 5; as(who, 8 + Math.floor(clock / 60), clock % 60) }
beforeEach(() => { plainDay(); friday().ground = []; clock = 0; as('saber', 7); DAYTPL_CFG.splice(0) })
/** new times one after another, a reload between or not: the list stays `want` */
const stays = async (want: string, title: string) => { for (const t of ['14:00', '07:00', '12:00']) { await retime(t, title); expect(rows(), t).toBe(want); await again(); expect(rows(), t + ', reloaded').toBe(want) } }

const base = async () => { await line('STORES', '08:00'); await line('BRIEF', '10:00') }

const thu = (t = 'Review') => moveTo(FRI - 1, t), fri = (t = 'Review') => moveTo(FRI, t)
const sign = async () => { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber); await settle() }
const remark = async (p: string, w: string) => { await type(`gr:${FRI}.${at(p)}.rmks`, w) }

const firstTime = () => { for (const r of INPUTS as any[]) delete r.came; for (const d of DAYS as any[]) for (const g of d.ground || []) delete g.arr; initStore() }
const wk = '13-07-2026'
const stored = (wb: Whiteboard, di: number) => { const k = wb.keys('weeks').find(x => x === `u142@${wk}#${di}`); return k ? String(wb.get('weeks', k)) : '' }
const mark = (wb: Whiteboard, di = FRI) => { const s = stored(wb, di); return s ? String(JSON.parse(s).d.gbase || '') : '' }
const names = (wb: Whiteboard, di = FRI) => JSON.parse(stored(wb, di)).d.ground.map((g: any) => g.prog)
const world = async (body: (wb: Whiteboard) => Promise<unknown>) => {
  const wb = new Whiteboard(); wireRows(wb); writeSeedRows(wb)
  try { await body(wb) } finally { setStoredRowProbe(null) }
}
const reopen = async (wb: Whiteboard) => { loadWeek('20/07/2026'); await settle(); hydrate(wb); loadWeek('13/07/2026'); board(); await settle() }

describe('1. what is saved is the list on screen, by every road', () => {
  const ROADS: [string, () => Promise<unknown>][] = [
    ['a remark', () => remark('BRIEF', 'R1')], ['a note', async () => { press({ nadd: String(FRI) }); await type(`dn:${FRI}.0`, 'FLAG') }],
    ['published', () => publish()], ['published, amended', async () => { await publish(); await remark('BRIEF', 'R2'); expect(await amend()).toBe(true) }],
    ['published, amended, Unpublish', async () => { await publish(); await remark('BRIEF', 'R2'); expect(await amend()).toBe(true); await withdraw() }],
    ['a plan copied', () => copyPlan()], ['copied, the first picked', async () => { const b = await copyPlan(); await plan(plans().find(p => p !== b)!) }],
    ['copied, picked, picked back, the other deleted', async () => { const { a, b } = await two(); await plan(a); await remark('BRIEF', 'R3'); await plan(b); await settle(); schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(FRI, a)); await settle() }],
    ['three plans, each picked', async () => { const { a, b } = await two(); const c = await copyPlan(); await plan(a); await plan(b); await plan(c) }],
    ['ORIG loaded', async () => { await publish(); const v = version(); await remark('BRIEF', 'R4'); await load(v) }],
    ['a template', async () => { const t = addDayTpl(FRI, 'Usual')!.id; expect(pickDayTpl(FRI, t)).toBe('applied'); await settle() }],
    ['a remark Undone', async () => { await remark('BRIEF', 'R5'); await undo() }], ['a remark Undone and Redone', async () => { await remark('BRIEF', 'R5'); await undo(); await redo() }],
    ['a plan copied, Undone, Redone', async () => { await copyPlan(); await undo(); await redo() }], ['published, Undone, Redone', async () => { await publish(); await undo(); await redo() }],
    ['the week left and back', () => again()], ['a person removed', async () => { expect(deletePerson('badger')).toBeNull(); await settle() }],
    ['the other squadron looked at and back', async () => { switchUnit('u149'); await settle(); switchUnit('u142'); await settle(); board(); await settle() }],
    ['the other squadron looked at from another week', async () => { loadWeek('20/07/2026'); await settle(); switchUnit('u149'); await settle(); loadWeek('13/07/2026'); await settle(); switchUnit('u142'); await settle(); loadWeek('13/07/2026'); board(); await settle() }],
    ['a member files', async () => { signInAs('ranger'); await fileAt([PID.ranger], 'Yarn', '15:00'); as('saber', 9); board(); await settle() }],
    ['a command that is put back whole', async () => { try { schedWriteValue(SCHED_TYPES.mutate, () => { friday().ground[0].prog = 'BROKEN'; throw new Error('put back') }) } catch { /* the app's own way back */ } await settle(); expect(rows()).not.toMatch(/BROKEN/) }],
    ['Rejected and accepted', async () => { await accept('x'); await remark('BRIEF', 'R6'); await accept('g') }],
    ['to Thursday and back, saved between', async () => { await thu(); await remark('BRIEF', 'R7'); await fri() }],
  ]
  it.each(ROADS)('%s', async (n, road) => world(async wb => {
    /* Friday and Thursday each saved; REVIEW dragged off the place it came to */
    await base(); await fileAt(['pike'], 'Lunch', '09:30', FRI - 1); press({ nadd: String(FRI - 1) }); await type(`dn:${FRI - 1}.0`, 'THU'); await file(['pike']); await drag('REVIEW', 'BRIEF')
    const thursday = stored(wb, FRI - 1); expect(thursday).toBeTruthy(); expect(rows()).toBe('STORES BRIEF REVIEW')
    await road(); const list = rows()
    /* off and on again: at its time (the template holds a typed line of the meeting's, low as it was dragged; the meeting, at 09:00, is fitted in over BRIEF: D5001); by every other road where it was dragged */
    expect(list).toBe(/^(Rejected|to Thursday)/.test(n) ? 'STORES REVIEW BRIEF' : n === 'a template' ? 'STORES REVIEW BRIEF REVIEW' : n === 'a member files' ? 'STORES BRIEF REVIEW YARN' : 'STORES BRIEF REVIEW')
    if (!/person|Thursday/.test(n)) expect(stored(wb, FRI - 1), 'Thursday is not written').toBe(thursday)
    /* saved again by a plain edit, opened from storage: the very list, and nothing moves again */
    await remark('BRIEF', 'LAST'); expect(rows()).toBe(list); expect(names(wb)).toEqual(friday().ground.map((g: any) => g.prog))
    await reopen(wb); expect(rows(), 'from storage').toBe(list)
    for (const x of ['14:00', '07:00']) { await retime(x); expect(rows(), x).toBe(list); await reopen(wb); expect(rows(), `${x}, from storage`).toBe(list) }
    /* rejected and accepted: at 07:00 now, over every other line */
    const top = `REVIEW ${list.replace(/ ?REVIEW/, '')}`; await accept('x'); await accept('g'); expect(rows(), 'rejected and accepted').toBe(top); await reopen(wb); expect(rows()).toBe(top)
  }), 30_000)
})

describe('2. a day that is only read, or another day edited, is not written', () => {
  it('after a load from storage, an edit of Monday writes Monday alone, and one step is one Undo', async () => world(async wb => {
    await base(); await file(['pike']); await remark('BRIEF', 'A'); await thu(); await remark('BRIEF', 'B'); await fri(); await remark('BRIEF', 'C'); await reopen(wb)
    const all = () => [1, 2, 3, 4, 5, 6].map(d => stored(wb, d)), was = all(), n = _timelineEntries().length
    await type('ff:0.0.0.br', '08:35'); expect(all()).toEqual(was); expect(_timelineEntries().length).toBe(n + 1); await undo(); expect(all()).toEqual(was); await redo(); expect(all()).toEqual(was)
    await type('ff:0.0.0.br', '08:45'); expect(all()).toEqual(was)
  }), 30_000)
})

/* "Discard N edits": the count works the week out again on plain copies of the screen */
describe('3. the count on loading a version', () => {
  const asked = () => dayDiscardCount(FRI, version())
  it('an input filed since, on a day whose first placement is long taken up: loading discards nothing', async () => {
    await base(); await publish(); await withdraw(); await file(['pike']); await remark('BRIEF', 'A'); await publish(); await fileAt(['badger'], 'Lunch', '09:30'); expect(asked()).toBe(0)
  })
  /* what the first press of "Load onto working copy" on the version in force does: 'loaded or already there', or the red question */
  const pressLoad = async () => { const v = version(); route({ restore: String(FRI), rver: v }); const q = restArmed(FRI, v); setDayPreview(FRI, null); await settle(); return q ? 'asks to discard' : 'nothing to discard' }
  it.each([['the list sorted since', true, '11:00', '08:00'], ['nothing sorted', false, '08:00', '11:00']] as [string, boolean, string, string][])('the same, where another input went to Thursday before the day was ever saved, %s', async (_n, sorted, t1, t2) => {
    firstTime(); as('saber', 9); board(); await settle(); await fileAt(['badger'], 'Zulu', '10:00'); await thu('Zulu')
    await line('STORES', t1); await line('BRIEF', t2); if (sorted) await sort(); await publish(); const zero = [asked(), await pressLoad()]; await fileAt([PID.ranger], 'Lunch', '09:30')
    const was = [rows(), count()], says = [asked(), await pressLoad()]; await load(version()); expect([rows(), count()], 'the load itself changed nothing').toEqual(was)
    expect([zero, says]).toEqual([[0, 'nothing to discard'], [0, 'nothing to discard']])
  })
})

describe('4. the older step list', () => {
  const steps = () => HIST.stack.length
  it('no real edit is swallowed, however small, on a day with a meeting no saved day holds', async () => {
    firstTime(); as('saber', 9); board(); await settle(); await base(); await file(['pike']); histInit()
    const acts: [string, () => Promise<unknown>][] = [['a remark', () => remark('BRIEF', 'A')], ['a time', () => own('14:00')], ['a drag', () => drag('REVIEW', 'STORES')], ['a sort', () => sort()], ['a note', async () => { press({ nadd: String(FRI) }) }],
      ['a file', () => fileAt(['badger'], 'Lunch', '09:30')], ['reject', () => accept('x')], ['accept', () => accept('g')], ['a plan', () => copyPlan()], ['Monday', () => type('ff:0.0.0.br', '08:35')]]
    for (const [n, f] of acts) { const a = steps(), t = _timelineEntries().length; await f(); expect(steps(), n).toBeGreaterThan(a); expect(_timelineEntries().length, n).toBeGreaterThan(t); expect(HIST.ix).toBe(steps() - 1); }
  })
  it('after an older Undo a completed entry leaves Redo as it was', async () => {
    firstTime(); as('saber', 9); board(); await settle(); await base(); await file(['pike']); histInit(); await remark('BRIEF', 'A'); await remark('BRIEF', 'B')
    const w = () => friday().ground[at('BRIEF')].rmks; histUndo(); board(); await settle(); expect(w()).toBe('A'); histPush(); histRedo(); board(); await settle(); expect(w()).toBe('B')
  })
  it('a person\'s Undo and Redo over the first saves: each press one step, the words of the arrow right', async () => {
    firstTime(); as('saber', 9); board(); await settle(); const n = _timelineEntries().length; await type('ff:0.0.0.br', '08:35'); await type('ff:1.0.0.br', '08:40'); expect(_timelineEntries().length).toBe(n + 2)
    const v = () => [DAYS[0].waves[0].formations[0].br, DAYS[1].waves[0].formations[0].br], s0 = JSON.stringify(undoState())
    expect(v()).toEqual(['08:35', '08:40']); await undo(); expect(v()[1]).not.toBe('08:40'); expect(v()[0]).toBe('08:35'); await undo(); expect(v()[0]).not.toBe('08:35'); await redo(); await redo(); expect(v()).toEqual(['08:35', '08:40']); expect(JSON.stringify(undoState())).toBe(s0)
  })
})

/* A PRESS THAT WAITS ON ITS OIL QUESTION is tried and put back whole. The same day with and without such a press in between: what is saved, how many
   steps, the order of the lines, the marks, after everything a person can do next */
describe('6. after a press that waited on an OIL question, or was put back', () => {
  const SAT = 5, list = (di = SAT) => drawnGround(DAYS[di]).map(x => x.row.prog).join(' '), ix = (p: string) => DAYS[SAT].ground.findIndex((g: any) => g.prog === p)
  const waits = async () => { rowPut(`g:${SAT}.${ix('REVIEW')}.+`, 'badger'); await settle(); expect(OILWAIT, 'the question waits').toBeTruthy(); setOilWait(null); await settle() }
  const refused = async () => { try { schedWriteValue(SCHED_TYPES.mutate, () => { DAYS[SAT].ground[0].prog = 'X'; throw new Error('no') }) } catch { /* put back */ } await settle() }
  const none = async () => {}
  const typed = async (p: string, t: string) => { press({ gradd: String(SAT) }); await settle(); const n = DAYS[SAT].ground.length - 1; await type(`gr:${SAT}.${n}.prog`, p); await type(`gr:${SAT}.${n}.str`, t); await type(`gr:${SAT}.${n}.end`, "16:00") }
  const NEXT: [string, () => Promise<unknown>][] = [
    ['Monday edited', () => type('ff:0.0.0.br', '08:35')], ['a note on the day', async () => { press({ nadd: String(SAT) }); await settle() }], ['a remark, Undone, Redone', async () => { await type(`gr:${SAT}.0.rmks`, 'Z'); await undo(); await redo() }],
    ['the list sorted', async () => { press({ sortsec: `g.${SAT}` }); await settle() }], ['new times', async () => { await retime('14:00'); await retime('07:00') }], ['away and back', async () => { await moveTo(FRI); await type(`gr:${SAT}.0.rmks`, 'Y'); await moveTo(SAT) }],
    ['the week left and back', () => again()], ['published', async () => { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(SAT, r, PID.saber); await settle(); expect((commitSetDayApproved(SAT, true) as { ok?: boolean }).ok).toBe(true); await settle() }],
  ]
  const FIRST: [string, () => Promise<unknown>][] = [['never saved', none], ['saved', async () => { await typed('STORES', '08:00'); await typed('BRIEF', '10:00') }]]
  const run = async (first: () => Promise<unknown>, between: () => Promise<unknown>, next: () => Promise<unknown>) => {
    let out: any
    await world(async wb => {
      board(); await fileAt(['pike'], 'Review', '09:00', SAT); await first(); const n = _timelineEntries().length
      await between(); const seen = [list()], step = () => seen.push(list(), String(_timelineEntries().length - n), [0, 1, 2, 3, 4, 5, 6].filter(d => stored(wb, d)).join(), String(SCHED.pending && Object.keys(SCHED.pending).length))
      step(); await next(); board(); await settle(); step(); const sat = stored(wb, SAT); await type('ff:0.0.0.br', '08:50'); step(); expect(stored(wb, SAT), 'Monday\'s edit writes no Saturday').toBe(sat)
      await retime('15:00'); step(); await reopen(wb); step(); await retime('06:00'); step(); out = seen
    })
    return out
  }
  const plain: Record<string, any> = {}
  for (const [f, first] of FIRST) for (const [n, next] of NEXT) for (const [b, between] of [['nothing', none], ['a question left', waits], ['a write put back', refused]] as [string, () => Promise<unknown>][]) it(`${f}; ${b}; then ${n}`, async () => {
    const seen = await run(first, between, next), k = f + n; if (b === 'nothing') { plain[k] = seen; expect(seen.length).toBe(25) } else expect(seen).toEqual(plain[k])
  }, 30_000)
})

/* how long the older list's compare takes. HISTTIME=<file> writes it there; it is no test of speed by itself */
describe.runIf(!!process.env.HISTTIME)('5. the time of one step', () => {
  it.each([['ordinary', 0, 0], ['large', 1000, 4000]] as [string, number, number][])('%s', async (n, inputs, notices) => {
    firstTime(); as('saber', 9); await settle()
    const one = JSON.stringify(INPUTS[0]); for (let i = 0; i < inputs; i++) (INPUTS as any[]).push({ ...JSON.parse(one), iid: `big${i}`, title: `Big ${i}`, date: 'Mar 3', yr: 2027 })
    for (let i = 0; i < notices; i++) (NOTICES as any[]).push({ id: `n${i}`, to: 'pike', at: 1784000000000 + i, words: 'Saber moved your meeting on Fri 17 Jul from 09:00 to 14:00', src: 'big1', kind: 'edit' })
    histInit()
    const run = (f: () => void) => { const t: number[] = []; for (let i = 0; i < 30; i++) { DAYS[0].waves[0].formations[0].rmks = `x${i}`; const a = performance.now(); f(); t.push(performance.now() - a) } t.sort((a, b) => a - b); return `${t[15]!.toFixed(2)} ms (longest ${t[29]!.toFixed(2)})` }
    for (let i = 0; i < 40; i++) { DAYS[0].waves[0].formations[0].rmks = `w${i}`; histPush() }
    const snap = run(() => { histSnap() }), whole = run(() => histPush())
    writeFileSync(process.env.HISTTIME!, `${n}: inputs ${INPUTS.length}, notices ${NOTICES.length}, snapshot ${(histSnap().length / 1024).toFixed(0)} KB; the snapshot alone ${snap}, the whole push ${whole}\n`, { flag: 'a' })
  }, 60_000)
})
