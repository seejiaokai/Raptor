# Walk u: the Holidays form after its last two fixes, the first walker

## 1. What was walked

- Commit `0240cefc6612a3a84deac7743be507d77fa9ba72` (checked before the build). Bundle `index-nrq6AtGH.js`, styles `index-txkeO-Vn.css`.
- The app's date: Wed 15 Jul 2026, 10:00, UTC+08:00, clock running. The Inputs calendar and the form's own calendar both ring the 15th; every world printed the page's date first.
- Browsers: Chrome 159.0.8154.112 (desktop, and a phone with a real finger's touches); the phone engine, WebKit 26.5, touch, scale 3.
- `thinking=high`. Start 06:00, end 06:35 (UTC, 29 Dec 2026).
- Page errors and console errors heard in all worlds: none.
- "STILL" was measured on five things each time: a date in a middle row, a date in the last row, the Name box, Save, and the window's four edges.

## 2. The scenarios

| No. | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| U8 | P, finger | PASS | `U8a-14-list.png`, `U8bF-lw-SEP.png`, `U8bF-15-reload.png` | Three holidays added, one over three days, a slip in a name and in the dates put right, one deleted. The Leave War's Event row showed each one kept and not the deleted one; the same after a reload. Turned while typing, with one end of the dates picked, with "Saved" standing and with a refusal standing: nothing lost, every message whole. |
| U8 | D | PASS | `U8bD-4-range.png`, `U8bD-lw-SEP.png`, `U8bD-15-reload.png` | The same round with a mouse: the same result. |
| U1 | P, finger and phone engine; 402 x 700 with 750 x 340, and 402 x 874 with 874 x 402; begun on its side and begun upright | PASS | `U1P-700-side-r1-up-tap-before.png` and `-DECIDES.png`, `U1P-700-side-r2-side-tap-DECIDES.png`, `U1F-700-up-r3-side-tap-DECIDES.png`, `U1P-874-up-r1-side-tap-DECIDES.png`, and the other `U1…tap-DECIDES` | Eight runs, three turns each, then a lone refusal and "Saved". At the very end the last week stood clear of what is said. The blank was 174 px upright, the height of the tallest message; 56 or 102 px on its side; 52 px with a small message and after Cancel, + Add. Every tap took the date tapped. STILL every time. |
| U2 (a) | D 1536 x 864 and 1536 x 700 | PASS | `U2a-864-2-save-before.png` and `-DECIDES.png`, `U2a-864-4-the-12th-DECIDES.png` | Hover and fine pointer: true. At 864 there was no bar before Save and one of 15 px with the amber box: STILL, sideways too. Save again with the mouse unmoved, and twice fast: STILL, still waiting, no leave period made (the 2028 list still says none). At 700 the bar stands from the start. |
| U2 (b) | D 1536 x 864 | PASS | `U2b-864-2-save-DECIDES.png`, `U2b-864-4-the-12th-DECIDES.png` | Dragged so that its top was at 456: STILL, and 12 Jan was reached with the wheel and picked. |
| U2 (b) | D 1536 x 700 | **FAIL** | `U2b-700-2-save-DECIDES.png`, `OWN1-700-try1-dragged-456.png`, `OWN1-700-try2-dragged-456.png` | **The failed line: pick 12 Jan.** Dragged so that its top was at 456, the form was 236 px tall and the messages filled all of it. No date, no Kind, Name or On grid could be brought into sight by the wheel, and the green line was cut off at the top. Save itself was STILL. Three times (once in the scenario, twice in fresh worlds). See FIND 1. |
| U2 (c) | D | NOT DONE for the exact look | `U2a-864-2-save-DECIDES.png` | What is said spans 29 to 380 of a window from 16 to 396; no date was seen between it and the buttons. |
| U2 (d) | D 864 and 700 | PASS | `U2d-864-8-enter-DECIDES.png`, `U2d-864-10-back2-hol-wait-create.png`, `U2d-700-8-enter-DECIDES.png` | Enter took the date with the ring (31 Jan) and the form was STILL. Shift+Tab from Save: "Save and add another", Cancel, "Create the 2028 leave period", each in sight as the ring reached it, then the calendar. |
| U3 | P 402 x 700, finger and phone engine | PASS | `U3P-…-DECIDES.png`, `U3bP1-…-DECIDES.png` (the finger: `U3F`, `U3bF1`) | Every message whole, STILL at each. A tap on the green line, the red line and the amber words, each with a date under it, picked nothing. The empty place took no press. "Saved" went at Undo and was back at Redo, and the list with it. |
| U3 | D | PASS | `U3D-…-DECIDES.png`, `U3bD1-…-DECIDES.png` | The same. No date lay under the year's-end message at this size, nor under the amber words, so those two taps were not made here; the green and the red line had one, and picked nothing. |
| U4 | P 750 x 340 and 874 x 402, finger and phone engine | PASS | `U4F-340-3-last-button-DECIDES.png`, `U4F-402-6-year-end-DECIDES.png`, `U4P-340-6-year-end-DECIDES.png`, `U4P-340-15-reload-DECIDES.png`, `U4bF-340-try1-5-off-DECIDES.png` | A swipe inside the messages moved only them while they had way to go; past their end the form moved. The new refusal showed from its first line. Kind, Name, On grid, the month's arrows, the first and the last week were each brought whole into sight. After "Create the 2028 leave period" the holiday was in the 2028 list once, and once after a reload. Off day pressed: STILL. |

**NOT SIGNED OFF.** One line failed: on a computer with the form dragged low, the messages can cover the whole form (U2 b at 1536 x 700, FIND 1). Everything else of the three changes held at every size.

## 3. RECORD

- The red words at 30 Dec 26 to 2 Jan 27, the same in U3 and U4, on phone and desktop: `Those dates run past 31 Dec 26, the end of the leave period "JAN - DEC 26" — add each part to its own period.` (`U3P-2-year-end-DECIDES.png`, `U4P-340-6-year-end-DECIDES.png`)
- U2 (d), the date with the ring:
  - At 864: the weeks of 3, 10 and 17 Jan in sight; 24 and 31 Jan behind the messages (`U2d-864-7-down3.png`). After Enter the 31st was in sight.
  - At 700: every January date behind the messages, the 31st behind the buttons, also after Enter (`U2d-700-7-down3.png`).
- U4: on its side about two lines of the messages show at a time, with no "2 more" (`U4F-340-1-amber-DECIDES.png`). At 750 x 340 the green line's second line is cut through the middle; at 874 x 402 both sentences are whole.
- U4: Save pressed again with the messages left at their end leaves them there. The refusal is the same one, not a new one, but only the "Create the 2028 leave period" button is in sight, so nothing on screen answers that press (`U4F-340-4-save-at-msg-end-DECIDES.png`).

## 4. Leads, and my own paths

**My own 1. The form dragged low on a computer** (why: U2 b could not go on). Saber, D. PUBLISH 4 Jan 28, FORM, 4 Jan, Save, then the title dragged down in steps, Save pressed at each, and the wheel turned over the form from its top to its end.
- 1536 x 700: top at 216 or 316, everything reached. Top at 396 (form 296 tall): Kind, Name, On grid, the arrows and 31 Jan never in sight. Top at 456 (form 236 tall): no date either, and the green line cut off. Twice.
- 1536 x 864: top at 536, everything reached. Top at 616 (form 240 tall): the same fault. Once.
- Dragged up again, everything is back. So the way out is there, but nothing on screen says it (`OWN1-700-try1-up-again.png`).

**My own 2. A date half hidden by the messages, tapped on its last sliver** (why: in one U4 run the form vanished at a tap on 12 Jan). Phone on its side, 750 x 340, messages swiped to their end so that "Create the 2028 leave period" stands under the dates, the form swiped until the 12th is half covered, and the finger put on the last pixel above the messages.
- In Chrome the browser gave that tap to the button below: the 2028 leave period was made and the holiday saved for 4 Jan alone. Three times of three with every touch recorded, and in the run that first showed it (`OWN2-try1-5-before.png`, `OWN2-try1-6-list-2028.png`).
- Five and ten pixels higher the date was taken. In the phone engine even the last pixel took the date.
- A lead only: it is Chrome's own help for a finger between two targets, at the very edge. Undo was not tried on it.

**My own 3. "Keep editing" in the Holidays form** (why: it is the third change, and no scenario walks it). A name typed, a date, Save, amber standing; the form at its top, then at its end; ✕, "Discard what you typed?", Keep editing.
- P 402 x 700, P 750 x 340 (finger and phone engine), D 1536 x 700: each time the cursor was back in Name and the whole box in sight, just above the messages where they had covered it (`OWN3F-340-2-at-top-asked.png`, `OWN3F-340-3-at-top-kept-DECIDES.png`). It held.

**My own 4. The same in the input window** (Inputs, 28 Jul, + Input; a remark and AM; ✕, Keep editing), with no message standing.
- P 402 x 700, P 750 x 340, D 1536 x 700: Remarks whole in sight each time, brought back from above and from below on the phone's side (`OWN4P-340-6-at-top-DECIDES.png`, `OWN4P-340-6-at-end-DECIDES.png`). It held.

**Leads**
- The phone turned while Name is being typed in: on its side the box, cursor in it, lies under the buttons, with only the left end of its blue ring showing beside Cancel (`U8bF-1-turned-typing.png`). A swipe brings it up. No keyboard was on screen here; a real phone's keyboard may bring it up by itself.
- In the phone engine the blank under the dates took its new height 0.1 to 0.2 s after a turn. Once, with four browsers running, a script that went to the end at once stopped 72 px short; one more swipe reaches it (`U1P-874-side-r1-up-end.png`, timed in `U1x`, four turns).
- The input window's small calendar button shows 13, and Edit Schedule calls Mon 13 Jul "Today", while the Inputs calendar rings the 15th, the date set (`OWN4P-340-6-at-end-DECIDES.png`, `x0-1.png`). Seen in passing, not followed.

## 5. Where I had to look for a control

- On its side only a strip of 50 px (750 x 340) or 66 px (874 x 402) of the form is in sight while a holiday waits: each box and date took three to eight short swipes.
- At 1536 x 700, 12 Jan lay behind the messages after Save: four turns of the wheel.
- "Create the 2028 leave period" on its side is at the messages' end: one to five swipes inside them.
- The Leave War's month buttons lay under the open Calendar window on the phone until it was closed (`U8a-stop2.png`).

## 6. What was not looked at, and why

- Fit, wrapping and exact gaps (U2 c among them): judged elsewhere.
- A real phone's keyboard: neither browser here has one, so "the keyboard counts what hangs there" was NOT walked. "Keep editing" was.
- The input window with a message standing over its buttons: Add asked for a document instead (`OWN4…` first try), so no message was got.
- In the phone engine swipes cannot be made by its driver: there the form and the messages were moved by the script, as the order allows for the form. The finger's swipes are all Chrome's.
- `steps.txt` holds every run, the ones my own scripts broke off among them (a swipe too short to be one, a date tapped that was already picked). They were run again and are not findings.

## 7. Count

- Pictures: 944. Branch: `claude/cloud-walk-652-ph-u`.

END: 5 of 5
