GPT-6 Astra — I read an exported copy of commit 3d994e76d.

**I cannot give these fixes an all-clear. There are three concrete candidates below, all marked NOT RUN.** The sandbox prevented Vitest from starting any tests, so none counts as a confirmed finding under the brief’s rule. No files were changed.

I read `READ-FIX2.patch`, the complete changed component and test file, the earlier fixes, and the surrounding question-card and calendar handling. I did not read another reader’s report.

The first test attempt stopped with `Vite module runner has been closed.` A second attempt, using an in-memory configuration without the custom sequencer, reached the sandbox restriction:

```text
Error: EPERM: operation not permitted, mkdir 'C:\Users\User\AppData\Local\Temp\EKdYZBYBptR-TiuicMMFm\client'

 Test Files  4 failed (4)
      Tests  no tests
```

The reproductions below are complete Vitest tests for the host to run in the disposable copy. Their expected failures are source deductions, not observed test results.

**1. NOT RUN — a hovering pen can release the protection around a mouse press that is still held**

Location: `raptor-port/src/ui/AskCard.tsx`, lines 64–74.

Steps:

1. Open a question card with the keyboard.
2. Press and hold the left mouse button on another control. The card closes as Cancel.
3. While holding the mouse button, move a hovering pen over the page.
4. Press Shift, or let an already-held Shift key repeat.
5. Release the mouse over the control.

Expected: the control is not activated by that cancelling press.

The code instead allows its click through: `lost` accepts **any** primary, buttonless pointer movement. The pen’s movement sets `held = false`; the next keydown removes the swallowing listeners; the mouse’s eventual click reaches the control.

