# Where a pressed change lands: the cause, and the redesign (chat 598, 26 Dec 26)

A fresh Fable, high thinking, the designer. I wrote none of the first build. An Opus builds from this.
My copy: `D:/raptor-work/598/land` (detached at `00997ef3b7`, nothing committed). The changed files, the diff, every
script, log and picture: `D:/raptor-work/598/work/land/`.

## 1. The cause, as measured in the running app

Three builds served side by side: the branch as it stands ("today's build"), `origin/main` (`9596a22756`), the redesign.
The same week of changes made on each by the app's own controls (`fixture.mjs`: 89 lines to press on the branch, 82 on main).

**Find 1 (the In-time line flush under the bar).** `measure.mjs`, Board, Wednesday, 1229 × 800, as the board opens:

| what the landing reads | value |
|---|---|
| the line (WAVE 1 In-time) | 17 to 894 across (877 wide), 632.2 to 675.2 down (43 tall) |
| the board's list | 0 to 909 across, 106 to 800 down; scrolled 0 of 2,184 |
| the changes window | 833 to 1213 across, 114 to 674 down |

The line's last 61 pixels lie under the window's columns and the board cannot pan, so no place shows it whole: steps 1 to 5
of today's rule all fail (the strip under the window, 674 to 800, would hold it, but the list is at its top and cannot bring
it down there). Step 6 then takes whichever place shows the most BARE pixels of the box, ring not counted, any gain enough:

| where | hidden under the window |
|---|---|
| the middle (where main rests it) | 61 × 43 = 2,623 |
| where it stood | 61 × 41.8 = 2,550 |
| flush under the bar (box top at 106) | 61 × 35 = 2,135 |

Flush under the bar wins by 488 pixels of the line's 37,711 (1.3%). The list scrolls 526, the box's top is at 106.2 with the
bar's foot at 106: the ring's top 3 pixels are under the bar and the wave's heading is gone. The same numbers at 1536 × 730
(line 1,184 wide, window from 1140). Before the press the line was in sight with only that corner of its far end covered.

**Find 2 (a phone's Desktop layout: down but never across).** `measure.mjs lead phone`, both browsers: LEAD REMARK stands at
626 to 718 of a 402 screen. What scrolls sideways there is `#schedBoard` itself (0 of 778). `landChange` looks for the
sideways scroller only among `.sb-main` and `.sb-board` (`.sb-main` has `overflow-x: auto` and nothing to scroll; `.sb-board`
is `visible`), finds none, so the rule is told the board cannot move sideways. The list goes down 337 (340 in WebKit) and
the remark stays at 626. The arithmetic was never wrong: given the right scroller it answers 324.

**The third group.** One family with find 1: a box that cannot be cleared falls to step 6, whose measure is bare pixels.
- The Board's last row under a passing note (walk picture `10-new-note`): the bare box flush on the screen's foot hides
  least, so the ring's foot goes off the screen (unit case: ring's foot at 803 of 800).
