# Live walk, second walker: job msq-faults-486 (chat 536, part x)

- Commit walked: `731b1d6e018a985e4b307082ec3eab6aac6a48ad`. Bundle: `index-BSBSaAtN.js`.
- The app showed Mon 13 Jul 2026, 09:00, GMT+08:00, its clock running. One reading started Wed 5 Aug 2026 (B9, the LATE mark) and says so.
- Desktop (D): Chrome for Testing 159.0.8154.112, 1536 x 864. Phone (P): WebKit 26.5 (build 2336), 402 x 874, touch, scale 3.
- Start 22 Dec 2026 23:35 UTC, end of walking 23 Dec 2026 00:23 UTC.
- Real storage throughout, every fixture made by presses. No page error, console error or failed request in any run.
- "SAVED" below = read after a reload. The stored input was read each time, and reopened or looked at on another screen where the line says so.
- A second walker does not sign off.

**Result: one fault, in S24, seen on both sizes. Fifteen of the sixteen have no FAIL. N9 could not be reached.**

## The sixteen

| Scenario | Size | Verdict | What was seen | Picture |
|---|---|---|---|---|
| B33 | D, P | PASS | Undo carried the window to Edit Schedule. "Goes to" stood as put back ("Rejected by a scheduler"), the remark was kept, no amber box. The note named "Goes to" only: the dates he picked were not replaced, stood in the title (16 Jul → 17 Jul) and were what Save saved. Escape asked first. Back to Inputs and Redo: see "Not done" | `b1/B33-4-undone.png`, `b1/B33-5-escape.png`, `h5/pB33-2-landed.png` |
| B1 | D, P | PASS, one difference | Hex only, no box. Saved: Hex on the List, Edit Schedule and in the reopened data; an ordinary weekday duty draws nothing on the Leave War. The window kept the "Several people" layout with 1 picked; the scenario expected the one-person form | `b1/B1-4-undone.png`, `b1/B1-7-sched.png`, `h3/pB1-4-undone.png` |
| B19 | D | PASS by another door | "Take me out" is not offered to an admin who may edit everyone, so Saber was dragged off the Duty row on Edit Schedule with the list up. The Yes went out, the count went back to "3 to answer". After Undo still unlit. Saved with another row answered: this input stayed unanswered | `d2/B19s-1-picked.png`, `d2/B19s-4-dropped.png`, `d2/B19s-5-undone.png` |
| B36 | D, P | PASS | Dental, 145 Sqn and Unavailable all came back when the first kind was picked again, and were saved as drawn. Saved on LL: no title, "To" or "Goes to" left behind, and none came back when the LL was later turned into the first kind. Appointment on D only; saving on LL on D only | `b2/B36-other-back-3back.png`, `b2/B36-attach-back-3back.png`, `b5/B36LL-appt-2list.png`, `b5/B36LL-other-4backlater.png` |
| B42 | D, P | PASS | Nothing typed: Fri 17 Jul only. Hours changed: both days asked, neither ticked. Hours and both answers saved together, one Undo took all back (Undo on D). Back: the hours still in the window, nothing saved | `b4/B42-3-question.png`, `b4/B42-7-question.png`, `c1x/B42s-some.png`, `h3/pB42-4-q.png` |
| B9 | D, P | PASS | "credited on 1 of 2 non-working days" with "Change…", "Not answered yet: 17 Jul" with "Answer…". Fri only asked. No saved for Fri, Sat still Yes, Sat's signed name still Ace (D). LATE: read on an input filed in time and answered after its deadline (5 Aug): no LATE mark before or after | `b3/B9-1b-lines.png`, `b3/B9-3-question.png`, `b3/B9-7-sched.png`, `g5/B9late-after.png`, `h1/pB9-1-open.png` |
| B27 | D, P | PASS | "Undid: swapping Hex for Cinder. This input is for Hex again, not Ace." The kind and remark he typed stayed and were saved under Hex | `b3/B27-4-undone.png`, `h3/pB27-3-undone.png` |
| B41 | D, P | PASS | The bell asked about X's typing first. Keep editing: X intact, no question then or at the next open. Discard and open: the other input, Fri only. X's OIL untouched. Second line answered from the List: a press outside closes the card first; that answer went to its own input, and the bell then asked about the right remaining one (D) | `b4/B41-2-asks.png`, `b4/B41-7-other.png`, `c1x/B41c-2-otherdoor.png`, `c1x/B41c-5-next.png`, `h3/pB41-3.png` |
| B22 | D, P | PASS | Ace in a dotted box with the promised words. ✕: not signed. Later: signed, answer open. Next box with Yes and Save: name and answer both saved. Week changed behind the list (D): the name and its promise went, nobody was signed | `b3/B22-1-list.png`, `c1/B22-6-saved.png`, `b3/B22w-1-week.png`, `h4/pB22-1-list.png` |
| B38 | D, P | PASS | Reopened on the saved letters and hours. After the change: counts match (OFT 1, AMT 1), the dropped man gone from the calendar and crew list. A man SANS from 23 Jul, run from 22 Jul: "Saved Thu 23 – Fri 24 Jul. Wed 22 Jul was left out because Ghost is SANS from Thu 23 Jul." (this last and the crew list on D) | `d1/B38-3-reopen.png`, `d1/B38-7-crew.png`, `e4/B38e-posted-3-saved.png`, `h5/pB38-2-cal.png` |
| S24 | D, P | **FAIL** (second half) | First half PASS (D): an independent No stood after the list was saved. Holiday shortened and restored: the dropped day did not regain its answer, but its row still shows Yes lit. See F1 | `b5/S24-4-list.png`, `e1/S24c-undo-2-front.png`, `h3/pS24r-2-redo.png` |
| S31 | D, P (Undo only) | PASS | Undo and Redo pressed on Inputs both carried the window to the schedule; pop-up, note and saved input agreed. The schedule's own pair and the Board's own pair, pressed separately, worked. Neither can be pressed while a pop-up is up: its shade covers them | `c2/S31-3-landed.png`, `c2x/S31r-2-landed.png`, `d2/S31k-4-board.png`, `h5/pS31-2-landed.png` |
| S36 | D, P (one date) | PASS | Range 21–23 Jul stood in the pop-up's title and was saved. One date picked halfway: the title said 21 Jul and that was saved | `c2/S36-2-landed.png`, `c2/S36-4-reopened.png`, `c2/S36h-2-landed.png` |
| N2 | D, P (tick, title, end) | PASS | Title, hours, start, end, remark, tick off and on, who, "Goes to", "To", Fly, OFT, AMT: ✕ asked every time; each change and each change back was there after the reload | `c3x/N2-a-title-change-x.png`, `e3x/N2c-on.png`, `d1/N2s-Fly-on.png`, `h4/pN2-tickon-x.png` |
| N9 | D | NOT REACHABLE | (a), (b), (c): with the question up its shade covers Undo. A press at Undo's place closes the question and undoes nothing; Ctrl+Z does nothing. No answer was saved in any of the three | `d3/N9a-ctrlz.png`, `d3/N9a-press.png`, `d3/N9b-press.png`, `d3/N9c-press.png` |
| N10 | D, P (part) | PASS | Every question that came up was saved at the first press; "That input changed…" never appeared. Which door for whom is listed below | `e2/N10-one-1new-q.png`, `e2y/N10-w1-10bell-q.png`, `h4/pN10-handover.png` |

