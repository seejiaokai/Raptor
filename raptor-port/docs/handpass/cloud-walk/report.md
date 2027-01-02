# Walk b: the question at "Move…" (event-window-asks)

## 1. What was walked
- Commit 477beffa4528239f0705d3fadf80a7198d2160c0, bundle `index-rArUpsVu.js`, `thinking=high`. 09:58 to 10:31 UTC, 2 Jan 2027.
- Phone P in WebKit 26.5. D, and F (double taps), in Chrome 159.0.8154.112.
- The app's date: the Leave War rings Wed 15 Jul. The schedule heads Monday "Jul 13 · Today" (`b9-P-01-start.png`).
- I had seen the list of controls before the plain round: it is in the same order.
- For the repeats in b2 (d), and Enter in b7 (d), my script put the keys on "Move…"; the first time Tab did.

## 2. Results

| Scenario | Size | Result | Picture | What was seen |
|---|---|---|---|---|
| b9 | P | PASS | `b9-P-170-saber-events.png` | All there after the reload; Ranger sees them, can change none. |
| b9 | D | PASS | `b9-D-96-saber-events.png` | The same, with an event drawn by mouse. |
| b2 | P, D | PASS | `b2a-P-02-card.png`, `b2d-D-02-ring-second.png` | The words are exact. Presses beside the card press nothing. Keys stay on the card. |
| b3 a–d | P, D | PASS | `b3a-P-04-refused.png` | Nothing saved, reason in sight, buttons moved 0 px. Put right, it works. |
| b3 e | P, D | RECORD | `b3e-P-04-refused.png` | Not refused: see 3. |
| b4 | P, D | FAIL, line (c) only | `b4c2-toolbar-P-02-pressed.png` | A press on the blank stretch between "Bidding closed" and "Legend" leaves the move waiting; at the page's edge it ends. All else passes. |
| b5 | D; a, c, f on P | PASS | `b5a-P-07-landed-20.png`, `b5f-P-02-card.png` | Right row, right days, Rest untouched. |
| b6 | P; c on D | RECORD | `b6c-D-06-landed.png` | In (c) a bar nobody opened moved: see 4. |
| b7 a, b | F; a on D at 0.12 s | PASS | `b7s2-save-day-120-F-03-after-twice.png` | One effect each, with a free day under the finger too. Cancel under the finger: NOT DONE. |
| b7 c | P | FAIL, Holidays form only | `own5-a-P-02-question.png` | The question stands under the keys. In the event window every card stands above them. |
| b7 d | D | PASS | `b7d-title-D-03-escape-again.png` | As expected. |
| b8 | P, D | PASS | `b8save-approvals-P-07-save-and-move.png` | The grid and bar come up, the event lands. (d) returns to the list, over Approvals. |

## 3. Records
- **b2 (g), grey lines:** letters "The new On grid letters aren’t saved yet."; date "The new day isn’t saved yet."; range "The new days aren’t saved yet."; PH then Other "The new kind isn’t saved yet." (`b2g-P-01-grey-letters.png` and on).
- **b3, refusals:**
  - (a) "Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again."
  - (b) "The short form is one to three letters or digits, with no space."
  - (c) "Type what the grid should print for this event — its name has no letter or digit."
  - (d) "Type a name for it."
  - (e) None. Typing "PH" lights the PH preset, so it is saved as a **Public holiday**, not a Note.
  - The same entered afresh clears the red words; the next try brings them back.
- **b4:** nothing on screen says Camp was saved, in the bar or after Cancel. Only its colour or letters change. A person could think Cancel took back both (`b4a-P-04-cancelled.png`).
- **b4, refused days:** its own day "Nothing to move."; a taken day "Those days already carry an event on this line."; 31 Dec "That would run off this leave war."
- **b5:** (a) Camp leaves 14 Jul. (e) It stays, so there are two. (d) Only the moved day is left.
- **b7, under the second press:** a group's heading, a man's day or, the window dragged, a free day. After the form's Discard, the Calendar, also where the OIL list had opened. Nothing was pressed (`b7b3-oil-120-F-02-after-twice.png`).

