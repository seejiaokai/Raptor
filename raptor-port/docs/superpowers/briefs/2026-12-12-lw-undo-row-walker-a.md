WALKER A REPORT, desktop (Chromium at 125%, 1229x691 page px). Build 5edc, Saber `ad`. Last man = `gizmo`, shown on screen as "Widget".

Pictures: root `D:/raptor-work/375/walks/2026-12-12-lw-undo-row/a/`. Each lot has a `-0` picture straight after the press and a settled one. Logs with the numbers: `a/w1.log`, `w2.log`, `w6.log`, `w11b.log`, `w16.log`.

Numbers: "row" is the row's top and bottom in page px after the press. The band is 148 to 691 once the page is scrolled, or 322 to 691 at the page's top. "y" and "x" are the page and grid scroll. "dy" is the page scroll change. "rowMoved" is how far the row's place on screen changed.

**One-line results**
- **W1 / A1, F1 · desktop · PASS.**
  - Undo on Inputs brought the war forward, with the last man's row at 653–675 (band 148–691), his day (9 Feb) wholly in view and the LL gone.
  - The row was at 1997 before the press.
  - The cyan ring is drawn on the date heading (9), not on the cell.
  - Redo: y 1345 to 1346, x unchanged, LL back.
  - Pictures: `w1/dk/07-dk-03-undo.png`, `w1/dk/09-dk-04-redo.png`.
- **W1 / A1, F1 · 2560 wide · PASS.**
  - The viewport really was 2560x1440 (checked).
  - Undo from Inputs: row 1402–1424 of 1440, y 0 to 559, day in view, LL gone.
  - Redo moved nothing.
  - Pictures: `w1/wide/`.
- **W1 desktop keys · NOT WALKED (RECORD).**
  - Ctrl+Z (from Inputs, and on the war with the row out of view), Ctrl+Shift+Z and Ctrl+Y each changed nothing in the driven browser. This held on the war and on Inputs, and with the cursor on the page body.
  - The LL stayed and nothing moved. I tried `press`, `KeyZ` and key down/up, and the Undo button worked every time.
  - This matches walk-scripts §4 ("the keyboard's undo keys did nothing in the driven browser"). I cannot judge the row on the keys.
  - Pictures: `w1/dk/10…` to `17…`, `a/keys/`.
- **W2 / F2 · PASS.**
  - The grid was sent to January and the page to the top, with the day on 15 Oct.
  - Undo from Inputs landed in one go on row 653–675 and day 15 Oct at x 7139 (cell at 211–235, clear of the names), with the LL gone. The cell is not under the pinned dates.
  - Redo moved nothing.
  - Pictures: `w2/w2/07-w2-03-undo.png`.
- **W4 / F4 · PASS.**
  - Top man, Undo pressed on Edit Schedule. The war came back with no up or down move.
  - Scrolled to y=0: y 0 to 0, row 617–639.
  - Scrolled to y=300: y 300 to 300, row 317–339. The war restored its own scroll after Edit Schedule showed y 0.
  - Pictures: `w2/w4-y0/`, `w2/w4-y300/`.
- **W5 / A2, F5 · PASS.**
  - The war was left from Balances, and Undo was pressed on Inputs.
  - The Grid came forward, not Balances. Row 653–675 was in view, the day was in view, and the LL was gone.
  - RECORD: pressing the Balances tab again showed Balances at y 0.
  - Pictures: `w2/w5/32-w5-03-undo.png`, `34-w5-04-balances-again.png`.
- **W6 / A3, F6 · PASS.** Row below, day in view.
  - Undo: row 2019 to 653–675, x 505 to 505 (dx 0), y 0 to 1366. Down only. LL gone.
  - Redo: row 652–675, dx 0, LL back.
  - Pictures: `w6/w6/`.
- **W7 / A4, F7 · PASS.** Top man above the pinned date row.
  - Undo: row -882 to 156–178, clear of the pinned row (band 148), dx 0.
  - Redo: row 156–179, dx 0. The pinned date row stands clear above the row.
  - Pictures: `w6/w7/16-w7-03-undo.png`.
- **W8 / A6, A7, F8 · PASS (4 of 4).** Column out, row in.
  - Undo with the day part behind the names: dx -89, row 520 to 521.
  - Redo with the day far off the right: dx +1001, rowMoved 0.
  - Undo with the day wholly left of the names: dx -390, rowMoved 1.
  - Redo with the day half off the right: dx +984, rowMoved 0.
  - Only sideways moved. In two of these the page's scrollY changed by about 21 px, but the row's place on screen did not move. The page grows or shrinks by 21 px (document height 2168 vs 2190 to 2191) with the LL placed and the browser keeps the row where it is. This is not a vertical move that a person sees.
  - Pictures: `w6/w8/`.
- **W9 / A5, F9 · PASS.** Undo, Redo, Undo with row and day in view: dy -1, 0, 0 and dx 0, 0, 0 (the same 21 px effect on the first). The row stayed at 520–521 to 543.
  - An earlier run showed a 65 px sideways move on the first Undo. That was my script: I put the day under the frozen LVE column. I fixed the measure and re-ran.
  - Pictures: `w6/w9/`.
- **W10 / A8, A9, F10 · PASS (2 of 2).** Half-cut rows, man `dj` ("Ace").
  - Top: the row was cut by 9 px under the pinned date row (row 139–161, band 148). Undo took the whole row to 156–179 with dx 0.
  - Foot: only the upper 11 px showed (row 680–703). Redo took the whole row to 652–675 with dx 0.
  - RECORD: after the foot Redo the "Redid:" note covered most of the restored LL cell in one run (see Finding 2). Pictures: `w6/w10/55-w10-05-redo.png`.
