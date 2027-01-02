// @vitest-environment jsdom
/* A DAY TEMPLATE NEVER CHANGES THE ORDER OF THE DAY'S INPUTS (owner, D5001, 2 Jan 27: "Ok let's go with no"). Its own lines keep the order
   they were saved in, the inputs keep theirs, and the two are fitted together by time (engine/order.ts fitInputs). Until then a template sent
   every input to its time, so a pick of the day's other plan showed two meetings nobody had moved the other way round.
   A typed line is written here with a full stop after its name; an input without one; one on the Common Programme with a star. */
import { beforeEach, describe, expect, it } from 'vitest'
import { onCommon } from '../engine/grouprows'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { as, copyPlan, FRI, friday, live, load, meeting, plainDay, plan, publish, said, save, settle, two, type, useFriday, version } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan } from '../engine/drafts'
import { weekDates } from '../engine/editlog'
import { INPUTS } from '../engine/inputs'
import { drawnGround, timesAstray } from '../engine/order'
import { CURWEEK } from '../engine/waves'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { setStoredRowProbe } from '../state/perms'
import { loadWeek } from '../state/store'
import { setBoardDay, setPage } from '../state/view'
import { Whiteboard } from '../storage/whiteboard'
import { globalRedo, globalUndo } from '../undo/timeline'
import { pickDayTpl } from './board'
import { commitInput, draftOf } from './inputedit'

useMsqWorld(); useFriday()
const rows = (d: any = friday()) => drawnGround(d).map(x => x.row.prog + (x.row.src ? '' : '.')).join(' ')
const stored = () => (friday().ground as any[]).map(g => g.prog + (g.src ? (onCommon(g) ? '*' : '') : '.')).join(' ')
const at = (p: string) => friday().ground.findIndex((g: any) => g.prog === p)
const look = (id: string) => rows(dayFromPlan(FRI, dayDrafts(FRI).find((x: any) => String(x.id) === id)!.d, { id }).day)
const board = () => { setPage('editsched'); setBoardDay(FRI) }
const drag = async (p: string, q: string) => { arrow(`mv:g.${FRI}.${at(p)}`, `mv:g.${FRI}.${at(q)}`); await settle() }
const sort = async () => { press({ sortsec: `g.${FRI}` }); await settle() }
const undo = async () => { globalUndo(); await settle() }, redo = async () => { globalRedo(); await settle() }
const line = async (p: string, t: string | null) => {
  press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1
  await type(`gr:${FRI}.${i}.prog`, p); if (t) { await type(`gr:${FRI}.${i}.str`, t); await type(`gr:${FRI}.${i}.end`, '16:00') }
}
const clear = async () => { while (friday().ground.some((g: any) => !g.src)) { press({ grdel: `${FRI}.${friday().ground.findIndex((g: any) => !g.src)}` }); await settle() } }
const end = (t: string) => `${String(+t.slice(0, 2) + 1).padStart(2, '0')}:${t.slice(3)}`
const retime = (t: string, title = 'Review') => save({ allday: false, sTime: t, eTime: end(t) }, title)
const fileAt = async (who: string[], title: string, t: string | null) => {
  const s = t ? +t.slice(0, 2) * 60 + +t.slice(3) : 0, day = weekDates(CURWEEK)[FRI]!
  const draft = draftOf({ person: who[0], type: 'Meeting', title, date: 'Jul 17', yr: 2026, allday: !t, s, e: s + 60, remarks: '' })
  expect(commitInput(null, { ...draft, start: day, end: day } as any, who)).toBe(true); await settle()
}
const again = async () => { const v = String(CURWEEK); loadWeek('20/07/2026'); await settle(); loadWeek(v); await settle() }
/** a template of these lines, saved off the day, which is then cleared of them */
const template = async (...lines: [string, string | null][]) => { for (const [p, t] of lines) await line(p, t); const id = addDayTpl(FRI, 'T' + DAYTPL_CFG.length)!.id; await clear(); return id }
const put = async (t: string) => { expect(pickDayTpl(FRI, t)).toBe('applied'); await settle() }
/** REVIEW above LUNCH, then given 13:00: out of time order, by his own rule (D4882) */
const reviewLate = async () => { await fileAt(['pike'], 'Review', '11:00'); await fileAt(['badger'], 'Lunch', '12:00'); await retime('13:00'); expect(rows()).toMatch(/REVIEW.*LUNCH/) }
beforeEach(async () => { plainDay(); friday().ground = []; as('saber', 7); DAYTPL_CFG.splice(0); await settle() })

