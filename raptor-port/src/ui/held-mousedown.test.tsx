// @vitest-environment jsdom
/* A control that asks as the mouse goes down, by the browser's `mousedown` and not its `pointerdown`: that press is no hold of its own. With the right button down
   since before it, something is held. */
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { DiscardCard } from './DiscardCard'
import { askDiscard, discardStanding } from './discard'
import { resetAnswerTwin } from './AskCard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const made: Element[] = []
afterEach(() => { act(() => { discardStanding()?.answer(false) }); resetAnswerTwin(); cleanup(); for (const n of made.splice(0)) n.remove() })
const make = (tag: string) => { const el = document.createElement(tag); document.body.append(el); made.push(el); return el }
const ev = (type: string, button: number, buttons: number) => new PointerEvent(type, {
  bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button, buttons, clientX: 10, clientY: 10 })

it.each([false, true])('the right button down since before it = %s', async other => {
  render(<DiscardCard />)
  const b = make('button'), form = make('div')
  b.addEventListener('mousedown', e => { if (e.button === 0) void askDiscard({ forms: [{ name: 'A form', open: () => true, el: () => form }], at: null }) })
  await act(async () => {
    const all = other ? [ev('pointerdown', 2, 2), ev('mousedown', 2, 2), ev('pointermove', 0, 3), ev('mousedown', 0, 3)] : [ev('pointerdown', 0, 1), ev('mousedown', 0, 1)]
    for (const e of all) b.dispatchEvent(e)
  })
  expect(!!discardStanding()).toBe(!other)
})
