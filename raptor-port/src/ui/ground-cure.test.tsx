// @vitest-environment jsdom
/* HOW A CURE OF "WHERE AN INPUT'S ROW STANDS" COULD FAIL (D4882, D4785, D4781, D98; the check of a redesign under D4870). Written before the design
   was seen. By the app's own controls. */
import { beforeEach, describe, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, file, FRI, friday, load, meeting, moveTo, plainDay, plan, plans, publish, remove, said, save, settle, two, type, useFriday, version, withdraw } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan } from '../engine/drafts'
import { DAYS } from '../engine/data'
import { weekDates } from '../engine/editlog'
import { INPUTS } from '../engine/inputs'
import { drawnGround } from '../engine/order'
import { whoId } from '../engine/people'
import { dayApproved, dayShownPendCount, signShown } from '../engine/publish'
import { CURWEEK } from '../engine/waves'
import { deletePerson } from '../state/person-delete'
import { loadWeek } from '../state/store'
import { globalRedo, globalUndo } from '../undo/timeline'
import { pickDayTpl } from './board'
import { commitChipMove } from './caldrag'
import { commitInput, draftOf } from './inputedit'
import { rowMark, rowMove, rowPut, rowTake } from './reqdoor'
import { writeSign } from './oilsign'
import { reqRowText } from './reqrow'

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
const undo = async () => { globalUndo(); await settle() }, redo = async () => { globalRedo(); await settle() }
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
const again = async () => { const v = String(CURWEEK); loadWeek('20/07/2026'); await settle(); loadWeek(v); await settle() }
let clock = 0
const by = (who: 'saber' | 'hunter') => { clock += 5; as(who, 8 + Math.floor(clock / 60), clock % 60) }
beforeEach(() => { plainDay(); friday().ground = []; clock = 0; as('saber', 7); DAYTPL_CFG.splice(0) })
/** new times one after another, a reload between or not: the list stays `want` */
const stays = async (want: string, title: string) => { for (const t of ['14:00', '07:00', '12:00']) { await retime(t, title); expect(rows(), t).toBe(want); await again(); expect(rows(), t + ', reloaded').toBe(want) } }

const base = async () => { await line('STORES', '08:00'); await line('BRIEF', '10:00') }

