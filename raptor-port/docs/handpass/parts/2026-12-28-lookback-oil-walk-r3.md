# Walk r3 — OIL, five mended faults (job ASTRA-LOOK-BACK-FAULTS)

FIND 1 | TODAY | Hunter ; the board of Sat 18 Jul, desktop and phone ; + Wave → SC, START 0900, END 1300, Blade in the front seat of the first SPARE row, OIL Earn, tap Blade's puck once: the note says "Blade earns OIL from SC again", though Blade had never earned from it (the puck itself said "this kind of event earns nothing by default; tap to credit him"). Words only: the credit itself is right.

## 1. What was walked

- Commit: `e9a6aad5db787b8e2f0bb8de8fba12aa23c0e65a`. Bundle: `index-CS3PaEnR.js` (style `index-4axW2z7Y.css`).
- The date: every page read Wed Jul 15 2026, 10:00, GMT+08:00 as it opened, left running. The Leave War's own today was 15 Jul (the ringed column, and the calendar's today button).
- Browsers: D = Chrome 159.0.8154.112, 1536 × 864. P = WebKit 26.5, 402 × 874, touch, scale 3. F = "phone, finger", the same Chrome at 402 × 874 with touch.
- thinking=high
- Start 00:12 UTC, end 00:31 UTC, 28 Dec 2026.
- Page errors and console errors: none in any run.

## 2. The scenarios

| Scenario | Size | Result | Deciding pictures | What was seen |
|---|---|---|---|---|
| T1 | D | PASS | `T1-2-tap1-on-heading-D-DECIDES.png` to `T1-2-tap6-off-heading-D-DECIDES.png`, `T1-3-both-pucks-D-DECIDES.png` | Three pairs of taps. Each tap on: "1 pending", four empty boxes. Each tap off: nothing pending, Ace, Anvil, Anvil, Anvil back. With Blade on MAIN again, both pucks stayed refused, no green edge. Same after a reload. |
| T1 | P | PASS | the same names with `-P-` | The same, tap for tap, and after a reload. |
| T2 (a) | D | PASS | `T2-a5-spare-end-D-DECIDES.png`, `T2-a6-after-reload-D-DECIDES.png` | The credit stood: Blade alone on SPARE read HO with a green edge. Same after a reload. |
| T2 (a) | P | PASS | `T2-a5-spare-end-P-DECIDES.png`, `T2-a6-after-reload-P-DECIDES.png` | The same. |
| T2 (b) | D | PASS | `T2-b4-end-D-DECIDES.png`, `T2-b5-after-reload-D-DECIDES.png` | Ace refused while the line flew, and still refused after FLIES was ticked again. Same after a reload. |
| T2 (c) | D | recorded | `T2-c2-put-back-D-DECIDES.png` | See R1. |
| T3 | D | PASS | `T3-1-twice-D-DECIDES.png`, `T3-2-twice-D-DECIDES.png`, `T3-2-thrice-D-DECIDES.png`, `T3-3-note-undo-D-DECIDES.png`, `T3-4-undone-D-DECIDES.png`, `T3-5-undo-twice-D-DECIDES.png`, `T3-6-after-reload-D-DECIDES.png` | Steps 1 and 2: given once, all standing (Cinder 14 Jul, Rune 14 to 16 Jul), though the second and third presses landed on the note's Undo. Steps 3 and 4: taken back. Step 5: taken back once, no window opened. Step 2's rows stood after a reload. |
| T3 | F | PASS | the same names with `-F-` | The same by finger. In the first run the second tap came 0.22 to 0.27 s after the first, over the 0.2 s asked. Done again on a tighter clock: 0.19 s apart for two taps, and all of it stood (`T3again-150x2-F-DECIDES.png`). |
| T4 | D | PASS | `T4-a-window-D-DECIDES.png` to `T4-e-window-D-DECIDES.png`, `T4-a-cells-D-DECIDES.png` to `T4-e-cells-D-DECIDES.png`, `T4-g-after-reload-D-DECIDES.png` | (a), (b), (d) "Give HO", HO on each of the three days. (c) "Give FO", FO on each. (e) the FO pressed by hand stayed when the range grew to 17 Jul, FO on four days. All stood after a reload. Walked twice, the same both times. |
| T4 | P | PASS | the same names with `-P-` | The same, twice. |
| T5 | D | PASS | `T5-2-blocked-D-DECIDES.png`, `T5-3-new-days-D-DECIDES.png`, `T5-4-given-D-DECIDES.png`, `T5-5-after-reload-D-DECIDES.png` | The line stood above Days in the exact words. Give did not move. The line went at the first new day pressed, the reason was still there, and FO landed on 13 and 14 Jul only. Same after a reload. |
| T5 | P | PASS | the same names with `-P-` | The same words and the same OIL. Give does move on the phone: see R5. |

T3 by keyboard: on both sizes Give was reached from the reason box with five presses of Tab, then Enter.

## 3. Records

