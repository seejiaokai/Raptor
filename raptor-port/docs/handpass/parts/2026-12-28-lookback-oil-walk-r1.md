# Walk r1: the OIL re-walk, scenarios R1 to R6

FINDS:

`FIND 1 | TODAY | Hunter ; the board of Sat 18 Jul, OIL Earn ; + Wave, SC, START 0900, END 1300, Blade in the front seat of the first SPARE row only, OIL Earn on, one tap on Blade's puck. The note says "Blade earns OIL from SC again", though Blade had never earned from it. Words only: the HO itself is right.`

## 1. The build and the browsers

- Commit: `e956fbbeeddb8f14ccfb95fe03c8889726a5c698`. Bundle: `index-DBZIoyqk.js`.
- The app's date: Wed 15 Jul 2026. The Leave War opened on Wed 15 with its blue box round it (`R1D-0-date.png`, `R1P-0-date.png`), and new records were stamped "Saber · Wed 15 Jul, 10:00". The schedule calls Mon 13 Jul "Today" (see Leads, 5).
- D: Chrome 159.0.8154.112, 1536 × 864. P: WebKit 26.5, 402 × 874, touch, scale 3. Phone, finger: the same Chrome at 402 × 874 with touch.
- thinking=high
- Start 21:47 UTC, 27 Dec 2026. Last run ended 22:09 UTC.
- No page error and no console error in any world.

## 2. The scenarios

| No. | D | P | Deciding pictures | What was seen |
|---|---|---|---|---|
| R1 | PASS | PASS | `R1D-1a-DECIDES`, `R1D-3a-DECIDES`, `R1D-4-DECIDES`; the same names with `R1P` | Step 1: unlit, then HO. Both pucks went off and on together at every tap, read at once and settled, and through six quick taps. With Blade off MAIN, SPARE still wore HO. Step 5 went off, on, off, then HO on both. The last state was unchanged after a reload. |
| R2 | PASS | PASS | `R2aD-3-off-head-DECIDES`, `R2aD-4-on-head-DECIDES`, `R2bD-4-on-head-DECIDES`, `R2bD-8-war-DECIDES`; the same names with `P` | Off: "1 pending" and all four boxes empty. On again: no count and the same four names back, in both worlds, through either puck. World (b) after AL1: HO on 18 Jul on the war, the same after a reload. |
| R3 | PASS | PASS | `R3D-1-before-give-DECIDES`, `R3D-1-cells-DECIDES`, `R3D-2-undo-DECIDES`, `R3D-3-cells-DECIDES`, `R3D-4-cells-DECIDES`, `R3D-5-cells-DECIDES`; the same names with `R3P` | HO on 14, 15 and 16 Jul, one reason, entered by Saber on each. One Undo took all three back and one Redo gave them. The range picked back from 16 to 14, and the range changed after the amount, each gave every day named. No range: 14 Jul alone. The same after a reload and in the OIL tracker. |
| R4 | PASS | PASS, (a) and (b) only, as ordered | `R4D-a-DECIDES` to `R4D-f-DECIDES`, `R4P-a-DECIDES`, `R4P-b-DECIDES` | (a) FO and HO beside each other on 15 Jul. (b) LL kept, HO beside it. (c) HO on all of 17 to 20 Jul. (d) 0.3 gave nothing, 1 gave FO on all three. (e) one HO a day after two presses. Overseas duty: "All 3 days" lit, HO on all three. (a), (e) and the rest were the same after a reload. |
| R5 | PASS | PASS, by finger | `R5D-2-note-10s-DECIDES`, `R5bD-two-now-DECIDES`, `R5bD-three-now-DECIDES`, `R5bD-day-DECIDES`; the same names with `F` | No window opened by itself in ten seconds. Two and three fast presses took back one grant only: the earlier grant stood and nothing opened under the note. A day pressed a second after one Undo opened as usual. |
| R6 | PASS, all five | not asked | `R6-a-DECIDES`, `R6-b-on-DECIDES`, `R6-c-DECIDES`, `R6-d-DECIDES`, `R6-e-switch-back-DECIDES` | See below. |

