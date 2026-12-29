// @vitest-environment jsdom
/* THE PRESS-EATER ENDS WITH ITS TEST — run once in each suite: src/leavewar/press-eaters.test.tsx runs this same file. A press off a question card eats the rest of itself (ui/AskCard.tsx swallowRest): once its
   finger lifts, whatever is left of it for 400 ms. A test that ended inside that time left the listeners on the window, and the
   next test's first click was eaten. By the real road: a card up, a press outside it, the same finger's let-go. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AskCard, resetAnswerTwin } from '../ui/AskCard'
import { pressNow, pressOf, pressesSince } from '../ui/presses'
import { cardLoaded } from './card-loaded'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const TAIL = 400
const finger = { pointerType: 'touch', pointerId: 7, isPrimary: true, clientX: 10, clientY: 10 }
/** the card up over a page with one button; a press on that button, off the card, and the finger lifted. `click` is a click as a
 *  pointer makes it, with its count, and answers how many the button has heard */
function pressOffTheCard() {
  let clicks = 0, cancelled = 0
  /* a key first: the card is then raised by no press, so the press below is a press off it and not a double click's second half */
  fireEvent.keyDown(document.body, { key: 'Delete' })
  render(<div>
    <button type="button" data-testid="behind" onClick={() => { clicks++ }}>Behind</button>
    <AskCard at={null} testid="ask" label="Delete?" question="Delete?" onCancel={() => { cancelled++ }}>
      <button type="button" className="abtn primary">Cancel</button>
    </AskCard>
  </div>)
  const behind = screen.getByTestId('behind')
  const timers = vi.spyOn(window, 'setTimeout')
  act(() => { fireEvent.pointerDown(behind, finger); fireEvent.pointerUp(behind, finger) })
  expect(cancelled, 'the premise: the press off the card was its Cancel').toBe(1)
  expect(timers.mock.calls.filter(c => c[1] === TAIL), 'the premise: the let-go set the 400 ms timer').toHaveLength(1)
  timers.mockRestore()
  const click = () => { act(() => { fireEvent.click(behind, { detail: 1 }) }); return clicks }
  return { click }
}

describe('a test never leaves its press-eater to the next one', () => {
  afterEach(() => { cleanup(); vi.useRealTimers() })

  it('ended by the tests\' own switch, on made-up time: the next press goes through, and the 400 ms bring nothing', () => {
    vi.useFakeTimers()
    let mine = 0
    window.setTimeout(() => { mine++ }, TAIL)
    const { click } = pressOffTheCard()
    expect(click(), 'the premise: a click following it is eaten').toBe(0)
    const waiting = vi.getTimerCount()
    resetAnswerTwin()
    expect(vi.getTimerCount(), 'its own timer gone, and no other').toBe(waiting - 1)
    expect(click(), 'a click straight after').toBe(1)
    act(() => { vi.advanceTimersByTime(TAIL) })
    expect(mine, 'a timer the test set itself still runs').toBe(1)
    expect(click()).toBe(2)
  })

  it('and on the real clock', async () => {
    let mine = 0
    window.setTimeout(() => { mine++ }, 5)
    const { click } = pressOffTheCard()
    expect(click(), 'the premise: a click following it is eaten').toBe(0)
    resetAnswerTwin()
    expect(click()).toBe(1)
    await act(async () => { await new Promise(r => setTimeout(r, 20)) })
    expect(mine, 'a timer the test set itself still runs').toBe(1)
    expect(click()).toBe(2)
  })

  it('the card\'s file is found where vitest keeps what a test file loaded', () => {
    expect(cardLoaded()?.resetAnswerTwin).toBe(resetAnswerTwin)
  })

  /* the pairs: the first ends inside the 400 ms, ending nothing itself; the set-up (src/testing/press-eaters.ts) must have ended
     it before the second. In the third the test drops vitest's record of what it loaded (vi.resetModules) while the page still
     stands on its own card, as src/ui/msq-guard-open.test.tsx does; the fourth is any test after such a one */
  for (const clock of ['real time', 'made-up time', 'the loaded files dropped', 'after such a drop'] as const) {
    it(`a test that ends inside the 400 ms (${clock})`, () => {
      if (clock === 'made-up time') vi.useFakeTimers()
      expect(pressOffTheCard().click(), 'the premise: a click following it is eaten').toBe(0)
      if (clock === 'the loaded files dropped') vi.resetModules()
    })
    it(`and the first click of the test after it is heard (${clock})`, () => {
      let heard = 0
      render(<button type="button" data-testid="next" onClick={() => { heard++ }}>Next</button>)
      act(() => { fireEvent.click(screen.getByTestId('next'), { detail: 1 }) })
      expect(heard).toBe(1)
    })
  }

  /* THE RECORD OF PRESSES (ui/presses.ts) goes with it, by the same switch: a finger one test left down, or a tap whose click it never made, was
     in the next one's record, and the next one's first click was put down to it */
  it('a test that ends with a tap whose click never came and a finger still down', () => {
    fireEvent.pointerDown(document.body, finger); fireEvent.pointerUp(document.body, finger)
    const first = pressNow()!
    fireEvent.pointerDown(document.body, { ...finger, pointerId: 8 })
    expect([first.id, pressNow()?.id, pressesSince(first).length], 'the premise: both are in the record').toEqual([7, 8, 1])
  })
  /* (a click with no name, where that tap was: `pressNow` alone says nothing, for it ends with the turn of the page's work) */
  it('and the next one has neither in its record', () => {
    expect(pressNow()).toBeNull()
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: finger.clientX, clientY: finger.clientY })
    document.body.dispatchEvent(click)
    expect(pressOf(click)).toBeNull()
  })
})
