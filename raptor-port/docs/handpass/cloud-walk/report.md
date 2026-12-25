# Walker A: the Available crew strip and a standby line that flies

- Commit 512fef71cd1640c43f447363121ed72b76798505. Bundle index-B9FNcfGR.js. The app's date: Mon Jul 13 2026 09:00, GMT+08:00.
- Desktop 1536: Chrome 159.0.8154.112. Phone 402: WebKit 26.5; finger drags in Chrome as a phone.
- thinking=high. Start 19:40, end 19:54 UTC, 25 Dec 2026.
- 186 checks PASS, 0 FAIL. No page errors. Presses and readings: `steps.txt`.

Pictures are in `pics/`: d = desktop, p = phone, t = finger; then the step number. Each line covers both sizes.

| Step | Result | Picture |
|---|---|---|
| 1 base, B 15:00, reload, typed on the week, same figure again | PASS (2nd wave 24 to 22 can fly) | d1-b1500, d1-reload, d1w-b1500 |
| 2 B cleared, "TBC", Undo, Redo | PASS | d2-cleared, d2-tbc, d2-redo-end |
| 3 R 12:00 with B 15:00, R cleared, R alone | PASS | d3-r1200-b1500, d3-r1500-only |
| 4 B 13:45, B 21:00 | PASS | d4-b1345, d4-b2100 |
| 5 FLIES on Vandal's row | PASS | d5-flies |
| 6 CX a row, all rows, off again; wave deleted, Undo | PASS | d6-cx-row, d6-wave-undo |
| 7 SC, B 09:00 on PM only | PASS | d7-sc-pm-b0900 |
| 8 BB and AVALON, one man | PASS | d8-both, d8-bb-cleared |
| 9 retitled AVALON and back | PASS | d9-avalon, d9-back |
| 10 Friday, B 23:30 the evening before | PASS | d10-b2330 |
| 11 two plans, reload | PASS | d11-planA, d11-reload-planB |
| 12 published day, AL1 | PASS, see note 1 | d12-board-after-b, d12-view-as-published, d12-member-after-al1 |
| 13 open, folded, week, board, numbers | PASS | d13-b1500-board-folded, d13-b1500-week-folded |
| 14 break it, 15 changes, week away and back, drag to MAIN and off | PASS | d14-01 to d14-16, d14-drag-14, t14-drag-14 |

**Notes**
1. View-only Sched, admin or member, draws no Available crew strip. There I read the AVALON line: no B and no FLIES until AL1 went out, then both. The member's view was the name badge's, not a member's own sign-in.
2. "TBC" is refused ("TBC is not a time. Try 0900 or 09:00."). The box goes back to what it held: empty stays free, 15:00 stays 15:00.
3. The board has no single CX for a whole line, so I cancelled all four rows.
4. Step 14: Havoc's hand tick stays with the SPARE row, so once dragged to an unticked MAIN row he reads free all day until B is typed.
5. To record, B 15:00 typed: with END missing the crew read free in all three waves, their own included (dx-end-missing). With START missing the 19:00 band goes and they read free in both waves left (dx-start-missing).
6. Extra: the rear seat follows the same rule (d1x-rear-seat).

First-try stops and mismatches were my scripts' mistakes, kept in `attempts/`: Escape closed the board, the BB line renumbers the waves, letter case, and a strip looked for on View-only Sched.

**NOT DONE**
- The live app for a comparison: this machine's network refuses its address. No FAIL needed it.
- A finger drag in WebKit: done in Chrome as a phone instead.
- Fit, wrapping and exact looks: left for the PC.

229 pictures, 3 of them from first tries. Branch claude/cloud-walk-598-crew-a.

END: 14 of 14
