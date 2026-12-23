// @vitest-environment jsdom
/* ONE ESCAPE, ONE THING: THE NEWEST HE CAN SEE (D2112, D4258; round 15's redesign, stage R3 - the seven reads of 22 Dec 26, rows 4
   and 14, and the plan's two reads). The Leave War's windows, the app's floating windows and everything else Escape closes stand
   in one order (ui/sheetfocus.ts): the keys and the eye both read it. Through the real app. Its pair for the other pages:
   escorder-pages.test.tsx. */
import './escape'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { $, tid, app, doing, escape, goLeaveWar, guardTeardown, press, settle, typeIn } from '../test-support/msq-guard-testkit'
import { DAYSWIN, OILLIST, setDaysWin, setOilList } from './pops'
import { openDayPanel } from '../leavewar/ui/daypanelopen'
import { standsAt } from './layers'
import * as W from '../leavewar/state/store'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { vi.restoreAllMocks(); await guardTeardown() })

const pid = PID.ranger, day = '2026-07-20'
const saved = () => (W.recordsAt(pid, day)[0] as { remarks?: string } | undefined)?.remarks
const calendar = () => doing(() => setDaysWin('2026-07-01'))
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
  await typeIn('[data-testid="sel-remarks"]', 'Private')
}
const figure = () => tid('balances-page')?.querySelector<HTMLInputElement>('input:not([type=checkbox]):not([type=search]):not([disabled])') ?? null
const focus = async (el: HTMLElement | null) => {
  expect(el, 'the box').toBeTruthy()
  await act(async () => { el!.focus() })
  expect(document.activeElement).toBe(el)
}

describe('row 4: the keys on a picker of the page behind', () => {
  it('Selected days, then the Calendar: the Calendar closes, the window and his words stay; then the window', async () => {
    await app('hunter'); await goLeaveWar(); await drag(); await calendar()
    await focus([...document.querySelectorAll<HTMLElement>('#page-leavewar select')].find(n => !n.closest('.bidsheet, .floatwin, [hidden]')) ?? null)
    const up = () => [!!tid('select-sheet'), !!DAYSWIN, saved()]
    await escape()
    expect(up()).toEqual([true, false, 'Trip'])
    await escape()
    expect(up()).toEqual([false, false, 'Private'])
  })
})

describe('a window out of sight is passed over, never answering and never forgotten', () => {
  for (const [name, go] of [
    ['the Balances tab', () => press(tid('lw-tab-balances'), 'Balances')],
    ['the Help page', () => press($('a[data-page="help"]'), 'Help')],
  ] as const) it(`the Calendar, the war's day window over it, then ${name}: Escape closes the Calendar he sees`, async () => {
    await app('hunter'); await goLeaveWar(); await calendar()
    await doing(() => { openDayPanel(day) })
    expect([!!tid('win-days'), !!tid('win-lwday')]).toEqual([true, true])
    await go()
    await escape()
    expect(!!tid('win-days'), 'one press').toBe(false)
  })
  it('…and back on the grid the day window answers again', async () => {
    await app('hunter'); await goLeaveWar()
    await doing(() => { openDayPanel(day) })
    await press(tid('lw-tab-balances'), 'Balances')
    const there = !!tid('win-lwday')
    await escape()
    await press(tid('lw-tab-leave') ?? tid('lw-tab-grid') ?? $('[data-testid^="lw-tab-"]'), 'the grid')
    expect(!!tid('win-lwday'), 'an Escape on Balances did not close it unseen').toBe(there)
    await escape()
    expect(!!tid('win-lwday')).toBe(false)
  })
})

