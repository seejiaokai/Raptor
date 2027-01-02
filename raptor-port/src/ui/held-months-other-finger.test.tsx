// @vitest-environment jsdom
import './escape'
import { act } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { app, doing, goLeaveWar, guardTeardown, settle, tid } from '../test-support/msq-guard-testkit'
import { getState } from '../leavewar/state/store'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
const original = Object.getOwnPropertyDescriptor(document, 'elementFromPoint')
afterEach(async () => {
  await guardTeardown()
  if (original) Object.defineProperty(document, 'elementFromPoint', original)
  else Reflect.deleteProperty(document, 'elementFromPoint')
})

it('after a switch a finger still down does not steer the sweep another finger has begun', async () => {
  await app()
  await goLeaveWar()
  await doing(() => { tid('open-chip')!.click() })
  const months = [...document.querySelectorAll<HTMLButtonElement>('[data-month-ix]:enabled')]
  expect(months.length).toBeGreaterThan(2)
  const read = () => JSON.stringify(getState().period.open)
  const was = read()
  const lit = () => document.querySelectorAll('.sweep-open,.sweep-close').length
  Object.defineProperty(document, 'elementFromPoint', { configurable: true,
    value: (x: number) => months[Math.round((x - 100) / 50)] })
  /* (a finger's press just after a window opened presses nothing in it) */
  await act(async () => { await new Promise(r => setTimeout(r, 900)) })
  const a = { identifier: 11, clientX: 100, clientY: 110, target: months[0]! }
  const b = { identifier: 12, clientX: 200, clientY: 110, target: months[2]! }
  const send = async (p: typeof a, type: 'down' | 'move' | 'up', touches: (typeof a)[]) => {
    await act(async () => {
      p.target.dispatchEvent(new PointerEvent('pointer' + type, { bubbles: true, cancelable: true,
        pointerType: 'touch', isPrimary: p === a, pointerId: p.identifier, clientX: p.clientX, clientY: p.clientY,
        buttons: type === 'up' ? 0 : 1, button: type === 'move' ? -1 : 0 }))
      const t = new Event('touch' + (type === 'down' ? 'start' : type === 'move' ? 'move' : 'end'),
        { bubbles: true, cancelable: true })
      Object.assign(t, { touches, changedTouches: [p], targetTouches: touches.filter(q => q === p) })
      p.target.dispatchEvent(t)
    })
  }
  await send(a, 'down', [a])
  a.clientX = 150
  await send(a, 'move', [a])
  expect(lit()).toBe(2)
  await act(async () => { window.dispatchEvent(new Event('blur')) })
  await act(async () => { window.dispatchEvent(new Event('focus')) })
  expect(lit()).toBe(0)
  expect(read()).toBe(was)
  await send(b, 'down', [a, b])
  a.clientX = 100
  await send(a, 'move', [a, b])
  expect.soft(lit()).toBeLessThan(2)
  await send(b, 'up', [a])
  await send(a, 'up', [])
  await settle()
  expect(read()).toBe(was)
}, 25000)
