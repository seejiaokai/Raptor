// @vitest-environment jsdom
/* WHAT THE POINTER HOLDS, WHERE THE GESTURE HAS ITS OWN CODE (his D1581, D2112; the reads of 23 Dec 26): an event on the chart, a run of dates, a
   block of days, months being swept. Escape gives it up before any window closes, and letting go then does nothing. The other carried things
   (a puck, a row, a bar, a note, a heading, a grade) are held where they are built; every file that follows a pointer is in the roll-call
   (escape-rollcall.test.ts). */
/* seat o2: things carried or being drawn in the hand that never joined the one list (escHeld) */
import './escape'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { $, tid, app, C, doing, escape, goInputsCal, goTracker, goLeaveWar, guardTeardown, settle, trkDo } from '../test-support/msq-guard-testkit'
import { DAYSWIN, INPEDIT, setDaysWin } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { vi.restoreAllMocks(); delete (document as any).elementFromPoint; await guardTeardown() })
const calendar = () => doing(() => setDaysWin('2026-07-01'))
const at = (type: string, x: number, y: number, up = false) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, buttons: up ? 0 : 1, button: 0 })
  for (const [k, v] of Object.entries({ pointerType: 'mouse', pointerId: 7, isPrimary: true })) Object.defineProperty(e, k, { value: v })
  return e
}
const send = async (n: EventTarget, e: Event) => { await act(async () => { n.dispatchEvent(e) }); await settle() }

describe('Edit chart layout: an event carried on the chart, the Calendar left open', () => {
  it('Escape puts the event back, and the Calendar stays', async () => {
    await app(); await calendar(); await goTracker()
    await trkDo(() => { if (!C.arrangeMode) C.toggleArrange(); C.setTool('move') })
    const id = C.SYL[0].id, ball = $(`#flowSvg .ball[data-id="${id}"]`)!
    const place = () => $(`#flowSvg .ball[data-id="${id}"]`)!.getAttribute('transform')
    const was = place()
    await send(ball, at('pointerdown', 300, 300)); await send(ball, at('pointermove', 420, 420))
    expect(place(), 'the premise: it is carried').not.toBe(was)
    await escape()
    const window = !!DAYSWIN
    await send(ball, at('pointerup', 420, 420, true))
    expect([window, place() === was], '[the Calendar still up, the event back where it was]').toEqual([true, true])
  })
})
describe('the Inputs calendar: a run of dates drawn with the mouse, the Calendar window open', () => {
  it('Escape lets the run go, and letting go opens nothing', async () => {
    await app(); await goInputsCal('member'); await calendar()
    const day = (iso: string) => $(`#page-inputs [data-icday="${iso}"]`)!
    let over: Element = day('2026-07-15'); (document as any).elementFromPoint = () => over
    await send(day('2026-07-15'), at('pointerdown', 10, 10))
    over = day('2026-07-17'); await send(day('2026-07-17'), at('pointermove', 90, 10))
    await escape()
    const window = !!DAYSWIN
    await send(day('2026-07-17'), at('pointerup', 90, 10, true))
    expect([window, !!INPEDIT], '[the Calendar still up, a new input opened]').toEqual([true, false])
  })
})
describe('the Leave War: a block of days drawn with the mouse, the Calendar window open', () => {
  it('Escape lets the block go, and letting go opens nothing', async () => {
    await app(); await goLeaveWar(); await calendar()
    const cells = [...document.querySelectorAll<HTMLElement>('[data-testid^="cell-bane-2026-"]')]
    const a = cells[0]!, b = cells[2]!
    let over: Element = a; (document as any).elementFromPoint = () => over
    await send(a, at('pointerdown', 10, 10)); over = b; await send(b, at('pointermove', 90, 10))
    expect(!!$('.mx-wrap.selecting') || !!$('.selcell'), 'the premise: a block is being drawn').toBe(true)
    await escape()
    const window = !!DAYSWIN
    await send(b, at('pointerup', 90, 10, true))
    expect([window, !!tid('select-sheet')], '[the Calendar still up, Selected days opened]').toEqual([true, false])
  })
})

describe('Open for bidding: months swept with the mouse', () => {
  it('Escape lets them go, the window stays, and letting go opens and closes none', async () => {
    await app('hunter'); await goLeaveWar()
    await doing(() => { tid('open-chip')!.click() })
    const month = [...document.querySelectorAll<HTMLButtonElement>('[data-month-ix]')].filter(b => !b.disabled), was = month.map(b => b.dataset.state)
    expect(month.length, 'the premise: months to sweep').toBeGreaterThan(2)
    let over: Element = month[0]!; (document as any).elementFromPoint = () => over
    await send(month[0]!, at('pointerdown', 10, 10)); over = month[2]!; await send(month[2]!, at('pointermove', 90, 10))
    expect(document.querySelectorAll('.sweep-open,.sweep-close').length, 'the premise: they are lit').toBeGreaterThan(1)
    await escape()
    await send(month[2]!, at('pointerup', 90, 10, true))
    expect([!!tid('open-dates'), document.querySelectorAll('.sweep-open,.sweep-close').length, [...document.querySelectorAll<HTMLButtonElement>('[data-month-ix]')].filter(b => !b.disabled).map(b => b.dataset.state)]).toEqual([true, 0, was])
  })
})
