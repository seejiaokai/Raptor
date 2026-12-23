// @vitest-environment jsdom
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AskCard, useOffCard } from './AskCard'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let clock = 1000

function pointer(
  target: Element,
  type: 'pointerdown' | 'pointerup' | 'pointercancel',
  id: number,
  primary: boolean,
  x = 50,
  y = 50,
) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const fields = {
    pointerType: 'touch',
    pointerId: id,
    isPrimary: primary,
    button: 0,
    buttons: type === 'pointerdown' ? 1 : 0,
    clientX: x,
    clientY: y,
  }
  for (const [name, value] of Object.entries(fields)) {
    Object.defineProperty(event, name, { value })
  }
  act(() => { fireEvent(target, event) })
}

function advance(ms: number) {
  clock += ms
  act(() => { vi.advanceTimersByTime(ms) })
}

beforeEach(() => {
  clock = 1000
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
})

afterEach(() => {
  cleanup()
  pointer(document.body, 'pointerdown', 999, true, 9999, 9999)
  pointer(document.body, 'pointercancel', 999, true, 9999, 9999)
  fireEvent.keyDown(document.body, { key: 'Escape' })
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function Harness({
  direct,
  cancelled,
}: {
  direct: boolean
  cancelled: () => void
}) {
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const directCard = useRef<HTMLDivElement>(null)
  const cancel = () => {
    cancelled()
    setOpen(false)
  }

  useOffCard(directCard, direct && open ? cancel : null)

  return (
    <div>
      <button
        type="button"
        ref={opener}
        data-testid="opener"
        onPointerDown={() => { if (!open) setOpen(true) }}
      >
        Open question
      </button>
      {open && (
        direct ? (
          <div
            ref={directCard}
            className="inped-xask"
            data-testid="question"
          >
            Keep editing?
          </div>
        ) : (
          <AskCard
            at={opener.current}
            testid="question"
            label="Keep editing?"
            question="Keep editing?"
            onCancel={cancel}
          >
            <button type="button" onClick={cancel}>Cancel</button>
          </AskCard>
        )
      )}
    </div>
  )
}

for (const direct of [false, true]) {
  it(`a recycled non-primary touch ID cannot renew the raising press: ${
    direct ? 'direct hook' : 'AskCard'
  }`, () => {
    const cancelled = vi.fn()
    render(<Harness direct={direct} cancelled={cancelled} />)
    const opener = screen.getByTestId('opener')

    // A is the primary finger. Its down raises the question.
    pointer(opener, 'pointerdown', 7, true)
    expect(screen.queryByTestId('question')).not.toBeNull()

    // B remains touching the card while A lifts.
    const card = screen.getByTestId('question')
    pointer(card, 'pointerdown', 8, false, 200, 200)
    pointer(opener, 'pointerup', 7, true)
    advance(1000)

    // A's ID is retired. A new non-primary contact C reuses it.
    // B is still active, so C is not the primary touch.
    pointer(card, 'pointerdown', 7, false, 210, 200)
    advance(20)
    pointer(card, 'pointerup', 7, false, 210, 200)

    // All fingers lift. This fresh primary tap is over a second
    // after A ended, so it must cancel, not count as A's twin.
    pointer(card, 'pointerup', 8, false, 200, 200)
    advance(50)
    pointer(opener, 'pointerdown', 9, true)

    expect(
      screen.queryByTestId('question'),
      'a new tap after the original double-tap window must close the card',
    ).toBeNull()
    expect(cancelled).toHaveBeenCalledTimes(1)
  })
}
