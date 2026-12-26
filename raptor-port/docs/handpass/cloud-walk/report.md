# Cloud walk 598: the landing's third build, walker's report

Commit 6b0c4572f, bundle index-CvPiFIZ5.js; `main` 9596a2275, index-Dip1GA6c.js. The app's date: Mon 13 Jul 2026 09:00 (+08:00). Chrome 159, WebKit 26.5. thinking=high. 00:23 to 01:05 UTC, 26 Dec 26. Desktop 1229x800, 1536x860; phone 402x780. 73 lines a build, made by the app's own controls.

About 2,190 landings on the new build. **The page moved a second time: never seen.** The window never moved.

1. **PASS.** Every line, place and size (`s1-new-*`). `main`, swiped right: In-time and day notes wholly off the screen. Pinched in Chrome only.
2. **PASS**, both browsers (`s2-new-*`). On `main` the list stays out, over the change.
3. **PASS.** Pairs, arrow, wheel, swipe, week. A change of week closes the window.
4. **PASS once the page rests; FAIL while it glides** (about the first 0.6 s): a wheel or finger scroll then is ignored and the glide finishes. `main` does the same, frame for frame: the browser's doing. ORDINARY. It never pulls back afterwards. Foot bar, typing, day arrow, closing, change of page: obeyed.
5. **PASS** for the ring (`s5-new-*`). The wave's title row is in sight, but History's bubble lies over its name; `main` the same. ORDINARY.
6. **PASS.** None worse than `main`. On View-only `main` marks 11 of 73, the new build 68; for the other 5 (ground notes) it says "That detail is not shown on this page".
7. **FAIL, two cases;** the other eight places PASS, most better than `main`. Both repeated from a fresh browser:
   - **Large window over the Board's remarks: worse than `main`.** Board, Wednesday, History on, window dragged to the middle (560,112) and stretched to 640x675, press "Ground · NAV-SYS TRIAL PREP · Remarks". The row goes to the screen's very foot, 6 of its 24 pixels showing (`s7c-new-1229-ground-remark`). `main` hides the remark too, but keeps its row mid-screen, item and man readable (`s7c-main-1229-ground-remark`). The same for flying and duty remarks, and at 1536x730; at 1536x860 most land whole. RARE.
   - **Window at the left edge under the bar:** the Board's day notes keep their start behind it, 57% in sight (`s7b-new-note-from-the-top`). The Board is already at its top. `main` the same. RARE.
8. **PASS** (`s8-*`, `s8b-*`, `s8c-*`). The Traffic window and day details take the first press to close, as on `main`. On a phone with ALL AVAIL open, `main` hides every change behind it; the new build none.
9. **PASS**, better than `main` (`s9-*`). On the phone's Desktop layout a hidden warning's line goes across.
10. **PASS** (`s10-*`), less motion and 125% too.
11. **PASS**, sixteen orders (`s11-*`, `s3b-*`): retype, Undo, the same line four times, struck off, deleted, by Who, resized, crew column, search, another page. A deleted line's change says "That detail is no longer on this day", as on `main`.

**Not done:** a pinch in WebKit, a real finger's fling on an iPhone, fit and exact looks (for the PC), the live app.

**My scripts' own mistakes, kept in `steps.txt`:** the "foot bar" FAILs in `s10` (scroll bars were hidden; `s4c` drags it for real) and lines pressed under an open menu.

Pictures: 759, in `pics/`. Branch: claude/cloud-walk-598-landing-3.

END: 11 of 11
