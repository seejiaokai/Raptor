# W8 — walk report (18, 46, 48, 52, 13d)

## 1. What was walked

- Commit `4bb4f209137d5fe0e114ac14823e135ddd973611`, checked out and built here. Bundle `assets/index-6G1nOxk6.js`.
- The app's date: the browser's clock read Tue 14 Jul 2026, 09:00, GMT+08:00, and the Leave War marks TUE 14. Three places read their own fixed demo day instead: the Medical tab says "as of 13 Jul", the week strip marks the week of Jul 13, and the calendars' "Go to today" button shows 13.
- Browser: Google Chrome for Testing 159.0.8154.112, desktop 1536 × 864. WebKit was not installed or used: none of these five has a phone part.
- `thinking=high`
- Start 09:50 UTC, end 10:12 UTC, 27 Dec 2026.
- Two departures from the order. In 48 and 52 I jumped the clock on 10 minutes at the change of person, so that the two men's times could be told apart (20 minutes in my own path 5). Two browsers ran side by side, each with its own worlds.
- No error appeared in the browser's console in any world.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 18 | PASS | `18-0-osprey-start.png`, `18-2-DECIDES-osprey.png`, `18-r-DECIDES-osprey.png` | Eight kinds of change, undone, redone and undone again. Users, Squadrons and Quals were read after each of the first eight Undos and each Redo: every press moved its own change and no other. After the last Undo and after the reload all read as at the start. Osprey signed in with his old sign-in as a member of 149, with no squadron menu. |
| 46 | PASS | `46-3-DECIDES-window-before-save.png`, `46-3-DECIDES-row-after-save.png`, `46-4-medical-142.png`, `46-4-medical-149.png`, `46-4-thu-142-board.png`, `46-4-thu-149-board.png` | PICK 149 cleared the search and the filter and kept the List. The document closed by ✕ and by Escape, and the input window beneath stayed open. The discarded edit was saved nowhere. Save filed what the window showed, on the Ground Programme as it said. Blade's ATT C stands on 142's schedule, war and Medical, and nowhere on 149. After a reload the document opened and the row was the same. |
| 48 | PASS | `48-4-DECIDES-fri-to-go-out.png` | Step 2: 1, Saber, 14/7 09:02. Step 4: Fri 2, Condor's line still Saber at 09:02 and Raven's "Family" with Kestrel at 09:13; Wed 1, Family, Kestrel. No leave for Raven on Thu 16. Undo put Trip back on both days, Redo Family on both. 142's Fri has no number. Same after the reload. The word on Condor's line is lead 1. |
| 52 | **FAIL, for the words of one line in step 4** | `52-4-DECIDES-list.png`, `52-4-second-world.png`; Condor: `52-2-DECIDES-list.png`, `52-2-DECIDES-condor-row.png` | The failed line: "Osprey → Kestrel" was expected in "To go out"; it says "Kestrel replaces Osprey". Twice, in two worlds. It is one line, as expected, and "All changes" does say "Osprey → Kestrel". Everything else passed: every count (1, clock, clock, 1, 2, 2) was the same in every place, 142 never moved, and the numbers were the same after a reload. |
| 13d | PASS | `13d-2-DECIDES-board.png`, `13d-3-DECIDES-142-after-150-undo.png`, `-redo.png`, `13d-3-DECIDES-142-after-149-undo.png`, `-redo.png` | Every arrow's words were as expected, on the week and on the board; one squadron named each time, never a list. A click on the grey Undo did nothing. After the reload both read "Nothing to undo." and "Nothing to redo.". The words were read from the arrow itself: the hover box is not drawn in these pictures. |

**The other squadron, one line each.**
- 18: 142's squadron line and place never changed.
- 46: a search for Blade on 149 finds nothing; Gannet is not in 142's list.
- 48: 142's Fri 17 is still a draft, no number.
- 52: 142's Thu 16 kept its clock and its 2h20.
- 13d: 142 took nothing from the notes on 149 and 150; both notes were gone after the Undos.

## 3. Records

**18, every line and its time** (from the press to the words; the slowest was 161 ms, none near half a second). Pictures `18-2-undo1.png` to `18-2-undo8.png`, `18-2-redo1.png` to `18-2-redo8.png`.

| Undo, in order | First | Second | Redo, in order | Time |
|---|---|---|---|---|
| "Undid: adding 150" | 108 ms | 119 ms | "Redid: View of 142 given · Osprey" | 161 ms |
| "Undid: a change to a place" | 86 | 49 | "Redid: Osprey’s sign-in name" | 122 |
| "Undid: moving a squadron" | 76 | 51 | "Redid: Osprey’s role" | 123 |
| "Undid: Osprey’s callsign" | 114 | 103 | "Redid: suspending Osprey’s sign-in" | 131 |
| "Undid: suspending Osprey’s sign-in" | 130 | 111 | "Redid: Osprey’s callsign" | 102 |
| "Undid: Osprey’s role" | 135 | 46 | "Redid: moving a squadron" | 75 |
| "Undid: Osprey’s sign-in name" | 121 | 42 | "Redid: a change to a place" | 80 |
| "Undid: View of 142 given · Osprey" | 128 | 46 | "Redid: adding 150" | 87 |

**46, step 3.** The Undo does not ask. The note: "Undid: Gannet’s Appointment. Your change to Remarks was replaced." Just after it the window still said Other, titled Other, on the Ground Programme, and the end time and remark had gone back to 15:00 and "Dental appt". The row behind it read Appointment, 14:00–15:00, Dental appt. `46-3-undo-press.png`. With two boxes changed, PICK 142 asked "Discard what you typed? Gannet, 14 Jul", Discard or Keep editing. `46-3-pick-asks.png`.

