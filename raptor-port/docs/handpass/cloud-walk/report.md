# Walk W11 — report

- Commit walked: `651f19028de417c91671445f148b460ea6892118`
- Bundle: `assets/index-Bi-A2qxN.js`, styles `index-BkSOWee0.css` (built here from that commit; the build and the ordered checks command finished clean)
- The app's date: Mon 5 Jan 2026, clock 09:00 (UTC+08:00)
- Browsers: Chrome 159.0.8154.112, WebKit 26.5
- Start 23:21 UTC, 22 Dec 2026; last walk run ended about 23:59 UTC
- Branch: `claude/cloud-walk-530-landing-w11-1`
- Pictures: 828. Every step in order is in `steps.txt`.

**Reading the picture names.** `D` = desktop Chrome 1440×900. `P` = WebKit, 402×874, touch. `C` = Chrome with touch at 402×874.
`C` is there because on the phone engine a tap opens only the one-day window. The "Selected days" window needs a finger drag, which was done by touch in Chrome.
A name ending `-0` is the first moment after the press; the same name without it is the settled picture. `.png` is left off below.

**How the runs were made.** R is Ranger (member), Saber the admin. The starting world (R's LL 10–11 Feb with "Trip", till, and a PDF) was built once per browser by real presses. That saved state was then loaded into a fresh browser for each run; `C` started from the desktop one. "Refused" means the app's own test switch was armed to refuse the next save. The saved record was read before and after each press. No page error or console error was logged.

## Verdicts

| Scenario | Result |
|---|---|
| G1-61 | PASS (one part NOT DONE on WebKit) |
| G1-62 | PASS |
| G1-63 | PASS, with RECORDs |
| G1-64 | FAIL on one door (Move in the day's list); the rest PASS |
| G1-65 | PASS, with RECORDs (one press NOT DONE) |
| G1-68 | FAIL |
| G1-69 | FAIL on one part (tapping blank page outside); the rest PASS. May be as designed |

## G1-61 — PASS (D, C)

- **View box.** The first choice is refused and nothing moves: "Blocked: the entries for 10–11 Feb changed. Your changes here weren't saved. Choose that period again to leave without saving them." The second choice goes. `G1-61-view-D-03-view-1st`, `G1-61-view-D-05-view-2nd`, `G1-61-view-C-04-view-1st`, `G1-61-view-C-07-view-2nd`
- **Not refused.** Words, tick and file are saved and the period changes. Undo, Redo and reload are right. `G1-61-view-D-09-view-unrefused`, `-11-view-undo`, `-13-view-redo`
- **Approvals, "+2 pending in JAN - DEC 27".** The first press shows the passing note with "Tap it again to go there without saving them"; the second goes. `G1-61-appr-D-04-appr-1st`, `G1-61-appr-D-06-appr-2nd`, `G1-61-appr-C-04-appr-1st`
- **Clash line** (a clash was planted for Sat 9 Jan 27). Refused, then the second press goes and opens that day. `G1-61-clash-D-03-clash-1st`, `G1-61-clash-D-05-clash-2nd`, `G1-61-clash-C-03-clash-1st`
- **"Create the 2028 period" on the schedule** (D). The first press makes nothing; the second makes it. Its words say "Tap it again to go there", not "Press Create again…". `G1-61-create-D-03-create-1st`, `G1-61-create-D-05-create-2nd`
- **Bell, as R.** For a line in the other period, the first tap is refused and the line stays unread. For a line in the same period the window stays, nothing is saved, the list closes and the page moves to that day. After clicking into the window to copy the words, reopening the bell and tapping the line goes on that tap. `G1-61-bell-D-06-same-period`, `G1-61-bell-D-12-copy-words`, `G1-61-bell-D-16-far-after-copy`, `G1-61-bell-C-16-far-after-copy`
- **RECORD: the open bell list does not hide the note.** The list stays open and the note is readable. `G1-61-bell-D-10-far-1st`, `G1-61-bell-C-10-far-1st`
- **RECORD: a different line.** After one line for the other period was refused, tapping a *different* line for that period went at once. `G1-61-bell-D-12-other-line`
- **Two boxes** (AM and Reason). The card reads "Discard what you typed? / Selected days". Ctrl+Z, Ctrl+Y and Shift+Ctrl+Z change nothing while it is up. Keep editing keeps "Night duty". Discard, double-tapped, goes once only. `G1-61-boxes-D-03-boxes-ask`, `-05-boxes-keep`, `-08-boxes-discard`, `G1-61-boxes-C-10-boxes-discard`
- **P (WebKit).** A tap opens the one-day window, whose first outside tap just closes it (see G1-68), so the pictures `G1-61p-*` and `G1-61-*-P-*` show that window instead.
- **NOT DONE:** a fast double tap on Discard in WebKit. The first tap took 5–6 seconds in this test browser, so the second was not a fast double tap.

## G1-62 — PASS (D, C)

- **(a)** Refused twice as expected: "Tap Open for bidding again to continue without saving them." `G1-62-a-D-02-a-1st`, `-04-a-2nd`, `G1-62-a-C-02-a-1st`, `-04-a-2nd`
- **(b)** The words are saved in one Undo step; the bidding dates are unchanged. `G1-62-b-D-02-b-look`, `-06-b-undo`
- **(c)** The question card hangs from the chip; Keep and Discard both do as they say. `G1-62-c-D-02-c-ask`, `-04-c-keep`, `-08-c-discard`, and the same for `C`
- **(d)** One box typed in is lost with no question. `G1-62-d-D-02-d`
- **(e) RECORD:** with the Required panel open, holding a number and "From 10 Feb on", there is no question. The dates window opens over the panel and the panel stays. `G1-62-e-D-04-e-ask`, `G1-62-e-C-04-e-ask`
- **(f)** (D) Cancel leaves the dates; Apply saves 12–17 Jan; the Undo steps are separate. `G1-62-f-D-05-f-cancel`, `-07-f-apply`, `-09-f-undo`, `-11-f-undo2`
- **(g)** R's window stays through the look; its ✕ saves. `G1-62-g-D-04-g-shut`, `-06-g-x`, `G1-62-g-C-06-g-x`
- **(h)** On the last row, with a long remark: refused, then goes. `G1-62-h-D-09-h-1st`, `-11-h-2nd`, `G1-62-h-C-09-h-1st`, `-11-h-2nd`. See lead 3.
- **P (WebKit):** with the one-day window up, the first tap on the chip only closes that window. `G1-62-a-P-02-a-1st`

## G1-63 — PASS (D, C), with RECORDs

- **(a)** The words are on the bid after signing in again. `G1-63-a-D-03-a-again`, `G1-63-a-C-05-a-again`
- **(b)** Refused: "Press Logout again to leave without saving them." The second press signs out. `G1-63-b-D-02-b1`, `-04-b2`
- **(c)** The same on the phone size from ☰, with the menu opened again for the second press. `G1-63-b-C-04-b1`, `-06-b2-menu`, `-08-b2`
- **(d)** From Inputs: a passing note first, then the second press leaves. `G1-63-d-D-02-d1`, `-04-d2`, `G1-63-d-C-04-d1`
- **(e)** Help with two boxes: the card is headed "Report a problem". Keep keeps both. Discard, with the Leave War words refused, leaves him signed in with the report exactly as typed. `G1-63-e-D-02-e1`, `-04-e-keep`, `-08-e-discard`, `-10-e3`. See lead 4.
- **(f) RECORD** (D): one box in each of two forms: no question, signed out, both lost. `G1-63-f-D-02-f1`
- **(g)** With words refused, the Tracker asks nothing at first and its edits are still there. The second Logout asks: "You have unsaved chart edits on "2026". Save them before logging out?" with Stay / Discard them / Save them. `G1-63-gr-D-02-gr1`, `-04-gr2`
  - Save: words and chart both saved. `G1-63-gsave-D-04-gv-save`
  - Discard them: chart edit dropped, words saved. `G1-63-gdisc-D-04-gd-disc`
  - **RECORD, Stay when the words can be saved:** the words are saved on the bid, the window is closed, the chart edits are kept. `G1-63-gstay-D-04-gs-stay`, `-05-gs-lw`
  - **RECORD, Stay when the words were refused:** he stays signed in, but the Leave War window is gone and its words are lost. The note still reads "Press Logout again…". `G1-63-gr-D-06-gr-stay`, `G1-63-gr-C-10-gr-stay`
  - Discard on the Help card, then Stay on the chart question: the report is gone, the chart edits are kept. `G1-63-ds-D-04-ds-discard`, `-06-ds-stay`
- **(h)** A changed Input window: the card is headed "New input". A second Logout press with the card up only closes the card. `G1-63-h-D-03-h1`, `-05-h2`. At phone size the Input window covers the screen, so Logout cannot be reached: that part NOT DONE. `G1-63-h-C-01-h-input`
- **(i)** (D) The one-day window with two boxes: the card is headed "Ranger, 10–11 Feb". `G1-63-i-D-02-i1`, `-04-i-keep`
- **(j)** A Move picked up: Logout signs out. Signed in again there is no move mode and no ring to be seen. `G1-63-j-D-04-j1`, `-05-j-again`, `G1-63-j-C-07-j-again`

## G1-64 — FAIL on one door, the rest PASS (D, C)

**FAIL: Move in the day's list, with its remark refused.** Move does not go. The typed remark is emptied. All that is said is a small amber "Couldn't change that" at the foot, not the grey passing note. The button also moves up about 23 pixels as that line appears. The second press goes. With nothing refused, Move goes on the first press. Seen twice at each size. `G1-6x-listmove2-D-02-lm-1`, `G1-6x-listmove2-C-02-lm-1`, then `-04-lm2-1`; not refused: `G1-6x-listmove-D-04-list-move`

These each go ahead on the first press with one grey note in front, "Blocked: the entries for 10–11 Feb changed. Your changes here weren't saved.", and the record unchanged:

- A drag on the event row: `G1-64-event-D-02-event`, `-C-02-event`
- A drag on the Required row: `G1-64-req-D-02-req`, `-C-02-req`. In the `C` run the note said 10–12 Feb, because the finger drag had taken in a day more.
- Events… then Move…: `G1-64-events-D-08-evmove`, `-C-08-evmove`
- Another squadron (149): `G1-64-sqn-D-02-sqn`, `-C-02-sqn`
- Member view: `G1-64-member-D-02-member`, `-C-02-member`
- A bell line pressed over the board: `G1-64-board-D-05-board-line`, `-C-05-board-line`
- A new drag, on `D` with Timing open: the note is in front and readable. `G1-64-newdrag-D-02-newdrag`, `-C-02-newdrag`

**Create in "New leave war":** the first press makes nothing, the second makes the period. `G1-64-create-D-05-create-1st`, `-07-create-2nd`, `G1-64-create-C-05-create-1st`, `-07-create-2nd`. See lead 1.

The midnight strip was left out, as ordered.

## G1-65 — PASS, with RECORDs (D; Approve, LL, Delete, Give and the mixed days also C)

- **RECORD:** with Reason "Night duty" and Given by "Ops" typed, Approve, Refuse, LL, Delete (two taps) and Move (then Cancel) ask no question. The window closes and both boxes are lost with nothing said. No award is made and there is no empty Undo step. `G1-65-approve-D-02-approve`, `G1-65-refuse-D-02-refuse`, `G1-65-ll-D-02-ll`, `G1-65-del-D-04-del2`, `G1-65-move-D-02-move`, `-04-move-cancel`; phone size `G1-65-approve-C-02-approve`, `G1-65-ll-C-02-ll`, `G1-65-del-C-04-del2`
- **RECORD:** Give with AM changed gives a whole-day FO on each day. The AM is ignored without a word. `G1-65-give-D-02-give`, `G1-65-give-C-02-give`
- **Mixed days,** Approve over 9–11 Feb: "2 decided. 1 skipped (no bid, or filed on the Inputs page)." The window and every box stay. `G1-65-some-D-02-some`, `G1-65-some-C-02-some`
- **R** (who has no Grant OIL): LL is saved with the AM and the remark. `G1-65-memb-D-02-memb-ll`
- **NOT DONE:** the CSE press. CSE is not offered while Grant OIL is open.

## G1-68 — FAIL (D, P; each seen in several fresh worlds)

- **FAIL: one-day window, remark refused.** Left by ✕, an outside tap, Escape (D only) or Logout, the window closes, the typed remark is gone and nothing is said. The record still reads "Trip". `G1-68-x-r-D-01-typed` then `-04-x-settled`, `G1-68-x-r-P-04-x-settled`, `G1-68-out-r-D-03-outside-settled`, `G1-68-out-r-P-03-outside-settled`, `G1-68-esc-r-D-03-escape-settled`, `G1-68-log-r-D-04-logout-settled`, `G1-68-log-r-P-04-logout-settled`. With nothing refused the same ways out save the remark (`G1-68-out-ok-D-03-outside-settled`, `-P-03`).
  - Logout: the first press only closes the window, silently; the second signs out.
- **FAIL: its leave press (OL), refused.** Both pending and with Auto-approve on, the window closes, nothing is placed and nothing is said. `G1-68-leave-D-03-leave-settled-0`, `-06-leave-settled-1`, `G1-68-leave-P-03-leave-settled-0`, `-06-leave-settled-1`
- **FAIL: closed-day window** (R). A refused remark is lost silently on ✕. Its Delete, refused, closes the window silently with the record whole. `G1-68-closed-D-07-closed-x-settled`, `-12-closed-del-settled`, `G1-68-closed-P-07-closed-x-settled`, `-12-closed-del-settled`
- **FAIL in part: the day's list.** Leaving the box, refused, says "Couldn't change that" and empties the box; the same words typed again are saved. But Logout with the box active closes the list, loses the words and says nothing; the second press signs out. `G1-68-list-D-03-list-blur`, `-04-list-again`, `-07-list-logout`, `-10-list-logout2`, `G1-68-list-P-07-list-logout`
- **Beside it, the drag window's same leave press:** the note reads "Blocked: the entries for 24–25 Feb changed. Nothing was saved. Check with the people affected." and the window and remark stay. `G1-68-side-D-06-side-settled-1`
- **FAIL in part: a damaged week** (D, C; planted by making the saved week of 9 Feb unreadable). The grey note reads "Blocked: this week's saved copy could not be read, so it can't be edited. Nothing was saved. Report it with "Report a problem" on the Help page." An amber line adds "That could not be saved — change it on the Inputs page." The window stays, but the typed remark goes back to "Trip", and the note does not say which week. `G1-68-damaged-D-04-dmg-x`, `G1-68-damaged-C-04-dmg-x`
- **NOT DONE:** Escape on P.

## G1-69 — FAIL on one part, the rest PASS (D, C)

- **R's three-day bid,** 4–6 Feb with remark and file, is saved whole. `G1-69-main-D-03-R-bid`, `G1-69-main-C-03-R-bid`
- **Grant OIL 0.3** is refused: "Days come in halves — 1, 1.5, 2 …". Corrected to 1 the message clears and the button reads "Give FO". The FO on three days and the remark are saved together; one Undo takes both, Redo returns both. `G1-69-give03-D-05-g03`, `-06-g1-typed`, `-08-g1`, `-10-g-undo`, `G1-69-main-D-12-undo`, `-14-redo`, and the same for `C`
- **Delete:** the first tap reads "Delete 3 days for Ranger, including 3 OIL awards (…)? Tap Delete again." The second deletes; Undo restores it all; a reload shows the same. `G1-69-main-D-16-del1`, `-18-del2`, `-20-del-undo`, and the same for `C`
- **Ways out:** ✕, Escape and a tap on another man's day each save the words and close; the day tap opens that day. `G1-69-closers-D-02-x`, `-04-esc`, `-08-day`, and the same for `C`
- **FAIL, may be as designed (host to decide):** a tap outside on the blank page margin, the sync dot, a group heading or a date heading does not close the window. `G1-69-closers-D-06-out`, `G1-69-outside-D-02-pt0`, `-04-pt1`, `-06-pt2`, and the same for `C`
- **Open for bidding** looked at and shut. `G1-69-closers-D-10-chip`, `-12-chip-shut`
- **Other places:**
  - Inputs, February calendar: "Ranger · LL" on 4–6 Feb. `G1-69-inputs-D-05-cal-feb`, `-C-05-cal-feb`
  - R's bell: "Your leave Wed 4 – Fri 6 Feb LL approved · Saber", and its tap goes there. `G1-69-screens-D-12-R-bell`, `-14-R-bell-line`
  - Changes, under All changes: "LL approved on the Leave War 4 Feb–6 Feb". `G1-69-changes-D-07-chg-All`, `-C-07-chg-All`
  - The person window lists it as Approved, and the other period opens. `G1-69-screens-D-16-R-person`, `-17-R-2027`

## Leads (seen in passing; not judged)

1. **The note covers the button it tells him to press again.** In "New leave war" it lies over Create, on the desktop and at phone size. `G1-64-create-D-05-create-1st`, `G1-64-create-C-05-create-1st`. It also covers Save in the event window and Apply in the Required panel. `G1-64-event-D-02-event`, `G1-64-event-C-02-event`, `G1-64-req-D-02-req`. After the second Create has worked, the note still says to press Create again. `G1-64-create-D-07-create-2nd`
2. **The page scrolls by itself after a refusal.** On the desktop the View box, the Open for bidding chip and the clash line go off the top, though the note says to press them again. `G1-61-view-D-03-view-1st`, `G1-62-a-D-02-a-1st`, `G1-61-clash-D-03-clash-1st`. At phone size the clash line stays in sight: `G1-61-clash-C-03-clash-1st`. The second View choice on the desktop was made by the script with the box out of sight. READING: a person would have to scroll back first.
3. **Last row at phone size:** after the refusal the page jumps back to the row and the chip is about 845 pixels above the screen. `G1-62-h-C-09-h-1st`
4. **Help and Logout go round:** after Discard with the words refused the note says "Press Logout again to leave", but the next Logout asks the card's question again. Whether pressing Discard that second time gets him out was not walked. `G1-63-e-D-08-e-discard`, `-10-e3`
5. **The passing note stays up** after the second press has already gone through. `G1-61-appr-D-06-appr-2nd`

## Not walked

- A fast double tap on Discard in WebKit.
- CSE with Grant OIL open (the app does not offer it).
- Logout from inside the Input window at phone size (it is covered).
- Escape on the one-day window in WebKit.
- Discard pressed a second time in lead 4.
- Fit, wrapping and exact look, in every scenario: NOT DONE, as ordered.
- WebKit for the "Selected days" window: Chrome with touch stood in for it.

END: 7 of 7