describe('a box he can type in, on the page behind', () => {
  it('nothing typed in it: Escape closes the Calendar in front', async () => {
    await app('hunter'); await goLeaveWar(); await press(tid('lw-tab-balances'), 'Balances'); await calendar()
    await focus(figure())
    await escape()
    expect(!!DAYSWIN).toBe(false)
  })
  it('a figure typed and not saved: the box puts it back first, the Calendar stays; the next press closes the Calendar', async () => {
    await app('hunter'); await goLeaveWar(); await press(tid('lw-tab-balances'), 'Balances'); await calendar()
    const b = figure()!, was = b.value
    await focus(b)
    await act(async () => { fireEvent.change(b, { target: { value: '7' } }) })
    expect(b.value).toBe('7')
    await escape()
    expect([figure()!.value, !!DAYSWIN]).toEqual([was, true])
    await escape()
    expect(!!DAYSWIN).toBe(false)
  })
  it('a person\'s window too, under the Calendar: one press, one thing, the newest', async () => {
    await app('hunter'); await goLeaveWar(); await press(tid('lw-tab-balances'), 'Balances')
    await press($('[data-testid^="bal-name-"]'), 'a name')
    expect(!!tid('person-window')).toBe(true)
    await calendar()
    await focus(figure())
    await escape()
    expect([!!DAYSWIN, !!tid('person-window')]).toEqual([false, true])
  })
})

/* A WINDOW THAT LEAVES THE GRID WORKING COMES FORWARD WHEN IT IS PRESSED (his D641, D2112; walk W2's E-05, 23 Dec 26): older than the Calendar,
   it stayed behind it however often it was pressed, and the Calendar closed first */
describe('an older Leave War window, pressed, is in front of the Calendar and closes first', () => {
  const inFront = async (win: string, on: string) => {
    const z = (t: string) => standsAt(tid(t)!)!
    await calendar()
    expect(z('win-days'), 'the premise: the Calendar, the newer, is over it').toBeGreaterThan(z(win))
    await press($(`[data-testid="${win}"] ${on}`), 'a word in it')
    expect(z(win)).toBeGreaterThan(z('win-days'))
    await escape()
    expect([!!tid(win), !!DAYSWIN]).toEqual([false, true])
  }
  it('Selected days', async () => { await app('hunter'); await goLeaveWar(); await drag(); await inFront('select-sheet', '.bidsheet-hd') })
  it('Required figures for the picked days', async () => {
    await app('hunter'); await goLeaveWar()
    const cells = [...document.querySelectorAll<HTMLElement>('[data-testid^="req-p-2026-07-"], [data-testid^="req-w-2026-07-"]')], a = cells[0]!, b = cells[1]!
    expect(!!a && !!b, 'the premise: the Required rows are drawn').toBe(true)
    ;(document as any).elementFromPoint = () => b
    await act(async () => {
      const p = { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }
      a.dispatchEvent(new PointerEvent('pointerdown', p))
      window.dispatchEvent(new PointerEvent('pointermove', { ...p, clientX: 40 })); window.dispatchEvent(new PointerEvent('pointerup', p))
      await new Promise(r => setTimeout(r, 2))
    })
    await settle()
    ;(document as any).elementFromPoint = () => null
    await inFront('req-panel', '.bidsheet-hd')
  })
  it('a man\'s window', async () => {
    await app('hunter'); await goLeaveWar(); await press(tid('lw-tab-balances'), 'Balances'); await press($('[data-testid^="bal-name-"]'), 'a name')
    await inFront('person-window', '.bidsheet-hd')
  })
  it('Grades', async () => {
    await app('hunter'); await goLeaveWar(); await press(tid('lw-tab-balances'), 'Balances')
    await press([...document.querySelectorAll('#page-leavewar button')].find(b => b.textContent?.startsWith('Grades')) ?? null, 'Grades…')
    await inFront(document.querySelector('.bidsheet.nonmodal')!.getAttribute('data-testid')!, '.bidsheet-hd')
  })
  it('a grade carried by its grip: Escape puts it back, the window stays, and letting go moves nothing (D1581)', async () => {
    await app('hunter'); await goLeaveWar(); await press(tid('lw-tab-balances'), 'Balances'); await press(tid('bal-grades'), 'Grades…')
    const ids = () => [...document.querySelectorAll<HTMLElement>('.gw-row[data-gid]')].map(n => n.dataset.gid)
    const was = ids(), rows = [...document.querySelectorAll<HTMLElement>('.gw-row[data-gid]')]
    expect(rows.length).toBeGreaterThan(1)
    ;(document as any).elementFromPoint = () => rows[0]
    await act(async () => { fireEvent.pointerDown(rows.at(-1)!.querySelector('button')!, { button: 0 }) })
    await act(async () => { window.dispatchEvent(new MouseEvent('pointermove', { clientX: 5, clientY: 0 })) })
    await escape()
    expect(ids().length, 'the window stays').toBe(was.length)
    await act(async () => { window.dispatchEvent(new MouseEvent('pointerup')) })
    expect(ids()).toEqual(was)
    ;(document as any).elementFromPoint = () => null
  })
  it('a day of the grid asked for again: that day\'s window', async () => {
    await app('hunter'); await goLeaveWar(); await doing(() => { openDayPanel(day) }); await calendar()
    await doing(() => { openDayPanel(day) }); await escape()
    expect([!!tid('win-lwday'), !!DAYSWIN]).toEqual([false, true])
    await doing(() => { openDayPanel(day) }); await calendar(); await doing(() => { openDayPanel('2026-07-22') }); await escape()
    expect([!!tid('win-lwday'), !!DAYSWIN]).toEqual([false, true])
  })
})

