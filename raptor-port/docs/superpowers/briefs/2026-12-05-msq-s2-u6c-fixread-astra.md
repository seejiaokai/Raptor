GPT-6 Astra

Reviewed the supplied export, labelled `c656af4e2`, and `READ-FIX248.patch`. **Two findings require reproduction; all proof tests below are NOT RUN.** No files changed.

The folder has no Git metadata, so I could not independently verify its revision. The required opening read exposed the handoff’s summaries of the earlier findings; this copy was not fully blinded. I did not open another reader’s report.

**1. P2 — After picking a squadron, the delayed correction can undo a newer scroll or jump.**

Location: [UsersPanel.tsx:2720](D:/cx/u6c-fix-astra/raptor-port/src/ui/UsersPanel.tsx:2720).

Sequence:

1. Open Users on 142, part-way down.
2. Pick 149. The page returns to the top.
3. Before the second queued frame, scroll down yourself—or press Incoming and let its new scroll begin.
4. The remaining correction sends the page back to the top.

Expected: the newer action controls the page. The correction should cancel only movement left over from the previous squadron.

Cause: both queued callbacks treat **any nonzero scroll position** as the old glide. Neither checks for intervening user input or a newer jump. Those actions do not change the effect’s dependencies, so its cleanup does not cancel the correction. This is introduced by the added callbacks relative to the supplied patch’s base; comparison with `main` was unavailable.

Fix:

1. Give the pending pick correction an explicit cancellation function and ownership token.
2. Cancel it when a newer jump or landing starts, or when the person takes over scrolling.
3. Check that token before either callback scrolls or schedules another callback.
4. Keep the existing cancellation on another squadron change, leaving Users, and unmounting.
5. Preserve the test where an uninterrupted old glide resumes after the pick.

**2. P2 — A jump does not cancel an open-row scroll already queued by manually clearing search.**

Location: [UsersPanel.tsx:2518](D:/cx/u6c-fix-astra/raptor-port/src/ui/UsersPanel.tsx:2518).

Sequence:

1. On 149’s Users page, open Raven’s row and search for `rav`.
2. Empty the search manually.
3. Before its queued frame runs, press From other squadrons. This also applies if Squadrons is opened and its jump pressed before that frame.
4. The jump requests its heading first; the older callback subsequently requests Raven’s row.

Expected: the latest jump wins. Manually clearing search should still bring the row back when no newer navigation supersedes it.

Cause: `findByJump` prevents scheduling a row scroll when the jump itself clears the search. It does not cancel a callback already scheduled by manual clearing. That callback’s cleanup depends only on `q` and `editing`; neither changes during the later jump. On the other-Admin-page route, the search is already empty, so the new marker does not help.

This is an existing adjacent race left open by the fix, not a newly introduced regression.

Fix:

1. Keep the pending row-scroll frame in a ref accessible to the jump path.
2. Cancel it before every accepted jump, on both desktop and phone.
3. Also invalidate it when Users is left or a newer landing takes over.
4. Check ownership and current visibility inside the callback.
5. Retain ordinary manual-clear behaviour, including clearing to spaces.

**Complete proof tests — NOT RUN**

Append this block to `raptor-port/src/ui/msq-s2-u6c-cards.test.tsx` in a writable reproduction copy. It uses that file’s existing imports and helpers: `moving149`, `layout`, `PEOPLE_PLACE`, and `admin`. No existing test needs changing.

The controlled frames expose ordering deterministically. The scroll stubs represent browser movement; they do not prove real-browser timing or geometry.

