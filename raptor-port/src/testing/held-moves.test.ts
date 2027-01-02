// @vitest-environment jsdom
/* What the tests' own helper (testing/held-moves.ts) says of a made-up press whose test left `buttons` out: the button it names, as a browser does. */
import { expect, it } from 'vitest'
import { anyHeld, holdOf } from '../ui/holds'

it.each([[0, 1], [1, 4], [2, 2]])('a press of button %i says buttons = %i', (button, buttons) => {
  expect(new PointerEvent('pointerdown', { button }).buttons).toBe(buttons)
})
it('a right press made up so is that press alone: while it lands, nothing else is held', () => {
  let held: boolean | null = null, all = 0
  const ask = (e: Event) => { held = anyHeld(); all = holdOf(e as PointerEvent)?.buttons ?? 0 }
  document.body.addEventListener('pointerdown', ask, { once: true })
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 2 }))
  expect({ held, all }).toEqual({ held: false, all: 2 })
})
