// @vitest-environment jsdom
import './escape'
import { act } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, escape, goInputsCal, guardTeardown, press, settle, tap } from '../test-support/msq-guard-testkit'
import { PLANPUCKS } from '../state/plan'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
const hits = Object.getOwnPropertyDescriptor(document, 'elementsFromPoint')
afterEach(async () => {
  if (hits) Object.defineProperty(document, 'elementsFromPoint', hits)
  else Reflect.deleteProperty(document, 'elementsFromPoint')
  await guardTeardown()
})
const day = (n: number) => $(`[data-icday="2026-07-${n}"]`)!
async function send(el: Element, type: string, buttons: number, x: number, y: number) {
  const init = { bubbles: type !== 'pointerleave', cancelable: !/cancel|leave/.test(type),
    clientX: x, clientY: y, buttons, button: /move|cancel|leave/.test(type) ? -1 : 0,
    detail: type.startsWith('pointer') ? 0 : 1 }
  await act(async () => {
    el.dispatchEvent(type.startsWith('mouse') ? new MouseEvent(type, init) :
      new PointerEvent(type, { ...init, pointerType: 'mouse', pointerId: 1, isPrimary: true }))
  })
}

for (const outside of [false, true]) {
  it('cancel before losing focus, mouse off the month = ' + outside, async () => {
    await app()
    await goInputsCal('member')
    await tap(day(15), 'the day')
    const old = new Set(PLANPUCKS.map(p => p.id))
    await press($('#icAddPuck'))
    await press($('#icNewNotePpl'))
    await press($('.ic-pickp:not(.already)'))
    await press($('#icPickOk'))
    await escape()
    const id = PLANPUCKS.find(p => !old.has(p.id))!.id
    const date = () => PLANPUCKS.find(p => p.id === id)?.date
    const chip = [...document.querySelectorAll<HTMLElement>('.ic-pks[data-icdrag]')].find(n => n.dataset.pid === id)!
    const gear = $('#inGear')!
    Object.defineProperty(document, 'elementsFromPoint', { configurable: true,
      value: (x: number, y: number) => y < 140 ? [gear] : x < 300 ? [chip, day(15)] : [day(16)] })
    expect(date()).toBe('2026-07-15')
    await send(chip, 'pointerdown', 1, 210, 310)
    await send(chip, 'mousedown', 1, 210, 310)
    await send(day(15), 'pointermove', 1, 260, 310)
    await send(day(16), 'pointermove', 1, 355, 310)
    expect($('.ic-ghost')).toBeTruthy()
    if (outside) {
      await send($('.ib-grid')!, 'pointerleave', 1, 730, 100)
      await send(gear, 'pointermove', 1, 730, 100)
      await send(gear, 'pointercancel', 0, 730, 100)
    } else await send(day(16), 'pointercancel', 0, 355, 310)
    await act(async () => { window.dispatchEvent(new Event('blur')) })
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    const carried = !!$('.ic-ghost')
    await send(day(16), 'pointermove', 0, 355, 310)
    await send(day(16), 'pointerdown', 1, 355, 310)
    await send(day(16), 'mousedown', 1, 355, 310)
    await send(day(16), 'pointerup', 0, 355, 310)
    await send(day(16), 'mouseup', 0, 355, 310)
    await send(day(16), 'click', 0, 355, 310)
    await settle()
    expect({ carried, day: date() }).toEqual({ carried: false, day: '2026-07-15' })
  }, 25000)
}
