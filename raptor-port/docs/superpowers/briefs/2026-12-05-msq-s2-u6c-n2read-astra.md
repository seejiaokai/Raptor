GPT-6 Astra

Read-only review of the exported `3803b958d` copy, covering N1 and N2.

**One remaining issue in N2. No defect found in N1 by source inspection.** All tests below are **NOT RUN**. No files changed.

**Finding 1 — P2: the old ring ending can cancel a manual squadron pick’s return to the top.**

**Proof test — NOT RUN.** Append this complete block to the existing Users card tests, using their existing imports and helpers. It includes a control case.

```tsx
describe('N2 - ring expiry must preserve a manual pick’s top correction', () => {
  for (const expires of [false, true]) {
    it(`old ring ${expires ? 'expires' : 'remains on'} before the next frame`,
      async () => {
        moving149()
        signInAs('saber')
        expect(postOut('bane', '2027-01-04', 'overseas')).toBe(true)
        reload()
        signInAs('saber')
        notify()

        const clockAt = Date.now()
        vi.useRealTimers()
        vi.useFakeTimers({
          toFake: ['Date', 'setTimeout', 'clearTimeout'],
          now: clockAt,
        })

        // Control frame delivery separately from the ring’s timer.
        const frames = new Map<number, FrameRequestCallback>()
        let nextId = 0
        vi.stubGlobal('requestAnimationFrame',
          (callback: FrameRequestCallback) => {
            const id = ++nextId
            frames.set(id, callback)
            return id
          })
        vi.stubGlobal('cancelAnimationFrame', (id: number) => {
          frames.delete(id)
        })

        const frame = async () => {
          await act(async () => {
            const ready = [...frames.keys()]
            for (const id of ready) {
              const callback = frames.get(id)
              if (!callback) continue
              frames.delete(id)
              callback(performance.now())
            }
          })
        }

        try {
          HOOKS.isPhone = () => false
          layout(PEOPLE_PLACE, { y: 900 }, el =>
            el.matches('.acc-row')
              ? { top: 400, height: 40 }
              : null
          )

          const centres: string[] = []
          const jumps: string[] = []
          ;(HTMLElement.prototype as any).scrollIntoView =
            function (this: HTMLElement, options?: ScrollIntoViewOptions) {
              if (options?.block === 'center') {
                centres.push(this.dataset.person!)
              } else {
                jumps.push(this.id)
              }
            }

          const to: unknown[][] = []
          window.scrollTo = ((...args: unknown[]) => {
            to.push(args)
            ;(window as any).scrollY = 0
          }) as typeof window.scrollTo

          const a = admin()
          await act(async () => {
            openAdminUsers({ person: 'prowler' })
          })
          expect(centres).toEqual(['prowler'])
          expect(
            a.$('.acc-row.acc-ring[data-person="prowler"]')
          ).not.toBeNull()

          await frame()
          await frame()
          await act(async () => {
            vi.advanceTimersByTime(5999)
          })

          await a.press(a.jump('outgoing'))
          expect(jumps).toContain('accOutHead')

          ;(window as any).scrollY = 900
          to.length = 0
          await act(async () => {
            await pickSquadron('u149')
            notify()
          })
          expect(to, 'the manual pick initially asks for the top')
            .toEqual([[0, 0]])
          expect(
            a.$('.acc-row.acc-ring[data-person="prowler"]')
          ).not.toBeNull()

          // Model the remaining browser glide, as the existing F-2 test does.
          // No wheel, touch, key, new jump or new landing follows the pick.
          ;(window as any).scrollY = 212

          if (expires) {
            await act(async () => {
              vi.advanceTimersByTime(1)
            })
            expect(
              a.$('.acc-row.acc-ring[data-person="prowler"]')
            ).toBeNull()
          }

          await frame()
          await frame()

          expect(centres, 'no new landing superseded the manual pick')
            .toEqual(['prowler'])
          expect(
            [to.length > 1, window.scrollY],
            'the manual pick still corrects the remaining glide'
          ).toEqual([true, 0])
        } finally {
          cleanup()
          vi.unstubAllGlobals()
          vi.useRealTimers()
          vi.useFakeTimers({ toFake: ['Date'], now: clockAt })
        }
      })
  }
})
```