**N10, door by door**

| Door | Admin, one man | Admin, two people | Member (Ranger) |
|---|---|---|---|
| New input | saved | saved | saved |
| Edit onto a Saturday | saved | saved | saved |
| "OIL?" on the List | saved | saved | not tried |
| "OIL" on the List | saved | no such button (R1) | saved |
| "Answer…" | saved | saved | not tried |
| "Change…" | saved | saved | saved |
| Calendar drag | saved | saved | saved |
| Accept | saved | saved | not his to press |
| Hand-over | saved | one of the two swapped: no question asked, the answer carried on (X1) | not tried |
| Bell | not tried | not tried | saved for his own; a shared input is not asked at a member's bell |

On the phone: new, "Change…", hand-over (one man) and edit onto a Saturday (two people), all saved at the first press.

## Record only: the owner's to decide

- **R1.** Once every day is answered, the List has no OIL button on an input of several people. The answer is changed by "Change…" in its window. `f1/R1-list.png`
- **R2.** Only when the drag touches what he had changed. A date picked, then the bar dragged: the "Changed while this window was open" box comes. Only a remark typed: no box, the window follows the new date and keeps the remark. `g4/R2b-1.png`, `f1/R2-3-dragged-typed.png`
- **R3.** A date and a kind he had picked are replaced when his Undo changes those same parts, and the note says "Your changes to Type and Dates were replaced." When the Undo changes only the hours, both stay and are saved. `f1/R3-1-undone.png`, `f1/R3-2-hours-undone.png`
- **R4.** The remark he typed stays when Undo puts another man back, and is saved. `b3/B27-4-undone.png`
- **R5.** A man just added (Ace) stayed, one taken off (Hex) stayed off, and the one the Undo removed (Dash) left: "Undid: Duty for 3 people. Dash is off this input." One man before and one after: the man picked in his place was replaced by the one put back. `f1/R5-2-undone.png`, `f1/R5b-1-undone.png`

