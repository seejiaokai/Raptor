// @vitest-environment jsdom
import './escape'
import { act, fireEvent } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, goInputsCal, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
const hit = Object.getOwnPropertyDescriptor(document, 'elementFromPoint')
afterEach(async () => {
  if (hit) Object.defineProperty(document, 'elementFromPoint', hit)
  else Reflect.deleteProperty(document, 'elementFromPoint')
  await guardTeardown()
})
for (const elapsed of [200, 500]) {
  it('Enter on a third face ' + elapsed + ' ms after a finger sweep', async () => {
    await app()
    await goInputsCal('member')
    await press($('#inListBtn'))
    await press($('#inNew'))
    await act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: 'Meeting' } }) })
    await press(tid('pp-several'))
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 750)) })
    const list = tid('pp')!
    const buttons = [...list.querySelectorAll<HTMLButtonElement>('[data-pp][aria-pressed="false"]')]
    const left = buttons.find(b => b.matches(':first-child') && buttons.includes(b.nextElementSibling as HTMLButtonElement))!
    const right = left.nextElementSibling as HTMLButtonElement
    const third = buttons.find(b => b !== left && b !== right)!
    const body = list.querySelector('.pp-body')!
    Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: (x: number) => x < 170 ? left : right })
    act(() => { third.focus() })
    async function point(el: Element, type: string, x: number) {
      const up = type === 'pointerup'
      await act(async () => {
        el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true,
          pointerType: 'touch', pointerId: 9, isPrimary: true, clientX: x, clientY: 180,
          button: type === 'pointermove' ? -1 : 0, buttons: up ? 0 : 1 }))
        const c = { identifier: 9, clientX: x, clientY: 180, target: left }
        const contacts = up ? [] : [c]
        const touch = new Event(up ? 'touchend' : type === 'pointerdown' ? 'touchstart' : 'touchmove',
          { bubbles: true, cancelable: true })
        Object.assign(touch, { touches: contacts, targetTouches: contacts, changedTouches: [c] })
        left.dispatchEvent(touch)
      })
    }
    await point(left, 'pointerdown', 110)
    await point(left, 'pointermove', 220)
    const now = Date.now()
    const time = vi.spyOn(Date, 'now').mockReturnValue(now)
    try {
      await point(body, 'pointerup', 220)
      const selected = () => [left, right, third].map(b => b.getAttribute('aria-pressed'))
      expect(selected()).toEqual(['true', 'true', 'false'])
      expect(document.activeElement).toBe(third)
      time.mockReturnValue(now + elapsed)
      await act(async () => {
        if (fireEvent.keyDown(third, { key: 'Enter', code: 'Enter' })) third.click()
        fireEvent.keyUp(third, { key: 'Enter', code: 'Enter' })
      })
      expect(selected()).toEqual(['true', 'true', 'true'])
    } finally { time.mockRestore() }
  }, 25000)
}
