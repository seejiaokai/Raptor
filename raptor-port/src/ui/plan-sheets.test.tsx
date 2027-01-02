// @vitest-environment jsdom
/* EVERY PLAN OF A DAY IS A SHEET OF PAPER, ITS ORDER WITH IT, AND A PICK PUTS IT DOWN AS IT STANDS (D4785; D4781, D4783, D98; engine/drafts.ts
   levelPlans, levelGround). What changed of an input is on every other sheet as the plan in use is left, whatever the road over the plans; an
   order somebody dragged is that plan's own, till Auto sort there. An input that came on again goes to its time on every plan (D4882). By the app's own controls (test-support/waiting-doors.ts). Pressed at
   random: ui/plan-place-random.test.tsx; what an input's row and "To go out" say: ui/plan-inputs.test.tsx. */
import { describe, expect, it } from 'vitest'
import { pastMidnight, PID, signOut, useMsqWorld } from '../test-support/msq-world'
import {
  accept, amend, as, copyPlan, file, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, redBox, remove, said, save, seat, settle, two, type, useFriday, version, withdraw,
} from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan } from '../engine/drafts'
import { elogLoad } from '../engine/editlog'
import { drawnGround } from '../engine/order'
import { dayShownPendCount, daySigned, signShown } from '../engine/publish'
import { postOut } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { loadWeek } from '../state/store'
import { globalRedo, globalUndo } from '../undo/timeline'
import { askSortAll, cxCommit, pickDayTpl, sortAllCommit } from './board'
import { writeSign } from './oilsign'

useMsqWorld(); useFriday()

const SHOWN = ['REVIEW', 'LUNCH', 'SAFETY', 'Q', 'O', 'P']
const drawn = (d: any): any[] => drawnGround(d).map((x: any) => x.row).filter((g: any) => SHOWN.includes(g.prog))
const namesOf = (d: any) => drawn(d).map(g => g.prog).join(' ')
const names = () => namesOf(friday())
const looked = (id: string) => dayFromPlan(FRI, dayDrafts(FRI).find((x: any) => String(x.id) === id)!.d, { id }).day
const look = (id: string) => namesOf(looked(id))
const at = (p: string) => friday().ground.findIndex((g: any) => g.prog === p)
const line = async (p: string, t = '09:00') => {
  press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1
  await type(`gr:${FRI}.${i}.prog`, p); await type(`gr:${FRI}.${i}.str`, t); await type(`gr:${FRI}.${i}.end`, '10:00')
}
const cut = async (p: string) => { press({ grdel: `${FRI}.${at(p)}` }); await settle() }
const sign = async () => { for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber); await settle() }
const drag = async (p: string, q: string) => { arrow(`mv:g.${FRI}.${at(p)}`, `mv:g.${FRI}.${at(q)}`); await settle() }
const sort = async () => { press({ sortsec: `g.${FRI}` }); await settle() }
const next = async () => { loadWeek('20/07/2026'); await settle() }, back = async () => { loadWeek('13/07/2026'); await settle(); elogLoad() }
const undo = async () => { expect(globalUndo().ok).toBe(true); await settle() }, redo = async () => { expect(globalRedo().ok).toBe(true); await settle() }
/** the day as a person reads it */
const read = () => ({ names: names(), count: dayShownPendCount(FRI), lines: said().map(l => `${l.where} · ${l.what}`).sort(), signed: signShown(FRI) })
/** Plan A: the meeting, then Q under it, all of 09:00, signed; Plan B, stood on, without Q */
const aHasQ = async (signed = true) => { plainDay(); as('saber', 7); await file(['pike']); await line('Q'); if (signed) await sign(); const { a, b } = await two(); await cut('Q'); return { a, b } }

