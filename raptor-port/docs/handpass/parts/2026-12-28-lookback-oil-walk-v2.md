# Cloud walk v2: OIL (ASTRA-LOOK-BACK-FAULTS, part v2)

## 1. What was walked

- Commit `47e559079d8483a5d79664af002fabe62526429a`; bundle `index-D25nVDqj.js`.
- The app's own date: Wed 15 Jul 2026 (the war's today box on WED 15; awards stamped "Saber · 15 Jul 26"). Page clock 10:00, zone UTC+08:00.
- Browsers: Chrome 159.0.8154.112 (D, and F = phone size with a finger); WebKit 26.5 (P).
- `thinking=high`
- Start 01:20 UTC, end 01:40 UTC, 28 Dec 2026.
- No page error and no console error in any of these runs.

## 2. The scenarios

| Scenario | D | P | Deciding picture | What was seen |
|---|---|---|---|---|
| X1 | PASS | PASS | `X1-D-a-before-give-DECIDES`, `X1-D-a-cells-DECIDES`, `X1-P-a-before-give-DECIDES`, `X1-P-a-cells-DECIDES`, `X1-P-b-closed-DECIDES` | (a) "All 3 days" and AM lit, HO lit, button "Give HO", both boxes empty. Static got HO on 14, 15 and 16 Jul; each day's window says "half a day, AM". The same after a reload. (b) "Give FO" with all 3 days, with Wed 15 alone, with all 3 again, and after PM. Closing asked nothing; Drifter got nothing. |
| X2 | PASS | PASS | `X2-D-range-DECIDES`, `X2-D-given-14-DECIDES`, `X2-P-one-day-DECIDES`, `X2-P-back-one-day-DECIDES`, `X2-P-given-14-DECIDES` | One day: "Sat sim", "Boss". Range: both empty. "Recalled" stayed through both changes; "Boss" came back only for the one day. 14 Jul holds two awards (Sat sim, Boss; Recalled, "Not given"); 15 and 16 Jul one each (Recalled, "Not given"). The same after a reload. Also walked with a finger (F): the same. |
| X3 | PASS | PASS (finger, F) | `X3-D-a-after-second-DECIDES`, `X3-D-b-after-second-DECIDES`, `X3-D-c-after-second-DECIDES`, and the same three as `X3-F-…` | After the same cells again: (a) Whole day, FO lit, "Give FO", "Range day" still there. (b) HO still lit, "Give HO", "Range day" still there. (c) 1.5 still there, "Give FO · 1.5 days". What was given in (a) and (b) matched the button, and stood after a reload. |
| X4 | – | **FAIL** | `SW-P-0-start`, `SW-P-60-DECIDES`; held: `X4-P-earn-earn-DECIDES`, `X4-P-give-drag-DECIDES` | **Failed line: the day's "No OIL earned" switch.** Two quick taps leave it ON, so nobody on that day earns (FIND 1). Pucks and every Give I tried held. |

### X4, everything tried

On Sat 18 Jul with a DUTY item 09:00 to 13:00 holding Blade and Anvil, beside Fable's duty. Taps were about 0.2 s apart.

| Tried | Result |
|---|---|
| Two quick taps on Blade, from earning | Still earning |
| One tap on Blade, then two quick taps | Still not earning, as the one tap left it |
| Anvil, Blade, Blade, all quick | Only Anvil changed |
| Blade then Anvil, quick | Both changed, as asked |
| Three quick taps on Blade | One change |
| These pucks after a reload | As last left: Blade "—", Anvil HO, Fable FO |
| Two quick taps on "No OIL earned" | **Stayed ON** |
| Give twice, one day (Rune, 14 Jul) | One FO |
| Give three times, one day (Rune, 16 Jul) | One HO; one Undo took it away ("Undid: Rune’s OIL award") |
| Give twice, two people over two days | One FO in each of the four cells, also after a reload |

## 3. Records

- **X3 (c), last step (other cells dragged):** nothing was asked and nothing kept. The window simply became "Piston, Ranger 14–16 Jul · 3 days", with Grant OIL folded again; 1.5 was gone. No note. D and F alike: `X3-D-c-other-cells-DECIDES`, `X3-F-c-other-cells-DECIDES`. Followed further in FIND 2.

## 4. Leads and my own paths

**FIND 1. The day's OIL switch moves away from the finger (phone).**
Why: X4. On Sat 18 Jul as the demo has it, two taps on "No OIL earned". The first turns it on. The day's one warning goes with it, so the green line "No conflicts flagged for this day ✓" appears above, and the switch drops 26 px. The second tap lands on empty board. The switch stays on, Fable's FO becomes "—", and the note says "Nothing on this day earns OIL, including anything added later". Seen in every try: twice at 0.2 s, once at about 0.4 s and once at about 0.8 s, in both P and F, and in two more worlds of X4. Turning it off again takes one tap at its new place. On D the switch does not move and two clicks leave it off, four of four. I saw it only on a day whose one warning went away with the switch; a day whose warnings stay was not tried. Pictures: `SW-P-0-start`, `SW-P-60-DECIDES`, `SW-F-60-DECIDES`, `SW-D-60-DECIDES`.