```tsx
/* NOT RUN — Astra's narrow review of READ-FIX248.patch.
   Append to msq-s2-u6c-cards.test.tsx. */

describe('AS248 — newer navigation supersedes pending scrolls', () => {
  function heldFrames() {
    let serial = 0
    const pending = new Map<number, FrameRequestCallback>()
    const oldGlobalRaf = globalThis.requestAnimationFrame
    const oldGlobalCancel = globalThis.cancelAnimationFrame
    const oldWindowRaf = window.requestAnimationFrame
    const oldWindowCancel = window.cancelAnimationFrame

    const request: typeof requestAnimationFrame = callback => {
      const id = ++serial
      pending.set(id, callback)
      return id
    }
    const cancel: typeof cancelAnimationFrame = id => {
      pending.delete(id)
    }

    globalThis.requestAnimationFrame = request
    globalThis.cancelAnimationFrame = cancel
    window.requestAnimationFrame = request
    window.cancelAnimationFrame = cancel

    return {
      async tick() {
        await act(async () => {
          const due = [...pending.keys()]
          for (const id of due) {
            const callback = pending.get(id)
            if (!callback) continue
            pending.delete(id)
            callback(performance.now())
          }
        })
      },
      restore() {
        pending.clear()
        globalThis.requestAnimationFrame = oldGlobalRaf
        globalThis.cancelAnimationFrame = oldGlobalCancel
        window.requestAnimationFrame = oldWindowRaf
        window.cancelAnimationFrame = oldWindowCancel
      },
    }
  }

  function stubTopScroll() {
    const calls: unknown[][] = []
    window.scrollTo = ((...args: unknown[]) => {
      calls.push(args)
      Object.defineProperty(window, 'scrollY', {
        value: 0, writable: true, configurable: true,
      })
    }) as typeof window.scrollTo
    return calls
  }

  function browserMovesTo(y: number) {
    Object.defineProperty(window, 'scrollY', {
      value: y, writable: true, configurable: true,
    })
    window.dispatchEvent(new Event('scroll'))
  }

  it('AS248-1: a wheel scroll after the pick survives its remaining frame', async () => {
    moving149()
    signInAs('saber')
    HOOKS.isPhone = () => false
    layout(PEOPLE_PLACE, { y: 900 })
    const calls = stubTopScroll()
    const frames = heldFrames()

    try {
      admin()
      await act(async () => {
        await pickSquadron('u149')
        notify()
      })
      expect(calls, 'the pick initially returns to the top')
        .toEqual([[0, 0]])

      // First correction sees the top and queues its second frame.
      await frames.tick()
      expect(window.scrollY).toBe(0)

      // This movement belongs to the person, not an old smooth glide.
      await act(async () => {
        fireEvent.wheel(document.body, { deltaY: 240 })
        browserMovesTo(240)
      })
      expect(window.scrollY).toBe(240)

      await frames.tick()

      expect(
        [window.scrollY, calls.length],
        'the old pick must not undo the newer wheel scroll',
      ).toEqual([240, 1])
    } finally {
      cleanup()
      frames.restore()
    }
  })

  it('AS248-1: a newer Incoming jump survives the pick’s remaining frame', async () => {
    moving149()
    signInAs('saber')
    HOOKS.isPhone = () => false
    layout(PEOPLE_PLACE, { y: 900 })
    const calls = stubTopScroll()
    const runs: string[] = []
    HTMLElement.prototype.scrollIntoView = function () {
      runs.push(this.id)
    }
    const frames = heldFrames()

    try {
      const a = admin()
      await act(async () => {
        await pickSquadron('u149')
        notify()
      })
      await frames.tick()
      expect(window.scrollY).toBe(0)

      runs.length = 0
      await a.press(a.jump('incoming'))
      expect(runs, 'a new jump has requested its own heading')
        .toEqual(['accInHead'])

      // The browser begins the NEW jump's scroll.
      await act(async () => {
        browserMovesTo(500)
      })
      await frames.tick()

      expect(
        [window.scrollY, calls.length],
        'the previous pick must not interrupt the new jump',
      ).toEqual([500, 1])
    } finally {
      cleanup()
      frames.restore()
    }
  })

  it.each([
    'desktop',
    'phone',
    'other Admin page',
  ] as const)(
    'AS248-2: manual search clearing followed by a jump — %s',
    async route => {
      moving149()
      const phone = route === 'phone'
      HOOKS.isPhone = () => phone
      layout(
        PEOPLE_PLACE,
        {},
        el => el.matches('.acc-name')
          ? { top: 200, height: 18 }
          : null,
      )

      const runs: string[] = []
      HTMLElement.prototype.scrollIntoView = function () {
        const pid = this.closest('[data-person]')
          ?.getAttribute('data-person')
        runs.push(this.id || `row:${pid ?? '?'}`)
      }
      const frames = heldFrames()

      try {
        const a = admin()
        if (phone) await a.press(a.cat('Users'))

        await a.press(a.$('[data-person="rav9"] .acc-tap'))
        expect(a.$('.acc-row.od-row-on[data-person="rav9"]'))
          .not.toBeNull()

        await act(async () => {
          fireEvent.change(a.$('#accFind')!, {
            target: { value: 'rav' },
          })
        })
        await frames.tick()
        await frames.tick()
        runs.length = 0

        // Manual clearing queues the row's scroll.
        // Spaces count as empty on the phone path.
        await act(async () => {
          fireEvent.change(a.$('#accFind')!, {
            target: { value: phone ? '   ' : '' },
          })
        })

        // No animation frame runs between clearing and the newer jump.
        if (route === 'other Admin page') {
          await a.press(a.cat('Squadrons'))
        }
        const jump = phone
          ? a.$('.od-jumps [data-jump="others"]')
          : a.jump('others')
        await a.press(jump)

        expect(runs, 'the jump requests its heading first')
          .toEqual(['accOtherHead'])
        expect(a.$('.acc-row.od-row-on[data-person="rav9"]'))
          .not.toBeNull()

        await frames.tick()
        await frames.tick()

        expect(
          runs,
          'the superseded row scroll must never run after the jump',
        ).toEqual(['accOtherHead'])
      } finally {
        cleanup()
        frames.restore()
      }
    },
  )
})
```

