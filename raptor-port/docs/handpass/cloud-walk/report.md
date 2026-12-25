# The day count's seven fixes, live walk part 5 of 5: the breaker

- Commit ce5d65f56274edad04dd98f0be21735156f18c30, bundle `index-CW4p9e2k.js`. The app's date: Monday 13 July 2026, 09:00.
- Chrome 159.0.8154.112 at 1229; WebKit 26.5 at 402. thinking=high
- Start 12:49 UTC, end 13:10 UTC, 25 Dec 2026.

Pictures are under `pics/`.

| # | Check | Result | Picture |
|---|---|---|---|
| 1 | Reload between presses: new programme, ground, sim and duty rows edited, cancelled, restored: "1 new" in all six places | PASS; programme on the phone too | breaker/B1-\*, B2-\*; phone/B1-\* |
| 2 | A time put back after a reload, day, week or page switch: no number | PASS | breaker/B3-\* |
| 3 | Auto sort: Undo from Thursday, Redo from next week, on Plan B, on a published day | PASS | desk/x1-\*, x2-\*, x3-\* |
| 4 | Day, week, plan or page switched, then a line or "Mark all as seen" pressed | PASS | desk/s6-\*; breaker/B5-\*, B8-\* |
| 5 | Half-typed cancel, then a switch: nothing saved. Words not left before a switch: kept on their row | PASS | breaker/B4-\*; desk/g-\*, z-week-\* |
| 6 | Signed out in the middle, one tab, two people | PASS | breaker/B6-\*, B7-\* |
| 7 | Two tabs: places agree after a reload | PASS | desk/y2-\*, s6-tabs |
| 8 | Long names: whole in the lines, press lands | PASS, both sizes | desk/s6-long-\*, x4-\* |
| 9 | Balance, grade, OIL and its Undo, NVG, a plan made: nothing | PASS | breaker/B9-\* |
| 10 | Cancel, new reason, restore, two people; published day, AL1 | PASS | breaker/B10-\*, B11-\*; phone/B11-\* |
| 11 | Calendar note dragged: "Fri 31 Jul → Mon 20 Jul" | PASS | desk/y1-\* |
| 12 | Phone by finger: sort, Undo, cancel, press, mark | PASS | desk/z1-\* |
| 13 | **A cancelled line pressed on View-only Sched** | **FAIL** | desk/y5-\*, y6-\* |
| 14 | Beside the live app | NOT DONE: network blocked here | |
| 15 | Fit, wrapping, exact looks | NOT DONE, for the PC | |

**FAIL 13, ORDINARY.** Saber: Edit Schedule → Tue 14 → CX on OPS BRIEFER, "CREW", Cancel line → Done. Ranger: View-only Sched → Tuesday's "new" → press "Ground · OPS BRIEFER / EP SUP, CX DUE CREW". It says "That detail is not shown on this page", the row in plain sight. The same for a jet, duty, sim and programme item, and for Saber; on the phone, jet and ground. One filed from an input lands. Repeated in fresh browsers. Edit Schedule and the Board land. A plain remark fails there too, so it looks like the open [VIEWONLY-CHANGE-JUMP], not these fixes; the old build was not run. In an ordinary week every member who presses a cancelled line meets it.

**Recorded, not judged:** a cancel saved over by another tab keeps its "CX DUE WX" line though the row is no longer cancelled.

Other FAIL lines in `steps.txt` are script mistakes, re-read or re-run: RU taken for VL, cut-off text, one day against a two-day clock, AL1's issued face, the app's "NEXT WEEK" card, a missing title box, an ellipsis read as overflow.

Pictures: 130. Branch: claude/cloud-walk-595-fixes-5.

END: 13 of 15