### For the owner
- **(i) Keys after "Keep editing", Calendar over the Leave War:** not met. Over Inputs they go to the form's Save.
- **(ii) "Delete" with something not saved:** asks nothing. The event goes at once, with no note. Undo brings it back as saved, without what was typed (`del-unsaved-P-02-delete-unsaved.png`).
- **(iii) One day named like its neighbours:** "Save and move" shows. In (a), (b) and (d) by a tap, only the opened day moves. By the pencil, (d) has no "Move…". In (c) the heading is the usual one, the grey line "The new day isn’t saved yet."; the unopened bar moves and the 14th stays.
- **Readings and promises, PASS:**
  - b2 (d), the keys begin on Keep editing: `b2d-D-01-ring-first.png`.
  - b4 (a), (b), (d), one Undo makes it an Off day again: `b4a-P-06-holds-Camp-after-one-Undo.png`.
  - b4 (e), the tap moves nothing: `b4e-P-04-then-22.png`.
  - b4 (f), a refused day says why: `b4f-P-03-a-day-with-an-event.png`.
  - b5 (a), the whole bar moves from Event 2: `b5a-P-07-landed-20.png`.
  - b7 (a), (b), one effect: `b7a-save-120-F-01-after-twice.png`.
  - b7 (d), held, Enter brings the card: `b7d-enter-D-01-held-enter.png`.
  - b8, the grid with the bar: `b8save-approvals-P-07-save-and-move.png`.
- **Reading, FAIL in part:** b4 (c), `b4c2-toolbar-P-02-pressed.png`.

## 4. Faults and leads
**FIND 1. "Save and move" moves an event nobody opened.** Presses in 7. The bar goes to 21–23 Jul and the 14th stays. Nothing was saved, so a second Undo removes the whole bar. Three worlds of three (`b6c-D-06-landed.png`, `own3-again`, `own3-phone`). Two single days do the same (`own4-singles`, once). With "One merged bar", another Kind or another name it goes right, to Event 2. One of the owner's three records, so no PASS or FAIL.

**FIND 2. The question stands under the phone's keys in the Holidays form.** Presses in 7. The card stands at 612–738 px, the keys begin at 440. Save itself is under them at 747, so the keys must first be put away or the page slid. Keys imitated. Three times (`b7c-hol` twice, `own5-a`).

**FIND 3. The waiting move does not end at a press on the grid bar's blank stretch.** P, D and F. Costs little: Cancel stays in sight.

**Leads**
- OIL list: a line answered, then **Later**: the answer is dropped without a word. Both sizes (`b9-D-82-one-answered.png`, `b9-D-86-bell.png`).
- On D the note "OIL answered for 1 input" briefly covers the move bar's Cancel (`own1-trace-D-01-answered.png`).
- "Reset to standard" is drawn as a plain grey browser button, unlike Done beside it (`own4-reset-D-01-presets.png`).
- b3 (c): On grid was emptied too; the grey line names only the name.

**My own roads**
- Save and move into a Public holiday on a day with work: the OIL list and the move bar stand together. Every way on works; Escape ends the move first.
- Move waiting: Balances or another period ends it; Ctrl+Z does nothing; on D a press on a man's day lands the event there.
- Capitals alone ask. With a long name on the smallest phone and sideways, every button is in reach.

## 5. Hard to find, and not looked at
- **Hard to find:** the Events list, behind the gear. A plain save never says "saved". Delete in the event window gives no note; the list's ✕ does. A preset's ✕ and "Reset to standard" act at one press.
- **NOT DONE:** the move bar's Cancel under the same double press ("Move…" went off the screen; a second press moved onto Cancel 0.12 s later did nothing); b7 (a) on D at 0.25 s; fit and exact look; whether an OIL answer for the old day outlives the move.
- **Only a real iPhone can show:** what its keys do, and a finger's slide.

## 6. Pictures and what I would hold back
1082 pictures, no page errors. Branch `claude/cloud-walk-735-event-b`. I opened the deciding ones, many as small copies, not all. Three b7 repeats stop early in the prints: I ended them.

My first push held, in one script, a word from the account's email name. I replaced that commit within minutes; the old one may stay reachable by its number.

I sign off nothing. I would hold back "Save and move" until FIND 1 is settled. FIND 2 needs a real iPhone.

## 7. Finds
FIND 1 | TODAY | Saber ; Leave War, JUL ; "Camp" Off day on 14 Jul, a bar "Camp" Off day on 15–17 Jul, open the 14th, Edit, A range, 15 pressed twice, Repeat each day, Move…, Save and move, 21 Jul

FIND 2 | TODAY | Saber ; Inputs, Calendar, Holidays, on a phone ; an event window left open behind with a change, a holiday opened, a letter typed in Name, keys up, Save

FIND 3 | TODAY | Saber ; Leave War ; Camp opened, Kind Work, Move…, Save and move, a press on the blank stretch between "Bidding closed" and "Legend"

END: 8 of 8
