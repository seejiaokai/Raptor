Round 3. Two blind readers re-read round 2 (094a89cd4): Astra (D:\raptor-work\329\reads\astra-t2fix2.md) and a fresh Opus (opus-t2fix2.md). Read both whole. Neither found a way in for an unlisted account. Your departure on item 2 (no fresh fetch before the reload) is accepted. The same rules as before apply: this checkout and branch only, no push, no HANDOFF.md, never --no-verify, the checks lock free before any build, and made-up values only. My commit dd4ef7eee (records only) sits on top of yours. Each item gets a test first: watch it fail, or watch a planted mutation fail the strengthened test, then fix. Logs go in D:\raptor-work\329\t2fix\round3\.

A. (Astra 1, MEDIUM; and Opus's tidiness note on the same kind of fault)
- The problem: `leave()` releases the waiters before `notify()`. If notify throws after the session is made, start-up goes on with a session, the clean-up then clears it, and the state stays 'in', so Retry reloads instead of asking.
- The same kind of fault can leave an uncaught failure on the clock path and the refusal path.
- Fix: finish the notification and any fault handling before the waiters are released. A caught fault for the current attempt clears the session and ends as 'noanswer' on every path (answer, refusal, clock). Keep one fixed console line.
- Test: Astra's (notify throws once after the session is made → the first caller sees 'noanswer' and no session; Retry asks again, no reload). Add a case each for the clock and the refusal path.

B. (Astra 2 and Opus 1) The import guard in `sdk.test.ts` misses a hop through another file: a file in `src/powerapps` that shared code imports (refusals.ts, sdk.ts, or a new bridge file) re-exporting the sign-in.
- Rebuild it: start from every non-test file outside `src/powerapps` and follow static imports and re-exports, resolved to real files, transitively, into `src/powerapps`. Assert none of paboot, signin, PaGate or identity is reachable.
- Allow only main.tsx's dynamic import of paboot, and assert it sits inside the `MODE === 'powerapps'` test.
- Handle `import.meta.glob`, paths such as `./powerapps/./signin`, and a comment between `from` and the path. `import type` emits no runtime import, so it may be allowed. Say which you chose.
- Plants: Astra's two-file bridge; Opus's `import './signin'` added to refusals.ts; the paboot import moved out of the mode test. Each must fail.

C. (Opus 2) The fallback page's Retry, pressed while a save waits, does nothing you can see; the button stays live.
- D1636 (read its full row) says a press that cannot reload must still read as tried.
- Fix: reuse the button's EXISTING busy state ("Asking Microsoft…", or whatever it already shows) for one claw round, about 1.3 s, then back. No new words, no new look.
- If it cannot be done without something new on screen, STOP this item and report it.
- Test: a press while a save waits shows the busy state, then returns; no reload, no ask.

D. Notes that say more than the code (fix these):
- the design note's "goes to 'noanswer'" must match A's result;
- `retryPaSignIn`'s JSDoc;
- the design's "Retry only asks Microsoft again" line;
- Astra's point that the "second answer" test resolves an already-settled promise, so its second answer never reaches the handler. Make that test really deliver a second answer, and watch it still pass. If it fails, that is a finding: report it.

Filed, not fixed: startup.test swallowing every 10-second timer; the comment lengths; the guard's file name.

Run the same checks as round 2, including `check:powerapps-build -- --baseline D:/raptor-work/329/t2fix/baseline.json`. The normal build must stay identical. Commit with your attribution line. Your final reply is your report, in round 2's shape.
