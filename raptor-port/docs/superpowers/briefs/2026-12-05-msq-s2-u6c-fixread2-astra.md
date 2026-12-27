GPT-6 Astra

Read-only review of the supplied export, labelled `92e569860`, and its second-round patch. The export has no Git metadata, so I could not independently verify that revision. I did not open the prohibited handoff material, change files, or run tests.

**Result: one potential visible regression, NOT RUN, plus one listener-cleanup issue.** The other four changes look sound by source inspection.

The complete proof cases below are intended to be appended to the existing card-answer test file, using its existing imports, fixtures and helpers. Nothing below was written or executed.

```tsx
// NOT RUN.
// Append to src/ui/msq-s2-u6c-cards.test.tsx.

describe('second-round review: squadron-pick cancellation', () => {
  function controlledFrames() {
    let next = 0
    const pending = new Map<number, FrameRequestCallback>()

    const request = vi.spyOn(window, 'requestAnimationFrame')
      .mockImplementation(cb => {
        const id = ++next
        pending.set(id, cb)
        return id
      })

    const cancel = vi.spyOn(window, 'cancelAnimationFrame')
      .mockImplementation(id => {
        pending.delete(id)
      })

    return {
      async step() {
        await act(async () => {
          const batch = [...pending.entries()]
          for (const [id, cb] of batch) {
            if (pending.delete(id)) cb(performance.now())
          }
        })
      },
      restore() {
        request.mockRestore()
        cancel.mockRestore()
      },
    }
  }

  it.each(['a', 'Shift'])(
    'NOT RUN: %s in the search box must not abandon the pick’s top correction',
    async key => {
      moving149()
      signInAs('saber')
      layout(PEOPLE_PLACE, { y: 900 })

      ;(HTMLElement.prototype as any).scrollIntoView = () => {}

      const to: unknown[][] = []
      window.scrollTo = ((...args: unknown[]) => {
        to.push(args)
        ;(window as any).scrollY = 0
      }) as typeof window.scrollTo

      const frames = controlledFrames()

      try {
        const a = admin()

        // Begin a jump before changing squadron.
        await a.press(a.jump('others'))

        await act(async () => {
          await pickSquadron('u149')
          notify()
        })
        expect(to, 'the pick initially asks for the top')
          .toEqual([[0, 0]])

        // This edits text or presses a modifier; it does not scroll the page.
        await act(async () => {
          const search = a.$('#accFind') as HTMLInputElement
          search.focus({ preventScroll: true })
          fireEvent.keyDown(search, { key })
          if (key === 'a') {
            fireEvent.change(search, { target: { value: 'a' } })
          }
        })

        // Model the residual movement that the existing F-2 test covers.
        await act(async () => {
          ;(window as any).scrollY = 212
          window.dispatchEvent(new Event('scroll'))
        })

        await frames.step()
        await frames.step()

        expect(
          window.scrollY,
          'typing did not request navigation; the pick still finishes at its top',
        ).toBe(0)
      } finally {
        cleanup()
        frames.restore()
      }
    },
  )

  it(
    'NOT RUN: a jump removes the temporary pick listeners when cancelling its frames',
    async () => {
      moving149()
      signInAs('saber')
      layout(PEOPLE_PLACE, { y: 900 })

      ;(HTMLElement.prototype as any).scrollIntoView = () => {}
      window.scrollTo = (() => {
        ;(window as any).scrollY = 0
      }) as typeof window.scrollTo

      const frames = controlledFrames()

      try {
        const a = admin()
        const added = vi.spyOn(window, 'addEventListener')
        const removed = vi.spyOn(window, 'removeEventListener')

        try {
          await act(async () => {
            await pickSquadron('u149')
            notify()
          })

          const pickHandler = added.mock.calls
            .find(([type]) => type === 'wheel')?.[1]
          expect(pickHandler, 'the pick installed its temporary listener')
            .toBeDefined()

          await a.press(a.jump('incoming'))
          await frames.step()
          await frames.step()

          for (const type of ['wheel', 'touchmove', 'keydown']) {
            expect(
              removed.mock.calls.some(
                ([event, handler]) =>
                  event === type && handler === pickHandler,
              ),
              `${type}: cancelling the pick also removes its listener`,
            ).toBe(true)
          }
        } finally {
          cleanup()
          added.mockRestore()
          removed.mockRestore()
        }
      } finally {
        cleanup()
        frames.restore()
      }
    },
  )
})
```

