# Walk W14: moves, and what the bell and Changes say of them

- Commit: 965137b05fb5a61bce693a634001b94796beb516
- Bundle: assets/index-D_IWQDv8.js
- App's date: Mon 13 Jul 2026, 09:00 (time zone set to eight hours ahead)
- Browsers: Chrome for Testing 159.0.8154.112 (desktop, 1440 x 900); WebKit 26.5 (phone, 402 x 874, touch)
- Started: 2026-12-23 04:03 UTC. Ended: 2026-12-23 05:33 UTC
- Branch: claude/cloud-walk-530-landing-w14-1
- Pictures: 1804. Names: scenario, then d (desktop) or p (phone), then the step. A name ending -0 is the picture right after the press.
- People: S = Saber (admin), R = Ranger (member), Piston (a second member, given a sign-in in the walk).

Result: 11 PASS, 2 FAIL (G3-40, G3-43). Every scenario was walked whole on the desktop and its deciding step on the phone; the parts left out are listed near the end.

## How it was read

- R's bell and most Changes readings were made in rebuilt worlds: the saved store was copied to a new browser, clock ten minutes later, and the reader signed in there. The copy does not carry the documents' contents. In G3-44 R signed in in the same browser.
- The phone's test browser cannot keep documents: "Couldn't save that document: it may be gone after a reload. Keep your own copy." The leave still kept its link to its document.

## Faults

**1. G3-40, both sizes. Typed words are lost with nothing said when their save is refused at the one-day window's Move (or its close).**
On a waiting two-day bid, change the remark, refuse the save (`lw.reqmeta`, 9 times), press Move. Expected: the window stays, the note above the row, no Move. Seen: the window closes, "Tap a day to move 2 entries" shows, no note at all, and the old words are still saved. The ✕ does the same: it closes at once, with no "Tap ✕ again to close". Seen in four fresh desktop worlds for Move and three for ✕, and in two phone worlds for each. Control: the same presses with no refusal save the new words. The drag window does it right in the same case: it stays, shows "Blocked:", no Move.
Pictures: G3-40-d-40a-move-held-press1.png, G3-40-d-40a-x-held-press1.png, G3-40-p-40a-move-held-press1.png, G3-40-p-40a-x-held-press1.png; the control G3-40-d-40a-move-plain-press1.png; the drag window G3-40-d-40a-move-drag-press1.png.
Note: refused once only, the words are saved and Move opens (G3-40-d-40a1-chip.png).

**2. G3-43, desktop. With the person window (or My leave) left up, a Move cannot be landed.**
Person window up, open the leave, All, Move, tap Thu 23. Expected: the leave lands. Seen: a new "Ranger, Thu 23 Jul" bid window opens over the Move strip, which still says "Tap a day to move 2 entries"; nothing moves. A second tap on Fri 24 does the same. Once the person window is closed the next tap lands it. The same for R's person window and S's My leave, each in two fresh worlds.
Pictures: G3-43-d-43a-R-land1.png, G3-43-d-43a-R-land2.png, G3-43-d-43a-R-land3.png (landed), G3-43-d-43a-S-land1.png.

**3. G3-43, phone. During a visit from Approvals, the slim "Approvals" bar covers the Move strip.**
Approvals, tap the bid's dates, open the day, Move, tap Thu 23. The bar lies over the strip: its words, Confirm and Cancel cannot be read or pressed. A press where Confirm stands reaches the bar, and nothing moves. Seen in two fresh worlds. On the desktop the bar covers only the strip's Cancel; the landing itself works.
Pictures: G3-43-p-rep-day.png, G3-43-p-rep-confirm.png, G3-43-p-40b-appr-land.png; desktop G3-43-d-rep-chip.png.

## Scenarios

