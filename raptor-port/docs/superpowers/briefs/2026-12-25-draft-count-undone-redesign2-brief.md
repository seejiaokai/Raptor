# [DRAFT-COUNT-HANDOVER]: the second redesign of "stays 1 new" (chat 595, 25 Dec 26)

For a fresh Opus on extra thinking (D4551: the fault came back after a Fable's redesign). You built and read none of this. Find why it keeps coming back and redesign the piece; write no app code in the checkout. Another Opus builds it. If this fails too, the work stops and he is told, so aim for the design whose rightness can be checked by machine, not argued.

## The rule, his
D4571 (`grep -h '^| D4571 |' .claude/decisions-full/*.md`, the shell): something someone else added stays "1 new" until you mark it seen, whatever you change on it yourself; "New to you" shows that same number. With D4569, D4567, D3954, D3466, D4133, D4130, D4296, D4292, D3461, D3462, D736, read the same way. D4567 sets the size: the simple count, going live now; the exact count (`UNITS_V2`) is not touched, byte for byte. A rare edit one or two out is a backlog line; a hidden change is always mended.

## Where it stands: commit 2a4f82c49e, `raptor-port/src/ui/changesmodel.ts` (`newPlaces`, `freshOf`, `linesFor`)
1. First fix, ce5d65f562: your edit on an unmarked row no longer settles the row.
2. Fable's redesign, `2026-12-25-draft-count-own-edit-redesign-fable.md` (this folder), built as cf1bf40d0c: "a change that stands undone is as if never written", carried by marks on each line (`dead`, `mute`).
3. A fresh read then found it still failing. The host ran these on 2a4f82c49e, 7 of 15 fail: `D:/raptor-work/595/reader3/raptor-port/src/ui/r3claims.test.tsx`.
   - **A, ordinary, one browser, hides a change.** Hunter files Ranger's Meeting on Thursday; Saber marks it. Hunter moves or lengthens it to Friday: "1 new" on both. Saber types a remark, or deletes it, and presses Undo: Friday reads nothing. Should stay 1.
   - **B, rare, needs both people's Undo alive.** Her change, his change and his Undo on top, then her Undo: a number for something gone (B1, B3), or his standing cancel hidden (B2).
   - **C, rare.** "1 new" on a day the input reached only by her own undone move.
   The reader's trial patch passes all 15 (`trial-mend.diff` beside them): evidence, not the design. It adds a third special case to two.

## What to weigh
- Whether the undone rule belongs before the count and not inside it: first the history with every change that stands undone taken out, then the count over what is left, with no marks for later steps to forget. Say what that does to a chain part seen and part not (D3466), to his lines between her change and its Undo, and to an Undo's own line where it is all the news.
- What `observed` is for, and whether an input can be read as a row is. Two rules for "did you know it was there" is where A came from.
- The cost at each render in a big week (`raptor-port/docs/performance.md` Part 1; the answer is kept until the history changes).

## Give back, at most 700 words
1. Why it came back: the cause under all three faults.
2. The rule, and where it goes; what it takes out (`dead`, `mute`, `observed`, `seenAt`, `goneRows`, `covered`, where they fall away).
3. The table of the first redesign's cases with any answer that changes, and why. No built test may expect the opposite; if one must, name it and its ruling.
4. **The check by machine:** a small, plain model of the rule, written apart from the app's code, and random runs of two people (add, fill, edit, cancel, move, lengthen, delete, Undo, Redo, mark; rows, waves, lines, inputs, an input's people; a plan switched; a published day), both the number and its lines compared. It must find faults A, B and C on 2a4f82c49e and none on your design. Say how many runs, and which part goes into the project as a standing test with fixed seeds, under about 10 seconds. The reader's runs, to start from: `r3fuzz-rows` and `r3fuzz-inputs` beside its claims.
5. The tests to write first, by name; what you leave as rare.

Trial it in a copy under `D:/raptor-work/595/redesign2/` and leave there the changed file, the model and the runs for the builder. A `node_modules` link there is removed again as a link (`cmd /c rmdir`), never by a recursive delete. Change nothing in the checkout, run no git command that changes anything. This PC runs one test file at a time. One wait a step, at most 4 minutes; a longer run in the background. Nothing on ports 3580 and 3581; close no browser. Two cloud walks are running; their finds on this piece will be sent to you.