**48, where each press lands.**
- Raven's line, Fri and Wed: the week moves to his row under Unavailable, ringed in yellow, the window still open. `48-4-press-Raven-4.png`, `48-4-press-Raven-2.png`.
- Condor's line: nothing is ringed and no note comes; the Friday column's head is in view. `48-4-press-Condor-4.png`. His row no longer exists.
- The Undo from Edit Schedule moved Kestrel to the Leave War page and said "Undid: a leave request’s remarks or documents"; Redo said "Redid: …" the same. `48-4-undo.png`.

**52, the lines word for word.**
- Step 1, on 149: "Suggested briefs changed", Saber, 14/7 09:00, "Brief before take-off · 2h20 → 2h", "HK BFM". `52-1-thu149-list.png`.
- Step 2: "Condor · LL", Hunter, 14/7 09:14, "his own now, 08:00–12:00". The press goes to his row. `52-2-DECIDES-list.png`, `52-2-press-line.png`.
- Step 3, two lists and so two lines: "SDO", "Kestrel taken off", and "SDO · extras", "Osprey added", both Hunter. `52-3-tue-list.png`.
- Step 4: "HK BFM · #1 FCP", "Kestrel replaces Osprey", and "HK BFM · Times", "Take-off · 09:40 → 09:50", "Landing · 11:05 → 11:15".
- No further line, and none for a warning.
- Who signed: 142 Thu, Ace, then Anvil three times. Every day on 149 (in 48 too), Condor, then Kestrel three times.

**13d, the Tracker's own words:** "Nothing to undo." and "Nothing to redo.", while the other pages' Undo said "Pick 150 to undo your last change there.". `13d-2-tracker-rest.png`.

**13d, a note on 149 and on 150** is two Undo steps each: "Undid: a day note", then "Undid: a change to the schedule".

## 4. Leads, and "My own paths"

**Lead 1. "deleted" stands beside the wrong man's name (twice).** Friday is out with Condor's leave of 16 to 17 on it. Saber shortens it to the 16th: Friday's line reads "no longer on this day", Saber, his time. Kestrel then deletes the leave left on the 16th: Friday's line now reads "deleted", still with Saber and Saber's time. The name and time are what the order expects, but the words now say Saber deleted a leave that Kestrel deleted. Friday's "All changes" has no line for Kestrel's deletion. `own5-after-Saber.png`, `own5-after-Kestrel.png`, `own5-all-changes-after-Kestrel.png`; first seen in `48-4-DECIDES-fri-to-go-out.png`.

**Lead 2. A man given his own hours changes place in the list after a reload (twice).** 149, Wed 15, one LL for Osprey, Condor and Gannet. Give Condor 0800 to 1200: the rows stay Osprey, Condor, Gannet. After a reload they read Osprey, Gannet, Condor. Nothing is lost. `own4-before.png`, `own4-after.png`.

**Lead 3, small. An Undo drops a picked place without saying so (twice).** 149, Gannet's Appointment saved as an Other under Unavailable. Open it, pick Ground Programme, press Undo: the window goes back to Appointment, which has no place, and the note says only "Undid: Gannet’s Other", not that his pick was replaced. `own2-undo.png`, `own2b-undo.png`.

**My own paths**
1. *Logic and Quals left in Edit while the squadron is changed* (does a typed value land on the other squadron?). 149, Logic, Edit, brief 120, PICK 142; then Quals, Edit, Osprey to Nova, PICK 142. Both were saved on 149 and neither showed on 142. Once. `own1-pick.png`, `own1-quals-149.png`. Nothing found.
2. *An Other's place, and Undo.* Lead 3. Where the Undo took back only the place, the window, the row and the schedule agreed, and his typed title and remark stayed. `own2b-saved.png`.
3. *The second aircraft's times.* On the board HK's second line goes on showing 09:40 and 11:05 until the typing leaves the first line. Tabbing or clicking through those boxes put no old time back. Two worlds. `own3-a-week.png`. Nothing found.
4. *Condor's hours again in a fresh world.* Lead 2.
5. *Two men on one leave, again in a fresh world.* Lead 1.
6. *Osprey's own history after 18.* A clock now stands on Tue 14 and he, a member, can read the callsign change and its Undos there. No line about his suspension, role, sign-in name or access shows. Once. `18-4-osprey-tue-clock.png`. Nothing found.

## 5. Where I had to look for a control

- "To go out": press "1 pending" in the day's heading.
- A seat with a man in it: pressing the seat and then a man in the crew list, or the man and then the seat, does not put him in; it only lights up one of them, with no word why. Dragging him from the crew list onto the seat did it, on the third way tried. `52-4-kestrel-in.png`, `52-4-kestrel-in3.png`.
- Taking a man off a desk: drag his puck off it.
- A second man on a desk: press the empty part of the box beside the first.
- On the Unavailable list, typing only a start fills the end with 23:59. Clicking into that and typing 1200 without selecting it gave "23:120059 is not a time. Try 0900 or 09:00." and kept 23:59. This was my way of typing.

## 6. What I did not look at, and why

- 13p, the phone part of 13: not in this order.
- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- 46: the search box on Edit Schedule was tried for "Blade" on 149 and lit nobody; it was not tried on 142.
- 48: Raven's leave was read on Wed, Thu and Fri only.
- 52: the count was not taken on the board of 142.
- Own paths 1 and 6 were walked once, not twice.

## 7. Count

Pictures: 296. Branch: `claude/cloud-walk-614-w8`. Every press is in `steps.txt`.

END: 5 of 5
