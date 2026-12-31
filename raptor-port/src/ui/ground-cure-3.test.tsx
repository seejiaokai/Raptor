// @vitest-environment jsdom
/* HOW A CURE OF "WHERE AN INPUT'S ROW STANDS" COULD FAIL (D4882, D4785, D4781, D98; the check of a redesign under D4870). Step three: written after
   the design was read, for what the first forty do not press. By the app's own controls. */
import { beforeEach, describe, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, clearWeek, copyPlan, file, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, remove, said, save, settle, two, type, useFriday, version, withdraw } from '../test-support/waiting-doors'
import { arrow, press, route } from '../test-support/waiting-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan, draftDelete } from '../engine/drafts'
import { DAYS } from '../engine/data'
import { ELOG, weekDates } from '../engine/editlog'
import { idsOf, inputAtIso, INPUTS, isPlaceholderInput, placeOf } from '../engine/inputs'
import { drawnGround } from '../engine/order'
import { whoId } from '../engine/people'
import { dayApproved, dayShownPendCount, signShown } from '../engine/publish'
import { CURWEEK } from '../engine/waves'
import { deletePerson } from '../state/person-delete'
import { initStore, loadWeek, notify, writeSlot } from '../state/store'
import { Whiteboard } from '../storage/whiteboard'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { setStoredRowProbe } from '../state/perms'
import { commitSetDayApproved } from '../state/store'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { globalUndoEngine } from './topstate'
import { setBoardDay, setPage } from '../state/view'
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
const look = (id: string) => rows(dayFromPlan(FRI, dayDrafts(FRI).find((x: any) => String(x.id) === id)!.d).day)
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

