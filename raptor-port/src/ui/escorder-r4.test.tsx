// @vitest-environment jsdom
/* ONE ESCAPE, ONE THING: THE REST OF THE LEAVE WAR (D2112, D4258; round 15's redesign, stage R4 - the seven reads of 22 Dec 26, rows 9
   and 13, and the plan's two reads). The Legend, the red list, Move, the grade list, the grid's small boxes, the menus and what a
   window puts back first each heard Escape by themselves, before or beside the app's one order (ui/sheetfocus.ts). Now each stands
   in it, and what is drawn on the page itself is drawn over what he had up when it opened. Through the real app. */
import './escape'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { $, tid, app, doing, escape, goLeaveWar, guardTeardown, press, settle, typeIn } from '../test-support/msq-guard-testkit'
import { DAYSWIN, setDaysWin } from './pops'
import * as W from '../leavewar/state/store'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { vi.restoreAllMocks(); await guardTeardown() })

const pid = PID.ranger, day = '2026-07-20'
const calendar = () => doing(() => setDaysWin('2026-07-01'))
const first = (sel: string) => document.querySelector<HTMLElement>(sel)
const seen = (el: HTMLElement | null) => !!el && !el.closest('[hidden], .page:not(.on)')

async function drag() {
  await doing(() => { expect(W.setCell(pid, day, 'LL', { remarks: 'Trip' })).toBe(true) })
  const a = tid(`cell-${pid}-${day}`)!, b = tid(`cell-${pid}-2026-07-21`)!
  ;(document as any).elementFromPoint = () => b
  await act(async () => {
    const p = { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }
    a.dispatchEvent(new PointerEvent('pointerdown', p))
    window.dispatchEvent(new PointerEvent('pointermove', { ...p, clientX: 40 }))
    window.dispatchEvent(new PointerEvent('pointerup', p))
    await new Promise(r => setTimeout(r, 2))
  })
  await settle()
  ;(document as any).elementFromPoint = () => null
  expect(tid('select-sheet'), 'the premise: Selected days is open').not.toBeNull()
}
const balances = () => press(tid('lw-tab-balances'), 'Balances')

/* EVERYTHING ON THE LEAVE WAR ESCAPE CLOSES BESIDE ITS WINDOWS: how it opens, and what is on the page while it is up. `page`: drawn on
   the page itself, so its layer is its own; the rest are drawn inside a window, or in the grid. */
interface Pop { name: string; open: () => Promise<void>; box: () => HTMLElement | null; ready?: () => Promise<void>; page?: true; /** the keys leaving it end it, so nothing can open over it */ alone?: true }
const redDays = () => doing(() => { expect(W.saveManningRule({ id: 'tp', label: 'Pilots', count: { kind: 'people', filter: { seats: ['pilot'] } }, threshold: { amber: 999, red: 998 } })).toBe(true) })
const qualGroup = () => doing(() => { W.addGroup({ id: 'q:scDay', kind: 'qual', k: 'scDay' }) })
const POPS: Pop[] = [
  { name: 'the Legend', page: true, open: () => press(tid('legend-open'), 'Legend'), box: () => tid('legend') },
  { name: 'the red list', page: true, ready: redDays, open: () => press(tid('undermanned'), 'N red'), box: () => tid('undermanned-list') },
  { name: 'the grade list', page: true, ready: balances, open: () => press(first('button[data-testid^="bal-grade-"]'), 'a grade box'), box: () => tid('bal-grade-list') },
  { name: 'an event\'s box', page: true, ready: () => doing(() => { W.setDayEvent(day, 0, 'Exercise') }), open: () => press(tid(`event-0-${day}`), 'the event'), box: () => first('.evpeek') },
  { name: 'an Available figure\'s working', page: true, open: () => press(tid(`avail-p-${day}`), 'the figure'), box: () => tid('fly-working') },
  { name: 'a name\'s qualifications', page: true, ready: qualGroup, open: () => press(first('.lw-chip.has-quals'), 'a chip'), box: () => tid('qualpop') },
  { name: 'Pick dates…', ready: () => press(tid('lw-tab-approvals'), 'Approvals'), open: () => press(tid('appr-pick'), 'Pick dates…'), box: () => first('.appr-card .dcal, [data-testid="appr-range-picker"], .appr-pick') },
  { name: 'Move', open: async () => { await drag(); await press(tid('sel-move'), 'Move') }, box: () => tid('move-banner') },
  { name: 'the ⋯ menu', ready: drag, open: () => press(tid('sel-more'), '⋯'), box: () => tid('sel-more-menu') },
  {
    name: 'a group\'s colours', ready: async () => { await press(tid('settings-open'), 'the gear') },
    open: () => press(tid('gadd-q:scDay'), '+ SC DAY'), box: () => first('.set-palette:not(.closing)'),
  },
  {
    name: 'exact days', ready: () => press([...document.querySelectorAll('#page-leavewar button')].find(b => /bidding/i.test(b.textContent || '')) ?? null, 'the open dates'),
    open: () => press(tid('od-more'), 'exact days'), box: () => tid('od-cancel'),
  },
  {
    name: 'a new grade not typed in', ready: async () => { await balances(); await press(tid('bal-grades'), 'Grades…') },
    open: async () => { await press(tid('grade-add'), 'a new grade'); await act(async () => { tid('grade-draft-name')!.focus() }) }, box: () => tid('grade-draft'), alone: true,
  },
]
const start = async (p: Pop) => { await app('hunter'); await goLeaveWar(); await p.ready?.() }