**G3-17 PASS.** (a), (a'), (f), (i): R's bell has the two expected lines with the right days; nothing new after Undo; both back after Redo. The refusal on Fri 24 came back whole on Undo. Taps ring the new days. RECORD: the later run is listed on top; in Changes the whole Move is one line. G3-17-d-a_moved-bell.png, G3-17-d-a_moved-chg.png, G3-17-d-ap-undo.png, G3-17-d-f_moved-bell.png, G3-17-d-i_moved-bell.png; phone (a) G3-17-p-aP_moved-bell.png, G3-17-p-aP_moved-chg.png.

**G3-27 PASS.** Each shape gives the same bell line and Changes line by the one-day window, the drag window and the day's list. RECORD: the whole-leave choice on a three-day leave moves the whole (20–22 to 23–25); separate leaves show no All / one-day choice; an Approvals row and the person window have no Move. G3-27-d-s1-day-bell.png, G3-27-d-s1-day-chg.png, G3-27-d-s2-drag-bell.png, G3-27-d-s3-list-bell.png, G3-27-d-s1-appr.png, G3-27-d-s1-pw.png; phone G3-27-p-s1-day-bell.png, G3-27-p-s4-day-chg.png.

**G3-28 PASS.** RECORD: PM onto Tue is refused, "That lands on 21 Jul 26 which is already booked — pick another day."; nothing told, no Undo step. PM to Wed 22 and AM to Tue then go, each with its own line. The refused OL is replaced only when the PM lands on it, and Undo brings it back with its document. The two papers never swapped. G3-28-d-w1a-refused.png, G3-28-d-w1b-bell.png, G3-28-d-w21-chg.png, G3-28-d-w21-undo.png, G3-28-d-w22-bell.png; phone G3-28-p-w1a-refused.png, G3-28-p-w1b-bell.png, G3-28-p-w23_redone-bell.png.

**G3-29 PASS.** (a) and (b) tell only the day carried. RECORD (c): refused, "That lands on 23 Jul 26 which is already booked — pick another day."; no bell or Changes line, and the next Move's line is its own. G3-29-d-a-bell.png, G3-29-d-b-bell.png, G3-29-d-c-refused.png, G3-29-d-c_next-bell.png; phone G3-29-p-c-refused.png, G3-29-p-c_next-bell.png.

**G3-30 PASS.** Piston's bell has only Piston's days, R's stays silent for them. The different Move after Undo names only Tue 21 to Thu 23. RECORD the refusals: "That lands on 21 Jul 26 which is already booked — pick another day." (world 1) and the same for 22 Jul 26 (world 2). The phone's preview then Cancel told and changed nothing. The medical in world 2 was planted by the build's own set-up door, not filed by hand. G3-30-d-30a-2_piston-bell.png, G3-30-d-30a-3_other_move-bell.png, G3-30-d-30b-1-refused.png, G3-30-d-30b-4-bell.png; phone G3-30-p-30b-preview.png, G3-30-p-30b-3_preview_cancelled-bell.png, G3-30-p-30b-4-bell.png.

**G3-31 PASS.** 20 to 23 to 24, and 20 to 23 to 20: each Move has its own line; Undo twice and Redo twice go one Move at a time, bell and Changes following. There and back in one go leaves two lines. G3-31-d-31a_m2-bell.png, G3-31-d-31a_u1-bell.png, G3-31-d-31b_m2-bell.png, G3-31-d-31c-bell.png; phone G3-31-p-31a_r2-bell.png, G3-31-p-31b_m2-bell.png.

**G3-32 PASS.** Thu 30 – Fri 31 to Wed 29 – Thu 30, and Mon 3 Aug to Sun 2 Aug; nothing on Sat 1 Aug. Changes shows it in both weeks. Undo and Redo each write their line on the days travelled, none missing. Taps ring 29 Jul and 2 Aug. G3-32-d-32w2-bell.png, G3-32-d-32w2-chg.png, G3-32-d-32w2_undone-chg.png, G3-32-d-32w2-tap2.png; phone G3-32-p-32w2-bell.png, G3-32-p-32w2-chg.png.

**G3-40 FAIL.** Fault 1 above. The rest is as expected: a refused landing from the drag window, the one-day window, the day's list and the Approvals visit moved nothing and told nothing, and the second Move named its own days. RECORD: the strip then reads "Nothing to move." with Cancel; the words stayed saved after Cancel; one Undo takes back a Move, one more the words, one more the document (three in all); words with a document at Move make one documents line and one remarks line. G3-40-d-40b-drag-dest.png, G3-40-d-40b-all-dest.png, G3-40-d-40b-list-dest.png, G3-43-d-40b-appr-refused.png, G3-40-d-40b-all_second-bell.png, G3-40-d-40c-chg.png; phone G3-40-p-40b-all-confirm.png, G3-40-p-40b-list_second-bell.png. On the phone the refusal by the Approvals visit could not be reached (fault 3).

**G3-41 PASS.** "LL (PM) bid moved to Wed 22 Jul" and "… Thu 23 Jul"; still waiting until approved; the mornings never named; R's own move rang nobody; Approvals shows "Wed 22 – Thu 23 Jul, PM". RECORD: Changes reads "LL 28 Jul: moved from 24 Jul" with who and when, and the Undo line stands on the days told. G3-41-d-41a-bell.png, G3-41-d-41a-approvals.png, G3-41-d-41b-chg.png, G3-41-d-41b_undone-chg.png, G3-41-d-41c-bell.png; phone G3-41-p-41a-bell.png, G3-41-p-41a-approvals.png, G3-41-p-41b-chg.png.

**G3-42 PASS.** Both halves travel with their own words, document and hours; the bell has a line for each half. RECORD the number of Changes lines: one when both halves are the same kind, two for LL with OL. G3-42-d-42a-bell.png, G3-42-d-42a-chg.png, G3-42-d-42b-chg.png, G3-42-d-42c-bell.png; phone G3-42-p-42a-bell.png, G3-42-p-42c-chg.png.

**G3-43 FAIL.** Faults 2 and 3 above. The rest is as expected: once landed, the person window's and My leave's lines show the new days and take him there, and Undo brings the old back; the old Changes line cannot be pressed and never opened the other leave, the moved line lights the leave on Thu 23; the document opens before and after the Move; on the desktop, Back from the Approvals visit has "All" pressed and the bid outlined on its new days. G3-43-d-43a-R-line.png, G3-43-d-43a-S-line.png, G3-43-d-43c-moved.png, G3-43-d-43d-viewer-new.png, G3-43-d-43e-back.png, G3-43-d-43e-undo.png; phone G3-43-p-43a-S-line.png, G3-43-p-43c-moved.png.

**G3-44 PASS.** One bell line a decision, each naming Saber: OL approved, CSE "You were added", LL (PM) moved to Mon 27, LL moved to Tue 21 – Wed 22. From March, each leave line rings its new day in cyan. Remark, document and approval were kept; War bal was 8 before, after the Moves and at the end; no warning stood. Undo four times and Redo four times took everything back and brought it all again. The windows closed by Escape and by ✕. RECORD: the CSE line opens that entry's own window on the Inputs page, not the grid; READING: taken as its right place, so not a fault. G3-44-d-44-R-bell.png, G3-44-d-44-R-tap-Mon20.png, G3-44-d-44-R-tap-Wed29.png, G3-44-d-44-R-file.png, G3-44-d-44-R-inputs.png, G3-44-d-44-bal-before.png, G3-44-d-44-bal-after.png, G3-44-d-44_all-20-chg.png, G3-44-d-44_all-27-chg.png; phone G3-44-p-44-R-bell.png, G3-44-p-44-R-inputs.png.

**G4-13 PASS.** Both worlds end on 20, 21, 23, 24, 25 with the table's words and approvals on every day (documents matched on the desktop). World A tells "Wed 22 Jul, LL moved to Sat 25 Jul"; world B "Wed 22 – Fri 24 Jul, LL moved to Thu 23 – Sat 25 Jul"; Changes matches. Undo, Redo and reload the same. G4-13-d-4A-bell.png, G4-13-d-4B-bell.png, G4-13-d-4A-chg.png, G4-13-d-4B-chg.png; phone G4-13-p-4A-bell.png, G4-13-p-4B-bell.png.

## Leads (seen in passing, not part of a verdict)

1. **An old Redo stays offered after a different Move.** Piston's Move, then R's Mon 20 to Wed 22, Undo, then R's Tue 21 to Thu 23 instead: Redo is still lit, and pressing it brings the old Move back as well. R is told of both. The next Undo then takes back the other Move, not the one just redone. Both sizes. With no earlier step in the Undo list, Redo goes off as it should. LEAD2-d-piston-stale-redo.png, LEAD2-d-piston-then-undo.png, LEAD2-p-piston-stale-redo.png.
2. **Words typed for a second half go onto the first.** With an approved LL (AM) on the day, picking PM leaves the morning's words in the Remarks box; typing there rewrites the morning's remark, and the new LL (PM) gets none. The result was proved on the desktop; on the phone only the box was seen. LEAD1-d-2-pm.png, LEAD1-d-4-ll.png, LEAD1-p-2-pm.png.
3. **"moved from" its own day.** A leave moved away and back reads "moved from 21 Jul 26" while standing on 21 Jul. G3-31-d-31c-window.png.

## NOT DONE, within the scenarios

- Fit, wrapping and exact looks: pictures only.
- The documents' contents on the phone: the viewer opens there, but its page is blank (G3-43-p-43d-viewer.png, G3-43-p-43d-viewer-new.png). READING: the test browser's limit, not checked on a real phone.
- G3-43 on the phone: R's person window line after the Move was not read (the press missed; My leave stands for it), and the Approvals visit's Back after a Move could not be reached because of fault 3.
- G3-44: closing a window by a click outside it was not tried; on the phone, the person window's ✕ was not pressed.
- G3-17 (a'), (f), (i) and G3-42 with LL and OL were walked on the desktop only.
- On the phone several days were picked by "Pick a range", not by dragging.

steps.txt holds every step's log, my own mistaken runs included: a timeout, "NOT DRAWN" or "closed" line there is the script's, and that part was run again unless listed just above.

END: 13 of 13
