// @vitest-environment jsdom
/* A browser that tells of no let-go: the click of a press that only waited for the hand to move is the person's, and the waiting is over; with something lifted it presses nothing. */
import { afterEach, expect, it, vi } from 'vitest'
import { anyHeld, carried, holdOf } from './holds'
import { resetPresses } from './presses'
import { escHeld } from './sheetfocus'

afterEach(() => { resetPresses(); document.body.innerHTML = '' })

it.each([['mouse', false], ['mouse', true], ['touch', false], ['touch', true], ['pen', false], ['pen', true]] as const)('%s, lifted = %s', (kind, lifted) => {
  const day = document.body.appendChild(document.createElement('button')), back = vi.fn(), pressed = vi.fn()
  day.onclick = pressed
  let done = () => {}, letGo = () => {}
  const end = () => { done(); letGo(); back() }
  day.addEventListener('pointerdown', e => { const by = holdOf(e); done = carried(by, end); if (lifted) letGo = escHeld(end, by) })
  const send = (type: string) => day.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: kind, pointerId: 4, isPrimary: true,
    button: 0, buttons: type === 'pointerdown' ? 1 : 0, clientX: 30, clientY: 30, detail: type === 'click' ? 1 : 0 }))
  send('pointerdown')
  expect(anyHeld()).toBe(true)
  send('click')
  expect({ held: anyHeld(), back: back.mock.calls.length, pressed: pressed.mock.calls.length }).toEqual({ held: false, back: 1, pressed: lifted ? 0 : 1 })
})
