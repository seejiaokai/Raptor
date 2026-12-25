# Cloud walk 598 intime-c: words typed on one week, shown on another

Commit 02e4bd15b. Bundle index-xw2fwaFk.js. `main` 9596a2275 built here: index-Dip1GA6c.js. App's date Mon 13 July 2026 09:00, UTC+08:00. Chrome 159.0.8154.112, WebKit 26.5. thinking=high. 22:13 to 23:00 UTC, 25 Dec.

No fault of this change found. The control: on `main` the same swipes fail for the SDO start, a store and the first note (`main-s2-*`).

1. PASS, both ways. `s2-sdo-*`
2. PASS: end, remark, note, ground title, sim time, take-off, store, area, area time, both ways, both Sundays first made alike. `s2-*`
3. PASS: typed over, a second line, emptied, both ways. `s3-*`
4. PASS: brief and rally, both ways. `s4-*`
5. PASS: five routes, seven boxes each, 1536 and 1229. `s5-*`
6. PASS: the week's arrow at 1536 and 1229; the day arrow, a phone control only, at 402. `s6-*`
7. PASS: "99", Escape, typed and deleted back, the same time again. `s7-*`
8. PASS, mouse and finger. By finger, the old place shows the name dimmed until the box is left; `main` too. `s8-*`
9. PASS, 402 and 1536. `s9-*`
10. PASS: two plans, one and both Sundays published, View-only. `s10-*`
11. PASS, Chrome and WebKit, every key read. `s11-*`
12. PASS: no hop at either end; no typed word in the arriving day in the painted frames I sampled (12 a slide); ten swipes. `s12-*`
13. PASS, four to five minutes a size, with lead A below. `s13-*`
14. PASS: nine seeded orders of typing, swiping, Undo, Redo, View-only and the board (two in WebKit), every box read after every press, then a reload; plans in step 10 only. `s14-*`

**Lead A, RARE, not from this change (`main` does it).** Phone, Scheduler Board: tap a box and change it, then tap a second box about 0.6 s after the first tap. The first saves; the second gets no caret and what is typed next is lost. Seen four times here (`s13-402-seed4.png`; each second tap 600 ms after the first) and three times on `main` (`main-lead4-board-580.png`, 587 ms). Timed taps on this build did not repeat it in nine tries. Likely cause, from the code: a lifted finger's 600 ms timer in `textedit.ts` is not cancelled by the next tap. With taps 0.7 s apart, no loss.

**Lead B, small, `main` too.** Board: "99" refused in the demo's own SDO times reads back "1800", not "18:00", until redrawn. `leadB-1536.png`

**Lead D, to check, `main` too.** Undo in one week, a new change in another: Redo stays lit and redoes the first. `leadD.png`

**The test browser's own.** A swipe back begun on a wide row went to the browser's previous page, or did not move the week; `main` too.

NOT DONE: a finger's swipe in WebKit (its weeks were changed by the calendar); fit, wrapping and exact looks; the live app, not reachable, so `main` was built instead.

280 pictures, opened on contact sheets, the doubtful ones full size; every line in `steps.txt`. Branch claude/cloud-walk-598-intime-c.

END: 14 of 14
