// @vitest-environment jsdom
/* A grade carried by its grip in the Grades window, and another window takes the keys: it goes back, and letting go moves nothing. */
import { act } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { app, doing, goLeaveWar, guardTeardown, settle, tid } from '../test-support/msq-guard-testkit'
import { liveGrades } from '../leavewar/state/store'
import { setBalancesUp } from '../leavewar/ui/lwnav'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { delete (document as any).elementFromPoint; await doing(() => setBalancesUp(false)); await guardTeardown() })

const send = async (type: string, el: Element, buttons: number) => {
  await act(async () => {
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: type === 'pointermove' ? -1 : 0, buttons, clientX: 10, clientY: 10 }))
  })
  await settle()
}

it.each([true, false])('another window in the middle of the carry = %s', async switched => {
  await app('hunter'); await goLeaveWar()
  await doing(() => setBalancesUp(true)); await doing(() => { tid('bal-grades')!.click() })
  const ids = () => liveGrades().map(g => g.id), was = ids()
  const over = tid('grade-row-' + was[2])!
  ;(document as any).elementFromPoint = () => over
  await send('pointerdown', tid('grade-grip-' + was[0])!, 1); await send('pointermove', over, 1)
  expect(tid('grade-row-' + was[0])!.className, 'the premise: in the hand').toMatch(/\bdragging\b/)
  if (switched) {
    await act(async () => { window.dispatchEvent(new Event('blur')) })
    await act(async () => { window.dispatchEvent(new Event('focus')) })
  }
  await send('pointermove', over, 1); await send('pointerup', over, 0)
  expect(ids().join() === was.join(), 'the order as it was').toBe(switched)
})
