# Walk W2: the Leave War's windows and what stands in front

- Commit: `651f19028de417c91671445f148b460ea6892118` (checked out and printed before the build)
- Bundle: `assets/index-Bi-A2qxN.js`
- The app's date: Tue 14 Jul 2026, 09:00, UTC+08:00, clock left running
- Browsers: desktop Chrome for Testing 159.0.8154.112 at 1440 × 900 (scroll bars shown); phone WebKit 26.5 at 402 × 874, touch, scale 3; "T" below is the same Chrome at 402 × 874 with touch
- Start 2026-12-22 22:22 UTC, end 2026-12-22 23:01 UTC
- Pictures: 1,184. Steps: `steps.txt`. Branch: `claude/cloud-walk-530-landing-w2-1`

## The answer in short

| Row | Result |
|---|---|
| E-05 | **FAIL** in the third run only: an older Leave War window, pressed, does not come in front of the Calendar |
| E-06 | PASS |
| E-30 | PASS on the desktop; on the phone only what can be reached was walked (NOT DONE for the rest) |
| E-10 | Taps PASS; **FAIL**: Tab and Shift+Tab leave the OIL list |
| E-11 | PASS; two parts have no route (NOT DONE) |
| E-12 | Order and layers PASS; **FAIL**: a tap or click away from a typed Required figure saves it |
| E-14 | One-box runs PASS; **FAIL (READING)**: Remarks plus one other box brings no question |
| G1-75 | PASS |
| G1-76 | **FAIL**: Tab leaves the OIL list; the rest PASS |

## How it was walked, where it differs from the order

