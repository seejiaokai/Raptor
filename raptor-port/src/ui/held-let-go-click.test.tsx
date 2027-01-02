// @vitest-environment jsdom
/* A month of "Open for bidding" pressed and not moved, another window and back with the button still down, let go on the very month: the click the browser then
   sends opens and closes nothing. And the next press of the same month is an ordinary one. */
import { act } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { app, doing, goLeaveWar, guardTeardown, settle, tid } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { delete (document as any).elementFromPoint; await guardTeardown() })

const send = async (type: string, el: Element, buttons: number) => {
  await act(async () => {
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: type === 'pointermove' ? -1 : 0, buttons, clientX: 10, clientY: 10, detail: type === 'click' ? 1 : 0 }))
  })
  await settle()
}
const months = () => [...document.querySelectorAll<HTMLButtonElement>('[data-month-ix]')].filter(b => !b.disabled)
const states = () => months().map(b => b.dataset.state).join()

it.each([true, false])('another window in the middle of the press = %s', async switched => {
  await app('hunter'); await goLeaveWar(); await doing(() => { tid('open-chip')!.click() })
  ;(document as any).elementFromPoint = () => months()[0]!
  const was = states()
  await send('pointerdown', months()[0]!, 1)
  if (switched) {
    await act(async () => { window.dispatchEvent(new Event('blur')) })
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await send('pointermove', months()[0]!, 1)
  }
  await send('pointerup', months()[0]!, 0); await send('click', months()[0]!, 0)
  expect(states() === was, 'nothing opened or closed').toBe(switched)
  if (!switched) return
  await send('pointerdown', months()[0]!, 1); await send('pointerup', months()[0]!, 0); await send('click', months()[0]!, 0)
  expect(states() === was, 'the next press of it is swallowed').toBe(false)
})
