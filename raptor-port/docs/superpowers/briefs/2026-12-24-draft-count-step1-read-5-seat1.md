<!-- The last fix, blind reader 1 (Fable 5.2, high), 24 Dec 26, word for word. -->

READ REPORT — seat 1, the last small fix [DRAFT-COUNT-HANDOVER]

Model: Fable 5.2, thinking level high. Copy: D:/raptor-work/573/last-seat1 (export of c145b53ce8). Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the last small fix (chat 573, 24 Dec 26)", last "Your copy". Withheld material seen: none (only the seven full rows and the rule page were opened).

F1 done. F2 done. F3 done. F4 done.

FINDINGS: none, serious or rare, that this patch made or newly reaches. Sure of the number and order (a structural argument plus the runs below); sure of the lines named on lists up to 7 lines.

HOW I COMPARED (all run)
Rebuilt the three source files as before the patch (zz-old-*), plus an F1-only and an F2-only build, and ran all four on 180,525 different pairs of lists, each both ways, every unit compared whole (item, boxes, jump, keys). In-times and traffic, 1 to 10 lines, written as the app and schedulers write them: passengers, fuel, ships and heights before, between and after the times; lines typed over beside copies; lines added at the foot, retimed, deleted, dragged.
- F2 alone: 1,251 days differ. In every one the same lines are only paired differently; no number and no new order moved. On the 239 I could also hold against count.ts, the old naming was one the ruling does not allow.
- F1 alone: 884 days differ, every one holding a number parted by a clock from the number before it. Number lower 284; same number, a new order no longer said 228; only the lines named 368; number higher 4, all his 2A (a line given a number, its old words typed again below past another line), the settled kind.
- The whole patch: 880 as F1, 1,247 as F2, 4 both. None unexplained.
- F1's class: on 38,621 days I swapped every number after a line's first time for a word of letters. The patched count gives the same number and order on all of them (4 differ in the lines named, by likeness only: the word's length). Before the patch 345 differed in number or order.
- count.ts on my own days: 240,798 lists. Number and order agree on all; the lines named are among its ways, and the most alike, on all but one list the two tests decided, the same before the patch.
- Nothing hidden: on every day the lines said add up to what the lists differ by, something is said wherever they differ, and the number is the same both ways.
- Other kinds: listmatch.ts changes only wordsAdded's choice among equally good ways and sameLines' words; reporting.ts only lineRead; units.ts only waveLines; neither has another caller. 24,000 comparisons of random days with crew, notes, Ground, sims, desks and formations: 212,336 units of other kinds identical and in the same places. lineWords and clocklessWords identical on 400,000 lines.
- Speed: 120 lines against 240, half typed over, 56 ms both ways (50 before).
- Tests: units-match 587 passed, units-count 13, listmatch 18, units-wordings 2 (the first two asks were refused, PC busy). Break-tests on throwaway copies: without F1, 9 of the new rows, the new random test and the listmatch test fail; without F2, 5 rows, three random count tests and the listmatch test fail; nothing else fails.
- F4: the lines the patch removes hold no expected value, floor or tally: two test titles and plumbing.

LISTED APART (there before, neither worsened)
1. A three- or four-figure number after the times that reads as a clock is still a time (D4314's reading): F1's own example with 120 PAX, or 2000 LBS, is 3 with a new order, before and after; with 90 PAX it is 2.
2. The filed lineup choice among equal copies: lines named differ by direction on 163 days before, 164 after, all decided by the two tests, number the same. The one added (two `1 X C130 1000H - 1000H`, `JET 1000H` made `TANKER 0900H`, `1 X C130 1000H - 1000H 5.5 KLBS`, `JET 1000H`, `JET 1000H`) did the same before the patch with TBC in place of 5.5 KLBS.

TIDINESS, changed lines only
- listmatch.ts: `key`'s default `past = 0` is never used. `beyond(j, past)` is worked out twice on the placing line, and `worth.get(key(i, j + 1, beyond(j, past))) ?? 0` is written twice. `gain` is one very long line with the penalty inside a nested choice. The two-line note on `worth` now stands nine lines above it.
- The F2 rule is told three times (wordsAdded's head, its inner block, count.ts).
- units-count.test.ts: `stretches` repeats the clock pattern of `wordsOnly` above it.
- New rows that pass with or without the fix, fine as guards but reading as if they held it: "fuel between the two times and passengers after them", "two lines typed over, a copy of each standing line typed again", the three range rows. `q1(...pax, false)` pins a default the app never uses.

NOT CHECKED
The build and type check, the whole suite, units.test.ts and pendunits.test.ts, anything in a browser. Lists over 7 lines were held against the old code only (9,000 long days), not against count.ts.

LEFT IN THE COPY
My throwaway files: raptor-port/src/engine/zz-*.ts and zz-*.test.ts (four of the test copies fail on purpose), and scratch-seat1 with the scripts, results and logs. No existing file changed.