- View-only Sched, a window of 640 × 677 in the middle (`arrow.mjs`, the walk's `03-…-odd-Wed-22`): reproduced on today's
  build, 10 of 52 lines rest with their ring under a side arrow (‹ or ›). The arrows are not among the things the rule
  counts as lying over the schedule.
- A hidden warning's own line behind the window: its list has nothing to scroll and the window never moves. Not solvable
  by a landing; unchanged.

**A fault of my own, caught by the browser and now held by a test.** My first cut copied the box with a spread
(`{ ...box }`). On a real page the box is the browser's own measure, and a spread copies none of its sides: every wide box
stopped moving. The unit tests passed, because they hand in plain objects. `changeland-dom.test.ts` now hands out measures
as a browser does, and the rule writes the four sides out.

## 2. The rule, in plain words

What a reader needs is the box whole, with its ring. Where no place shows it whole, he needs **where it begins**: the
ring's leading corner and the first words. A line as wide as the board has its far end under the window's columns
wherever the board is scrolled; its first 240 pixels never are.

1. In sight with nothing over it: nothing moves.
2. The week stays sideways and the page brings it to the middle, or beside what covers the middle.
3. The week pans by whole days, the fewest that do it; a day off the side goes to the front.
4. A narrow strip above or below the window will do, where no pan does.
5. The week pans by part of a day, only where it does not snap.
6. No air to be had: a place that only just holds it and its ring; then one that holds the box alone, an edge of its
   ring lost. (New as a step. It is what the old step 6 did whenever the box could still be read whole.)

These six are tried for **the box whole**. Only where none shows it whole are the same six tried for **its start**, the
first 240 pixels. Only where not even its start can be clear does the last step apply: it rests where it would with no
window at all (the middle, its day resting), unless another place shows at least a fifth more of it, its ring counted.

Also: the board's sideways scroller is found by what scrolls, not by name; the week's two side arrows count as lying
over the schedule; nothing else in `landChange` changes. The window still never moves and never changes size.

So a wide line that no place holds whole stays where it is while its start is in sight, and out of sight comes to the
middle, as on main. Wherever steps 1 to 5 find a place today, for a box of any width, the landing is the same as
today's: those steps are untouched. A narrow box (a remark, a time, a callsign, a seat: under 240 wide) has no start
apart from itself.

## 3. What I removed, and what I kept

Removed:
- Step 6's "the most of the box that can be in sight" as a pixel count that any gain could move. A place now wins only by
  showing the box whole (step 6 above), or, in the last step, by a fifth of the place.
- The bare-box measure in the last step: the ring is counted everywhere now, so a sliver that shows always holds the
  ring's own edge.
- The two class names for the board's sideways scroller, and the import of `scrollerOf` from `boardland.ts`
  (`boardland.ts` keeps its own use).

Kept whole: steps 1 to 5, `ROOMY`, `GAP`, `RING`, the Room the rule is given, how the page is moved, the fall-back where
nothing is laid out. `WORTH` (a fifth) stays and now governs the whole last step, not only part-day pans.

Considered and not taken:
- **Main's landing with the window minded** (the order's last line). Not enough: with the window dragged to the left
  the front day is covered, and only the search by whole days finds the day that is clear. The walk's step 3 passes on that.
- **Room before the far end** (steps 1 to 3 for the start before steps 4 to 6 for the whole). Built and measured: two of
  the Board's 89 lines (Thursday's and Monday's WAVE 1 In-time) then rest at the middle with their last 61 pixels under
  the window where today's build shows them whole in the strip under it. The first order asked for "clear of the window
  wherever there is room", so I took it back. It is a two-line change if wanted.

## 4. The diff

`D:/raptor-work/598/work/land/land-redesign.diff` (three files, 251 lines in, 49 out). The changed files themselves:
`changeland.ts`, `changeland.test.ts`, `changeland-dom.test.ts` in `D:/raptor-work/598/work/land/`.

- `src/ui/changeland.ts`: the head's rule rewritten; `START = 240`; `placeClear` becomes three lines (whole, start,
  last) over one `settle(box, room, clearOnly)`; step 6; the last step's measure; `coversOver(surface, onWeek)` adds
  `.week-nav` on the week pages; `list` and `strip` from one `outer(axis)`.
- `src/ui/changeland.test.ts`: two built cases re-stated (below), five new.
- `src/ui/changeland-dom.test.ts`: new, three cases, jsdom.

## 5. The tests

One file at a time on this PC. `npm run build` passes (it is the type check). `npm run lint:changed`: no new finding.
`npm run rulecheck`: OK.

| file | on today's rule | with the redesign |
|---|---|---|
| `changeland.test.ts` (17: 12 built, 5 new) | 7 fail, 10 pass | 17 pass |
| `changeland-dom.test.ts` (3, new) | 3 fail | 3 pass |

What fails today, with the number it fails on:
- the In-time line as the board opens: moves 526.2 (wanted: nothing moves);
- the same line out of sight: box top 106, flush under the bar (wanted 431.5, the middle);
- a wide row under a passing note: ring's foot at 803 of an 800 screen;
- a 20-pixel strip that just holds a day's note and its ring: ring's top at 97 under a bar ending at 100;
- only a sliver can show: ring's top at 103 under a bar ending at 106;
- (jsdom) a phone's Desktop layout: the remark's ring ends at 721 of a 402 screen;
- (jsdom) the board's foot at 1229: 106 against 431.5;
- (jsdom) the week's side arrow: the box rests under it.

