# Walk r: the holiday warning, its last fixes, the first walker

FIND 1 | TODAY | Saber (admin) ; Inputs, the gear, Calendar…, Holidays, + Add, the list on 2026 ; turn the form's month to Feb 2027, Name "Next Year", 10 Feb 2027, Save
FIND 2 | TODAY | Saber (admin) ; the Holidays list ; + Add, "Gone", 21 Jul, Save, press its line in the list, change its name, Undo at the top, Save
FIND 3 | TODAY | Saber (admin) ; the Holidays form ; "One", 21 Jul, Save and add another twice within 0.2 s
FIND 4 | TODAY | Saber (admin), on a desktop ; the Holidays form opened from Inputs ; "Two", 21 Jul, Save twice within 0.2 s

All four are leads from my own round. None breaks an EXPECTED line of the order. What was seen: part 4.

## 1. The build and the browsers

- Commit `0fec4dec7af73ba8a9d9f9342cf20505b4a4010a`. Bundle `index-RQnOnrF7.js`. `thinking=high`.
- The app's date: its calendars mark Wed 15 Jul 2026 as today. It was read by script at the start of the two R1 main worlds and seen marked in the July pictures. In the 2028 worlds of R2 and R3 I set the same clock but did not read the app's date first.
- Desktop (D): Chrome 159.0.8154.112, 1536 × 864. Phone (P): WebKit 26.5, touch, scale 3. Finger (F): the same Chrome with touch, for swipes.
- Start 28 Dec 2026 17:19 UTC, end of the walking 17:38 UTC.
- No page error and no console error in any world.

## 2. The scenarios

| No. | Size | Result | Deciding pictures | What was seen |
|---|---|---|---|---|
| R1 | D | PASS | `R1-D-05-a2`, `-07-b-undo`, `-09-b-redo`, `-12-c-upper-gone`, `-14-c-upper-undo`, `-17-c-lower-gone`, `-19-c-lower-undo`, `-23-d-undo`, `R1e-D-05/07/09` (all `-DECIDES`) | Both rows held FD and the foot said "Saved: Founders, Fri 17 Jul." each time. Undo took off the second alone and the words went; Redo brought both back. Deleting the upper one left the words; deleting the lower one took them away; Undo brought them back. The third was refused, wrote nothing, and the red went by itself at Undo with everything typed still there; Save wrote it once, still so after a reload. (e) The lit kind changed nothing. At the first letter rubbed out the words went, and they did not come back at Undo or Redo. The box stayed empty. |
| R1 | P | PASS | `R1-P-04-a2`, `-06-b-undo`, `-08-b-redo`, `-12-d-undo`, `R1e-P-05/07/09` (all `-DECIDES`), `R1-P2-01-a-grid-both`, `R1-P2-03-b-grid-undo` | The same on the phone (c is for the desktop only). The grid's two rows were read in a second world with the windows closed: FD and FD, then FD alone after Undo, then both after Redo. |
| R2 | P | PASS | `R2-P-04-b-first-letter-DECIDES`, `R2-P3-04-c-created-DECIDES`, `R2-P3-08-d-saved-DECIDES`, `R2-P3-09-d-reload-grid-DECIDES`, `R2e-P-03-e-saved-by-itself-DECIDES` | Refused in red with the box; the lit kind and the same date again changed nothing. At the first letter the red and the box went, and "PH" did not spring back. Nothing moved by a pixel at any press. The period was made with the form still open: nothing was saved on 4 Jan by itself, the form still held the day, and Save wrote it once, printed PH. Untouched, it saved itself once and the form closed. |
| R2 | D | PASS | `R2-D-03-b-first-letter-DECIDES`, `R2-D-07-c-created-DECIDES`, `R2-D-10-d-reload-list-DECIDES`, `R2-D-11-d-reload-grid-DECIDES`, `R2e-D-03-e-saved-by-itself-DECIDES` | The same, with "Create it" pressed in the list behind the form. |
| R3 | 740 × 402 | PASS | `R3-F402-07-b-refused-no-swipe-DECIDES`, `R3-F402-14-d-new-refusal-DECIDES`, `R3f-F402-06-f-refused-DECIDES`; phone engine `R3-P402-07-…`, `R3f-P402-06-…` | The red stood first and whole, above THE LINE and the box. Save was whole and stayed at 321 px through every swipe. Kind, Name, On grid, both month arrows, 1 Jan and 31 Jan were each brought in sight by a finger's swipe. After the date was changed the new red stood in sight from its first word. Saved once, on 5 Jan alone, still so after a reload. The sentence in (f) was whole without a swipe, nothing cut at the side. |
| R3 | 740 × 340 | PASS | `R3-F340-07-b-refused-no-swipe-DECIDES`, `R3-F340-14-d-new-refusal-DECIDES`, `R3f-F340-06-f-refused-DECIDES`; phone engine `R3-P340-07-…`, `R3f-P340-06-…` | The same, Save staying at 259 px. |
| R4 | P | PASS | `R4-F-03-grid1` to `R4-F-30-grid10` (all `-DECIDES`), `R4-P-04-b-box-empty-DECIDES` | The grid printed ND; NRD (made from the new name, the box having stayed empty); PH after "#" was refused and rubbed out; ZX, which followed the holiday to Wed 22; ND after the rub-out; ZX at Undo. Typed back, it closed unasked. Cancel saved nothing. The same after a reload. |
| R4 | D | PASS | `R4-D-03-grid1` to `R4-D-30-grid10` (all `-DECIDES`), `R4-D-04-b-box-empty-DECIDES` | The same. |
| R5 | P, then D | Done; no fault in what this job changed, four leads | `R51-…` to `R510-…` | Ten paths, in part 4. |

