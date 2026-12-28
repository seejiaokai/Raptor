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