How R5's fast presses were made. In the first run (`R5D`, `R5F`) the second press came 0.31 to 0.39 s after the first, because the script waited for the page. On the phone no grid lay under the note either. So it was done again in fresh worlds (`R5bD`, `R5bF`) with the presses sent 0.13 to 0.14 s apart, then 0.35 s apart, and the grid under the note. The page's own record shows the second press landing on the day underneath (Cotter 24 Jul on D, Ryder 24 Jul on the phone). Nothing opened.

R6, one by one:
- **MAIN with a cancelled SPARE:** PASS. SPARE cannot be switched. MAIN keeps HO, and goes off and on by itself.
- **A flying line on a published day:** PASS. Off: "1 pending", names gone. On: nothing pending, names back.
- **Grant OIL over Reaper and Anvil, 14 to 16 Jul:** PASS. HO on all six days. One Undo and one Redo moved all six.
- **The tracker's own box:** PASS. +1 for Cinch on 15 Jul, there after a reload and as FO on the war.
- **The day's switch:** PASS. On, MAIN's puck went unlit and could not be tapped. Back, HO returned.

Signed each time: CUR CK Ace; SKED CK, PLANNED BY and APPROVED BY Anvil.

People in R3: Reaper, Anvil, Cinch, Piston, and Echo for one extra step. In R4: Reaper, Anvil, Cinch, Sidewinder, Warden, Ridge. All were bare on 13 to 17 Jul before the first press.

## 3. RECORD

**R3, what the window says before Give, and can a person tell how many days?**
- The range button reads "14 Jul 26 – 16 Jul 26", the same words stand under the calendar, and the three days are lit in it. The line beside Remarks reads "till 16 Jul". The title still reads "Reaper Tue 14 Jul".
- The amount row is headed "DAYS", with "HO · 0.5", "FO · 1", and the button "Give HO".
- Nothing says "3 days" or that the amount goes on each day. A person can tell which days are picked, but has to work out that HO over them is a day and a half in all. "Give FO · 1.5 days" over three days gave 4.5.
- The drag's window does say it: "Reaper, Anvil 14–16 Jul · 3 days".
- Pictures: `R3D-1-before-give-DECIDES`, `R3P-1-before-give-DECIDES`, `R3P-3-before-give-DECIDES`, `R6-c-before`. No note follows Give: the cells are the answer.

**R3, a range picked backwards.** Opened on 16 Jul, a press on 14 Jul does not make 14 to 16. The range starts again at 14 ("14 Jul 26"), and 16 has to be pressed once more. See Leads, 1.

**R4 (d).** The words at 0.3: "Days come in halves — 1, 1.5, 2 …" The button still read "Give HO" (`R4D-d-03`).

**R5, step 1.** Cinder's 16 Jul: nothing opened and nothing was said. Cinder's 14 Jul, the day before the delete: the ordinary window opened, headed "Cinder Tue 14 Jul" (`R5D-1-07-16`, `R5D-1-07-14`, and `R5F`).

**R5, the note:** "OIL granted, except to Cinder on 15–16 Jul. Cinder was deleted from 15 Jul." It stood for about six seconds. After its Undo the app said "Undid: OIL awards".

**R6, words:**
- The cancelled SPARE tapped: "Nothing changed for Blade. This row gives him no working hours to count OIL from."
- The switch on: "Nothing on this day earns OIL, including anything added later". A tap under it: "Nothing on this day earns. Turn off the switch first." The switch back: "This day can earn OIL again, and the marks underneath are back".
- A flying line from 09:00 to 10:30 wore FO. I did not judge the amount.

**At once and settled, side by side.** I compared 16 pairs. Only the small "Saving…" mark differed.

## 4. Leads, and my own paths

