# Live walk, part v1 — job ASTRA-LOOK-BACK-FAULTS

FIND 1 | TODAY | Hunter ; the board of Sat 18 Jul, published, OIL Earn on, Blade alone on the first SPARE row ; tap Blade (on), press the shift's name until everybody earns, tap Blade (off), press the shift's name until it is back to its own rule. Blade and the switch look as published and nobody's OIL has changed, but the heading says "1 pending", the list says "What this day earns changed", and AL1 can be signed and published.

FIND 2 | TODAY | Hunter ; the board, OIL Earn on, a shift with people on SPARE only ; press the shift's name three times. The third note says "SC earns OIL again" while the shift is back at its own rule and both pucks earn nothing.

FIND 3 | TODAY | Saber ; Leave War, Approvals ; press Approve on the first line, then Approve on the line now first, 0.4 to 0.6 s later. The second press does nothing and nothing says so. For the host to weigh: that line had just moved up, so V3's own words do not fail it.

## 1. What was walked

- Commit `47e559079d8483a5d79664af002fabe62526429a`. Bundle `index-D25nVDqj.js`, `index-4axW2z7Y.css`.
- `thinking=high`
- The app's date: in every world the Leave War opened with Wed 15 Jul boxed, and the page's own clock read Wed 15 Jul 2026 10:00, UTC+08:00. In V4 the app's own stamp agreed: "Cinder was deleted from 15 Jul."
- Desktop and "Phone, finger": installed Chrome 159.0.8154.112. Phone: WebKit 26.5.
- Start 28 Dec 2026 01:20 UTC, end about 01:47 UTC.
- Page errors and console errors: none in any final run.

## 2. The scenarios

| No. | Size | Result | Deciding pictures | What was seen |
|---|---|---|---|---|
| V1 | D | PASS | `V1-D-1-DECIDES`, `V1-D-2-DECIDES`, `V1-D-2-heading-DECIDES`, `V1-D-3-DECIDES`, `V1-D-3-war-DECIDES`, `V1-D-4-reload-DECIDES` | After Blade's two taps nothing waited, the four names stood and both pucks were as before. After step 3 both pucks earned nothing, and both cells for 18 Jul were empty, also after a reload. |
| V1 | P | PASS | the same names with `V1-P-` | The same. |
| V2 | D | PASS | `V2-D-pair1-before-DECIDES`, `V2-D-pair1-after-DECIDES`, and so on to pair 4; `V2-D-undo-end-DECIDES` | 12 steps, four pairs of taps: puck, heading and names the same after each pair. 38 Undos brought back every state noted. |
| V2 | P | PASS | `V2-P-pair1-…` to `pair3-…`; `V2-P-undo-end-DECIDES` | 10 steps, three pairs, the same. 29 Undos brought back every state noted. |
| V3 | D | PASS, see FIND 3 | `V3-D-0-list`, `V3-D-a04-DECIDES`, `V3-D-a06-DECIDES`, `V3-D-a05-DECIDES`, `V3-D-b-DECIDES`, `V3-D-c-DECIDES`; the same with `V3up-D-` | Every press on a line that had not moved decided it. A double tap decided one. Refuse, then Approve on the line above, decided both. Pressing down from the top, the next line had just moved up and half the presses did nothing. |
| V3 | P | PASS, see FIND 3 | the same names with `V3-P-` and `V3up-P-` | The same. |
| V4 | D | PASS | `V4-D-06-carried`, `V4-D-07-DECIDES`, `V4-D-08-DECIDES` | Give FO lay exactly where the note's Undo came, and the second press fell on that Undo. The OIL stood: Static FO on 14, 15 and 16 Jul, Cinder FO on 14 Jul. One Undo a second later took it all back. |
| V4 | Phone, finger | PASS | `V4-F-06-carried`, `V4-F-07-DECIDES`, `V4-F-08-DECIDES` | The same. |

