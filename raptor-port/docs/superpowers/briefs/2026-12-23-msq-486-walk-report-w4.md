# Live walk of the running app — the plain-user round (chat 536, part w4)

- Commit: `731b1d6e018a985e4b307082ec3eab6aac6a48ad` (checked with `git rev-parse HEAD`)
- Bundle: `assets/index-BSBSaAtN.js`
- Date the app shows: Mon 13 Jul 2026, 09:00 (UTC+08:00), its clock left running; real storage
- Browsers: Google Chrome for Testing 159.0.8154.112; WebKit 26.5
- Sizes: **P** = phone, WebKit, 402 by 874, touch. **F** = the same phone size in Chrome, with real finger touches (swipes, drags). **D** = desktop, Chrome, 1536 by 864
- Start: 22 Dec 2026 23:21 UTC. End: 23 Dec 2026 00:11 UTC
- Page errors, console errors, failed requests: none in any run. The page was never wider than the window where that was measured.
- The report, the steps and the pictures hold only the app's demo people.

**In short: 16 PASS, 1 FAIL (O-A2, both sizes). 0 NOT DONE as whole scenarios; the pieces left out are listed below.**
Pictures are named without `.png`. A name ending `-tap` is the picture taken right after the press.

## The 17 scenarios

| No. | Result | Size | What was seen | Pictures |
|---|---|---|---|---|
| O-A1 Admin files | PASS | P, D | LL, Training, Personal, Meeting, Attach, Other, OD and a one-day Duty filed. The Duty shows on the bar, the opened day, the List, the week and the Board. Edit, Undo, Redo, Delete, Undo each did what they say, with a note ("Undid: Hex's Gate watch two"). Same after a reload. | `a1-p-duty-day`, `a1-p-duty-list`, `a1-p-undo-delete`, `a1-d-duty-day`, `a1-d-duty-board`, `a1-d-undo-delete` |
| O-A2 Every way to close | **FAIL** | P, D | ✕ and Escape ask, Cancel closes at once, both answers work when pressed once. **A fast double tap on "Discard and close" also presses what lies behind the window** and opens another input or a new one. An outside press leaves the window open on the Inputs page, and asks on the schedule's pop-up. | `a2-p-typed-X`, `a2-p-discard2-X`, `a2b-p-day-after`, `a2-d-typed-X`, `a2-d-discard2-X`, `a2b-d-day-after` |
| O-A3 Every opener | PASS | P, D | Month bar, day card, List row, OIL-list card (reached by the bell and "Show"), Personal Inputs line on the week and on the Board: each opens that person's input, and the page he left is there after ✕. | `a3-p-week`, `a3-p-board`, `a3-p-oilcard`, `a3-p-listrow`, `a3-d-week`, `a3-d-board`, `a3-d-oilcard` |
| O-A4 Several people | PASS | P, F, D | Switch, tap, "All" on and off, switch off: the count matches the lit names; the last man cannot be taken out. A sideways finger drag picked 5; a mouse drag also picks. An up-and-down finger drag scrolls instead. | `a45-p-all`, `a67-f-finger`, `a45-d-dragged` |
| O-A5 Document | PASS | P, F, D | Two files attached; the viewer closed by Close, ✕, the surround and Escape; the window beneath kept its typed words each time. In WebKit the app said the file could not be stored (see "Not done"). | `a45-p-viewer`, `a45-p-viewer-by-Escape`, `a45-d-viewer` |
| O-A6 Member Ranger | PASS | P, D | Files his own Training and a Duty for himself and Hex. Hex's input is read only: "Only Hex or an admin can change this.", with no Save, Delete, "Answer…" or "Change…". Out of a shared one: "You are out of this input", the others stay on it, the same after a reload. | `a67-p-readonly-2026-07-15`, `a67-p-takeout-done`, `a67-d-readonly-2026-07-15`, `a67-d-takeout-done` |
| O-A7 Medical and SANS | PASS | P, D | Cutter's ATT C, "No document", shows on Medical, not on SANS (and on the Inputs calendar, as every medical does). Zenith's commitment shows on SANS only. | `a67-p-med-after`, `pr1-p-sansday`, `a67-d-med-after`, `pr1-d-sansday` |
| O-A8 OIL, end to end | PASS | P, D | Hex, Sat 18 Jul, Yes: OIL Earn shows FO on his name; once Saturday is published the Leave War shows FO* and the OIL tracker +1. Changed to No and republished: gone from all three, the same after a reload. Between the answer and the republish the old credit stays, as OIL follows the published day. (Hex's tracker line is below the edge of the picture; it was read from the page, see `steps.txt`.) | `a8-p-file-oil`, `a8-p-war-yes`, `a8-p-earn-yes`, `a8-p-war-no`, `a8-d-war-yes`, `a8-d-earn-yes`, `a8-d-war-no` |
| O-A9 Everything beside it | PASS | P, D | D: arrows, Today, ⤢, Calendar, List, gear, tabs, filters and search pressed with a typed window open: nothing moved, nothing typed was lost. P: the window covers the page, so the controls beside it cannot be reached until it is closed. See oddity 2. | `a9-d-open`, `a9-d-with-Calendar`, `a9-p-open` |
| S-A1 Find a day | PASS | P, F, D | Arrows, month name, month and year wheels, Today, How this works, expand and collapse, "+1 more", a day and its bars. Swipes turn the month both ways (F). A drag past the month's edge gives "New input · Jul 31 → Aug 5" (F, D). | `s1-p-wheels`, `s1-p-how`, `s1-p-more`, `pr2-f-edge-window`, `s1-d-wheels`, `pr2-d-edge-window` |
| S-A2 File something | PASS | P, F, D | As Ranger: leave, a timed Duty, an Other, a shared Meeting, from a day and from the List; type explanation, people, document chooser; edits, a cancelled edit, delete, Undo, Redo, all kept after a reload. A bar moved ("Moved to 27 Jul"; F, D). | `s2-p-typehelp`, `s2-p-people`, `s2-f-moved`, `s2-d-people`, `s2-d-moved` |
| S-A3 Find it again | PASS | P, D | Filters singly and together, clear, range, All dates, default range, default window set to 3 weeks and kept. All six desktop headings sort by mouse and by keyboard. Documents and the LATE marker open or explain themselves. The OIL button was pressed on D. See oddity 3. | `s3-p-three`, `s3-p-range`, `s3-p-weeks-saved`, `s3-d-three`, `s3-d-sorted` |
| S-A4 Organise the day | PASS | F, D; P in part | Day title, a note with words, a note with people, edit, add people, swap, reorder, take a person off, delete, kept after a reload; the member can only read them. P: title and word notes work, but "+" for people did not answer the tap in WebKit's test driver (oddity 6). | `s4-f-notes`, `s4-f-swapped`, `s4-p-member`, `s4-d-swapped`, `s4-d-member` |
| S-A5 Set the calendars | PASS | P, D | Both late cut-offs; night, no-fly and every-Friday days with an end date; holidays in two years: add, "Save and add another", an Off day, edit, remove; import preview and Cancel left the list alone. Seen on both calendars and the Leave War; Logic opened. Kept after a reload. | `s5a-p-inputs-cal`, `s5a-p-sans-cal`, `s5a-p-logic`, `s5b-p-hol-list`, `s5b-p-preview`, `s5a-d-inputs-cal`, `s5b-d-preview`, `s5b-d-war` |
| S-A6 SANS availability | PASS | P, F, D | Highlight Zenith rings 15 and 16 Jul and clears; Fly, OFT, AMT, custom hours, a remark, edit, remove, Undo, Redo; a dragged range (F, D). With requirements typed on the Leave War the shortage goes amber, then yellow after a commitment. The schedule shows Zulu. The day window resizes by finger (F). | `s6-p-hl-zenith`, `s6-p-form`, `s6-p-day-after`, `s6-p-week`, `s9-f-pulled`, `s6-d-hl-zenith`, `s6-d-week`, `s9-d-shortage-after` |
| S-A7 Medical evidence | PASS | P, D | Date picker, arrows, Today; two files opened, one removed; overlapping dates ask "A day holds one status" and split as answered; Quill's upchit moves him between the sections and Undo puts him back; Grit's upchit ends his leave on 14 Jul and Undo restores 13–17 Jul. | `s7-p-medical`, `s7-p-clash`, `s7-p-upconf`, `s7-p-undo`, `s7-d-clash`, `s7-d-three-sections`, `s7-d-grit-upconf` |
| S-A8 Follow the result | PASS | P, D | Ranger's bell lists what Saber filed and opens it; the week, Board, Ground Programme, Unavailable, warnings, crew, Leave War, balances, OIL tracker and All changes agree; Thursday published and the View-only Sched shows it; leave across a month and a year; out, back in and reloaded. | `s8-p-bell`, `s8-p-week`, `s8-p-viewsched`, `s8-p-personwin`, `s8-p-allchanges`, `s11-p-war-dec`, `s8-d-board`, `s8-d-viewsched`, `s8-d-allchanges`, `s10-d-war-dec` |

**The mixed OIL answer, made through the app (P, D: as promised).** Duties 16–18 Jul for Drifter (Saturday No), Echo (Yes) and Hex with
Cinder (Yes); Saturday's first box signed; Founders Day declared for 16–17 Jul; Later. The windows then read "no OIL on 1 of 3
non-working days" (Drifter) and "credited on 1 of 3 non-working days" (the others), each with "Not answered yet: 16 and 17 Jul" and
"Answer…". "Answer…" asked only about Thursday and Friday. After "All days" Drifter's window read "credited on 2 of 3 non-working
days", the same after a reload: Saturday's No was left alone. The Personal, cancelled and information-only duties of that set-up were not
filed. Pictures `r-p-mixed-A`, `r-d-mixed-A`, `r-d-answer`.

## RECORD — what happens today

- **R1 (P, D).** Hex and Cinder's Duty, every day answered: its List row has **no OIL button** at either size. Drifter's, one man and every day answered, has an "OIL" button on the desktop; on the phone's List his row has none either. The answer can still be changed from the input's window. `r-d-R1-list`, `r-p-R1-list`
- **R2 (D).** He picked 20 Jul in the open window, then dragged the bar behind it to 21 Jul. "Moved to 21 Jul" showed, and the window said "Changed while this window was open", start date, theirs 21 Jul, yours 20 Jul, with "Keep mine" and "Take theirs". In the picture that box is above the part of the window on show; its words were read from the page. `r-d-R2`
- **R3 (P, D).** A date picked, or a kind picked, and ✕ asks before closing. A kind picked and put back: ✕ closes at once. A new input with only a date picked: ✕ asks. `r-p-R3-a-date-picked`, `r-p-R3-a-kind-picked`, `r-d-R3-a-date-picked`, `r-d-R3-a-kind-picked-and-put-back`
- **R4 (D).** "typed while open" was in Remarks when Undo put Hex back for Cinder. The remark stayed, through Redo too. The note: "Undid: swapping Hex for Cinder. This input is for Hex again, not Cinder." `r-d-R4`
- **R5 (D).** He added Ace and took Hex off, unsaved; his Undo took back his saved adding of Echo. Ace stayed, Hex stayed off, Echo went: "Undid: Range brief for 4 people. Echo is off this input." With one man: he picked Ace, then his Undo put Hex back in Ace's place: "This input is for Hex again, not Ace." `r-d-R5`

## FAIL

### 1. O-A2: a double tap on "Discard and close" opens something else (P and D)

- **What a person did:** typed a word in an input's window, pressed ✕ (or Escape), then double-tapped "Discard and close".
- **What he saw:** his window closed and **another window opened at once**, one he never asked for. From the List: another man's input (phone "Drifter · 14 Jul", desktop "Vector · 13 Jul"), open for editing, with Delete and Save on it. From an opened day: a blank "New input · Jul 15". From the month on the desktop: the day "Sun 5 Jul"; from the month on the phone, nothing.
- **What he should have seen:** the window closes, and nothing else.
- **What it costs him:** nothing was saved or lost by itself. But he is now in someone else's input, in a window that looks like the one he just closed, and may change the wrong man's.
- **The app or the script:** the app. The first tap removes the window straight away and the second lands on what was under the button. It happened with 40, 120 and 250 thousandths of a second between the taps, on both sizes, after ✕ and after Escape. "Keep editing" pressed twice does no harm on the Inputs page.
- **Pictures:** `a2-p-typed-X` then `a2-p-discard2-X`; `a2-d-typed-X` then `a2-d-discard2-X`; `a2b-p-list-gap40`, `a2b-p-list-gap120`, `a2b-p-list-gap250`; `a2b-p-day-after`, `a2b-d-day-after`; `a2b-d-cal-after`.
- **To repeat:** sign in as the admin. File a Duty for Hex on Wed 15 Jul, 10:00–12:00, remark "north gate". Inputs → List → open that row. Type " changed" after the remark. Press ✕. Double-tap "Discard and close".

## Oddities (not failed)

1. **The title keeps the old day after a new one is picked — please rule on this one.** On the Inputs page, with a saved input open at 15 Jul, picking 22 Jul in the window's calendar leaves the title at "Hex · 15 Jul" until Save; Save then writes 22 Jul correctly. The same with two dates and with a shared input, P and D. The brief says both that picked dates stand in the title "where no calendar shows" (here one does show, so this fits) and that "the title's dates are the days Save will write" (this does not fit). The title does follow a change of people at once. `pr6-p-one-date`, `pr6-d-one-date-page`
2. **On the desktop a window sometimes makes room and sometimes covers.** Opening a day narrows the page, and the filters, search and gear drop to a second line. A window opened from a month bar, or after going to List and back, lies over the gear, the search and "Clear filters" instead. `a9-d-open` beside `a3-d-bar` and `a9-d-with-Calendar`
3. **A search that finds nothing blames the dates.** With Hex and "zzz" the List says "No inputs 13–27 Jul. Try All dates.", though the search is the cause. "Clear filters" is in sight above it. `s3-p-nomatch`
4. **"Keep editing" pressed twice on the schedule's pop-up (D):** the second press opens the Type list underneath, so the next Escape only shuts that list and he must press it again. `a2b-d-pop-keep2`
5. **On the phone, short notes cover the open day's heading and ✕** for a moment ("You are out of this input", "Input added"). A look: for the PC to judge. `a67-p-takeout-done`, `s6-p-day-after`
6. **To check on a real iPhone:** in WebKit under the test driver, the "+" that adds people to a new note, and the bar that resizes the SANS day, did not answer a tap (4 tries on the "+"). Both work under a real finger touch in phone-size Chrome. A bare test page with no part of the app on it showed the same trait in this WebKit, so this points to the test browser, not proven for a real iPhone. `s4-p-picker`, `pr3-p-try-2026-07-20`
7. The SANS day's spoken label reads "1 pilots, 1 WSOs".

## What was not done, and why

- **Fit, wrapping and exact looks:** left for the PC; this machine's letters differ. Only oddities 2 and 5 looked wrong.
- **Phone, real WebKit:** swipes and drags (its driver cannot; done in phone-size Chrome), adding people to a note and resizing the SANS day (oddity 6). A document surviving a reload: this WebKit would not store files, and the app said so ("Couldn't save that document … Keep your own copies."); the desktop keeps them.
- **R2, R4, R5 on the phone:** done on the desktop only. R2 cannot be done there: the window covers the calendar.
- **The desktop's outside press on the pop-up after typing** was seen on the phone only.
- **The shared fixtures HANDOVER and PLACE, and the short, Personal, cancelled and information-only duties before the holiday,** were not made as such; no numbered scenario here rests on them.
- **1–3 Jan 2027 on the Leave War:** the period in view ends on 31 Dec 26. The leave shows on the calendar in both years and on the Leave War for 30 and 31 Dec.
- **Script stops:** pictures named `…-STOPPED-…` and "STEP STOPPED" lines in `steps.txt` are the walker's own script aiming wrongly or timing out. Those steps were repeated another way unless listed above.
- `steps.txt` is the raw log of every run, first tries included. The pictures were re-packed smaller without changing what they show.

Number of pictures: 1015
Branch: `claude/cloud-walk-536-msq-w4`

END: 17 of 17
