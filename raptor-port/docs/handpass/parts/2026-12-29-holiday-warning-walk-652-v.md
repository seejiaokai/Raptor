# Walk v, chat 652: the Holidays form after its last two fixes, the second walker

FIND 1 | TODAY | Saber (142's master admin) ; Inputs, gear, Calendar…, Holidays, "Add a holiday", phone on its side at 750 x 340, Tue 4 Jan 28 published ; + Add, type a name, type FD in On grid, pick 4 Jan 28, Save (the green line, the red line and the amber box stand), swipe On grid behind the message or off the top, the window's cross, Keep editing: On grid comes back with its bottom 2 px still under the message

FIND 2 | TODAY | Saber (142's master admin) ; the same form with the Holidays list on 2026, phone and desktop ; + Add, name, 4 Jan 28, Save, "Create the 2028 leave period": the form closes, the list stays on 2026, and nothing says the holiday was saved or where it is (it was saved, once)

FIND 3 | TODAY | Saber (142's master admin) ; the same form on a phone upright, 402 x 700, Thu 16 Jul published ; + Add, name, 16 Jul, Save pressed twice within a quarter of a second: the holiday is saved once, but the second press brings the Calendar in front of the OIL question that has just opened, which is then wholly hidden (the bell shows its red dot)

FIND 4 | TODAY | Saber (142's master admin) ; the same form, phone and desktop ; + Add, name, 16 Jul, "Save and add another" pressed twice within a quarter of a second: saved once, but "Saved: …" is replaced at once by the red "Pick its day — or its first and last day — on the calendar.", so the person sees only a refusal

FIND 1 is the one failed line of this walk. FINDS 2 to 4 are leads: no wrong holiday was saved and none was lost in any of them.

## 1. What was walked

- Commit: `0240cefc6612a3a84deac7743be507d77fa9ba72`. Bundle: `index-nrq6AtGH.js`, `index-txkeO-Vn.css`.
- `thinking=high`
- The app's date: Wed 15 Jul 2026. It is the ringed day on the form's own calendar and on the Leave War (`U7-b-kept-D-held-reloaded-war-DECIDES.png`). It was read from the pictures, not written down as the first act in each world.
- Browsers: Chrome 159.0.8154.112 (desktop, and phone with a finger); the phone engine, WebKit 26.5.
- Desktop: "hover and fine pointer" read true in every desktop world. The scroll bar took 15 px once the amber box stood.
- Start 05:56 UTC, end of the walking 06:15 UTC, 29 Dec 2026.
- F below = phone in Chrome with a finger; P = the phone engine.
- No page error and no console error in any world.

## 2. The scenarios

| No. | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| U5 | P and F, 750 x 340 | **FAIL** (one line: "the box whole between the window's title and the message") | `U5-P1-amber-behind-DECIDES.png`, `U5-F1-amber-half-DECIDES.png`, `U5-F1-amber-offtop-DECIDES.png` | With AMBER up, On grid came back at 152 to 194 while the message begins at 192: its bottom edge, 2 px, is under the message. The same from half behind, wholly behind and off the top, in both engines (twice). There was room for it: 50 px between title and message, the box is 42. FD and the cursor are plain to read, the letter landed and ended the wait. With nothing said (behind the buttons, half and wholly, and off the top) the box came back whole. In plain sight nothing moved. |
| U5 | P and F, 402 x 700 | PASS for what can be reached | `U5-F2-amber-offtop-DECIDES.png`, `U5-P2-amber-offtop-DECIDES.png` | Off the top: whole, 10 px under the title. In plain sight: nothing moved. The letter landed and ended the wait. Half or wholly behind the message, or behind the buttons: NOT DONE, no swipe makes it (at the form's very top On grid ends at 245 and the message begins at 425). |
| U5 (k) | F, 402 x 700, stand-in keys | PASS | `U5-k336-amber-name-DECIDES.png`, `U5-k500-amber-short-DECIDES.png` | Keys 336 high: Name and On grid already stand above them, nothing moved, with the green line and with AMBER. Keys 500 high (made so tall on purpose, so that a box had to move): both boxes were lifted 45 px, just enough. Keys closed: the window stood where it had stood. |
| U5 | D | PASS for what can be reached | `U5-D-amber-offtop-DECIDES.png` | By Escape. The form can only be scrolled far enough to put the box's top 10 px under the title: it came back whole. In plain sight nothing moved. Behind the message or the buttons: NOT DONE, no scroll makes it. |
| U6 | P and F, 402 x 700 | PASS | `U6-P-saved-behind-DECIDES.png`, `U6b-P-behind-DECIDES.png`, `U6b-F-behind-DECIDES.png` | Saved input for three people (Delete, Take me out, Cancel, Save) and a new input for three people: from half and wholly behind the buttons, Remarks came back whole, 24 to 25 px above the buttons, the cursor at the end of the text. The page behind, scrolled 30 px beforehand, did not move. |
| U6 | D | PASS | `U6-D-saved-behind-DECIDES.png`, `U6b-D-behind-DECIDES.png` | The same, 25 px above the buttons. |
| U7 | P (and F for two of them) | PASS | `U7-c-wait-P-held-reloaded-war-DECIDES.png`, `U7-b-kept-F-held-reloaded-war-DECIDES.png`, `U7-a-turned-P-held-reloaded-list-DECIDES.png` | Saved after a turn; saved after Keep editing, a letter and two turns (FDX); a wait begun on its side, turned upright, ended by the amber button. Each was in the list once and on Event row 1 once, as the form had shown it, before and after a reload. |
| U7 | D | PASS | `U7-b-kept-D-held-reloaded-war-DECIDES.png`, `U7-c-wait-D-held-reloaded-war-DECIDES.png` | The same three, Keep editing reached by Escape. A desktop has no turn. |
| U9 | F, 402 x 700 | PASS | `U9-…-F-held-reloaded-list-DECIDES.png` and `…-war-DECIDES.png` of each path | Ten paths, below. No wrong holiday was saved, none was lost, none was doubled. |
| U9 | D | PASS | `U9-…-D-held-reloaded-list-DECIDES.png` and `…-war-DECIDES.png` of each path | The same ten paths, the same results. |

### U9, each path in one line (Saber; phone and desktop; list and Event row read before and after a reload)

1. 16 Jul published, Save twice quickly: one holiday, FD on row 1. (FIND 3 on the phone.)
2. 4 Jan 28, Save, the phone turned, Save, turned back, Save, then the amber button: one period, one holiday. On the desktop the same without turns.
3. The amber button twice quickly: one 2028 period, one holiday. (FIND 2.)
4. "Save and add another" twice quickly, then 17 Jul picked, a name, Save: two holidays, each on its own day, FD and SD. (FIND 4.)
5. "Save and add another", Undo, Redo, Undo with the form open, 16 Jul picked again, Save: "Saved: Founders Day, Thu 16 Jul." went with the Undo and came back with the Redo; the list followed each time; at the end one holiday, PH, as the emptied form showed.
6. Amber button, then Undo twice and Redo twice: the holiday went, then the period; the period came back, then the holiday. One of each at the end.
7. A wait on 4 Jan 28, the date changed to 16 Jul, Save, then the 2028 period made from the list: only 16 Jul was saved; nothing appeared in 2028.
8. A wait, the kind changed to Off day. On the desktop the 2028 period was then made by the list's own "Create it": the form did not save itself; Save saved it once, as an Off day. On the phone that button lies under the form, so it was Save, then the amber button: once, as an Off day.
9. A saved holiday renamed and stretched to 16–17 Jul, Save twice quickly, then Delete twice quickly, then Undo: changed once, deleted once, back whole.
10. Save, then Cancel within a tenth of a second: saved, once.

## 3. RECORD

This order's four scenarios carry no RECORD line. Exact words met:
- "Tue 4 Jan is already published. Publish it again so the crew earn OIL." and "Thu 16 Jul is already published. Publish it again so the crew earn OIL." as ruled (`U5-F2-amber.png`, `U7-a-turned-P-before-save.png`).
- "No leave period covers 4 Jan 28 yet." ; "It is kept only while this window stays open, and saved by itself as soon as a leave period covers it." ; "Create the 2028 leave period" (`U5-F2-amber.png`).
- The form's question: "Discard what you typed?", "Add a holiday", **Discard**, **Keep editing** (`U5-F1-amber-behind-card.png`).
- The input window's: "This input has unsaved changes. Close it and lose them?", **Discard and close**, **Keep editing** (`U6-F-saved-behind-card.png`).
- "Undid: a public holiday on 16 Jul", "Redid: a public holiday on 16 Jul", "Undid: a new Leave War period", "Undid: removing the public holiday on 16–17 Jul" (`U9-5-undo-redo-open-F-redone.png` and the steps).

## 4. Leads

- **FIND 1, how it comes about.** The box is set 10 px under the title. With 50 px of room and a box of 42 px, that puts its foot 2 px under the message. At 874 x 402, where the room is 66 px, it came back whole in both engines (`U5-F3-amber-behind-DECIDES.png`, `U5-P3-amber-behind-DECIDES.png`). After the letter ended the wait, the message was shorter and the box was whole.
- **FIND 2.** Seen in every world where the amber button was pressed with the list on 2026 (`U7-c-wait-D-pressed.png`, `U9-3-amber-twice-F-twice.png`). The person must turn the list to 2028 to see that it was saved.
- **FIND 3.** Seen every time on the phone: Save twice on a new holiday, Save then Cancel (`U9-1-save-twice-F-twice.png`, `U9-10-save-cancel-F-both.png`), and Save twice on a changed one (read from the page only: the picture `U9-9-change-delete-F-twice.png` was taken over by the later Delete). Closing the Calendar shows the question again. No answer was given by the stray press, and no OIL was given or lost.
- **On the desktop** the second of two quick presses on Save, Delete or the amber button lands on the Inputs month behind the form, which has gone, and opens that date's day window, partly over the OIL question (`U9-1-save-twice-D-twice.png`). Nothing is saved by it.
- **FIND 4.** `U9-4-more-then-date-F-twice0.png`. The holiday is in the list behind the form.
- **The green line on a holiday already saved.** 16 Jul went out as a working day, was then saved as a holiday and not published again. Opened again to be renamed and stretched to 17 Jul, the form named no day (`U9-9-change-delete-F-changing.png`). The app's own notes say the line is only for days that would newly become a holiday, so this looks meant; it is written down because that day still earns nothing until it is published again.
- **The tall stand-in keys:** the box came to rest touching the keys' top edge (200 and 200), with no gap. After the keys closed, the window stood where it had, but the form inside it stayed 45 px further on.

**My own paths:** the ten of U9 above; besides them, U5 at 874 x 402 in both engines (to see whether FIND 1 is only the lowest screen: it is, of the sizes walked), and U6 with a NEW input for three people (because a new input for one person cannot put Remarks behind its buttons).

## 5. Where a control had to be looked for

- On its side, 750 x 340: Name, the calendar's next-month arrow and 4 Jan each lay under the buttons when wanted; a short swipe up of the form brought them.
- Upright, after AMBER, 16 Jul lay under the message (path 7); a swipe brought it.
- In the input window, "Several people", the Title and the dates lay above or below the window's edge; found by a swipe inside the window.
- On the phone the list's "Create it" lies wholly under the form.

## 6. What was not looked at, and why

- On grid behind the message or the buttons at 402 x 700 and on the desktop, and Remarks behind the buttons in a new input for one person: no swipe can make it.
- Remarks off the top of the input window: the window does not scroll that far.
- The keys: only the stand-in, in Chrome; no real phone keyboard, and not in the phone engine or on its side.
- U9 in the phone engine: the order asks for a finger there. Only U5, U6 and U7 were walked in it.
- Fit, wrapping and exact looks (the green line cut at its second row on its side, for one): judged elsewhere.
- The Event window, and the rest of the form: outside this walk.
- **About the pictures.** In `U7-a-turned-P-…-war` the Event rows lie below the low screen's foot: 16 Jul is green there, and "FD" was read from the page, not seen in that picture. In `U7-b-kept-P-…-war` my drag chose some of Drifter's days and a leave box opened; nothing in it was pressed.
- **Walked twice.** Nine phone worlds (U7 a and b; U9 paths 1, 4, 5, 7, 9 and 10) were walked a second time, because the first pictures of the Leave War stopped at 14 Jul, or my script stopped at the hidden OIL question. The results were the same where both runs finished; only the second run's pictures and steps are kept.

## 7. Count

Pictures: 395. Branch: `claude/cloud-walk-652-ph-v`. The presses, in order, are in `steps.txt`.

END: 4 of 4
