Round 4, the last round. Two blind readers re-read round 3 (7dfc70a28): Astra (D:\raptor-work\329\reads\astra-t2fix3.md) and a fresh Opus (opus-t2fix3.md). Read both whole. The same rules apply as before: this checkout and branch only, no push, no HANDOFF.md, never --no-verify, the checks lock free before any build, and made-up values only. My commit 395818fc4 (records only) sits on top of yours.

Each item: the test first, and watch it fail (or a planted mutation fail the strengthened test); then fix. Logs go in D:\raptor-work\329\t2fix\round4\.

1. (Astra 1 and Opus 3) `faulted` is not safe when its own logging throws. Its `console.warn` sits outside any try, and the rejection handler logs unprotected too. A throwing notify, then a throwing console, leaves start-up waiting forever under the claw.
   - Fix: check the attempt first. Make the logging unable to stop anything (its own try). Guarantee the session is cleared, the state is 'noanswer' and start-up is released, whatever throws.
   - Test: on each way out (answer, refusal, clock) make notify AND console.warn throw. Require start-up released, no session, 'noanswer', and nothing uncaught.

2. (Astra 3) Recovery loses the page a Retry should reopen. `makeSession` uses up the reopen note (a failed-download Retry's "reopen the Tracker" note) before the screen-telling succeeds, and `faulted` resets the page without putting it back.
   - Fix: keep the note until the outcome has succeeded, with its original expiry and same-page protection.
   - Test: a fresh Tracker reopen note, a listed answer, notify throws once, then a Retry that succeeds. The Tracker must open, and the note must not be used twice.

3. (Opus 1, Opus 2, Astra 2, Astra 4) The import guard misses or misjudges some routes:
   - (a) a root-absolute path, `import … from '/src/powerapps/…'`, which Vite resolves against the project root. Resolve it the same way.
   - (b) a `.`, `..` or `/` path that does not resolve to a file (`.mts`, `.cts`, or anything else Vite resolves) is treated as LOOSE and fails, unless it is a known non-code file (css, json, images).
   - (c) `import.meta.glob`'s `base` option: resolve against it. If it is not fixed text, fail.
   - (d) a negated glob (`'!./powerapps/**'`) must count as an exclusion, not an inclusion. Evaluate inclusions and exclusions together.
   - (e) a `new Worker(new URL('…', import.meta.url))` or `new URL('…', import.meta.url)` that targets code: follow it.
   - Plant each and watch it fail (for (d), watch the good exclusion pass and a positive inclusion fail).

4. (Opus 4) The "listed account's answer" fault case arms a one-time fault on the shared mocked `store.notify`. If anything `resetSession` calls goes through that import, the fault fires before `leave`, and the case would pass on round 2's code. Make the throw provably `leave`'s: throw only when `paState()==='in'` and a session is set. Show it fails on round 2's `signin.ts`.

5. (Opus 5) If notify throws when `holdRetry`'s busy-round timer ends, the button stays disabled and busy. Make the button come back regardless, for example by trying the repaint again once. Test it.

6. Notes (both readers):
   - the older test titled "the press does nothing until the save has landed" now shows busy: correct its title and clear its real timer;
   - "a second answer after the session is made" claims more than it proves: retitle it to what it proves, or make it prove its title;
   - starting the guard from test-support and testing helper files: leave them out if they are not built into the app.

Filed, not fixed: a template-literal dynamic import outside `src/powerapps` failing as "not fixed text" (safe direction), and the tidiness notes.

Run the same checks as round 3, including `check:powerapps-build -- --baseline D:/raptor-work/329/t2fix/baseline.json` (the normal build must be identical). Commit with your attribution line. Your final reply is your report, in round 3's shape.
