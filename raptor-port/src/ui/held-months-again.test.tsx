// @vitest-environment jsdom
import './escape'
import { act } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { app, doing, goLeaveWar, guardTeardown, settle, tid } from '../test-support/msq-guard-testkit'
import { getState } from '../leavewar/state/store'
import { pressOf } from './presses'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
const original = Object.getOwnPropertyDescriptor(document, 'elementFromPoint')
afterEach(async () => {
  await guardTeardown()
  if (original) Object.defineProperty(document, 'elementFromPoint', original)
  else Reflect.deleteProperty(document, 'elementFromPoint')
})

const ranges = () => JSON.stringify(getState().period.open)
const lit = () => document.querySelectorAll('.sweep-open,.sweep-close').length
async function sweep(cancel?: 'inside' | 'outside') {
  await app()
  await goLeaveWar()
  await doing(() => { tid('open-chip')!.click() })
  const months = [...document.querySelectorAll<HTMLButtonElement>('[data-month-ix]:enabled')]
  expect(months.length).toBeGreaterThan(2)
  const before = ranges()
  let hit: HTMLElement = months[0]!
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => hit })
  async function send(index: number, type: string, button: number, buttons: number, count = 1) {
    hit = months[index]!
    const init = { bubbles: true, cancelable: type !== 'pointercancel', button, buttons, clientX: 120 + 50 * index,
      clientY: 120, detail: type.startsWith('pointer') ? 0 : count }
    const event = type.startsWith('mouse') || type === 'dblclick' ? new MouseEvent(type, init) :
      new PointerEvent(type, { ...init, pointerType: 'mouse', pointerId: 1, isPrimary: true })
    await act(async () => { hit.dispatchEvent(event) })
    return event
  }
  const down = await send(0, 'pointerdown', 0, 1)
  await send(0, 'mousedown', 0, 1)
  act(() => months[0]!.focus())
  await send(1, 'pointermove', -1, 1)
  expect(lit()).toBeGreaterThan(1)
  const heading = tid('open-dates')!.querySelector<HTMLElement>('.bidsheet-hd')!
  async function above(type: string, button: number, buttons: number) {
    hit = heading
    const init = { bubbles: true, cancelable: type !== 'pointercancel', button, buttons,
      clientX: 170, clientY: 70, detail: type.startsWith('pointer') ? 0 : 1 }
    const e = type.startsWith('mouse') ? new MouseEvent(type, init) :
      new PointerEvent(type, { ...init, pointerType: 'mouse', pointerId: 1, isPrimary: true })
    await act(async () => { heading.dispatchEvent(e) })
    return !e.defaultPrevented
  }
  if (cancel === 'outside') {
    await above('pointermove', -1, 1)
    await above('pointercancel', -1, 0)
  } else if (cancel === 'inside') await send(1, 'pointercancel', -1, 0)
  await act(async () => { window.dispatchEvent(new Event('blur')) })
  if (!cancel) expect(lit()).toBe(0)
  expect(ranges()).toBe(before)
  await act(async () => { window.dispatchEvent(new Event('focus')) })
  return { before, down, send, above, months, pointAt: (el: HTMLElement) => { hit = el } }
}

for (const place of ['inside', 'outside'] as const) {
  it('cancel ' + place + ' the strip just before switching windows', async () => {
    const { before, above } = await sweep(place)
    const stillLit = lit() > 0
    await above('pointermove', -1, 0)
    const mouse = await above('pointerdown', 0, 1)
    if (mouse) await above('mousedown', 0, 1)
    await above('pointerup', 0, 0)
    if (mouse) await above('mouseup', 0, 0)
    await above('click', 0, 0)
    await settle()
    expect({ stillLit, saved: ranges() !== before }).toEqual({ stillLit: false, saved: false })
  }, 25000)
}

