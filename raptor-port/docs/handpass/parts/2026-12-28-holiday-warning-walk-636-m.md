# Cloud walk 636, part m: the holiday warning in its two windows (the second walker's other half)

FIND 1 | TODAY | Saber ; the Holidays form (Inputs, the gear, Calendar…, + Add), phone and desktop ; pick a day, name it, **Save and add another**, **Later** on the OIL question, then the page's **Undo**: the form still says in green "Saved: Two, Fri 17 Jul." though that holiday is gone

FIND 2 | TODAY | Saber ; the Holidays form on a phone, 402 × 874 ; + Add, a name, 3 Jan 2028 (no leave period covers it), **Save**, then a tap at the place where 10 January stood: the whole form has jumped up 30.6 px, and 17 January is taken instead

FIND 3 | TODAY | Saber ; the Holidays form on a desktop, 1536 × 864 ; publish Mon 3 Jan 2028, then + Add, 3 Jan 2028, **Save**: the words that it is kept only while the window stays open, and the button under them, are below the fold; only "No leave period covers 3 Jan 28 yet." shows

## 1. What was walked

- Commit `d7ba69f261713f5e99aa6710848f64e4eb92c9f1` (checked). Bundle `assets/index-BCtNzS6N.js`, `assets/index-Duh1nXLC.css`.
- `thinking=high`
- The app's own date: Wed 15 Jul 2026, the day its Calendar window marks as today, on the desktop. On the phone the script's read of that mark found nothing; the form's own calendar in the phone pictures marks 15 July (`H7-P-08-undo-after-save-DECIDES.png`).
- Browsers: desktop Chrome for Testing 159.0.8154.112 at 1536 × 864; phone WebKit 26.5 at 402 × 874, touch, scale 3.
- Start 09:54 UTC, end 10:16 UTC, 28 Dec 2026.
- No page error and no console error in any world.

## 2. The scenarios

| No. | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| H8 | D | PASS | `H8-D-07-form-after-delete-DECIDES.png`, `H8-D-08-form-after-undo-DECIDES.png`, `H8-D-10-list-2028-period-made-DECIDES.png`, `H8-D-13-list-2028-after-DECIDES.png` | It waited with the kept words. Deleted on the grid, those words went and the form said "That holiday is no longer there — it was changed on the Leave War." After Undo that sentence was gone and no promise came back. The 2028 period moved nothing: Founders Day still stood on Wed 15 Jul. The last Save moved it to Tue 4 Jan 2028, once, and it was so after a reload. |
| H9 | D | PASS | `H9-D-05-3to4-kept-DECIDES.png`, `H9-D-08-3to5-refused-DECIDES.png`, `H9-D-09-5jan-DECIDES.png`, `H9-D-11-sheet-DECIDES.png`, `H9-D-14-list-2026-DECIDES.png`, `H9-D-15-list-2028-DECIDES.png` | 3 to 4 Jan was kept, THE LINE naming Mon 3. 3 to 5 Jan was refused at once in the exact words, never kept, THE LINE silent. 5 Jan alone was named, then saved. Every row of the sheet had its own answer, and after a reload only C (16 Jul) and F (6 Jan) had been added. |
| H10 | D | PASS | `H10a-D-03-kind-same-DECIDES.png`, `H10a-D-04-name-bravo-DECIDES.png`, `H10a-D-06-list-2028-DECIDES.png`, `H10b-D-03-list-2028-DECIDES.png`, `H10c-D-03-after-february-DECIDES.png`, `H10c-D-08-list-2028-DECIDES.png` | (a) The press on the lit kind left the wait; the new name ended it; THE LINE then named Tue 4; nothing was saved by the period. (b) Nothing saved. (c) February neither saved it nor ended the wait; closing the period window left it waiting; the period that covers it saved it once, Mon 3 – Tue 4 Jan, with name and "FD" right. (c) was walked twice, the same both times. All were read again after a reload. |
| H10 (a) | P | PASS | `H10a-P-02-kept-DECIDES.png`, `H10a-P-05-4jan-DECIDES.png`, `H10a-P-06-list-2028-DECIDES.png` | As on the desktop: neither Alpha nor Bravo was ever saved. The list stands behind the form, so the form was first moved down by its title. |
| E6 | D | PASS | `E6a-D-01-silent-DECIDES.png`, `E6a-D-04-published-DECIDES.png`, `E6a-D-06-unpublished-DECIDES.png`, `E6a-D-07-published-again-DECIDES.png`, `E6a-D-08-week-20-jul-DECIDES.png`, `E6b-D-02-both-windows-DECIDES.png`, `E6b-D-04-event-saved-DECIDES.png`, `E6b-D-05-undo-DECIDES.png`, `E6b-D-06-redo-DECIDES.png` | (a) Silent; THE LINE; silent once unpublished; THE LINE again, and it stayed with the week of 20 Jul up. (b) Both windows named Thu 16. The form's line went when the event was saved, came back at Undo and went at Redo. |
| H7 | P | FAIL | `H7-P-08-undo-after-save-DECIDES.png`, `OWN-move-P-03-date-taken-DECIDES.png` | Failed lines: "the form saying what is not true" ("Saved: Two, Fri 17 Jul." after its Undo, FIND 1), and "no date may move" (Save moves every date up 30.6 px, FIND 2). THE LINE itself was right at every press. |
| H7 | D | FAIL | `H7-D-08-undo-after-save-DECIDES.png`, `OWN-saved-D-02-deleted-DECIDES.png` | Failed line: "the form saying what is not true" (FIND 1). No date moved on the desktop. |

