# [DRAFT-COUNT-HANDOVER] Build order: calendar notes, documents, the LATE mark and day titles add nothing to "N new" (25 Dec 26, chat 595)

His D4567 ("BUILT WITH IT") brings one more of his rules into the simple "N new" before it is released: D4296's "Input documents, the LATE mark, Inputs calendar notes and day titles add nothing." Commit 080b750432 did the same for signing and publishing; this follows its shape. Nothing else about the count changes.

## Read first
`raptor-port/CLAUDE.md`; the full rows (`grep -h '^| D4296 |' .claude/decisions-full/*.md`, the shell) of D4296, D4567, D4569, D4204, D3956, D3954; `git show 080b750432` and its order, `2026-12-25-draft-count-signing-publishing-build-order.md` beside this file. In the code: `src/ui/changesmodel.ts` (`linesFor`, then from the comment "N NEW" to `freshOf`); `src/engine/histclass.ts` (whole); `src/state/changelines.ts` `noteLines`, `linelessKind`, `logReversed`; `src/ui/ChangesWindow.tsx` around "Mark … as seen"; `src/ui/changesopen.ts`; the tests `changes-fresh.test.ts`, `draft-count-fresh.test.tsx`, `changes-view.test.tsx`, `changes-doors.test.tsx`.

## What must be true afterwards
1. **These add nothing**, whoever made them, alone or many together: a calendar note on the Inputs page (added, its words, moved, taken away, a person added or taken off, put in another order); an input's documents (added, removed, replaced); an input's LATE mark, on or off; a day title. Old notes and day titles cleared on Admin → Data are the same kind.
2. **So do their Undo and Redo**, also where the change itself wrote no line (a note dragged above another, its people reordered: `linelessKind`).
3. **Never NEW:** those lines stay in "All changes", under "Everything", as today, and are never marked NEW nor listed in "New to you".
4. **One number.** The day heading, its gold dot, the ⓘ Day details panel, the window's day picker, the top clock, the History bubble, the pucks' marks, the "New to you" tab and the tab a door opens on all agree: with only such changes there is no number, no dot, an empty "New to you", and History opens "All changes".
5. **Mixed changes still count.** An input whose times and document both changed is 1, its times line NEW and its document line not. A newly filed input that carries a document is 1. An Undo that takes back a time and a document together counts for the time.
6. **THE TRAP: they still prove what you know.** Your own document or LATE mark on an input shows you knew that input was there (`observed` in `newPlaces`, D3954): today that settles its unseen filing, and makes its later deletion by someone else "1 new". Both must stay. So keep reading these lines as evidence and leave them out of the result, rather than skipping them on the way in. Pin both with a test. A calendar note proves nothing about an input.
7. **"Mark … as seen"** goes on marking every line listed, these too.
8. **Unchanged:** schedule notes count, scheduler-only ones too; every other kind of line counts exactly as now, the ones "Affects schedule" leaves out included (a leave balance, a grade, a bid refused, OIL given by hand, a plan merely created, a Quals tick no schedule prints). Do NOT take the whole "Affects schedule" stamp as the test: his D4567 names these four alone. List in your report which of those others still add to "N new" and on which day, seen in a test you ran, not kept. Unchanged too: "N pending", what is saved on a line, every line's words, the exact count behind `UNITS_V2`.

## How
- Tests first, each seen failing on the code as it stands (those pinning what must not change pass before and after; say which): the pure count (`changes-fresh.test.ts`), the real commands and the heading (`draft-count-fresh.test.tsx`), the window (`changes-view.test.tsx`), the doors (`changes-doors.test.tsx`). Cover every kind in 1, 2 and 5, both halves of 6, a member, a week mark, and a multi-day input.
- One rule in one place, read by both the number and the NEW marks, as `isQuiet` is now. Smallest change that does it.
- No new saved field, no new command, no new words on screen.
- Every expectation you reverse: rename the test to today's rule with its ruling number, and list it with old and new value (D4503). `changes-view.test.tsx` near the end expects 5 with a grade and a note among them: the note leaves, the grade stays. Never weaken a test. An expectation that fails and no ruling here covers: stop and report it.
- Bring the "N NEW" comment to the rule, short, with D4296.

## Working rules
- Work only under `raptor-port/src` and `raptor-port/e2e` of the checkout `D:/raptor-work/chats/Raptor/hungry-blackwell-1f3d7f`; you are its only writer of code. Do not edit any document, do not commit, push, switch branch, or run `npm ci`.
- The owner may be at this PC: one unit test file at a time (`npm test -- <file>`), nothing else beside it. Several files go to GitHub: `raptor-port/scripts/ci/tests-send.mjs` (read its head). A refusal by the PC's guard is waited out, never worked round. No browser run.
- One wait a step, 4 minutes at most, then a look. Scripts that write files are made with the Write tool.
- Finish with `npm run build` and `npm run lint:changed` once, both clean.

## Report (final message, at most 350 words)
What changed, file by file; the tests, failing before and passing after; every reversed expectation; the other kinds that still count; anything you could not settle; anything wrong on an everyday day that is not in this order.
