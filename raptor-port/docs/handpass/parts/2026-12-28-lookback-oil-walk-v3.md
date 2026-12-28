# Cloud walk, job ASTRA-LOOK-BACK-FAULTS, part v3

FIND 1 | TODAY | Saber ; Leave War, the window of one day ; Drifter's 14 Jul holds 2 days, "Recalled", given by "Boss": press the day, Grant OIL, rub the 2 out, rub the reason out, Give FO. Refused with "Give a reason"; the award stays at 2 days
FIND 2 | TODAY | Saber ; Leave War, the window of a drag ; drag two rows over 14 to 16 Jul, Grant OIL, type a reason and 2, then drag two other rows. Both typed boxes are gone and nothing was asked, while the ✕ and Undo both ask "Discard what you typed?" over the same two boxes
FIND 3 | TODAY | Saber ; Leave War, the window of one day ; Sidewinder holds a day on 14 and on 15 Jul: press the 14th, Grant OIL (its button reads "FO · a day"), Pick a range, 15 Jul, Remove. Only the 14th's award goes, the window shuts, and nothing says the 15th's was left
FIND 4 | TODAY | Saber ; Leave War, the window of one day ; Reaper's 14 Jul holds 2 days: press his 16 Jul, Grant OIL, Pick a range, 14 Jul, Give FO. The window is still headed "Thu 16 Jul" and shows nothing of the 2 days there; a second award is added and the 14th holds 3 days

## 1. The build and the machine

- Commit `b104ef1af7304f965d0d604bd51456b0d317abbb`, printed by `git rev-parse HEAD`.
- Bundle `assets/index-Deg_HXPL.js`.
- `thinking=high`
- The app's date: 15 Jul 2026. The page's clock read Wed 15 Jul 2026, 10:00 in every world, the Leave War opened with its marked day on WED 15, and new awards were stamped "Saber · 15 Jul 26".
- Browsers: D and "phone, finger" (F below) Chrome 159.0.8154.112; P the WebKit engine, 26.5.
- Start 03:15 UTC, end 03:31 UTC, 28 Dec 2026.
- No page error and no console error in any world.

## 2. The scenarios

| Scenario | D | P | Deciding pictures | What was seen |
|---|---|---|---|---|
| Z1 | PASS | PASS | `Z1-D-14-a4_rubbed_out-DECIDES.png`, `Z1-D-16-a5_cells-DECIDES.png`, `Z1-D-30-b4_rubbed_out-DECIDES.png`, `Z1-D-32-b5_cells-DECIDES.png`, `Z1-D-39-after_reload-DECIDES.png`; `Z1-P-14-a4_rubbed_out-DECIDES.png`, `Z1-P-17-a5_cells-DECIDES.png`, `Z1-P-31-b4_rubbed_out-DECIDES.png`, `Z1-P-33-b5_cells-DECIDES.png`, `Z1-P-40-after_reload-DECIDES.png` | (a) "Give HO", then "Give FO · 2 days", the same over the range; rubbed out, FO lit and "Give FO"; one day on each of the three, beside the old half on the 14th. (b) rubbed out, HO lit and "Give HO"; half a day on each morning. The same after a reload. Walked by finger in Chrome too (Z1-F), with the same result. |
| Z2 | PASS | PASS (finger, Chrome at 402) | `Z2-D-07-a_the_same_cells_again-DECIDES.png`, `Z2-D-19-b_fourth_drag-DECIDES.png`, `Z2-D-22-b_drag_after_FO-DECIDES.png`, `Z2-D-30-c_the_same_cells_again-DECIDES.png`; the same names with Z2-F | (a) after the second drag Whole day, FO lit, "Give FO", the reason "Night work" still there; Give put FO on all six cells. (b) HO and "Give HO" after the second, third and fourth drags; then FO. (c) a fresh window, Grant OIL not open. The same after a reload. |
| Z3 | **FAIL** | **FAIL** | `Z3-D-35-d_after_Give-DECIDES.png`, `Z3-P-35-d_after_Give-DECIDES.png`; for the parts that held `Z3-D-07-a_opens_on-DECIDES.png`, `Z3-D-23-c_rubbed_out-DECIDES.png`, `Z3-D-31-d_after_X-DECIDES.png` | The failed line is the last: "Given: one day, no reason, given by Boss." Give was refused with "Give a reason" and the award stayed 2 days, "Recalled". Seen twice at each size, in fresh worlds. Everything before it held: it opens on 2, "Recalled", "Boss"; nothing asked in (a), (b), (c); rubbed out, the box stays empty with FO lit; "Discard what you typed?" in (d). |
| Z4 | **FAIL** | **FAIL** | `Z4drag-D-20-3_other_rows-DECIDES.png`, `Z4leave-D-10-1_other_rows-DECIDES.png`, `Z4more-D-32-10_after_Remove-DECIDES.png`, `Z4more-D-12-day_dice_14-DECIDES.png` | Wherever Give gave, the grid held exactly what the button had said. But typed boxes were lost without a word (FIND 2), and two more things came up (FIND 3, FIND 4). Paths in section 4. The one-day window was walked in the phone engine, the drag window by finger in Chrome. |

About FIND 1: with "Half recall" typed as the reason, the same Give went through: "a day of OIL — Half recall, given by Boss", kept after a reload (`Z3-D-42-after_reload-DECIDES.png`). The code asks for a reason on purpose when the award being changed already had one, so the order's line and the app disagree; which is right is not mine to say. A new award needs no reason, and the box reads "why — any reason".

## 3. Records