describe.each(POPS)('$name and the Calendar', p => {
  it.skipIf(p.alone)('the Calendar opened over it: Escape closes the Calendar alone, then it', async () => {
    await start(p); await p.open()
    expect(!!p.box(), 'the premise: it is up').toBe(true)
    await calendar()
    await escape()
    expect([!!DAYSWIN, !!p.box()]).toEqual([false, true])
    await escape()
    expect(!!p.box()).toBe(false)
  })
  it('it opened over the Calendar: Escape closes it alone, then the Calendar', async () => {
    await start(p); await calendar(); await p.open()
    expect([!!DAYSWIN, !!p.box()], 'the premise: both are up').toEqual([true, true])
    await escape()
    expect([!!DAYSWIN, !!p.box()]).toEqual([true, false])
  })
})

/* ROW 14 for what is drawn on the page itself: its own layer (61 or 70) is under every window of the app's */
describe.each(POPS.filter(p => p.page))('$name is drawn where Escape finds it', p => {
  const layer = (el: HTMLElement) => Number(el.style.zIndex) || (el.matches('.floatwin') ? (el.classList.contains('front') ? 411 : 410) : el.matches('.bidsheet') ? 80 : 70)
  it('opened over the Calendar, over it; the Calendar opened over it, under it; alone, on its own layer', async () => {
    await start(p); await calendar(); await p.open()
    expect(layer(p.box()!)).toBeGreaterThan(layer(tid('win-days')!))
    const shade = first('.umscrim')
    if (shade) { expect(layer(shade)).toBeLessThanOrEqual(layer(p.box()!)); expect(layer(shade)).toBeGreaterThan(layer(tid('win-days')!)) }
    await doing(() => setDaysWin(null))
    expect(p.box()!.style.zIndex, 'nothing under it any more').toBe('')
    await calendar()
    expect(layer(p.box()!)).toBeLessThan(layer(tid('win-days')!))
  })
})

