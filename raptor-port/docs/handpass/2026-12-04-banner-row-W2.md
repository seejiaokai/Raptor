# [PLAN-BANNER-IN-USE] D3175 walk — walker W2 (4 Dec 26)

The look banner (`.dprev-bar`) on Edit Schedule's week and on the Scheduler Board, served frozen build at
http://localhost:4197/, signed in as Saber (admin). Every write through the app's own controls; reads by `p.evaluate`.

## The runs cited (one folder each, under `docs/img/handpass/2026-12-04-banner-row/W2/`)

| Folder | Script | Size | Notes |
|---|---|---|---|
| `D1536/` | `scripts/handpass/brw2-walk.mjs` v1, `SIZE=D1536` | 1536×864 Chromium, scale 1.25 | its S6 step was broken by the fault below (K); S6 is cited from `D1536-fix/` |
| `D1536-fix/` | `scripts/handpass/brw2-fix.mjs` v1 | 1536×864 Chromium | the keyboard (K), the Live Checks scroll (WL), View-only (V), Unpublish (U) |
| `P402/` | `brw2-walk.mjs` v3, `SIZE=P402` | 402×874 WebKit touch | the final P402 run (a first run, with two script faults, was overwritten) |
| `P375/` | `brw2-walk.mjs` v2, `SIZE=P375` | 375×812 WebKit touch | |
| `N1050/` | `brw2-walk.mjs` v3, `SIZE=N1050` | 1050×800 Chromium | the narrow desktop |

Shared reads: `scripts/handpass/brw2-lib.mjs` (the banner measured: text rows, each sentence's rows and its one-line
width, "— read-only." against its name's line, the eye against the first line, every button's box against the words
and the eye, clipping, label rows, Back before the eye, sideways scroll, colours). Fixture per run: Tuesday Original +
AL1 with nothing waiting; Monday ORIG → AL1 → AL2 + one unpublished edit (desktop runs also put ALL AVAIL on SODB in
AL2, for the availability window). Every run's fixture asserted itself first (setup PASS, all five runs). Files named
`zz-tap-*` are the library's automatic after-tap pictures, not cited. Pictures named `<size>-<n>-<step>.png`.

## Verdicts