describe('A. ALL AVAIL, then named', () => {
  it('A1 in its window, then new times: stays', async () => { await base(); await file(['allavail'], 'Safety'); await save({}, 'Safety', ['pike']); expect(rows()).toBe('STORES SAFETY BRIEF'); await stays('STORES SAFETY BRIEF', 'Safety') })
  it('A2 by the row: a person put on, ALL AVAIL taken off; then a time typed on the row and in the window', async () => {
    await base(); await file(['allavail'], 'Safety'); await on('SAFETY', 'pike'); expect(rows()).toBe('STORES BRIEF'); await off('SAFETY', 'allavail'); expect(rows()).toBe('STORES SAFETY BRIEF')
    await own('14:00', 'SAFETY'); expect(rows()).toBe('STORES SAFETY BRIEF'); await stays('STORES SAFETY BRIEF', 'Safety')
  })
  it('A3 named and given 14:00 in ONE save: at 14:00, and it stays', async () => { await base(); await line('LAST', '15:00'); await file(['allavail'], 'Safety'); await save({ sTime: '14:00', eTime: '15:00' }, 'Safety', ['pike']); expect(rows()).toBe('STORES BRIEF SAFETY LAST'); await stays('STORES BRIEF SAFETY LAST', 'Safety') })
  it('A4 the presses undone one by one, then redone: every step as it was', async () => {
    await base(); await file(['allavail'], 'Safety'); const seen = [rows()]; await save({}, 'Safety', ['pike']); seen.push(rows()); await retime('14:00', 'Safety'); seen.push(rows()); await retime('07:00', 'Safety'); seen.push(rows())
    expect(seen).toEqual(['STORES BRIEF', 'STORES SAFETY BRIEF', 'STORES SAFETY BRIEF', 'STORES SAFETY BRIEF'])
    for (const i of [2, 1, 0]) { await undo(); expect(rows(), `undo to ${i}`).toBe(seen[i]) } for (const i of [1, 2, 3]) { await redo(); expect(rows(), `redo to ${i}`).toBe(seen[i]) }
    await again(); expect(rows()).toBe(seen[3])
  })
  it('A5 stood dragged, made ALL AVAIL, Auto sort moves lines, named again: at its time; then new times: stays', async () => {
    await base(); await file(['pike'], 'Safety'); await drag('SAFETY', 'BRIEF'); expect(rows()).toBe('STORES BRIEF SAFETY'); await save({}, 'Safety', ['allavail']); await drag('BRIEF', 'STORES'); await sort(); expect(rows()).toBe('STORES BRIEF')
    await save({}, 'Safety', ['pike']); expect(rows()).toBe('STORES SAFETY BRIEF'); await stays('STORES SAFETY BRIEF', 'Safety')
  })
  it('A6 dragged low, rejected, made ALL AVAIL, named, accepted: at its time, and new times leave it', async () => {
    await base(); await file(['pike'], 'Safety'); await drag('SAFETY', 'BRIEF'); await accept('x', 'Safety'); await save({}, 'Safety', ['allavail']); await save({}, 'Safety', ['badger']); await accept('g', 'Safety'); expect(rows()).toBe('STORES SAFETY BRIEF'); await stays('STORES SAFETY BRIEF', 'Safety')
  })
  it('A7 on a published day, named by another hand, given a new time, then all put back: never "Order changed", nothing waits at the end', async () => {
    await base(); await file(['allavail'], 'Safety'); await publish(); by('hunter'); await save({}, 'Safety', ['pike']); expect([rows(), order()]).toEqual(['STORES SAFETY BRIEF', '']); await retime('14:00', 'Safety'); expect([rows(), order()]).toEqual(['STORES SAFETY BRIEF', ''])
    await retime('09:00', 'Safety'); await save({}, 'Safety', ['allavail']); see('STORES BRIEF', 0)
  })
  it('A8 …named and re-timed, then an amendment out, then taken back: the order seen is the order out', async () => {
    await base(); await file(['allavail'], 'Safety'); await publish(); by('hunter'); await save({}, 'Safety', ['pike']); await retime('14:00', 'Safety'); expect(await amend()).toBe(true); see('STORES SAFETY BRIEF', 0); await again(); see('STORES SAFETY BRIEF', 0)
    await withdraw(); expect(rows()).toBe('STORES SAFETY BRIEF'); await retime('07:00', 'Safety'); expect(rows()).toBe('STORES SAFETY BRIEF')
  })
  it('A9 named on Plan B, re-timed, Plan A picked: there where the time it was named with put it, as the look showed (D5000); new times move it on neither', async () => {
    await base(); await file(['allavail'], 'Safety'); const { a, b } = await two(); await save({}, 'Safety', ['pike']); await retime('14:00', 'Safety'); expect(rows()).toBe('STORES SAFETY BRIEF'); expect(look(a)).toBe('STORES SAFETY BRIEF'); await plan(a); expect(rows()).toBe('STORES SAFETY BRIEF')
    await stays('STORES SAFETY BRIEF', 'Safety'); expect(look(b)).toBe('STORES SAFETY BRIEF'); await plan(b); expect(rows()).toBe('STORES SAFETY BRIEF')
  })
  it('A10 dragged low on both plans, ALL AVAIL, Auto sort on Plan B alone, named and given 14:00: on both where its 09:00 put it, by each plan\'s own lines (D5000)', async () => {
    await base(); await file(['pike'], 'Safety'); await drag('SAFETY', 'BRIEF'); const { a, b } = await two(); await save({}, 'Safety', ['allavail']); await drag('BRIEF', 'STORES'); await sort(); await save({}, 'Safety', ['pike']); expect(rows()).toBe('STORES SAFETY BRIEF'); await retime('14:00', 'Safety'); expect(rows()).toBe('STORES SAFETY BRIEF')
    expect(look(a)).toBe('STORES SAFETY BRIEF'); await plan(a); expect(rows()).toBe('STORES SAFETY BRIEF'); await plan(b); expect(rows()).toBe('STORES SAFETY BRIEF')
  })
  it('A11 a day template put on, then named, then new times', async () => { await base(); const t = addDayTpl(FRI, 'Usual')!.id; await file(['allavail'], 'Safety'); expect(pickDayTpl(FRI, t)).toBe('applied'); await settle(); await save({}, 'Safety', ['pike']); expect(rows()).toBe('STORES SAFETY BRIEF'); await stays('STORES SAFETY BRIEF', 'Safety') })
  it('A12 ALL AVAIL moved from one row to another in one press: one comes, one goes; that one back at its time; both stay through new times', async () => {
    await base(); await file(['allavail'], 'Safety'); await on('SAFETY', 'pike'); await file(['badger'], 'Lunch'); await drag('LUNCH', 'BRIEF'); expect(rows()).toBe('STORES BRIEF LUNCH')
    expect(rowMove(place('SAFETY', 'allavail'), `g:${FRI}.${at('LUNCH')}.+`)).toBe('done'); await settle(); expect(rows()).toBe('STORES SAFETY BRIEF'); await retime('14:00', 'Safety'); expect(rows()).toBe('STORES SAFETY BRIEF')
    await off('LUNCH', 'allavail'); expect(rows()).toBe('STORES LUNCH SAFETY BRIEF'); await stays('STORES LUNCH SAFETY BRIEF', 'Lunch')
  })
  it('A13 filed for a week not on screen, named, re-timed there; the week opened: where 09:00 put it', async () => {
    const next = async () => { loadWeek('20/07/2026'); await settle() }, here = String(CURWEEK), back = async () => { loadWeek(here); await settle() }, day = '2026-07-24'
    await fileAt(['pike'], 'Mark', '09:00', day); await next(); const want = rows().replace('MARK', 'SAFETY'); await back(); await remove('Mark')
    await fileAt(['allavail'], 'Safety', '09:00', day); await save({}, 'Safety', ['pike']); await retime('16:00', 'Safety'); await next()
    try { expect(want).toContain(' '); expect(rows()).toBe(want); await retime('06:00', 'Safety'); expect(rows()).toBe(want) } finally { await back(); await remove('Safety') }
  })
  it('A14 a member files ALL AVAIL, names himself, gives it a new time; the scheduler finds it where it came', async () => {
    await base(); await publish(); signInAs('ranger'); await fileAt(['allavail'], 'Safety', '09:00'); await save({}, 'Safety', [PID.ranger]); await retime('14:00', 'Safety'); as('saber', 9); expect(rows()).toBe('STORES SAFETY BRIEF'); await again(); expect(rows()).toBe('STORES SAFETY BRIEF')
  })
  it('A15 cancelled, re-timed, un-cancelled', async () => {
    await base(); await file(['allavail'], 'Safety'); await save({}, 'Safety', ['pike']); expect(rowMark(`g:${FRI}.${at('SAFETY')}`, 'cx', true, 'WX')).toBe('done'); await settle(); await retime('14:00', 'Safety'); expect(rows()).toBe('STORES SAFETY BRIEF'); await again(); expect(rows()).toBe('STORES SAFETY BRIEF'); expect(rowMark(`g:${FRI}.${at('SAFETY')}`, 'cx', false)).toBe('done'); await settle(); expect(rows()).toBe('STORES SAFETY BRIEF')
  })
  it('A16 one of its two people deleted by an admin, then a new time', async () => {
    await base(); await file(['allavail'], 'Safety'); await save({}, 'Safety', ['pike', 'badger']); expect(deletePerson('badger')).toBeNull(); await settle(); expect(rows()).toBe('STORES SAFETY BRIEF'); await stays('STORES SAFETY BRIEF', 'Safety')
  })
})