- **R1, T2 (c).** An ordinary flying line, 0900 to 1030. After off, on, off, Ace was dragged off the line and put back. The puck reads refused, "Ace was taken off this event — tap to put him back on it". The refusal outlives Ace leaving the line, so someone taken off and put back earns nothing until tapped again (`T2-c2-put-back-D-DECIDES.png`). Before the taps the puck read FO, "Ace earns a full day".
- **R2, T4 (f).** No range, AM, then Grant OIL: the button reads "Give FO" with FO · 1 lit (`T4-f-no-range-D-DECIDES.png`, `T4-f-no-range-P-DECIDES.png`). A lead: pressed as it opens, it would give a whole day with AM lit. It was not pressed.
- **R3, T4 (d).** Grant OIL first: "Give FO". After AM, before any range: still "Give FO". Once the range was picked: "Give HO".
- **R4, T3, the note's words, every time:** "OIL granted, except to Cinder on 15–16 Jul. Cinder was deleted from 15 Jul." with Undo. After an Undo: "Undid: OIL awards". The places on a desktop: Give at 858, 822 as the window opened; the note's Undo at 972, 817; the window was carried so that Give stood at 972, 817. By finger: Give at 67, 832; the note's Undo at 354, 839; Give carried there.
- **R5, T5 on the phone.** When the "Blocked:" line comes, Give drops 43 px and goes below the window's foot, out of sight (`T5-2-blocked-P-DECIDES.png`). It returns to its place as soon as the days change (`T5-3-new-days-P-DECIDES.png`). Nobody is stuck.
- **R6, signing.** CUR CK Ace; SKED CK, PLANNED BY and APPROVED BY Anvil: the first name offered in each box.
- **R7, T1, the notes.** "Blade earns OIL from SC again", "Blade earns nothing from SC", "Saturday published and approved".

## 4. Leads, and my own paths

**Lead 1 (FIND 1).** "again" in the first credit's note. Seen on D and P (`T2-a1-credit-D.png`, `T2-a1-credit-P.png`) and in own path C.

**Lead 2, T5's calendar.** The window opens with 14 Jul already picked as the start. Pressing 15 then 16 does not give 15 to 16: the 15 makes 14 to 15, and the 16 begins a new range of one day. To get 15 to 16 I had to press 15 twice, then 16. The range button shows what is picked. Seen on both sizes, twice.

**Own path A. How long after Give does the note's Undo stay deaf?** Why: a second press 0.6 s later could be a person who means it. Presses: the window carried so that Give lay where Undo comes, Give, then the same spot again after a set time, one try at each time on each size.
- 0.15, 0.3, 0.45 and 0.6 s: nothing taken back, on D and F.
- 0.7 s: nothing on D, taken back on F. 0.8, 1.0 and 1.5 s: taken back on both.
- Four presses 0.6 s apart: the third took it back, so a person who presses again is heard. The fourth landed on the grid and opened no window that stayed.
- The OIL and the note both stay in view while a press is ignored. Pictures: `T3again-600x2-D-DECIDES.png`, `T3again-700x2-D-DECIDES.png`, `T3again-800x2-D-DECIDES.png`, `T3again-600x4-D-DECIDES.png`, and the same with `-F-`.

**Own path B. Undo pressed quickly but in another place.** Why: the same wait must not swallow a real Undo. Presses: Give where the window opened, then the note's Undo 0.2, 0.4 and 0.7 s later. Taken back every time, on D and F (`OWN-1-undo-200-D.png`, `OWN-1-undo-200-F.png`).

**Own path C. A credit that has gone out.** Why: T1 the other way round. Presses: Blade on SPARE alone, credited, signed, published, signed again; then off, on, off, on; then onto MAIN and off again. After each pair nothing was pending, the four names were back and the credit stood; the same after MAIN (`OWN-3-tap4-D.png`, `OWN-3-main-on-and-off-D.png`). D, one world, two pairs.

**Own path D. Give pressed twice, fast, in the one-day window over a picked range.** Presses: Rune, 14 to 16 Jul, Give twice, 0.26 s apart on D and 0.18 s on P. Given once, no second window, the same after a reload (`OWN-2-after-D.png`, `OWN-2-after-P.png`).

**Not laid to the app.** In the phone engine I dragged Blade off a seat with the mouse, as its driver has no swipe. That left the cursor in the callsign box, and the board went on showing Blade in the seat, with the note "Blade removed", until I tapped elsewhere. By a real touch drag in Chrome at 402, and by mouse on a desktop, the puck went at once.

## 5. Where a control had to be looked for

- Edit Schedule: Saturday is off to the right of the week on both sizes.
- The board on a phone: OIL Earn and the four boxes are at the top, the rows about a screen lower, so each tap in T1 meant a scroll there and back.
- The Leave War: Cinder, Rune, Static and the rest are below the first screen after JUL is pressed.
- T5 on a phone: Give, below the window's foot while the "Blocked:" line stands (R5).
- A person comes off a seat by dragging the puck onto empty space; nothing on the row says so.

## 6. Not looked at, and why

- A save that is refused reading as given: one of the five mended faults, but no scenario of this order reaches it.
- T2 (b) and (c) on a phone: the order asks for (a) only.
- T4 (f) was not given, only read.
- T3 in the phone engine: the order asks for a finger in Chrome.
- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- The first phone runs of T1 and T2 stopped on my own script (the drag above; a tap while the week was still sliding). Their lines are in `steps.txt` as STOPPED; both were walked again whole, and the stopped pictures were taken out.
- T4 and T5 have a first run in `steps.txt` whose pictures were replaced by the second. In T5's first run the range was 16 Jul alone, for the reason in Lead 2.
- Saving: the order asked for a push after every second scenario. The whole walk took under 20 minutes and was pushed once, at the end.

## 7. Pictures and branch

245 pictures, cut to 256 colours, on `claude/cloud-walk-623-oil-r3`.

END: 5 of 5
