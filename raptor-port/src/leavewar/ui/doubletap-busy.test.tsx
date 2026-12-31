// @vitest-environment jsdom
/* THE GRID'S DOUBLE-TAP GUARD ON A BUSY PAGE ([LW-APPROVALS-PHONE-FLAKE], its second part — 28 Dec 26). The guard kept its
   moment by a timer of the page and asked it of the moment the page HEARD the click, and it called a press fresh by the
   page's clock between hearing its lift and running the close. A slow tablet hears things late:
   - a second tap made 0.2 s after the first, heard after the page had been busy 0.7 s redrawing, came after the timer had run
     and opened the day behind (measured in a browser: the day panel's ✕, the page 6 times slower, 2 in 12; held busy 0.6 s
     after the close, 12 in 12);
   - a tap made 0.9 s after the first, his own, was eaten while the page was too busy to run the timer (2 in 4, 6 times slower);
   - the page busy 1.1 s between a press's lift and its click: the guard was never armed, and any second tap opened the day.
   The browser writes on each press when it was MADE (`timeStamp`); the page's clock says when it was heard. Here the two are
   told apart on a clock of the test's own, which only the test moves — steady on any machine. Red first. */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { flushSync } from 'react-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { INPUTS } from '../../engine/inputs'
import { resetAnswerTwin } from '../../ui/AskCard'
import { getState, initStore, lwHistInit, setRole } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { memoryBackend } from '../state/storage'
import { hasStood } from '../testkit'
import { askLw } from './lwnav'
import { Matrix } from './Matrix'

const ISNAP = JSON.stringify(INPUTS)
const CELL = 'cell-asics-2026-01-29'
const picker = () => screen.queryByTestId('bid-picker')

/* the page's clock: what `performance.now()` answers — when the page HEARS a thing */
let clock = 0
/* an event that says when it was MADE, as a browser's does */
const made = <E extends Event>(e: E, at: number): E => Object.defineProperty(e, 'timeStamp', { value: at })
const spot = (x: number, y: number) => ({ bubbles: true, cancelable: true, pointerId: 3, pointerType: 'touch', isPrimary: true, button: 0, clientX: x, clientY: y })
/* a finger's press and lift, made at `at` and lifted 60 ms later, heard by the page at whatever its clock says now */
const press = (el: Element, at: number, x = 10, y = 10) => {
  act(() => { el.dispatchEvent(made(new PointerEvent('pointerdown', spot(x, y)), at)) })
  act(() => { el.dispatchEvent(made(new PointerEvent('pointerup', spot(x, y)), at + 60)) })
}
/* …and the click the browser makes of it, stamped with the lift */
const click = (el: Element, at: number, x = 10, y = 10) =>
  act(() => { el.dispatchEvent(made(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: x, clientY: y }), at + 60)) })
/* the page busy for `ms`: its clock moves and nothing of its own runs — a timer that comes due waits */
let owed = 0
const busy = (ms: number) => { clock += ms; owed += ms }
/* the page free again: the timers that came due while it was busy have their turn */
const free = () => act(() => { vi.advanceTimersByTime(owed); owed = 0 })

beforeEach(() => {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  initStore(memoryBackend()); lwHistInit(); setRole('admin'); setLwOnScreen(true)
  if (typeof document.elementFromPoint !== 'function') (document as any).elementFromPoint = () => null
})
afterEach(() => { resetAnswerTwin(); vi.useRealTimers(); vi.restoreAllMocks(); INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i)) })

/* THE TEST'S OWN CLOCK, FROM 100 000, over a window that has stood (his D4790, 29 Dec 26: one just opened ignores a finger's tap for half a second —
   ui/opened.ts): its frames are drawn on that clock, 0.6 s before the first tap. Said once, after the opening; never between the taps under test */
async function ownTime() {
  clock = 99_400; owed = 0
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  await hasStood(ms => { clock += ms })
}
/* the person window up (it draws no shade, so the grid's guard is the only thing between its ✕ and the day behind it), then
   the test's own clock and timers */
async function personWindowUp() {
  render(<Matrix />)
  fireEvent.click(screen.getAllByTestId('person-asics')[0]!)
  expect(screen.getByTestId('person-window')).toBeTruthy()
  await ownTime()
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
}
/* its ✕ tapped at 100 000 on the clock, heard at once: the window goes, and the guard's moment begins at 100 060 */
function closedByTap() {
  press(screen.getByTestId('pw-close'), 100_000)
  busy(60)
  click(screen.getByTestId('pw-close'), 100_000)
  expect(screen.queryByTestId('person-window')).toBeNull()
}