- The order's `sed -i` line for the ready helper was refused by a guard in the repository, so no helper was edited. A library of my own was used, outside the repository.
- The common world (July open, one leave for Hunter on 7 Jul, Ranger's waiting LL 20–21 Jul "Trip") was made once by the app's own controls. Its real browser storage was then copied into a new browser context for each run. So Undo starts empty in each run. The Duty, holiday and Required-figure worlds were made the same way.
- JUL in "Open for bidding" opens the month at one press; there was no Apply to press.
- On the desktop every single key and click was sent by the test browser. An "Escape" picture ending `-0` is the first frame, the one without it is settled.
- Phone pictures are saved at 402 wide, not three times that. All pictures were reduced to 256 colours to keep the folder small.
- The pressing of an unrelated change first, and Undo, Redo and reload readings, were done on E-14. The other rows compared the whole saved store and the Undo and Redo buttons before and after.
- The bell and the saving mark were not read after every refusal.
- Several lines marked FAIL in `steps.txt` are my script's own misses (a page not yet loaded, a control the script could not find, a press that landed on the newer window itself, a small box the script did not know by name). They were run again; this report is the verdict.

## E-05 · the Leave War's windows beside the Calendar

**FAIL (desktop), in the third run. The first two runs PASS.**

- Calendar first, then each of Selected days, a Required row, Ranger's window, Grades: PASS. The newer one covered the Calendar at all 25 points tested in the overlap; Escape took it first and the Calendar second. Nothing saved. `E05-26-D1-am.png`, `E05-58-D2-req-over.png`, `E05-21-D3-press.png`, `E05-18-D4-over.png`.
- Selected days in front: every button in its rows that was not greyed could be reached.
- The other order, the Calendar opened last: PASS for all four. The Calendar covered the other and closed first. `E05b-02-B4-cal.png`, `E05-43-D3-other.png`.
- Third run, the Calendar being the older and pressed: PASS. It came in front and closed first.
- Third run, the Leave War window being the older and pressed: **FAIL**. Selected days (its title, its body, and its AM button), Ranger's window (title) and the Required panel (title) all stayed behind the Calendar, 0 of 25 points. The next Escape closed the Calendar, not the window just pressed. Seen in seven fresh or renewed runs. Not tried with Grades. `E05c-07-C1-title-press.png`, `E05c-05-C2-body-press.png`, `E05c-04-C4-person.png`, `E05e-23-req-older.png`, `E05e-12-ctl-am.png`.
- Phone: the Calendar covers nearly the whole screen. Its ✕ worked by one tap. PASS. With a day's window up, the first tap on ⚙ closes that window and the second opens Settings, so on the phone the two never stood together: the overlap is NOT DONE there. `E05d-13-P2-gear1.png`, `E05d-15-P2-gear2.png`, `E05d-17-P2-cal.png`, `E05d-19-P2-calx.png`.
- Checked and not a fault: once an Escape seemed lost. The pointer was resting on a name and that Escape closed the small "Warden · quals" box, which was in front. `E05b-18-B1-1.png`.

## E-06 · a bid and its document

**PASS.**

- Closed by Close, by ✕ and by a tap on the surround: one tap closed the viewer alone each time, and "Trip north" typed in the day's window was whole. Walked on the phone and on T. `E06b-38-P-chip-Close.png`, `E06b-47-P-chip-cross.png`, `E06b-56-P-chip-surround.png`, `E06b-26-T-chip-Close.png`.
- The phone test browser keeps no file over a sign-out: it said "Couldn't save that document", and the viewer then said "No document on file for this entry". The viewer with the PDF itself was walked on T and on the desktop. `E06-10-D1-viewer.png`.
- Legend, then a tap on a day: the Legend went alone, nothing opened, nothing saved. `E06b-66-P-legend-day.png`.
- My leave, then the bell: the bell's list stood over My leave. `E06-11-P2-bell.png`.
- RECORD: a tap on the bell's line "Leave War 14 Jul – 31 Jul · Bidding open" closed the list, and My leave stayed up, covering the grid the line leads to. `E06-16-P2-line.png`.

## E-30 · the older window pressed while one that blocks is open

**PASS on the desktop.**

- Over the Calendar: the bid window, Settings, Events and Open for bidding. The first press on the Calendar closed only the window in front, the Calendar was unchanged, and the second press worked it. Nothing saved, Undo the same. `E30b-12-E30-D-bid-over-Calendar-1st.png`, `E30b-16-E30-D-bid-over-Calendar-2nd.png`, `E30-36-E30-D-Events-over-Calendar-1st.png`.
- Over a man's window: a bid window, Settings, Events and Open for bidding, the same. `E30-07-D3-1st.png`, `E30-23-D3-settings-1st.png`, `E30b-17-D3-open-dates-1st.png`, `E30b-30-D3-events-sheet-1st.png`.
- NOT DONE: the OIL tracker. It covers the whole page, so no part of the older window shows. `E30-46-D2-oil.png`.
- The viewer over the bid window over the Calendar: Close, ✕ and a press on the surround where the Calendar lay beneath each closed the viewer alone. `E30b-23-D1-v-close.png`, `E30b-25-D1-v-cross.png`, `E30b-29-D1-v-surround.png`.
- NOT DONE: "one of its opened days" was not opened beside the Calendar.
- Phone, PASS: the viewer over the bid window, three ways; a bid window over a man's window, his ✕ tapped twice: the first tap closed the bid window, the second his. `E06b-11-P30-day.png`, `E06b-14-P30-1st.png`, `E06b-19-P30-2nd.png`.
- Phone, NOT DONE: anything over the Calendar. It covers the page, so nothing can be opened over it.

## E-10 · a holiday from the Events list, the first tap

**Taps PASS. Tab FAIL.**

- Phone, each in a fresh world: "Later" and ✕ closed the OIL list at the first tap, answers left open. "No to all" lit both No answers at the first tap, and Save saved them. The Events list stayed each time. After a reload the answers were the same. `E10b-07-P-later-tap.png`, `E10b-15-P-cross-tap.png`, `E10b-08-P-noall-tap.png`, `E10b-10-P-noall-save.png`.
- "One man's Yes": my script pressed "Yes to all" instead. Both men were saved as Yes at the first tap and Save. One man alone is NOT DONE.
- **FAIL, desktop:** Tab does not go round the OIL list. After Later (or Save when lit) the next Tab leaves every button, and the ones after go to the Events list behind it: its ✕, then "＋ Event". Shift+Tab from the opening goes straight to a delete button in the Events list behind. Seen in four fresh worlds. `E10b-12-E10-D-tab.png`, `E10b-08-E10-D-shifttab.png`, `E10b-14-E10-D-with-Save-lit-tab.png`.
- Escape twice: the OIL list, then the Events list. PASS.
- The OIL list opened first from the bell's line, desktop: it lay under the Events list, and a press on it closed the Events list. PASS. `E10b-34-Do-events.png`, `E10b-37-Do-press.png`.
- The same on the phone: the Events list covers it whole, so there is nothing to tap. NOT DONE.

## E-11 · "… deleted · Undo" over the Events list

**PASS.**

- Keys in the list: the first Escape took the note, the second the list. Alpha stayed deleted after a reload. `E11-18-D1-esc1.png`, `E11-24-D1-esc2.png`.
- Two deleted quickly: the note read "Bravo deleted", and its Undo brought back Bravo only. `E11-16-D2-second-2.png`, `E11-23-D2-undo.png`.
- An event's own window over the note: Escape closed that window and the list came back; the next closed the list. The note had already gone as the window opened. `E11-30-D4-edit.png`, `E11-35-D4-esc1.png`.
- The note left to run out (about 6.5 s, with a press in the list meanwhile): the next Escape took the list. `E11-50-D6-esc.png`.
- Phone: Undo on the note brought Alpha back, still there after a reload. `E11-31-P1-del-2.png`, `E11-37-P1-undo.png`.
- NOT DONE, the Calendar opened over the note: ⚙ cannot be pressed while the Events list is up. With the Calendar up beforehand, Escape took the note, the list, then the Calendar. `E11-15-D3b-1.png`.
- NOT DONE, leaving the page with the note up: the first press on Help closes the Events list and the note goes with it. `E11-36-D5-help.png`.

## E-12 · small boxes on the Leave War's page

**Order and layers PASS. The typed figure FAIL.**

- **FAIL, phone and desktop: a tap or click away does not put the Required figure back; it saves it.** 33 typed for Fri 24 Jul, then one tap elsewhere: the figure stayed 33 with one Undo step.
  - Phone, tap on another day: 33 saved **and** that day's bid window opened. Seen in two fresh worlds. `E12cP-02-P1-typed.png`, `E12cP-06-P1-away.png`.
  - Phone, tap on a blank place: an Undo step for 24 Jul appeared; the row itself was off the drawn page, so the figure was not read. `E12cP-05-P2-away.png`.
  - Desktop, click on a day: 33 saved, the day's window opened, and 33 was there after a reload. `LAST-05-Dday-away.png`. Desktop, click on a blank place: 33 saved. `E12cs-06-D2-away.png`.
- Escape puts it back: PASS, both sizes. `E12cP-08-P3-esc.png`, `E12bq-34-fig-esc.png`.
- The pad on the phone: every key could be pressed, nothing over it. PASS. `E12bP-08-P-pad.png`. Saved, then another figure at once: PASS. No pad stayed after ☰, Help and back: PASS. The saved 12 was there after a reload. `LASTb-07-Ppad-back.png`.
- Saved on the desktop, the Calendar opened, Escape: the Calendar closed. PASS.
- With the Calendar up first, the box closed first and the Calendar second, for all eleven: Legend, red-days list, event's box, working, qualifications, typed figure, colour row, ⋯, exact dates, Move, Pick dates. PASS.
  - Drawn over the Calendar in the overlap: Legend, event's box, working, ⋯, exact dates; qualifications judged by the picture. `E12l-04-legend.png`, `E12l-33-event.png`, `E12l-31-working.png`, `E12bq-11-more.png`, `E12c-29-exact.png`, `LAST-08-quals.png`.
  - NOT DONE for the overlap of the red-days list, typed figure and colour row: they did not overlap the Calendar as laid.
  - Move and Pick dates: the Calendar stayed drawn over them, and they still took the first Escape. PASS. `E12bq-15-move.png`, `E12bq-19-dates.png`.
- The Calendar opened after: Escape took the Calendar first. PASS. Only Move was still up beneath it, and took the next Escape. Pick dates stayed up in no run, and the other small boxes closed by themselves when ⚙ was pressed. For ⋯, the presses on ⚙ were all spent closing the menu and its window, so that order is NOT DONE. `E12c-48-move-cal-after.png`.
- Pairs, PASS: a man's window then Legend; a man's window then the red-days list; Grades then a man's grade list; Grades then a new grade. The newest went first. `E12bq-24-pa.png`, `E12c-90-man-then-red.png`, `E12c-103-gr-list.png`, `E12c-109-gr-add.png`. The other way round, the first press only closes the Legend or the red-days list, so they never stand together.
- SAVED: the date pick "20 Jul – 21 Jul" showed in its place, one request listed (`E12bq-29-dates-picked.png`), not checked after a reload. The new grade "Ops Z" was in Grades after a reload.
- RECORD, phone: with the working box or an event's box up, a tap on a day away from it closes the box and opens that day at the same tap. A tap on the box itself works nothing beneath. With the red-days list, the tap closes the list alone. `E12bP-15-P2-working-away.png`, `E12bP-22-P2-event-away.png`, `E12bP-07-P2-reddayslist-away.png`.

## E-14 · Escape from inside Remarks in the drag window

**One-box runs PASS. The two-box run FAIL, as a READING.**

- "Family" typed, Escape: closed in one press, "Family" saved, one Undo step. Undo gave "Trip" back and left the unrelated leave alone; Redo gave "Family". PASS. `E06b-02-E14-typed.png`, `E06b-05-E14-esc.png`, `E06b-07-E14-undo.png`, `E06b-09-E14-redo.png`.
- Nothing typed, a click in the box, Escape: one press, nothing saved. PASS. `E06b-33-E14-nothing.png`.
- **Remarks plus one more box (AM, or the "till" tick, or the OIL reason), Escape or ✕: no question came.** The window closed in one press. The remark was saved, and so was the tick; the AM choice or the OIL reason was dropped without a word. READING: if Remarks counts as one of "two boxes" this is a fault; if only boxes that would be lost count, it is not. `E14c-01-remark-then-AM.png`, `E14c-07-remark-then-AM-esc.png`, `E14b-10-till-esc.png`.
- Remarks plus two boxes that would be lost (OIL reason and given by; or AM and OIL reason): the question "Discard what you typed?" came. Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z moved nothing. Escape was Keep editing, with every word kept and the keys back in Remarks. PASS. `E14c-12-oil2-remark-esc.png`, `E14c-14-oil2-remark-esc2.png`.

## G1-75 · Escape, one thing at a time, over the drag window

**PASS.**

- (a) The Tracker's question over the bell's list over Selected days: Escape took the question, the bell's list, Selected days. The Tracker now saves a moved box at once, so the unsaved edit was a new flight box added by name. `LASTc-09-trk-line.png`, `LASTc-11-trk-a1.png`, `LASTc-13-trk-a2.png`, `LASTc-15-trk-a3.png`.
- (b) The squadron menu was drawn over Selected days and closed first. `G75-06-b-menu.png`.
- (c) Phone: the first tap on ☰ closed the day's window, so the list never stood over it. With the ☰ menu's squadron list up, Escape took the list, then the menu. `G75-27-c-list.png`, `G75-29-c-esc.png`.
- (d) "Delete Ranger?" closed first, then Selected days; nothing saved, no posting made. `G75-39-d-ask.png`, `G75-41-d-esc1.png`.
- (e) The Calendar before the drag: Selected days first. The Calendar pressed after: the Calendar first. The Calendar opened after: the Calendar first. PASS, from the E-05 runs. On the phone they cannot stand together.

## G1-76 · Tab and Escape in the OIL list a holiday opens

**FAIL for Tab. The rest PASS.**

- The list opened over the Events list with the keys in it. PASS.
- **Tab leaves it, in all three ways of opening:** from the Events list, from the grid's date (the keys then go to the page's top bar), and with the Calendar up first. `E10b-05-G176-D-from-the-grid-tab.png`, `E10b-26-G176-D-Calendar-up-first-tab.png`, `E10b-12-E10-D-tab.png`.
- Escape closed the OIL list, then the Events list, then the Calendar where it was up. PASS.
- Desktop, Help and back: the first press on Help closed the Events list only, the second went to Help. Back on the Leave War the OIL list was still up, and Escape closed it. `E10b-18-Dh-help.png`, `E10b-23-Dh-back.png`.
- Phone, from the grid's date, Help and back: still in front, and the first tap ("No to all") worked. PASS. `G75-55-h-back.png`, `G75-57-h-tap.png`. With the Events list up too, the phone has no way to Help, since the list covers the page: NOT DONE.