**Leads**
1. **A backwards range can put the OIL on a day the title does not name.** Saber, Leave War, Echo's 16 Jul, Pick a range, 14 Jul, Grant OIL, HO, Give HO. The HO went on 14 Jul alone and nothing on 16 Jul, while the title read "Echo Thu 16 Jul" throughout. The range button did read "14 Jul 26", so the app did what it named there, and I did not fail it. Someone who presses 16 and then 14, expecting both ends, gives one day of three and is told nothing. Seen on D and P (`R3P-3x-before-give`, `R3D-3x-cells`).
2. **"again" on a first credit** (FIND 1): D and P, every time (`R1D-1b-DECIDES`, `R1P-1b-DECIDES`).
3. **The cancelled row's reason does not say it is cancelled.** "This row gives him no working hours to count OIL from" stands on a row showing 09:00 to 13:00 struck through (`R6-a-tap-spare`).
4. **A passing note over a window's buttons.** After the note's Undo, a day pressed a second later opens its window, and "Undid: OIL awards" lies across OD and Grant OIL until it fades. The note takes no presses, so the buttons work, but their names are hidden for a moment (`R5D-4-day-DECIDES`, `R5bF-day-DECIDES`).
5. The schedule marks Mon 13 Jul as "Today" while the date is Wed 15 Jul. This may be the demo's own week.
6. One tap on the phone opened nothing, straight after my script had moved the grid by itself with the window just closed. With a real finger's swipe it worked both times (path 4 below). I put it down to the script. That first phone run of R3 was walked again whole, and its pictures are not kept here.

**My own paths, each twice in fresh worlds with the same result**
1. **A range from the window of somebody deleted.** Why: it joins two of the mended faults. Cinder deleted; Cinder's 14 Jul, range 14 to 16, FO, Give. FO on 14 Jul only; "OIL granted for 14 Jul only. Cinder was deleted from 15 Jul."; no window opened; the note's Undo took it back. Then a drag over 15 and 16 Jul alone, Grant OIL, Give: "Blocked: Cinder was deleted from 15 Jul. Nothing was saved. Pick only days before 15 Jul." and nothing given (`own-P1-1-now`, `own-P1-1-only-after`).
2. **The SPARE credit by crossed roads.** Credited; MAIN added; off; MAIN taken away while off: SPARE unlit, as it was left. On: HO. MAIN added, off by the SPARE puck, on by the MAIN puck, MAIN taken away: SPARE still HO. Five Undos and five Redos on the board came back to the same. HO after a reload, which also covers R1 step 4 (`own-P3-1-cross`, `own-P3-1-reload`).
3. **Other ranges.** Nomad's overseas duty of 15 to 17 Jul with "Thu 16" picked: HO on 16 alone. A range taken back to one day: that day alone. 30 Jul to 2 Aug: all four days (`own-P4-1-one`, `own-P4-1-month-end`).
4. **A finger's swipe straight after closing a window.** The grid stayed where it was swiped, and the next day pressed opened (`own-P5-1-pressed`).

## 5. Where I had to look for a control

- D: Sat 18 is off to the right of the week, so the week has to be moved sideways.
- P: the week shows one day at a time. I opened Monday's board and pressed › five times.
- P: OIL Earn is above the shift once a seat has been filled, so the board has to be scrolled up. "✓ OIL done" is the way out, in the same place.
- P: 15 Jul and later are off to the right after pressing JUL.
- D and P: Blade's and Cinder's rows are below the first screen of the Leave War.
- On the phone I reached these by a scripted scroll, noted in `steps.txt` each time.

## 6. What I did not look at, and why

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- R4 (c), (d), (e) and the overseas duty on a phone, and R6 on a phone: not ordered.
- On P, Blade was dragged off MAIN with the mouse, not a finger, because the phone engine's driver cannot drag by touch.
- R5 in the phone engine: ordered by finger in Chrome instead.
- 149, midnight and the next day: not in these six scenarios.
- The names in the four boxes were chosen from the list by script, not by opening the list on screen.
- I opened the deciding pictures and the pairs above. The rest were taken but not each looked at.

## 7. Count

397 pictures, on the branch `claude/cloud-walk-623-oil-r1`, in `raptor-port/docs/handpass/cloud-walk/`. The presses are in `steps.txt`.

END: 6 of 6