describe('three plans, one without the typed line ([PLAN-ORDER-THIRD])', () => {
  const start = async () => { plainDay(); as('saber', 7); await file(['pike']); const { a, b } = await two(); await line('Q'); const c = await copyPlan(); await plan(b); return { a, b, c } }
  it.each([
    ['rejected and accepted again', async () => { await accept('x'); await accept('g') }],
    ['re-timed away and back', async () => { await save({ sTime: '11:00', eTime: '12:00' }); await save({ sTime: '09:00', eTime: '10:00' }) }],
  ] as const)('the meeting %s on B, which goes out: B is what went out after every road, and C reads as B', async (_, act) => {
    const { a, b, c } = await start(); await act(); await publish(); const out = read()
    as('hunter', 8); for (const p of [a, c, b, c, a, b, a, b, c, b]) { await plan(p); if (p !== a) expect(read(), p).toEqual(out) }
  })
  it('rejected on B, Plan A picked, accepted there: on every other plan at its time, under the typed line of its start (D4882)', async () => {
    const { a, b, c } = await start(); await accept('x'); await plan(a); await accept('g')
    expect([look(b), look(c)]).toEqual(['Q REVIEW', 'Q REVIEW']); await plan(b); expect(names()).toBe('Q REVIEW')
    await publish(); await plan(c); expect([names(), dayShownPendCount(FRI)]).toEqual(['Q REVIEW', 0])
  })
  it('…and on a day that is out: at its time, one change waiting, the same on every pick', async () => {
    const { a, b, c } = await start(); await publish(); const out = read(); expect(out.names).toBe('REVIEW Q')
    let first: ReturnType<typeof read> | undefined
    await accept('x'); await plan(a); await accept('g'); for (const p of [b, c, a, c, b]) { await plan(p); if (p !== a) { const now = read(); expect([now.names, now.count, now.lines.length], p).toEqual(['Q REVIEW', 1, 1]); expect(now.lines[0]).toMatch(/order changed/i); first ??= now; expect(now, p).toEqual(first) } }
  })
  it('a plan put in order by Auto sort and one that was not: the meeting given its old time on the plan without the line is back where it stood on the one, at its time on the other, and that is the sort’s one change', async () => {
    plainDay(); as('saber', 7); await file(['pike']); await save({ sTime: '10:00', eTime: '11:00' }); const { a, b } = await two(); await line('Q'); const c = await copyPlan(); await sort()
    await plan(a); await save({ sTime: '09:00', eTime: '10:00' }); expect([look(b), look(c)]).toEqual(['REVIEW Q', 'Q REVIEW'])
    await plan(b); expect(names()).toBe('REVIEW Q'); await publish(); await plan(c); expect([names(), dayShownPendCount(FRI)]).toEqual(['Q REVIEW', 1])
  })
  it('three plans that contradict one another: each is left alone by every road', async () => {
    plainDay(); as('saber', 7); await file(['pike']); const { a, b } = await two(); await line('Q'); await line('O'); const c = await copyPlan(), d = await copyPlan()
    await cut('O'); await plan(b); await cut('Q'); await accept('x'); await accept('g'); await sign(); await publish(); expect(names()).toBe('O REVIEW')
    const first = new Map([[b, read()]])
    for (const p of [d, c, d, a, c, b, c, a, d, b, a, c, d, c, b]) { await plan(p); if (first.has(p)) expect(read()).toEqual(first.get(p)); else first.set(p, read()) }
  })
})