describe('the second tap of a double tap, on a page too busy to hear it in time', () => {
  it('made 0.2 s after the first and heard 0.7 s after the close: it opens nothing', async () => {
    await personWindowUp()
    closedByTap()
    /* the page redraws for 0.7 s; his second tap, 0.2 s after the first, waits its turn */
    busy(700)
    press(screen.getByTestId(CELL), 100_200)
    /* (the order a browser was measured in: the press heard, the page's overdue timers, then the click) */
    free()
    click(screen.getByTestId(CELL), 100_200)
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('made 0.5 s after the close and heard a second later: still the double tap', async () => {
    await personWindowUp()
    closedByTap()
    busy(1600)
    press(screen.getByTestId(CELL), 100_500)
    free()
    click(screen.getByTestId(CELL), 100_500)
    expect(picker()).toBeNull()
  })

  it('a tap made 0.9 s after the close is his own, though the page has had no time to run a timer', async () => {
    await personWindowUp()
    closedByTap()
    busy(900)
    press(screen.getByTestId(CELL), 100_960)
    click(screen.getByTestId(CELL), 100_960)
    expect(picker(), 'the day opens').toBeTruthy()
  })
})

/* THE SECOND FINGER DOWN ON THE ✕ BEFORE THE FIRST TAP'S CLICK IS HEARD (the Opus read of 29 Dec 26, its F3; the order itself
   measured on GitHub's machines, 19 of 160). The window closes at that click with the second press already down, so the guard's
   own press IS the second one. And Safari's engine stamps a tap's click with the moment it is HEARD, never its lift
   (measured in Playwright's WebKit, 4 of 4; Chromium stamps the lift): the click cannot say it was made in time. */
describe('the second finger down on the ✕ before the first tap\'s click is heard, the click stamped as Safari\'s engine does', () => {
  const secondDown = async () => {
    await personWindowUp()
    press(screen.getByTestId('pw-close'), 100_000)
    busy(300)
    act(() => { screen.getByTestId('pw-close').dispatchEvent(made(new PointerEvent('pointerdown', spot(10, 10)), 100_200)) })
    act(() => { screen.getByTestId('pw-close').dispatchEvent(made(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: 10, clientY: 10 }), clock)) })
    expect(screen.queryByTestId('person-window'), 'the first tap closed it').toBeNull()
    busy(900)
  }
  const heardClick = () => act(() => { screen.getByTestId(CELL).dispatchEvent(made(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: 10, clientY: 10 }), clock)) })

  it('its lift and its click heard 0.9 s after the close: it opens nothing', async () => {
    await secondDown()
    act(() => { screen.getByTestId(CELL).dispatchEvent(made(new PointerEvent('pointerup', spot(10, 10)), 100_260)) })
    heardClick()
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('its lift lost with the ✕ it landed on: it opens nothing', async () => {
    await secondDown()
    heardClick()
    expect(picker()).toBeNull()
  })
})

/* A SECOND FINGER DOWN BESIDE THE ✕, ON THE OPEN GRID, BEFORE THE FIRST TAP'S CLICK IS HEARD (Astra's read of 29 Dec 26, its find 5).
   The day panel stands over a live grid with no shade. The newest press was taken for the one that closed the panel: it is on the grid,
   not in a window, so the guard was never armed. */
describe('a second finger down on the open grid, 20 px from the ✕, before the first tap\'s click is heard', () => {
  it('the day under it stays shut', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getAllByTestId('head-2026-01-29')[0]!)
    const x = screen.getByTestId('win-lwday-x')
    await ownTime()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    press(x, 100_000)
    busy(200)
    const b = { ...spot(30, 10), pointerId: 4 }
    const cell = screen.getByTestId(CELL)
    act(() => { cell.dispatchEvent(made(new PointerEvent('pointerdown', b), 100_160)) })
    click(x, 100_000)
    expect(screen.queryByTestId('win-lwday-x'), 'the first tap closed the panel').toBeNull()
    act(() => { cell.dispatchEvent(made(new PointerEvent('pointerup', b), 100_260)) })
    click(cell, 100_200, 30)
    expect(picker(), 'the day beside the ✕ stays shut').toBeNull()
  })
})