describe('his example: REVIEW 13:00 stays above LUNCH 12:00', () => {
  it.each([['no line saved between', false], ['the day saved between', true]])('%s: through a reload, a new time, Undo and Redo; Auto sort puts them right', async (_n, saved) => {
    await line('BRIEF', '10:00'); await line('DEBRIEF', '14:00'); const t = addDayTpl(FRI, 'Usual')!.id
    await reviewLate(); if (saved) await type(`gr:${FRI}.${at('BRIEF')}.rmks`, 'x')
    const LIST = 'BRIEF. REVIEW LUNCH DEBRIEF.'
    await put(t); expect(rows()).toBe(LIST); expect(timesAstray(friday()), 'the Auto sort button asks').toBe(true)
    await again(); expect(rows(), 'reload').toBe(LIST)
    await retime('09:00', 'Lunch'); expect(rows(), 'a new time').toBe(LIST); await again(); expect(rows()).toBe(LIST)
    await undo(); await undo(); expect(rows(), 'the template undone').toBe(LIST); await redo(); expect(rows(), 'redone').toBe(LIST)
    await sort(); expect(rows()).toBe('BRIEF. LUNCH REVIEW DEBRIEF.'); expect(timesAstray(friday())).toBe(false)
  })
  it('filed by a member, whose filing saves no day', async () => {
    const t = await template(['BRIEF', '10:00'], ['DEBRIEF', '14:00'])
    signInAs('ranger'); await fileAt([PID.ranger], 'Yarn', '11:00'); await fileAt([PID.ranger], 'Lunch', '12:00'); await retime('13:00', 'Yarn')
    as('saber', 9); board(); await settle(); expect(rows()).toBe('YARN LUNCH')
    const LIST = 'BRIEF. YARN LUNCH DEBRIEF.'
    await put(t); expect(rows()).toBe(LIST); await again(); expect(rows()).toBe(LIST)
    signInAs('ranger'); await retime('08:00', 'Lunch'); as('saber', 10); board(); await settle(); expect(rows()).toBe(LIST); await again(); expect(rows()).toBe(LIST)
  })
  it('opened again from what is stored; and a template writes no input', async () => {
    const wb = new Whiteboard(); wireRows(wb); writeSeedRows(wb)
    try {
      const t = await template(['BRIEF', '10:00'], ['DEBRIEF', '14:00']); await reviewLate(); const was = JSON.stringify(INPUTS)
      await put(t); expect(JSON.stringify(INPUTS)).toBe(was)
      for (const x of ['13:00', '09:00']) { await retime(x, 'Lunch'); hydrate(wb); await settle(); expect(rows(), x).toBe('BRIEF. REVIEW LUNCH DEBRIEF.') }
    } finally { setStoredRowProbe(null) }
  })
  it('a dragged one too', async () => {
    const t = await template(['BRIEF', '10:00']); await fileAt(['pike'], 'Review', '11:00'); await fileAt(['badger'], 'Lunch', '12:00')
    await drag('LUNCH', 'REVIEW'); expect(rows()).toBe('LUNCH REVIEW'); await put(t); expect(rows()).toBe('BRIEF. LUNCH REVIEW')
  })
})