/* told him 29 Dec 26, 19:38 and 20:33 (D4785) */
describe('an order dragged on one plan is that plan’s own, till Auto sort there (D4882)', () => {
  const start = async () => { plainDay(); as('saber', 7); await file(['pike']); await file(['badger'], 'Lunch'); const { a, b } = await two(); const c = await copyPlan(); await plan(b); expect(names()).toBe('REVIEW LUNCH'); return { a, b, c } }
  const roads = async (ps: string[], want: Record<string, string>) => { for (const p of ps) { await plan(p); expect(names()).toBe(want[p]) } }
  it('two meetings of one time dragged on B: A and C keep theirs, B keeps its own, there and back by any road', async () => {
    const { a, b, c } = await start(); await drag('REVIEW', 'LUNCH'); expect(names()).toBe('LUNCH REVIEW')
    await roads([a, b, c, b, a, c, b], { [a]: 'REVIEW LUNCH', [b]: 'LUNCH REVIEW', [c]: 'REVIEW LUNCH' })
  })
  it('…then Auto sort: B is as filed again, and the others as they were', async () => {
    const { a, b, c } = await start(); await drag('REVIEW', 'LUNCH'); expect(names()).toBe('LUNCH REVIEW'); await sort(); expect([names(), look(a), look(c)]).toEqual(['REVIEW LUNCH', 'REVIEW LUNCH', 'REVIEW LUNCH'])
    await roads([a, b, c, b, a, c, b], { [a]: 'REVIEW LUNCH', [b]: 'REVIEW LUNCH', [c]: 'REVIEW LUNCH' })
  })
  it('…dragged on A too, and only B sorted: A keeps the hand’s order', async () => {
    const { a, b, c } = await start(); await drag('REVIEW', 'LUNCH'); await plan(a); await drag('REVIEW', 'LUNCH'); await plan(b); await sort()
    await roads([c, b, a, b], { [a]: 'LUNCH REVIEW', [b]: 'REVIEW LUNCH', [c]: 'REVIEW LUNCH' })
  })
  it('…by the board’s Sort all: the same', async () => {
    const { a, b, c } = await start(); await drag('REVIEW', 'LUNCH')
    askSortAll(FRI); sortAllCommit()
    await settle(); await roads([a, c, b], { [a]: 'REVIEW LUNCH', [b]: 'REVIEW LUNCH', [c]: 'REVIEW LUNCH' })
  })
  it('on a day that is out Hunter turns them on B: his alone. Saber picks A: nothing waits; B again: one change; Auto sort there: nothing waits', async () => {
    const { a, b } = await start(); await publish(); as('hunter', 8); await drag('REVIEW', 'LUNCH')
    expect(said().map(l => l.who)).toEqual(['Hunter']); expect(dayShownPendCount(FRI)).toBe(1)
    as('saber', 9); await plan(a); expect([names(), dayShownPendCount(FRI), said()]).toEqual(['REVIEW LUNCH', 0, []])
    await plan(b); expect([names(), dayShownPendCount(FRI), said().map(l => l.who)]).toEqual(['LUNCH REVIEW', 1, ['Hunter']]); await sort(); expect([names(), dayShownPendCount(FRI), said()]).toEqual(['REVIEW LUNCH', 0, []])
  })
  it('a line of A’s, dragged past a meeting on B, then Auto sort: A as it was, its four names standing', async () => {
    plainDay(); as('saber', 7); await file(['pike']); await line('Q'); await sign(); const { a, b } = await two(); await drag('REVIEW', 'Q'); await sort(); expect(names()).toBe('Q REVIEW')
    await plan(a); expect(names()).toBe('REVIEW Q'); expect(daySigned(FRI)).toBe(true); await plan(b); expect(names()).toBe('Q REVIEW')
  })
  it('what an input does after the drag is on every plan, the hand’s order still B’s alone, till the one dragged past is rejected and accepted: then at its time there too (D4882)', async () => {
    const { a, b, c } = await start(); await drag('REVIEW', 'LUNCH'); await file(['pike'], 'Safety')
    await roads([a, c, b], { [a]: 'REVIEW LUNCH SAFETY', [b]: 'LUNCH REVIEW SAFETY', [c]: 'REVIEW LUNCH SAFETY' })
    await accept('x', 'Lunch'); await accept('g', 'Lunch'); expect(names()).toBe('REVIEW LUNCH SAFETY')
    await roads([a, c, b], { [a]: 'REVIEW LUNCH SAFETY', [b]: 'REVIEW LUNCH SAFETY', [c]: 'REVIEW LUNCH SAFETY' })
  })
  it('a meeting given their time while the list was dragged, then Auto sort: at one place on every plan that nobody dragged', async () => {
    plainDay(); as('saber', 7); await file(['pike']); await file(['badger'], 'Lunch'); await file(['pike'], 'Safety'); await save({ sTime: '11:00', eTime: '12:00' }, 'Safety')
    const { a, b } = await two(); const c = await copyPlan(); await plan(b); await drag('REVIEW', 'LUNCH'); await save({ sTime: '09:00', eTime: '10:00' }, 'Safety'); await sort()
    expect(look(a)).toBe(look(c)); expect(look(a).replace(/ ?SAFETY/, '').trim()).toBe('REVIEW LUNCH'); const onA = look(a), onB = names()
    await roads([a, c, b, a, b], { [a]: onA, [b]: onB, [c]: onA })
  })
  it.each([['', false], [', then Auto sort', true]] as const)('a meeting away from their time, the plans passed, the list then dragged and the meeting given its time back%s: it is back where it stood on every plan, nothing waits', async (_, sorted) => {
    const { a, b, c } = await start(); await publish(); await save({ sTime: '10:00', eTime: '11:00' }, 'Lunch'); await plan(a); await plan(b)
    /* (a new time moves no line, D4882 in the place of D4840: with no Auto sort the drag stands on B, B's own and one change waiting there; the
       other plans are the day that went out. Before D4882 the meeting given its time back went to its time by itself, and this read 'REVIEW LUNCH', 0.) */
    await drag('REVIEW', 'LUNCH'); await save({ sTime: '09:00', eTime: '10:00' }, 'Lunch'); if (sorted) await sort(); const onB = sorted ? 'REVIEW LUNCH' : 'LUNCH REVIEW'; expect(names()).toBe(onB)
    for (const p of [a, c, b, c, a]) { await plan(p); expect([names(), dayShownPendCount(FRI)]).toEqual(p === b ? [onB, sorted ? 0 : 1] : ['REVIEW LUNCH', 0]) }
  })
  it.each([['', false], [', then Auto sort', true]] as const)('a day not out, the meeting given their time while the list is dragged%s: it goes to its time on every plan, the dragged one too', async (_, sorted) => {
    plainDay(); as('saber', 7); await file(['pike']); await file(['badger'], 'Lunch'); await save({ sTime: '08:00', eTime: '08:30' }, 'Lunch'); const { a, b } = await two(); const c = await copyPlan(); await plan(b)
    await drag('LUNCH', 'REVIEW'); await drag('REVIEW', 'LUNCH'); await save({ sTime: '09:00', eTime: '10:00' }, 'Lunch'); if (sorted) await sort(); expect(names()).toBe('REVIEW LUNCH')
    await roads([a, c, b, c, a, b], { [a]: 'REVIEW LUNCH', [b]: 'REVIEW LUNCH', [c]: 'REVIEW LUNCH' })
  })
  it('Undo of the sort, and of the drag, and Redo of both: every plan as it was each time', async () => {
    const { a, b } = await start(); await drag('REVIEW', 'LUNCH'); await sort(); expect(names()).toBe('REVIEW LUNCH'); await undo(); expect([names(), look(a)]).toEqual(['LUNCH REVIEW', 'REVIEW LUNCH'])
    await undo(); expect(names()).toBe('REVIEW LUNCH'); await accept('x'); await accept('g'); expect([names(), look(a)]).toEqual(['REVIEW LUNCH', 'REVIEW LUNCH'])   // at its time, as filed
    await undo(); await undo(); await drag('REVIEW', 'LUNCH'); await sort(); await undo(); await redo(); expect(names()).toBe('REVIEW LUNCH'); await undo(); await plan(a); expect(names()).toBe('REVIEW LUNCH'); await plan(b); expect(names()).toBe('LUNCH REVIEW')
  })
  it('a dragged list keeps every line that stands where it is; one rejected and accepted goes where the time it came back with puts it there, whatever time another is given since (D5000)', async () => {
    plainDay(); as('saber', 7); await file(['pike']); await line('Q'); await file(['badger'], 'Lunch'); const { a, b } = await two(); await drag('Q', 'LUNCH'); await drag('REVIEW', 'LUNCH'); expect(names()).toBe('LUNCH REVIEW Q'); await plan(a); expect(names()).toBe('REVIEW Q LUNCH')
    await accept('x'); await accept('g'); await save({ sTime: '08:00' }, 'Lunch'); await file(['pike'], 'Safety'); for (const p of [b, a, b]) { await plan(p); if (p === b) expect(names().replace(' SAFETY', '')).toBe('REVIEW LUNCH Q') }   // (the day's own 09:00 line stands over it, its 11:00 one under it: the fewest lines against the rule)
  })
})