V1 was walked at least twice at each size in fresh worlds with the same result. V3 down the list was walked twice on D. V4 was walked twice at each size; in the first try the second press missed the Undo by a little, and in the one kept here it hit it. V2's pairs were walked more than once on D.

**The steps of V2.** 1 shift ON. 2 tap Blade (off). 3 Blade on MAIN too; pair 1, on the SPARE puck. 4 tap Blade (on). 5 Blade off MAIN. 6 shift back to its rule; pair 2. 7 tap Blade (on). 8 Blade on MAIN too. 9 shift ON; pair 3, on the MAIN puck. 10 Blade off MAIN. On D also: 11 tap Blade (off). 12 shift back to its rule; pair 4. The four boxes were signed again before each pair, so that a lost name would show.

## 3. RECORD

**The shift's switch (V1).** It has three places in turn: its own rule, everybody earns, nobody earns. The notes:

| Press | Note | What the switch then was |
|---|---|---|
| from its own rule | "SC earns OIL again" | everybody earns |
| next | "SC earns nobody any OIL" | nobody earns |
| next | "SC earns OIL again" | its own rule: SPARE earns nothing |

No note says "everybody" or "its own rule". Pictures `OWN1-D-0-switch1-DECIDES`, `…switch2-DECIDES`, `…switch3-DECIDES`. The pucks' notes: "Blade earns nothing from SC" and "Blade earns OIL from SC again", the second also the first time Blade was ever switched on.

**V1, step 3.** With the shift ON and both people tapped off, the shift's name stands green while nobody on it earns.

**V3, every press.** Times are from the round's first press.

| Round | Press | The line it fell on | Had it moved? | Decided? |
|---|---|---|---|---|
| D, down, 0.4 s | 0 / 394 ms | Static 8 Jan / Gambit 23 Jan | no / yes, still for 17 ms | yes / **no** |
| D, down, 0.6 s | 0 / 599 ms | Gambit 23 Jan / Ranger 29 Jan | earlier round / yes, still for 241 ms | yes / **no** |
| D, down, four | 0 / 506 / 1018 / 1503 ms | Ranger 29 Jan / Blade 2 Feb / Blade 2 Feb / Blade 3 Feb | earlier round / still 152 ms / still 664 ms / still 109 ms | yes / **no** / yes / **no** |
| P, down, 0.4 s | 0 / 403 ms | Static 8 Jan / Gambit 23 Jan | no / yes, still for 14 ms | yes / **no** |
| P, down, 0.6 s | 0 / 605 ms | Gambit 23 Jan / Ranger 29 Jan | earlier round / yes, still for 140 ms | yes / **no** |
| P, down, four | 0 / 499 / 998 / 1505 ms | Ranger 29 Jan / Blade 2 Feb / Blade 2 Feb / Blade 3 Feb | earlier round / still 13 ms / still 512 ms / still 56 ms | yes / **no** / yes / **no** |
| D, up from the foot: 0.4 s, 0.6 s, four at 0.5 s | eight presses | eight lines | none had moved | all eight |
| P, up: 0.4 s | 0 / 409 ms | Ranger 12–13 Feb / Drifter 10 Feb | neither had moved | both |
| P, up: 0.6 s, then four | six presses | the lines left at the foot of the screen, which moved up as others went | as in the rounds down | 1 of 2, 2 of 4 |
| (b) double tap, four rounds, 147 to 224 ms apart as the page heard it | second press | fell between two lines while they slid | — | one request each time |
| (c) Refuse, then Approve on the line above, 184 or 185 ms after, four rounds | both | the line above did not move | no | both each time |

**V3 (d), the note's Undo.** Pressed 254 to 326 ms after Approve it did nothing, in all four runs, and nothing said so: the note stood on and the request stayed approved. Pressed again about a second later it took the decision back. Pressed 851 to 902 ms after Approve it answered the first time, with "Undid: a decision on a bid". Pictures `V3-D-d0-DECIDES`, `V3-D-d650-DECIDES`, and the same for P. What was decided stood the same after a reload.

