// @vitest-environment jsdom
/* THE EVENT WINDOW ON A PHONE, THE KEYS UP: A LETTER TYPED MOVES NOTHING (his D1048, D1412 for the box he types in). Save is held at
   the window's foot by the style alone (his D4747). The one scroll by script, for a box typed in while out of sight (eventfoot.ts `bring`), needs a layout this
   simulated browser has not: a real one proves it, and that no other press scrolls, with the keys up and down (e2e/eventfoot-leavewar.spec.ts).
   A small model of the window's layout: its rows' heights, its greatest height, and a scroll that stops at its ends. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { resetSched } from '../../engine/publish'
import { stashClear } from '../../engine/weekstash'
import { Matrix } from './Matrix'
import { EventSheet } from './EventSheet'

useMsqWorld()
beforeEach(() => { resetSched(); stashClear(); signInAs('saber') })
afterEach(cleanup)
const WED = '2026-07-15'
const el = (t: string) => screen.getByTestId(t)
const press = (t: string) => fireEvent.click(el(t))
const FULL = 618, KEYS = 360, NAME = 155
type W = { tall: (max: number) => void; name: () => number; swipeTo: (v: number) => void }
function model(run: (w: W) => void) {
  const win = el('event-sheet')
  const has = (t: string) => !!win.querySelector(`[data-testid="${t}"]`)
  let max = FULL, at = 0
  const tall = () => has('types-done') ? 300 : 340 + (has('event-picker') ? 290 : 0) + (has('event-kindrow') ? 60 : 0) + (has('event-readout') ? 30 : 0)
  const end = () => Math.max(0, tall() - max), held = () => (at = Math.min(Math.max(at, 0), end()))
  Object.defineProperty(win, 'scrollTop', { configurable: true, get: held, set: (v: number) => { at = v; held() } })
  try {
    run({
      /* the window's greatest height changes — the keys, the phone turned, the browser's own bar — and nothing is drawn anew; a scroll is
         heard only where the browser itself had to move the contents */
      tall: m => { max = m; const was = at; if (held() !== was) fireEvent.scroll(win) },
      name: () => NAME - held(),
      swipeTo: v => { win.scrollTop = v; fireEvent.scroll(win) },
    })
  } finally { delete (win as { scrollTop?: number }).scrollTop }
}
const letter = (value: string) => fireEvent.input(el('event-text'), { target: { value } })

it('a new event from the Events list: Name tapped, the keys up, the first letter — the box he types in stays where it is (D1412)', () => {
  render(<EventSheet line={0} date={WED} fresh onClose={() => {}} />)
  model(w => {
    press('event-text'); w.tall(KEYS)
    expect(w.name()).toBe(NAME)
    letter('E')
    expect(el('event-kindrow')).toBeTruthy()
    expect(w.name(), 'the first letter').toBe(NAME)
    letter('Ex'); expect(w.name(), 'the second').toBe(NAME)
  })
})
it('"A range" on one date, Name tapped, the keys up, his own swipe: the first letter leaves the box where his swipe put it', () => {
  render(<Matrix />); press(`event-0-${WED}`)
  model(w => {
    press('event-scope-range'); press('event-text'); w.tall(KEYS); w.swipeTo(60)
    const his = w.name()
    letter('E')
    expect([his, w.name()]).toEqual([NAME - 60, NAME - 60])
  })
})
it('no keys to shorten the window (a keyboard of its own): a letter typed still scrolls nothing', () => {
  render(<Matrix />); press(`event-0-${WED}`)
  model(w => {
    press('event-scope-range'); press('event-text')
    const his = w.name()
    letter('E')
    expect(el('event-kindrow')).toBeTruthy()
    expect(w.name()).toBe(his)
  })
})
