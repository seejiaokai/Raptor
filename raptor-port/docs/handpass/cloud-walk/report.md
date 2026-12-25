# Walker B: where a pressed change lands

Commit 0b30d4aaa. Bundle index-DyJfFknf.js. App's date: Mon 13 Jul 2026, 09:00. Chrome 159, WebKit 26.5. thinking=high. 25 Dec 2026, 19:46 to 20:24 UTC.
About 1,500 presses, all changes made by the app's own controls. The live link is blocked from here, so "main" below is my own build of `main` (2cf43474b), same presses.

1. **PASS.** View-only and Edit, 1229 and 1536 wide: every place whole, clear, ringed (`02-editsched-1229-Mon-fr`, `03-viewsched-open-1536-ok-Wed-75`). Member too (`11-member`).
2. **PASS.** In sight: nothing moves. Behind the window: whole days, resting where an arrow does; arrows, foot buttons and dragged foot bar work after (`02b-viewsched-panned`, `11-footbar-dragged`).
3. **FAIL, in one rare case.** Left, top, middle, small, large: the window never moved.
   - **RARE:** window about 640 by 675 in the middle; press Wednesday's cancelled jet. The week rests part of a day and the ‹ arrow covers the ring's left side and the remark's first letter (`03-viewsched-large-1229-odd-Wed-22`). `main`: not compared.
4. **FAIL.** The Board; all else clear at the opening place.
   - **ORDINARY:** Board on Wednesday, History, All changes, press WAVE 1 In-time. The line stops hard under the top bar: the ring's top edge is cut off, the wave's title out of sight (`10-new-intime`). `main` rests it mid-screen, ring top whole. Its right end is under the window on both.
   - **RARE:** a change hidden behind the window: hide a warning on a published day, press its line in "To go out". The Live Checks line lands wholly behind the window (`11b-board-desk-whereitopens`); clear with the window at the left. The app's notes already list this. `main`: not compared.
   - **RARE:** press "Dash taken off" (Sunday), then at once the last Unavailable row (Wednesday). It dodges the passing note and the ring's foot is off the screen (`10-new-note`). `main` keeps the ring on screen, the note over it.
5. **PASS.** Phone, both pages and the Board: clear of the bar, rings whole (`05b-*`), each day resting as a swipe leaves it. The Board's very last row stays part under the bar, as on `main` (`10-new-phonelast-gambit`).
6. **PASS.** Ring gone in 1.6 s; a second press ends the first; no box moved, during or after; steady with less motion (`06-*`).
7. **PASS.** Warnings and pending lines land as on `main` (`07-*`).
8. **FAIL.** Fast presses, press with scroll, ALL AVAIL open, long day, last day: PASS (`08-*`).
   - **RARE, worse than `main`:** phone, Board, ⋯, Desktop layout, History, All changes, press "LEAD REMARK". The board goes down but never sideways: the remark and its ring stay off the right edge (`09-new-webkit-a-at-once`). `main` brings it in sight (`09-main-webkit-a-at-once`). Both browsers, every remark tried. Pinched smaller, the last rows land under the bar (`10-new-phonesmall`); on `main` too.

**NOT DONE:** a wave scrolled sideways first (none scrolls, at 402 or 340 wide). Swipes past Wednesday (the scripted finger stopped). Exact looks: for the PC.

352 pictures. Branch claude/cloud-walk-598-landing.

END: 8 of 8