describe('over the Leave War\'s own windows', () => {
  it('the Legend over Selected days stands over it, and Escape closes the Legend alone', async () => {
    await app('hunter'); await goLeaveWar(); await drag()
    await press(tid('legend-open'), 'Legend')
    expect(Number(tid('legend')!.style.zIndex)).toBeGreaterThan(80)
    await escape()
    expect([!!tid('legend'), !!tid('select-sheet')]).toEqual([false, true])
  })
  it('the grade list with Selected days behind the tab: Escape closes the list he sees', async () => {
    await app('hunter'); await goLeaveWar(); await drag(); await balances()
    await press(first('button[data-testid^="bal-grade-"]'), 'a grade box')
    await escape()
    expect([!!tid('bal-grade-list'), !!tid('select-sheet')]).toEqual([false, true])
  })
  it('Move, then the settings window: the window first, the move kept', async () => {
    await app('hunter'); await goLeaveWar(); await drag(); await press(tid('sel-move'), 'Move')
    await press(tid('settings-open'), 'the gear')
    await escape()
    expect([!!tid('settings-sheet'), !!tid('move-banner')]).toEqual([false, true])
  })
})

describe('the squadron list opened over it', () => {
  const list = () => !!$('#sqnMenu .sqm-row')
  it.each(POPS.filter(p => ['the Legend', 'Move', 'exact days'].includes(p.name)))('$name stays, the list closes', async p => {
    await start(p); await p.open()
    await press($('#sqnMenuBtn'), 'the squadron button')
    expect([list(), !!p.box()], 'the premise: both are up').toEqual([true, true])
    await escape()
    expect([list(), !!p.box()]).toEqual([false, true])
  })
})

describe('left up behind another page', () => {
  it('the Legend neither closes unseen nor deadens the Calendar; back on the grid it answers', async () => {
    await app('hunter'); await goLeaveWar(); await press(tid('legend-open'), 'Legend')
    await press($('a[data-page="help"]'), 'Help'); await calendar()
    await escape()
    expect([!!DAYSWIN, !!tid('legend'), seen(tid('legend'))]).toEqual([false, true, false])
    await escape()
    expect(!!tid('legend'), 'a press on Help').toBe(true)
    await doing(() => {}); await goLeaveWar()
    await escape()
    expect(!!tid('legend')).toBe(false)
  })
})

describe('a window puts back what he typed first, and only while it is the one in front', () => {
  const figure = () => tid('person-window')!.querySelector<HTMLInputElement>('input:not([type=checkbox])')!
  it('a man\'s window: the figure, then the window', async () => {
    await app('hunter'); await goLeaveWar(); await balances()
    await press(first('[data-testid^="bal-name-"]'), 'a name')
    const was = figure().value
    await act(async () => { figure().focus(); fireEvent.change(figure(), { target: { value: '7' } }) })
    await escape()
    expect([figure().value, !!tid('person-window')]).toEqual([was, true])
    await escape()
    expect(!!tid('person-window')).toBe(false)
  })
  it('the Grades window: a new grade half typed is put away, then the window closes', async () => {
    await app('hunter'); await goLeaveWar(); await balances(); await press(tid('bal-grades'), 'Grades…')
    await press(tid('grade-add'), 'a new grade')
    await act(async () => { tid('grade-draft-name')!.focus() })
    await typeIn('[data-testid="grade-draft-name"]', 'Cadet')
    const had = W.liveGrades().map(g => g.name)
    await escape()
    expect([!!tid('grade-draft'), !!tid('grades-sheet')]).toEqual([false, true])
    // put away, not added: the keys leaving the row used to save what he had just cancelled
    expect(W.liveGrades().map(g => g.name)).toEqual(had)
    // and the next new grade is still added as he leaves its row
    await press(tid('grade-add'), 'a new grade')
    await typeIn('[data-testid="grade-draft-name"]', 'Cadet')
    await act(async () => { tid('grade-draft-name')!.focus(); tid('grade-add')!.focus() })
    expect(W.liveGrades().map(g => g.name)).toEqual([...had, 'Cadet'])
    await escape()
    expect(!!tid('grades-sheet')).toBe(false)
  })
  it('exact days: put away, then the window closes', async () => {
    const p = POPS.find(x => x.name === 'exact days')!
    await start(p); await p.open()
    await escape()
    expect([!!p.box(), !!tid('open-dates')]).toEqual([false, true])
    await escape()
    expect(!!tid('open-dates')).toBe(false)
  })
})