describe('every door that changes an input: a plan parked shows it after the change, after its Undo and after its Redo, and is so once picked', () => {
  const cx = async () => { press({ grcx: `${FRI}.${at('REVIEW')}` }); cxCommit(true, 'WX'); await settle() }
  const info = async () => { press({ grinfo: `${FRI}.${at('REVIEW')}` }); await settle() }
  const row = (d: any) => { const g = drawn(d).find(x => x.prog === 'REVIEW'); return g ? [g.str, g.end, g.who, g.more || [], g.rmks || '', !!g.flag, g.cx ? g.cxr : '', !!g.info].map(String) : null }
  it.each([
    ['its window: hours', () => save({ sTime: '09:20' })], ['its window: a remark', () => save({ remarks: 'room 2' })], ['its window: another person', () => save({}, 'Review', ['pike', 'bullet'])],
    ['its window: another day', () => moveTo(3)], ['its window: another week', () => save({ start: '2026-07-21', end: '2026-07-21' })], ['its card: Delete', () => remove()],
    ['a drop on its row', () => seat(`g:${FRI}.${at('REVIEW')}`, 'bullet')], ['a time typed on its row', () => type(`gr:${FRI}.${at('REVIEW')}.end`, '09:40')],
    ['its red box', () => redBox()], ['its CX', cx], ['information only', info], ['Reject', () => accept('x')],
    ['its one person posted out with "Delete", from the Leave War', async () => { expect(postOut('pike', '2026-07-15', 'delete')).toBe(true); await settle() }],
  ] as [string, () => Promise<unknown>][])('%s', async (_, act) => {
    const { a, b } = await aHasQ(); const was = row(looked(a)); expect(was).not.toBe(null); const names0 = look(a)
    await act(); const now = row(friday()); expect(now).not.toEqual(was); expect(row(looked(a))).toEqual(now)
    if (globalUndo().ok) {
      await settle(); expect(row(looked(a))).toEqual(was); expect(look(a)).toBe(names0)
      await redo(); expect(row(looked(a))).toEqual(now)
      await undo(); await plan(a); expect([row(friday()), names()]).toEqual([was, names0]); expect(daySigned(FRI)).toBe(true); await plan(b); await act(); expect(row(looked(a))).toEqual(now)
    }
    await plan(a); expect(row(friday())).toEqual(now); await plan(b); expect(row(friday())).toEqual(now)
  })
  it('accepted: on every plan at once, off again with Undo', async () => {
    const { a, b } = await aHasQ(false); await accept('x'); await plan(a); await plan(b); expect(look(a)).toBe('Q'); await accept('g'); expect(look(a).split(' ').sort()).toEqual(['Q', 'REVIEW'])
    const on = look(a); await undo(); expect(look(a)).toBe('Q'); await redo(); expect(look(a)).toBe(on); await plan(a); expect(names()).toBe(on)
  })
  it('an Other moved under Unavailable: off every plan', async () => {
    const { a } = await aHasQ(false); await save({ type: 'Other' }); await accept('x'); await accept('u'); expect(look(a)).toBe('Q'); await plan(a); expect(names()).toBe('Q')
  })
  it('a posting that runs by itself at midnight: the meeting of the person it deletes is off every plan', async () => {
    const { a, b } = await aHasQ(false); expect(postOut('pike', '2026-07-16', 'delete')).toBe(true); await settle(); expect(look(a)).toBe('REVIEW Q')
    signOut(); as('hunter', 9); pastMidnight(); await settle(); expect(look(a)).toBe('Q'); await plan(a); expect(names()).toBe('Q'); await plan(b); expect(names()).toBe('')
  })
  it('a person deleted: their meeting is off every plan; one they shared stays, without them, where it stood', async () => {
    plainDay(); as('saber', 7); await file(['pike', 'badger']); await line('Q'); await file(['pike'], 'Lunch'); const { a, b } = await two(); await cut('Q')
    expect(deletePerson('pike')).toBe(null); await settle(); expect(names()).toBe('REVIEW'); await plan(a); expect(names()).toBe('REVIEW Q')
    expect(friday().ground.find((g: any) => g.prog === 'REVIEW').who).toBe('badger'); await plan(b); expect(names()).toBe('REVIEW')
  })
  it('moved to next week and back while next week is open: on every plan at its time; a plan signed with it elsewhere is not signed for that', async () => {
    const { a, b } = await aHasQ(); await next(); await save({ start: '2026-07-21', end: '2026-07-21' }); await save({ start: '2026-07-17', end: '2026-07-17' }); await back()
    expect(names()).toBe('REVIEW'); await plan(a); expect(names()).toBe('Q REVIEW'); expect(daySigned(FRI)).toBe(false); await plan(b); expect(names()).toBe('REVIEW')
  })
  it('moved to Thursday, another week looked at, moved back: on the other plan at its time, no longer the day that was signed', async () => {
    const { a } = await aHasQ(); await moveTo(3); await next(); await back(); expect(look(a)).toBe('Q'); await moveTo(FRI); await plan(a); expect(names()).toBe('Q REVIEW'); expect(daySigned(FRI)).toBe(false)
  })
  it('one of next week moved into this Friday while next week is open: on every plan, once', async () => {
    const { a, b } = await aHasQ(); await file(['badger'], 'Lunch'); await save({ start: '2026-07-21', end: '2026-07-21' }, 'Lunch'); await next(); await save({ start: '2026-07-17', end: '2026-07-17' }, 'Lunch'); await back()
    expect(names()).toBe('REVIEW LUNCH'); await plan(a); expect(names()).toBe('REVIEW Q LUNCH'); await plan(b); expect(names()).toBe('REVIEW LUNCH')
  })
})

