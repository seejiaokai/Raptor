# [DRAFT-COUNT-HANDOVER]: the cause and a redesign of "stays 1 new" (chat 595, 25 Dec 26)

For a fresh Fable, high thinking. You did not build this. Find the cause and redesign the piece; write no app code. Opus builds what you design (D4340, D4551).

## What he ruled
D4571 (`grep -h '^| D4571 |' .claude/decisions-full/*.md`, the shell): in the simple "N new", something someone else added stays "1 new" until you mark it seen, whatever you change on it yourself, and "New to you" shows that same number, its lines NEW. Read D4569, D4567, D3954, D3461, D3462, D4296, D4297, D4130, D4133, D172 and D170 the same way. His words and the questions: `2026-12-25-draft-count-release-answers.md`, this folder.

D4567 sets the size: this is the simple count, going live now; the exact count (`UNITS_V2`) comes after the database step and is not touched, byte for byte. A rare edit one or two out is one backlog line, no redesign. A hidden change is always mended. Prefer the smallest rule that is right over a list of cases.

## Where
`raptor-port/src/ui/changesmodel.ts`, `newPlaces` (`observed`, `seenAt`, `knownAt`, `lastKnown`, `covered`, `goneRows`, `since`), `freshOf`, `linesFor`. The fix that did not hold whole: `git diff ba344d1a8c..ce5d65f562 -- raptor-port/src/ui/changesmodel.ts`. A builder's further change for inputs is in the checkout, not committed: read the files on disk as well as the commit, and say which you mean.

## What still fails, each shown by a failing test the host ran
Tests: `D:/raptor-work/595/reader/reader-claims.test.tsx`.
- **2a, ordinary.** Hunter adds PLANNING and fills name, start, end, remarks: "1 new". Saber, unmarked, deletes it by mistake and presses Undo: "4 new", its adding no longer NEW. Should be 1, its lines NEW.
- **2b, ordinary; hides a change.** The same with a new empty wave: nothing new. Should be 1. The live app says 1.
- **3, rare.** Hunter's change and his Undo of it, both before Saber looks; then he changes the same box again: "1 new", right, but three lines NEW, the undone pair with them. Should be one. Only if it falls out of the design.
- **1a, 1b,** an input someone else filed, edited or its row cancelled by you: 0. The builder's uncommitted change makes both pass. Judge whether it fits your design or should be replaced by it.
- **Said by the reader, not shown:** a new row you edited, then a switch to a plan without it: 2, where 1 was read before.

Five cloud walks are running; their finds on this piece will be sent to you as they come.

## Give back, at most 700 words
1. The cause, in two or three sentences: the wrong idea in the code, not each symptom.
2. The rule that replaces it, in words a builder can follow, then where it goes and what it removes.
3. A table of cases with the number, the NEW lines and why. Cover: your edit, cancel, move, delete, delete and Undo, and Undo then Redo; on a row, a wave, a line, an input and an input's row; before and after marking; then someone else's next change, delete, and delete and Undo; a plan switched; a new row published.
4. The tests to write first, by name, and any built test that must now expect the opposite, with its ruling.
5. What it could break, and what you leave as rare.

Change nothing in the checkout, run no git command that changes anything. For a throwaway test work in a copy under `D:/raptor-work/595/fable/`; a `node_modules` link there is removed again as a link (`cmd /c rmdir`), never by a recursive delete. One wait a step, at most 4 minutes. Start nothing on ports 3580 and 3581 and close no browser.
