// @vitest-environment jsdom
/* D4882, D4785. An input that was off the day comes to its time, on every plan; no place is kept for it.
   Each plan has its own sheet when it is parked. Exercise the real commands. */
import { beforeEach, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, file, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, save, settle, two, type, useFriday, version } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { dayDrafts, dayFromPlan, draftDelete } from '../engine/drafts'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { drawnGround } from '../engine/order'
import { daySnapOf } from '../engine/publish'
import { CURWEEK } from '../engine/waves'
import { Whiteboard } from '../storage/whiteboard'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { setStoredRowProbe } from '../state/perms'
import { HIST, histInit } from '../state/history'
import { SCHED_TYPES, schedWriteValue } from '../state/sched-commit'
import { loadWeek } from '../state/store'
import { _timelineEntries, globalRedo, globalUndo } from '../undo/timeline'
import { pickDayTpl } from './board'

useMsqWorld(); useFriday()
const rows = (day = friday()) => drawnGround(day).map(x => x.row.prog).join(' ')
const at = (name: string) => friday().ground.findIndex((g: any) => g.prog === name)
const look = (p: string) => rows(dayFromPlan(FRI, dayDrafts(FRI).find((x: any) => x.id === p)!.d).day)
const late = () => save({ sTime: '14:00', eTime: '15:00' })
const away = () => moveTo(FRI - 1), back = () => moveTo(FRI)
const undo = async () => { globalUndo(); await settle() }, redo = async () => { globalRedo(); await settle() }
const reload = async () => { const w = CURWEEK; loadWeek('20/07/2026'); await settle(); loadWeek(w); await settle() }
const drag = async () => { arrow('mv:g.' + FRI + '.' + at('BRIEF'), 'mv:g.' + FRI + '.' + at('STORES')); await settle() }
const sort = async () => { press({ sortsec: 'g.' + FRI }); await settle() }
const state = () => JSON.parse(JSON.stringify({ live: live(), plans: plans(), ground: friday().ground, input: meeting() }))
const reversible = async (run: () => Promise<unknown>) => {
  const before = state()
  await run()
  const after = state()
  expect(after).not.toEqual(before)
  await undo(); expect(state()).toEqual(before)
  await redo(); expect(state()).toEqual(after)
}
const middle = 'STORES REVIEW BRIEF', bottom = 'STORES BRIEF REVIEW'
beforeEach(async () => {
  plainDay(); friday().ground = []; as('saber', 7); DAYTPL_CFG.splice(0)
  for (const [title, start] of [['STORES', '08:00'], ['BRIEF', '10:00']] as const) {
    press({ gradd: String(FRI) }); await settle()
    const key = 'gr:' + FRI + '.' + (friday().ground.length - 1)
    await type(key + '.prog', title); await type(key + '.str', start); await type(key + '.end', '16:00')
  }
})

it('the row’s own ✕, one global Undo and one Redo restore the row and the input whole', async () => {
  await file(['pike']); await late()
  const n = _timelineEntries().length
  await reversible(async () => {
    press({ grdel: FRI + '.' + at('REVIEW') }); await settle()
    expect(_timelineEntries()).toHaveLength(n + 1)
    expect([rows(), meeting().acc]).toEqual(['STORES BRIEF', 'r'])
  })
})
it('the same ✕ leaves just one complete snapshot in HIST too', async () => {
  await file(['pike']); await late(); histInit()
  const ix = HIST.ix
  press({ grdel: FRI + '.' + at('REVIEW') }); await settle()
  expect(HIST.ix).toBe(ix + 1)
  const last = JSON.parse(HIST.stack[HIST.ix])
  expect(last.i.find((r: any) => r.iid === meeting().iid)).toEqual(meeting())
  expect(last.d[FRI].ground).toEqual(friday().ground)
})

it.each(['x', 'g'] as const)('the %s button on the input also leaves one whole filing in each history', async dest => {
  await file(['pike']); await late()
  if (dest === 'g') expect(await accept('x')).toBe(true)
  histInit()
  const n = _timelineEntries().length
  expect(await accept(dest)).toBe(true)
  expect(_timelineEntries()).toHaveLength(n + 1)
  expect(HIST.ix).toBe(1)
  expect(JSON.parse(HIST.stack[1]).i.find((r: any) => r.iid === meeting().iid)).toEqual(meeting())
})

it('issue and amendment keep the input’s words and hours but no working placements', async () => {
  await file(['pike']); await away(); await back()
  const check = () => {
    const r = meeting(), frozen = daySnapOf(FRI, version()).inp[r.iid]
    expect(frozen).toMatchObject({ title: 'Review', s: r.s })
    expect(frozen).not.toHaveProperty('came')
  }
  await publish(); check(); await late(); expect(await amend()).toBe(true); check()
})

it('three plans: a look writes nothing; back on A it is at its time on each; rejected, given a new time and accepted on B, at the new time on each', async () => {
  const { a, b } = await two()
  await file(['pike']); await away()
  const was = state()
  expect(look(a)).toBe('STORES BRIEF'); expect(state()).toEqual(was)
  const c = await copyPlan()
  await plan(a); await reversible(back)
  expect([look(b), look(c)]).toEqual([middle, middle])
  await reversible(() => plan(c)); await reversible(() => plan(b))
  await late(); expect(rows()).toBe(middle); await accept('x')
  await drag(); await reversible(sort); await reload()
  await accept('g'); expect(rows()).toBe(bottom)
  expect([look(a), look(c)]).toEqual([bottom, bottom])
})