describe('Undo over a pick', () => {
  it('rejected and another line typed on B; both undone: Plan A signed as it was', async () => {
    const { a } = await aHasQ(); await accept('x'); await line('O'); for (let i = 0; i < 5; i++) await undo()
    expect(names()).toBe('REVIEW'); await plan(a); expect(names()).toBe('REVIEW Q'); expect(daySigned(FRI)).toBe(true)
  })
  it('deleted on B, B left and come back to, all of it undone: the old sheets back whole', async () => {
    const { a, b } = await aHasQ(); const was = JSON.stringify(dayDrafts(FRI)); await remove(); await plan(a); expect(names()).toBe('Q'); await plan(b); await undo(); await undo(); expect(JSON.stringify(dayDrafts(FRI))).toBe(was); await undo()
    expect(names()).toBe('REVIEW'); await plan(a); expect(names()).toBe('REVIEW Q'); expect(daySigned(FRI)).toBe(true)
  })
})

describe('what is done to the live day alone, the input itself as it was', () => {
  it('a template put on B: Plan A, signed, is as it was', async () => {
    plainDay(); DAYTPL_CFG.splice(0); const tpl = addDayTpl(FRI, 'Usual')!.id
    const { a } = await aHasQ(); expect(pickDayTpl(FRI, tpl)).toBe('applied'); await settle(); expect(names()).toBe('REVIEW')
    await plan(a); expect(names()).toBe('REVIEW Q'); expect(daySigned(FRI)).toBe(true)
  })
  it('Friday out with A; on B a meeting filed since, then the Original loaded: A has the new meeting where it had it', async () => {
    plainDay(); as('saber', 7); await file(['pike']); const { a, b } = await two(); await plan(a); await line('Q'); await publish(); const v0 = version()
    await file(['badger'], 'Lunch'); await line('P'); const was = names(); await plan(b); await line('O'); await load(v0); await plan(a)
    expect(names()).toBe(was)
  })
  it('Auto sort of B, whose list is drawn in order already: nothing moves on A, nor later', async () => {
    plainDay(); as('saber', 7); await file(['pike']); await save({ sTime: '11:00', eTime: '12:00' }); await file(['badger'], 'Lunch'); const { a, b } = await two()
    await sort(); await save({ sTime: '09:00', eTime: '10:00' }); const onB = names(); await plan(a); expect(names()).toBe(onB); await plan(b); expect(names()).toBe(onB)
  })
})

