Round 2. Model: Fable 5.2. Branch `claude/m365-hosting-trial-264`, not pushed. One new commit: **094a89cd4** (on top of 459ef66d2 and the host's f44499d5a). All three reports read whole.

Status: READY FOR INDEPENDENT REVIEW — with one departure from the brief on item 2, named below.

## The eight items

**1. A fault while a listed account's session is made (security read 2): REPRODUCED, fixed.**
- Failing output: `without the ten-second clock: expected 'waiting' to be 'noanswer'`.
- Fix (`src/powerapps/signin.ts`, `answerFaulted`): the fault is caught; any session is cleared in a try of its own; the Retry page comes at once; one fixed console line, "TALON: the sign-in could not be finished", naming nothing of the answer or the fault.
- Test (`signin.test.ts`): "a fault while the session is being made: the Retry page at once, no half-made session, nothing uncaught, one fixed line". The mock sets the session and then throws, so it also proves the half-made session is cleared.

**2. Retry after Microsoft's library failed to download (Opus 1): REPRODUCED, fixed — but without the fresh fetch you asked for.**
- Failing output: `expected [ +0, 2 ] to deeply equal [ +0, 1 ]` — Retry asked for the library a second time on the same page.
- Fix (`signin.ts`): a failed library download is marked as its own kind of no-answer. Its Retry reloads the page, never over a waiting save, and never asks again on that page. Same page, same words, same button; nothing new on screen.
- **The departure:** no fresh fetch of the file is made before the reload. The failed-page Retry you pointed me to (`ui/pageload.tsx`) itself skips that fetch in the Power Apps build, because the player's content rules refuse the app's own fetches (its T3 (a) note). The sign-in exists only in that build, so a fetch there could never come and the reload would never follow; it would also add a refusal to the trial walk's count. So the reuse is the existing "reload unless a save waits" branch the fallback page already had, with no code copied.
- Left for the walk, as it already is for the failed-page Retry: whether the player's reload alone brings a failed file back on an iPhone (WebKit keeps a failed file across a reload outside the player).
- If you want the fetch attempted anyway, that is a small change; say so.
- Test (`startup.test.tsx`, through the app's real start-up): with a save waiting, Retry does nothing; otherwise one reload, the library still asked for once, the page unchanged, no new wait started.

**3. The start-up test could pass with the library never requested (Astra 1, Opus 2): strengthened, plant caught.**
- The loader mock is counted (exactly one call). The ten-second clock is held still (armed once, never run), so only the failed download can bring the Retry page.
- Plant: the library request replaced by a promise that never settles. Result: `expected null not to be null` (no Retry page). Plant removed.

**4. `startup.test.tsx` read `src/main.tsx` from the working folder (Opus 3): fixed.** It now resolves the path from its own location. No red run for this one; the old form only fails from another folder.

**5. The "fresh page" test accepted an ask (Astra 2): strengthened, plant caught.**
- Now asserts one reload and no ask.
- Plant: the `idle` branch made to ask instead of reload. Result: `a fresh page: expected +0 to be 1`. Plant removed.

**6. Nothing in GitHub's run proves the normal build is free of the sign-in code (security read 1): guard added, plant caught.**
- Test (`src/powerapps/sdk.test.ts`, third test): "the sign-in's files are imported from outside src/powerapps by main.tsx's one dynamic import alone". It matches imports, not comments.
- What is really there: `main.tsx`'s one dynamic import of paboot, and its static import of `powerapps/refusals`, which is not one of the four files and is left alone.
- Plant: a static import of PaGate in `App.tsx`. Result: the list gained `ui/App.tsx: from '../powerapps/PaGate'` and the test failed. Plant removed; `App.tsx` has no diff.

**7. `docs-guard.yml` (Opus 4): done.** The Node 22 step and the build check's test step are now the job's last two steps, with a two-line comment. The document check keeps the runner's own Node.

**8. Design document (Opus 5): done.** The `startPaSignIn()` line says a second call while waiting joins the same outcome, with a dated note. The `retryPaSignIn()` line gains dated notes for items 1 and 2.

## Checks (from `raptor-port/`, checks lock "free" before the build)
- `npx vitest run src/powerapps`: PASS (9 files, 77 tests)
- `npx vitest run src/engine/inputs-readers.test.ts src/state/perms-scan.test.ts`: PASS (9)
- `node --test scripts/powerapps-build-check.test.mjs`: PASS (2)
- `node --test raptor-port/scripts/ci/checks-passed.test.mjs`: PASS (11)
- `npm run build`: PASS; `dist/` identical to the baseline
- `npm run check:powerapps-build -- --baseline D:/raptor-work/329/t2fix/baseline.json`: PASS, "normal build identical to the baseline"
- `npm run lint:changed`: PASS, no new finding
- `npm run docsize`: PASS
- Full unit suite, `test:e2e`, Tracker smoke: NOT RUN (as round 1's brief)
- The changed workflow itself: NOT RUN (it runs only on GitHub; nothing pushed)

Red and planted-red logs: `D:\raptor-work\329\t2fix\round2\` (`i1-red`, `i2-red`, `i3-planted-red`, `i5-planted-red`, `i6-planted-red`, and the green and check logs).

## Open items
- Item 2's departure above (no fresh fetch) is your call.
- After item 1's Retry page, Retry asks Microsoft again. The library keeps its answer, so if the same fault recurs the page comes back each time. That is as the reader specified; the page's own words ("close TALON and open it again") cover it.
- `docs/file-map.md`'s 9 Dec entry now also lists round 2's changes; no file was added.
- No walk done. Nothing a person sees changed in words or layout; what changed is what the Retry button does after a failed library download (reload, not a fresh wait).
- Readings: none. Rulings: none. Nothing BLOCKED.

## Tidiness note (filed, not fixed)
- Duplicated: the "catch uncaught failed promises" set-up now sits in both `signin.test.ts` and `startup.test.tsx`. The start-up test has grown into one long test covering start-up and Retry; two tests would need the start-up run twice (about 7 s each).
- Named or placed oddly: the new import guard lives in `sdk.test.ts`, whose name says "library"; a file of its own would be plainer. `libraryFailed` is one more module-level flag beside the state, where a sixth state would be more regular but would touch the gate.
- Comments saying more than the code: `retryPaSignIn` now carries four comment blocks over about six lines of code. The start-up test's header is long.
