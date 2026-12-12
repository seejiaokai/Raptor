Round 3. Model: Fable 5.2. Branch `claude/m365-hosting-trial-264`, not pushed. One new commit: **7dfc70a28** (on top of your dd4ef7eee). Both reports read whole.

Status: READY FOR INDEPENDENT REVIEW

## The four items

**A. A fault in telling the screen, on every way out (Astra 1; Opus's note): REPRODUCED on all three paths, fixed.**
- Failing output, one case per way out:
  - a listed account's answer: `expected [ 'in', { user: 'acad', … } ] to deeply equal [ 'noanswer', null ]` (start-up went on with a session);
  - a refusal: `expected [ 'refused', null ] to deeply equal [ 'noanswer', null ]`;
  - the clock: `Error: a fault in the repaint` escaped uncaught.
- Fix (`src/powerapps/signin.ts`): every way out now tells the screen first and lets the waiting start-up go last. One fault handler (`faulted`, replacing round 2's `answerFaulted`) serves all three. For the current attempt it always clears the session, sets the state to 'noanswer', writes one fixed console line, then lets start-up go.
- Tests (`signin.test.ts`, "a fault in telling the screen, on each way out"): three cases. Each checks what start-up sees the moment it is let go ('noanswer', no session), the one console line, nothing uncaught, and that Retry then asks Microsoft again with no reload.
- One consequence to know: a refused account whose screen-telling faults lands on the Retry page, not "not on the list". Its Retry asks again and it is refused as normal. That is what your brief specified.

**B. The import guard misses a hop (Astra 2, Opus 1): rebuilt; all three plants failed it.**
- The new guard (`src/powerapps/sdk.test.ts`) starts from every non-test file outside `src/powerapps` and follows imports, re-exports, `require` and dynamic imports, each resolved to its real file, through any number of files into `src/powerapps`. None of paboot, signin, PaGate, identity (or identity-key) may be reached.
- Files are read as the build reads them (Vite's own transformer, then its parser). So a comment inside an import changes nothing, names in comments or strings do not count, and `./powerapps/./signin` resolves to the same file. The project's `typescript` package (version 7) has no parser to call, hence Vite's.
- **My choice on `import type`: allowed.** It leaves no import in the built file under this project's settings. `import { type X } from …` is followed, because there the import itself stays in the built file.
- Only one edge is not followed: `main.tsx`'s dynamic import of paboot, and only in the true branch of the `MODE === 'powerapps'` test. The guard asserts exactly that one exists.
- `import.meta.glob` fails the guard if it could take in `src/powerapps` or its pattern is not fixed text.
- Plants on disk, each run and then removed (`git status` clean of them):
  - Astra's two-file bridge: failed with `main.tsx → powerapps/bridge.ts → powerapps/signin.ts`;
  - Opus's `import './signin'` in refusals.ts: failed with `main.tsx → powerapps/refusals.ts → powerapps/signin.ts`;
  - the paboot import moved out of the mode test: failed with `main.tsx → powerapps/paboot.ts`.
- Two more tests run the same guard on made-up text: the long-way path, the comment inside an import, a re-export, a hop, the import in the false branch of the mode test, three globs, and what is allowed.
- The real walk reads over 300 files in about 2 seconds.

**C. Retry pressed while a save waits shows nothing (Opus 2): REPRODUCED, fixed with nothing new on screen.**
- Failing output: `busy at once: expected [ false, 'Retry' ] to deeply equal [ true, 'Asking Microsoft…' ]`.
- Fix (`signin.ts` `paRetryBusy`, `PaGate.tsx`): a press that cannot reload because a save waits shows the button's existing busy look for one claw round (the same 1.3 s constant the failed-page Retry uses, imported not copied), then the button returns. It covers all three reload cases: the lost-session page from 'idle' or 'in', and the failed library download.
- The button reads "Asking Microsoft…" during that round although nothing is being asked. Those are the existing words you named; it is the one place the words say slightly more than is happening.
- D1636 read in full. Its second half (the keyboard back on Retry with the cyan ring) is not built here: the button is disabled for the round, as it already is whenever Microsoft is asked, and I added no focus handling. Filed below.
- Tests: `signin-reads.test.tsx` "a press while a save waits reads as tried…" (busy at once, still busy just short of one round, back after it, no reload, no ask, then the reload once the save lands). The start-up test also waits for busy-then-back on the failed-download path.

**D. Notes that said more than the code: fixed.**
- The design's fault line is now a bullet of its own and matches A on every way out.
- `retryPaSignIn`'s description now lists what a press does in each state.
- The design's "the sign-in Retry only asks Microsoft again" line now names the reload cases, with a dated correction.
- The "second answer" test now really delivers one: the first ask goes unanswered past the clock, the Retry's ask signs the admin in, then the first ask's answer arrives for the other account. **It still passes** (no second session, still the admin, state 'in'). No finding.

## Checks (from `raptor-port/`, checks lock "free" before the build)
- `npx vitest run src/powerapps`: PASS (9 files, 83 tests)
- `npx vitest run src/engine/inputs-readers.test.ts src/state/perms-scan.test.ts`: PASS (9)
- `node --test scripts/powerapps-build-check.test.mjs`: PASS (2)
- `node --test raptor-port/scripts/ci/checks-passed.test.mjs`: PASS (11)
- `npm run build`: PASS; `dist/` identical to the baseline
- `npm run check:powerapps-build -- --baseline D:/raptor-work/329/t2fix/baseline.json`: PASS, "normal build identical to the baseline"
- `npm run lint:changed`: PASS, no new finding
- `npm run docsize`: PASS
- Full unit suite, `test:e2e`, Tracker smoke: NOT RUN (as before)

Logs: `D:\raptor-work\329\t2fix\round3\` (`a-red`, `b-plant1-bridge-red`, `b-plant2-refusals-red`, `b-plant3-ungated-red`, `c-red`, and the green and check logs).

## Open items
- D1636's keyboard half on the sign-in page's Retry (focus back on the button after the busy round) is not built. It would also change the ordinary "asked, no answer" return, so it is a design point for you.
- The guard does not follow a package import or a path alias; the project has neither pointing into `src/powerapps` today.
- `docs/file-map.md`'s entry lists round 3's changes; no file was added.
- No walk done. What a person can now see differently: the Retry button goes busy for about 1.3 s when pressed while a save waits.
- Readings: none. Rulings: none. Nothing BLOCKED.

## Tidiness note (filed, not fixed)
- Duplicated: the "catch uncaught failures" set-up now appears three times across `signin.test.ts` and `startup.test.tsx`. Three tests render the gate and press Retry by hand.
- Named or placed oddly: `sdk.test.ts` now holds a 100-line import walker under a file named for the library (already on your filed list). `paRetryBusy` and its timer live in `signin.ts` though they are about the button; they sit there because the reload decision does.
- Comments saying more than the code: `retryPaSignIn` still carries four comment blocks plus its new description. The guard's header is about 20 lines.
