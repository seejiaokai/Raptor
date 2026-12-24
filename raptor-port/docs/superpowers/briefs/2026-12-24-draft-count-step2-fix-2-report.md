<!-- [DRAFT-COUNT-HANDOVER] step 2, the redesign of a person's own part and the last words: the builder's report (a fresh Opus, high), 24 Dec 26, word for word. -->

**Status: READY FOR INDEPENDENT REVIEW.** Parts 1, 2 and 3 are done. Nothing is committed (`ownparts.ts` is `git add -N`), and nothing of mine is running. All 31 of your tests pass.

**Files** (under `raptor-port/`)
- New: `src/engine/ownparts.ts`.
- Changed: `src/engine/{penditems,publish,units,unitswitch}.ts`, `src/ui/pendlist.ts`, `src/testing/{pendcount,pendworld}.ts`, `docs/{engine-rules,file-map}.md`.
- Tests: `unitswitch`, `-lines`, `-words`, `units-match`.

**Where I left the design**
- **A shared input with a row, deleted and filed again the same.** The design missed this: its old and new row counted as 2 more. Both rows are now the one input's.
- **OIL fold.** It also covers the record an input became. This can also fold a separate OIL line on a day with no part.
- **OIL words.** They go on a person's own line first, whichever id comes first (D4540, reading 4).
- **A copy with no moment, or a rejected one.** Both are left to `frozenInputMatch`; the design's extra tests changed nothing.

**Existing tests changed**
- Lines: the one line you named.
- Words: a part on an earning day goes from 2 lines to 1 (D4540, reading 4).
- `ownPartDay` now counts the OIL line.
- `units-match`, 21 cases, only the tap, his own cell first: P5, P6, P7, P9, S2, I1, I2, M3–M6, M11, G10, G11, G12, G14, C1, F1, F1n, F8, F8n. I worked these out from each line's own box, not from the output.

**Readings**
- Two inputs of one name read "LL · all day → LL · 13:00–15:00", else the days ("LL · Wed 15 Jul–Thu 16 Jul"). If nothing differs, "LL → LL" stays.
- If the shared leave is filed again with him back in it, his copy reads "his own now", not "filed". The number is right.

**Tidy**
- "Off the day" is written once (`offDay`), and `ofPerson` has one input look-up, its two fallbacks deleted.
- I kept the "filed under Unavailable" branch. By reading, someone from another squadron can reach it. Its test uses a hand-made item.
- Also kept, though the reads found no difference: the dead row on the issued day, only the issued row needing to stand, entry order, boxes that read alike, a removed line's day, the red-box guard.

**Found, not fixed**
1. An overseas duty on the Ground Programme by its mark, a part cut from it, then deleted and refiled at other hours, gives 4; I make it 2. Its filing is matched by id.
2. A meeting deleted and refiled the same, with nobody's part standing, still gives 2 (row removed, row added).
3. Two leaves of one kind filed by hand for the same first person: the number can change with list order (7 or 8 on one made-up day). That is `frozenInputMatch` step 4, frozen. The shuffle test skips such days and requires fewer than 75 in 1,500.

**Checks on the final code**

| Check | Result |
|---|---|
| (a) | 1,129 passed, 12 files |
| (b) and (c) | 321 passed, 11 files |
| (d) | 921 passed, 30 files |
| Build | passed |
| `lint:changed` | no new finding |

`anyPartDay` adds 1,500 made-up days covering §5's kinds.

**Failed along the way**
- First run of your lines file: 30 of 31, the one you named.
- The second count disagreed on 168 of 2,700 days at first. The causes were the row gap above, a slip in my made-up days, and one double count in `pendcount`.
- Several of my own new tests had wrong expectations, corrected before the final runs.
- The first (a) send failed the 21 tap cases. One (b)/(c) send gave no result, because it clashed with my temporary breaks file.

**Breaks:** 54 planted, 52 caught. The first round missed 12; I added tests or removed code that did nothing. Not caught:
- Dropping a cut the second comparison finds itself. I kept that code so nothing goes unsaid.
- Treating a missing moment as none, which gives the same answer.

**Builder checks**
- A part drops out in step 1: the break is caught.
- No reader looks up an ON item's entry in `dayDelta`.
- Every part's row carries the waiting mark.

**Not checked**
- The running app: no walk and no `units-v2` build.
- Taps pressed on screen; only their addresses were tested.
- What OFF gives for the three faults above.
- Speed with the second comparison.
- The part of (a) to (d) that first ran on the PC was repeated on GitHub, so no PC-only result is relied on.
- `docsize` ran before my last code edits, with no document changed since. It shows `scheduler.md` 5 bytes under its limit, and 675 over once `main` comes in.
