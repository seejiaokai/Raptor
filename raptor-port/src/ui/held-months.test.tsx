// @vitest-environment jsdom
import './escape'
import { act, fireEvent } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { app, doing, escape, goLeaveWar, guardTeardown, settle, tid } from '../test-support/msq-guard-testkit'
import { getState } from '../leavewar/state/store'
import { pressOf } from './presses'
import { keyPress } from '../test-support/msq-guard-drops-kit'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
const original = Object.getOwnPropertyDescriptor(document, 'elementFromPoint')
afterEach(async () => {
  await guardTeardown()
  if (original) Object.defineProperty(document, 'elementFromPoint', original)
  else Reflect.deleteProperty(document, 'elementFromPoint')
})

it('closing the bidding window by keyboard retires the pending release', async () => {
  await app()
  await goLeaveWar()
  await doing(() => { tid('open-chip')!.click() })
  const months = [...document.querySelectorAll<HTMLButtonElement>('[data-month-ix]:enabled')]
  expect(months.length).toBeGreaterThan(2)
  const first = months[0]!, next = months[1]!
  const ranges = () => JSON.stringify(getState().period.open)
  const was = ranges()
  const init = { pointerId: 1, pointerType: 'mouse', isPrimary: true, clientY: 110, button: 0 }
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => next })
  await act(async () => {
    fireEvent.pointerDown(first, { ...init, clientX: 112, buttons: 1 })
    fireEvent.mouseDown(first, { ...init, clientX: 112, buttons: 1 })
    first.focus()
    fireEvent.pointerMove(next, { ...init, clientX: 156, button: -1, buttons: 1 })
  })
  expect(document.querySelectorAll('.sweep-open,.sweep-close').length).toBeGreaterThan(1)
  // The close button precedes the first enabled month. Model native backward tabbing.
  const close = tid('open-dates-close')!
  await act(async () => {
    if (fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })) close.focus()
    fireEvent.keyUp(close, { key: 'Tab', shiftKey: true })
  })
  expect(document.activeElement).toBe(close)
  await keyPress(close, 'close')
  expect(tid('open-dates')).toBeNull()
  expect(ranges()).toBe(was)
  const behind = document.querySelector<HTMLElement>('.mx-wrap')!
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => behind })
  await act(async () => {
    fireEvent.pointerUp(behind, { ...init, clientX: 156, buttons: 0 })
    fireEvent.mouseUp(behind, { ...init, clientX: 156, buttons: 0 })
  })
  await settle()
  expect(ranges()).toBe(was)
}, 25000)

for (const mode of ['escape alone', 'escape with right held', 'switch with right held']) {
  it('a cancelled sweep ends on its first month, ' + mode, async () => {
    const other = mode !== 'escape alone'
    await app()
    await goLeaveWar()
    await doing(() => { tid('open-chip')!.click() })
    const months = () => [...document.querySelectorAll<HTMLButtonElement>('[data-month-ix]:enabled')]
    expect(months().length).toBeGreaterThan(2)
    const first = months()[0]!, next = months()[1]!
    const read = () => ({
      buttons: months().map(b => b.dataset.state),
      ranges: JSON.stringify(getState().period.open),
    })
    const was = read()
    const lit = () => document.querySelectorAll('.sweep-open,.sweep-close').length
    let over = first
    Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => over })
    // Opposite corners, each about six pixels inside the same desktop button.
    let x = 106, y = 106
    const send = async (type: string, button: number, buttons: number) => {
      const init = { bubbles: true, cancelable: true, clientX: x, clientY: y,
        detail: type.startsWith('pointer') ? 0 : 1, button, buttons }
      const e = type.startsWith('mouse') ? new MouseEvent(type, init) :
        new PointerEvent(type, { ...init, pointerId: 1, pointerType: 'mouse', isPrimary: true })
      await act(async () => { over.dispatchEvent(e) })
      return e
    }
    const down = await send('pointerdown', 0, 1)
    await send('mousedown', 0, 1)
    act(() => first.focus())
    over = next
    x = 158
    await send('pointermove', -1, 1)
    expect(lit()).toBeGreaterThan(1)
    if (mode === 'switch with right held') {
      await act(async () => { window.dispatchEvent(new Event('blur')) })
      await act(async () => { window.dispatchEvent(new Event('focus')) })
    } else await escape()
    expect(lit()).toBe(0)
    expect(read()).toEqual(was)
    over = first
    x = 132
    y = 128
    await send('pointermove', -1, 1)
    if (other) {
      await send('pointermove', 2, 3)
      await send('mousedown', 2, 3)
      await send('pointermove', 0, 2)
    } else await send('pointerup', 0, 0)
    await send('mouseup', 0, other ? 2 : 0)
    const click = await send('click', 0, other ? 2 : 0)
    if (other) {
      await send('pointerup', 2, 0)
      await send('mouseup', 2, 0)
      await send('contextmenu', 2, 0)
    }
    await settle()
    expect({ ...read(), refused: click.defaultPrevented },
      'click matched the original press = ' + (pressOf(click) === pressOf(down))).toEqual({ ...was, refused: true })
    // The browser takes the key that closes its menu. The next left press must work.
    over = months()[0]!
    await send('pointerdown', 0, 1)
    await send('mousedown', 0, 1)
    await send('pointerup', 0, 0)
    await send('mouseup', 0, 0)
    await send('click', 0, 0)
    await settle()
    expect(read().ranges).not.toBe(was.ranges)
  }, 25000)
}
