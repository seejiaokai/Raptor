# Walk p: the holiday warning in its two windows, its last round, the first walker

FIND 1 | TODAY | Saber (142's master admin) ; Inputs, the gear, Calendar…, Holidays, + Add ; picks a date in another year (5 Jan 27, or 4 Jan 28 and then Create the 2028 leave period), Save. The form closes, no note is shown, and the list still shows 2026 without the new holiday. It was saved: it is there once the year is turned with ›.
FIND 2 | TODAY | Saber (142's master admin) ; Leave War, the event window ; presses an empty Event cell, types a name and chooses no preset and no kind, then presses Escape or presses outside. The window closes and the name is lost, with nothing asked. With PH pressed first, the same way out asks "Discard what you typed?".
FIND 3 | TODAY | Saber (142's master admin) ; phone, 402 × 700, Leave War, the event window with its calendar up ; presses A range, presses Name, types, puts the keys away (a stand-in for the keys). Save, in sight before, is now below the window's foot, with nothing to say so. It happens with THE LINE and without it.
FIND 4 | TODAY | Saber (142's master admin) ; phone, 402 × 874, the Holidays form ; types a name, picks a date, then touches the strip of the Calendar window left in sight below the form. The whole form goes behind the Calendar window. Nothing is lost: + Add asks "Discard what you typed?", and Keep editing brings the form back.
FIND 5 | TODAY | Saber (142's master admin) ; desktop, the Holidays form opened from Inputs, waiting for 2028 ; presses Create the 2028 leave period twice quickly. The second press falls through the closed form to the Inputs calendar and opens the window "Mon 27 Jul". Nothing is changed.

None of the five is a line of a scenario's EXPECTED. I did not look at whether they are older than this job.

## 1. What was walked

- Commit `a06f528ee0f9f12b53cbefabe457cf68856db8aa`. Bundle `index-RjPEY0dM.js`.
- The app's date: Wed 15 Jul 2026, 10:00, UTC+08:00. The forms' calendar marks 15 Jul as its today. The browser's clock was logged at the start of every world. The app's own date was read from the calendar's mark in the early worlds, not written down again in each one. The schedule's demo week marks Mon 13 Jul "Today" (see Leads).
- Browsers: Chrome 159.0.8154.112 (desktop, and the phone by finger) and WebKit 26.5 (phone).
- thinking=high
- Started 14:05 UTC, ended about 15:00 UTC, 28 Dec 2026.
- **The keys were a stand-in**, and the turned phone was the page at the two figures changed over. No real phone was used.

## 2. The scenarios

| Scenario | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| P1 | P 402 × 874 | PASS | `P1-P-03-saved-DECIDES` | "Saved: Sports Day, Fri 17 Jul." stood above the buttons. The list, the Leave War's grid and the Inputs calendar agreed, and the list was the same after a reload. Delete, Undo and Redo each did what they said. |
| P1 | D | PASS | `P1-D-30-wed15-DECIDES`, `P1-D-32b-issues-open`, `P1-D-35-schedule-after-DECIDES` | THE LINE named Wed 15 before the save. The schedule's own warning stood until the day was published again, then went. The duty crew then had their OIL, and a new holiday on that day was not named. |
| P2 | P 402 × 874 | PASS | `P2-P-06-two-days-DECIDES`, `P2-P-24-parade-on-15-DECIDES` | The holiday, its second day, the delete, Undo and the second delete all showed on the grid. After a reload the grid was as left, and the list agreed. "Parade" on Wed 15 brought THE LINE directly above Save, and it was there again after Edit presets. |
| P2 | D | PASS | `P2-D-06-two-days-DECIDES`, `P2-D-24-parade-on-15-DECIDES` | The same. |
| P3 | P 402 × 700 | PASS | `P3-P700-edge-06-save-twice-DECIDES`, `P3-P700-middle-06-save-twice-DECIDES` | All three things whole and in sight above the buttons. Nothing moved. The second tap on Save made no period. No date was picked through THE FOOT. |
| P3 | P 402 × 760 | PASS | `P3-P760-edge-06-save-twice-DECIDES`, `P3-P760-middle-06-save-twice-DECIDES` | The same. |
| P3 | P 402 × 874 | PASS | `P3-P874-edge-06-save-twice-DECIDES`, `P3-P874-middle-06-save-twice-DECIDES` | The same. |
| P3 | D | PASS | `P3-D-edge-06-save-twice-DECIDES`, `P3-D-edge-09-create-twice-DECIDES` | The same. One 2028 period and one holiday were made. The second press on Create opened a day's window behind (FIND 5) and changed nothing. |
| P4 | P 402 × 700 | PASS | `P4-P700-kinds-11-to-24-DECIDES`, `P4-P700-finger-swipe-03-end-before-31-DECIDES`, `P4-P700-finger-swipe-05-31-again-DECIDES` | No date, Save or window edge moved at any press. THE LINE named eight days in order, never Sat 18, Tue 21 or Thu 23. Every quick pair took the two dates aimed at. Everything came out from under THE FOOT. |
| P4 | P 402 × 874 | PASS | `P4-P874-kinds-11-to-24-DECIDES`, `P4-P874-pairs-08-pair-20-22-DECIDES` | The same. |
| P4 | D | PASS | `P4-D-kinds-11-to-24-DECIDES`, `P4-D-pairs-08-pair-20-22-DECIDES` | The same. |
| P5 | P 402 × 700 | PASS | `P5-P700-02-keys-up-DECIDES`, `P5-P700-03-first-letter-DECIDES`, `P5-P700-04-keys-down-DECIDES` | The box typed in stayed whole and still at every letter. The first letter ended the wait and kept 4 Jan and THE LINE. Save was back in its place. "#" was refused in sight; "FT" brought THE LINE back. |
| P5 | P 402 × 874 | PASS | `P5-P874-02-keys-up-DECIDES`, `P5-P874-04-keys-down-DECIDES` | The same. |
| P6 | P 402 × 700 | PASS | `P6-P700-main-before-the-line-DECIDES`, `P6-P700-main-top-before-14-DECIDES`, `P6-P700-main-top-after-14-DECIDES` | No gap before THE LINE. Its room stayed as it went, the dates did not lift, and both quick taps landed on Tue 14. Never two gaps, and none in the window opened again. |
| P6 | P 402 × 874 | PASS | `P6-P874-main-three-days-DECIDES`, `P6-P874-main-opened-again-DECIDES` | The same. |
| P6 | D | PASS | `P6-D-main-three-days-DECIDES`, `P6-D-main-top-after-14-DECIDES` | The same. The room grew once, from one line to two, taking the space above it; the dates and Save stayed. |
| P7 | P 402 × 700 | PASS | `P7-P700-finger-a2-turned-DECIDES`, `P7-P700-finger-b2-turned-DECIDES`, `P7-P700-finger-a4-back-DECIDES` | Nothing picked was lost. On its side every button, box and date tried could be brought whole into sight. Turned back, (a) stood exactly as before. |
| P7 | P 402 × 874 | PASS | `P7-P874-finger-b2-turned-DECIDES`, `P7-P874-finger-b6-back-DECIDES` | The same. |
| P8 | P 402 × 700 | PASS (no EXPECTED: done) | `P8-P700-two-parts-1-refused` | The paths are under "My own paths". |
| P8 | D | PASS (no EXPECTED: done) | `P8-D-two-parts-1-refused` | The same. |

**SIGNED OFF.** Every EXPECTED line held at every size. The five finds above are for the host to weigh.

## 3. RECORD

**P1, hard to find.** The holidays are three presses in: the gear on Inputs, "Calendar…", and on a phone the "Holidays" tab. Nothing on the Inputs page says "holiday". The schedule's sentence about Wed 15 is inside the day's folded list ("11 issues · 2 warnings"). In sight without opening it: "1 pending", "Publish AL1" and "Wed · 1 change · what this day earns changed".

**P1, closing the form:**

| Way | Nothing typed | A name typed and a date picked |
|---|---|---|
| ✕ | closes | asks "Discard what you typed?" (Discard / Keep editing); Keep editing keeps the name and the date |
| Escape | closes | the same question |
| Cancel | closes | closes at once, what was typed is gone, nothing asked |
| A press outside, desktop | stays open; the day pressed on the Inputs calendar opens its own window | the same |
| A touch on the strip below, phone | the form goes behind the Calendar window | the same (FIND 4) |
| Another page from the menu | not tried | both windows stay up over the new page, the name and date kept; on a phone they cover that page |

Pictures: `P1-P-20-close-…`, `P1-D-20-close-…`, `P1-D-22-leave-page-typed`, `P1-P-24-…`, `P1-P-25-left-the-page`.

**P1, would a person know what to do from THE LINE?** Mostly yes: it names the day and says to publish it again. It does not say where. The schedule then says "Became a holiday after publishing — republish for its OIL" and "Publish this day again so OIL is earned. The PH was set after the day was published.", but only once its list is opened. The button there reads "Publish AL1", not "Publish again", and the day must be signed by four names again first.

**P4, THE FOOT's message and the rows in sight above it** (the form not swiped):

| Size | One day | 13 to 16 (four named) | 13 to 24 (eight named) | Rows of dates in sight |
|---|---|---|---|---|
| P 402 × 700 | 40 px | 55 px | 55 px | 4 whole, and part of the fifth |
| P 402 × 874 | 40 px | 55 px | 55 px | 5 whole (all of July) |
| D | 40 px | 55 px | 55 px | 5 whole (all of July) |

**P7, on its side** (the same at 700 × 402 and 874 × 402):

- (a) 128 px of the form is left in sight above THE FOOT: Kind, and the top of Name. THE LINE is whole.
- (b) 66 px is left: the Kind row, not quite whole. In sight: THE LINE, "No leave period covers 4 Jan 28 yet." and the first line of the box. The box's second line and its **Create the 2028 leave period** button come only by a swipe inside THE FOOT.
- (b) Turned back after another date was picked, about 110 px of empty space stood under the calendar at the form's end at 402 × 700 (`P7-P700-finger-b7-back-end`). Every date was in reach.
- (c) At 402 × 700, after swipes made on its side, the window came back swiped, with Save below its foot. Turned and turned back with nothing pressed, Save stood where it was (`P8-P700-keysave-06-…`).

## 4. Leads, and "My own paths"

**Leads**

1. The five finds above.
   - FIND 1, in four fresh worlds (two ways, two sizes), notes watched for 2.5 s after the press: `P8-P-otheryear-create`, `P8-D-otheryear-plain`, each with its `-found` picture.
   - FIND 2, on both sizes, in several worlds: `P2-D-34-nameonly-name-only`, `P2-P-34-nameonly-name-only`; the question, for comparison: `P2-D-34-second-first`.
   - FIND 3, twice at 402 × 700: `P6-P700-keys-3-down`, `P8-P700-keysave-02-…`. At 402 × 874 Save came back in sight.
   - FIND 4, three times: `P1-P-24-strip-tapped`, `P1-P-24-add-asked`, `P1-P-24-keep`. Its close kin, the form dragged down behind the Calendar window, is on the order's list of things already known.
   - FIND 5, in every desktop world where it was tried: `P3-D-edge-09-create-twice-DECIDES`. The second press was sent 0.15 s after the first, and the page took it about 0.4 s after.
2. Undo with the Calendar window open takes the page behind it from Inputs to the Leave War (`P1-D-11-inputs-calendar`).
3. The period made by **Create the 2028 leave period** is called "2028" in the VIEW list, beside "JAN - DEC 26" and "JAN - DEC 27".
4. The schedule marks Mon 13 Jul "Today" while the clock and both forms' calendars say Wed 15 Jul.
5. The two refusals about a period's edge quote its name differently: “JAN - DEC 26” in one, "JAN - DEC 26" in the other.

No page error and no console error was logged in any world.

**My own paths** (each on P and D unless it says otherwise)

- Save with no date, then Off day: the refusal goes. Wed 15 under Public holiday: THE LINE. (`P8-P700-form-…`)
- "#" refused, then the dates changed: the refusal goes and THE LINE is back, although "#" still stands in the box. The next Save would refuse it again.
- 5 Jan 28 waiting, then the kind changed: the wait ends; Save waits again; Save and add another waits too. After Create the form closes.
- Two holidays one after the other: each "Saved: …" is the right one. Undo with the form open takes "Saved: Two, Wed 29 Jul." away, and Redo brings it back. (`P8-P700-two-…`)
- A second public holiday on a day that already has one is taken, and the list shows both.
- 30 Dec 25 to 2 Jan 26: "The leave period “JAN - DEC 26” starts on 1 Jan 26, inside those dates. Add 30–31 Dec and 1–2 Jan as two holidays." The second part then saved. The first waits: "No leave period covers 30 Dec 25 yet."
- The form dragged by its title, then Off day, Public holiday and another date: nothing moved.
- Phone by finger only: the event window dragged down by its title on its side, then turned back, stands more than half below the screen, Save with it. Dragging it up by its title brings it all back. (`P8-P700-dragged-turned-4-turned-back`)
- Phone only: at 402 × 874 a press on the grid cell that lay under **Discard**, made within about half a second, opens nothing; the next press does. With a wait of 1.5 s the first press works. It looks like a guard against a double tap. (`own-1-reopen-…`)

## 5. Where I had to look for a control

- On a desktop, opening Edit Schedule: the day wanted stood under the sticky heading or off to the side until the week was moved.
- On a phone, one day at a time is in sight on Edit Schedule: I opened the board on the day in sight and went on with ‹ and ›.
- The first dates picked for January 2028 took eighteen presses on ›. The month's title opens lists that are quicker.
- After saving on a day with an open OIL question, that question's window stands over the form and the list until **Later** is pressed.
- After a save in another year, the holiday was found only by turning the list's year.

## 6. What was not looked at, and why

- **NOT DONE: fit, wrapping and exact looks.** The order leaves them to someone else.
- A real phone and its real keyboard. The keys and the turn were stand-ins.
- In the phone engine a swipe cannot be made, so there the form was scrolled by script instead, in P6 and P7 only. The real swipes were made by finger in Chrome.
- P1: leaving for another page with nothing typed.
- P2: every control that opens or closes something was pressed, except Move… (ruled out by the order). Not pressed: the row of Kinds, the calendar's own today button, changing or deleting a ready-made preset, and "Reset to standard".
- P3: the grid's 4 Jan 28 and Undo until the holiday and the period were gone were seen at 402 × 700 and on a desktop (`P3-P700-undo-…`, `P3-D-undo-…`), in worlds of their own without the published day. At 402 × 760 and 402 × 874 the walk ended at the list for 2028 and the names offered in VIEW.
- P4: on a desktop and at 402 × 874 the form can be swiped by only 3 px, so "half way" and "a date half under THE FOOT" exist only at 402 × 700.
- P4: from the month's lists the year was changed (July 2027). My press on another month's name missed it and was not repeated.
- P5 on a desktop: not asked for.
- 149's people (Kestrel, Osprey): no scenario needed them.

## 7. Pictures and branch

1072 pictures, cut to 256 colours, none cropped. `steps.txt` holds the presses and the numbers read. Some attempts stopped by a mistake of my own script were taken out and run again. The lines still marked STOPPED are my script's too, not the app's: in P3 it looked for the new period under a wrong name, after the parts it was judged on; in P1 and P2 it tried to press something behind an open window, or pressed again too soon. Branch `claude/cloud-walk-639-ph-p`.

END: 8 of 8