**Predicted failures from tracing the source, not captured test output:**

- Finding 1’s wheel case: `[0, 2]` instead of `[240, 1]`.
- Finding 1’s jump case: `[0, 2]` instead of `[500, 1]`.
- Finding 2: `['accOtherHead', 'row:rav9']` instead of `['accOtherHead']`.

**Explicit negatives**

- The ordinary F-1(a, b) sequence is addressed: a jump that clears a nonempty search suppresses that clearing’s row scroll. The marker is consumed even when no row is open. I found no stale-marker failure in that path.
- Manual clearing without a competing navigation still schedules the row scroll. Search normalization handles spaces as empty.
- The fold fix reads membership without search or Filter restrictions. Both Outgoing and Incoming use that same membership lookup and close the held row before folding. I found no failure in those paths.
- The Archived fold retains its separate hold and folding behaviour; the changed membership lookup does not replace it.
- The pick correction cancels its outstanding frame when its dependencies change or the component unmounts. I found no surviving callback through an ordinary second pick, leaving Users, or a landing that changes `ringPid`.
- The slide fix handles the event order represented by its added test: late slide events at the recorded position are ignored before the jump moves. Different-position events clear the note, and unmount clears it.

**Limits**

This was the narrow code-read part of the existing FULL check. I read the patch, the changed tests, the jump controller, the interacting page effects, fold membership, navigation wiring, and relevant rulings.

No tests, build, typecheck, browser walk, or physical-phone check ran. The slide fix’s 100 ms cutoff and handling of coalesced or delayed scroll events remain browser questions. The proof tests above require execution before either finding is treated as reproduced.

**Tidiness note — recorded here for the host, not fixed**

- **New responsibility in a busy file:** the page now owns repeated scroll corrections alongside the jump controller’s existing run lifecycle. The two findings concern that divided ownership.
- **Feature-specific branch in shared flow:** the slide exception affects the common window listeners through module-level state. Keeping its lifetime with the owning page/run would make cancellation easier to reason about; this is not a separate proved defect.
- **Existing helper:** the jump controller already has run identities, cancellation, and frame helpers. Reuse that ownership when fixing these races. The unfiltered view can also be calculated once for held-group and held-part lookup.

Recommended next step: run these proofs in the host’s writable reproduction copy, then verify confirmed failures and their fixes in Chromium and WebKit.

Walk: NOT DONE — read-only review.  
Rulings: none this session.  
Files changed: none.