it('three plans: back on A, given 14:00, made ALL AVAIL, named on C, rejected and sorted on B: at 14:00 on each', async () => {
  await file(['pike']); const { a, b } = await two(); const c = await copyPlan()
  await plan(b); await away(); await plan(a); await back(); await late()
  await save({}, 'Review', ['allavail']); await plan(c); await save({}, 'Review', ['pike'])
  await plan(b); await accept('x'); await drag(); await sort(); await accept('g')
  expect(rows()).toBe(bottom)
  expect([look(a), look(c)]).toEqual([bottom, bottom])
})

it('copied while it was away, back, given 14:00, the other plan deleted, then away and back a second time: at 14:00', async () => {
  await file(['pike']); await away(); await reversible(copyPlan)
  const other = plans().find(x => x !== live())!
  await back(); await late(); expect(rows()).toBe(middle)
  await reversible(async () => {
    expect(schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(FRI, other))).toBe(true); await settle()
  })
  expect(rows()).toBe(middle); await away(); await reload()
  await back(); expect(rows()).toBe(bottom)
})

it.each(['unnamed', 'third'])('a new sheet reusing a deleted %s plan name: the meeting comes there at the time it has', async kind => {
  // The plan that gets copied never held Review. Its copy must take a first arrival at its new time.
  if (kind === 'third') await two()
  if (kind === 'unnamed') {
    await file(['pike']); await away()
    const { a, b } = await two()
    // A and B are both copies of the old live sheet. Replace B, then discard A.
    const tpl = addDayTpl(FRI, 'Clean')!.id
    expect(pickDayTpl(FRI, tpl)).toBe('applied'); await settle()
    expect(live()).toBe(b)
    expect(schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(FRI, a))).toBe(true); await settle()
  } else {
    const b = live(), old = await copyPlan()
    await file(['pike']); await away(); await plan(b)
    expect(schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(FRI, old))).toBe(true); await settle()
    await copyPlan()
  }
  await late(); await back(); expect(rows()).toBe(bottom)
})
it('after the detour a version replaces the day, through Undo, Redo and reopening', async () => {
  await publish(); const original = version()
  const { a, b } = await two(); await file(['pike']); await away(); await plan(a); await back()
  await plan(b); await late(); await reversible(() => load(original)); await reload()
  expect(rows()).toBe(bottom)
})

it('away and given a new time, the week changed, a template put on: back at the new time', async () => {
  const tpl = addDayTpl(FRI, 'Usual')!.id
  await file(['pike']); await away(); await late(); await reload()
  await reversible(async () => { expect(pickDayTpl(FRI, tpl)).toBe('applied'); await settle() })
  await reload(); await back(); expect(rows()).toBe(bottom)
})

it.each([false, true])('the last typed line it stood by is deleted and two lines typed: at its time between them, pair %s', async pair => {
  const drop = async (title: string) => { press({ grdel: FRI + '.' + at(title) }); await settle() }
  await drop('BRIEF'); await file(['pike'])
  if (pair) await file(['badger'], 'Lunch')
  await away(); if (pair) await moveTo(FRI - 1, 'Lunch')
  await drop('STORES')
  for (const [title, start] of [['FOD', '08:00'], ['KIT', '10:00']] as const) {
    press({ gradd: String(FRI) }); await settle()
    const key = 'gr:' + FRI + '.' + (friday().ground.length - 1)
    await type(key + '.prog', title); await type(key + '.str', start)
  }
  await back(); if (pair) await moveTo(FRI, 'Lunch')
  expect(rows()).toBe(pair ? 'FOD REVIEW LUNCH KIT' : 'FOD REVIEW KIT')
})

it('away and back at 09:00, given 14:00, away and back again, the day saved between: at 14:00', async () => {
  await file(['pike']); await away(); await type('gr:' + FRI + '.0.rmks', 'STORE 2')
  await back(); expect(rows()).toBe(middle); await late(); expect(rows()).toBe(middle); await away()
  await reload()
  await back(); expect(rows()).toBe(bottom)
})

it('out at 09:00, given 14:00, away, a plan copied, back: at 14:00', async () => {
  await file(['pike']); await publish(); await late()
  expect(rows()).toBe(middle); await away()
  await reversible(copyPlan); await back()
  expect(rows()).toBe(bottom)
})

it('away, the list sorted and saved, reloaded from storage, moved back while another week is open: at the time it has, through Undo and Redo, and a later time moves nothing', async () => {
  const wb = new Whiteboard(), here = CURWEEK
  wireRows(wb); writeSeedRows(wb)
  try {
    await two(); await file(['pike']); await away(); await late()
    /* (whether it reads as accepted is worked out as its day's week is opened, never stored) */
    const whole = () => { const { acc: _, ...r } = JSON.parse(JSON.stringify(meeting())); return r }, old = whole()
    await drag(); await sort(); expect(rows()).toBe('STORES BRIEF')
    loadWeek('20/07/2026'); await settle()
    hydrate(wb)
    expect(whole()).toEqual(old)
    await save({ start: '2026-07-17', end: '2026-07-17' })
    const where = whole()
    await undo(); expect(whole()).toEqual(old)
    await redo(); expect(whole()).toEqual(where)
    await save({ sTime: '07:00', eTime: '08:00' })
    loadWeek(here); await settle()
    expect(rows()).toBe(bottom)
  } finally {
    setStoredRowProbe(null)
    if (CURWEEK !== here) { loadWeek(here); await settle() }
  }
})