**How R3 was split between the browsers.** The phone engine's driver cannot swipe, so everything that needs a finger's swipe was done in Chrome with touch: all of (b) after the first look, (c), (d) and (e). In the phone engine the script itself scrolled the form to the month arrow and the dates, and wrote so in the steps. Those pictures show only how the messages stand there. The swipes in the phone engine are NOT DONE.

## 3. RECORDED

- **R3 (b), without a swipe, 740 × 402** (`R3-F402-07`): in sight whole, the red "No leave period covers 4 Jan 28 yet." and THE LINE, "Tue 4 Jan is already published. Publish it again so the crew earn OIL."; of the box only its first line. **Create the 2028 leave period** is out of sight until the messages are swiped.
- **R3 (b), without a swipe, 740 × 340** (`R3-F340-07`): the red whole, THE LINE's first row only, no part of the box.
- **The messages scroll inside their own place on its side,** as known: 72 px at 402, 118 px at 340.
- **R3 (c), Save pressed again with the messages at their end** (`R3-F402-11-c-save-again`, `R3-F340-11-c-save-again`): nothing of the red line is in sight. At 402 the box and its button show, at 340 only the button. The messages do not move back, so the press seems to do nothing.
- **R3 (a), Save with no date:** "Pick its day — or its first and last day — on the calendar.", whole in sight.
- **R3 (d):** the first tap picked 4 to 5 Jan, and THE LINE came back for 4 Jan; the second picked 5 Jan alone and THE LINE went.
- **R3 (f):** "The leave period “Exercise Northern Spring” starts on 5 Jan 28, inside those dates. Add 3–4 Jan and 5–7 Jan as two holidays."
- **R4, ✕ after a box was rubbed out and left empty** (`R4-F-28-e-x-left-empty`, `R4-D-28-e-x-left-empty`): the window closes at once and asks nothing; nothing is saved, and the grid keeps ZX.
- **R4 (c), the refusal of "#":** "The short form is one to three letters or digits, with no space."
- **R1 (d), the refusal:** "Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again."
- **R2 (c) on the phone, the road by presses:** the form dragged down by its title, the list turned to 2028, **Create it**. The press in the list put the Calendar over the form (known, filed). Dragging the Calendar down by its title brought the form back, with 4 Jan and the empty box still in it.

## 4. Leads, and "My own paths"

**The four leads**

