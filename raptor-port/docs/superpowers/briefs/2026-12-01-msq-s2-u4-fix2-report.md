Model: Fable 5.2 (claude-fable-5-2)

Fault 1 (the reader's findings A and B) is fixed in D:/wt/a225-u4, branch claude/msq-s2-u4-225. Red first, then green. Nothing is committed, staged or pushed; HANDOFF.md was not read or touched.

## The red tests
All in `raptor-port/src/ui/msq-s2-page.test.tsx`, the R3a block, after round 1's tests (which are kept unchanged):
- "A: his archived row open in the fold "merlin" opened; the search narrowed to "merli"; Cancel; the search cleared — the fold shut, as he left it before the search"
- "A2: … the search cleared — open on his row; Cancel — the fold shut, as he left it before the search"
- "control for A and A2: the same under a squadron's fold (Ranger under 142 on 149's page) — his row closed, 142 folds back"
- "B: … "Wizard" typed, Save name — the search no longer finds him, the fold hidden; cleared — the fold open on his row; Cancel — shut again"
- "B2: the same with a post-in date picked — cleared, the fold open on his row, the date there, still counted, no note"
- "control for B: Save name with no search typed, the fold opened by hand — still open on his row"
- "pin: with no search, his press on "▾ Archived" over his open archived row folds it — held, counted, no note; a search for him opens it on his row again, and stays open on it cleared"

Failing output on the code as it was (run of the R3a block: 4 failed, 10 passed):
- A: `expected [ 'true', true ] to deeply equal [ 'false', false ]`
- A2: `expected [ 'true', true ] to deeply equal [ 'false', false ]`
- B: fold `['false', false]` where `['true', true]` was expected, box `null` where "Wizard" was expected
- B2: `expected { open: 'false', date: null, … } to deeply equal { open: 'true', date: '2026-07-16', … }` (counted true, notes 0)
- Both controls and the new pin passed on the old code, as they should.

Two more tests were added after the fix, so neither was seen red:
- "Restore pressed in his open archived row, the fold held open on it with the search cleared: the row closes and the fold, Osprey still in it, is shut as he left it". By reasoning it would have failed on round 1's code, for the same cause as A2, but I did not run it there.
- "pin: Archive pressed in Osprey's open row on People, found by a search: the row closes; cleared — the Archived fold shut, as he left it".

## The fix
I took the reader's recommendation: the Archived fold is held open on his open archived row the way a squadron's fold is, and nothing is written to his own choice. One tidying step is mine.

`raptor-port/src/ui/UsersPanel.tsx`:
- l.2043–2045: new page state `archOver`, the archived man whose open row the fold has been drawn on.
- l.2160–2172: `archMan` (the open row's man, if archived) and `archHeld` (`archOver === archMan`). The model is handed `held: heldPlace ?? (archHeld ? ARCHIVED : null)`. The model's own rule (`foldIsOpen`, `at === held`) is unchanged.
- l.2198–2202: during the draw, once `drawn` is known, the hold is taken where his open archived row is drawn in the fold. It is let go the moment the open row is no longer that archived man's: closed, another man's, or restored. The letting-go is my addition to the reader's steps, so a stale hold can never act on a later row. It is written during the draw, as `openAt` already is for a landing.
- l.2237–2243, `pressArch`: pressed while held, the hold is let go first, so his own press still folds the fold over the row, held and counted.
- l.2298–2302: round 1's `keepArch` lines are removed and the search box's old one-line `setFolds` is restored; the comment is rewritten.

`raptor-port/src/ui/usersfilter-model.ts` l.119–122: comment only. `held` may now be ARCHIVED.

Why this one:
- The hold belongs to the row, not to one path. It covers the search box, Save name out of the search (B), a landing, and anything else that hides the row or changes the search. Round 1's fix and the reader's narrower alternative each patch one handler and would miss the next path.
- Nothing lasting is left: his choices (`folds`) are never written, so once the row is closed the fold is exactly as he left it (A, A2). The judge's and the press checks' fields read `folds` only and are untouched.
- I considered the inverse design, holding whenever an archived row is open unless he folded over it. I rejected it: it needs the same reset when the row is drawn again, or B comes back after his own fold and a new search. It would also pop the fold open for a row that was never drawn in it.

Paths checked:
- The search box: A, A2, B, round 1's tests.
- Save name: B, B2, and the no-search control.
- Restore in the row: its new test. The row closes, so the hold goes.
- Archive in a live man's row: its pin. The row closes; no hold ever starts.
- A landing: every landing sets his Archived choice itself. A landing for another man closes the row, and the hold is dropped with it. The existing landing tests in the rejudge files are green.
- His own press on "▾ Archived", with and without a search: the pins.

## Green
- `msq-s2-page.test.tsx` whole: 34 passed, 1 skipped, before the last two tests were added. They are included in the run below.
- Every test file that mentions UsersPanel or usersfilter-model (33 files): 33 files passed, 804 tests passed, 1 skipped, 0 failed.
- `msq-s2-u3-edit` (round 1 ran it too): 14 passed.
- `npx tsc -b`: exit 0.

## Pins changed
None. R3a's tests, `msq-s2-rejudge3` and `msq-s2-rejudge5` are green unchanged. Round 1's "pin: no lasting change" and "his own press…" tests are unchanged.

## Could not do, or worth knowing
- No browser test, no build, and not the whole suite, as the brief said. The code check (`lint:changed`) was not run.
- The Restore test was not seen red (above).
- `OUTSTANDING.md` at the repo root shows as modified in this worktree. That is not my change; I did not open or edit it.
- Files I touched: `raptor-port/src/ui/UsersPanel.tsx`, `raptor-port/src/ui/usersfilter-model.ts` (comment only), `raptor-port/src/ui/msq-s2-page.test.tsx`.