Predicted result from reading the code: the control passes; the expiry case reaches the last assertion with `[false, 212]`. This is **not an observed test result**.

The sequence is:

1. A previous landing’s ring is nearly six seconds old.
2. The admin presses a jump, then manually picks another squadron.
3. N2 correctly asks for the top and schedules the two corrective frames.
4. Before those frames finish, the old ring expires.
5. The effect’s cleanup cancels the correction. Its replacement returns immediately because the squadron has not changed again.

The cause is the combination of the active ring becoming zero and its use as an effect dependency: [ring value](/D:/cx/u6c-n2-astra/raptor-port/src/ui/UsersPanel.tsx:2562), [scroll effect](/D:/cx/u6c-n2-astra/raptor-port/src/ui/UsersPanel.tsx:2734), and [expiry timer](/D:/cx/u6c-n2-astra/raptor-port/src/ui/AdminPage.tsx:307).

The old dependency also changed on expiry. N2 now schedules useful correction work while that old ring remains active, leaving this timing gap in the fix.

**Precise fix:** retain the latest nonzero landing sequence separately from the visible ring. Use that retained sequence for the top effect’s dependency and previous-landing comparison. Clearing the visual ring must leave that sequence unchanged; a genuinely new landing must advance it. Preserve cancellation for another squadron pick, leaving Users, unmounting, the user’s own scrolling, and a new jump.

The deterministic test checks cancellation. Whether a real browser’s remaining glide hits this expiry window still requires a browser reproduction.

**N1 — explicit negatives**

- All four additions make their postings through the production posting action and assert acceptance. None substitutes a stored posting for an action the app would refuse.
- The same-day SANS-to-Overseas case establishes that SANS ran, then checks its removal, removal of its posting ownership, the archive mark and the saved replacement outcome.
- The SANS-to-Delete case establishes SANS first, then checks deletion and removal from the Leave War. Its optional person reads do not make it vacuous: deletion must still equal `true`.
- The future-Overseas-to-SANS-today case checks that the replacement runs now and does not archive him.
- The notice case checks the exact taken-back line, the replacement line, both unread, and no takeback notice to the actor. “Same date” means the saved posting date; its clock advances beyond that date before the change.
- The additions leave neighbouring assertions intact. They are focused transition tests, not complete repeats of neighbouring account, history and outcome checks. I found no weakened assertion that invalidates their stated claims.

**N2 — explicit negatives from source inspection**

| Case | Conclusion |
|---|---|
| Manual pick during an older ring | The immediate top request is now allowed. Finding 1 concerns its pending correction. |
| Landing arriving with the pick | A new sequence suppresses the competing top request. |
| Landing arriving a draw later after a save or Tracker question | The new sequence cleans up the earlier correction before the landing effect requests the row. |
| Second landing on the same person | The sequence changes even when the person does not. Both the landing effect and correction cleanup respond. |
| Another squadron reached while Users was hidden | Hidden Users starts no top correction. Taking the landing intent selects Users and opens its phone detail view. |
| Leaving Users and returning | Leaving cancels pending correction. Returning without another squadron change starts no new top request. Leaving Admin also unmounts the panel. |
| Phone | The same top effect applies when Users is shown. I found no additional phone-specific failure in these changed lines. |
| Ring expiry after both correction frames | No remaining correction exists to cancel; the unchanged squadron prevents another top request. |

The dependency change deliberately adds reruns for repeated landings on the same person. I found no unwanted cancellation from those new landings themselves.

**Limits**

No unit tests, proof tests, browser walks or full checks were run. The supplied new landing test checks that no top request occurs, but its layout stub gives person rows zero height; it does not demonstrate successful centring of the destination row. Delayed saves, Tracker prompts, phone geometry and the expiry race remain unverified in a real browser.

I did not open the prohibited handoff material or another reader’s report.

**Three-question tidiness note**

1. **New responsibility in an already busy component?** No new feature responsibility; N2 adjusts the existing scroll responsibility. Landing identity and visible-ring lifetime should be separated as described above.
2. **Feature-only branch added to a shared flow?** No. The production change stays within Users.
3. **Existing helper overlooked?** None found for this exact distinction. The posting tests reuse the existing action and notice helpers.

**Rulings:** No new product ruling identified. No files changed, committed or pushed.