## Leads, seen in passing

1. **"Discard" saves the typed remark.** Remarks changed to "Family" with two more boxes filled; ✕; "Discard what you typed?"; Discard. The other boxes were dropped, but "Family" was saved over "Trip", with one Undo step. Four runs of four, one of them with a single press on Discard. `E14c-16-oil2-remark-x2.png`, `E14c-18-oil2-remark-discard.png`.
2. **A very fast double click on Discard can open a day behind it.** With the two clicks sent back to back, the second landed on the grid and opened Ranger's window for Sat 25 Jul, in one of two runs. With 110 ms between them it did not. `E14c-18-oil2-remark-discard.png`.
3. **The typed figure's strip can be off the screen.** With the desktop window made 498 px high so that the Required row is near its foot, the strip with "This day / From 24 Jul on" was below the screen's edge while the figure was being typed. `E12bq-31-fig-edge.png`, `E12bq-32-fig-typed.png`.
4. **Two different "today"s.** On the Inputs page the month marks 14 Jul as today, while the small calendar in "New input" marks 13 Jul. The app's date was 14 Jul. `p1-05-new.png`.

## Not judged

- Fit, wrapping and exact looks: NOT DONE, as ordered.
- What only a real phone draws: its own keyboard, scrolling and bounce.
- Fast double taps were done on the Discard card only; the answers of the Tracker's question and of "Delete Ranger?" were not double-tapped.
- Of the lessons for these rows, those on pinching, width changes, several admins at once and long-running clocks were not walked.

END: 9 of 9