describe('a published day', () => {
  it.each([['on B', false], ['with every plan passed while it was off', true]])('out with A; the meeting rejected and accepted again by Saber %s: on A at its time, the order waits, and it is Saber\'s though Hunter picks A', async (_, passed) => {
    const { a, b } = await aHasQ(false); await plan(a); await publish(); if (passed) await accept('x'); await plan(b); if (!passed) await accept('x'); await accept('g')
    as('hunter', 8); await plan(a); expect([names(), dayShownPendCount(FRI), said().map(l => [/order changed/i.test(`${l.where} ${l.what}`), l.who])]).toEqual(['Q REVIEW', 1, [[true, 'Saber']]])
  })
  it('meetings taken off and put back go to their times: two inputs stand the same way on every plan', async () => {
    plainDay(); as('saber', 7); await file(['pike']); await line('O'); await file(['badger'], 'Lunch'); const { a: b, b: a } = await two(); await cut('O'); await plan(b); await publish()   // out: REVIEW O LUNCH; the other plan without O
    await file(['pike'], 'Safety'); await accept('x', 'Lunch'); await accept('g', 'Lunch'); await accept('x'); await accept('g')
    const inputs = (s: string) => s.split(' ').filter(x => x !== 'O').join(' '), onB = names()
    await plan(a); expect(inputs(names())).toBe(inputs(onB)); await plan(b); expect(names()).toBe(onB)
  })
  it('an amendment taken back, the plans passed after: each as it was', async () => {
    const { a, b } = await aHasQ(false); await publish(); await line('O'); expect(await amend()).toBe(true); const onB = names(); await plan(a); const onA = names(); expect(await withdraw()).toBe(true)
    await plan(b); expect(names()).toBe(onB); await plan(a); expect(names()).toBe(onA)
  })
  it('an older version leaves a deleted meeting off, and so does a pick; what is round it stays (D4783; turned 1 Jan 27: the version brought its row back)', async () => {
    plainDay(); as('saber', 7); await file(['pike']); await line('Q'); await file(['badger'], 'Lunch'); const { a, b } = await two(); await publish(); const v0 = version()
    await remove(); expect(await amend()).toBe(true); await load(v0); expect(names()).toBe('Q LUNCH'); await plan(a); expect(names()).toBe('Q LUNCH'); await plan(b); expect(names()).toBe('Q LUNCH'); expect(dayShownPendCount(FRI)).toBe(0)
  })
  it.each([['on B', true], ['on A itself', false]])('re-timed away and back %s, the plans passed between: A is what went out, nothing waits', async (_, onB) => {
    const { a, b } = await aHasQ(false); await plan(a); await publish(); if (onB) await plan(b)
    await save({ sTime: '11:00', eTime: '12:00' }); for (const p of onB ? [a, b] : [b, a]) await plan(p)
    await save({ sTime: '09:00', eTime: '10:00' }); if (onB) await plan(a); expect([names(), dayShownPendCount(FRI), said()]).toEqual(['REVIEW Q', 0, []])
    await plan(b); expect(names()).toBe('REVIEW'); await plan(a); expect([names(), dayShownPendCount(FRI)]).toEqual(['REVIEW Q', 0])
  })
  it.each([
    ['rejected', () => accept('x')], ['re-timed', () => save({ sTime: '09:20' })], ['deleted', () => remove()], ['moved to Thursday', () => moveTo(3)], ['another filed', () => file(['badger'], 'Lunch')], ['given another person', () => save({}, 'Review', ['pike', 'bullet'])],
  ] as const)('%s by Saber on B; Hunter picks the plans round and round: Saber is named each time, and the count is one (D4780)', async (_, act) => {
    plainDay(); as('saber', 7); await file(['pike']); const { a, b } = await two(); const c = await copyPlan(); await plan(b); await publish()
    as('saber', 8); await act(); const was = [dayShownPendCount(FRI), said().map(l => `${l.where} ${l.what} ${l.who}`)]
    expect(said().every(l => l.who === 'Saber')).toBe(true)
    as('hunter', 9); for (const p of [a, c, b, c, a, b]) { await plan(p); expect([dayShownPendCount(FRI), said().map(l => `${l.where} ${l.what} ${l.who}`)]).toEqual(was) }
  })
  it('the day opens on the plan that is live, and a published version is never altered (D363)', async () => {
    const { b } = await aHasQ(false); await publish(); const { SCHED } = await import('../engine/publish'); const out = JSON.stringify((SCHED as any).orig[FRI]); await remove(); for (const p of plans().filter(x => x !== live())) await plan(p); await plan(b)
    expect(JSON.stringify((SCHED as any).orig[FRI])).toBe(out); expect(meeting()).toBeUndefined()
  })
})
