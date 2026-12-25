# Walk R2: "To go out", the menu and "Keep editing"

- Commit: `7814d86da795028ff4c1c690e4d490be6a560538`
- Bundle: `assets/index-Di_z6p5X.js`
- The app's date: Wed 15 Jul 2026, 09:00, UTC+08:00 (Edit Schedule marks Mon 13 Jul as "Today": known)
- Browsers: D, the 760-wide window (N), the short window (S) and touch Chrome (T) = installed Chrome 159.0.8154.112; P = WebKit 26.5 at 402 × 874, scale 3
- `thinking=high`
- Start 05:46 UTC, end 06:17 UTC, 25 Dec 2026
- Every press, with its pictures: `steps.txt`. A picture's name is scenario and part, size, number, step; `-first` is taken about 0.1 s after the press, `-settled` later.

| Row | Result |
|---|---|
| R2-1 | PASS |
| R2-2 | PASS (one route differs from the row, see below) |
| R2-3 | PASS |
| R2-4 | **FAIL**: steps 1, 3 and 5 on Admin → Users, and step 2 on Admin → Data. Squadrons and "Every Monday" pass. |

## R2-1 · a "To go out" line goes to the man it names · PASS

Row used: SODB, Wed 15 Jul. Each line was tapped on the board and again on the week, on D and on P. The count beside the day, the number on the tab and the number of lines agreed at every step, and the amendment marks stood on the places that had changed.

| Step | The line's words | What was marked | Pictures |
|---|---|---|---|
| 1 | "SODB / Ranger" | Ranger's puck, in sight; never Blade | `R2-1a-D-07`, `-11`; `R2-1a-P-07`, `-11` |
| 2 | "SODB / Ranger → taken off" (To go out as AL2) | the row's people box, with "That seat is empty now"; never Blade's puck | `R2-1a-D-19`, `-23`; `R2-1a-P-19`, `-23` |
| 3 | the same line, with "SODB / Hex" under it | Hex, who stands there now | `R2-1a-D-29`, `-33`; `R2-1a-P-29`, `-33` |
| 4, desk | "SDO · extras / Ranger" | Ranger; never Sidewinder, whose desk it is | `R2-1b-D-07`, `-08`, `-11`, `-12`; `R2-1b-P-07`, `-08`, `-11`, `-12` |
| 4, passenger | "OFT EP-4 · extras / Hex" | Hex | `R2-1b-D-17`, `-21`; `R2-1b-P-17`, `-18`, `-21`, `-22` |
| 4, a passenger's own seat (Scope dropped on Scribe), D only | "OFT EP-4 · passengers / Scope" | Scope | `R2-1b-D-27`, `-31` |
| 5 | "SODB / order changed" | Ranger, who now stands first; no "empty" note | `R2-1c-D-07`, `-11`; `R2-1c-P-07`, `-11` |
| 6, Ranger on | "SODB / Ranger" | Ranger | `R2-1d-D-09`, `-13`; `R2-1d-P-09`, `-13` |
| 6, Cutter off | "SODB / Cutter → taken off" | the row's people box, with "That seat is empty now" | `R2-1d-D-17`, `-21`; `R2-1d-P-17`, `-21` |

How it was done:
- A flying line has only its two seats, so "a passenger on a flight" was walked on the simulator flight EP-4, the row that takes passengers.
- On P, men were taken off and swapped with a mouse drag in the phone engine, because its driver cannot drag by finger. Steps 1, 2, 3, 5 and 6 were therefore walked again in touch Chrome with a real finger drag, with the same results (`R2-1a-T-*`, `R2-1c-T-*`, `R2-1d-T-*`).
- The passenger's own seat was not walked on P: NOT DONE there.

## R2-2 · who it stands for, and a man taken out of an input · PASS

World: SODB with Blade then ALL AVAIL; a Meeting shared by Ranger and Cutter, 16:30–17:30, on the Ground Programme.

- **Step 1, as written (a leave for one member, Comet, LL on 15 Jul):** no line about who ALL AVAIL stands for came up. The one line was "Comet · LL / filed", and it goes to Comet's row under Unavailable (`R2-2-D-21`, `-25`). So the row's own route does not raise the line it asks about.
- **Step 1, by another route:** Warden was then put on SODB by name. The line came: "SODB · who it stands for / Warden, Comet → no longer free". Tapped, it rings the ALL AVAIL puck and not Blade, on the board (`R2-2-D-30`, `-31`) and on the week (`R2-2-D-34`, `-35`). PASS.
- **Step 2, "To go out":** "Ranger · Meeting / taken out" marks the row's people box, with "That seat is empty now"; never Cutter's puck (`R2-2-D-44`, `-45` on the week; `-48`, `-49` on the board). PASS.
- **Step 2, "All changes": RECORD.** The line "Ranger · Meeting 15 Jul · taken out" rings **Cutter's** puck on that row (`R2-2-D-56`, `-57`).

## R2-3 · a page chosen in ☰ · PASS