**FIND 2. Dragging other cells throws away typed words without asking.**
Why: X3 (c)'s last step. Reaper and Anvil, 14 to 16 Jul, Grant OIL, reason "Range day", given by "Boss". The window's ✕ asks "Discard what you typed? Selected days", Discard / Keep editing. Dragging Piston's and Ranger's cells instead asks nothing; the window changes to them and its boxes are empty. No OIL is given or lost, only the typing. Three of three worlds (D twice, F once). Pictures: `OWN-D-typed-drag-2-DECIDES` (✕ asks), `OWN-D-lost2-other-cells-DECIDES`, `OWN-F-lost-boxes-DECIDES`. With one box typed, neither window asks at its ✕ (`OWN-D-typed-one-day-1-DECIDES`, `OWN-D-typed-drag-1-DECIDES`).

**FIND 3. Approvals: a quick second Approve lower down is not counted, and nothing says so.**
Why: the order says two quick decisions on two lines both count. Approve the first line, then within about 0.7 s press Approve on a line below it, where it now stands. Only the first is decided. The second press sits on its button and is ignored; the line stays in the list and the note names only the first. Seen at about 0.3 s (P and D), 0.5 s (P and F) and 0.6 to 0.7 s (P and F). At about 1.05 s both count (P and F). Lower line first, then the upper one, which does not move: both count, at 0.25 s (once, P). The code holds off presses on a line for 600 ms after it moves, so this looks meant to stop a press on the wrong line; the person is not told. Nobody was wrongly approved: two quick taps at one place decided one line only. Pictures: `OWN-P-approve1-3-after-DECIDES`, `OWN-D-approve-3-after-DECIDES`, `APPR-P-up-3-after-DECIDES`, `X4-P-appr-same-place-DECIDES`.

**Smaller leads, not counted as faults:**
- **PM lit beside "Give FO".** Rune 14 Jul, Grant OIL, then PM: the button stays "Give FO", and Give gives a whole day. X1 (b) expects "Give FO" each time, so this passes. But AM pressed *before* Grant OIL gives half a day, so the order of the presses decides, and a person who presses PM last may not notice. Once, D: `OWN-D-pm-pm-before-DECIDES`, `OWN-D-pm-pm-after-DECIDES`.
- **The window's heading with a range picked.** In X2 the range button says "14 Jul 26 – 16 Jul 26", but the heading still says "Rune Tue 14 Jul". In X1 the heading does follow, "14–16 Jul". D, P and F: `X2-P-range-again-DECIDES`.
- **The box round today's date after an Undo.** After undoing Rune's 16 Jul award, the box in the heading row stood on THU 16 instead of WED 15 until a reload. Once, P: `X4-P-give-3-undo-b`, `X4-P-give-reload-DECIDES`.

**At-once against settled pictures:** the only thing the first pictures alone show is the "Saving…" note at the top right, and the passing note changing its words on the board. After the two taps at one place on Approvals, the list was also still closing up.

## 5. Where I had to look for a control

- **Give, on a phone, with a range's calendar open (X2):** below the window's lower edge, only its top showing. Folding the calendar with the range button brings it up (P); so does a finger's swipe inside the window (F). Pictures `try1-X2-P-stuck-13-give`, `X2-P-fold-b`, `X2-F-window-swiped`.
- **Static's, Rune's and Drifter's rows, and 14 to 16 Jul on a phone:** off screen when JUL opens; reached by wheel (D) and finger (F).
- **Saturday, Edit Schedule:** off to the right; reached from Monday's board, by › on a phone and by its day tab on a desktop.
- **+ ADD for a second person on a phone:** the AIRCREW list folds away after each pick, and the free part of the cell is to the right of the first puck.
- **In P the grid, the board and the page were moved by script,** because that engine cannot be swiped. Each time is in `steps.txt`.

## 6. Not looked at, and why

- X3 in the phone engine: the order asks for a finger in Chrome.
- X4 at desktop size: it is a phone scenario. Only the day's switch was compared there.
- Two quick taps on an ALL or ALL AVAIL puck, on an item's own switch, on a published day, and Save pressed twice in the OIL tab: no time left.
- The three smaller leads were not repeated in a second fresh world, except the heading.
- Fit and wrapping: NOT DONE, judged elsewhere. In passing: on the phone "other: 1.5, 2…" is cut in its box, and the drag window's heading takes two lines.
- "STOPPED: cannot press OIL" at the end of both X1 runs in `steps.txt` is an extra look at the OIL tab I had added after the scenario's last step. My script did not scroll up to it. It is no part of X1.
- `try1-`, `try2-` and `look-` pictures are earlier tries and first looks, kept apart from the runs judged above. Their stops were my script's: a press aimed below the window's edge, at a folded list, or at Saturday off screen.

## 7. Count

553 pictures, on branch `claude/cloud-walk-623-oil-v2`.

FINDS:

FIND 1 | TODAY | Saber ; Edit Schedule's board on a phone, Sat 18 Jul ; OIL Earn, then "No OIL earned" twice quickly at the same place

FIND 2 | TODAY | Saber ; the Leave War grid ; drag Reaper's and Anvil's 14 to 16 Jul, Grant OIL, type a reason and a giver, then drag Piston's and Ranger's 14 to 16 Jul

FIND 3 | TODAY | Saber ; Leave War, Approvals ; Approve on the first line, then within about 0.7 s Approve on a line below it

END: 4 of 4