**Two built cases now expect something else.** D4503 asks that the closing report say what each used to expect and
what it expects now, and name his decision that allows it, or that he be asked before it goes live. I know of no
decision of his on either. Both are cases of this job's own first build, not yet live, and both pin the very step being
redesigned. Whether that needs his word is the host's to judge.
1. "nowhere is clear: the most of the box that can be in sight…" expected the box's left at **8** (the pan showing the
   most of a 520-wide box no pan shows whole). It now expects its start clear by the least pan: left at **52**, its 240th
   pixel 8 short of the window. Its second half (left stays 200) is unchanged.
2. "the board… half a box of room at the foot" expected **7 rows of the bare box** in sight, the ring's foot off the
   screen. It now expects **7 rows of the box with its ring** (4 of the box, the ring's own 3), the ring's foot on the
   screen's foot.

## 6. The browser, pressed

`cases.mjs`, the final redesign, six runs (1229, 1536 and a phone of 402; Chromium and WebKit): **44 presses, the ring
whole inside the schedule's room on 44, the start in sight on 44**, no page error. Main and today's build beside it:

| press | main | today's build | redesign |
|---|---|---|---|
| In-time, 1229, as the board opens | to the middle, 431.2 | flush, 106.2, ring's top cut | stays at 632.2, start clear |
| In-time, 1229, from the board's foot | 431.2 | 106.2 | 431.2 |
| In-time, 1229, part under the bar | 431.2 | 106.2 | 431.2 |
| In-time, 1536, as it opens / from the foot | 396.2 / 396.2 | 106.2 / 106.2 | stays 632.2 / 396.2 |
| the same in WebKit, 1229 and 1536 | 431.2, 396.2 | 106.2, 106.2 | stays as it opens; from the foot 432.2, 397.2 |
| phone, Desktop layout, LEAD REMARK | 310 to 402, ring's side at the screen's edge | 626 to 718, off the side | 302 to 394, whole |
| phone, Desktop layout, 6 remarks and names | in sight, ring's side cut on each | 3 of 6 off the side | 6 of 6 whole, 8 in from the edge |
| phone, Desktop layout, In-time (812 wide) | starts at -37, its start cut | start in sight | start 8 in, at the middle |

Pictures: `work/land/img/c-<build>-<size>-<browser>-<press>.png`.

`sweep.mjs` and `compare.mjs`: every line of All changes · Week · Everything, pressed in turn, Chromium. A line counts
worse if its start or its whole shows 2% less than on the other build, or an edge of its ring leaves the room that the
other keeps. Lines are matched by their words, or by the box they light where the two builds word a line differently.

| page, size | pressed (redesign / main) | redesign: whole, start in sight | worse than main | better | same | worse than today's build |
|---|---|---|---|---|---|---|
| Board, 1229 | 89 / 82 | 87, 89 | **0** | 3 | 79 | **0** of 89 (1 better) |
| Edit Schedule, 1229 | 89 / 82 | 89, 89 | **0** | 0 | 82 | **0** of 89 |
| Edit Schedule, 1229, from the list's foot up | 89 / 82 | 89, 89 | **0** | 0 | 82 | **0** of 89 |
| Board, phone 402 | 89 / 82 | 86, 86 | **0** | 0 | 82 | **0** of 89 |
| Edit Schedule, phone 402 | 89 / 82 | 89, 89 | **0** | 0 | 82 | **0** of 89 |

445 presses on the redesign in these five runs, every one lit its box. The seven lines only the branch can press all land whole. The
Board's two lines not whole at 1229 are Wednesday's and Tuesday's WAVE 1 In-time (start clear; the list cannot bring
either into the strip under the window; Thursday's and Monday's rest whole in that strip, as today). The phone Board's
three are its last rows, part under the window's bar, on main and on today's build too.

On a phone's upright Board the In-time line (354 wide, whole on a phone) rests at 651.7 from wherever the list stood,
8 pixels under the AIRCREW tab (373 to 403 across, 226 to 644 down), on today's build and the redesign alike. Main rests
it at the middle with its end 3 pixels under that tab (`phonecheck.mjs`, `phonetab.mjs`).

`arrow.mjs`, View-only Sched, 1229, a window of 640 × 677 dragged to the middle, Monday, Wednesday, Friday and Sunday
(52 lines, all lit): under a side arrow **10 on today's build, 0 with the redesign**. With the redesign four day
notes (520 × 14) rest whole in the 17 pixels between the top bar and the window, the ring's foot along the window's
edge (picture `img/a-fix-1.png`); on today's build they were not under the window either. Five wide rows cannot be
whole on either build: section 7's first point.

