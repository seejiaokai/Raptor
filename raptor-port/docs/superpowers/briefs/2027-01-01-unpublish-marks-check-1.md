# [UNPUBLISH-MARKS]: the checking Opus's report on Astra's design, round 1 (1 Jan 27)

**REFUSED**, on one point: which of two equal notes keeps an earlier amendment's colour. The single ending for every command, and the deleted-person cure, passed every case I ran.

**The failing case (1b), new with this design**
1. Friday's notes are `X`, `CHECK`. Publish. Type `CHECK` over `X`, publish AL1. The first CHECK wears AL1, the second is plain: right.
2. Add a note `NEW` and drag it to the top.
3. Expected `NEW` waiting, `CHECK` AL1, `CHECK` plain. Got `CHECK` plain, `CHECK` AL1. AL1's colour jumps to a note nobody touched. Pending is 1, correctly.

- **1a, the same by taking the line above off:** notes `FOO, CHECK(AL1), CHECK`; press ✕ on `FOO`. The colours swap, AL2 goes out with the swap, and it is still there after Unpublish. In the same case the Traffic window keeps the right line.
- **Cause:** `listmatch.ts` 34–39 gives the cell that reads the same in the same place to the copy there. `kept` (542) hands that to the marks (`drafts.ts` 660–661, `html.ts` 1572). Any line added or removed above adjacent twins crosses them.
- **Why it refuses:** your order names this neighbour (equal notes, one added or taken off above, an earlier colour on one). Notes were right before the patch.

My file is `check.test.tsx`: 20 tests, 13 passed, 7 failed on the design. Before the patch: 14 passed, 6 failed. The patch is back on.

**The 14**
1. Twins: **fails**. Notes 1a and 1b are new. 1c (`EP, CHECK, FOD, CHECK(AL1)`; ✕ EP, ✕ the first CHECK) and 1d (✕ the first of two) lose AL1's colour: also new, but arguable, since the two documents alone cannot say which copy stayed. In-times (1e): older, half mended. AL1 now marks the right line; a removal above still crosses it.
2. Typed swap: **notes paint nothing; new**. See below.
3. Moved and changed, both press orders, out, withdrawn, typed back: passed.
4. Retyped with one added above, published: passed; failed before. No leftover `added` key.
5. A member files, and an admin files and edits Thursday, beside a planted stale Friday mark: passed. Friday was not written.
6. Saved base and mark order: passed, byte-equal.
7. 70 seeded presses, 52 taken through Undo and Redo: same day and book each time, never over one step. 18 presses that changed nothing made no command. Redo survived a week change. Save reason I did not repeat: Astra's tests cover it. By reading, no step is right, and Undo then takes the action before.
8. Deleted person, later edit undone, meeting filed and undone, member filing, AL1 and back: passed; failed before.
9. Weekend drop held on its OIL question: passed, nothing moved. I did not answer the question. Refused drags: Astra's tests only.
10. Nested endings: passed; failed before. The last write decides, one step, one day. A child's change put back by its parent writes nothing.
11. Traffic button and in-time key against their lines, with twins: passed.
12. Read-only week, two other commands: passed.
13. One id on two days: passed; before, it left no mark.
14. Speed: rebuild about 0.5 ms with 30 notes, a press about 38 ms against 36. Seven full days and bulk approvals not timed.

Extra: over 11 doors, the last repaint each press asks for reads the finished marks. Passed.

**The five questions**
1. Which issued note: the count's match by words; between equals, the one in the same place. That is the fault.
2. Pending but unpainted: listed below; two are new.
3. Which days: published days whose content, marks or current version differ from the last ending's image. Sound.
4. A mark made at reading: nobody's step or save; it is re-made at each pass, and survives Undo of a later edit.
5. Bodies left: the count's match serves notes and in-times; Traffic keeps its own, sharing the line-up. The note-by-id join, the in-time first-equal search and the scattered calls are gone.

**Counts as pending, paints nothing**
- Already so: a row, line or note removed; a drag to a new order of notes or rows; by reading only, a warning hidden or an input filed.
- **New:** two notes' words typed into each other's place ("order changed", 1 pending). Before, both were dotted.
- **New:** notes `AAA, BBB, CCC`; ✕ `AAA`, type `AAA` over `CCC`. 2 pending, no dot; before, the typed note was dotted.

Astra's report names neither. The documents equal a drag's, so I do not refuse on these. But your order calls an unmarked change the worse fault, so he must see them before it is live.

**For the build, once the twins are answered**
- Keep tests 1a, 1b and 1e. 1c and 1d need a stated answer.
- `sched-commit.ts` 662 still describes the old sweep.

**Not checked:** browser or phone look, drawing speed, the full suite, types, a posting out (Astra's tests only), Sort all, templates, and Astra's own files, which I did not re-run.

FIND 1 | TODAY | Saber (the trial only, not the branch) ; Edit Schedule, Friday out with notes X and CHECK ; type CHECK over X, publish AL1, add a note, drag it to the top | D98: breaks it
FIND 2 | TODAY | Saber (the branch as it stands; the trial still fails its second half) ; Scheduler Board, in-times 05:00 GYM, 06:10 VL, 06:00 VL, 07:00 RU out ; type 06:00 VL over 06:10 VL, publish AL1: the wrong VL line is marked ; then ✕ the GYM line and re-time RU | D98: breaks it
HIS TO DECIDE: when two notes' words are typed into each other's place, is "1 pending, order changed" with no dot acceptable, as it is for a drag?
