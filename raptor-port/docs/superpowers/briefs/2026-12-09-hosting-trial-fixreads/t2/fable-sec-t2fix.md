Model: Claude Fable 5.2 (claude-fable-5-2). Fresh, blind security read of D:\raptor-work\329\copy-t2fix only. No file changed.

RESULT: no high or medium hole found. Two low findings.

FINDINGS

1. LOW — GitHub never proves the normal build is free of the Power Apps sign-in code; only a made-up build is checked there.
Steps: add a plain (static) import of `./powerapps/paboot` (or `signin`, `PaGate`) to `src/main.tsx` or `src/ui/App.tsx`, push, open the pull request.
What goes wrong: every GitHub check stays green, and the public normal build then carries the gate and the sign-in code, no longer byte-identical. No private value leaks (the digests are defined only in Power Apps mode) and the sign-in card is still drawn, so the harm is the broken "none of this code may reach it" promise, not access.
Cause: `npm run check:powerapps-build` (the real builds) appears in no workflow; the new Docs guard step runs the check only through `powerapps-build-check.fake-vite.mjs`, whose "builds" are hand-written files. `sdk.test.ts` guards only the library's name, not the sign-in files.
Fix: a unit test, beside `sdk.test.ts`, that walks `src` and fails if any non-test file outside `src/powerapps` names `powerapps/paboot|signin|PaGate|identity` except main.tsx's one dynamic `import('./powerapps/paboot')` (and the existing `refusals` import); or run the real check in GitHub's run.
Test failing today: that source-walk test with a planted static import (it has nothing to fail against now, as no such guard exists); equally, the Docs guard stays green on a branch with the planted import.

2. LOW — an error thrown while a matched account's session is being made is caught by nothing, and can leave a half-made session behind the ten-second clock.
Steps: Power Apps build; Microsoft answers with a listed account; `resetSession` (or `setPage`) throws part-way in `makeSession`.
What goes wrong: `onAnswer`'s promise rejects unhandled (the browser logs the app's error — nothing of Microsoft's answer); state stays `waiting`; ten seconds later the clock sets `noanswer` and the first paint goes ahead — the app if the session was already set, else the Retry page, where Retry asks again and may throw again. Only ever a listed account, so not an access hole.
Cause: `signin.ts` `attach()` — `p.then(a => onAnswer(tag, a), …)` has no catch on `onAnswer`'s own failure.
Fix: catch there; on a throw clear the session (`resetSession(null)` in its own try) and `noAnswer(tag)` at once, one fixed console line.
Test failing today: in `signin.test.ts`, mock `store.resetSession` to throw once, answer with ADMIN, assert no unhandled rejection and `paState()` is `noanswer` with `SESSION` null without advancing the clock.

Checked and found sound:
- No path gives a session to an unlisted account: the only session writers reachable in the Power Apps build are `makeSession` (after a digest match) and App's own lapse check; the card is not drawn; sign-out is inert; the probe bridge is refused twice.
- No session exists before the outcome: answers are attached only in `startPaSignIn`, after the data boot; the session is memory-only, so a reload always asks afresh.
- Second caller joins the waiters and is released by every exit (answer, refusal, rejection, clock, a hung digest); a waiting state always has a clock.
- Retry's new guard: unreachable from the gate (drawn only with no session); `refused` and `waiting` unchanged; a late or stale answer is dropped by the attempt tag.
- Library download failing or hanging: Retry page; the sign-in's own file failing: the start-up failure page; neither paints the app.
- Empty answer → Retry page, a user with no usable ids → "not on the list" (D3386, D3383).
- Empty, malformed or duplicate ids at build: empty digests match nobody; duplicates refuse the build, naming no value.
- Private values: every id in the patch, the powerapps tests, scripts and the design is made up (zeros, sentinels, contoso); no 64-hex digest committed; log lines are fixed words or a count; nothing of the answer is logged, stored or shown; `.env*` is ignored by git bar the example.
- The build-check test ran here (Node 24): 2 pass. The stand-in's "stray" case fails for the one stated reason. The workflow keeps read-only permission.

Could not check:
- The real builds: the copy has no installed packages, so I did not run `check:powerapps-build` or confirm the normal build is byte-identical after the removed `sdk` import in main.tsx. By reading, `sdk.ts` has no side effects and is reached only through the dead-branch dynamic import — but this needs the real check with its baseline, on his PC.
- Microsoft's library 1.6.0 itself: the field names `user.tenantId` / `user.objectId`, whether it logs the answer to the console, and what it returns for a guest account. A wrong field name fails closed (everyone refused).
- The player's real behaviour (account switch without a reload, content rules) — needs the walk.
- `pa-publish.mjs` (outside this patch) was not read whole; it does not appear to run the real build check before publishing.
