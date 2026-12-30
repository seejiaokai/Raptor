// @vitest-environment jsdom
/* THE EVENT WINDOW ON A PHONE, THE KEYS UP: A LETTER TYPED MOVES NOTHING, AND A PRESS HOLDS SAVE WHERE IT STOOD AT THAT PRESS
   (keepbelow.ts useKeepBelowStill — his D1048, D1412 for the box he types in; D2030, D4185 for Save).
   The keyboard shortens the window by its own style (Sheet.tsx useKeyboardInset) with nothing of the event window drawn anew and, where
   the box is already in sight, nothing scrolled: so the place kept for Save is the one from before the keys. A small model of the window's
   layout, as eventsheet-outofdate.test.tsx's: its rows' heights, its greatest height, and a scroll that stops at its ends. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { resetSched, setDayApproved, signOf } from '../../engine/publish'
import { stashClear } from '../../engine/weekstash'
import { Matrix } from './Matrix'
import { EventSheet } from './EventSheet'

useMsqWorld()
beforeEach(() => { resetSched(); stashClear(); signInAs('saber') })
afterEach(cleanup)
const WED = '2026-07-15', DI: Record<string, number> = { [WED]: 2 }
const publish = (...days: string[]) => act(() => { for (const d of days) { Object.assign(signOf(DI[d]!), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); setDayApproved(DI[d]!, true) } })
const el = (t: string) => screen.getByTestId(t)
const press = (t: string) => fireEvent.click(el(t))
const PH = 'event-quick-0'
const FULL = 618, KEYS = 360, FOOT = 760, PLACE = 43, NAME = 155
type W = { tall: (max: number) => void; name: () => number; save: () => number; swipeTo: (v: number) => void }
function model(run: (w: W) => void) {
  const box = Element.prototype.getBoundingClientRect, win = el('event-sheet')
  const has = (t: string) => !!win.querySelector(`[data-testid="${t}"]`)
  let max = FULL, at = 0
  const tall = () => has('types-done') ? 300 : 340 + (has('event-picker') ? 290 : 0) + (has('event-outofdate') ? 42 : 0) + (has('event-kindrow') ? 60 : 0) + (has('event-readout') ? 30 : 0)
  const end = () => Math.max(0, tall() - max), held = () => (at = Math.min(Math.max(at, 0), end()))
  Object.defineProperty(win, 'scrollTop', { configurable: true, get: held, set: (v: number) => { at = v; held() } })
  /* Save's top, from the window's foot upward */
  const save = () => PLACE + held() - end()
  Element.prototype.getBoundingClientRect = function (this: Element) {
    if (this === win) return new DOMRect(0, FOOT - Math.min(tall(), max), 402, Math.min(tall(), max))
    if (this.getAttribute('data-testid') === 'event-apply') return new DOMRect(300, FOOT - save(), 60, 30)
    return box.call(this)
  }
  try {
    run({
      /* the window's greatest height changes — the keys, the phone turned, the browser's own bar — and nothing is drawn anew; a scroll is
         heard only where the browser itself had to move the contents */
      tall: m => { max = m; const was = at; if (held() !== was) fireEvent.scroll(win) },
      name: () => NAME - held(), save,
      swipeTo: v => { win.scrollTop = v; fireEvent.scroll(win) },
    })
  } finally { Element.prototype.getBoundingClientRect = box; delete (win as { scrollTop?: number }).scrollTop }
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
it('no keys to shorten the window (a keyboard of its own): a letter typed still scrolls nothing — Save is held for a press, never for a letter', () => {
  render(<Matrix />); press(`event-0-${WED}`)
  model(w => {
    press('event-scope-range'); press('event-text')
    const his = w.name()
    letter('E')
    expect(el('event-kindrow')).toBeTruthy()
    expect(w.name()).toBe(his)
  })
})
it('a press reads Save’s place afresh: the window made shorter with nothing drawn or scrolled, then a preset pressed — Save stays where it stood at the press', () => {
  publish(WED)
  render(<Matrix />); press(`event-0-${WED}`)
  model(w => {
    press('event-quick-2'); press('event-scope-range')   // (a preset first, so the window is drawn, and measured, as the model lays it out)
    expect(w.save()).toBe(PLACE)
    w.tall(KEYS)                                   // the keys up over a box already in sight; or the phone turned
    const stood = w.save()
    expect(stood).toBeLessThan(0)                  // under the shorter window's foot
    press(PH)                                      // the published days' line comes above Save
    expect([!!el('event-outofdate'), w.save()]).toEqual([true, stood])
    w.tall(FULL)                                   // …and tall again, nothing drawn or scrolled
    const back = w.save()
    press('event-quick-2'); expect(w.save(), 'the line gone').toBe(back)
  })
})
it('a letter, then a press: the press holds Save as any press does (the letter is not remembered past its own drawing)', () => {
  publish(WED)
  render(<Matrix />); press(`event-0-${WED}`)
  model(w => {
    press('event-scope-range'); press('event-text'); w.tall(KEYS)
    letter('E'); w.tall(FULL); w.swipeTo(60)       // the keys down again, and his swipe to the dates
    const stood = w.save()
    press(PH)
    expect([!!el('event-outofdate'), w.save()]).toEqual([true, stood])
  })
})
it('letters typed in the presets’ view, which draw nothing of the event anew, then Done: Save is back where it stood', () => {
  render(<Matrix />); press(`event-0-${WED}`)
  model(w => {
    press(PH); press('event-scope-range')
    expect(w.save()).toBe(PLACE)
    press('event-edit-types'); w.save()            // (read there: the presets are shorter than the window, so a browser puts it back at its top)
    fireEvent.input(el('evtype-add-name'), { target: { value: 'X' } }); fireEvent.input(el('evtype-add-name'), { target: { value: 'Xy' } })
    press('types-done')
    expect(w.save()).toBe(PLACE)
  })
})
