# Cloud walk 598: a page left in the middle of a zoom

Commit 93412c5fa, bundle index-u66ySa7T.js. "Before": main 9596a2275, index-Dip1GA6c.js, built here (the live app cannot be reached). App date Mon 13 Jul 2026. Chrome for Testing 159.0.8154.112; phone = the same with touch, 402 and 375 wide. thinking=high. 25 Dec, 21:15 to 22:37 UTC. Branch claude/cloud-walk-598-zoom. 406 pictures.

**The change works.** On main the grid comes back zoomed and elsewhere (before-S1, before-S4r, before-P2).

| Step | Result | Pictures |
|---|---|---|
| 1.1, 2.1, 2.3 leave and return (1100 to 2560; NOV, DEC) | PASS | S1, P1, P2 |
| 1.2 new page scrolled at once | PASS | S2 |
| 1.3 pinned parts, bell, sign-out | PASS | S3 |
| 1.4, 2.2 Approvals, Balances, Back | PASS | S4r, S4b |
| 1.5 OIL | PASS; (b) fails on main | S5, S5b |
| 1.6, 2.6, 2.7 two zooms; away and back | PASS | S6 |
| 1.7, 2.9 staying on the page | FAIL 2, 4; rest PASS | S6, S7, P6 |
| 1.8, 2.4 mid-pinch | PASS | P1, P2 |
| 1.9 board | FAIL 3; rest PASS | P2, P3 |
| 1.10 Balances | PASS | P2 |
| 2.5 ordinary zoom | FAIL 1; rest PASS | S1X, S8, P2, P6 |
| 2.8 windows | PASS | S5b, S6, P1 |
| 2.10 sign-out, turning | PASS, in part | S3, P1, P2 |

**Every FAIL is older: main does the same. Each was repeated.**

1. **ORDINARY.** Desktop, nobody leaves: Leave War, NOV, pointer mid-grid, one Ctrl+scroll notch out. The grid jumps towards the year's end: under the pointer 16 Nov becomes 8 Dec (1100 wide), 23 becomes 29 Nov (1440), 25 becomes 27 (1536). Not zooming in, nor from September or October. S1X-1100-NOV-after-ordinary-zoom.
2. **ORDINARY, the known fault, still so.** MAR, Ctrl+scroll, AUG at once: stays on MAR, zoomed. S7-known-new-1440-mouse.
3. **RARE.** Phone, board's desktop layout: pinch, press › while holding, lift. The new day stays stretched or shrunk until the next touch. P3-new-402-out-arrow-while-holding.
4. **RARE.** Phone, 375 only: Leave War at its top, MAR, pinch out, press AUG while holding, lift. The grid stays stretched; the next month press (SEP) lands on January. P6-375-d-month-while-holding.

**How it was pressed.** A third finger presses nothing here, so a mouse click or a script pressed while two fingers held. OIL covers the page names, so a script pressed those; a script also changed the VIEW period. Other FAIL lines in steps.txt are script mistakes, explained there and rerun, or main's own.

**NOT DONE.** iPhone's engine (WebKit could not be installed here); real iPhone touches, bounce and folding toolbar; the live app; fit, wrapping and exact looks (PC); Balances and OIL turned mid-pinch; VIEW period changed mid-pinch on the phone.

END: 20 of 20 (2.9 and 2.10 in part)
