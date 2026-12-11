Model: Fable 5.2 (checked). Branch `claude/m365-hosting-trial-264`, not pushed. One commit: **459ef66d2**.

Status: READY FOR INDEPENDENT REVIEW

Astra read commit 3e7857abd; the 7 Dec fixes (d67c40ba5, 9b9687267) landed after it, so two of the four were already closed. Each was tried by a test against today's code first.

## The four findings

**1. MEDIUM, the build check's "no private file lets nobody in" proof: NOT REPRODUCED. No change to the check.**
- Since 7 Dec the check refuses any digest-shaped value (64 hex characters) in the scripts of a Power Apps build made with no private file, not only the two planted digests.
- Test: `raptor-port/scripts/powerapps-build-check.test.mjs` (new, `node --test`), "a Power Apps build with no private file that carries another account's digest fails the check". It runs the real check script against small made-up builds through a stand-in for Vite (`scripts/powerapps-build-check.fake-vite.mjs`, new). It passed on the unchanged code: exit 1, "carries a digest-shaped value", the only failure. A companion test shows correct made-up builds pass.
- I kept both files as a pin, since the check had no test of its own. Astra's fuller fix (reading the build's resolved setting and asserting two empty digests) was not built, per the brief's rule (b).

**2. LOW, a second `startPaSignIn()` answered early: REPRODUCED, fixed by Astra's exact fix.**
- Failing output: `a good answer: neither caller is answered while Microsoft is still awaited: expected [ 'second:waiting' ] to deeply equal []`.
- Fix (`src/powerapps/signin.ts`): a caller while the state is `waiting` joins the same list of waiters.
- Test (`src/powerapps/signin.test.ts`): "a second startPaSignIn while the first still waits settles with it, on every outcome — one ask, at most one session", covering a good answer, a refusal, a rejection and the clock. A second test holds that a call after the outcome is answered at once.

**3. LOW, the fallback page's Retry does nothing from `idle`, or `in` with no session: main claim NOT REPRODUCED; one of the brief's three "never replaced" cases REPRODUCED and fixed.**
- Since 7 Dec, Retry from `idle` or from `in` with no session reloads the page, never over a waiting save. The new test for `idle` passed unchanged; `in` with no session already had a test.
- `refused` and an attempt already `waiting`: never replaced, new tests passed unchanged.
- A session in use: failed. `no fresh page under a person who is signed in: expected 1 to be +0`. Retry would have reloaded the page under a signed-in person. Nothing on screen can press it then (the page is drawn only with nobody signed in), so this was a hole only for a stray call.
- Fix (`signin.ts`): `if (SESSION) return` at the top of `retryPaSignIn`, the guard half of Astra's fix. I did not take her other half (asking Microsoft again from `idle`/`in`): the 7 Dec reload stays, because Microsoft's library keeps its first answer for the life of the page.
- One existing expectation changed on purpose, tracing to the brief's requirement: in `signin.test.ts` "a second answer after the session is made changes nothing", Retry while signed in was expected to reload once; it now expects no reload and no new ask.
- Tests (`src/powerapps/signin-reads.test.tsx`): "nothing asked yet and nobody signed in: the page's Retry still has a way forward", "a session in use is never replaced…", "'not on the list' is never replaced…", "an attempt already waiting is never replaced…".
- Design document: the `retryPaSignIn()` line ("only from 'noanswer'") now states what is built, with a dated correction note. No ruling says Retry only from noanswer (D3383 and D3386 read); not blocked.

**4. LOW, `main.tsx`'s own `void loadPowerAppsApp()` leaves a failure uncaught: REPRODUCED, fixed by Astra's exact fix.**
- Failing output: `expected [ 'the library did not download' ] to deeply equal []`, plus the source check finding the call in `main.tsx`.
- Fix (`src/main.tsx`): the import and the standalone fetch removed, the comment rewritten. The sign-in's one ask fetches the library and catches its failure.
- Test: `src/powerapps/startup.test.tsx` (new). It runs the app's real start-up in the Power Apps mode with the library loader failing: the "Microsoft hasn't answered yet" page with Retry comes up, not the start-up failure page, and no uncaught failed promise. A second test holds that `main.tsx` never names the loader.
- Normal build: byte for byte the baseline, 22 files (see checks).
- Trade-off to know: the library now starts downloading after the sign-in's own file arrives, not alongside it, so one file's wait later. The ten-second clock starts only after the app's data has booted, so this should not show. A side gain: a refusal of the library file is now counted by the app's refusal count, which used to start after that fetch.

## Checks (all from `raptor-port/`, checks lock "free" before each build)
- `npx vitest run src/powerapps`: PASS (9 files, 75 tests)
- `npx vitest run src/engine/inputs-readers.test.ts src/state/perms-scan.test.ts`: PASS (9 tests)
- `node --test scripts/powerapps-build-check.test.mjs`: PASS (2 tests)
- `npm run build`: PASS; `dist/` fingerprint identical to the baseline made before any change
- `npm run check:powerapps-build -- --baseline D:/raptor-work/329/t2fix/baseline.json`: PASS, "POWER APPS BUILD CHECK OK (normal build identical to the baseline)"
- `npm run lint:changed`: PASS, no new finding
- `npm run docsize`: PASS. Its "OVER by 14" note is OUTSTANDING.md's, there before this work and not touched.
- Full unit suite, `test:e2e`, Tracker smoke: NOT RUN, per the brief.

Baseline, fingerprint script, red and green logs: `D:\raptor-work\329\t2fix\`.

## Open items
- The new `node --test` file is not in GitHub's run: the Docs guard names its test files one by one and lists only `pa-publish.test.mjs`. I did not edit the workflow (outside the brief; it would not ship as notes). One line there would add it.
- Finding 1's positive assertion on the build's resolved setting is not built (not reproduced). The host may still want it as belt and braces.
- `docs/file-map.md` has a new top entry for the three new files and the changed ones.
- No walk done; nothing a person sees changed except that Retry cannot reload under a signed-in person, which no screen reaches.
- Readings: none. Rulings: none this session. Nothing BLOCKED.

## Tidiness note (filed, not fixed)
- Duplicated: `signin-reads.test.tsx` now mounts the gate and clicks Retry the same way in two tests; a small helper would do. The "set a reload counter" three lines repeat across the new tests. The digest-shaped pattern lives only in the check script, while the stand-in's fake digest function is a second, deliberately different mix.
- Named or placed oddly: `powerapps-build-check.fake-vite.mjs` sits among real scripts though only the test uses it. The finding 3 tests sit under a `describe` titled for the 7 Dec reads (Opus F1, Fable F1) though they are Astra's 9 Dec finding.
- Comments saying more than the code: `signin.ts`'s header list of states still gives no line for what Retry does in each state (that is now only in the function's own comments and the design document). `main.tsx`'s new start-up comment is long for two lines of code.
