# [DRAFT-COUNT-HANDOVER] Build order: signing and publishing add nothing to "N new" (25 Dec 26, chat 590)

His D4567 releases the visible parts first, with the simple "N new" already built. That count still follows two rules he has replaced: a sign-off box counts as new, and another person's publish counts "1 new" (D3957). Bring the simple count, and only it, to his later rulings. Nothing else about the count changes.

## Read first
`raptor-port/CLAUDE.md`; the full rows (`grep -h '^| D4192 |' .claude/decisions-full/*.md`, the shell) of D4192, D4292, D4202, D4296, D4297, D4210, D4567; the page `.claude/rules/decisions/scheduler.md`, §History and undo. In the code: `src/ui/changesmodel.ts` from the comment "N NEW" to the end of the count and `linesFor` at the top; `src/state/changes.ts`; `src/ui/ChangesWindow.tsx` around the "Mark … as seen" button; `src/ui/changesopen.ts`; the tests `changes-fresh.test.ts`, `draft-count-fresh.test.tsx`, `draft-count-fix*.test.tsx`, `changes-view.test.tsx`, `changes-doors.test.tsx`.

## What must be true afterwards
1. **Sign-off boxes never count in "N new"** (D4192): signed, cleared by hand or by a change to the schedule, signed again by another. Their lines stay in "All changes", never with the NEW tag and never in "New to you".
2. **Publishing adds nothing** (D4296): an original or an amendment, whoever publishes, and an Undo and Redo of it that leaves it out. Those lines too stay only in "All changes", never NEW.
3. **A withdrawal that stands counts 1** (D4292, D4202) when someone else takes back, by Withdraw or by Undo, the newest issue this person last marked seen or issued themselves: "1 new" (the gold dot beside "N pending" where changes wait), its line NEW and in "New to you", until marked seen or until that issue goes out again. Two withdrawn count 1. An issue the person never marked seen, taken back: nothing.
4. **"Marked seen" for an issue** is a press of the "Mark … as seen" button for that day or its week while the issue is out, even though the publish line is no longer listed as new. So the press must also mark the day's quiet lines (publishes, signings). With nothing new there is no button, so nothing is marked: that is ruled (D4202, T4), not a gap.
5. **One number.** Wherever the heading reads "N new" or a gold dot, the window's "New to you" has at least one line, and where the heading and the dots show nothing, "New to you" has none for a signing or a publish. The ⓘ Day details panel, the day picker's dots, the top clock's number, the History bubble's and the pucks' marks agree.
6. **Unchanged:** every other place's count, "N pending", the published record, what is saved on a history line, every line in "All changes" and its words, the exact count behind `UNITS_V2`. A change to the schedule that clears four boxes still counts for the change itself.

The person's own later change to the same place stays as built (it settles that place): D4163. Do not touch it.

## How
- Tests first, each seen failing on the code as it stands: the pure count (`changes-fresh.test.ts`), the real commands and the heading (`draft-count-fresh.test.tsx`), the window (`changes-view.test.tsx`), the doors. Cover: sign four, publish; publish after two other changes (2, not 3 or 7); AL1 over ORIG; withdraw by the button and by Undo, seen and unseen; out again before the look; two withdrawn; your own publish then another's withdrawal; a week mark and a day mark; a member; a reload between; a day that straddles a mark ("Mark" on Tuesday must not mark Monday's issue).
- Prefer taking code away. Where the sign-off machinery in the count (`contentBox`, `boxNow`, the `sg` places, the quiet box writes) then serves nothing, remove it with its tests' reasons moved, and say so. Keep what still serves something.
- No new saved field, no new command. No new words on screen.
- Every existing expectation you reverse: rename the test to today's rule with its ruling number, and list it in your report with old and new value (D4503). Never weaken a test to pass. An expectation that fails and no ruling here covers: stop and report it, do not change it.
- Comments: the big "N NEW" comment says D3955 and D3957; state the rules as they now are (D4192, D4292, D4296, D4163), short.

## Working rules
- Work only under `raptor-port/src` and `raptor-port/e2e` of the checkout `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3`; you are its only writer of code. Do not edit any document, do not commit, push, switch branch, or run `npm ci`.
- The owner is at this PC until the host says otherwise: one unit test file at a time (`npm test -- <file>`), nothing else here. Several files go to GitHub: `raptor-port/scripts/ci/tests-send.mjs` (read its head). A refusal by the PC's guard is waited out, never worked round. No browser run.
- One wait a step, 4 minutes at most, then a look. Scripts that write files are made with the Write tool.
- Finish with `npm run build` and `npm run lint:changed` once, both clean.

## Report (final message, at most 350 words)
What changed, file by file; the tests, failing before and passing after; every reversed expectation; code removed; anything you could not settle; anything you noticed that is wrong on an everyday day and is not in this order.