1. **A holiday saved in another year leaves no trace on screen.** The form closes, the list stays on 2026, and nothing says the holiday was saved or where it is. The same after **Create the 2028 leave period**, which saves by itself (`R2e-P-03`). A person may think it was lost and add it again. Seen twice on the phone and once on the desktop: `R57-P-02-saved`, `R57-P-b-02-saved`, `R57-D-02-saved`.
2. **A refusal that gives the wrong reason.** A holiday is open to be changed; Undo takes that very holiday away; the form stays open as if nothing happened. Save then says "That holiday is no longer there — it was changed on the Leave War." It was the person's own Undo. Refusing is right and nothing is written. Twice on the phone, once on the desktop: `R55-P-04-saved`, `R55-P-b-04-saved`, `R55-D-04-saved`.
3. **A fast double press on Save and add another hides "Saved".** The holiday is saved once, which is right. The second press meets the emptied form and says in red "Pick its day — or its first and last day — on the calendar." in place of "Saved: One, Tue 21 Jul." It reads as if nothing was saved. Twice on each size: `R51-P-02-fast`, `R51-P-b-02-fast`, `R51-D-02-fast`, `R51-D-b-02-fast`.
4. **A fast double press on Save, desktop, from Inputs.** The holiday is saved once. The second press lands on what the closing form had covered, the Inputs calendar, and opens the window of Tue 28 Jul, over part of the Calendar and the settings. Nothing is written. Twice: `R52-D-02-fast`, `R52-D-b-02-fast`. On the phone it hit nothing (`R52-P-02-fast`, once).

**A smaller one, not settled.** On its side, a finger that landed about 8 px below the title and pulled down moved the whole window instead of the form, in two worlds; at 13 px it scrolled the form as it should. It may be the test browser's own way of choosing what a finger meant. My first R3 run was spoiled by it and done again. No picture was kept.

**My own paths** (P first, then D; each once on each size unless said)

1. Save and add another, twice fast: lead 3.
2. Save, twice fast: lead 4.
3. Alpha 21 Jul and Bravo 22 Jul saved, Undo twice, Redo twice: "Saved: Bravo, Wed 22 Jul." went at the first Undo, stayed away while only Alpha was back, and returned with Bravo. Right.
4. A slip: saved on 21 Jul, Undo, typed again for 22 Jul, Redo, Undo, Save: what was typed was never lost, "Saved" did not return over a filled form, one holiday was saved. Right.
5. A holiday open to be changed, taken away by Undo, then Save: lead 2.
6. Two boxes changed, ✕, Keep editing, ✕, Discard: it asked "Discard what you typed?", kept what was typed, then left without saving. Right. (Phone: the first try pressed the wrong thing by my script's mistake; the second is the one that counts.)
7. A holiday next year from this year's list: lead 1.
8. An Off day saved and another, then Public holiday pressed: "Saved: Off day, Tue 21 Jul.", gone at the change of kind; then "Saved: PH, Wed 22 Jul." Right.
9. Desktop only, once: the holiday just saved opened from the list beside the empty form, renamed, saved, Undo: right each time.
10. Desktop only, once: "Saved: Grid Name, Tue 21 Jul." standing, the same holiday renamed in the event window: the words went; they came back at Undo. Right.

## 5. Where I had to look for a control

- Phone on its side: the month's arrows and the dates lie under the form's foot when it opens. One or two swipes find them.
- Phone on its side: **Create the 2028 leave period** is under the edge of the messages. A swipe inside the messages finds it.
- Phone upright: with the form open, the Leave War's View list lies behind it. The way round is in part 3.
- Phone upright: the grid opens on the first days of July; 20 to 28 Jul need a swipe along.

## 6. What I did not look at, and why

- Swipes in the phone engine: its driver cannot make them.
- On the phone engine in R4 the later July cells were read from the page, not seen, as they lay a swipe away. They were seen in Chrome with a finger (`R4-F-…`).
- In the first R2 phone world (`R2-P-06` to `R2-P-13`) the script chose **+ New period** in a View list the form covered, which no finger could. That part does not count; `R2-P3` did it by presses.
- Choices in the app's drop-down lists (the four signatures, View) were set through the browser, not by a tap on each row.
- Letters cut off, wrapping and gaps of a few pixels: NOT DONE, as ordered.
- The event window's own warning, a turned phone, and everything the order says was walked before.
- Pictures of my first tries of the scripts, and of the spoiled first R3 run, are not here.
- One slip of mine: while looking for the sign-ins I printed the demo passwords into my own session's output. They are in none of these files or pictures.

## 7. Pictures and branch

350 pictures, 256 colours, none cropped. Branch: `claude/cloud-walk-639-ph-r`.

**SIGNED OFF.** Every EXPECTED line of R1 to R4 held, with the swipes on its side seen in Chrome with a finger and not in the phone engine. The four leads are for the owner's chat to weigh.

END: 5 of 5
