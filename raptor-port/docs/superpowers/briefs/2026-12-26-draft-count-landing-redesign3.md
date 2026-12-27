# Where a pressed change lands: the last redesign (26 Dec 26)

By the fresh Opus on extra thinking (D4551). Work copy `D:/raptor-work/598/land` at a3f305994e; nothing committed. The changed files and
`land3.diff` are in `D:/raptor-work/598/work/land3/` (the files under `files/`); the last build is `raptor-port/dist-fix2` in the work copy.

## The one weakness behind every failure

The move was worked out **once**, from the code's own picture of the page, and **nothing looked at where the change came to rest**.
Each failure was one line of that picture being wrong:

| Failure | What the picture had wrong |
|---|---|
| First walk: a remark off the board's side on a phone's Desktop layout | which box scrolls (two named, neither the one) |
| First walk: a wave's In-time line flush under the bar | what a reader needs of a box no place shows whole |
| Read of the second build, 1 (second walk, 2): off the left from the crew list's side | what bounds the sight: the day's list, itself slid off to 82 of 402 px |
| Second walk, 6: a hidden warning's line, the board never goes across | the same |
| Read, 2 (second walk, 5): the second of two quick presses carried off | that nothing is moving |
| Read, 3: a sideways gap that just holds the box is missed | which gaps are worth trying |
| Second walk, 4: a day note slid under the bar | only the start's pixels counted, not the line's readable far end |

Every cure so far corrected one line of the picture and left the next to be found.

## The rule now

1. The same rule as before works out the first move, with the known mistakes put right.
2. **The landing then looks.** Once the change has stood still for 8 frames, the rule is asked again of the page as it now is. The page
   is also asked, point by point, what is drawn over the change, so a panel no list names is found.
3. It moves again only if that shows more of the change. The ring is then made afresh.
4. Four looks at most. It ends at once when he scrolls, touches, clicks or types, or presses another line.
5. What bounds the sight is the screen and the box that scrolls, never something that moves with the change.
6. Where not even the change's start can be clear: more of the line to read, or no less to read and a fifth more of it in sight.

In about 4,000 single presses the second move was needed once. It is a net, not a habit.

### Weighed

- **Measure what is in sight after the move and put it right: taken.** The only one that does not depend on the picture being right.
- **Bound the sight by the screen and what truly clips: taken.**
- **End any glide before measuring: not relied on.** Measured in Chromium: "stay here" during a glide leaves the page 15 to 209 px further
  on, because the screen is ahead of what a script reads. It is still told to stay, but only looking again makes it sure.
- **Main's own rule with the window minded: left.** With the window dragged about, main passes 56 of 105 on the board and 61 of 105 on Edit
  Schedule; the day search passes 93 of 112 and 111 of 112 (every other one but one: no place shows it).
- **Move at once, measure, put back, then glide: left.** Not needed, and wrong while another glide runs.

## Proof

The judge asks only: is the change (or, where nothing shows it whole, its first 240 px) in sight, clear, its ring whole, and still so a
second later? Where it said no, it then tried every place the page can reach and says whether any would do.

**Tests that fail on the build before and pass now:** 4 of the 22 of the rule at the time (now 23), 16 of the page's 30 (now 31), and all 5 new browser cases.
Rule 23 of 23, page 31 of 31, callers' files pass (histjump 69, changes-doors 79, viewjump 23, warnjump 26, boardland 59). Lint clean, rule check OK. The changes window's whole browser file: 56 of 56.