The built browser tests of the landing, unchanged (`e2e/changeswin.spec.ts`: "every kind of change lands clear of the
window" on three pages at 1229 and 1536, "the window dragged to the left, and made large", "the ring round a landed
change is whole" on a phone, four ways): **11 of 11 pass** with the redesign (`e2e-fix.log`).

## 7. What could break

- **A wide row under a large window in the middle of the page.** In the `arrow.mjs` case five of the 52 lines (three
  input rows and two In-time lines, 521 to 526 wide) cannot be shown whole. Today's build squeezes them flush under the
  top bar, 73% to 83% of the box in sight, cut along the window's top edge, the ring's top under the bar. The redesign
  shows their first 290 pixels (55%) at the middle or where they stood, with the ring's three leading sides, as main
  would. Less of the box, more of its start. If the changed word is at the row's far end it is under the window. This
  is the one place I found where the redesign shows less than today's build, and it is the choice the redesign makes on
  purpose: it is find 1's own landing, at a larger gain.
- **240 pixels** is a judgement: about one remark's width. Smaller, and a start could be called clear with too few words
  showing; larger, and it stops fitting beside a window on a narrow desktop.
- **`outer('x')`** takes any box of the board that scrolls sideways. If a wave's own frame ever scrolls sideways on a
  phone it would be panned by the rule (free, to the nearest clear place) instead of being scrolled first. None scrolls
  today, at 402 or 340 wide (the walker's note, and mine).
- **The side arrows as covers.** A box resting at the screen's very edge at the arrows' height (381 to 451 of 800) now
  goes just above or below them. None in the sweeps.
- **A sliver under a fifth of the place no longer pulls the view.** Where only 5 pixels of a 24-pixel box can show, it
  stays at the middle behind the window. Before, any pixel moved it.
- A re-walk with walker B's scripts will count a wide line resting on its start as "worse than the best place": its
  judge is the share of the whole box. The brief must say a line no place holds whole is judged by its first 240 pixels.

## 8. What stays unsolved

- A hidden warning's own line behind the window where its list cannot scroll (the walk's 11b). The window never moves.
- The Board's very last rows on a phone, part under the bar; pinched smaller, the last rows under the bar. On main too.
- A box whose start cannot be cleared and of which under a fifth can show: behind the window, as on main.

## 9. Not checked

- View-only Sched was not swept line by line (the order named the Board and Edit Schedule); it has the `arrow.mjs` run
  and the built browser tests.
- 1536 was pressed for the two cases, not swept. Nothing was run at 125% display scaling or at 1920.
- The sweeps ran in Chromium only; WebKit for the two cases only. One WebKit start timed out at sign-in twice on a
  busy PC and passed when run again.
- The middle-of-the-page window was tried at one size and place, on View-only Sched only.
- A wave scrolled sideways; swipes; the pinched layout; less motion; a member's sign-in; the ALL AVAIL window open.
- Exact looks and his iPhone: for the walk on his PC.
- The whole unit suite and the whole browser suite: GitHub's.

## 10. For the builder

1. Copy the three files from `D:/raptor-work/598/work/land/` over `raptor-port/src/ui/`. Run the two test files one at
   a time, then `npm run build`.
2. `e2e/changeswin.spec.ts`: the line `if (on === 'board' && key.startsWith('it:')) continue` skipped the very case that
   failed. Replace it with a case of its own on the board at 1229 and 1536: wherever the line comes to rest, from the
   board as it opens and from the list's foot, the first 240 pixels of it with the ring have nothing over them, the
   ring's top and foot are inside the list's room, and pressed again nothing moves. Add one on a phone with the board in
   its Desktop layout: LEAD REMARK ends inside the screen. See both fail on today's rule first.
3. `docs/ui-contracts.md` line 1553, "Where it comes to rest": replace "last, the most of the box that can be in sight"
   and "What still lands under the window: on the board, which cannot pan, an In-time box's right end…" with the rule of
   section 2; add the side arrows to what counts as covering; name `changeland-dom.test.ts` among the pins.
4. `docs/file-map.md`: a row for `changeland-dom.test.ts`; the head line for this change.
5. The closing report names the two re-stated cases of section 5 (D4503).
6. A re-walk of the landing: the walker's steps 3, 4 and 8, with the note of section 7's last line in its brief.