for (const elapsed of [500, 9000]) {
  it('same left button released first after ' + elapsed + ' ms', async () => {
    const { before, down, send } = await sweep()
    // Only advance elapsed time. There is no pause in delivery of the release or its click.
    const real = performance.now.bind(performance)
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => real() + elapsed)
    try {
      await send(0, 'pointermove', -1, 1)
      await send(0, 'pointermove', 2, 3)
      await send(0, 'mousedown', 2, 3)
      await send(0, 'pointermove', 0, 2)
      await send(0, 'mouseup', 0, 2)
      const click = await send(0, 'click', 0, 2)
      await send(0, 'pointerup', 2, 0)
      await send(0, 'mouseup', 2, 0)
      await send(0, 'contextmenu', 2, 0)
      await settle()
      expect({ same: pressOf(click) === pressOf(down), saved: ranges() !== before })
        .toEqual({ same: true, saved: false })
    } finally { clock.mockRestore() }
  }, 25000)
}

for (const right of [false, true]) {
  it('fresh click two months away after lifting elsewhere, right held = ' + right, async () => {
    const { send, before, down } = await sweep()
    // The left button came up in the other program. Return with no button down.
    await send(2, 'pointermove', -1, 0)
    if (right) {
      await send(2, 'pointerdown', 2, 2)
      await send(2, 'mousedown', 2, 2)
    }
    const other = right ? 2 : 0
    await send(2, right ? 'pointermove' : 'pointerdown', 0, other | 1)
    await send(2, 'mousedown', 0, other | 1)
    await send(2, right ? 'pointermove' : 'pointerup', 0, other)
    await send(2, 'mouseup', 0, other)
    const click = await send(2, 'click', 0, other)
    if (right) {
      await send(2, 'pointerup', 2, 0)
      await send(2, 'mouseup', 2, 0)
      await send(2, 'contextmenu', 2, 0)
    }
    await settle()
    expect({ old: pressOf(click) === pressOf(down), saved: ranges() !== before })
      .toEqual({ old: false, saved: true })
    if (!right) {
      const once = ranges()
      await send(2, 'pointerdown', 0, 1)
      await send(2, 'mousedown', 0, 1, 2)
      await send(2, 'pointerup', 0, 0)
      await send(2, 'mouseup', 0, 0, 2)
      await send(2, 'click', 0, 0, 2)
      await send(2, 'dblclick', 0, 0, 2)
      await settle()
      expect(ranges()).not.toEqual(once)
    }
  }, 25000)
}

it('a named finger tap beside a returning held mouse gets its own click', async () => {
  const { before, send, months, pointAt } = await sweep()
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 750)) })
  await send(0, 'pointermove', -1, 1)
  const el = months[2]!
  pointAt(el)
  const contact = { identifier: 11, target: el, clientX: 220, clientY: 120 }
  const init = { bubbles: true, cancelable: true, pointerId: 11, pointerType: 'touch', isPrimary: true,
    button: 0, clientX: 220, clientY: 120 }
  const down = new PointerEvent('pointerdown', { ...init, buttons: 1 })
  const click = new PointerEvent('click', { ...init, buttons: 0, detail: 1 })
  await act(async () => {
    el.dispatchEvent(down)
    el.dispatchEvent(Object.assign(new Event('touchstart', init), { touches: [contact], targetTouches: [contact], changedTouches: [contact] }))
    el.dispatchEvent(new PointerEvent('pointerup', { ...init, buttons: 0 }))
    el.dispatchEvent(Object.assign(new Event('touchend', init), { touches: [], targetTouches: [], changedTouches: [contact] }))
    el.dispatchEvent(new MouseEvent('mousedown', { ...init, buttons: 1, detail: 1 }))
    el.dispatchEvent(new MouseEvent('mouseup', { ...init, buttons: 0, detail: 1 }))
    el.dispatchEvent(click)
  })
  await settle()
  expect(pressOf(click)).toBe(pressOf(down))
  expect(ranges()).not.toBe(before)
  const tapped = ranges()
  await send(0, 'pointerup', 0, 0)
  await send(0, 'mouseup', 0, 0)
  await send(0, 'click', 0, 0)
  expect(ranges()).toBe(tapped)
}, 25000)
