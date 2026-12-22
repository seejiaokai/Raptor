# Walk W3: Inputs and Admin: windows, questions, something in the hand

- Commit: `651f19028de417c91671445f148b460ea6892118`
- Bundle: `assets/index-Bi-A2qxN.js`
- The app's date: Tue 14 Jul 2026, 09:00 (UTC+08:00)
- Browsers: installed Chrome 159.0.8154.112 (desktop 1440 × 900; touch at 402 × 874), WebKit 26.5 (phone 402 × 874, scale 3)
- Start 22:24 UTC, end 23:08 UTC, 22 Dec 2026
- Branch: `claude/cloud-walk-530-landing-w3-1`
- Pictures: 1119. What each run did, line by line: `steps.txt`.

## In short

| Row | Result |
|---|---|
| E-07 | PASS (the desktop run as Ranger, and "+ people" on the phone, NOT DONE) |
| E-13 | **FAIL**: a Balances, Grade or man's-window box put back by hand swallows the first Escape |
| E-16 | PASS (one of the two overlap orders NOT DONE) |
| E-17 | **FAIL**: Escape does not put a carried puck back on Edit Schedule; a first carry off a note is dead while an Input window is in front |
| E-18 | PASS for what was walked (the OIL tracker line, the medical questions from the schedule, and the bar with a seat picked by finger NOT DONE) |
| E-19 | PASS |
| E-20 | PASS (the Calendar over Medical's dates NOT DONE: it cannot be brought there) |

Pictures ending `-0` were taken right after the press, the same name without `-0` once settled. In the Squadrons pictures a plain bar covers a line that held a place name.

**How the pictures were judged.** Each result rests on what the page itself reported after every press (what stood open, which box a press in the overlap would meet, where the keys were, the saved records). I opened the pictures of the two FAILs and a selection of the others, not all of them.

## E-07: an ordinary filing on the Inputs calendar: PASS

- Desktop, Saber. Escape closed the month list first; the next brought "This input has unsaved changes. Close it and lose them?" ("Discard and close" / "Keep editing"); the next meant Keep editing. All typing stayed. The date calendar is a part of the Input window, not a pop-up, so it takes no Escape of its own. `E07-D-ad-07-esc1.png`, `E07-D-ad-09-esc2.png`, `E07-D-ad-11-esc3.png`, `E07-D-ad-13-esc4.png`
- Undo and Redo keys did nothing while the question stood. In the overlap the Input window was in front of the day. `E07d-D-02-kz.png`
- Phone, Saber and Ranger: month list, ✕, Keep editing, ✕, Discard and close each did one thing. `E07-P-ad-07-months-shut.png`, `E07-P-ad-09-x1.png`, `E07-P-ad-11-keep1.png`, `E07-P-ad-15-closed.png`; Ranger `E07-P-us-09-x1.png`
- The remark was corrected and saved. The app then asked "No document — Ranger, LL"; answered "No document". One input, with the corrected remark, on the Calendar, List and day, the same after a reload. Undo and Redo took and gave back that input only. `E07-D-ad-23-list.png`, `E07-D-ad-27-reopen.png`, `E07d-D-04-undo.png`, `E07d-D-06-redo.png`
- In Changes after a reload, week of 20 Jul, All changes: one line, "Tue · Input · Ranger · LL — LL added · 21 Jul". `E07e-chg-06-all.png`
- The "?", the half note and the half title each went alone on Escape and the day stayed; the day went last. `E07b-D-ad-04-help-esc.png`, `E07b-D-ad-13-note-esc.png`, `E07b-D-ad-15-title-esc.png`, `E07b-D-ad-17-day-esc.png`
- RECORD: Escape on the people picker opened from a half-written note closed the picker and kept the day, and the half-written words were **saved** as a note. `E07b-D-ad-10-picker-esc.png`, `E07b-D-ad-11-after-picker.png`
- RECORD, phone: closing the day by its ✕ with a half note, or a half title, saved the words. `E07b-P-ad-14-day-x-with-note.png`, `E07b-P-ad-16-day-x-with-title.png`
- NOT DONE: the same filing on the desktop as Ranger (only the phone). "+ people" on the phone in WebKit: the tap gave a press and a lift but no click (`E07c-P-02-ppl.png`); it opened by touch in Chrome (`E07c-F-02-ppl.png`) and on the desktop.

## E-13: Escape and words half typed, box by box: FAIL

**What fails.** Expected: "put back by hand: nothing to put back, so the first press closes the Calendar". Type a figure, then put the old one back by hand (Backspace and the old figure), the Calendar open: the first Escape does nothing anyone can see. The Calendar closes only at the second. Seen in five boxes, and again in a fresh world.

| Box | Put back | After Escape 1: Calendar still there | After Escape 2 |
|---|---|---|---|
| Balances, Official bal | `E13h-01-figure-back.png` | `E13h-03-figure-esc1.png` | `E13h-05-figure-esc2.png` |
| Balances, carried forward | `E13h-08-cf-back.png` | `E13h-10-cf-esc1.png` | `E13h-12-cf-esc2.png` |
| A grade's name | `E13h-15-grade-back.png` | `E13h-17-grade-esc1.png` | `E13h-19-grade-esc2.png` |
| A grade's days | `E13h-22-gradeday-back.png` | `E13h-24-gradeday-esc1.png` | `E13h-26-gradeday-esc2.png` |
| A figure in a man's window (CCL) | `E13h-29-man-back.png` | `E13h-31-man-esc1.png` | `E13h-33-man-esc2.png` |

A schedule time put back by hand does it right: the first press closed the Calendar. `E13b-time-08-time-esc1.png`

RECORD: what the first Escape did.

| Box | Typed after the Calendar opened | Typed before it opened | Saved |
|---|---|---|---|
| Balances figure | old figure back, Calendar stays `E13-bal-03-figure-esc1.png` | Calendar closed; opening it had already saved the figure `E13-bal-06-before-esc.png` | Calendar closed, figure stays: by Enter `E13-bal-10-enter-esc.png`, by a press elsewhere `E13-bal-12-else-esc.png` |
| Grade's name | old name back `E13-grades-03-grade-esc1.png` | Calendar closed; name already saved `E13c-before-02-grade.png` | – |
| New grade | put away, not added, nor after a reload `E13-grades-06-newgrade-esc1.png` | Calendar closed; grade already saved `E13c-before-03-newgrade.png` | – |
| Required figure | old figure back `E13b-lw-03-required-esc-Calen.png` | Calendar closed; figure already saved `E13b-lw-06-required-esc-typed.png` | – |
| Figure in a man's window | old figure back `E13-bal2-07-man-esc1.png` | Calendar closed; figure already saved `E13c-before-04-man.png` | – |
| Remarks, Selected days | the Selected days window closed `E13b-lw-15-seldays-esc-Calen.png` | Calendar closed `E13b-lw-18-seldays-esc-typed.png` | – |
| Remarks, one-day window | that window closed `E13b-lw-09-oneday-esc-Calen.png` | not possible: the window's shade covers the way to the Calendar `E13b-lw-12-oneday-esc-typed.png` | – |
| Tracker's Find | words cleared `E13b-trk-04-trk-esc1.png` | not walked | – |
| Balances "Find a person" | Calendar closed, then the words cleared `E13-bal2-03-find-esc1.png` | Calendar closed `E13c-before-01-find.png` | – |
| Schedule time | old time back `E13b-time-03-time-esc1.png` | not walked | – |
| Day title | old title back `E13b-inp-03-daytitle-esc-Calen.png` | Calendar closed; title already saved `E13b-inp-06-daytitle-esc-typed.png` | – |
| Holiday's name | the holiday form closed `E13b-inp-11-hol-esc1.png` | the form is inside the Calendar | – |

- A refused figure (12.3, 7.7) said "Type a whole number or a half, like 17 or 17.5"; Escape put the old one back; typed again it was judged again. `E13-bal-16-refused.png`, `E13-bal-18-refused-esc.png`, `E13-bal-20-refused2.png`
- RECORD, Tab: the keys landed on Official bal → carried forward → the OIL button → CCL → FCL → PL. Each typed figure was saved once, the same after a reload. `E13c-tab-02-tab-end.png`
- Ranger's own Balances box: typed, Enter and refused, all as above. `E13c-us-03-r-esc.png`, `E13c-us-05-r-refused.png`
- Phone, a figure and a grade by taps: fine, and Undo took the last one back. `E13c-P-02-p-typed.png`, `E13c-P-11-p-grade-typed.png`, `E13c-P-15-p-undo.png`

## E-16: the Inputs list, keyboard only: PASS

- 1: the window asked first; Tab and Shift+Tab stayed on the question's two buttons; Escape kept the typing; closed for good, the dates pop-up took its own press. Saber `E16-1-ad-09-esc1.png`, `E16-1-ad-10-tabs.png`, `E16-1-ad-12-esc2.png`, `E16-1-ad-16-close.png`, `E16-1-ad-18-esc4.png`; Ranger `E16-1-us-09-esc1.png`, `E16-1-us-18-esc4.png`
- 2, 3, 4: the newest went first each time. `E16-2-ad-07-esc1.png`, `E16-2-ad-13-sqn-esc1.png`, `E16-2-ad-19-cal-esc1.png`
- 5: the "?" and the document viewer each went alone; the viewer lay over both. `E16-5-ad-07-help-esc.png`, `E16-5-ad-09-viewer.png`, `E16-5-ad-11-viewer-esc.png`
- 6: the day closed at the first press. `E16-5-ad-15-six-esc.png`. RECORD: back on the list the dates pop-up was open again. `E16-5-ad-17-six-back.png`
- Nothing was saved; both inputs, their dates and the file were the same after a reload.
- NOT DONE: the overlap with the Input window newest. The overlap was shown only with the dates in front (`E16b-ad-01-over.png`, `E16b-ad-08-over2.png`); in the other order a mouse press on the window closes the dates pop-up, so the two could not be dragged across each other.

## E-17: something carried in the hand: FAIL

**1. Edit Schedule: Escape while holding a puck does not put it back, and letting go drops it.** The page heard the Escape; the puck stayed on the pointer; the man was written into the new row, with an Undo step. Seen by mouse in fresh worlds, and once by finger.
`E17b-sched-01-week-held.png`, `E17b-sched-03-week-esc.png`, `E17b-sched-04-week-let.png`; again `E17b-sched-05-week-again-held.png`, `E17b-sched-07-week-again-esc.png`, `E17b-sched-08-week-again-let.png`; by finger `E17c-schedfinger-02-held.png`, `E17c-schedfinger-03-let.png`

**2. Inputs calendar: with the Input window in front of the day's window, the first carry of a man off his note never starts**, and the Escape that follows closes the day's window. Seen in three worlds; in the last, a second go straight after worked.
`E17b-note-25-man-with-input-held.png`, `E17b-note-27-man-with-input-esc.png`, `E17b-note-28-man-with-input-let.png`; `E17c-under-01-under-first-held.png`, `E17c-under-03-under-second-held.png`

Right as expected:
- A bar, a bar's end, a note, a note with two people, a man's puck and a swap (only the day open), and a bar over a Saturday: Escape put each back, no window closed, no question came, nothing was written. `E17-cal-04-bar-let.png`, `E17-cal-07-barend-let.png`, `E17-cal-10-satduty-let.png`, `E17b-note-04-note-let.png`, `E17b-note-08-notepeople-let.png`, `E17b-note-12-man-let.png`, `E17b-note-16-swap-let.png`
- By finger in Chrome: a bar and a note, the same. `E17c-finger-04-bar-let.png`, `E17c-finger-08-note-let.png`
- A run of dates: the Calendar first, then the run; the next carry worked. `E17-cal2-09-run-esc1.png`, `E17-cal2-11-run-esc2.png`, `E17-cal2-14-after-run-let.png`
- An empty note left nothing; a note with words went back; the picker went before the note. `E17-notes-02-empty-esc.png`, `E17-notes-04-words-esc.png`, `E17-notes-08-pick-esc1.png`, `E17-notes-10-pick-esc2.png`
- Control: one bar moved and let go was saved, once, and stood after a reload. `E17-cal2-16-control-let.png`; by finger `E17c-finger-11-bar-control-let.png`
- The Highlight list closed alone. `E17-sans-08-hl-esc.png`

RECORD:
- A press on a bar that never became a drag, then Escape, raised the bar's own question; letting go put it away and nothing was saved. `E17-cal2-02-press-only.png`
- A SANS commitment's row cannot be lifted at all, so Escape while pressing it closed the day's window. `E17c-sans-07-commit-held.png`, `E17c-sans-08-commit-let.png`

## E-18: the OIL question, "No document", the clash, the OIL bar: PASS for what was walked

- **A Saturday duty.** Escape, the shade and the ✕ each closed only the question; the window and its typing stayed; nothing was saved. The first answer counted: one Duty for Hex on 18 Jul, a full day of OIL. `E18-sat-D-03-oil.png`, `E18-sat-D-05-oil-esc.png`, `E18-sat-D-07-oil-shade.png`, `E18-sat-D-09-oil-cross.png`, `E18-sat-D-15-answered.png`; phone `E18-sat-P-03-oil.png`, `E18-sat-P-13-answered.png`
- **"No document", two medicals on one day, the upchit's summary:** the same, each way out. `E18-med-D-05-doc-esc.png`, `E18-med-D-17-clash-esc.png`, `E18-med-D-23-clash-done.png`, `E18-up-D-13-upchit-esc.png`, `E18-up-D-19-up-done.png`; phone `E18-med-P-05-doc-shade.png`, `E18-med-P-15-clash-shade.png`, `E18-up-P-11-upchit-shade.png`, `E18d-up-P-05-done.png`
- On the phone each question lay in front of the window. On the desktop the question and the Input window stood side by side, so the overlap there proves nothing.
- **From the schedule's own pop-up:** the OIL question on Nomad's OD over a holiday lay over the pop-up; Escape, the shade and the ✕ each closed only the question; answered, it saved once. `E18f-oil-08-oil.png`, `E18f-oil-15-done.png`
- **The bar** ("Not added — OIL not answered · Answer OIL · OK"). Keys elsewhere: Escape dropped the picked seat, the bar stayed (`E18bar-D-10-else-esc.png`). Keys on the bar: the bar closed, the seat stayed picked (`E18bar-D-12-onbar-esc.png`). Changes opened after the bar (`E18bar-D-14-chg-after.png`) and before it (`E18c-chg-05-bar.png`): with the keys off the bar, Changes closed and the bar stayed. OK only closed the bar.
- "Answer OIL", Escape, "Answer OIL", answer: saved once, for the two men on that input; the other men's inputs still said "OIL?" after a reload. `E18bar-D-17-answer1.png`, `E18bar-D-19-answered.png`, `E18bar-D-22-list.png`
- By finger in Chrome, "Not swapped — OIL not answered" stood and its "Answer OIL" worked. `E18bar-F-07-bar.png`, `E18bar-F-14-week-answer.png`

RECORD:
- With the small "unsaved changes" card up, Tab reaches only its two buttons, so Save cannot be reached by the keys. A mouse press on Add closed the card and filed nothing. `E18-up-D-21-card-save.png`
- A medical filed over a leave asks nothing about the leave: the leave is removed and a note says "Piston's LL on 21 Jul is cut for the OML — that leave goes back to the balance". `E18-med-D-14-over-leave.png`
- The question "No document" has a button "Upload". It closes the question and leaves the Input window; no file chooser opened. `E18e-view-02-upload.png`
- Moving to another week with the bar up: the bar was gone (`E18bar-D-21-week.png`).

NOT DONE:
- **The credit in the OIL tracker.** The answer is saved on the right input, but the tracker showed no line for it that day, nor with the clock at Mon 20 Jul (`E18d-trk-D-01-after.png`, `E18e-trk-01-hex.png`). The day was never published in my world, and publishing was not walked, so I cannot say whether the line would come then.
- "No document" and the clash from the schedule's pop-up: five medical and leave inputs changed there saved without a question, so there was nothing to press Escape on. `E18f-doc-10-save.png`
- The document viewer opened from a question: no question offered a document to open. It was opened from the Input window, lay over it and went alone. `E18c-view-02-viewer.png`
- The bar with a seat picked, by finger: the crew panel covered "Answer OIL" (see the leads).

## E-19: Admin's rows, Users' filter, Display's colour row: PASS

- **Display** (READING: Escape closes an opened row). Escape closed the row with the keys on its slider, on its Save, and on another button of the page; the colour went back, nothing was saved. `E19-disp-D-03-slid.png`, `E19-disp-D-05-esc-slider.png`, `E19-disp-D-07-esc-elsewhere.png`
- One deliberate Save kept that colour alone after a reload; Escape after it only closed the row. `E19b-disp-D-12-saved.png`, `E19b-disp-D-13-reload.png`
- **Users.** A row, then Filter: Filter went first, then the row. The other way round, pressing a row closes Filter by itself. `E19-users-D-06-f-esc1.png`
- One box changed closed quietly. Two boxes asked "Discard what you typed? Hunter — Discard / Keep editing" at the row's right-hand side near its top. Escape meant Keep editing, with both boxes whole. Undo and Redo keys did nothing. Its own name, or another row, pressed again: it asked. Its Cancel button closed the row without asking. Discard: nothing saved, the same after a reload. `E19-ask-D-05-one-esc.png`, `E19-ask-D-07-two-esc.png`, `E19-ask-D-13-own-name.png`, `E19-ask-D-20-go.png`
- Going to Inputs with two boxes changed asked too. `E19-ask-D-18-leaving.png`
- **Squadrons.** A squadron's row and a place's row, each with the squadron list over it: the list first, then the row. "+ New squadron" with two boxes filled asked. `E19-sq-D-07-sq-esc1.png`, `E19c-new-02-esc.png`
- **With the Calendar.** Opened first, the row went first. Dragged over the row afterwards, the Calendar was in front in the overlap and went first, then the row. The same for a colour row, a person, a squadron and a place. `E19b-disp-D-04-colour row-over.png`, `E19b-users-D-04-person row-over.png`, `E19b-users-D-10-typed row-over.png`, `E19b-sq-D-06-place row-over.png`. Filter closes by itself when the Calendar is pressed. The Calendar cannot be opened from Inputs over a row left open: leaving Admin closes the row.
- **Phone, by taps:** Filter, a row with two boxes changed, Keep editing, Discard, a colour row and a squadron row all did as on the desktop. `E19-phone-P-09-own-name.png`, `E19-phone-P-11-stay.png`, `E19-phone-P-17-colour.png`
- RECORD, giving access: the button reads "Give sign-in". With no name it says "Type the sign-in name (the defence mail address)" and the row stays (`E19-give-D-03-give.png`). With a name typed it gives the sign-in at once, says "Anvil can sign in now", closes the row and leaves one Undo step (`E19c-give-06-given.png`). With name and role changed, Escape asks (`E19c-give-02-two-esc.png`).

## E-20: Logic's filter, Medical's date, the SANS highlight: PASS

- **Logic.** Filter left open, another tab, the Calendar, Escape: the Calendar closed at the first press. RECORD: the filter was closed on return, so it answers nothing there; the same going by the keys. `E20-logic-08-back-esc1.png`, `E20-logic-06-back.png`. With the Calendar first and the filter after it, the filter went first.
- **Medical.** The dates, then the squadron list (reached by the keys, since the dates' shade covers it for the mouse): the list first, then the dates. `E20b-med-04-esc1.png`, `E20b-med-06-esc2.png`
- **SANS.** The Highlight list, then its settings (by the keys): settings first, then the list. `E20b-hl-04-esc1.png`, `E20b-hl-06-esc2.png`. By the mouse, pressing the gear closes the list by itself.
- RECORD: a man's highlight left on, then Escape: nothing changed; he stays highlighted. Nothing else was open. `E20-hl-12-man-esc1.png`
- **The Calendar over the Highlight list,** all by the keys in a window 1100 wide: the Calendar covered the list and went first, then the settings, then the list. `E20c-hl-01-over.png`, `E20c-hl-03-esc1.png`. Dragging it across by the mouse closes the list by itself.
- **The Calendar over an input's people picker** (it is a part of the Input window): it covered the window and went first; the picked men and the remark stayed. `E20c-pick-01-over.png`, `E20c-pick-03-esc1.png`
- NOT DONE: **the Calendar over Medical's dates.** The dates put a shade over the whole page, the Calendar too. Three tries to drag the Calendar by the mouse moved it 0 px. With the keys inside the Calendar the dates were still in front, and Escape closed the dates first. So here the Calendar never covers them; what was in front did go first. `E20b-med2-03-try.png`, `E20b-med2-04-keys.png`, `E20b-med2-06-esc1.png`

## Leads: seen in passing

1. **On a phone, a tap on the dimmed page does not close the squadron list.** Three taps in WebKit and two in Chrome by touch, all with a click; the list stayed. Its own button closes it. `E19b-phone-P-04-out.png`, `E19c-list-03-out.png`
2. **A fast double tap on an answer goes through to what is behind it.** "Discard and close": a new blank Input window opens (desktop and phone). "Keep editing" on the phone: "Several people" is switched on. "Back", "Add" and "No document" on the desktop: the day's window changes to another day. `E07c-D-06-dbl-discard.png`, `E07c-P-04-dbl-discard.png`, `E07c-P-06-dbl-keep.png`, `E18-sat-D-13-back2.png`
3. **Two different "today"s.** With the clock on Tue 14 Jul, the Input window's date calendar and the list's dates pop-up mark Mon 13 Jul, Medical opens "as of 13 Jul", and Edit Schedule heads Monday "Today". The Inputs calendar and the Calendar window mark the 14th. All in one picture: `E18e-view-02-upload.png`; Medical `E20-med2-05-dates-cal.png`; the schedule `E17b-sched-01-week-held.png`. It may be only how the demo's own today is set.
4. With the OIL bar up on a phone-sized screen, picking a seat opens the crew panel over the bar, and the panel takes the tap meant for "Answer OIL". `E18bar-F-08-seat.png`, `E18bar-F-10-answer1.png`
5. After Escape means Keep editing on the Inputs page, the keys stand on nothing in particular, though the next Tab goes into the Input window. `E16b-ad-05-keep.png`, `E16b-ad-06-tab-after.png`
6. With Medical's dates open, Tab reaches the Calendar's buttons behind the shade. `E20b-med2-04-keys.png`
7. Going to another page with the Input window open turns it into a pop-up over that page, without "Several people".

Fit, wrapping and exact looks were not judged in any row.

END: 7 of 7
