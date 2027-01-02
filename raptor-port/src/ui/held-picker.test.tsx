// @vitest-environment jsdom
import { act, fireEvent } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, goInputsCal, guardTeardown, press, settle, tid } from '../test-support/msq-guard-testkit'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
const original = Object.getOwnPropertyDescriptor(document, 'elementFromPoint')
afterEach(async () => {
  await guardTeardown()
  if (original) Object.defineProperty(document, 'elementFromPoint', original)
  else Reflect.deleteProperty(document, 'elementFromPoint')
})

it('releasing just outside the people list before capture leaves no pick for a free mouse after switching', async () => {
  await app()
  await goInputsCal('member')
  await press($('#inListBtn'))
  await press($('#inNew'))
  await act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: 'Meeting' } }) })
  await press(tid('pp-several'))
  const list = tid('pp')!
  const faces = [...list.querySelectorAll<HTMLButtonElement>('[data-pp][aria-pressed="false"]')]
  expect(faces.length).toBeGreaterThan(2)
  const edge = faces.find(b => b.matches(':first-child') && b.nextElementSibling?.matches('[data-pp][aria-pressed="false"]'))!
  expect(edge).toBeTruthy()
  const beside = edge.nextElementSibling!
  const read = () => [...list.querySelectorAll<HTMLElement>('[data-pp][aria-pressed="true"]')].map(b => b.dataset.pp)
  const was = read()
  let hit: Element = edge
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => hit })
  async function send(el: Element, type: string, x: number, buttons: number) {
    hit = el
    const init = { bubbles: true, cancelable: true, clientX: x, clientY: 150,
      detail: type.startsWith('pointer') ? 0 : 1, button: type === 'pointermove' ? -1 : 0, buttons }
    await act(async () => {
      el.dispatchEvent(type.startsWith('mouse') ? new MouseEvent(type, init) :
        new PointerEvent(type, { ...init, pointerId: 1, pointerType: 'mouse', isPrimary: true }))
    })
  }
  await send(edge, 'pointerdown', 102, 1)
  await send(edge, 'mousedown', 102, 1)
  act(() => edge.focus())
  // One sample outside the left edge of the picker, in the window margin.
  const margin = list.parentElement!
  await send(margin, 'pointermove', 87, 1)
  await send(margin, 'pointerup', 87, 0)
  await send(margin, 'mouseup', 87, 0)
  await send(margin, 'click', 87, 0)
  expect(read()).toEqual(was)
  await act(async () => { window.dispatchEvent(new Event('blur')) })
  await act(async () => { window.dispatchEvent(new Event('focus')) })
  expect(edge.isConnected && beside.isConnected).toBe(true)
  expect(read()).toEqual(was)
  await send(edge, 'pointermove', 111, 0)
  await send(beside, 'pointermove', 200, 0)
  await settle()
  expect(list.isConnected).toBe(true)
  expect(read()).toEqual(was)
}, 25000)