**Finding 1 — typing can abandon the correction after a squadron pick. NOT RUN; medium priority if reproduced.**

The sequence is: start a jump, pick another squadron before its movement finishes, then type in the search box before the two corrective frames finish. Even pressing Shift is enough.

The new window-level keyboard listener cancels the correction for **every** key, without checking what the key does or where it was pressed. If the old jump subsequently moves the page, the picked squadron can remain partway down its list. It should finish at its top unless the person requested another movement.

The first proof case models that residual movement using the same approach as the existing squadron-pick regression test. Reading the code predicts a final position of 212 instead of 0; this is **not observed test output**. Actual browser reproduction remains necessary because jsdom cannot reproduce smooth scrolling or layout.

Fix steps:

1. Distinguish keyboard input from page-scrolling intent.
2. Keep the pending correction for text editing and modifier-only keys.
3. Preserve cancellation for genuine page navigation and jump presses, including keyboard focus navigation that moves the page.
4. Run both proof cases and the existing wheel/jump cancellation tests, then reproduce the typing sequence in a real browser.

**Explicit negatives from source inspection:**

- **A pressed jump becoming stuck indefinitely:** I found no such path introduced by the new arrival check. After movement, 120 ms without another scroll still settles the run even when the heading remains short of its stopping line. A run that never moves settles through the existing 1.5-second fallback. Missing headings do not block the scroll-end handler.
- **No browser scroll-end event:** the quiet-scroll timer remains independent of that event. Reduced-motion feedback is still applied when the jump is requested.
- **Slide expiry:** the two-frame expiry checks the identity of its own slide marker, so an older expiry cannot erase a newer marker.
- **Search cleared without a subsequent jump:** the open row’s scheduled scroll remains intact. The new cancellation happens when an accepted jump opens its group.
- **Hidden open rows inside another squadron:** search and Filter ticks narrow the rows but retain the squadron in the underlying fold list. Its inclusion uses the unfiltered live-person count. Therefore the new shortcut still computes the held part when every displayed row is hidden.
- **Later picks or leaving Users:** effect cleanup removes the previous pick’s listeners and cancels its remaining frame. I found no old listener surviving that cleanup to cancel a later pick.

**Listener lifetime and tidiness, filed here only; nothing fixed.**

Pressing a jump cancels the pick’s frame but does not remove its three temporary listeners. Their normal removal was inside the cancelled final frame. They remain until another qualifying input or effect cleanup. The second proof case targets this omission.

I found no separate visible failure caused by those leftover listeners: after the jump, the frame reference is zero, and cleanup runs before another pick installs its work. Treat this as a cleanup issue rather than a second product finding.

For the brief’s three tidiness questions:

- The already busy page now owns temporary global listeners as well as pending scrolls. One cancellation operation should own both the frame and its listeners, and the jump should call that operation.
- The new distinction between pressed jumps and bell landings belongs in the jump controller; I found no unrelated feature branch added to a shared flow.
- The jump controller already distinguishes scrolling keys from typing. That existing logic is relevant to the fix, though focus navigation needs its own consideration before sharing it.

**Checks and limitations:** source and existing tests inspected; proposed proof tests NOT RUN. No browser walk, screenshots, 125% zoom check, WebKit check, or real phone-menu sequence was performed. The browser timing premise and visible consequence of Finding 1 remain unverified.

Walk: NOT DONE — read-only code-review assignment.  
Rulings: none this session.