/* THE OTHER ORDERS THE SAME CAUSE MADE (the cause read of 29 Dec 26, chat 648; ui/presses.ts). One record of "the newest press" stood in for
   two questions — which press closed the window, which press made this click — and is right only while a press's down, lift and click are
   heard together. Each order below is one a browser can send (the first two measured in Chromium, the page busy 0.25 to 0.4 s at the first
   press: 10 of 12) or one the same record got wrong; the clicks are stamped as Safari's engine stamps them, when they are heard. */
describe('more orders of the same two taps, the clicks stamped when heard', () => {
  const heard = (el: Element, x = 10, y = 10) => act(() => { el.dispatchEvent(made(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: x, clientY: y }), clock)) })
  const finger = (el: Element, type: string, at: number, id: number, x = 10, y = 10) => act(() => { el.dispatchEvent(made(new PointerEvent(type, { ...spot(x, y), pointerId: id }), at)) })

  it('the second finger down AND lifted on the ✕ before the first tap\'s click is heard: its click, heard 0.9 s after the close, opens nothing', async () => {
    await personWindowUp()
    const x = screen.getByTestId('pw-close')
    press(x, 100_000)
    busy(300)
    finger(x, 'pointerdown', 100_200, 4); finger(x, 'pointerup', 100_260, 4)
    heard(x)
    expect(screen.queryByTestId('person-window'), 'the first tap closed it').toBeNull()
    busy(900)
    heard(screen.getByTestId(CELL))
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
    /* …and the place is his again once the moment has passed */
    busy(100)
    press(screen.getByTestId(CELL), clock - 60); click(screen.getByTestId(CELL), clock - 60)
    expect(picker(), 'a tap of its own, later, opens the day').toBeTruthy()
  })

  it('the second finger down on the ✕ before the first tap\'s click, and its LIFT stamped when heard too (Playwright\'s WebKit stamps every event so): it was down before the window went, and opens nothing', async () => {
    await personWindowUp()
    const x = screen.getByTestId('pw-close')
    press(x, 100_000)
    busy(300)
    finger(x, 'pointerdown', 100_200, 4)
    heard(x)
    expect(screen.queryByTestId('person-window'), 'the first tap closed it').toBeNull()
    busy(900)
    finger(screen.getByTestId(CELL), 'pointerup', clock, 4)
    heard(screen.getByTestId(CELL))
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('the second tap made 0.2 s after the first, once the window has gone, its lift lost (the grid redrawn under the finger) and its click stamped 0.9 s later when heard: it is as old as its press, and opens nothing', async () => {
    await personWindowUp()
    closedByTap()
    busy(900)
    finger(screen.getByTestId(CELL), 'pointerdown', 100_200, 4)
    heard(screen.getByTestId(CELL))
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('the second finger down elsewhere INSIDE the window before the first tap\'s click is heard: it pressed the window, never the day that came under it', async () => {
    await personWindowUp()
    const x = screen.getByTestId('pw-close'), win = screen.getByTestId('person-window')
    press(x, 100_000)
    busy(300)
    finger(win, 'pointerdown', 100_200, 4, 200, 200)
    heard(x)
    expect(screen.queryByTestId('person-window'), 'the first tap closed it').toBeNull()
    busy(900)
    finger(screen.getByTestId(CELL), 'pointerup', 100_260, 4, 200, 200)
    heard(screen.getByTestId(CELL), 200, 200)
    expect(picker(), 'the day that came under the second finger stays shut').toBeNull()
  })

  it('a touch between the two taps that the browser took for a scroll: the first tap still closed the window, and the second tap opens nothing', async () => {
    await personWindowUp()
    const x = screen.getByTestId('pw-close')
    press(x, 100_000)
    busy(100)
    finger(x, 'pointerdown', 100_090, 4)
    finger(x, 'pointercancel', 100_095, 4)
    heard(x)
    expect(screen.queryByTestId('person-window'), 'the first tap closed it').toBeNull()
    busy(100)
    press(screen.getByTestId(CELL), 100_200); click(screen.getByTestId(CELL), 100_200)
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('a mouse pressed and clicked off the grid between the tap\'s lift and its click: the tap still closed the window, and the second tap opens nothing', async () => {
    await personWindowUp()
    const x = screen.getByTestId('pw-close')
    press(x, 100_000)
    busy(100)
    const m = { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 600, clientY: 600 }
    act(() => { document.body.dispatchEvent(made(new PointerEvent('pointerdown', m), 100_070)) })
    act(() => { document.body.dispatchEvent(made(new PointerEvent('pointerup', m), 100_090)) })
    act(() => { document.body.dispatchEvent(made(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: 600, clientY: 600 }), 100_090)) })
    heard(x)
    expect(screen.queryByTestId('person-window'), 'the first tap closed it').toBeNull()
    busy(100)
    press(screen.getByTestId(CELL), 100_200); click(screen.getByTestId(CELL), 100_200)
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('three taps before the first click is heard: neither the second nor the third opens the day', async () => {
    await personWindowUp()
    const x = screen.getByTestId('pw-close')
    press(x, 100_000)
    busy(500)
    finger(x, 'pointerdown', 100_200, 4); finger(x, 'pointerup', 100_260, 4)
    finger(x, 'pointerdown', 100_400, 5); finger(x, 'pointerup', 100_460, 5)
    heard(x)
    expect(screen.queryByTestId('person-window'), 'the first tap closed it').toBeNull()
    busy(700)
    heard(screen.getByTestId(CELL)); expect(picker(), 'the second').toBeNull()
    heard(screen.getByTestId(CELL)); expect(picker(), 'the third').toBeNull()
  })

  it('a long press on the ✕ that made no click, two seconds before: the tap that closes is its own press, the second tap opens nothing, and a tap 0.9 s later is his', async () => {
    await personWindowUp()
    const x = screen.getByTestId('pw-close')
    finger(x, 'pointerdown', 100_000, 3); busy(900); finger(x, 'pointerup', 100_900, 3)
    expect(screen.getByTestId('person-window'), 'the premise: a long press closes nothing').toBeTruthy()
    busy(2000)
    press(x, clock); busy(60); click(x, clock - 60)
    expect(screen.queryByTestId('person-window'), 'the tap closed it').toBeNull()
    const closed = clock
    busy(140)
    press(screen.getByTestId(CELL), closed + 140); click(screen.getByTestId(CELL), closed + 140)
    expect(picker(), 'the second tap opens nothing').toBeNull()
    busy(800)
    press(screen.getByTestId(CELL), closed + 940); click(screen.getByTestId(CELL), closed + 940)
    expect(picker(), 'a tap 0.9 s after the close is his own').toBeTruthy()
  })

  it('once the second tap has been eaten, a click with no press of its own a second and a half later says its own time: it opens the day (Astra\'s read of 29 Dec 26)', async () => {
    await personWindowUp()
    closedByTap()
    busy(140)
    press(screen.getByTestId(CELL), 100_200); click(screen.getByTestId(CELL), 100_200)
    expect(picker(), 'the second tap opens nothing').toBeNull()
    busy(1500)
    heard(screen.getByTestId(CELL))
    expect(picker(), 'never asked of the eaten tap\'s lift').toBeTruthy()
  })

  it('a second finger down on the open grid 60 px from the ✕ before the first tap\'s click is heard: another place, his own press — the day opens', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getAllByTestId('head-2026-01-29')[0]!)
    const x = screen.getByTestId('win-lwday-x'), cell = screen.getByTestId(CELL)
    await ownTime()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    press(x, 100_000)
    busy(200)
    finger(cell, 'pointerdown', 100_160, 4, 70, 10)
    click(x, 100_000)
    expect(screen.queryByTestId('win-lwday-x'), 'the first tap closed the panel').toBeNull()
    finger(cell, 'pointerup', 100_260, 4, 70, 10)
    click(cell, 100_200, 70)
    expect(picker(), 'a finger\'s quick tap elsewhere goes through (the guard\'s F3)').toBeTruthy()
  })
})

describe('the page busy between a press\'s lift and its click', () => {
  /* A BROWSER DRAWS THE CLOSE WHILE THE CLICK IS STILL BEING HEARD (measured: the guard armed and the window gone before the
     click reached the window's own listeners). The test's `act` would put the drawing off until the click is over, so here
     the drawing is asked for from the last listener on the click's way, as a browser's own turn does it. */
  const clickAsABrowser = (el: Element, at: number) => {
    const g = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }, was = g.IS_REACT_ACT_ENVIRONMENT
    const draw = () => flushSync(() => {})
    g.IS_REACT_ACT_ENVIRONMENT = false
    window.addEventListener('click', draw)
    try { el.dispatchEvent(made(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: 10, clientY: 10 }), at + 60)) }
    finally { window.removeEventListener('click', draw); g.IS_REACT_ACT_ENVIRONMENT = was }
  }

  it('the ✕\'s click heard 1.2 s after its lift: the window that goes at that click is guarded all the same', async () => {
    await personWindowUp()
    press(screen.getByTestId('pw-close'), 100_000)
    busy(1260)
    clickAsABrowser(screen.getByTestId('pw-close'), 100_000)
    expect(screen.queryByTestId('person-window'), 'closed as the click was heard').toBeNull()
    /* his second tap, 0.2 s after the first, heard now */
    press(screen.getByTestId(CELL), 100_200)
    click(screen.getByTestId(CELL), 100_200)
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('the click\'s own work takes 1.2 s: the window that goes at the end of it is guarded all the same', async () => {
    await personWindowUp()
    const x = screen.getByTestId('pw-close')
    press(x, 100_000); busy(60)
    x.addEventListener('click', () => { busy(1200) }, { once: true })
    clickAsABrowser(x, 100_000)
    expect(screen.queryByTestId('person-window')).toBeNull()
    press(screen.getByTestId(CELL), 100_200)
    click(screen.getByTestId(CELL), 100_200)
    expect(picker()).toBeNull()
  })

  it('a press inside a window 1.2 s ago and the window then gone by a scroll: the tap there is his (F4 stands)', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('event-0-2026-01-01'))
    const box = screen.getByTestId('event-peek')
    await ownTime()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    press(box, 100_000)
    busy(1260)
    act(() => { window.dispatchEvent(new Event('scroll')) })
    expect(screen.queryByTestId('event-peek')).toBeNull()
    press(screen.getByTestId(CELL), 101_300)
    click(screen.getByTestId(CELL), 101_300)
    expect(picker()).toBeTruthy()
  })
})