describe('T. the day saved for another reason, in between', () => {
  /* every way a day is saved while Review has just come, or is away, and Lunch has not been taken up; then new times move neither */
  const SAVES: [string, () => Promise<unknown>][] = [
    ['a remark typed', () => remark('BRIEF', 'ROOM 2')], ['a day note', async () => { press({ nadd: String(FRI) }); await type(`dn:${FRI}.0`, 'FLAG') }],
    ['the day published', () => publish()], ['published, an amendment, Unpublish', async () => { await publish(); await remark('BRIEF', 'ROOM 3'); expect(await amend()).toBe(true); await withdraw() }],
    ['a plan copied', () => copyPlan()], ['a plan copied and the first picked', async () => { const b = await copyPlan(); await plan(plans().find(p => p !== b)!) }],
    ['a remark typed and Undone', async () => { await remark('BRIEF', 'ROOM 2'); await undo() }], ['a remark, Undone, Redone', async () => { await remark('BRIEF', 'ROOM 2'); await undo(); await redo() }],
    ['left for another week and back', () => again()],
  ]
  it.each(SAVES)('T1 just come, %s, Lunch filed, new times for both', async (_n, saved) => {
    await base(); await file(['pike']); await saved(); await retime('14:00'); await fileAt(['badger'], 'Lunch', '09:30'); const was = rows(); expect(was).toBe('STORES LUNCH REVIEW BRIEF'); await stays(was, 'Review'); await stays(was, 'Lunch'); await saved(); await stays(was, 'Review')
  })
  it.each(SAVES)('T2 away, %s, Lunch filed, back, new times for both', async (_n, saved) => {
    await base(); await file(['pike']); await thu(); await saved(); await fileAt(['badger'], 'Lunch', '09:30'); await saved(); await fri(); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF'); await stays('STORES REVIEW LUNCH BRIEF', 'Review'); await stays('STORES REVIEW LUNCH BRIEF', 'Lunch')
  })
  it('T3 Lunch taken up by a save, Review not; Review away, a save, Lunch away, both given new times and back the other way round: each at its time', async () => {
    await base(); await fileAt(['badger'], 'Lunch', '09:30'); await remark('BRIEF', 'A'); await file(['pike']); await retime('14:00'); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF'); await thu(); await remark('BRIEF', 'B'); await thu('Lunch'); await retime('07:00', 'Lunch'); await fri('Lunch'); await fri(); expect(rows()).toBe('LUNCH STORES BRIEF REVIEW'); await stays('LUNCH STORES BRIEF REVIEW', 'Lunch')
  })
  it('T4 a member files, gives a new time and moves away and back between two saves of the scheduler\'s: at the time it came back with', async () => {
    await base(); await publish(); signInAs('ranger'); await fileAt([PID.ranger], 'Review', '09:00'); await retime('14:00'); as('saber', 9); await remark('BRIEF', 'A'); signInAs('ranger'); await thu(); as('saber', 10); await remark('BRIEF', 'B'); signInAs('ranger'); await fri(); await retime('07:00'); as('saber', 11); expect(rows()).toBe('STORES BRIEF REVIEW'); await stays('STORES BRIEF REVIEW', 'Review')
  })
  it('T5 two weeks: from Friday to the next week\'s Friday, that week opened, saved and left, back; there again: each time at its time, new times move it on neither', async () => {
    const here = String(CURWEEK), go = async (w: string) => { loadWeek(w); board(); await settle() }, NEXT = '20/07/2026', day = '2026-07-24', to = (d: string) => save({ start: d, end: d })
    await base(); await file(['pike']); await drag('REVIEW', 'BRIEF'); await to(day); await go(NEXT); const there = rows(); expect(there).toBe('GROUND SCHOOL - EW REVIEW AIRCREW ADMIN'); await retime('14:00'); expect(rows()).toBe(there); press({ nadd: String(FRI) }); await type(`dn:${FRI}.0`, 'X'); await go(here); expect(rows()).toBe('STORES BRIEF')
    await to(iso(FRI)); expect(rows()).toBe('STORES BRIEF REVIEW'); await stays('STORES BRIEF REVIEW', 'Review'); await to(day); await retime('07:00'); await go(NEXT); try { expect(rows()).toBe('GROUND SCHOOL - EW AIRCREW ADMIN REVIEW') } finally { await go(here); await remove() }
  })
  it('T6 Undone and Redone across the save between: file, save, away, save, back, new time', async () => {
    await base(); const seen = [rows()]; for (const f of [() => file(['pike']), () => remark('BRIEF', 'A'), () => retime('14:00'), () => thu(), () => remark('BRIEF', 'B'), () => fileAt(['badger'], 'Lunch', '09:30'), () => fri(), () => retime('07:00'), () => remark('STORES', 'C'), () => thu('Lunch'), () => fri('Lunch')]) { await f(); seen.push(rows()) }
    expect(seen.at(-1)).toBe('STORES BRIEF REVIEW LUNCH'); for (let i = seen.length - 2; i >= 0; i--) { await undo(); expect(rows(), `undo to ${i}`).toBe(seen[i]) } for (let i = 1; i < seen.length; i++) { await redo(); expect(rows(), `redo to ${i}`).toBe(seen[i]) }
    for (let k = 0; k < 6; k++) await undo(); await retime('14:00'); const was = rows(); await stays(was, 'Review')
  })
  it('T7 a template on one of three plans while it has just come; the others picked; new times move it on none', async () => {
    await base(); const t = addDayTpl(FRI, 'Usual')!.id, { a, b } = await two(); await file(['pike']); const c = await copyPlan(); await drag('REVIEW', 'STORES'); await retime('14:00'); expect(pickDayTpl(FRI, t)).toBe('applied'); await settle(); expect(rows()).toBe('STORES BRIEF REVIEW'); await stays('STORES BRIEF REVIEW', 'Review')
    await plan(b); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review'); await retime('14:00'); /* (A was brought level as the copy was made, at 09:00) */ await plan(a); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review'); await plan(c); expect(rows()).toBe('STORES BRIEF REVIEW')
  })
  it('T8 ORIG loaded while one has just come and one is away; both, then new times', async () => {
    await base(); await publish(); const v = version(); await file(['pike']); await fileAt(['badger'], 'Lunch', '09:30'); await thu('Lunch'); await retime('14:00'); await load(v); expect(rows()).toBe('STORES BRIEF REVIEW'); await fri('Lunch'); expect(rows()).toBe('STORES LUNCH BRIEF REVIEW'); await stays('STORES LUNCH BRIEF REVIEW', 'Lunch'); await stays('STORES LUNCH BRIEF REVIEW', 'Review')
  })
  it('T9 ALL AVAIL dragged off its row on to a typed line: the meeting comes and the day is saved in one press; then new times', async () => {
    await base(); await file(['pike', 'allavail']); expect(rows()).toBe('STORES BRIEF'); const from = place('REVIEW', 'allavail'), to = `g:${FRI}.${at('STORES')}.+`
    expect(rowLeaveTo(from, to, () => { writeSlot(to, 'allavail') })).not.toBe('refused'); await settle(); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
})

describe('U. what is kept of an arrival shows nowhere', () => {
  it('U1 a published, re-signed day: away, a remark typed and typed back, back: 0 waiting, no line, the four names stand', async () => {
    await base(); await file(['pike']); await remark('BRIEF', 'A'); await publish(); await sign(); const signed = JSON.stringify(signShown(FRI)); by('hunter'); await thu(); await remark('BRIEF', 'B'); await remark('BRIEF', 'A'); await fri(); await remark('BRIEF', 'B'); await remark('BRIEF', 'A')
    expect([rows(), count(), said().length, JSON.stringify(signShown(FRI))]).toEqual(['STORES REVIEW BRIEF', 0, 0, signed]); await again(); expect([count(), JSON.stringify(signShown(FRI))]).toEqual([0, signed])
  })
  it('U2 it does not go into a day template; a version loaded: its lines, and one filed since at its time', async () => {
    await base(); await publish(); const v = version(); await file(['pike']); await remark('BRIEF', 'A'); const t = addDayTpl(FRI, 'T')!; expect(JSON.stringify(t)).not.toMatch(/"came"|"arr"/); await load(v); expect(rows()).toBe('STORES REVIEW BRIEF')
  })
  it('U3 each press keeps its maker: Hunter types a time, files, moves away and back; Saber re-times: "To go out" names each', async () => {
    await base(); await publish(); by('hunter'); await type(`gr:${FRI}.${at('BRIEF')}.str`, '10:30'); await file(['pike']); await thu(); await fri(); by('saber'); await type(`gr:${FRI}.${at('STORES')}.str`, '08:30'); await retime('14:00'); by('hunter'); await remark('BRIEF', 'X')
    const who = (w: RegExp) => said().filter(l => w.test(`${l.where} ${l.what}`)).map(l => l.who).join(); expect([who(/STORES/), who(/10:30/), count()]).toEqual(['Saber', 'Hunter', 4])
  })
})

describe('V. two away together, the line over them deleted, two typed', () => {
  it('V1 both come back at their times, between the lines typed since, and stay', async () => {
    await line('STORES', '08:00'); await file(['pike']); await fileAt(['badger'], 'Lunch', '09:30'); await publish(); await thu(); await thu('Lunch'); await del('STORES'); await line('FOD', '08:00'); await line('KIT', '10:00'); await fri(); await fri('Lunch'); expect(rows()).toBe('FOD REVIEW LUNCH KIT'); await stays('FOD REVIEW LUNCH KIT', 'Lunch')
  })
  it('V2 never away: they stand where they are, a line typed goes to the foot', async () => {
    await line('STORES', '08:00'); await file(['pike']); await fileAt(['badger'], 'Lunch', '09:30'); await publish(); await del('STORES'); await line('FOD', '08:00'); await line('KIT', '10:00'); expect(rows()).toBe('REVIEW LUNCH FOD KIT')
  })
})

/* the app opened for the very first time: no input and no row has a number, till the opening gives them */
const firstTime = () => { for (const r of INPUTS as any[]) delete r.came; for (const d of DAYS as any[]) for (const g of d.ground || []) delete g.arr; initStore() }
/* a day as it is shown: an input's row without the number of its arrival, which nobody sees */
const plainDayOf = (d: any) => { const x = JSON.parse(JSON.stringify(d)); for (const g of x.ground || []) delete g.arr; return x }
/* THE FIRST PLAIN EDIT OF A DAY that holds inputs no saved day has yet, on the demo as it opens for the first time (no day saved yet), and on a published day with one filed since: one press of a person's Undo takes it back whole, one Redo brings it back. */
describe('W. the first plain edit, one Undo, one Redo', () => {
  const br = (di: number) => `ff:${di}.0.0.br`
  /* the day a person sees, less the number an input's row wears */
  const day = (di: number) => plainDayOf(DAYS[di])
  const all = () => JSON.stringify([DAYS.map((_, i) => day(i)), DAYS.map((_, i) => (dayApproved(i) ? dayShownPendCount(i) : 0)), DAYS.map((_, i) => signShown(i)), (INPUTS as any[]).map(r => [r.iid, r.acc, r.date, r.s])])
  /* (the demo's own seven days: a Friday put in memory and saved by nobody is not one a week left and opened again can find) */
  const fresh = async () => { clearWeek(); firstTime(); as('saber', 9); await settle() }
  const holds = (di: number) => drawnGround(DAYS[di]).filter(x => x.row.src).length
  const EDITS: [string, (di: number) => Promise<unknown>][] = [
    ['a brief time', di => type(br(di), '08:35')], ['a brief time cleared then typed', async di => { await type(br(di), '08:40') }],
    ['a remark on a line', di => type(`gr:${di}.0.rmks`, 'ROOM 9')], ['a new typed line', async di => { setBoardDay(di); press({ gradd: String(di) }); await settle() }],
    ['a sort of the Common Programme', async di => { setBoardDay(di); press({ sortsec: `p.${di}` }); await settle() }], ['a day note', async di => { setBoardDay(di); press({ nadd: String(di) }); await settle() }],
  ]
  const once = async (di: number, edit: (di: number) => Promise<unknown>) => {
    const others = () => JSON.stringify(DAYS.map((_, i) => (i === di ? 0 : day(i)))), S0 = all(), O0 = others(), n = _timelineEntries().length, label0 = undoState().undoLabel, e = ELOG.rows.length
    await edit(di); const S1 = all(); expect(S1).not.toBe(S0); expect(others()).toBe(O0)
    expect(_timelineEntries().length).toBe(n + 1); const step = _timelineEntries().at(-1)!
    expect([...new Set(step.forward.filter((c: any) => ['days', 'sched.book', 'inputs'].includes(c.collection)).map((c: any) => `${c.collection} ${String(c.id).slice(String(c.id).lastIndexOf('#'))}`))]).toEqual(expect.arrayContaining([`days #${di}`])); expect(step.forward.filter((c: any) => (c.collection === 'days' || c.collection === 'sched.book') && !String(c.id).endsWith(`#${di}`)).concat(step.forward.filter((c: any) => c.collection === 'inputs'))).toEqual([])
    expect(ELOG.rows.length - e).toBeLessThanOrEqual(1); expect(ELOG.rows.slice(e).filter((r: any) => r.di !== di)).toEqual([]); const label1 = undoState().undoLabel; expect(label1).toBeTruthy()
    globalUndo(); await settle(); expect(all(), 'one Undo').toBe(S0); expect([_timelineEntries().length >= n, undoState().undoLabel, undoState().redoLabel]).toEqual([true, label0, label1])
    globalRedo(); await settle(); expect(all(), 'one Redo').toBe(S1); expect(undoState().undoLabel).toBe(label1); globalUndo(); await settle(); expect(all(), 'Undone again').toBe(S0)
    await again(); expect(all().length).toBe(S0.length); expect(all(), 'the week left and opened again').toBe(S0)
  }
  it.each(EDITS)('W1 a draft day of the demo, never saved: %s', async (_n, edit) => {
    await fresh(); const di = [0, 1, 2, 3, 4, 5, 6].find(i => holds(i) && !dayApproved(i) && DAYS[i].waves?.[0]?.formations?.[0] && DAYS[i].allhands?.length > 1)!; expect(di).toBeDefined()
    if (_n.includes('sort')) { const p = DAYS[di].allhands.length - 1; await type(`ap:${di}.${p}.str`, '05:00') }   // (its one line out of order typed so, which saves the day: a list turned in memory alone is not one a week left and opened again can find)
    await once(di, edit)
  })
  it.each(EDITS.filter(([n]) => !n.includes('sort')))('W2 a published Friday with two filed since: %s', async (_n, edit) => {
    await base(); await publish(); await sign(); await file(['pike']); await fileAt(['badger'], 'Lunch', '09:30'); await thu('Lunch'); await retime('14:00'); by('hunter'); await once(FRI, edit)
  })
  it('W3 no edit of one day touches another day\'s names: two days edited one after the other, Undone in turn', async () => {
    await fresh(); const [x, y] = [0, 1, 2, 3, 4, 5, 6].filter(i => holds(i) && !dayApproved(i) && DAYS[i].waves?.[0]?.formations?.[0]); expect(y).toBeDefined(); for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(y!, r, PID.saber); await settle(); const signed = JSON.stringify(signShown(y!)); expect(Object.values(signShown(y!)).filter(Boolean)).toHaveLength(4)
    const n = _timelineEntries().length, S0 = all(); await type(br(x!), '08:35'); expect(JSON.stringify(signShown(y!))).toBe(signed); await type(`gr:${x}.0.rmks`, 'R'); expect(_timelineEntries().length).toBe(n + 2); await undo(); await undo(); expect(all()).toBe(S0); expect(JSON.stringify(signShown(y!))).toBe(signed)
  })
})

/* the same on the real Board, drawn: the time typed in its box, the caret moved on, the grey arrow's own press and words */
describe('X. the Board on screen', () => {
  it.each([false, true])('X1 a brief time typed in its box on the demo\'s first day, the arrow pressed once, then Redo (a second box passed through first: %s)', async pass => {
    ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
    firstTime(); as('saber', 9); await settle(); const di = 0, wait = () => act(async () => { await new Promise(r => setTimeout(r, 25)) })
    expect(drawnGround(DAYS[di]).some(x => x.row.src), 'the premise: an input stands on a day nobody saved').toBe(true)
    const host = document.createElement('div'); document.body.append(host); const root = createRoot(host), box = (k: string) => host.querySelector(`#sbBoard [data-bfld="ff:${di}.0.0.${k}"]`) as HTMLInputElement
    try {
      await act(async () => { root.render(createElement(App)) }); await act(async () => { setPage('editsched'); openScheduler(di); notify() }); await wait()
      const shown = () => JSON.stringify([DAYS.map(plainDayOf), DAYS.map((_, i) => signShown(i)), box('br').value]), S0 = shown(), n = _timelineEntries().length, label0 = undoState().undoLabel, e = ELOG.rows.length
      await act(async () => { box('br').focus(); box('br').value = '08:35'; box('br').dispatchEvent(new Event('input', { bubbles: true })); const old = box('br'); box('to').focus(); old.dispatchEvent(new Event('change', { bubbles: true })) }); await wait()
      if (pass) { await act(async () => { box('ld').focus() }); await wait(); await act(async () => { box('to').focus() }); await wait() }
      const S1 = shown(); expect(DAYS[di].waves[0].formations[0].br).toBe('08:35'); expect([_timelineEntries().length - n, ELOG.rows.length - e]).toEqual([1, 1])
      const eng = globalUndoEngine(); expect(eng.canUndo).toBe(true); expect(eng.undoTitle).toBe(`Undo — ${undoState().undoLabel}`)
      await act(async () => { eng.undo() }); await wait(); expect(shown()).toBe(S0); expect(undoState().undoLabel).toBe(label0)
      await act(async () => { globalUndoEngine().redo() }); await wait(); expect(shown()).toBe(S1)
      await act(async () => { globalUndoEngine().undo() }); await wait(); expect(shown()).toBe(S0)
    } finally { await act(async () => { (document.activeElement as HTMLElement)?.blur(); await new Promise(r => setTimeout(r, 20)); root.unmount() }); host.remove() }
  }, 30_000)
})

/* a day only read is never saved by that, never counted, and none of its lines moves */
describe('Y. a day nobody saved', () => {
  const list = (di: number) => drawnGround(DAYS[di]).map(x => String(x.row.src || x.row.rid)).join()
  it('Y1 one day saved, the week opened again; an input of another day given new times, a member\'s filing there, an edit of the first day: that other day is not saved, and none of its lines moves; then it is edited itself', async () => {
    const wb = new Whiteboard(), wk = String(CURWEEK)
    firstTime(); wireRows(wb); writeSeedRows(wb); as('saber', 9); await settle()
    const own = (di: number) => (INPUTS as any[]).find(r => !r.allday && DAYS[di].ground.some((g: any) => g.src === r.iid) && drawnGround(DAYS[di]).length > 2)
    const y = [1, 2, 3, 4, 5, 6].find(own)!, r = own(y); expect(r).toBeTruthy(); const id = String(r.iid), row = () => (INPUTS as any[]).find(x => String(x.iid) === id)
    const saved = () => wb.keys('weeks').filter(k => k.includes(wk.split('/').join('-')) && !k.includes(':') && k.includes('#')).map(k => +k.slice(k.lastIndexOf('#') + 1)).sort(), time = async (t: string) => { const x = row(); expect(commitInput(x, { ...draftOf(x), sTime: t, eTime: `${String(+t.slice(0, 2) + 1).padStart(2, '0')}:00` } as any, idsOf(x).map(String))).toBe(true); await settle() }
    const reopen = async () => { loadWeek('20/07/2026'); await settle(); hydrate(wb); loadWeek(wk); board(); await settle() }
    try {
      const was = list(y), names = JSON.stringify(signShown(y)); await type('ff:0.0.0.br', '08:35'); expect(saved()).toEqual([0]); await reopen()
      expect(list(y)).toBe(was); expect(saved()).toEqual([0]); const n = _timelineEntries().length
      for (const t of ['17:00', '06:00']) { await time(t); expect(list(y), t).toBe(was); await reopen(); expect(list(y), t + ', opened again').toBe(was) } expect(saved()).toEqual([0])
      await type('ff:0.0.0.br', '08:40'); expect(list(y)).toBe(was); signInAs('ranger'); await fileAt([PID.ranger], 'Yarn', '05:30', y); expect(saved()).toEqual([0]); as('saber', 10); await settle()
      const two = list(y); expect(two.split(',').filter(x => was.split(',').includes(x)).join()).toBe(was); await time('13:00'); expect(list(y)).toBe(two); await reopen(); expect(list(y)).toBe(two); expect([saved(), JSON.stringify(signShown(y)), _timelineEntries().length >= n]).toEqual([[0], names, true])
      await type(`gr:${y}.0.rmks`, 'ROOM 1'); expect(saved()).toEqual([0, y]); await reopen(); expect(list(y)).toBe(two); await time('07:00'); expect(list(y)).toBe(two); await reopen(); expect(list(y)).toBe(two); expect(saved()).toEqual([0, y])
    } finally { setStoredRowProbe(null) }
  }, 30_000)
  it('Y2 a published day out before, only read since: 0 waiting, its names standing, through an edit of another day', async () => {
    firstTime(); as('saber', 9); await settle(); const y = 2; for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(y, r, PID.saber); await settle(); expect((commitSetDayApproved(y, true) as { ok?: boolean }).ok).toBe(true); await settle(); for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(y, r, PID.saber); await settle()
    const see2 = () => [dayShownPendCount(y), JSON.stringify(signShown(y)), list(y)], was = see2(); expect(was[0]).toBe(0); await again(); expect(see2()).toEqual(was); await type('ff:0.0.0.br', '08:35'); expect(see2()).toEqual(was); await undo(); await again(); expect(see2()).toEqual(was)
  })
})

/* ANY ROAD, AGAINST A MODEL. The model is the ruling written out (D4882, D4785): each plan is a list of the lines that show and nothing else; a drag moves one line of it;
   an Auto sort puts it in order; one that comes, for the first time or again, goes to its time: the gap where the fewest of the lines that show are against it, of equal
   gaps the lowest; a new time moves none; a plan that is not in use is brought level as the plan in use is left: an input that came since goes to its time there too, each
   after the ones that came before it. After every act the app shows the
   model's list. Weeks closed and opened, saves for other reasons, publishing, Undo with and without Redo among the acts. */
describe('R. any road, against the ruling written out', () => {
  const [from, to] = (process.env.ORDER_SEEDS || '1-6').split('-').map(Number) as [number, number]
  const rand = (seed: number) => { let s = seed * 2654435761 % 4294967296; return (n: number) => { s = (s * 1664525 + 1013904223) % 4294967296; return Math.floor(s / 4294967296 * n) } }
  type L = { n: string; t: string; input: boolean; k: number; came?: number }
  const mins = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3)
  const cmp = (a: L, b: L) => mins(a.t) - mins(b.t) || Number(a.input) - Number(b.input) || a.k - b.k
  const land = (f: L[], x: L) => { let best = f.length, least = Infinity; for (let n = 0; n <= f.length; n++) { const bad = f.filter((y, j) => (j < n ? cmp(x, y) < 0 : cmp(y, x) < 0)).length; if (bad <= least) { least = bad; best = n } } f.splice(best, 0, x) }
  it.each(Array.from({ length: to - from + 1 }, (_, i) => from + i))('seed %i', async seed => {
    const r = rand(seed), pick = <T,>(l: T[]): T => l[r(l.length)]!, T = ['Review', 'Lunch', 'Safety'], TIMES = ['07:00', '08:30', '09:00', '09:30', '11:00', '14:00'], log: string[] = [], here = String(CURWEEK)
    await base(); let k = 10, comings = 0; const M = { sheets: new Map<string, L[]>(), live: '' }
    M.sheets.set('', [{ n: 'STORES', t: '08:00', input: false, k: 1 }, { n: 'BRIEF', t: '10:00', input: false, k: 2 }])
    let out = false; if (r(3) === 0) { await publish(); out = true }
    if (!out && r(2)) { const { b } = await two(), l = M.sheets.get('')!; M.sheets.clear(); for (const p of plans()) M.sheets.set(p, l.map(x => ({ ...x }))); M.live = b; if (r(2)) { const c = await copyPlan(); M.sheets.set(c, l.map(x => ({ ...x }))); M.live = c } }
    const F = () => M.sheets.get(M.live)!, shown = (f: L[]) => f.map(x => x.n).join(' ')
    /* what the input is now: its start, and whether it stands on Friday's Ground Programme */
    const inp = new Map<string, { t: string; k: number; day: string; all: boolean; rej: boolean }>()
    const stands = (t: string) => { const i = inp.get(t); return !!i && i.day === 'fri' && !i.all && !i.rej }
    const come = (f: L[], t: string) => { const i = inp.get(t)!; land(f, { n: t.toUpperCase(), t: i.t, input: true, k: i.k, came: ++comings }) }
    const go = (f: L[], t: string) => { f.splice(f.findIndex(y => y.n === t.toUpperCase()), 1) }
    /* the live sheet follows each act at once */
    const settleM = (t: string, was: boolean) => { const now = stands(t); if (now && !was) come(F(), t); else if (!now && was) go(F(), t); else if (now) F().find(y => y.n === t.toUpperCase())!.t = inp.get(t)!.t }
    const level = () => { for (const [p, f] of M.sheets) { if (p === M.live) continue
      for (const x of [...f]) if (x.input) { const l = F().find(y => y.n === x.n && y.came === x.came); if (l) x.t = l.t; else f.splice(f.indexOf(x), 1) }
      for (const y of F().filter(y => y.input && !f.some(x => x.n === y.n)).sort((a, b) => a.came! - b.came!)) land(f, { ...y }) } }
    const copy = () => ({ s: new Map([...M.sheets].map(([p, f]) => [p, f.map(x => ({ ...x }))])), l: M.live, i: new Map([...inp].map(([a, b]) => [a, { ...b }])) })
    let closed = false
    /* half of the days with plans begin with the presses that a leftover visit came back through (the first go of this design): filed, away, back on another plan, this one picked */
    const back = M.live, other = [...M.sheets.keys()].find(p => p !== back), guide: [number, string?][] = other && r(2) ? [[0], [6], [15, other], [6], [15, back]] : []
    const D = { fri: '2026-07-17', thu: '2026-07-16', nxt: '2026-07-24' } as Record<string, string>
    for (let n = 0; n < 34; n++) {
      const g = guide[n], t = g ? 'Review' : pick(T), i = inp.get(t), was = stands(t), act = g ? g[0] : guide.length && n < guide.length + 9 ? pick([3, 4, 10, 10, 10, 11, 12, 13, 14, 13, 0]) : M.sheets.size > 1 ? pick([0, 1, 3, 4, 5, 6, 7, 8, 5, 6, 9, 10, 10, 10, 10, 11, 12, 13, 14, 13, 15, 15, 15, 15, 15, 16, 17, 18]) : r(20), before = copy(), steps = _timelineEntries().length; let w = ''
      if (act < 3 && !i) { const all = !g && r(4) === 0, s = pick(TIMES), day = g || r(5) ? 'fri' : 'thu'; w = `file ${t} ${s} ${day}${all ? ' ALL' : ''}`; await fileAt([all ? 'allavail' : 'pike'], t, s, D[day]!); inp.set(t, { t: s, k: k++, day, all, rej: false }); settleM(t, false) }
      else if (act < 5 && i) { const s = pick(TIMES.filter(x => x !== i.t)); w = `${t} at ${s}`; await retime(s, t); i.t = s; settleM(t, was) }
      else if (act < 9 && i && !i.rej) { const day = i.day === 'fri' ? pick(['thu', 'nxt']) : 'fri'; w = `${t} to ${day}`; await save({ start: D[day], end: D[day] }, t); i.day = day; settleM(t, was) }
      else if (act === 9 && i && !i.rej) { w = i.all ? `${t} named` : `${t} ALL AVAIL`; await save({}, t, [i.all ? 'pike' : 'allavail']); i.all = !i.all; settleM(t, was) }
      else if (act === 10 && i && i.day === 'fri' && !closed) { w = i.rej ? `accept ${t}` : `reject ${t}`; await accept(i.rej ? 'g' : 'x', t); i.rej = !i.rej; settleM(t, was) }
      else if (act < 13 && !closed && F().length > 1) { const v = [...F()], x = pick(v), y = pick(v.filter(z => z !== x)), down = v.indexOf(y) > v.indexOf(x); w = `drag ${x.n} on ${y.n}`; await drag(x.n, y.n); const f = F(); f.splice(f.indexOf(x), 1); f.splice(f.indexOf(y) + (down ? 1 : 0), 0, x) }
      else if (act < 15 && !closed) { w = 'sort'; await sort(); M.sheets.set(M.live, [...F()].sort(cmp)) }
      else if (act === 15 && !closed && M.sheets.size > 1) { const p = g?.[1] || pick([...M.sheets.keys()].filter(p => p !== M.live)); w = `pick ${p}`; level(); expect(look(p), [...log, w, 'look'].join(' > ')).toBe(shown(M.sheets.get(p)!)); await plan(p); M.live = p }
      else if (act === 16 && !closed) { if (out && r(2)) { w = 'amend'; await amend() } else { w = 'remark'; await type(`gr:${FRI}.${at('BRIEF')}.rmks`, `R${n}`) } }
      else if (act === 17) { w = closed ? 'open' : 'close'; loadWeek(closed ? here : '20/07/2026'); board(); await settle(); closed = !closed }
      else if (act === 18 && !closed) { w = 'reload'; await again() }
      else continue
      log.push(w); const W = `seed ${seed}: ${log.join(' > ')}`
      if (closed) continue
      expect(rows(), W).toBe(shown(F()))
      if (!g && _timelineEntries().length === steps + 1 && r(3) === 0) {
        await undo(); const after = copy(); M.sheets = before.s; M.live = before.l; inp.clear(); for (const [a, b] of before.i) inp.set(a, b); expect(rows(), W + ' : Undone').toBe(shown(F()))
        if (r(2)) { await redo(); M.sheets = after.s; M.live = after.l; inp.clear(); for (const [a, b] of after.i) inp.set(a, b); expect(rows(), W + ' : Redone').toBe(shown(F())) } else log.push('(undone)')
      }
    }
    if (closed) { loadWeek(here); await settle(); expect(rows(), `seed ${seed}: ${log.join(' > ')} > open`).toBe(shown(F())) }
    for (const t of T) if (inp.has(t)) await remove(t)
  }, 60_000)
})
