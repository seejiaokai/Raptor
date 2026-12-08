Round 4. Model: Fable 5.2. Branch `claude/m365-hosting-trial-264`, not pushed. One new commit: **a0b13011d** (on top of your 395818fc4). Both reports read whole.

Status: READY FOR INDEPENDENT REVIEW

## The six items

**1. The fault recovery could be stopped by its own console line (Astra 1, Opus 3): REPRODUCED on every way out, fixed.**
- Failing output, with the screen's telling and the console both throwing:
  - a listed account's answer and a refusal: `what start-up sees the moment it is let go: expected [] to deeply equal [ 'noanswer', null ]` (start-up never let go);
  - the clock: `Error: the console failed` escaped uncaught;
  - a refusal by the player with the console failing: `expected [ 'waiting', false ] to deeply equal [ 'noanswer', true ]`.
- Fix (`src/powerapps/signin.ts`): the attempt is checked first. The console line, the session's clearing, the note's return and the screen's telling each sit in a try of their own, then start-up is let go. The player's-refusal line is protected the same way.
- Tests (`signin.test.ts`): the three ways out, each run twice (console working, console failing), plus the player's-refusal case.

**2. A fault after the reopen note was read lost the page (Astra 3): REPRODUCED, fixed.**
- Failing output: `the note as it was written, its age with it: expected null to deeply equal { page: 'tracker', at: … }`.
- Fix (`signin.ts`): the note's own words are kept while the outcome is made and, on a fault, written back exactly as they were. Its ten-minute age still runs from when it was written. A note this same page wrote reads as no note, so it is never kept. The same holds on the two refusal paths.
- Test: "a fresh note + a good answer whose telling faults → the note is kept as it was; the Retry that gets in opens the page, once". It checks the Tracker opens after the Retry, the note is gone, and a later sign-in does not open the Tracker again.
- `ui/pagedownload.ts` (shared with the normal build) is not touched.

**3. The import guard's five gaps (Opus 1, 2; Astra 2, 4): all five failed the old guard first, then fixed.**
- (a) A path from the project's root (`/src/powerapps/…`) is resolved as Vite does.
- (b) A `./`, `../` or `/` path that finds no file fails the guard, unless it names a stylesheet, picture, font or data file. `.mts`, `.cts` and `.cjs` files are followed.
- (c) A glob's `base` is where its patterns start; a base that is not fixed text fails.
- (d) A glob is now followed into the real files it takes in, with its `!` patterns taking files out. `['./ui/*.ts', '!./powerapps/**']` passes; `['./powerapps/sign*.ts', '!./powerapps/signin.test.ts']` fails. A pattern form the guard does not read (character classes, extended groups) fails; it is never passed unread.
- (e) `new URL('…', import.meta.url)`, a worker's included, is followed when it names code. An address built from the page's own is ignored.
- On-disk plants against the new guard, each removed after:
  - (a) Astra's root-path import in a bundled Tracker file: failed with `tracker/storage.js → powerapps/identity-key.ts`;
  - (e) a worker in `main.tsx`: failed with `main.tsx → powerapps/signin.ts`;
  - round 3's `import './signin'` in refusals.ts, re-run: still fails.
- (b), (c) and (d) were shown red, then green, on made-up text handed to the same guard, not as files on disk.
- The real app passes with nothing reached and nothing unreadable.

**4. The "listed account's answer" fault case (Opus 4): made provable, and shown to fail on round 2's code.**
- The fault is now thrown only once the way out has reached its state, and for the answer only when the state is 'in' with a session set. Each case asserts it was thrown exactly once.
- With round 2's `signin.ts` put in place for one run: `expected [ 'in', { user: 'acad', … } ] to deeply equal [ 'noanswer', null ]`. Then restored.

**5. The busy round's end, if the screen cannot be told (Opus 5): REPRODUCED, fixed.**
- Failing output: `told again, so the button comes back: expected "vi.fn()" to be called 2 times, but got 1 times`.
- Fix: if telling the screen faults when the round ends, it is told once more a quarter of a second later.
- Test: "the busy round after a press that could not reload: its end is told again if the telling faults".

**6. Notes: done.**
- The older save-wait test is retitled "…the press reloads nothing until the save has landed" and clears its timer.
- "A second answer after the session is made" is retitled to what it proves: the first ask's answer, landing after a Retry's ask has signed him in, is dropped as an older attempt's.
- The guard's starting files leave out `src/testing`. A helper there that the app does import is still followed.

## Checks (from `raptor-port/`, checks lock "free" before the build)
- `npx vitest run src/powerapps`: PASS (9 files, 94 tests)
- `npx vitest run src/engine/inputs-readers.test.ts src/state/perms-scan.test.ts`: PASS (9)
- `node --test scripts/powerapps-build-check.test.mjs`: PASS (2)
- `node --test raptor-port/scripts/ci/checks-passed.test.mjs`: PASS (11)
- `npm run build`: PASS; `dist/` identical to the baseline
- `npm run check:powerapps-build -- --baseline D:/raptor-work/329/t2fix/baseline.json`: PASS, "normal build identical to the baseline"
- `npm run lint:changed`: PASS, no new finding
- `npm run docsize`: PASS
- Full unit suite, `test:e2e`, Tracker smoke: NOT RUN (as before)

Logs: `D:\raptor-work\329\t2fix\round4\` (`i125-red`, `i4-on-round2-red`, `i3-red`, `i3-plant-a-red`, `i3-plant-e-red`, `i3-plant-hop-red`, and the green and check logs).

## Open items
- The design document gained dated notes for items 1, 2 and 5; `docs/file-map.md`'s entry lists this round. No file was added.
- Filed, as you said: a template-literal dynamic import anywhere failing as "not fixed text".
- The guard reads no path alias or package self-import; the project has neither today.
- From round 3, still open and yours: the keyboard half of D1636 on the sign-in page's Retry.
- No walk done. Nothing a person sees changed this round.
- Readings: none. Rulings: none. Nothing BLOCKED.

## Tidiness note (filed, not fixed)
- Duplicated: "restore the real notify" is repeated in four test `finally` blocks, and the uncaught-failure set-up in four tests. The guard's `allFiles` walk and its starting walk are two near-copies.
- Named or placed oddly: `sdk.test.ts` is now about 300 lines, most of it the import guard (already on your list). In `signin.ts`, `say`, `useNote` and `putNoteBack` sit between the fault handler and the clock, where they are used but not where a reader would look for the note.
- Comments saying more than the code: the guard's header is about 30 lines. `faulted`'s comment now tells three rounds of history.
