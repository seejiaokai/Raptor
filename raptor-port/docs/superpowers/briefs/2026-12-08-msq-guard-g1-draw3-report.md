DRAW3-REPORT

All 14 G1 round-three placements were drawn on the running app, from (a) to (n). Two cases could not be drawn as briefed and are written up below: (c) on the phone and (d) as a bell-list line. Nothing under `raptor-port/src` was changed. Nothing was committed or pushed, and I wrote nothing in the other builder's folder.

**Folder:** `D:/raptor-work/321/draw3/raptor-port/docs/mock/2026-12-08-g1-round3/` (40 files, 7.2 MB). It holds `README.md`, `draw.cjs`, `facts.json`, `measures.json`, and 18 pictures, each with a `-crop` twin that has its plain name above it.
- Run log and fact pictures: `D:/raptor-work/321/draw3-out/`, outside the project.
- The build `dist-g1draw3` was made under the checks lock and has been deleted. The port 4298 server is stopped.
- The final run had no console error, page error or 4xx.

**How the card is drawn**
- It is a clone of the app's question card in look A, the look G1-2a built, with "Discard" · "Keep editing".
- It is placed by a copy of the card's placement rule as it stands on this build. That rule now keeps a card inside its own window when the window is 316px wide or more. With no control, it puts the card at the top right of the window, 8px in and 48px down.
- The New tag now sits on the corner away from the card's pointer, so it never hides where the card points.
- A dashed outline marks an award or grid day that was pressed. A dashed ring marks a press on bare page or on a window's grey surround.

| # | File | Shows | Size |
|---|---|---|---|
| 01 | 01-page-tab-desktop | (a) Inputs tab on the top bar pressed, "Add a person" half typed; card from the tab | desktop |
| 02 | 02-menu-page-link-phone | (b) Inputs tapped in the ☰ menu; card inside the menu, menu open under it (covers Quals to Tracker) | phone |
| 03 | 03-logout-two-forms-desktop | (c) Logout with the Input window changed and the Calendar's "Add a holiday" half typed; one card, second line "Add a holiday · New input, Dec 15" | desktop |
| 04 | 04-bell-bug-report-desktop / -phone | (d) the bell lit by a member's bug report, "Add a person" half typed; card from the bell | both |
| 05 | 05-redo-desktop | (e) Redo ("Redo — Bandit's role") with Bandit's row, two boxes changed; second line "Bandit" | desktop |
| 06 | 06-undo-phone | (f) Undo on his iPhone ("Undo — giving a sign-in"); card 8px from the screen's left edge | phone |
| 07 | 07-board-undo-desktop | (g) the Scheduler Board's own Undo ("Undo — adding a squadron") with "Add a holiday" half typed over the board | desktop |
| 08 | 08-picked-days-undo-desktop | (h) Cinch's 14–16 Dec dragged, "Family trip" and AM in the picked-days panel; Undo ("Undo — placing and approving leave"); second line "Selected days" | desktop |
| 09a / 09b | 09a-input-popup-x-desktop, 09b-input-popup-surround-desktop | (i) Edit Schedule pop-up "Quill · 14 Jul", Remarks and Type changed; the Inputs window's own "Close it and lose them?" card under the ✕ (pointer 0.4px off its middle), today's look; the grey-surround press gives the same card in the same place | desktop |
| 10 | 10-edit-details-escape-desktop | (j) Tracker "Edit details" (ST-02), Hours and Crew changed, Escape; card at the window's top right (covers the Hours box) | desktop |
| 11a | 11a-credit-bar-tap-award-phone | (k) credit bar half typed (Cinch, 1 day, "Weekend recovery"), then a tap on Drifter's 3 Jan award; card from the award | phone |
| 11b | 11b-credit-bar-bare-page-desktop | (k) the same bar, a click on bare page; card at the bar's top right, over the bar | desktop |
| 12a | 12a-award-editor-other-award-desktop | (l) award editor (Drifter 3 Jan, reason and "given by" changed), then a click on his 14 Mar award; card from that award | desktop |
| 12b | 12b-award-editor-bare-page-desktop | (l) the same editor, a click on bare page; card at the editor's top right (covers both changed boxes) | desktop |
| 13 | 13-holiday-window-x-desktop | (m) the "Add a holiday" window's ✕; card inside the window | desktop |
| 14 | 14-grid-day-tap-phone | (n) Cinch's 13 Dec window half typed ("Family trip", AM), Ranger's Wed 16 Dec tapped; second line "Cinch, Sun 13 Dec" | phone |