describe('how the two are fitted', () => {
  it('both in time order: in time order, as Auto sort would have it', async () => {
    const t = await template(['BRIEF', '10:00'], ['DEBRIEF', '14:00']); await fileAt(['pike'], 'Early', '08:00'); await fileAt(['badger'], 'Lunch', '12:00'); await fileAt(['pike'], 'Late', '15:00')
    await put(t); expect(rows()).toBe('EARLY BRIEF. LUNCH DEBRIEF. LATE'); await sort(); expect(rows()).toBe('EARLY BRIEF. LUNCH DEBRIEF. LATE')
  })
  it('a line with no time goes in with the next line under it, in its own list, that has one; with none under it, at the foot', async () => {
    const t = await template(['STORES', null], ['BRIEF', '10:00'], ['NOTE', null], ['DEBRIEF', '14:00'], ['TIDY', null])
    await fileAt(['pike'], 'Review', '09:00'); await fileAt(['badger'], 'Lunch', '12:00'); await fileAt(['pike'], 'Allday', null)
    await put(t); expect(rows()).toBe('REVIEW STORES. BRIEF. LUNCH NOTE. DEBRIEF. TIDY. ALLDAY'); expect(timesAstray(friday())).toBe(false)
  })
  it('an all-day meeting above a timed one stays above it', async () => {
    const t = await template(['BRIEF', '10:00'], ['DEBRIEF', '14:00']); await fileAt(['pike'], 'Allday', '08:00'); await fileAt(['badger'], 'Lunch', '12:00'); await save({ allday: true }, 'Allday')
    expect(rows()).toBe('ALLDAY LUNCH'); await put(t); expect(rows()).toBe('BRIEF. ALLDAY LUNCH DEBRIEF.')
  })
  it('at one start the template\'s line stands above the meeting (D4882)', async () => {
    const t = await template(['BRIEF', '10:00']); await fileAt(['pike'], 'Same', '10:00'); await put(t); expect(rows()).toBe('BRIEF. SAME')
  })
  it('a late meeting holds back those under it', async () => {
    const t = await template(['SAFETY', '12:30']); await reviewLate(); await put(t); expect(rows()).toBe('SAFETY. REVIEW LUNCH')
  })
  it('a template saved out of time order keeps its own order', async () => {
    const t = await template(['DEBRIEF', '14:00'], ['BRIEF', '10:00']); await fileAt(['pike'], 'Lunch', '12:00'); await put(t); expect(rows()).toBe('LUNCH DEBRIEF. BRIEF.')
  })
  it('a template with no ground line; a day with no meeting', async () => {
    const none = await template(), t = await template(['DEBRIEF', '14:00'], ['BRIEF', '10:00'])
    await put(t); expect(rows()).toBe('DEBRIEF. BRIEF.'); await reviewLate(); await put(none); expect(rows()).toBe('REVIEW LUNCH')
  })
  it('one for ALL AVAIL stays on the Common Programme, and comes to its time once it is for a named man', async () => {
    const t = await template(['BRIEF', '10:00']); await fileAt(['allavail'], 'Safety', '09:00'); await fileAt(['pike'], 'Review', '11:00'); await fileAt(['allavail'], 'Early', '07:00')
    const common = stored().split(' ').filter(x => x.endsWith('*')); expect(common).toHaveLength(2)
    await put(t); expect(rows()).toBe('BRIEF. REVIEW'); expect(stored()).toBe(['BRIEF.', 'REVIEW', ...common].join(' '))
    await save({}, 'Safety', ['pike']); expect(rows()).toBe('SAFETY BRIEF. REVIEW')
  })
})

describe('the day\'s other plans, versions and a second template', () => {
  it('a plan picked after the other took a template: nobody\'s meetings are turned round (the third walk, D5000)', async () => {
    await line('BRIEF', '10:00'); await line('DEBRIEF', '14:00'); const t = addDayTpl(FRI, 'Usual')!.id; await reviewLate()
    const { a, b } = await two(), LIST = 'BRIEF. REVIEW LUNCH DEBRIEF.'; expect(live()).toBe(b)
    await put(t); expect([rows(), look(a)]).toEqual([LIST, LIST])
    await publish(); await plan(a); expect([rows(), look(b)]).toEqual([LIST, LIST])
    expect(said().filter((l: any) => /order/i.test(`${l.where} ${l.what}`)), '"Order changed"').toEqual([])
    await plan(b); expect(rows()).toBe(LIST); const c = await copyPlan(); expect([rows(), look(b)]).toEqual([LIST, LIST]); await plan(a); await plan(c); expect(rows()).toBe(LIST)
  })
  it('a meeting filed while the template\'s plan is put aside stands there as the look showed', async () => {
    await line('BRIEF', '10:00'); await line('DEBRIEF', '14:00'); const t = addDayTpl(FRI, 'Usual')!.id
    const { a, b } = await two(); await reviewLate(); await put(t); await plan(a)
    await fileAt(['pike'], 'Drill', '12:30'); const seen = look(b); await retime('09:00', 'Drill'); expect(look(b)).toBe(seen)
    await plan(b); expect(rows()).toBe(seen); expect(rows().replace(' DRILL', '')).toBe('BRIEF. REVIEW LUNCH DEBRIEF.')
  })
  it('a second template, the first again, Undo and Redo', async () => {
    const t = await template(['BRIEF', '10:00'], ['DEBRIEF', '14:00']), u = await template(['STORES', '08:00'], ['TEA', '12:30']); await reviewLate()
    const ONE = 'BRIEF. REVIEW LUNCH DEBRIEF.', TWO = 'STORES. TEA. REVIEW LUNCH'
    await put(t); expect(rows()).toBe(ONE); await put(u); expect(rows()).toBe(TWO); await put(t); expect(rows()).toBe(ONE)
    await undo(); expect(rows()).toBe(TWO); await redo(); expect(rows()).toBe(ONE)
  })
  it('out, dragged, and the version that is out loaded: its own order', async () => {
    const t = await template(['BRIEF', '10:00'], ['DEBRIEF', '14:00']); await reviewLate(); await put(t); await publish(); const v = version()
    await drag('LUNCH', 'REVIEW'); expect(rows()).toBe('BRIEF. LUNCH REVIEW DEBRIEF.'); await load(v); expect(rows()).toBe('BRIEF. REVIEW LUNCH DEBRIEF.')
  })
})