## Orders of my own

- **X1. A man joining an input already answered** (D). RECORD. Swapped in for one of two, added to two, or added to one: no question, and the standing Yes or No covers him. Handing a one-man input over asks. The OIL page says a joiner follows the standing answer. `g4/X1-yes-2swap.png`, `g4/X1-no-2add.png`
- **X2. A window carried to the schedule, saved into the next week** (D). The row is drawn on Tue 21 Jul with its "till 23 Jul". The check for a leftover on the 13 Jul week found one row, but the page keeps other weeks drawn beside it and I did not settle which week that row belonged to: NOT SETTLED. The stored input is one, 21–23 Jul. `g1/X2-week.png`
- **X3. A Saturday duty answered Yes, saved as LL, then a duty again** (D). PASS. The old Yes does not come back; it is asked afresh. `g1/X3-1-duty-again.png`
- **X4. Logout with a name held and a Yes picked** (D). RECORD. No question at Logout. The next admin sees no list, nobody signed, nothing answered. `g2/X4-1-held.png`, `g2/X4-3-next.png`
- **X5. The squadron switched with a name held and a Yes picked** (D). RECORD. The list closes without a word and the pick is dropped. Nothing signed or answered in either squadron. ✕ on the list drops a pick the same way. `g2/X5-2-149.png`, `g5/X5x-x.png`
- **X6. The hours changed through the input while its Yes is picked in the list** (D). PASS. Answered through the input, it left the list; after Undo it came back unlit. `g3/X6-3-answered.png`, `g3/X6-4-undone.png`
- **X7. ALL AVAIL put in and taken out on an Other under Unavailable** (D). PASS. "Goes to" went away, came back as Unavailable, and was saved so. `g3/X7-2-out.png`

## FAIL

### F1 (S24). A Yes stays lit for two days, and Save records only one