/* EACH CLICK BELONGS TO ITS OWN PRESS (the blind pair's redesign of 29 Dec 26, ui/presses.ts): every other order that ended the same way. `pointer`:
   one event of finger `id`, made at `at`, its click named as a browser names it. */
describe('each click belongs to its own press', () => {
  const pointer = (el: Element, type: 'pointerdown' | 'pointerup' | 'pointercancel' | 'click', at: number, id: number, { kind = 'touch', x = 10, y = 10, primary = true } = {}) =>
    act(() => { el.dispatchEvent(made(new PointerEvent(type, { ...spot(x, y), pointerId: id, pointerType: kind, isPrimary: primary, detail: type === 'click' ? 1 : 0 }), at)) })
  const x = () => screen.getByTestId('pw-close'), day = () => screen.getByTestId(CELL)
  const gone = () => expect(screen.queryByTestId('person-window'), 'the premise: the first tap closed it').toBeNull()
  /* a turn of the page's own work over */
  const turn = () => act(async () => { await new Promise<void>(r => { setTimeout(r, 0) }) })

  it.each(['touch', 'pen'])('%s: both lifts heard before the click that closes', async kind => {
    await personWindowUp()
    pointer(x(), 'pointerdown', 100_000, 7, { kind }); busy(300); pointer(x(), 'pointerup', 100_060, 7, { kind })
    pointer(x(), 'pointerdown', 100_160, 8, { kind }); pointer(x(), 'pointerup', 100_220, 8, { kind })
    pointer(x(), 'click', 100_060, 7, { kind }); gone()
    busy(1000)
    pointer(day(), 'click', 100_220, 8, { kind })
    expect(picker()).toBeNull()
  })

  it('a second finger of the same touch, down on the grid, cannot stand in for the one that closed it', async () => {
    await personWindowUp()
    pointer(x(), 'pointerdown', 100_000, 7); busy(220)
    pointer(day(), 'pointerdown', 100_040, 8, { x: 30, primary: false })
    pointer(x(), 'pointerup', 100_060, 7); pointer(x(), 'click', 100_060, 7); gone()
    pointer(day(), 'pointerup', 100_180, 8, { x: 30, primary: false }); pointer(day(), 'click', 100_180, 8, { x: 30, primary: false })
    expect(picker()).toBeNull()
  })

  it('a second finger down and taken by the browser before the first click: the first still closed it', async () => {
    await personWindowUp()
    press(x(), 100_000); busy(220)
    pointer(day(), 'pointerdown', 100_100, 4, { x: 30 }); pointer(day(), 'pointercancel', 100_150, 4, { x: 30 })
    click(x(), 100_000); gone()
    busy(100)
    press(day(), 100_240); click(day(), 100_240)
    expect(picker()).toBeNull()
  })

  it('a mouse pressed and clicked elsewhere between the second tap\'s lift and its click: that click is still a finger\'s', async () => {
    await personWindowUp(); closedByTap(); busy(300)
    pointer(day(), 'pointerdown', 100_180, 4); pointer(day(), 'pointerup', 100_240, 4)
    const far = { kind: 'mouse', x: 200 }
    pointer(document.body, 'pointerdown', 100_260, 1, far); pointer(document.body, 'pointerup', 100_280, 1, far); pointer(document.body, 'click', 100_280, 1, far)
    pointer(day(), 'click', 100_240, 4)
    expect(picker()).toBeNull()
  })

  it('a mouse pressed and clicked elsewhere between the first tap\'s lift and its click: the tap still closed it', async () => {
    await personWindowUp()
    pointer(x(), 'pointerdown', 100_000, 3); busy(200); pointer(x(), 'pointerup', 100_060, 3)
    const far = { x: 600, y: 500, kind: 'mouse' }
    pointer(document.body, 'pointerdown', 100_150, 1, far); pointer(document.body, 'pointerup', 100_160, 1, far); pointer(document.body, 'click', 100_160, 1, far)
    pointer(x(), 'click', 100_060, 3); gone()
    busy(300)
    pointer(day(), 'pointerdown', 100_210, 4); pointer(day(), 'pointerup', 100_270, 4); pointer(day(), 'click', 100_270, 4)
    expect(picker()).toBeNull()
  })

  it('named as Playwright\'s WebKit names them (his iPhone does not): every finger 0, its click the mouse\'s 1, all stamped when heard', async () => {
    await personWindowUp()
    const m = { kind: 'mouse' }, far = { x: 600, y: 500, kind: 'mouse' }
    pointer(document.body, 'pointerdown', clock, 1, far); pointer(document.body, 'pointerup', clock, 1, far); pointer(document.body, 'click', clock, 1, far)
    pointer(x(), 'pointerdown', clock, 0); busy(60); pointer(x(), 'pointerup', clock, 0)
    busy(140)
    pointer(x(), 'pointerdown', clock, 0); busy(100)
    pointer(x(), 'click', clock, 1, m); gone()
    busy(900)
    pointer(day(), 'pointerup', clock, 0); pointer(day(), 'click', clock, 1, m)
    expect(picker()).toBeNull()
  })

  it('so named and stamped, the second finger down 0.4 s after the close, its lift and its click heard 0.9 s after it: made in time, it opens nothing', async () => {
    await personWindowUp(); closedByTap()
    busy(400); pointer(day(), 'pointerdown', clock, 0)
    busy(500); pointer(day(), 'pointerup', clock, 0); pointer(day(), 'click', clock, 1, { kind: 'mouse' })
    expect(picker()).toBeNull()
  })

  it('both taps heard whole before the first click, the clicks named the mouse\'s and stamped when heard', async () => {
    await personWindowUp(); busy(300)
    pointer(x(), 'pointerdown', 100_000, 3); pointer(x(), 'pointerup', 100_060, 3)
    pointer(x(), 'pointerdown', 100_200, 4); pointer(x(), 'pointerup', 100_260, 4)
    pointer(x(), 'click', clock, 1, { kind: 'mouse' }); gone()
    busy(900)
    pointer(day(), 'click', clock, 1, { kind: 'mouse' })
    expect(picker()).toBeNull()
  })

  it('a third tap\'s click heard first and let through, the second\'s after it: the second is still judged by its own time', async () => {
    await personWindowUp(); closedByTap(); busy(1200)
    pointer(day(), 'pointerdown', 100_180, 4); pointer(day(), 'pointerup', 100_240, 4)
    pointer(day(), 'pointerdown', 100_900, 5); pointer(day(), 'pointerup', 100_960, 5)
    let through = 0
    day().addEventListener('click', e => { through++; e.stopPropagation() })
    pointer(day(), 'click', 100_960, 5)
    expect(through, 'made 0.9 s after the close: his own').toBe(1)
    pointer(day(), 'click', 100_240, 4)
    expect(through, 'the second tap').toBe(1)
  })

  it.each([[42, 600, false], [43, 600, true], [42, 601, true]] as const)('at %d (the ✕ at 10), lifted %d ms after the close: opens %s', async (at, elapsed, opens) => {
    await personWindowUp(); closedByTap(); busy(elapsed + 500)
    const end = 100_060 + elapsed
    pointer(day(), 'pointerdown', end - 60, 4, { x: at }); pointer(day(), 'pointerup', end, 4, { x: at }); pointer(day(), 'click', end, 4, { x: at })
    expect(!!picker()).toBe(opens)
  })

  it('down 0.14 s after the close and held, lifted 0.74 s after it by the browser\'s own stamp: his own, it opens', async () => {
    await personWindowUp(); closedByTap(); busy(1000)
    pointer(day(), 'pointerdown', 100_200, 4); pointer(day(), 'pointerup', 100_800, 4); pointer(day(), 'click', 100_800, 4)
    expect(picker()).toBeTruthy()
  })

  it('a drag makes no click: it cannot take the next tap\'s', async () => {
    await personWindowUp(); closedByTap(); busy(250)
    pointer(day(), 'pointerdown', 100_180, 0); pointer(day(), 'pointerup', 100_240, 0, { x: 100 })
    busy(550)
    pointer(day(), 'pointerdown', clock, 0); busy(60); pointer(day(), 'pointerup', clock, 0); pointer(day(), 'click', clock, 1, { kind: 'mouse' })
    expect(picker()).toBeTruthy()
  })

  it('a long press that made no click, let go inside the moment: a tap 0.6 s and more after it is his own', async () => {
    await personWindowUp(); closedByTap(); busy(40)
    pointer(day(), 'pointerdown', 100_100, 0); busy(500); pointer(day(), 'pointerup', 100_600, 0)
    busy(650)
    pointer(day(), 'pointerdown', clock, 0); busy(60); pointer(day(), 'pointerup', clock, 0); pointer(day(), 'click', clock, 1, { kind: 'mouse' })
    expect(picker()).toBeTruthy()
  })

  it('a tap whose click never came is not taken for the maker of a later one', async () => {
    await personWindowUp(); closedByTap(); busy(400)
    pointer(day(), 'pointerdown', 100_200, 4); pointer(day(), 'pointerup', 100_260, 4)
    busy(700)
    press(day(), 101_050); click(day(), 101_050)
    expect(picker()).toBeTruthy()
  })

  it('a quick tap on another day, down before the first click is heard, is his: it opens (D262)', async () => {
    await personWindowUp()
    pointer(x(), 'pointerdown', 100_000, 3); busy(300); pointer(x(), 'pointerup', 100_060, 3)
    const there = { x: 200, y: 300 }
    pointer(day(), 'pointerdown', 100_200, 4, there)
    pointer(x(), 'click', 100_060, 3); gone()
    pointer(day(), 'pointerup', 100_260, 4, there); pointer(day(), 'click', 100_260, 4, there)
    expect(picker()).toBeTruthy()
  })

  /* the OIL tracker goes when the top row asks for the grid: no press in it closed it */
  const tracker = async () => {
    render(<Matrix />)
    act(() => askLw({ kind: 'oil' }))
    await ownTime()
    return screen.getByTestId('oil-sheet')
  }
  it('a click inside a window does not close it when the page then asks for the grid: the day there opens', async () => {
    const sheet = await tracker()
    press(sheet, 100_000); busy(60); click(sheet, 100_000)
    await turn()
    busy(100)
    act(() => askLw({ kind: 'grid' }))
    expect(screen.queryByTestId('oil-sheet')).toBeNull()
    press(day(), clock); click(day(), clock)
    expect(picker()).toBeTruthy()
  })
  it('a window gone by itself 1.2 s after his click in it, his finger down on it again: that finger opens nothing', async () => {
    const sheet = await tracker()
    pointer(sheet, 'pointerdown', 100_000, 3); pointer(sheet, 'pointerup', 100_000, 3); pointer(sheet, 'click', 100_000, 3)
    busy(1200)
    pointer(sheet, 'pointerdown', clock, 4)
    act(() => askLw({ kind: 'grid' }))
    expect(screen.queryByTestId('oil-sheet')).toBeNull()
    busy(700)
    pointer(day(), 'pointerup', clock, 4); pointer(day(), 'click', clock, 4)
    expect(picker()).toBeNull()
  })
})

