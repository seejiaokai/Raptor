Model: Opus 5.5 (claude-opus-5-5)

All three faults are fixed in D:/wt/a225-u4 (branch claude/msq-s2-u4-225). Each fix was red first, then green. Nothing is committed, staged or pushed, and HANDOFF.md was not touched.

## Fault 1: the Archived fold folded shut over his open archived row when he cleared the search
- **Red test:** `raptor-port/src/ui/msq-s2-page.test.tsx`, in the R3a block: "his open archived row in the fold the search "merlin" opened, a callsign typed; the search cleared — the fold still open on his row, his typing in it, counted, no note". This is the readers' proof turned into a real test.
  - Failing output: `expected { open: 'false', typed: null, … } to deeply equal { open: 'true', typed: 'Wizard', … }` (counted true, notes 0). 1 failed, 6 passed.
- **Fix:** `raptor-port/src/ui/UsersPanel.tsx`, the search box's change handler, about lines 2276–2289. When the search changes while the Archived fold is open with his open archived row drawn in it, his choice with no search becomes "open" (`tap[ARCHIVED] = true`). The change uses `const keepArch = drawn && !!editing && !!P(editing)?.archived && archOpenNow` at l.2284. A comment explains why.
- **Why I took the Opus reader's fix over Fable's:**
  - It leaves nothing behind once the row is closed. Fable's would make the fold "his" as soon as the row opens, so after he closes the row and clears the search the fold would stay open.
  - It keeps his own press on "▾ Archived" during a search working as before: it still folds the fold over the row, held and counted.
- **New tests in the same block:**
  - a control for a squadron fold;
  - "pin: no lasting change": the row opened and then closed, the search cleared, and the fold shuts again;
  - "pin: his own press on ▾ Archived during the search…": cleared, it stays folded, held and counted, with no note, and his typing is still there when he reopens it.
- **Green:** the file passes whole (included in the 34-file run below).

## Fault 2: a bell landing under a Filter tick that hides the man filled the search and collapsed the page
- **Red test:** `raptor-port/src/ui/msq-s2-rejudge8.test.tsx` §46: "a Filter tick (Personnel) hides Osprey, whose row Kestrel has open with a sign-in typed; a bell line about Osprey lands — the search stays empty and no group is hidden…". This is Fable's proof, plus a no-tick control test.
  - The premise passed.
  - Failing output: `expected { search: 'Osprey', … } to deeply equal { search: '', people: true, … }`, with alone true, folds 0, people false and showing false. 1 failed, 7 passed.
- **Fix,** as Fable's reader gave it, in `raptor-port/src/ui/UsersPanel.tsx`:
  - `landingSearch`, l.1368–1369, is now `open !== pid || listed(pid) || !found(pid) ? '' : null`. The callsign branch is gone.
  - `landWrites`, l.1394, is now `q: u || to !== null ? {} : q`: his presses on groups during a search are let go whenever the landing changes the search.
  - The Filter ticks are untouched; Osprey stays hidden by the tick.
- **Comments corrected:** the comment above `useRingLanding` (about l.1347–1356), the comment on `landingSearch`, the Archived-fold comment above `landWrites`, and §46's header in the rejudge8 test.
- **Pins changed:** none. No test pinned the callsign branch's result. §46's tick pin ("a Filter tick hides the open man; a landing on him…") stays green unchanged.

## Fault 3: the long-name warning dropped the Initials box 34px
- **Red test:** new browser test file `raptor-port/e2e/cslong-users-fit.spec.ts`, one test at each of two sizes: desktop 1536×864 at 125% scaling, and phone 402×874.
  - It covers both "+ Add a person" and Give access's New person. A sign-up request is made first so Give access has one to open.
  - It checks the Callsign/Name and Initials boxes' tops and their labels' tops are equal (within 0.5px) while the warning shows.
  - Failing output on both sizes: "+ Add a person: the Callsign/Name and Initials boxes' tops (223 and 257.03125)" on desktop and "(222 and 256.03125)" on phone, so 34px. 2 failed.
- **File name:** the browser config only runs files on a fixed list. A file named `users-cslong-fit.spec.ts` was reported as "No tests found". I did not edit the config, since it is outside my file limits. Instead the file is named so the existing "users-fit" entry picks it up, which means CI's main browser group runs it too.
- **Fix:** `raptor-port/src/ui/postout.css` l.134–138 adds `#page-admin .adm-2col:has(> .mfield > .cs-long){align-items:flex-start}`, with a comment, beside the Role note's rule.
- **Green:** run under the checks lock, in the foreground, together with `users-fit.spec.ts`: 8 passed, exit 0, lock released.

## Other checks
- Every test file that mentions UsersPanel or usersfilter-model (33 files), plus msq-s2-u3-edit: 34 files, 809 passed, 1 skipped, 0 failed. Run after fixes 1 and 2; the CSS change does not affect these.
- `npx tsc -b`: exit 0, run both before and after the CSS change and the new e2e file.

## Not done, or worth knowing
- **The code check (`npm run lint:changed`) did not complete:** it reported "could not compare against origin/main: React Doctor wrote no report (exit 143)", which looks like a timeout or kill, not a finding. It has not run on these changes.
- **Lock runs:** besides the red and green runs I took the checks lock four times that did not give a useful result.
  - Two runs found no test because of the file-name list described above.
  - One run went ahead before the style edit had applied, because the edit failed. It was still useful: it confirmed `users-fit` passes 6 of 6.
  - Every lock was released.
- **Leftovers:** the Playwright runs left a `test-results/` folder, which is probably ignored by git. `raptor-port/.tmp/` was already there before I started.
- **For the owner:** whether a bell tap should also clear a Filter tick that hides the man is left untouched, as the brief said.