`isPrimary` does not identify one device across all input types. A mouse and pen can both be primary. Concurrent device support varies, so this needs a real-device check in addition to the unit reproduction. The [Pointer Events specification](https://www.w3.org/TR/pointerevents3/#the-primary-pointer) explicitly permits concurrent primary pointers of different types.

Fix:

1. Pass the cancelling pointer’s identity into `swallowRest`.
2. Retain its `pointerId` and `pointerType`.
3. Let buttonless movement end that hold only when it belongs to that pointer.
4. Match release and cancellation handling to the same identity.
5. Preserve the keyboard-click exception without dropping protection for a physically held pointer.

This is a regression introduced by the new `lost` handler. A normal compatibility `mousemove` alone does not trigger it; the listener is for `pointermove`.

**2. NOT RUN — an unrelated key lets the cancelling right-click’s context menu through**

Location: `raptor-port/src/ui/AskCard.tsx`, lines 47 and 66.

Steps:

1. Open a card with the keyboard.
2. Press and hold the right mouse button outside it.
3. Press `a`.
4. Release the right mouse button on a platform that raises its context menu on release.

Expected under the existing swallow behaviour: the card closes, and that same right-click opens no menu underneath it.

The code instead treats the menu as keyboard-generated. Every held keydown sets `keyed = true`; the next context menu passes regardless of its source. An ordinary letter is enough.

Right-click context menus can follow either pointerdown or pointerup depending on the platform; preventing pointerdown does not by itself eliminate the later context-menu event. See the [Pointer Events dispatch rules](https://www.w3.org/TR/pointerevents3/#event-dispatch).

Fix:

1. Replace “any key was pressed” with an explicit pending keyboard-menu request.
2. Recognise ContextMenu and Shift+F10, rather than arbitrary keys.
3. Distinguish that request’s menu from a pointer-generated menu, using the supported browsers’ event information.
4. Consume or expire the request without releasing the held pointer’s remaining events.

Without an intervening key, the existing code still eats the right-click’s menu. Whether outside right-clicks should be swallowed is part of the broader behaviour reading; this candidate concerns the new, inconsistent exception.

**3. NOT RUN — a timer-raised card still borrows an unrelated recent click**

Location: `raptor-port/src/ui/AskCard.tsx`, lines 126–143.

Steps:

1. Click an unrelated control.
2. Within 100 ms, a timer or unrelated asynchronous completion opens a question card.
3. Within another 50 ms, press outside the card near the unrelated click.

Expected: the outside press cancels the card. No pointer press raised it.

The code instead keeps the card open. `raisingPress` checks recency and key order, but has no evidence that the stored press caused this particular card to open.

Fix:

1. Capture the opening input explicitly when requesting the question.
2. Carry that press reference with the question’s state.
3. Supply no raising press for keyboard, timer or unrelated asynchronous openings.
4. Retain release tracking for an explicitly associated press that opens the card at pointerdown.

This is an incomplete fix to the wrong-click association, rather than a newly introduced symptom. The brief explicitly asks about timer/save openings; I have not established a current production timer/save route that opens one of these cards.

**Reproduction tests — NOT RUN**

Proposed filename in the disposable export: `raptor-port/src/ui/askcard-fix2-astra.test.tsx`. I did not create it.

```tsx
// @vitest-environment jsdom
import { useEffect, useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AskCard } from './AskCard'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let clock = 1000

beforeEach(() => {
  clock += 100000
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  // Disqualify a press retained from a previous test.
  fireEvent.keyDown(window, { key: 'Escape' })
})

afterEach(() => {
  // Remove any swallow before unmounting and restoring timers.
  fireEvent(window, new Event('pointercancel', { bubbles: true }))
  cleanup()
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function pointer(
  target: EventTarget,
  type: string,
  fields: {
    pointerId?: number
    pointerType?: string
    isPrimary?: boolean
    button?: number
    buttons?: number
    clientX?: number
    clientY?: number
  } = {},
) {
  const {
    pointerId = 1,
    pointerType = 'mouse',
    isPrimary = true,
    ...mouse
  } = fields
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: 50,
    clientY: 50,
    button: 0,
    buttons: 1,
    ...mouse,
  })
  Object.defineProperties(event, {
    pointerId: { value: pointerId },
    pointerType: { value: pointerType },
    isPrimary: { value: isPrimary },
  })
  fireEvent(target, event)
}

function click(target: Element) {
  pointer(target, 'pointerdown')
  fireEvent.mouseDown(target, { button: 0, buttons: 1 })
  pointer(target, 'pointerup', { buttons: 0 })
  fireEvent.mouseUp(target, { button: 0, buttons: 0 })
  fireEvent.click(target, { detail: 1, clientX: 50, clientY: 50 })
}

function Harness({
  log,
  timed = false,
}: {
  log: string[]
  timed?: boolean
}) {
  const [ask, setAsk] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!timed) return
    const id = window.setTimeout(() => setAsk(true), 100)
    return () => window.clearTimeout(id)
  }, [timed])

  return (
    <div>
      <button
        ref={opener}
        data-testid="opener"
        onKeyDown={e => {
          if (e.key === 'Delete') setAsk(true)
        }}
      >
        Open
      </button>
      <button
        data-testid="other"
        onClick={() => log.push('other')}
        onContextMenu={() => log.push('menu')}
      >
        Other
      </button>
      {ask && (
        <AskCard
          at={opener.current}
          testid="ask"
          label="Delete?"
          question="Delete?"
          onCancel={() => {
            log.push('cancel')
            setAsk(false)
          }}
        >
          <button onClick={() => setAsk(false)}>Cancel</button>
        </AskCard>
      )}
    </div>
  )
}

function openByKeyboard(log: string[]) {
  render(<Harness log={log} />)
  fireEvent.keyDown(screen.getByTestId('opener'), { key: 'Delete' })
  expect(screen.queryByTestId('ask')).not.toBeNull()
  return screen.getByTestId('other')
}

it.each([false, true])(
  '1: pen hover does not release held mouse protection; repeat=%s',
  repeat => {
    const log: string[] = []
    const other = openByKeyboard(log)

    act(() => {
      pointer(other, 'pointerdown')
      fireEvent.mouseDown(other, { button: 0, buttons: 1 })
    })
    expect(screen.queryByTestId('ask')).toBeNull()
    expect(log).toEqual(['cancel'])

    if (repeat) {
      fireEvent.keyDown(document.body, { key: 'Shift' })
    }

    act(() => {
      pointer(document.body, 'pointermove', {
        pointerId: 9,
        pointerType: 'pen',
        isPrimary: true,
        buttons: 0,
      })
      fireEvent.keyDown(document.body, { key: 'Shift', repeat })
      pointer(other, 'pointerup', { buttons: 0 })
      fireEvent.mouseUp(other, { button: 0, buttons: 0 })
      fireEvent.click(other, { detail: 1 })
    })

    // Current source is expected to add 'other'.
    expect(log).toEqual(['cancel'])
  },
)

it('2: an unrelated key does not authorise a right-click menu', () => {
  const log: string[] = []
  const other = openByKeyboard(log)

  act(() => {
    pointer(other, 'pointerdown', { button: 2, buttons: 2 })
    fireEvent.mouseDown(other, { button: 2, buttons: 2 })
  })
  expect(screen.queryByTestId('ask')).toBeNull()

  act(() => {
    fireEvent.keyDown(document.body, { key: 'a' })
    fireEvent.keyUp(document.body, { key: 'a' })
    pointer(other, 'pointerup', { button: 2, buttons: 0 })
    fireEvent.mouseUp(other, { button: 2, buttons: 0 })
    fireEvent.contextMenu(other, { button: 2, buttons: 0, detail: 0 })
  })

  // Current source is expected to add 'menu'.
  expect(log).toEqual(['cancel'])
})

it('3: a timer-opened card cannot borrow an unrelated click', () => {
  const log: string[] = []
  render(<Harness log={log} timed />)
  const other = screen.getByTestId('other')

  act(() => click(other))
  expect(screen.queryByTestId('ask')).toBeNull()

  act(() => {
    clock += 100
    vi.advanceTimersByTime(100)
  })
  expect(screen.queryByTestId('ask')).not.toBeNull()
  log.length = 0

  act(() => {
    clock += 50
    click(other)
  })

  // Current source is expected to leave the card present.
  expect(screen.queryByTestId('ask')).toBeNull()
  expect(log).toEqual(['cancel'])
})
```

**Explicit negatives and answers to questions 1–3 — source inspection only**

- **Wrong click followed by Delete:** the event-order counter rejects the earlier pointer press even when the key and click share a clock reading. I found no remaining fault in that exact sequence.
- **Enter and Space openings:** their zero-detail click records a keyboard action before the card arms. I found no new defect in that route.
- **Later click on the card’s words:** its pointerdown replaces `lastPress`, while the card retains its earlier reference. That later click cannot refresh the original reference through an ordinary complete pointer sequence.
- **Opening at down, up or click:** retaining the reference allows its later release to be observed. The supplied mouse/touch matrix covers these synthetic sequences, but did not run here.
- **Double-press boundaries:** the comparisons admit 1 and 23 px, reject 25 px, admit 399 ms and reject 401 ms. Exactly 24 px and 400 ms are excluded.
- **Two cards:** checking another question card before checking for a twin fixes the stated ordering fault. The reasoning is symmetric for pressing A’s or B’s own button and independent of which listener was installed first. Two ordinary outside mouse clicks cannot simply open both: the first card consumes the attempt to open the second.
- **Quick second press:** a new primary pointerdown ends the previous swallow. I found no new defect in the stated R1 sequence.
- **Keyboard while held:** without the false release in candidate 1, keys do not remove the swallow; zero-detail keyboard clicks pass while the held pointer’s click remains protected.
- **Second finger:** non-primary downs remain suppressed, and their releases do not end the primary hold. The new movement handler also ignores non-primary moves.
- **Press on the card:** the containment check still precedes twin detection and cancellation.
- **Escape, Enter and Space on its buttons:** their existing handling is unchanged; the new listeners do not suppress keydown propagation.
- **Lost release:** a matching buttonless movement or window blur marks the hold ended; a subsequent key removes the swallow. Without either signal, the keyboard-menu exception addresses the stated missing-release case, subject to candidate 2.
- **Pen alone:** an ordinary primary pen sequence follows the same code as mouse/touch. I found no separate single-pen regression; mixed-device identity is the unresolved case.
- **State lifetime:** keeping a specific press reference fixes replacement by later ordinary clicks, but recency does not establish causation for timer/save openings. Neither the press record nor the swallow identifies its owning pointer.

**Limits and tidiness**

No test assertions ran, and no browser walk or physical mouse/touch/pen check was performed. jsdom cannot establish actual double-click recognition, layout, native context-menu timing or concurrent-device behaviour. The timer candidate also needs a production-route check before being described as a current app defect.

On the changed lines: a new app-wide input-history responsibility has been added to a component that already handles placement and focus; that is worth filing for separation. There is no new screen-specific branch in the shared flow. `lastpress.ts` already tracks the last pressed control, and `DateBox.tsx` has double-tap protection, but neither is a drop-in replacement for the new lifecycle tracking. Any consolidation should follow reproduced failures, not precede them.

The host should run the supplied tests before counting or dismissing these candidates.

Walk: NOT DONE — read-only code review.  
Rulings: none this session.