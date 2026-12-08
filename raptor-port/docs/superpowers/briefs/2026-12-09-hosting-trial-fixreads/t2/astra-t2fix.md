GPT-6 Astra

No runtime defect found in the four fixes. Two low-severity gaps remain in what the new tests prove.

1. Low — The startup tests can pass without fetching Microsoft’s library.

Steps: replace askPlayer’s library request with a promise that never settles. By inspection, both startup tests would still pass: the ten-second timeout produces Retry within their fifteen-second allowance.

What goes wrong: passing tests would no longer establish that the library was requested or that its failed download was handled.

Cause: raptor-port/src/powerapps/startup.test.tsx:10 does not count loader calls; line 32 permits the timeout; lines 41–43 only check that main.tsx lacks the loader’s name.

Fix: use a counted mock, assert exactly one loader call, and check that its rejection produces Retry without waiting for the timeout.

Test: the deliberately missing-request case above must fail the strengthened tests. This gap was established by source inspection, not a Vitest run.

2. Low — The fallback test accepts an ask where it promises a reload.

Steps: change retryPaSignIn’s idle branch to call startPaSignIn without reloading.

What goes wrong: the new “a fresh page” test still passes, although the corrected design requires a reload.

Cause: raptor-port/src/powerapps/signin-reads.test.tsx:95 asserts reloads + asks equals one. It accepts zero reloads and one ask.

Fix: assert reloads equals one and asks equals zero.

Test: the altered idle branch must fail those separate assertions. A read-only, in-memory check confirmed that today’s assertion accepts this incorrect branch.

Checked and found sound:

- Concurrent callers wait for the same successful, refused, rejected or timed-out outcome. Focused in-memory checks passed; removing the fix reproduced the premature return.
- Retry preserves active sessions, refused outcomes and pending attempts. The lost-session reload remains available and respects the existing save guard.
- Rendering remains after sign-in settles. StrictMode does not rerun startup. Unknown identities cannot reach the working app through these changed paths.
- The remaining library request handles rejection; hanging requests reach the timeout; late answers cannot replace a completed or newer attempt. A failed sign-in-module download reaches the startup failure handler, which removes the claw.
- The stray-digest test exercises the real checker and requires its specific generic-digest failure. Removing that check would make the test fail.
- Docs guard selects Node 22 before the new dependency-free test. Its import-hook requirement is compatible with Node 22.15 and later.
- Source inspection supports normal-build isolation: the new session import stays within the Power Apps path, and the removed loader module has no module-level side effects.

Could not check:

This copy has no installed test dependencies and is read-only. I did not run Vitest, real Vite builds, a baseline byte comparison, GitHub’s Node 22 environment, or the player/browser walk. The stand-in tests the checker’s response to fabricated output; it cannot establish what real Vite emits. Byte-identical normal output therefore remains unverified.

Tidiness note — filed, not fixed:

- Anything duplicated? The stand-in deliberately repeats expected output markers; no remaining duplicate startup request found.
- Anything named or placed oddly? No consequential issue found.
- Any comment claiming too much? “Every check” in the build-test comments excludes the optional baseline comparison, because no baseline is supplied. The two test-proof gaps above also need their claims tightened.

Rulings: none. No files changed, committed or pushed.