**V4.**
- Before the grant Static's three cells were empty. Cinder's 14 Jul showed no OIL, and 15 and 16 Jul were struck through.
- Grant OIL opened with an empty reason and "Give FO", the Duration being Whole day.
- The note: "OIL granted, except to Cinder on 15–16 Jul. Cinder was deleted from 15 Jul."
- After the Undo: "Undid: OIL awards".
- The two presses on Give were heard 226 ms apart on D and 169 ms apart by finger.

## 4. Leads, and "My own paths"

**Own path 1: both on, the shift ON, published; then one tapped twice** (D; `OWN1-D-1-war-DECIDES`, `OWN1-D-2-DECIDES`, `OWN1-D-3-war-DECIDES`).
- Why: V1 ends with two empty cells, which proves little unless the same cells can show OIL.
- Presses: shift's name three times round; Blade on, Piston on, shift ON, sign, publish, read the war; sign, Blade twice, shift back to its rule, sign, Publish AL1, read the war.
- Seen: HO for both on 18 Jul the first time, and HO for both after AL1. Walked twice, the same.

**Own path 2: FIND 1** (D and P, once each, both the same; `OWN2-D-0-published-DECIDES`, `OWN2-D-1-DECIDES`, `OWN2-D-2-list-DECIDES`, and the same for P).
- Why: in V2 step 12 the puck and the switch looked as they had when the day was published, yet "1 pending" stood.
- Seen: the heading reads "1 pending" and the names must be signed again. The list reads "What this day earns changed". AL1 goes out: "Published AL1 · 1 item on Sat only · approved by Anvil". Blade's 18 Jul on the war is empty before and after.
- Only the puck's hover words differ: "this kind of event earns nothing by default" before, "was taken off this event" after.
- No OIL is gained or lost. The cost is an amendment that says earnings changed when they did not. It takes a press of the shift between the two taps, so it is not the plain double tap of V1 and V2.

**Lead A.** With Blade put on or off MAIN between OIL decisions, and OIL Earn opened again, Undo first says "Left OIL Earn without undoing. The next undo would change the day itself." The next Undo often took back "an OIL decision" or "a sign-off", not a change to the day. Hunter; the board; seen throughout V2's Undos on both sizes (`steps.txt`). The states came back right.

**Lead B.** After the note's Undo in V4 the box on the Leave War's heading moved from Wed 15 to Tue 14, the first day of the grant (`V4-D-08-DECIDES`, `V4-F-08-DECIDES`). Someone who takes that box for today would read the wrong day.

**Lead C.** Edit Schedule heads Mon 13 Jul with "Today" while the Leave War boxes Wed 15 (`V1-D-00-date` for the war). It may be the demo's own fixed day.

## 5. Where a control had to be looked for

- Saturday's date is off to the right of Edit Schedule's week at both sizes. Monday's date was pressed instead, then **Sat 18** at the top of the board on D, and **›** five times on P.
- On D, Blade's row on the war was just under the foot of the screen; the wheel brought it up.
- On a phone, 15 and 16 Jul were off to the right of the war's grid; a finger's swipe brought them in.
- On P, the pucks lie under the passing note at the foot until it goes.

## 6. Not looked at, and why

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- In the phone engine a finger's scroll was stood in for by moving the scrolling box, and Blade was carried off MAIN with the mouse, since the driver cannot swipe.
- The names in the four boxes were chosen by the driver, not from an opened list. On every signing: Ace, then Anvil three times.
- V2 on P stopped at ten steps, as the order says. V2 was not reloaded: it ends with everything undone.
- FIND 1 was not tried with a person on MAIN, or on a duty or a Ground item.

## 7. Count

207 pictures. Branch `claude/cloud-walk-623-oil-v1`.

END: 4 of 4
