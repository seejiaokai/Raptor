# Evidence sheet: the Leave War left in the middle of a zoom (26 Dec 26, pull request 1072)

[PINCH-PAGE-LEFT]. Chat 598, the night of 26 Dec 26. On the Leave War grid, a Ctrl+scroll (or two fingers held) and another tab pressed within about 0.2 seconds: the page gone to opened scrolled, View-only Sched at its foot, and the grid came back zoomed. The unfinished zoom is now dropped the moment the grid is hidden: the page gone to opens at its top, the grid comes back as it was left.

**Tier: WALK, risk low: the view only.** 1 money: no. 2 published record: no. 3 saved data: no. 4 shared drawer: yes, one zoom serves five screens. 5 new gesture: no. 6 new surface: no. 7 roles: no. 8 warnings: no.

## The sizing step (D607)
1. **Type:** C, what a gesture does when it is cut short.
2. **What only a walk could find:** where each page stands, in pictures, after real presses in that fifth of a second.
3. **What the ledger says:** the month-line walk of 23 Dec 26 found marks out of place after a zoom.
4. **The walk chosen:** one fresh Opus in Claude's cloud, 20 steps from two blind lists, beside a build of `main`.

## The roll-call
| Screen that zooms | Had the fault | Now |
|---|---|---|
| Leave War grid, another tab pressed | yes | cured |
| Approvals or Balances taking the grid's place | yes | cured |
| Leave War, his fingers moving on after the press | yes, in the first fix | cured |
| Quals, the Scheduler Board, the Balances page | no: taken down when left | not changed |
| The OIL tab | no road to it: it covers every tab | not changed |
| The Tracker's own zoom | separate code | not looked at |

## Two builds
**The first fix failed once (D4340):** it stopped the zoom but left the grid stretched until the 0.2 seconds ran out. The Leave War measures its months as it is left, so it noted them 1.27 times too wide, and the grid came back on 28 August for 11 November. A fresh Fable measured that and redesigned it: `docs/superpowers/briefs/2026-12-26-zoom-page-left-redesign.md`.

## The walk
On the redesign, 20 of 20 steps, 406 pictures, 82 minutes, desktop at 1100 to 2560 wide and phone at 402 and 375. **Everything about leaving passes:** each tab, both ways, late in the year, Approvals, Balances, Back, sign-out, two zooms, fingers still down. Four steps failed, all while staying on the page, each the same on `main`: filed as [ZOOM-OLDER-FAULTS].

| Picture, in `kept/2026-12-26-zoom-page-left/` | What it shows |
|---|---|
| `1-as-left-desktop-everyday.jpg`, `2-back-as-left-desktop.jpg` | December: the grid as left, and back from Inputs, the same; also the everyday picture |
| `3-main-as-left.jpg`, `4-main-back-zoomed.jpg` | `main`: November as left, and back, zoomed |

The others: `D:/raptor-work/598/walks/zoom/`, two weeks past merge live.

## The tests
| Test | Proves |
|---|---|
| `src/ui/pinchzoom.test.ts` | 36 cases, 7 of this job: the stretch off at once, nothing scrolled, fingers that move on ignored |
| `e2e/pinchzoom.spec.ts`, "the Leave War left in the middle of a zoom" | 6 in Chromium: November back on November; no month measured while stretched |
| GitHub's full run on the pull request | the whole set |

**One expectation turned round (D4503):** a line of the phone browser test, written the same night for the first fix and never on `main`: the zoom still held after the tab press, now over at that press. No ruling stands behind either line.

## The reads
Low risk: one Astra; her allowance was used up, so a fresh, blind Opus sat in (his D3464, nothing owed), on 4ca289b62c. **No finding.** Fourteen unit files of the area, one by one, and the committed browser file, 22 of 22, pass. By its own presses: the grid left in the middle of a zoom in or out comes back at the same size, day and place, three times running too; a settled zoom is kept; the OIL tab drops an unfinished one. Not checked: the browser's tab or the squadron changed in the middle of a zoom; Quals or the Board left mid-pinch in a browser. Her scenario seat: a second fresh Opus designed in it.

**Walk:** 1 fresh Opus walker in Claude's cloud, 20 steps, desktop and phone, 406 pictures; the Leave War grid, Approvals, Balances, Quals, the Board, the OIL tab.
**Not checked:** a real iPhone, or Safari's engine at all; a true third finger (no test browser makes one); a display at 125%; the Tracker's own zoom.
**Guide:** none needed: no route changed.
