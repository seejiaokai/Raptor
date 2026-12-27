# Live walk, chat 536, part y: nine small fixes, walked again

- Commit walked: `4b829e45b77a9de3bbaa86e93de9bbc4f477e3cd`; bundle `index-_X9zYRhv.js`
- The app's date at sign-in: Mon 13 Jul 2026, 09:00 (UTC+08:00), its clock left running
- Browsers: desktop, installed Chrome for Testing 159.0.8154.112, 1536 by 864 (scale 1.25); phone, WebKit 26.5, 402 by 874, touch, scale 3; the held-finger drags and a second pass of the double taps, the same Chrome at the phone's size with touch
- Started 02:12, ended 03:01 UTC, 23 Dec 2026
- Real storage throughout. No page error, console error or failed request in any run.

## The scenarios

D = desktop, P = phone. Pictures are named by folder and file.

| | Size | Verdict | What was seen | Picture |
|---|---|---|---|---|
| Y1 | D P | PASS | "Keep editing" twice at 60, 150 and 300 ms, the finger exactly over another row's "Yes · FO": card gone, nothing lit, "4 to answer", his typing kept. The same spot pressed 0.8 s later does light it. "Discard and open" twice: Hex's input opens, the list stays, nothing lit. From Ranger's own bell, where the press leads straight to an OIL question, that question stays up | `y1c/Y1c-D-stay-Hex-60-tap.png`, `y1c-finger/Y1c-P-stay-Hex-60-tap.png`, `y5/Y1-D-rangerbell-go-70.png`, `y5/Y1-P-rangerbell-go-70.png` |
| Y2 | D P | PASS | Save, Back and the cross of the question, Save and Later on the list at about 70 and 280 ms, Close at 70 ms: nothing behind opened, and the answer was there after a reload. About a second later one press on the same spot acted on what was there: a row opened where the spot was a row. On the phone the list's "OIL?" is a mark, not a button, so that door is D only | `y2/Y2-D-hol-save-70-tap.png`, `y2/Y2-P-answer-save-70-tap.png`, `y4/Y2-D-close-70-tap.png`, `y2/Y2-D-answer-save-70-next.png` |
| Y3 | D P | FAIL (one small part) | The double taps themselves are right, from the List, an opened day, the month and the schedule's pop-up: only his window closes, nothing opens, nothing saved. Remarks pressed at once and typed in keeps every letter. But letters typed straight after "Keep editing", with no press in between, are lost: F1 below. The month on the phone is walked through its opened day | `y3s/Y3s-D-sched-stay-80-tap.png`, `y3s/Y3s-P-list-go-80-tap.png`, `y3s-day/Y3s-P-day-go-80.png`, `y3k/Y3k-D-cross-press-2-typed.png` |
| Y4 | D P | PASS | Every press worked at its first try at 250 and 600 ms between presses, as Saber and as Ranger (Ranger: Save, then the next row) | `y4/Y4-D-save-next-oil-250.png`, `y4/Y4-D-save-next-row-250.png`, `y4-p2/Y4-P-rows-250.png` |
| Y5 | D P | PASS | After the Undo of the Reject the pop-up on the schedule goes on; made an Other, "Goes to" shows Unavailable; saved under Unavailable on Edit Schedule and View-only Sched. The course never rejected gives the same | `y5/Y5-D-rejected-4-other.png`, `y5/Y5-P-rejected-4-other.png`, `y5/Y5-P-rejected-reopened.png` |
| Y6 | D P | PASS for the Undo; the Redo straight after it NOT DONE | Undo: "Goes to" moves to Ground Programme, no "Changed while…" box, and Save files it there. His own pick is replaced and the note says: Your change to "Goes to" was replaced. The Undo carries him to the schedule, where the pop-up covers the bar: Redo cannot be pressed, nor reached by Tab. Redo was walked instead on an Other whose "Goes to" was changed in its window: Undo and Redo both followed, his typed remark stayed, no box | `y5/Y6-D-picked-3-undone.png`, `y5/Y6-P-picked-3-undone.png`, `y10/Y6c-P-2-undone.png`, `y10/Y6c-P-3-redone.png` |
| Y7 | D P | PASS | With one day left the Yes stays lit ("1 of 3 answered"); with the second day back it is not lit, "3 to answer", Save greyed. Same by Undo and Redo and by changing the holiday to 16 and back to 16-17. A Save of another row wrote nothing for Hex. Yes pressed again and saved: "credited on 2 of 2 non-working days" after a reload | `y7/Y7-D-3-undone.png`, `y7/Y7-D-4-redone.png`, `y7-p/Y7-P-4-redone.png`, `y7c/Y7-P-c4-two-again.png`, `y7-p/Y7-P-undo-saved.png` |
| Y8 | D | PASS | The first Undo takes the holiday and the list goes; the second makes the Duty a Meeting again; the holiday put back, the row reads Meeting, "Yes · HO", nothing lit, "2 to answer", Save greyed | `y7/Y8-D-w1-yes.png`, `y7/Y8-D-w3-holiday-back.png` |
| Y9 | D | PASS | Undo reached by Tab, pressed by Enter and by Space: "one" in Remarks, the question gone, the cross closes at once. With a Title typed too the question stays. The same for "Open Cobra's input and lose them?" (by Enter) | `y7/Y9-D-Enter-2-undone.png`, `y7/Y9-D-swap-title-2-undone.png` |
| Y10 | D P | PASS | "straight onto the Ground Programme" for a Duty and an Other going there; "Added on Jul 15." for an Other to Unavailable, a CSE and an Attach. The saved Other and CSE stand under Unavailable on the board, Edit Schedule and View-only Sched, on no programme | `y10/Y10-D-other-unavail.png`, `y10/Y10-D-board-after.png`, `y10/Y10-P-other-unavail.png`, `y10/Y10-P-view.png` |
| Y11 | D P | PASS | Filed, opened, changed; the drag onto Saturday with its question; a hand-over; Undo and Redo of each change, drag and hand-over; a box signed over the open question with "Later" (signs, next box asks again) and with Yes and Save (signs, one answered, three left). All there after a reload | `y11/Y11-D-saber-drag.png`, `y11-p2/Y11-P-saber-drag.png`, `y11/Y11-D-hand-2-undone.png`, `y11/Y11-D-sign-later-1.png`, `y11/Y11-D-sign-yes-2.png` |