- **1 (mouse at 760; touch Chrome):** the menu closes, the keys are on ☰, and the first Tab goes to the squadron button beside it (`R2-3a-N-03` to `-06`; `R2-3a-T-03` to `-06`).
- **2 (keyboard at 760):** by Enter and again by Space, the page opens, the menu stays closed, the keys are on ☰, and the next Tab goes to the squadron button (`R2-3b-N-04` to `-07`, `-10` to `-13`).
- **3 (the page already shown):** the same, by mouse, by touch and by Enter (`R2-3a-N-09` to `-12`; `R2-3a-T-09` to `-12`; `R2-3b-N-16` to `-19`).
- **4:** the question reads "Discard what you typed? / Vandal". "Keep editing": both boxes as they were, the Role box in sight with the keys (`R2-3c-N-13`, `R2-3c-T-13`). "Discard": Inputs opens, the keys on ☰; the form opened again is empty (`R2-3c-N-19`, `-22`; `R2-3c-T-19`, `-22`).
- **5 (Quals, scrolled down):** the page did not move: 389 before and after at 760, 451 before and after in touch Chrome (`R2-3a-N-17`, `-21`; `R2-3a-T-17`, `-21`).
- **RECORD, P's own engine:** after each tap the keys were on ☰, not on nothing (`R2-3a-P-04`, `-10`, `-21`; `R2-3c-P-13`, `-19`).

## R2-4 · "Keep editing" brings back whose form it is · FAIL

### FAIL 1: Admin → Users, when the list was at its top before Logout

What to do: open Vandal, type a sign-in, change Role, scroll back up to the top of the list, Logout, "Keep editing".

- **D:** the form comes back with the keys on Role, but the man's name is hidden behind the pinned search bar. Nothing in sight says whose form it is, and Give sign-in, Archive and Delete are right there (`R2-4users-D-07`, `-08`).
- **P:** worse. The name is hidden and the search bar with "People / Others" also covers the upper part of the Role box itself (`R2-4users-P-10`).
- **S (1229 × 420):** the name is hidden here too, although both fit: from another starting place the same window shows the name and the box together (`R2-4users-S-08`, against `-13`).
- **Tried again** in fresh worlds with another man, Warden: the same on D, P and S (`R2-4users2-D-13`, `R2-4users2-P-17`, `R2-4users2-S-13`), and again with the fast double tap (`R2-4usersdbl-D-08`, `R2-4usersdbl-P-10`).
- **It is right** when the list was already scrolled part way, or past the form: name and box both in sight (`R2-4users-D-13`, `R2-4users-P-17`, `R2-4users2-D-08`, `R2-4users2-P-10`).
- A likely reason, not proved: at the top of the list the search bar is not pinned yet, so its height may not be counted; it pins as the page moves down and then covers the name.

### FAIL 2 (small): Admin → Data, the keys go to the box above the one used last

In "Old clutter" and in "Edit history" he chooses "A specific date", then picks a date. The date is the box he used last, and it had the keys. After Logout → "Keep editing" the keys are on Period, the box above it. The same on D, P and S, and with the double tap. The date box and the heading are in sight and both choices are kept, so nothing is lost (`R2-4data-D-09`, `-18`; `R2-4data-P-11`, `-22`; `R2-4data-S-09`, `-18`). By the letter of the row this fails ("the box he used last in sight, with the keys"); it may be as meant, since a date is picked and not typed.

### What passes

- **2, Squadrons:** on 149's place and on "+ New squadron" the box used last has the keys, with "149" or "New squadron" in sight above it, on D, P and S (`R2-4sq-D-09`, `-18`; `R2-4sq-P-11`, `-22`; `R2-4sq-S-11`, `-20`). On D and P this page is too short to scroll the form away; on S it was scrolled out of sight and came back.
- **4, "Every Monday":** Night in sight with the keys on it, the title above it, Night and the last date kept (`R2-4mon-D-17`, `R2-4mon-P-17`, `R2-4mon-S-17`). On D and P the window does not scroll, so Night could not be scrolled away; on S it was (`R2-4mon-S-13`) and came back.
- **5, the fast double tap (0.11 s apart):** on Users, Squadrons, Data and "Every Monday", D and P, the second tap pressed nothing. On P one landed on another man's row in Users, and that row did not open (`R2-4usersdbl-P-09`, `-10`).
- **What was typed** was all there every time.
- **Extra, on D:** with the question up, the Undo and Redo keys changed nothing; Escape acts as "Keep editing"; asked again, it answers the same (`R2-4keys-D-03` to `-09`).

## THE LISTS DIFFER

No row of this order was marked so.

## Leads

None beyond the rows above.

## NOT DONE, and how it was walked

- NOT DONE: the passenger's own seat on P (R2-1 step 4); scrolling Squadrons or Night out of sight on D and P, where there is nothing to scroll. Fit and wrapping were not judged.
- No row asked for a save to be proved, so nothing was reloaded and nothing here is claimed as saved.
- Choices in drop-down boxes were set through the browser's driver, not by pressing the system's own list. On touch sizes the page was scrolled by the script, not by a swipe.
- On S the side list of Admin must be scrolled to reach "Squadrons"; the wheel does it.
- One place name in the demo data on Admin → Squadrons is covered by a grey block in the pictures, because the repository is public.
- Runs spoiled by the walker's own script (a drag aimed at nothing, a date not picked, a side list not scrolled, an extra man left in the shared input) were run again in fresh worlds; only the good runs' steps and pictures are kept.

Pictures: 863. Branch: `claude/cloud-walk-593-msqguard-r2`.

END: 4 of 4
