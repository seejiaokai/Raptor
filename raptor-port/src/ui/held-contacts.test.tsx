// @vitest-environment jsdom
import './escape'
import { act, fireEvent } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, escape, goInputsCal, guardTeardown, openBoard, press, settle, tid, typeIn } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { discardStanding } from './discard'
import { DRAG } from './drag'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => {
  act(() => { discardStanding()?.answer(false) })
  await guardTeardown()
})
async function edit() {
  await app()
  await goInputsCal('member')
  await keyPress($('#inGear'), 'settings')
  await press(tid('iset-memberfile'))
  await typeIn('[data-testid="iset-lead"]', '10')
}
const asked = () => !!tid('discard-card')
const switchOut = async () => {
  await act(async () => { window.dispatchEvent(new Event('blur')) })
  await act(async () => { window.dispatchEvent(new Event('focus')) })
}
async function point(el: Element, type: string, kind: string, id: number, buttons: number, x: number) {
  await act(async () => {
    const init = { bubbles: true, cancelable: type !== 'pointercancel', button: type === 'pointermove' ? -1 : 0,
      buttons, clientX: x, clientY: 190, detail: type.startsWith('mouse') ? 1 : 0 }
    el.dispatchEvent(type.startsWith('mouse') ? new MouseEvent(type, init) :
      new PointerEvent(type, { ...init, pointerId: id, pointerType: kind, isPrimary: id !== 8 }))
  })
}
it('a finger released on the old board day cannot leave a person in hand through a switch', async () => {
  await app()
  await openBoard()
  const next = $('#sbDays [data-sbtab="1"]')!
  const seat = $('#sbBoard .seat[data-slot][data-drag]')!
  expect(seat).toBeTruthy()
  const original = Object.getOwnPropertyDescriptor(document, 'elementFromPoint')
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => seat })
  const contact = { identifier: 7, target: seat, clientX: 300, clientY: 190 }
  const touch = (type: string, list: object[]) => {
    const e = new Event(type, { bubbles: true, cancelable: true })
    Object.assign(e, { touches: list, targetTouches: list, changedTouches: [contact] })
    seat.dispatchEvent(e)
  }
  try {
    act(() => next.focus())
    await point(seat, 'pointerdown', 'touch', 7, 1, 300)
    await act(async () => { touch('touchstart', [contact]); await new Promise(r => setTimeout(r, 235)) })
    expect($('.tdghost')).toBeTruthy()
    expect(document.activeElement).toBe(next)
    await act(async () => { fireEvent.keyDown(next, { key: 'Enter' }) })
    await settle()
    expect(seat.isConnected).toBe(false)
    // As on a turned month, the removed target receives the cancel and the touch end.
    await point(seat, 'pointercancel', 'touch', 7, 0, 300)
    await act(async () => { touch('touchend', []) })
    await switchOut()
    expect([!!$('.tdghost'), !!DRAG, document.body.classList.contains('tdrag')]).toEqual([false, false, false])
  } finally {
    if (original) Object.defineProperty(document, 'elementFromPoint', original)
    else Reflect.deleteProperty(document, 'elementFromPoint')
  }
}, 25000)

for (const hover of [false, true]) {
  it('the returning mouse reports a button down, pen hover first = ' + hover, async () => {
    await edit()
    const hint = $('[data-testid="win-inputsset"] p.sset-hint')!
    await point(hint, 'pointerdown', 'mouse', 1, 1, 135)
    await point(hint, 'mousedown', 'mouse', 1, 1, 135)
    await switchOut()
    if (hover) await point(hint, 'pointermove', 'pen', 3, 0, 240)
    await point(hint, 'pointermove', 'mouse', 1, 1, 155)
    await escape()
    const during = asked()
    await point(hint, 'pointerup', 'mouse', 1, 0, 155)
    await point(hint, 'mouseup', 'mouse', 1, 0, 155)
    if (!during) await escape()
    expect({ during, after: asked() }).toEqual({ during: false, after: true })
  }, 25000)
}
for (const pair of [false, true]) {
  it('the last finger lifts from a closed calendar, shared target = ' + pair, async () => {
    await edit()
    await press(tid('iset-days'))
    const hint = $('.days-hint')!
    expect(hint.isConnected).toBe(true)
    const touches = new Map<number, object>()
    async function finger(id: number, start: boolean) {
      const x = id === 7 ? 140 : 260
      const contact = { identifier: id, target: hint, clientX: x, clientY: 190 }
      if (start) touches.set(id, contact)
      else touches.delete(id)
      if (hint.isConnected) await point(hint, start ? 'pointerdown' : 'pointerup', 'touch', id, start ? 1 : 0, x)
      await act(async () => {
        const e = new Event(start ? 'touchstart' : 'touchend', { bubbles: true, cancelable: true })
        Object.assign(e, { touches: [...touches.values()], targetTouches: [...touches.values()], changedTouches: [contact] })
        hint.dispatchEvent(e)
      })
    }
    await finger(7, true)
    if (pair) { await finger(8, true); await finger(8, false) }
    await escape()
    expect(hint.isConnected).toBe(false)
    await point(hint, 'pointercancel', 'touch', 7, 0, 140)
    await escape()
    expect(asked(), 'first finger still down').toBe(false)
    await finger(7, false)
    await escape()
    const afterLift = asked()
    if (!afterLift) { await switchOut(); await escape() }
    expect({ afterLift, afterRecovery: asked() }).toEqual({ afterLift: true, afterRecovery: true })
  }, 25000)
}