/* ROW 14: what stands in front is what Escape closes. A blocking window opened over a floating one is drawn over it (`raised`);
   a floating window opened over that one is drawn over both, and so on, in the order they came forward. */
describe('row 14: the eye reads the same order as the keys', () => {
  const layer = (el: HTMLElement | null) => {
    if (!el) return -1
    const own = Number(el.style.zIndex)
    if (own) return own
    if (el.matches('.bidsheet')) return el.classList.contains('raised') ? 481 : 80
    return el.classList.contains('front') ? 411 : 410
  }
  const events = async () => {
    await press(tid('settings-open'), 'the gear')
    await press([...document.querySelectorAll('button')].find(b => b.textContent?.startsWith('Events')) ?? null, 'Events…')
    expect(tid('events-sheet')).not.toBeNull()
  }
  const oil = () => doing(() => setOilList({ from: '2026-07-14', to: '2026-07-14', name: 'Test Day' }))
  const redraw = () => doing(() => { W.setCell(PID.ranger, '2026-07-20', 'LL') })
  it('the OIL list opened over the Events list stands over it, after a redraw too', async () => {
    await app('hunter'); await goLeaveWar(); await events(); await oil()
    expect(layer(tid('win-oilday'))).toBeGreaterThan(layer(tid('events-sheet')))
    await redraw()
    expect(layer(tid('win-oilday'))).toBeGreaterThan(layer(tid('events-sheet')))
    await escape()
    expect([!!OILLIST, !!tid('events-sheet')]).toEqual([false, true])
  })
  it('the Calendar, the Events list, the OIL list: drawn in that order, closed newest first', async () => {
    await app('hunter'); await goLeaveWar(); await calendar(); await events(); await oil(); await redraw()
    const at = [tid('win-days'), tid('events-sheet'), tid('win-oilday')].map(layer)
    expect(at, 'each over the one before').toEqual([...at].sort((a, b) => a - b))
    expect(new Set(at).size).toBe(3)
    const up = () => [!!DAYSWIN, !!tid('events-sheet'), !!OILLIST]
    for (const left of [[true, true, false], [true, false, false], [false, false, false]]) {
      await escape()
      expect(up()).toEqual(left)
    }
  })
  it('the shade of a window under a floating one stands under it too', async () => {
    await app('hunter'); await goLeaveWar(); await events(); await oil(); await redraw()
    const shade = tid('sheet-scrim')!
    const z = Number(shade.style.zIndex) || (shade.classList.contains('raised') ? 480 : 79)
    expect(z).toBeLessThan(layer(tid('win-oilday')))
    /* the shade and its window share a layer, the shade drawn first */
    expect(z).toBeLessThanOrEqual(layer(tid('events-sheet')))
    expect(shade.compareDocumentPosition(tid('events-sheet')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