describe('B. it comes back by the Inputs page: to its time, by the lines there now (no ALL AVAIL in it)', () => {
  const low = async () => { await base(); await file(['pike']); await drag('REVIEW', 'BRIEF'); expect(rows()).toBe('STORES BRIEF REVIEW') }
  it('B1 on Thursday while Auto sort moves Friday\'s lines, moved back: at its time; then new times: stays', async () => {
    await low(); await moveTo(FRI - 1); await drag('BRIEF', 'STORES'); await sort(); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('B2 the same by the Calendar\'s drag, on a published day', async () => {
    await low(); await publish(); by('hunter'); const chip = () => ({ kind: 'input', iid: meeting().iid }); expect(commitChipMove(chip(), iso(FRI), iso(FRI - 1))).toBe(true); await settle(); expect(rows()).toBe('STORES BRIEF'); await drag('BRIEF', 'STORES'); await sort()
    expect(commitChipMove(chip(), iso(FRI - 1), iso(FRI))).toBe(true); await settle(); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('B3 another\'s new time does not move it either', async () => {
    await low(); await file(['badger'], 'Lunch'); await moveTo(FRI - 1); await drag('BRIEF', 'STORES'); await sort(); await moveTo(FRI); const was = rows(); expect(was).toBe('STORES REVIEW LUNCH BRIEF'); await retime('07:00', 'Lunch'); expect(rows()).toBe(was)
  })
  it('B4 leave, Auto sort, a meeting again, then new times', async () => {
    await low(); const id = meeting().iid, kind = async (patch: object) => { const r = (INPUTS as any[]).find((x: any) => x.iid === id); expect(commitInput(r, { ...draftOf(r), ...patch } as any, ['pike'])).toBe(true); await settle() }
    await kind({ type: 'Overseas Leave' }); await drag('BRIEF', 'STORES'); await sort(); await kind({ type: 'Meeting', title: 'Review', allday: false, sTime: '09:00', eTime: '10:00' }); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('B5 on Thursday while every line it stood by is deleted and others typed; moved back; then new times', async () => {
    await low(); await moveTo(FRI - 1); await del('STORES'); await del('BRIEF'); await line('FOD', '08:00'); await line('KIT', '10:00'); await moveTo(FRI); expect(rows()).toBe('FOD REVIEW KIT'); await stays('FOD REVIEW KIT', 'Review')
  })
  it('B6 on Thursday while a day template is put on; moved back; then new times', async () => {
    await base(); const t = addDayTpl(FRI, 'Usual')!.id; await file(['pike']); await line('X', '15:00'); await del('X'); await moveTo(FRI - 1); expect(pickDayTpl(FRI, t)).toBe('applied'); await settle(); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('B7 dragged low, away, the Auto sort Undone before it comes back: at its time, through new times', async () => {
    await low(); await moveTo(FRI - 1); await drag('BRIEF', 'STORES'); await sort(); expect(rows()).toBe('STORES BRIEF'); await undo(); await undo(); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('B8 back with a new day and a new time in one save: at the new time', async () => {
    await low(); await moveTo(FRI - 1); await save({ start: iso(FRI), end: iso(FRI), sTime: '07:00', eTime: '08:00' }); expect(rows()).toBe('REVIEW STORES BRIEF'); await stays('REVIEW STORES BRIEF', 'Review')
  })
})

describe('C. two of them: one back beside a line that came while it was away', () => {
  it('C1 Review alone on a published Friday, on Thursday while Lunch is filed, back, then given 14:00: Lunch does not jump over it', async () => {
    await file(['pike']); await publish(); by('hunter'); await moveTo(FRI - 1); await fileAt(['badger'], 'Lunch', '11:00'); await moveTo(FRI); expect(rows()).toBe('REVIEW LUNCH'); await retime('14:00'); expect(rows()).toBe('REVIEW LUNCH'); await again(); expect(rows()).toBe('REVIEW LUNCH')
  })
  it('C2 Review 09:00 away while Lunch 09:30 is filed between the same two lines, back: 09:00 over 09:30, nobody gave a new time', async () => {
    await base(); await file(['pike']); await publish(); by('hunter'); await moveTo(FRI - 1); await fileAt(['badger'], 'Lunch', '09:30'); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF'); await again(); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
  })
  it('C3 …the same, a remark typed on another line first (the day saved between)', async () => {
    await base(); await file(['pike']); await publish(); by('hunter'); await moveTo(FRI - 1); await fileAt(['badger'], 'Lunch', '09:30'); await type(`gr:${FRI}.${at('BRIEF')}.rmks`, 'ROOM 2'); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
  })
  it('C4 …by ALL AVAIL and named again in place of Thursday', async () => {
    await base(); await file(['pike']); await publish(); by('hunter'); await save({}, 'Review', ['allavail']); await fileAt(['badger'], 'Lunch', '09:30'); await save({}, 'Review', ['pike']); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
  })
  it('C5 two ALL AVAIL of one start, named in the other order: as filed; new times move neither', async () => {
    await base(); await file(['allavail'], 'Safety'); await file(['allavail'], 'Lunch'); await save({}, 'Lunch', ['badger']); await save({}, 'Safety', ['pike']); expect(rows()).toBe('STORES SAFETY LUNCH BRIEF'); await stays('STORES SAFETY LUNCH BRIEF', 'Lunch'); await stays('STORES SAFETY LUNCH BRIEF', 'Safety')
  })
})

describe('D. days, versions, plans', () => {
  it('D1 Thursday to Friday, its row on Thursday; made Friday only: at its time there; new times; made Thursday to Friday again: at its time on Thursday', async () => {
    await base(); await fileAt(['pike'], 'Review', '09:00', FRI - 1, FRI); const thu = rowsOn(FRI - 1); expect(thu).toContain('REVIEW'); expect(rows()).toBe('STORES BRIEF'); await save({ start: iso(FRI) }); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
    await retime('09:00'); await save({ start: iso(FRI - 1) }); expect([rowsOn(FRI - 1), rows()]).toEqual([thu, 'STORES BRIEF'])
  })
  it('D2 an older version loaded while it stands on Thursday, then moved back to Friday: on the programme again, and new times leave it', async () => {
    await base(); await publish(); const v = version(); await file(['pike']); expect(await amend()).toBe(true); await moveTo(FRI - 1); await load(v); expect(rows()).toBe('STORES BRIEF'); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('D3 …never published with it: filed after ORIG, on Thursday, ORIG loaded, moved back', async () => {
    await base(); await publish(); const v = version(); await file(['pike']); await type(`gr:${FRI}.${at('BRIEF')}.rmks`, 'X'); await moveTo(FRI - 1); await load(v); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('D4 the plan picked while it is on Thursday, Auto sort there, moved back, re-timed, the first plan picked: on both where its 09:00 put it, by each plan\'s own lines (D5000)', async () => {
    await base(); await file(['pike']); await drag('REVIEW', 'BRIEF'); const { a, b } = await two(); await moveTo(FRI - 1); await plan(a); await drag('BRIEF', 'STORES'); await sort(); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW BRIEF'); await retime('14:00'); expect(rows()).toBe('STORES REVIEW BRIEF')
    expect(look(b)).toBe('STORES REVIEW BRIEF'); await plan(b); expect(rows()).toBe('STORES REVIEW BRIEF')
  })
  it('D5 "+ Alt Plan" pressed right after it is named; a new time; back to the first plan: the same on both', async () => {
    await base(); await file(['allavail'], 'Safety'); await save({}, 'Safety', ['pike']); const b = await copyPlan(), a = plans().find(x => x !== b)!; await retime('14:00', 'Safety'); expect(rows()).toBe('STORES SAFETY BRIEF'); await plan(a); expect(rows()).toBe('STORES SAFETY BRIEF')
  })
})

describe('E. Undo, sign-offs, versions out', () => {
  it.each([['dragged low first', true], ['at its time', false]] as const)('E1 Plan A signed and parked, the meeting %s; on Plan B it is made ALL AVAIL, named again and given a time and its own back; Plan A picked: at its time; the four names stand only where that is the very day that was signed', async (_, dragged) => {
    await base(); await file(['pike']); if (dragged) await drag('REVIEW', 'BRIEF'); expect(rows()).toBe(dragged ? 'STORES BRIEF REVIEW' : 'STORES REVIEW BRIEF'); await publish(); const { a, b } = await two(); await plan(a); await line('ADDED', '13:00'); for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber); await settle(); const signed = JSON.stringify(signShown(FRI)); await plan(b)
    await save({}, 'Review', ['allavail']); await save({}, 'Review', ['pike']); await retime('14:00'); expect(rows()).toBe('STORES REVIEW BRIEF'); await retime('09:00'); await plan(a); expect([rows(), JSON.stringify(signShown(FRI))]).toEqual(['STORES REVIEW BRIEF ADDED', dragged ? JSON.stringify({ cur: '', sked: '', plan: '', appr: '' }) : signed])
  })
  it('E2 named on Plan B, Plan A picked, Plan B picked, three Undos, three Redos: each step as it was', async () => {
    await base(); await file(['allavail'], 'Safety'); const { a, b } = await two(); await drag('BRIEF', 'STORES'); const seen = [rows()]
    await save({}, 'Safety', ['pike']); seen.push(rows()); await plan(a); seen.push(rows()); await plan(b); seen.push(rows()); expect(seen).toEqual(['BRIEF STORES', 'BRIEF STORES SAFETY', 'STORES SAFETY BRIEF', 'BRIEF STORES SAFETY'])
    for (const i of [2, 1, 0]) { await undo(); expect(rows(), `undo to ${i}`).toBe(seen[i]) } for (const i of [1, 2, 3]) { await redo(); expect(rows(), `redo to ${i}`).toBe(seen[i]) }
  })
  it('E3 named, a line dragged past it, a new time; three Undos, three Redos', async () => {
    await base(); await line('LAST', '11:00'); await file(['allavail'], 'Safety'); const seen = [rows()]; await save({}, 'Safety', ['pike']); seen.push(rows()); await drag('LAST', 'STORES'); seen.push(rows()); await retime('14:00', 'Safety'); seen.push(rows())
    expect(seen).toEqual(['STORES BRIEF LAST', 'STORES SAFETY BRIEF LAST', 'LAST STORES SAFETY BRIEF', 'LAST STORES SAFETY BRIEF'])
    for (const i of [2, 1, 0]) { await undo(); expect(rows(), `undo to ${i}`).toBe(seen[i]) } for (const i of [1, 2, 3]) { await redo(); expect(rows(), `redo to ${i}`).toBe(seen[i]) }
  })
  it('E4 dragged low and out, an amendment goes out while it is on Thursday; moved back: at its time; new times leave it', async () => {
    await base(); await file(['pike']); await drag('REVIEW', 'BRIEF'); await publish(); by('hunter'); await moveTo(FRI - 1); expect(await amend()).toBe(true); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('E5 out dragged low, out again as ALL AVAIL, the first version loaded, then named again: at its time, new times leave it', async () => {
    await base(); await file(['pike']); await drag('REVIEW', 'BRIEF'); await publish(); const v = version(); by('hunter'); await save({}, 'Review', ['allavail']); expect(await amend()).toBe(true); await load(v); expect(rows()).toBe('STORES BRIEF'); await save({}, 'Review', ['pike']); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('E6 a published day: Review back from Thursday after an Auto sort, given a new time by Hunter: "Order changed" never appears for that', async () => {
    await base(); await file(['pike']); await line('KIT', '12:00'); await publish(); by('saber'); await moveTo(FRI - 1); await drag('KIT', 'STORES'); await sort(); await moveTo(FRI); see('STORES REVIEW BRIEF KIT', 0); by('hunter'); await retime('11:00'); see('STORES REVIEW BRIEF KIT', 1); await retime('09:00'); see('STORES REVIEW BRIEF KIT', 0)
  })
})
