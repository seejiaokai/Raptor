# Walk g: the event window's held foot; Undo, the lists, what is saved

FIND 1 | TODAY | Saber (142's master admin) ; phone upright 402 × 700, Leave War ; the gear, Events…, ＋ Event, PH, tap 14 Jul in the calendar: the whole calendar jumps up 11 px (the title strip shrinks as the date is written into it), so a second tap at the lower edge of where 16 Jul stood picks 23 Jul
FIND 2 | TODAY | Saber ; a low computer window 1536 × 600, Leave War ; an Event cell on Wed 15 Jul (published), PH, A range, Tab to the calendar's title "July 2026", Enter (a mouse press on the title does the same): the month and year lists open with the lit row, July 2026, hidden behind the green line and the foot; the down arrow turns the month and its lit row stays out of sight
FIND 3 | TODAY | Saber ; Leave War, phone and computer ; an event, Edit, Move…, another day (Confirm on a phone): the Undo arrow then reads "Undo — the war’s dates or name", and the note after it "Undid: the war’s dates or name", though what it undoes is the event's move
FIND 4 | TODAY | Saber ; Leave War, phone and computer ; Off day saved on 21 Jul, then on the same Event row PH, A range, 20 to 23, One merged bar, Save: the Off day is wiped with no word before or after, and deleting the bar does not bring it back
FIND 5 | TODAY | Saber ; Leave War, phone and computer ; a bar "Camp" on 16 to 17 Jul, then on the same Event row PH, A range, 14 to 18, Repeat each day, Save: the window says 14 to 18 Jul, only 14, 15 and 18 are saved, and nothing says 16 and 17 were left out

FIND 1 and FIND 2 are about this job's window and its foot. FIND 3, 4 and 5 look older than this change (not checked against an older build).

## 1. The run

- Commit `e09a607490cc980810c889e6964c1390ab15cbb8`. Bundle `assets/index-DEk5OSjz.js`.
- `thinking=high`
- The app's date: every world's clock was set to Wed 15 Jul 2026, 10:00, UTC+08:00, and left running. The Leave War opens with Wed 15 ringed; a leave entered in the walk is stamped "15 Jul 10:00 · by Saber". The schedule's own demo marks Mon 13 Jul "Today".
- Computer, and "finger" on the phone: Google Chrome for Testing 159.0.8154.112. Phone: WebKit 26.5.
- Start 17:08, end 17:47 UTC, 30 Dec 2026. No page error and no console error in any world.
- The scripts' own false starts (a press refused because the control was covered, a list not slid) stand in `steps.txt` as STOPPED; each was mended and walked again in a fresh world.

## 2. The scenarios

| No. | D, L | P | Deciding pictures | What was seen |
|---|---|---|---|---|
| G1 | (d) RECORDED | PASS (P7, P8) | `G1a-P7-a2-undo-at-once`, `-after-3s`, `G1a-P7-a5-grid-after-save`, `G1b-P7-b5-save`, `G1b-P7-b8-grid`, the same on P8 | THE LINE comes back when Undo takes the holiday away and goes when Redo brings it back. With the third Event row undone, THE LINE went, Save refused and nothing was written; after Redo it saved to row 3. The reload held it. |
| G2 | PASS (D, L) | PASS (P7) | `G2-P7-a2-presets`, `G2-P7-a4-back`, `G2-P7-c5-after-discard`, `G2-P7-e2-grid`, the same on D and L | The presets view has its own Reset to standard and Done, none of the event's buttons. Back, Save is on the same spot and the name, short form, kind, dates and THE LINE are as left. Discard lost only the preset not added. Saved as "Sports Day", SD, an Off day, on 14 to 16. |
| G3 | PASS | PASS (P7) | `G3a-P7-a1` to `a7`, `G3b-P7-b1-bar`, `b2-day`, `b3-run`, `G3b-P7-b8-grid`, `G3c-P7-c2-confirm`, `G3e-P7-e2-grid`, the same on D | Each refusal stands at once above Save. THE LINE comes only when Thu 16 is picked. Three feet as expected: Save; Move…, Save, Delete; Save, Delete for the run. Undo gave back all three days. Not a listed expectation, but see FIND 1: the calendar moved 11 px on the phone when the first date was picked. |
| G4 | PASS | PASS (P7, and by finger in Chrome) | `G4abc-P7-1-foot-before`, `a-save-twice-0.1s` and `-1s`, `b-…`, `c-…`, `G4d-P7-…`, `G4e-D-e1-…`, `e2-…`, the same on D | Every press was done once. Undo held one step for each. The second tap opened nothing behind. The window stands above the slim bar, which shows nowhere inside it. A held Enter saved once; Space held on Delete deleted once, on the lift. |
| G5 | PASS | PASS (P7) | `G5abc-D-a1-ph` to `a5-merged`, `b1-grid`, `b6-grid`, `c-undo1` to `c-redo2`, `c7-reload`, `G5d-D-d3-grid`, `G5e-D-e-16`, the same on P7 | THE LINE named Wed 15 and Thu 16 each time under PH, never Sat 18 or Tue 14, and nothing under Off day. What was saved was what the window showed, and the reload held it. Kestrel saw nothing of 142's days. |
| G6 | **FAIL** (L; D passes) | not asked | `P2keysline-L-3-open`, `-4-arrow`, `-5-years`, `G6k-L-6-title-open`, `G6nine-L-n1-tab-look3` | One line fails, on L only: "whatever holds the keys is whole and in sight". The month and year lists hold the keys while their lower half, the lit row in it, is behind the words and the foot (FIND 2; four fresh worlds by the keys, one by the mouse). All else held: nothing slid on reaching Save, Move… or Delete; each box and date came clear with its ring; Escape closed only the list; Enter in On grid saved nothing. |
| G7 | done | done (P7) | `G7a-D-a1-grid`, `P3over-D-2-deleted`, `G7b-D-b1-refused`, `G7c-D-c1-year-end`, `G7c-D-c4-move-undone`, the same on P7 | Seven paths, below. FIND 3, 4 and 5 came from here. After each save the reload held what the grid showed. |

## 3. RECORDS

**G1**
- The foot after the Undo: Move… and Delete go, Save alone stands, and Save moves 82 px to the right (its left edge from 228.8 to 311), onto where Delete stood. After Redo all three are back and Save returns. No height changes. `G1a-P7-a1-foot-before`, `a2-undo-after-3s`.
- The passing note "Undid: the event “Polling Day” on 16 Jul" covers the whole foot, Save too, for 2.0 to 2.7 s; THE LINE above it stays readable. `G1a-P7-a2-undo-at-once`.
- (b) After Undo of the added row, Save says "That Event row is no longer there." After Redo that refusal still stands beside THE LINE, though the row is back (a known kind); Save then works. The Undo arrow calls the row "a Leave War setting". `G1b-P7-b5-save`, `b7-redo`.
- (c) No question came. Undo of the older Off day on 20 Jul left the typed "Voting Day" and "VD" in the window; Save wrote them. The "both ways" half could not be walked. `G1c-P7-c2-after`, `c5-grid`.
- (d) One mouse press on Undo closed the event window and undid nothing: the event stood, and the arrow still offered the same step. `G1d-D-d3-settled`.

**G2**
- The presets view opens at its top on all three sizes, though the event window had been slid to its end. Coming back, the event window also stands at its top, not where it had been slid, so on P7 and L the picked dates are out of sight until a swipe. `G2-P7-0-swiped`, `a2-presets`, `a4-back`.
- The question on ‹: "Discard what you typed?", under it "Event presets", Discard and Keep editing. After Keep editing both boxes were in sight.

**G3**
- The refusals, in order: "Pick a preset, or type a name." · "Pick its day — or its first and last day — on the calendar." · "Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again." The last still stood under THE LINE once Thu 16 was picked (known).
- (b) Deleting the run from its pencil brings no Undo note in the list; the bar's arrow is behind the list, so Undo meant closing the list first.
- (c) On a computer a click on the free day moves the event at once, with no Confirm; on the phone "Move this event here?" asks. So on D the cancel was pressed before a place was picked.
- (d) After the second ✕ the lines below move up one on the phone, 45 px. A tap sent 0.12 s later to where Polling Day's pencil had been opened the next line's event (PH, 9 Aug); a tap on the pencil where it now stood opened Polling Day. On D nothing moved.

**G4**
- Time between the two presses, as the page felt them. P7 in WebKit: Save 188 ms, Move… 111 ms, Delete 216 ms; by finger in Chrome 186, 111 and 151 ms. D: Save 275, Delete 255, Move… 147 ms: two of these are over the 0.2 s asked, because the page was busy saving.
- The refusal: "The short form is one to three letters or digits, with no space."

**G5**, the same on D and P7
- (a) PH: "Wed 15 Jul and Thu 16 Jul are already published. Publish them again so the crews earn OIL." · Off day: nothing · PH: the same sentence · Repeat each day: the same · One merged bar: the same.
- (b) Saved: one PH bar on 14 to 18; the list reads "Tue 14 – Sat 18 Jul PH Public holiday"; the schedule shows "1 pending" on Wed 15 and Thu 16 and none on Sat 18. Opened again, no line. With 14 alone, no line. With 14 to 15, no line, though Wed 15 had not gone out again yet: THE LINE speaks only of what this Save would newly put out of date. Saved: PH on 14 to 15.
- (c) Undo: "Undid: the event “PH” on 14–15 Jul", the bar is 14 to 18. Undo: "Undid: the event “PH” on 14–18 Jul", none. Redo: "Redid: the event “PH” on 14–18 Jul", 14 to 18. Redo: "Redid: the event “PH” on 14–15 Jul", 14 to 15. Wed 15 went out again as AL1. Name changed to "PX": no line. ✕ asked nothing (one box changed). The reload shows PH on 14 to 15.
- (d) On Wed 15: PH showed "Wed 15 Jul is already published. Publish it again so the crew earn OIL."; Off day, then Save at once, saved an Off day, no OIL question came, and the reload held it.

**G6**
- The words are not a stop of the Tab key. Nine days fit in two lines on D and L, so they never had to slide.
- The calendar's dates are one stop of the Tab key; the arrows move between dates.
- Enter in On grid takes the keys out of the box onto nothing; the next Tab goes on from there rightly.
- Escape: in the month or year list it closes the list, the keys back on the title; in the window, after changes, it brings "Discard what you typed?"; there it closes the question, the window stays, and the keys go to On grid, the last box typed in, not to ‹ where they had been.
- A down arrow in the month list turns the month at once, and Escape does not turn it back.

## 4. Leads, and My own paths

**My own paths**
1. *P1, P3aim: does picking a date move the calendar?* It did in G3. ＋ Event on P7, PH, tap 14 Jul: every date moved up 11 px, once, at the first pick only (the title strip goes from 70 to 59 px tall). Seen in two scripts. Then 14 tapped and a tap 6 px above the lower edge of where 16 had stood: 23 was picked, twice of two. On P8 the window's top moves instead and no date does. From a grid cell nothing moves. `P1list-P7-1-before`, `P1list-P7-2-tapped-14`, `P3aim-P7-2-picked`.
2. *P2: the lists behind the foot.* On L the lists are 284 px tall and 418 px stand free between title and foot, yet the window does not slide: they open from 390 to 674, the foot from 531. With THE LINE up July is wholly hidden; without it, the lower half of the row. Tab to the years slides the window 89 px, still 54 px short. On D whole. On P7 by a tap the lit row is in sight and only the lists' last rows are behind the foot. `P2keysline-L-3-open`, `P2keys-L-3-open`, `P2pressline-L-3-open`.
3. *P3over: a holiday over an Off day, then deleted.* FIND 4, on D and P7. The Off day is gone from the grid after the bar's delete (Undo of the save was not tried). `P3over-P7-2-deleted`.
4. *P3soon, P4: a small box that shuts by itself.* On a computer, an event pressed about 0.9 s after JUL, right after a reload: its small box flashed and shut, or never came, in 7 of 10 tries. The grid was still gliding to July, and its slide closes the box. Waiting 3 s: 5 of 5 stayed; without a reload 5 of 5; on P7 5 of 5. This machine was busy, so a person may never meet it. The pictures show only that no box stands (`P4reload900-D-1-at-once`, `P4reload900-D-1-after`); that it stood for a moment is the page's own reading.

**G7's paths, one line each** (each on D and P7)
- A PH repeated on 14 to 18 over a bar on 16 to 17: FIND 5. THE LINE was right about what Save would write: it named 14 and 15, not 16.
- A PH bar on 20 to 23 over an Off day on 21: FIND 4.
- A PH bar on 14 to 16 over a bar on 15 to 16: refused, "Those dates already carry a merged event on this line.", no line, nothing saved. Then Repeat each day: THE LINE names Tue 14 alone, the refusal still standing. Then This day and Save at once: only 14 saved.
- Sports Day as a holiday on 14 to 16, its Kind changed to Work and Save at once: THE LINE went, saved as a working event, no OIL question.
- The year's end: › on December shows January 2027 with every date grey; a press on 2 Jan does nothing and says nothing. 30 to 31 Dec saved. So a day no leave period covers cannot be picked.
- On P7: a new name typed over a saved event, its making undone, Save: no question, and the new name was saved. On D: a rename saved, undone, a third name saved: that one stands.
- A bar moved, and a one-day event moved: FIND 3. The Undo itself put the bar back rightly.

**Leads**
- "Reset to standard" at the foot of the presets view is drawn as a light grey raised button with white words, unlike the buttons beside it, on every size walked. `G2-P7-a2-presets`, `G2-L-a2-presets`.
- With one leave added, the Approvals tab counts 14 and the slim bar "12 pending" at the same moment. Not followed up. `G4abc-P7-1-foot-before`.

## 5. Where I had to look for a control

- P7: the date cells of July past the 14th are off the right edge; the grid was slid sideways.
- P7: the new preset's boxes are below the four presets, inside the list's own slide.
- P7: the calendar in the event window needs a swipe for its last weeks.
- D: with the Events list open, Undo is behind it; the list had to be closed.
- D: after the dates were pressed on Approvals, the grid stood on Ranger's leave and the event's day was under the names; the grid was slid back.

## 6. Not looked at, and why

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere (the title strip breaks onto two lines on P7; pictured only).
- G1 (c)'s question, both ways: no question ever came.
- "Not saved" and a full disc, the phone's keyboard, the window dragged by its title: not in these scenarios.
- In the phone engine the slide inside a window and along the grid was made by moving the window's own scroll, not by a finger; the finger was used only for G4 on P7.
- Whether FIND 3, 4 and 5 are older than this change: no other build was opened.
- Not every picture was opened. About 110 of the 502 were, among them deciding pictures of every scenario and size; many of the rest are the same step at another size or an extra stop of the Tab key, and were read by the steps' measures only.

## 7. Count

502 pictures. Branch `claude/cloud-walk-677-foot-g`.

END: 7 of 7