**H7, each path in one line** (P, then D, the same on both unless said)
1. Save with no dates, then Thu 16: "Pick its day — or its first and last day — on the calendar." went at the first date and THE LINE took its place; nothing moved.
2. Thu 16, on to Fri 17, then Mon 20 alone: one day named, then two in the plural words, then silent; nothing moved.
3. Off day and back to Public holiday on Thu 16: silent, then THE LINE again; nothing moved.
4. One on 16 Jul by Save and add another, then the same day again: "Saved: One, Thu 16 Jul.", then silent, as the day is a holiday already.
5. Two on 17 Jul, then Undo twice: **"Saved: Two, Fri 17 Jul." stood through both** (FIND 1). Picking 17 Jul again brought THE LINE; Redo twice took it away once 17 Jul was a holiday.
6. Kind changed while it waits, and back: the wait ended and did not come back; no words of it were left standing.
7. Saved as an Off day while no period covers it, then dates changed: kept, then ended, then kept again at the next Save.
8. Form left by its ✕ while it waits: "Discard what you typed?"; after Discard, + Add opens an empty form, and the period made afterwards saves nothing.

## 3. The records

- **H10 (c), is the button under the kept words in sight?** No. At 1536 × 864 it was wholly out of sight, 110 px of the form lying below the fold; one turn of the wheel brought it up. `H10c-D-02-kept-DECIDES.png`; reached: `H10c-D-05-still-waiting-DECIDES.png`.
- **H10 (c), does the form close or stand ready for another?** It closes, though **Save and add another** was the button pressed. `H10c-D-07-after-cover-DECIDES.png`. Twice.
- **H10 (c), the period windows.** The form's button read "Create the 2028 leave period" before February and "Add a leave period for 1 Jan – 31 Jan…" after it. It opened with "JAN 28", 1 Jan 28 – 31 Jan 28, filled in. `H10c-D-04-period-window.png`
- **H9, the button at 3 to 4 Jan:** "Add a leave period for 1 Jan – 4 Jan…", under "No leave period covers 3 Jan 28 yet." On the screen only the box's top edge showed. `H9-D-05-3to4-kept-DECIDES.png`
- **H9, the sheet's rows**, `H9-D-11-sheet-DECIDES.png`: "2 to add · 0 already here · 4 not read".
  - A: "Row 2: Those dates run into 5 Jan 28, the start of the leave period “Exercise” — add each part as its own holiday."
  - B: "Row 3: No leave period covers 3 Jan 28 yet — create it, then import again."
  - the first C: "Thu 16 Jul", "new"
  - the second C: "Row 5: the same holiday as row 4."
  - D: "Row 6: the date “9/8” cannot be read. Write it as 2028-08-09."
  - F: "Thu 6 Jan", "new"
  - After **Add 2 holidays**, with 2026 on screen: "Also added: 1 holiday in 2028." `H9-D-13-added.png`
- **E6 (b), the end.** With the event window up, a press on the Holidays form's Save does not reach it. The event window asks "Discard what you typed?", "Event 1", **Discard** / **Keep editing**, and nothing is saved. `E6b-D-09-after-holsave-DECIDES.png`. Twice. A press on the event window's own Save while that question stands only closes the question; a second press saves.
- **E6 (b), are two holidays lost?** No. Followed on in a fresh world: Second saved in row 1, then Founders Day by the form in row 2. Both stood on the grid and in the list, and after a reload. `E6b-r2-D-03-both-DECIDES.png`, `E6b-r2-D-05-reloaded-DECIDES.png`. The Calendar window's own month prints only "SEC" on 16 Jul.
- **A third holiday on that day** was refused: "Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again." `E6b-r2-D-04-third.png`

## 4. Leads, and my own paths

**My own paths**