- **What a person did.** With the day's OIL list open and Yes picked for a two-day duty, he shortened the holiday to its first day, then put it back.
- **What he saw.** Hex's row, "till 17 Jul", still shows **Yes · FO** lit, as if answered. The heading above says "3 to answer", so the list contradicts itself. Save says "OIL answered for 1 input" and closes.
- **What was saved.** Yes for Thu 16 Jul only. Fri 17 Jul is unanswered: the List still shows "OIL?" and the window says "credited on 1 of 2 non-working days" and "Not answered yet: 17 Jul".
- **What he should have seen.** The row unlit, or some sign that Friday is still to be answered. Nothing false is written, but he believes the duty is done.
- **How sure.** Five fresh worlds, every time: the holiday restored in its own window (three times), by his Undo (once), and on the phone by Undo then Redo (once). It is the app, not the script. Pressing the lit Yes again makes the count right ("1 of 3 answered"); nothing tells him to.
- **Pictures.** `d2/S24b-3-short.png`, `d2/S24b-4-restored.png`, `e1/S24c-undo-2-front.png`, `e1/S24c-undo-5-window.png`, `e1/S24c-press-3.png`, `h3/pS24r-2-redo.png`
- **Steps.**
  1. Saber. Inputs, List, "+ Input": Hex, Duty, 08:00–18:00, 16–17 Jul 2026, Add.
  2. Gear, "Calendar…", Holidays, "+ Add": Founders Day, public holiday, 16 Jul, Save. On the OIL list press Later.
  3. Press Founders Day, pick 16 then 17 Jul, Save. The list opens for Thu 16 – Fri 17 Jul.
  4. On Hex's row press Yes · FO. "1 of 3 answered".
  5. Press Undo, then Redo. (Or change the holiday to 16 Jul only, then back to 16–17.)
  6. Hex's Yes is lit, the heading says "3 to answer". Press Save, then open Hex's duty.

## Oddities, not called faults

1. **The "Changed while this window was open" box can be out of sight.** After he scrolls down to pick a date, the box appears above what he can see. Save then says "Choose which to keep first" and does not bring the box into view; it stayed hidden above. He has to scroll up to find it. `i1/R2c-1-dragged.png`, `i1/R2c-2-save.png`, `i1/R2c-3-box.png`
2. **On Inputs the title keeps the saved dates while others are picked.** Title "Hex · 15 Jul" with 21–23 Jul picked in the calendar below. The promise says the title's dates are the days Save will write; the pop-up on the schedule does this, the Inputs window does not. For the host to judge against the ruling. `c2/S36-1-dates.png`
3. **Undo of a holiday made on Inputs moves him to the Leave War**, with the Calendar window still up. `e1/S24c-undo-2-front.png`
4. **A man added to an input answered No**: no note was seen saying he is not counted. Tried through the input's window only, not on the schedule. `g5/X1note-1.png`
5. **Some saves say nothing.** On Inputs a saved edit often closes the window with no note; the same Save on the schedule says "Input updated". `b1/B1-5-saved.png`, `b1/B33-7-saved.png`
6. **On a phone the input window covers Undo and the bell.** B1, B27, B33, B41, B42 and S31 were possible there only after dragging the window down by its grip. `h1/pB1-2-window.png`, `h3/pB1-2-moved.png`

## Not done, and why

- **B33, the last line** (back to Inputs and Redo): the pop-up's shade covers the page links, and once he saved, Redo was greyed. Redo carried from Inputs was walked in S31 instead.
- **B19 on the phone**, and by "Take me out": a finger drag was not tried, and an admin is not offered that button.
- **N9 on the phone**: not tried, since no press reached it on the desktop.
- **Phone, left out for time**: B9's signed name; B22 with the week changed; B38's crew list and SANS date; B41's second waiting line; S24's first half; S31 by Redo; S36's full range; N2 for hours, start, remark, who, "Goes to", "To" and the SANS letters; the other doors of N10; every order of my own.
- **The mixed answer as the brief builds it** (a timed duty over 16–18 July, Saturday signed), and the Personal, cancelled and information-only inputs: not made. The worlds used were FRI-OPEN, a shared duty and a two-day duty.
- **Fit, wrapping and exact looks**: left for the PC, as told. Nothing looked broken.

## What is here

- `steps.txt`: every script as run, then every run's log. A log keeps only its script's last run; for the few scripts run twice, the earlier readings are in this report but not in the logs.
- 402 pictures, in a folder per run. They were saved again with 256 colours to keep the public project small; sizes and words are unchanged. Pictures of a few early runs were overwritten when part of a script was run again; those the report needs were taken afresh (`c1x`, `c2x`, `c3x`, `e3x`). Pictures ending `-ERROR` are where my own script went wrong.
- Branch: `claude/cloud-walk-536-msq-x`

END: 15 of 16 and your own (N9 not reachable; 7 of my own)