- One day alone, AM lit before Grant OIL was pressed (Static, 15 Jul): it opened with FO lit and "Give FO", not HO. `Z1-D-27-Grant_OIL_at.png`.
- While a range is picked, the line on the tapped day's own award stays, with no date in it: "half a day of OIL, AM — Sat sim." and **Remove**. `Z1-D-13-a3_range.png`. See FIND 3.
- Refusals, word for word: 0.3 gives "Days come in halves — 1, 1.5, 2 …" (`Z4drag-F-30-5_refused-DECIDES.png`); "1,5", "0" and "-1" each give "Type how many days" (`Z4more-D-16-9_1_5-DECIDES.png`).
- 40 typed: the button read "Give FO · 40 days" and one press gave it, nothing asked (`steps.txt`, the earlier attempt of Z4more-P).
- On the phone, the note "Undid: Ridge’s OIL award" lies over the Give button while it stands. `Z4day-P-43-7_Undo-DECIDES.png`.

## 4. Leads and my own paths

**Leads**

- With "1,5", "0" or "-1" in the box the green button still reads "Give FO", and with 0.3 it reads "Give HO". Pressing it gives nothing and says why, so no OIL goes wrong. D and P.
- After a drag, the picked cells wear no mark on the grid: only the last cell has an outline. The names and dates stand in the window's heading. In the one-day window the picked day is tinted. D and finger. `Z2-D-02-a_first_drag-DECIDES.png`.
- About FIND 2: the app's own tests say that other cells "start clean", so clearing the boxes looks meant. What stands out is that nothing is asked. Dragging the first rows again does not bring the words back. No OIL is given or lost by it.
- About FIND 4: awards on several days add up by rule. Pressing the 14th itself shows the 2 days, and Give then changes that award.

**My own paths** (each in its own row of the grid; Saber)

One-day window, P then D (Z4day, Z4more, Z4leave):

1. Grant OIL, then AM: FO stays lit, "Give FO", and the cell shows FO.
2. The 16th opened, a reason typed, 14 Jul pressed on the calendar: it starts again at the 14th alone, the reason kept; Give put FO on the 14th only.
3. HO pressed, a range, the calendar shut and opened, 2 typed and rubbed out: HO throughout; three HO given.
4. 0.3 refused, then a range: the refusal goes, 0.3 stays; rubbed out, FO; three FO given.
5. A range, AM, Grant OIL, then Whole day: HO stays beside Whole day, "Give HO"; three HO given.
6. 0.5, .5, 01, 1.0, 1,5, 0, -1 and 40 typed and read; .5 given: HO.
7. Undo pressed with the window open and two boxes typed. Phone: the last award was undone and the typing stayed. Desktop: "Discard what you typed?" and nothing was undone.
8. FIND 4, once on D and once on P.
9. The refused amounts pressed, once on D and once on P: nothing given.
10. FIND 3, once on D and once on P. `Z4more-D-30-10_before_Remove-DECIDES.png`, `Z4more-D-32-10_after_Remove-DECIDES.png`.

Drag window, finger and D (Z4drag, Z4leave):

1. Grant OIL, then PM: FO stays lit, "Give FO"; dragged again it is a fresh window; FO given on all six cells.
2. Dragged from the last cell back to the first, 1.5 typed, the same cells dragged forwards: 1.5 kept, "Give FO · 1.5 days".
3. FIND 2, in four fresh worlds: two on D, two by finger.
4. Only the amount typed, then other rows dragged: gone, nothing asked.
5. 0.3 refused, the same cells dragged again: 0.3 kept, the refusal gone.
6. Undo with two boxes typed: "Discard what you typed?"; Keep editing kept both; Give then gave 2 days on each cell.
7. The ✕ with two boxes typed: "Discard what you typed?". `Z4leave-D-07-1_after_X-DECIDES.png`.

## 5. Where I had to look for a control

- **Give, on the phone, with the calendar open on a day that already holds an award:** below the foot of the window. The window has to be swiped up; then it is in sight and works. A real finger did it in Chrome; in the phone engine, which cannot swipe, the script scrolled the window. `Z1-P-15-Give_FO_out_of_sight.png`, `Z1-F-15-Give_FO_out_of_sight.png`.
- **Undo, on the desktop, with the one-day window open:** in sight but behind the window's backdrop, so a press there is a press outside the window.
- **A drag over rows near the foot of the page, on the phone:** the open window covers them, so the same cells cannot be dragged again without closing it. Z2 (c) was first tried there and did not reach the cells (the pictures named `earlier-try2-Z2-F`); it was done again on Reaper and Anvil.
- **Grant OIL on a day that holds one award** reads "FO · a day" instead.

## 6. Not looked at, and why

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere. In the pictures, the hint in the amount box is cut short, and on the phone the drag window's heading wraps.
- The drag window in the phone engine: Z2 names the finger in Chrome for the phone, so that is what was used.
- FIND 3 and FIND 4 were not tried by finger in Chrome, only on the desktop and in the phone engine.
- Two quick taps on Give, Approvals, OIL Earn, the holidays and the deleted person: not in this order's four scenarios.
- Other sign-ins and 149: every scenario names Saber, or anyone.

## 7. The count

- Pictures: 712, in `raptor-port/docs/handpass/cloud-walk/`, cut to 256 colours, none cropped. Those whose names start with `earlier-` are from set-up looks and from attempts done again; they support no verdict.
- Steps: `steps.txt` in the same folder.
- Branch: `claude/cloud-walk-623-oil-v3`.

END: 4 of 4
