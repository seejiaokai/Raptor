Model: Claude Opus 5.5, a fresh, blind reader. I read the brief, both patches, the final signin.ts, PaGate.tsx, paboot.ts, main.tsx, sdk.ts, savewait.ts and pageload.tsx, the four tests, the workflow, the design notes and the rule rows. I changed no file. The copy has no node_modules, so I ran no tests.

**Findings**

1. **Low to medium: the guard test (item 6) misses a hop through another file inside src/powerapps.**
   - Steps: add `import './signin'` (or `export { paState } from './signin'`) to `src/powerapps/refusals.ts`. main.tsx imports that file statically, at the top.
   - What goes wrong: the guard stays green, but the normal build now carries the sign-in. Only the build check on his PC would notice. The test's own comment says it exists to catch exactly this in GitHub's run.
   - Cause: `sdk.test.ts`, third test. The walker skips `src/powerapps` completely (`if (p !== join(SRC,'powerapps')) walk(p)`), so files there that shared code imports statically (refusals.ts, sdk.ts) are never checked. Two smaller gaps:
     - The allowed match `main.tsx: import('./powerapps/paboot'` is accepted wherever it sits. Moved out of the `MODE === 'powerapps'` test, it still passes.
     - `import.meta.glob('./powerapps/*')` is not matched.
   - Fix: start from every file outside src/powerapps, follow static imports into src/powerapps transitively, and assert none of paboot, signin, PaGate or identity is reachable. Also assert the paboot import sits inside the mode test (for example, match `MODE === 'powerapps'\s*\?\s*import\('./powerapps/paboot'\)`).
   - Test: with the plant above, today's guard passes; the fixed guard must fail.

2. **Low: a Retry pressed while a save waits does nothing you can see.** This is the failed-download path, new this round.
   - Steps: boot's save status is "failed" (for example, storage full), the library fails to download, and he presses Retry.
   - What goes wrong: nothing visibly happens, and the button stays live. D1636, the rule for the failed-page Retry this path copies, says a press that cannot reload must still read as tried: the claw holds a full round and the card comes back.
   - Cause: `retryPaSignIn` returns silently when `saveWaiting()` is true.
   - It is rare with nobody signed in, and the "Not saved" band does show. The fallback page has had the same behaviour since round 1.
   - Fix: briefly show the button's "Asking Microsoft…" state, or say why nothing happened.
   - Test: in startup.test, a click while a save waits shows some sign that it was tried.

**Checked and found sound**
- **Question 1:** no path lets an unlisted account, or nobody signed in, reach the app.
  - The empty-digest match, a missing or malformed pair, and the refused path all keep SESSION null.
  - The first paint waits on the outcome. A second caller now waits for the same outcome.
  - In the fault path where notify() throws after leave('in'), the waiters let the boot go on before the fault handler runs. But React's render is scheduled for later, so the cleared session is what gets drawn.
- **Item 1:**
  - The first line of resetSession clears SESSION even if a later step throws again.
  - A fault from an earlier attempt cannot make a session: the attempt check runs again after the await, before makeSession.
  - The console line is fixed and carries nothing from the answer.
  - The test fails without the fix: the state stays "waiting", the half-made session stays, and an uncaught failure appears.
- **Item 2:**
  - No loop: the reload happens only on a press.
  - It respects saveWaiting.
  - The failed-download mark is set only when the loader itself rejects. A clock timeout, and a refusal by Microsoft's getContext once the library has loaded, both keep the plain re-ask.
  - The mark covers the whole page, so never resetting it is right. A Retry while the first download is still pending shares the same pending fetch, and the mark is then set.
- **Items 3–5:** each test fails without its fix.
  - The clock is armed and never run, so the failed download alone brings the page.
  - Exactly one load.
  - The reload is counted separately from the ask.
  - main.tsx is found from the test file's own location.
- **Item 6:** `import type`, re-exports and multi-line imports are all caught. The type import is over-strict, which is safe.
- **Item 7:** the workflow is valid. Docs size runs on the runner's own Node, as it did before the change. Node 22 is set up last; GitHub's machine already holds a Node 22 newer than 22.15. No install is needed, because the stand-in for Vite covers the `vite` import.

**Could not check**
- I did not run the tests or a build.
- Whether a reload alone brings Microsoft's library back on an iPhone. The repo's own evidence (the pageload.tsx note behind D1633) says WebKit keeps a failed file failed even across a reload unless it is fetched afresh. If that holds in the player, this Retry reloads into the same page every time, and "close TALON and open it again" is the only way out. The walk must test this on his iPhone.
- Real faults inside the player's iframe.

**Tidiness (filed, not fixed)**
- The design note says a fault "goes to 'noanswer'". When the fault comes after the session is made (notify throwing inside leave('in')), the state stays "in" with no session. The same page shows, but the note says more than the code.
- The JSDoc on `retryPaSignIn` still reads only "asks again, with a fresh clock".
- The clock path and the refusal path can still leave an uncaught failure if notify() throws: the same kind of fault as item 1, not covered by it.
- `startup.test` swallows every 10-second timer in the app, not only the sign-in's clock.
- The comments around `retryPaSignIn` now run to about 15 lines for one condition.