**For (k) I drew both cases.**
- On the phone, the tap lands on a real control (another award), so the card hangs from the place tapped. That follows the G1-6 brief's rule for a tap outside.
- On the desktop, the click lands on bare page. The bar has no ✕, so the card stands at the bar's top right corner, over the bar. The bar sits at the screen's foot, so the 48px-down rule would push the card off the screen. Putting it over the bar is my reading, not a ruling.

**Not drawn**
- **(c) on the phone.** On his iPhone the Input window covers the whole screen and its bar sits over the ☰ button. Logout is only in the ☰ menu there, so it cannot be pressed with the window open. Fact picture: `C-phone-inputwindow-covers-the-menu.png`.
- **(d) as a bell-list line.** A bug report makes no line in the bell's list. A press on the lit bell goes straight to Help with the note "1 new bug report", and the list never opens; I checked this on both sizes. So 04 draws the lit bell, which is the real press (G1-3 roll-call row 7). That differs from the brief's wording "a line".

**Facts a question would rest on**
1. On the Inputs page the Input window is a floating window on the desktop. Logout and the gear stay pressable with it open. "Add a holiday" opens beside it and on top (layer 411 over 410), so 03 is real on the desktop only.
2. The Input window's title has no weekday: "New input · Dec 15". On the card it reads "New input, Dec 15".
3. The board's Undo lies under the grey surround of the schedule's Input pop-up, so it cannot be pressed with the pop-up open. The forms that can be open with the board's Undo free are the Calendar's floating windows. The one board Undo found that would close a form is taking back a new squadron while it is picked (07). Fact picture: `X2-board-popup.png`.
4. The schedule's Input pop-up asks nothing at its ✕ today; its ✕ is named "Close".
5. **"Edit details" is not a window type the question card recognises.** The card's own no-control placing would put it at the screen's top right, 48px down, not the window's. The builder must hand the card that window as its frame.
6. **The OIL tracker's credit bar has no ✕ chip on this build.** G1-6 row B′ says it does (`CreditForm.tsx` l.147), but the tracker never passes it a Cancel. The bar is + · days · date · reason · given by · Save.
7. The award editor has no ✕ either (AM · PM · Save · Cancel · Delete). Its corner card covers both changed boxes. The same happens at "Edit details", where the card covers Hours, one of the two changed boxes.
8. On the phone, a tap on a grid day above an open war window lands on the day itself.
9. The OIL tracker and the board keep keyboard focus inside themselves. So 07, 11b, 12a and 12b show no keyboard ring on Keep editing.

**Readings taken (his to answer)**
- The OIL editor and the credit bar have no name of their own in the names table. Their card uses the whole sheet's name, "OIL tracker". A separate name would be new words for the Fable word read.
- I drew (i) as the Inputs window's own question, not "Discard what you typed?", in today's look. Look A for that card is [QCARD-REDESIGN], not built.
- Card 03 stands over the floating windows (layer 420).

**Faults met:** none in the app. My own drawing had two faults, both fixed before the final run. The New tag hid the card's pointer, and grid-cell outlines were hidden by neighbouring cells.

**Notes for the coordinator**
- `draw.cjs` also keeps the fact-check flows X1–X9 used while exploring. They write only logs and pictures outside the project.
- On the desktop, `measures.json` writes the card's wrapper as "in-cal" where the card hangs on the page body. It is the body's own class name, not a different place.