1. **"Saved: …" once the holiday is gone (FIND 1).** Why: the one row under the calendar must say what is true now. Presses: Saber, Thu 16 Jul published, + Add, "One", Thu 16, Save and add another, Later. Then (i) the holiday deleted on the grid: "Saved: One, Thu 16 Jul." still stood. (ii) That delete undone, then the save itself undone: it still stood five seconds later, with 16 Jul empty in both rows and in the list. Any date pressed takes it away. Seen in three fresh worlds: phone once (`H7-P-08`, `H7-P-09`), desktop twice (`H7-D-08`, `OWN-saved-D-02-deleted-DECIDES.png`, `OWN-saved-D-03-undone-DECIDES.png`, `OWN-saved-D-04-list-DECIDES.png`). The passing note does say "Undid: a public holiday on 17 Jul", then fades; the green line stays.
2. **Save moves the dates on a phone (FIND 2).** Why: no date may move, whatever comes or goes under the calendar. When Save turns into the wait, the window grows from its middle. Measured: 10 January's top edge 465.6 to 435.0, 17 January's 509.6 to 479.0, Save's 753.4 to 784.0. A tap about 0.15 s after Save, where 10 January had stood, picked 3 to 17 January. Three fresh worlds of three, one of them with nothing published. `OWN-move-P-01-before.png`, `OWN-move-P-02-after-save-DECIDES.png`, `OWN-move-P-03-date-taken-DECIDES.png`, and the same under `OWN-move-r2-P` and `OWN-move-unpublished-P`. It happens once a form: after it the room is kept and nothing moved again. On the desktop no date moved (486.0 before and after) and Save went down 24.1 px (`OWN-move-D-02-after-save-DECIDES.png`).
3. **The kept words out of sight on a desktop (FIND 3).** Why: a thing a press opens out of sight. With THE LINE standing, the red line and the green one fill the room, and the amber box opens under the form's foot with only its top edge showing. A person who pressed Save reads a refusal, not that it is kept. Every desktop world where a published day was kept showed it: H9, H10 (a), (b), (c) twice, H7. With no day to name (H8, `H8-D-04-kept-DECIDES.png`) the words are in sight and only the button is not. On the phone at 874 high the words are in sight and the button is not, when THE LINE stands (`H10a-P-02-kept-DECIDES.png`).
4. **The form behind the Calendar window on a phone.** Why: in H10 (a) the form had gone from the screen. With the form moved down by its title, a press in the Calendar window brings that window to the front and the whole form goes behind it, a kept holiday included, with nothing on screen to say it is there. Three fresh worlds of three. It is not lost: **+ Add** (twice) and the Calendar's ✕ (once) both ask "Discard what you typed?", "Add a holiday", and **Keep editing** brings the form back (pressed once, after the ✕). `OWN-hidden-P-02-hidden-DECIDES.png`, `OWN-hidden-P-03-after-add-DECIDES.png`, `OWN-hidden-r2-P-04-keep-editing-DECIDES.png`. A lead, not a fault filed.

**Other leads**

- The sheet tells D to write "9/8" as 2028-08-09, also with 2026 on screen (`H9-D-12-sheet.png`), though that sheet holds 2026 rows too. Someone who means August 2026 and copies the words files it two years late. Seen in both imports of one world.
- On a desktop, Undo pressed on the Inputs page with the form open moves the page behind it to the Leave War; the form stays open. `H7-D-08-undo-after-save-DECIDES.png`

## 5. Where I had to look for a control

- **The kept words' button** (H10 (c)): under the form's foot; one turn of the wheel inside the form.
- **The Holidays list on a phone with the form open:** behind the form; the form moved down by its title.
- **The Event rows on a desktop:** behind the Calendar window; that window and the form dragged aside by their titles.
- **A day's date on Edit Schedule:** under the crew list at the right, or behind the floating windows; the week wheeled or moved sideways.
- **Publish day and Unpublish with the Holidays form open:** the form floats over the board and covers them where it opens; it was dragged to the middle first.

## 6. What I did not look at, and why

- H8, H9, H10 (b) and (c) and E6 on a phone: the order asks for them on the desktop only.
- The event window with a phone's keyboard up, and Save keeping its place there: the other walkers' part.
- Fit, wrapping and exact looks: judged elsewhere, NOT DONE here.
- Phone heights other than 874, so FIND 2 and FIND 3 are measured at one size each.
- Which day's OIL is credited after a day is published again as a holiday: not in these five scenarios.
- How it was walked, where it differs from the order: the sign-off names and the View list were chosen through the browser's own list control, not by pressing its lines; on the phone some off-screen dates of the week were brought into view by the script; the work was pushed once at the end, not after every second scenario; `steps.txt` holds the final run of each scenario, and earlier tries that stopped on the script's own mistakes were deleted with their pictures.

## 7. Count

158 pictures. Branch `claude/cloud-walk-636-ph-m`.

END: 5 of 5
