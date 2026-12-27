// @vitest-environment jsdom
/* [ASKCARD-TAP-OUTSIDE] the code read's Astra 1 and 2 (chat 256), its two tests taken whole, red before the fix in
   AskCard.tsx (`held`; a second finger's down eaten with the press): a key pressed while the press off the card is still
   held must not let its click through; a second finger during that press must not start the sheet's drag. jsdom has no
   real touch — the walk drives the real thing. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PostOutSheet } from '../leavewar/ui/BidPicker'
import { initStore } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

type PointerFields = {
  pointerId: number
  pointerType: 'mouse' | 'touch'
  isPrimary: boolean
  clientX?: number
  clientY?: number
  buttons?: number
}

// Define the fields explicitly: jsdom need not provide PointerEvent.
function pointer(
  target: EventTarget,
  type: string,
  fields: PointerFields,
) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const values = {
    clientX: 0,
    clientY: 0,
    button: 0,
    buttons: 1,
    ...fields,
  }
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(event, key, { value })
  }
  act(() => { target.dispatchEvent(event) })
}

const DATE = '2026-12-20'

beforeEach(() => {
  initStore(memoryBackend())
})

afterEach(() => {
  pointer(window, 'pointercancel', {
    pointerId: 1, pointerType: 'touch', isPrimary: true, buttons: 0,
  })
  pointer(window, 'pointercancel', {
    pointerId: 2, pointerType: 'touch', isPrimary: false, buttons: 0,
  })
  fireEvent.keyDown(window, { key: 'Shift' })
  cleanup()
  vi.restoreAllMocks()
})

function openDeleteQuestion() {
  const onChange = vi.fn(() => undefined)
  render(
    <PostOutSheet
      callsign="Test"
      date={DATE}
      poFrom={DATE}
      outcome="overseas"
      onChange={onChange}
      onUndo={() => undefined}
      onClose={() => undefined}
    />,
  )
  fireEvent.click(screen.getByTestId('postout-delete'))
  expect(screen.queryByTestId('postout-delete-ask')).not.toBeNull()
  return onChange
}

it('a key during the held cancelling press does not release its click', () => {
  const onChange = openDeleteQuestion()
  const sans = screen.getByTestId('postout-sans')

  pointer(sans, 'pointerdown', {
    pointerId: 1, pointerType: 'mouse', isPrimary: true,
  })
  fireEvent.mouseDown(sans)
  expect(screen.queryByTestId('postout-delete-ask')).toBeNull()

  // The mouse button is still down.
  fireEvent.keyDown(document.body, { key: 'Shift' })

  pointer(sans, 'pointerup', {
    pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 0,
  })
  fireEvent.mouseUp(sans)
  fireEvent.click(sans, { detail: 1 })

  expect(onChange).not.toHaveBeenCalled()
})

it('a second finger cannot start a sheet drag during the cancelling press', () => {
  openDeleteQuestion()
  const panel = screen.getByTestId('postout-sheet')
  const handle = panel.querySelector<HTMLElement>('.bidsheet-hd')!
  expect(handle).not.toBeNull()

  // Supply geometry only to exercise the drag calculation.
  vi.spyOn(panel, 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(100, 100, 400, 300))
  const before = panel.style.getPropertyValue('--lw-dx')

  pointer(screen.getByTestId('postout-sans'), 'pointerdown', {
    pointerId: 1, pointerType: 'touch', isPrimary: true,
    clientX: 150, clientY: 200,
  })
  expect(screen.queryByTestId('postout-delete-ask')).toBeNull()

  // Finger 1 remains down while finger 2 reaches the title.
  pointer(handle, 'pointerdown', {
    pointerId: 2, pointerType: 'touch', isPrimary: false,
    clientX: 150, clientY: 120,
  })
  pointer(handle, 'pointermove', {
    pointerId: 2, pointerType: 'touch', isPrimary: false,
    clientX: 190, clientY: 120,
  })

  expect(panel.style.getPropertyValue('--lw-dx')).toBe(before)
})