- **W11 / A10 · FAIL (see Finding 1).** A row touching the edges is moved.
  - A row touching the pinned date row (row top 148, band 148): Undo moved it 8 px, to 156.
  - A row touching the window foot (row bottom 691): Redo moved it 16 px, to row 652–675.
  - Pictures: `w6/w11/`, `a/w11b/`.
- **W16 / F34, F35, A28 · RECORD.** Approvals and Balances in front.
  - Undo pressed there changed no page scroll (y 0 to 0), the tab stayed up (Approvals or Balances), and the grid was not drawn.
  - After 3.5 s there was still no move.
  - Pressing the Grid tab afterwards showed the grid at y 0, x 794, his row NOT in view (1997–2019), the LL already gone, and no later jump (4 s more, y 0).
  - A Redo pressed on the Grid then brought his row into view (652–675, y 1346) with the LL back.
  - Pictures: `w16/w16-approvals/10-w16a-03b-after-undo.png`, `w16/w16-balances/`.
- **W20 / A27, F45 · PASS.**
  - Five LLs on five men: dice, gizmo, casper, snap, bapster.
  - Five Undos 120 ms apart: all five LLs gone. The first-placed man dice ended in view (row 156–178), stable 1.2 s later (y 461 both). Undo was greyed and Redo lit.
  - Five Redos: all five back. The last man (bapster) was in view at 652–675 with his day in view, stable (y 1250 both), Redo greyed. 1200 cells were drawn, so nothing blank.
  - Pictures: `w16/w20/58-w20-03-after5undo.png`, `60-w20-05-after5redo.png`.
- **W21 / F52, F53 · PASS.**
  - Leave the war and come back without Undo: it reopened at y 0, the same as when he left, with no second move.
  - Reload (the sign-in was asked again): the Undo list was greyed (undoDis and redoDis both true) and the war opened at y 0.
  - Sign out and in as Ranger: the war opened at y 0.
  - Pictures: `w16/w21/`.
- **W1n · extra, RECORD that is a FAIL by the brief's own test (see Finding 2).**
  - Undo landed the row at the foot (653–675) with its day under the note. The "Undid: …" note (627–665, x 502–728, centred at the window's foot) covered the changed cell.
  - The note had gone 6 s later. Pictures: `w16/w1n/35-w1n-03-undo.png`.

**FAILs, with exact steps**
1. **W11 / A10: a row inside the build's margin is moved, not left alone.**
   - Steps: sign in as Saber, open the Leave War and place an LL on a mid man (`dj`) on 9 Feb. Scroll so his row's top sits exactly on the pinned date row (row top 148, band 148) with the day in view. Press Undo. The row moves down 8 px to 156.
   - Then scroll so his row's bottom touches the window's foot (691) and press Redo. The row moves up 16 px.
   - The measured thresholds (`w11b.log`) show the build keeps an 8 px clearance under the pinned date row and 16 px above the foot. A gap of 7 px or more at the top, and 15 px or more at the foot, did not move. A gap of 4 px at the top, or 12 px at the foot, did.
   - Astra's A10 expects a row touching the boundary to count as visible. The brief's reading is "wholly on screen". The row is fully visible when it moves, so this is a small nudge, not a missed row.
2. **A landing at the foot leaves the "Undid:/Redid:" note standing over the row, and over the changed cell when the day sits mid-screen.**
   - Steps: place an LL on the last man. Put the grid's day column near the window's middle (cell at x 600 to 730, as at x 622 in W1n). Scroll the page to its top and press Undo.
   - The row lands at 653–675. The note (627–665, x 502–728) covers the upper part of the row. With the day mid-screen it covers the changed cell: W1n noteOverCell true.
   - The same happened in the first W10 foot Redo run, where the restored LL cell (x about 879) showed only its bottom edge beside "Redid: …", and in the W20 final Redo (noteOverCell true).
   - Where the day is left of about x 500 (as at x 794 in W1) the note covers only empty cells of the row, never the name or the cell.
   - The note fades in about 6 s. The brief defines "in view" as nothing standing over the row, so this is a FAIL against that definition. It is a problem of the foot-landing margin (16 px) against the note box (about 64 px tall).

**Other observations**
- The ring on a landing is drawn on the date heading in the cyan box, not around the cell.
- Pinned date row and top bar: they stood clear in every landing picture.
- The month strip and the slim Approvals bar were not met in these landings.
- No manning bubble appeared in any landing.

**Errors:** 0 console errors, page errors or 4xx responses in every lot. The final ERRORS row was PASS in w1, w2, w6, w11b, w16, probe and keys.

**Not walked:**
- Desktop keys (see above).
- Phone cases and W3, W12 to W15, W17 to W19, W22 and PU, which belong to B and C.
- The month strip and slim Approvals bar standing over a row (no scenario of mine put the row there).

**Scripts** (`D:/raptor-work/chats/Raptor/vibrant-wilson-f91ec2/raptor-port/scripts/handpass/r375/`): `rr-a-lib.mjs`, `rr-a-probe.mjs`, `rr-a-keys.mjs`, `rr-a-w1.mjs`, `rr-a-w2.mjs`, `rr-a-w6.mjs`, `rr-a-w11b.mjs`, `rr-a-w16.mjs`.

I started no background processes. Every browser was closed by the library's `finish()`.