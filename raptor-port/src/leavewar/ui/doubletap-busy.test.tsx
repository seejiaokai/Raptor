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
import { initStore, lwHistInit, setRole } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { memoryBackend } from '../state/storage'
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

/* the person window up (it draws no shade, so the grid's guard is the only thing between its ✕ and the day behind it), then
   the test's own clock and timers */
function personWindowUp() {
  render(<Matrix />)
  fireEvent.click(screen.getAllByTestId('person-asics')[0]!)
  expect(screen.getByTestId('person-window')).toBeTruthy()
  clock = 100_000; owed = 0
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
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
  it('made 0.2 s after the first and heard 0.7 s after the close: it opens nothing', () => {
    personWindowUp()
    closedByTap()
    /* the page redraws for 0.7 s; his second tap, 0.2 s after the first, waits its turn */
    busy(700)
    press(screen.getByTestId(CELL), 100_200)
    /* (the order a browser was measured in: the press heard, the page's overdue timers, then the click) */
    free()
    click(screen.getByTestId(CELL), 100_200)
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('made 0.5 s after the close and heard a second later: still the double tap', () => {
    personWindowUp()
    closedByTap()
    busy(1600)
    press(screen.getByTestId(CELL), 100_500)
    free()
    click(screen.getByTestId(CELL), 100_500)
    expect(picker()).toBeNull()
  })

  it('a tap made 0.9 s after the close is his own, though the page has had no time to run a timer', () => {
    personWindowUp()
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
  const secondDown = () => {
    personWindowUp()
    press(screen.getByTestId('pw-close'), 100_000)
    busy(300)
    act(() => { screen.getByTestId('pw-close').dispatchEvent(made(new PointerEvent('pointerdown', spot(10, 10)), 100_200)) })
    act(() => { screen.getByTestId('pw-close').dispatchEvent(made(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: 10, clientY: 10 }), clock)) })
    expect(screen.queryByTestId('person-window'), 'the first tap closed it').toBeNull()
    busy(900)
  }
  const heardClick = () => act(() => { screen.getByTestId(CELL).dispatchEvent(made(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: 10, clientY: 10 }), clock)) })

  it('its lift and its click heard 0.9 s after the close: it opens nothing', () => {
    secondDown()
    act(() => { screen.getByTestId(CELL).dispatchEvent(made(new PointerEvent('pointerup', spot(10, 10)), 100_260)) })
    heardClick()
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('its lift lost with the ✕ it landed on: it opens nothing', () => {
    secondDown()
    heardClick()
    expect(picker()).toBeNull()
  })
})

/* A SECOND FINGER DOWN BESIDE THE ✕, ON THE OPEN GRID, BEFORE THE FIRST TAP'S CLICK IS HEARD (Astra's read of 29 Dec 26, its find 5).
   The day panel stands over a live grid with no shade. The newest press was taken for the one that closed the panel: it is on the grid,
   not in a window, so the guard was never armed. */
describe('a second finger down on the open grid, 20 px from the ✕, before the first tap\'s click is heard', () => {
  it('the day under it stays shut', () => {
    render(<Matrix />)
    fireEvent.click(screen.getAllByTestId('head-2026-01-29')[0]!)
    const x = screen.getByTestId('win-lwday-x')
    clock = 100_000; owed = 0
    vi.spyOn(performance, 'now').mockImplementation(() => clock)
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

  it('the second finger down AND lifted on the ✕ before the first tap\'s click is heard: its click, heard 0.9 s after the close, opens nothing', () => {
    personWindowUp()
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

  it('the second finger down on the ✕ before the first tap\'s click, and its LIFT stamped when heard too (Playwright\'s WebKit stamps every event so): it was down before the window went, and opens nothing', () => {
    personWindowUp()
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

  it('the second tap made 0.2 s after the first, once the window has gone, its lift lost (the grid redrawn under the finger) and its click stamped 0.9 s later when heard: it is as old as its press, and opens nothing', () => {
    personWindowUp()
    closedByTap()
    busy(900)
    finger(screen.getByTestId(CELL), 'pointerdown', 100_200, 4)
    heard(screen.getByTestId(CELL))
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('the second finger down elsewhere INSIDE the window before the first tap\'s click is heard: it pressed the window, never the day that came under it', () => {
    personWindowUp()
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

  it('a touch between the two taps that the browser took for a scroll: the first tap still closed the window, and the second tap opens nothing', () => {
    personWindowUp()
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

  it('a mouse pressed and clicked off the grid between the tap\'s lift and its click: the tap still closed the window, and the second tap opens nothing', () => {
    personWindowUp()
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

  it('three taps before the first click is heard: neither the second nor the third opens the day', () => {
    personWindowUp()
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

  it('a long press on the ✕ that made no click, two seconds before: the tap that closes is its own press, the second tap opens nothing, and a tap 0.9 s later is his', () => {
    personWindowUp()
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

  it('once the second tap has been eaten, a click with no press of its own a second and a half later says its own time: it opens the day (Astra\'s read of 29 Dec 26)', () => {
    personWindowUp()
    closedByTap()
    busy(140)
    press(screen.getByTestId(CELL), 100_200); click(screen.getByTestId(CELL), 100_200)
    expect(picker(), 'the second tap opens nothing').toBeNull()
    busy(1500)
    heard(screen.getByTestId(CELL))
    expect(picker(), 'never asked of the eaten tap\'s lift').toBeTruthy()
  })

  it('a second finger down on the open grid 60 px from the ✕ before the first tap\'s click is heard: another place, his own press — the day opens', () => {
    render(<Matrix />)
    fireEvent.click(screen.getAllByTestId('head-2026-01-29')[0]!)
    const x = screen.getByTestId('win-lwday-x'), cell = screen.getByTestId(CELL)
    clock = 100_000; owed = 0
    vi.spyOn(performance, 'now').mockImplementation(() => clock)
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

  it('the ✕\'s click heard 1.2 s after its lift: the window that goes at that click is guarded all the same', () => {
    personWindowUp()
    press(screen.getByTestId('pw-close'), 100_000)
    busy(1260)
    clickAsABrowser(screen.getByTestId('pw-close'), 100_000)
    expect(screen.queryByTestId('person-window'), 'closed as the click was heard').toBeNull()
    /* his second tap, 0.2 s after the first, heard now */
    press(screen.getByTestId(CELL), 100_200)
    click(screen.getByTestId(CELL), 100_200)
    expect(picker(), 'the day behind the ✕ stays shut').toBeNull()
  })

  it('a press inside a window 1.2 s ago and the window then gone by a scroll: the tap there is his (F4 stands)', () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('event-0-2026-01-01'))
    const box = screen.getByTestId('event-peek')
    clock = 100_000; owed = 0
    vi.spyOn(performance, 'now').mockImplementation(() => clock)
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