## The FAIL

**F1 (Y3), small: after "Keep editing" the typing cursor is nowhere, so what he types next is lost.**
- What a person did: typed "late" in Remarks, pressed the window's cross, pressed "Keep editing", and went on typing " word".
- What he saw: Remarks still says "late". Nothing tells him the letters went nowhere.
- What he should have seen, as the scenario words it: the first letter typed is kept.
- It is not the double tap: one press does the same as two. It is the same at both sizes, whether the question came by the cross or by Escape, and whether it was answered by a press or by Enter (Escape and Enter on the desktop only). Pressing Remarks first, even at once, keeps every letter.
- If the scenario meant "he presses Remarks and types at once", this part is a PASS and F1 is an oddity.
- To repeat: Saber; Inputs, List; open Hex's Duty; press Remarks, type "late"; cross; "Keep editing"; type " word" without pressing anything.
- Pictures: `y3k/Y3k-D-cross-press-1-ask.png`, `y3k/Y3k-D-cross-press-2-typed.png`, `y3k-kp/Y3k-P-cross-twice-2-typed.png`.

## Oddities

- After the Undo of a schedule change made while an input's window stood on Inputs, he is on the schedule with a pop-up over the bar. To Redo he must close the pop-up first, which gives up what he typed.
- His Undo of a holiday carries him to the Leave War, with the OIL list and the Calendar window still up (`y7/Y7-D-3-undone.png`). It works, but the page behind changes under him.

## Lines in steps.txt that look like faults and are not

- `Y2-P-answer-save-280`, "BAD": the machine was slow and the second tap came 592 ms after the first, past the half second, so it was an ordinary press and opened the row.
- `Y1c stay Nomad`, "BAD": a Yes the script had itself lit a step earlier was still lit; nothing new lit.
- `Y1 go`, "BAD": the script expected a single OIL question there; one press alone leads to the list, not to a question.
- `Y6-plain SAVED`, "BAD": the script expected Unavailable; the window showed Ground Programme, and that is what was saved.
- `Y7b nomad-first` and `later-bell`, "BAD" ("credited on 1 of 2"): the saved world was opened with its clock set back a few seconds before its own notice, so the bell showed the two days as two lines. With the clock five minutes later the bell showed one line for both days and both were credited, at both sizes (`y7b-late`).
- `Y8-hol-first`, "BAD": the script pressed "Back" on the question, so the change to a Duty was never saved. Dropped; Y8 was walked as written.
- The ERROR lines are the script's: a control behind a window, or a step asked of the wrong page. Each was run again, except the "OIL?" press over a typed window (`Y1b-oilq`): it opens Hex's question at once with no "Discard and open", so there was nothing to double-tap.

## Not done, and why

- Y6: the Redo straight after the schedule's Undo, with the window still up (above).
- Y2: Close was double-tapped at one gap only (about 70 ms).
- Y4: as Ranger only the window's Save and the next row; he has no holiday list.
- WebKit cannot be driven to drag, so the phone's drags were by finger in Chrome.
- Fit, wrapping and exact looks: left for the PC. Nothing looked cut or out of place in the pictures opened.
- About fifty of the pictures were opened, most of them on contact sheets, every one cited here among them; for the rest the verdicts rest on what the script read off the screen, in `steps.txt`.

Pictures: 757, reduced to 256 colours to keep the folder small, so exact colours are not to be judged from them. Branch: `claude/cloud-walk-536-msq-y`.

END: 10 of 11