/* MOVE PRESSED TWICE, IN THE GRID ITSELF (D262; the redesign's step for Move). The window goes at Move and the day under it is live, and Move's own rule
   hears a click by the page's clock, 0.4 s and 12 px: the grid's guard is asked first, so the repeat never reaches it. The drag window above all: it draws
   no shade, so nothing else stands between its Move and the day. */
describe('Move pressed twice on a busy page: the leave stays where it is', () => {
  const pointer = (el: Element, type: string, at: number, id: number, x: number) =>
    act(() => { el.dispatchEvent(made(new PointerEvent(type, { ...spot(x, 10), pointerId: id, detail: type === 'click' ? 1 : 0 }), at)) })
  const phone = (on: boolean) => {
    const was = window.matchMedia
    window.matchMedia = ((q: string) => ({ matches: on && q.includes('max-width: 700px'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as never
    return () => { window.matchMedia = was }
  }
  /* two days dragged over, the drag window up */
  const dragged = () => {
    const a = screen.getByTestId('cell-asics-2026-01-23'), b = screen.getByTestId('cell-asics-2026-01-24'), was = document.elementFromPoint
    const o = { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 5, clientY: 5 }
    document.elementFromPoint = () => b
    act(() => { a.dispatchEvent(new PointerEvent('pointerdown', o)) })
    act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...o, clientX: 40 })) })
    act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...o, clientX: 40 })) })
    act(() => { b.dispatchEvent(new MouseEvent('click', { ...o, detail: 1 })) })
    document.elementFromPoint = was
    expect(screen.getByTestId('select-sheet')).toBeTruthy()
  }
  /* where the second finger lands; before or after the first one's click; how long the page then takes to hear the rest */
  for (const [at, road] of [['a desktop', 'sel-move'], ['a phone', 'sel-move'], ['a desktop, the one-day window', 'decide-shift']] as const) for (const [says, x, before, heard] of [
    ['28 px off, down before the first click', 38, true, 100], ['28 px off, its click heard 0.9 s on', 38, true, 900],
    ['on the same spot, made after the window went, heard 0.7 s on', 10, false, 700], ['20 px off, made after the window went', 30, false, 100],
  ] as const) it(`${at}: ${says}`, async () => {
    const back = phone(at === 'a phone')
    try {
      render(<Matrix />)
      if (road === 'sel-move') dragged(); else fireEvent.click(screen.getByTestId('cell-asics-2026-01-23'))
      const move = screen.getByTestId(road), day = screen.getByTestId('cell-asics-2026-01-30'), was = getState().grid.asics!['2026-01-23']
      expect(was, 'the premise: a leave to move').toBeTruthy()
      await ownTime()
      const wall = Date.now()
      vi.spyOn(Date, 'now').mockImplementation(() => wall + clock - 100_000)
      press(move, 100_000)
      busy(before ? 200 : 60)
      if (before) pointer(move, 'pointerdown', 100_160, 4, x)
      click(move, 100_000)
      expect(screen.getByTestId('move-banner'), 'the premise: the move has begun').toBeTruthy()
      busy(heard)
      if (!before) pointer(day, 'pointerdown', 100_160, 4, x)
      pointer(day, 'pointerup', 100_220, 4, x); pointer(day, 'click', 100_220, 4, x)
      expect(getState().grid.asics!['2026-01-23'], 'nothing landed').toBe(was)
      expect(screen.getByTestId('move-banner')).toBeTruthy()
      expect(screen.queryByTestId('move-confirm'), 'nothing staged').toBeNull()
      /* a tap of his own, on another spot, lands it or stages it as ever */
      busy(700)
      pointer(day, 'pointerdown', clock, 5, 90); pointer(day, 'pointerup', clock, 5, 90); pointer(day, 'click', clock, 5, 90)
      if (at === 'a phone') expect(screen.getByTestId('move-confirm')).toBeTruthy()
      else expect(getState().grid.asics!['2026-01-23']).not.toBe(was)
    } finally { back() }
  }, 60_000)
})

/* A PRESS THE APP ITSELF ATE MAKES NO CLICK (both blind reads of 29 Dec 26). The one-day window draws a shade, so its ✕'s second tap is eaten as it lands and
   its touch end refused: Playwright's WebKit, which does not name a finger's click (his iPhone does), then had the next tap's put down to it. */
describe('a press the app itself ate makes no click: the next tap keeps its own', () => {
  it('the second tap eaten, then a tap of his own 0.64 s after the close: the day opens', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(CELL))
    expect(picker(), 'the premise: the one-day window is up').toBeTruthy()
    await ownTime()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    press(screen.getByTestId('bid-cancel'), 100_000); busy(60); click(screen.getByTestId('bid-cancel'), 100_000)
    expect(picker(), 'the premise: closed').toBeNull()
    busy(140)
    press(screen.getByTestId(CELL), 100_200)   /* eaten: the browser makes no click of it */
    expect(picker()).toBeNull()
    busy(500); free()
    press(screen.getByTestId(CELL), 100_700); click(screen.getByTestId(CELL), 100_700)
    expect(picker(), 'his own tap opens the day').toBeTruthy()
  })
})