| Run on the new rule | Pressed | In sight | No place shows it | Missed |
|---|---|---|---|---|
| Fault 1: phone, Desktop layout, board left / middle / right, page top / middle / foot, Chromium and WebKit, pinch 1 | 306 | 288 | 18 (the last row) | 0 |
| the same, pinch 0.8 | 306 | 270 | 36 (the last two rows) | 0 |
| the same, pinch 1.3 | 306 | 288 | 18 (the last row) | 0 |
| the same, pinch 2 | 306 | 306 | 0 | 0 |
| Fault 2: second line 60, 120, 200, 300, 500 ms after the first; Board, Edit Schedule, View-only Sched, both sizes, both browsers, once with less motion | 525 pairs | 525 | 0 | 0 |
| A line 0 to 300 ms after a day arrow | 290 | 290 | 0 | 0 |
| Every line, the three pages, 1229 and 1536, both browsers at 1229, less motion, 125% | 1,246 | 1,246 | 0 | 0 |
| Every line, the three pages, phone upright, both browsers | 534 | 528 | 6 (the Board's last row) | 0 |
| Every line, a low 874 by 402 screen, Board and Edit Schedule | 178 | 174 | 4 (Sunday, the week at its end) | 0 |
| The window in seven places, small and large, 1229 (three pages) and 1536 (Board) | 448 | 400 | 46 | 2 (below, 3) |
| Hidden warning's line, phone, Desktop layout, both browsers, and upright | 18 | 18 | 0 | 0 |

Most rows were run one build earlier than the last code. Only the last step changed after them (what is done where no place shows a line).
On the last code itself, rerun: the window's seven places on all of them, the Board's every line at 1229 and on the
phone, fault 1 at pinch 1 in Chromium, 20 quick pairs, the changes window's browser file, and the unit files. Same results.

The build before, on the same judge: fault 1, 39 of 54 at pinch 1 and 36 of 54 at 1.3 (main 12 of 54 at 1); fault 2, 6 of 76 pairs out of sight on the
Board, 2 of 80 on Edit Schedule, 1 of 30 on View-only Sched; after a day arrow, 8 of 120 on Edit Schedule; the hidden warning, 2 of 6.

**Beside main and the build before, press by press:** the sweeps at 1229 and on the phone: none worse than either, in 623 lines (four better on
the phone's Board than both). The dragged window beside main: Board 50 better at 1229 and 41 at 1536, none worse; Edit Schedule 51 better, one worse (below, 3).
Beside the build before, three of 448 show fewer pixels of a line that no place shows (a strip of letters' tops above the window), the same to read, and what main shows.

## What I changed

- `src/ui/changeland.ts`: the rule's repairs, the second look, `inSight`. Removed: the sight bounded by the day's list; scrolling by a
  distance (now always to a place); the count of the start's pixels in the last step.
- `src/ui/interactions.ts`: on the Board the wave's frame lets an In-time line's ring out while it shows, as on the week (second walk, 1:
  one line). A later move makes the ring afresh.
- **My addition, to be told to him:** on a phone, a crew list pulled out goes back to its tab when a line is pressed, as the changes window
  already goes to its bar (D167). Left out, 19 of 23 lines landed under it. Main leaves them under it.
- Tests: `changeland.test.ts`, `changeland-dom.test.ts`, `e2e/changeswin.spec.ts` (5 new). `docs/ui-contracts.md` and `docs/file-map.md` say the new
  rule.
- **D4503:** no built test of the rule expects anything different. The page file was rewritten on a small page that really scrolls and
  glides; its three built cases ask the same. The side-arrow case used to count one call that moved the week; it now asks that the week
  moved and the change is clear.

## What could break

- A page that never stops moving is looked at after 150 frames, four times at most.
- Something held to the screen and drawn over a change on purpose, moving with it, must be excluded by name, as the History bubble is.
- A new page that is not the week or the board falls to the known list, then to the page's own answer.
- A second move, where one is needed, comes about 0.15 s after the first ends: two steps seen, not one.

## What stays unsolved

1. **Phone, Board: the day's very last row** rests partly under the changes window's bar (60% shows), because the list ends there. The same
   on main. At pinch 0.8 the last two rows. **Tried, not built:** 76 px of room at the list's foot while the bar stands. Every press then
   passes: 153 of 153 at pinch 1, 153 of 153 at 0.8, 89 of 89 upright. It is a small thing he would see, so it is his to approve (D1625).
2. **A desktop's Board, a hidden warning's own line in Live Checks** behind the window: that list has nothing to scroll and the window never
   moves. Known before.
3. **The window dragged close under the top bar**, a day note on the weeks: the whole line shows, its ring's top or foot cut by 1 to 3 px.
   The same on the build before; main shows 73% of the line, its ring's start whole. I tried main's way round and took it back: two
   built tests of the second build ask for the whole line first, and no ruling lets me turn them (D4503).
4. **An In-time line on the Board** is as wide as the board: its right end stays under the window, its start and left ring show.
5. On a long glide the ring has begun to fade when the change arrives (up to 0.2 s late). As on main. Not changed: he would see it.
6. A phone on its side, a hidden warning's own line: under the window as in 2, 6 of 6. An older road of its own (`jumpToWarnLine`, D1780),
   not touched.

## Not checked

A real iPhone; a finger's own drag in WebKit; scaling set in Windows (125% was set in the browser); the live app.
