# Cloud walk 595, fixes, part 2 of 5: Walker 1, steps 2 and 4

Commit ce5d65f56274edad04dd98f0be21735156f18c30; bundle index-CW4p9e2k.js. App's date: Monday Jul 13 · Today, 09:00 GMT+08:00 (`d5/date`). Desktop 1229: Chrome 159.0.8154.112. Phone 402: WebKit 26.5. thinking=high. 12:48 to 13:11 UTC.

**No FAIL of the app.** Pictures: `pics/<run>/`, d = desktop, p = phone. All six places were read at each count.

1. Time put back by hand, unseen: no number, both lines in All changes. PASS, d1 p1 `2-back-put-back`
2. Put back by Undo: nothing; Redo: 1. PASS, d3 p4 `2b`
3. Saber sets the time Hunter changed: nothing. PASS, d1 p2 `2-over`
4. New item, five entries: 1, five listed. PASS, d2 p2 `1-item-Hunter-added`. Existing item, five boxes: 5 everywhere. PASS, d1 p2 `2-five`
5. Published: "3 pending", gold dot, New to you 3; marked: no dot, 0. PASS, d2 p2 `2-pub`
6. Two times changed, one put back: 1, one line. PASS, d3 p3 `2c`
7. Put back after she marked it: 1; put back by her: 0. PASS, desktop only, d3 `2d`, d4 `2h`
8. Unseen put-backs of a landing time, cancel, pilot, remark, deleted item, added item: nothing. PASS, d3 p4 `2e`
9. The same on a published day: nothing; one of two undone: 1. PASS, d4 p4 `2g`, d5 p5 `2j`
10. A man dragged from his seat to MASS BRIEF: 1; undone: nothing. PASS, desktop only, d9 `2i`
11. Mark one day: clears at once, the other day stays; on the Board too. PASS, d2 p2 `mark-wed-live`, `mark-thu-board`
12. Mark from View-only heading, Board History, "N pending"; his next change: 1. PASS, d5 p5 `mark-from`, `4b`
13. One Mark over item, wave, cancel, deletion, CAT: all clear. PASS, d4 p4 `4c`
14. Next week keeps its own 1; Mark there clears it, after a reload too. PASS, d5 p5 `next-week`
15. A member's counts, then marked: nothing. PASS, d4 p4 `4e`
16. No count opens an empty list. PASS, d8 p8 `to-go-out`
17. No NEW beside a day with no number. PASS, all six-place pictures
18. Fit, wrapping, exact looks. NOT DONE, for the PC
19. Beside the live app. NOT DONE: this machine's network blocks it

**FAIL lines in `steps.txt` are the scripts' own; each case passed in a later fresh run.** `2g` (d3, p3): a change made before publishing was never marked. `4d` (d3, p3, d4): headings misread. NOT WALKED (d3, p3): wrong button. `2i` (d4): the drag missed with a second tab open. "EMPTY To go out" (d5, p5): that list is drawn differently; d8 and p8 show its lines.

**Recorded, not judged:** the demo's own 07:45 typed back reads "1 new" (d2). A member's ⓘ carries no number.

No finger drag was tried.

Pictures: 178. Branch: claude/cloud-walk-595-fixes-2.

END: 17 of 19