| ID | Sizes | Result | What the screen showed |
|---|---|---|---|
| S1 week | D1536, N1050, P402, P375 | **PASS** | Desktop (1536 and 1050): words on ONE row — "Viewing the issued AL2 — read-only. This is what was sent out; it never changes."; Back above, Load right-aligned below; bar 530×92 (1536). Phones: each sentence whole on its own row (2 rows), "— read-only." on the name's line, eye level with line 1 (offset 0px), not alone; bar 356×105 (P402), 329×105 (P375). No button over words, none clipped, labels one row, Back before the eye, no sideways scroll, word spacing normal. Border and bold name: AL1 rgb(248,243,55) = the key line's AL1; AL2 rgb(255,149,72) = the key line's AL2; Original grey edge rgb(57,66,77), name plain white rgb(241,244,247), bold 900. Pictures `*-s1-week-{Original,AL1,AL2}.png` (each with the "Changed in" key line). |
| S1 steady | all four | **PASS** | Bar height, buttons and eye (relative to the bar) identical for Original/AL1/AL2. (D1536's first-run "FAIL" was the script comparing the eye's page position: Original has no "Changed in" line above, so the whole bar sits 23px higher. Re-measured relative in v2/v3: P402, P375, N1050 PASS; D1536's own numbers show the same relative shape.) |
| S1 board | all four | **PASS** | Side column (desktop 275px wide at 1536 and 1050; phone 322 / 295): each sentence whole on its own row, eye on line 1, Load on its own row; same colours as the week. `*-s1-board-*.png`. |
| S2 armed / keep / back / confirm (one edit) | all four | **PASS** | One press: "Discard 1 edit & load — confirm" (amber rgb(229,179,74)) + "Keep editing", working copy unchanged. Neighbours: Back did not move; Load's box changed from 145 wide to 185 and its left edge moved left (1536: x 405→267) — it grows to the left, right edge set by Keep editing beside it; bar height unchanged (92 / 105); Signed line and "Changed in" line unchanged, not overlapped. Keep editing → look open, plain Load back. Back to live copy → banner gone, DRAFT ONE still there. Arm + confirm → banner gone, Monday holds AL2 ONE, note "Monday is back to AL2. Viewers still see AL2.", no new amendment. No empty strip: day stack identical to before any look on the phones; on desktop the day head was 3px shorter after (its "1 pending" chip gone), nothing extra. `*-s2-*.png`. |
| S3 board, plural | D1536, N1050, P402, P375 | **PASS** | After 2 more edits (pending chip "2 pending"): "Discard 2 edits & load — confirm" + "Keep editing". Side panel dragged by its grip: 1536 widest 614px → words one row, both buttons one row; narrowest 320px → two rows of words, Discard on its own row (right), Keep editing on the next row (left). 1050: widest 420 / narrowest 320, same shapes. Confirm → banner gone, AL2 ONE, warning list back at its old place. View-only Sched afterwards: "AL2 — as issued", amendments still AL1, AL2, its Traffic window reads "AL2 ONE" (D1536-fix V, N1050, P402). `*-s3-*.png`, `D1536-fix/D1536-012-v-traffic.png`. (P375's View-only check printed FAIL from a script read that looked for the traffic words as page text, which this page does not draw; its picture `P375-023-s3-viewsched.png` shows "AL2 — as issued" and the amendment list was unchanged — the corrected read passed on the other sizes.) |
| S4 nothing to discard | all four | **PASS** | Tuesday's latest (AL1), no edits: Load closed the look at once, no confirm step, note "Tuesday is already at AL1.", working copy unchanged — week and board. `*-s4-*.png`. |
| S5 changing versions clears confirm | all four, week and board | **PASS** | AL1 armed → Original: plain "Load onto working copy", no Keep editing → AL1 again: plain; nothing discarded. `*-s5-*.png`. |
| S6 keyboard — reach and ring | D1536 | **PASS** | Tab from the words reaches Load, Shift+Tab Back; armed: Tab/Shift+Tab move between Discard and Keep editing. The ring is visible round the whole button, also at 760 wide (one row of words, buttons on their own row). It is the browser's own white ring (outline auto), not the app's cyan ring — for the host to judge against D1646/D1771, which do not list these buttons. `D1536-fix/D1536-001…010`. |
| **S6 keyboard — focus after Enter** | D1536 | **FAIL (lead, to check)** | Enter on "Load onto working copy" arms it, but the keyboard focus leaves the bar for the page itself: no ring anywhere (`D1536-fix/D1536-002-k-enter-arms.png`), and the next Tab lands on "← Back to live copy", then Discard, then Keep editing. Enter on "Keep editing" does the same (focus back on the page). Consequence: a keyboard user who presses Load then Enter again — expecting to confirm — has nothing focused; and in my first run the Tabs that followed landed on Back, whose Enter closed the look. Enter only ever pressed the focused button (no stray confirm). Likely the bar is redrawn when armed; may predate this change. |
| S6 own day | D1536 | **PASS** | Tuesday's Original look opened beside Monday's AL2 look: each banner's Back and Load carry their own day; Enter on Tuesday's Load closed only Tuesday's, Monday's look and edit untouched. `D1536-fix/D1536-011-k-two-days.png`. |
| S7 widths, armed, 1536 → 700 | D1536 week and board | **PASS** | 16 widths each, judged at every one; no button over words, no thin column, no clipping, no sideways scroll. Layout changed once, at 816: the week day widens and Back + eye + words share one row with the buttons on the next (`D1536-015-s7-week-816.png`); the board stacks and its banner does the same (`D1536-035-s7-board-816.png`). |
| S8 board floating windows | D1536, N1050 | **PASS** | Availability window (from the ALL AVAIL "43" count on SODB) and the Changes/History window both open below the banner; armed (bar 108 → 139) each moved down 31px; Keep editing moved them back. No overlap at any step. At 1050 the windows also shortened to fit. `*-s8-*.png`. |
| PU plans selector | all four, week and board | **PASS** | Opens by press and by Enter, Escape closes it (board stays up). Its eye (with a look up, "AL2 ▾"): 11×11, centred on the line (P402 first run). |
| PU AIRCREW drawer | P402, P375 | **PASS** (by picture) | The drawer slides over the board and the banner; the banner covers none of the drawer's crew controls; the drawer closes by its own tab, banner and its way back still there. `P402-020…`, `P375-020/021`. |
| **PU Live Checks list** | D1536, N1050 | **NOTE (lead, to check)** | On the desktop board the banner sits INSIDE the Live Checks scroll box: the box is 287px tall at 1536 (249 at 1050), the armed banner takes 139 of it, so only about one and a half warnings show; scrolling the list scrolls the banner — and Back / Discard / Keep editing — out of sight (`D1536-fix/D1536-wl-0-before.png`, `…-wl-1-scrolled.png`, `N1050-028-s3-warnlist-scrolled-raw.png`). It covers no warning. The scripted "FAIL" lines were my read counting the banner's own box as covering the list. Probably the old placement, made more noticeable by the taller armed banner; the checks panel can be resized by its split. |
| PU Publish AL / Unpublish | all four | **NOTE** | Publish AL3 on Monday (one edit): 105×25 desktop, 108×20 phone, no change seen beside the banner. Unpublish: one press acted at once — it withdrew Tuesday's AL1 (walk runs) and, on a day with only an Original, unpublished it ("Tuesday unpublished. It is a draft again, and publishing reissues the Original.") — no amber confirm step appeared in either case (`D1536-fix/D1536-013/014`). Not part of this change as far as I can tell; the brief expected a confirm. |
| Errors | all runs | none | No page errors, console errors or 4xx. |

## Observations for the host (not breaks of the stated rules)

- With the board's side column narrow (275–295px: desktop 1536/1050 default and narrowest grip, P375), the armed buttons
  split: "Discard N edits & load — confirm" right-aligned on one row, "Keep editing" on the next row LEFT-aligned
  (`D1536-036-s3-board-armed.png`, `P375-019-s3-board-armed.png`). The pair reads as apart from each other; on the week
  and at P402 they share one row, right-aligned.
- The phone board's banner is inset (left edge 40px) against the day box above it (24px) (`P375-021-…`).
- On the phone, the banner's text read as "read-only.This" with no space in `innerText` where the two sentences sit
  on separate rows; on screen each sentence is whole on its own row (`P402-003`) — not a visible fault.

## Not reached

- The side-panel grip at its widest on the 1050 desktop is capped at 420px by the screen, so "one row" there was not
  reached; on 1536 (614px) it was.
- Scenario 8 was walked on desktops only (the floating windows are the desktop board's).

## Cost

Tokens: not shown to the walker.
