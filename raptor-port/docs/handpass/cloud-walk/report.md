# Walk W10: a refused save, the first and the second press

- Commit: `651f19028de417c91671445f148b460ea6892118` (printed and matched)
- Bundle: `index-Bi-A2qxN.js`, `index-BkSOWee0.css`
- The app's date: Mon 5 Jan 2026, 09:00, UTC+08:00, clock left running
- Browsers: desktop installed Chrome 159.0.8154.112 at 1440 × 900; phone WebKit 26.5 at 402 × 874, touch
- Started 22 Dec 2026 23:21 UTC, ended 22 Dec 2026 23:58 UTC
- Branch: `claude/cloud-walk-530-landing-w10-1`
- Pictures: 751. Everything the scripts read is in `steps.txt`.

In a picture's name `-d-` is the desktop and `-p-` the phone; `-0` is the picture straight after the press, the same name without it the settled one.

| Scenario | Verdict |
|---|---|
| G1-54 | PASS, both sizes |
| G1-55 | FAIL on one part, the date heading (it loses nothing); every other part PASS, both sizes |
| G1-56 | PASS, both sizes |
| G1-57 | FAIL on two parts: "Other" cannot be pressed again; no files line in Changes. The other parts PASS. Case (16) NOT DONE |
| N-02 | PASS, both sizes |

## The faults

**1. After a refused press, the grey note covers "Other" in the ⋯ menu (G1-57). Both sizes, two fresh desktop worlds and one phone world.**
Refuse "Other" once, then open ⋯ again. The grey note is drawn on top of the open menu and hides the "Other" line completely; "Attach", "Post out" and "Post in" show above and below it. A press where "Other" stands lands on the note: the menu closes and nothing is filed. So the same button could not be pressed again with the refusal gone.
The note stands in the same place after a refused leave, CSE, OD or Attach, so "Other" should be hidden then too; I pressed it only after a refused "Other".
Pictures: `G57oth2-d-06-menu-after.png`, `G57oth2-d-08-other-again.png`, `G57oth2-p-06-menu-after.png`, `G57oth2-p-08-other-again.png`; before the refusal, `G57oth2-d-02-menu-before.png`.

**2. A file added to a bid that exists leaves no line in Changes (G1-57). Desktop.**
World W's bid went from one file to two (A, then A and B) with each good press, and Changes never told it.
- On screen, Changes, All changes, week of 9 Feb: after CSE only "CSE added · 10 Feb–11 Feb (under Unavailable)" (`G57linecse-d-02-changes.png`); after Move and after a plain ✕, "0 changes this week" (`G57linemove-d-02-changes.png`, `G57linex-d-02-changes.png`).
- In the stored history, the same for ✕, Move, CSE, Refuse, Give FO and OL, each in its own world, with no refusal before it: only the press's own lines, none about files.
- Adding the file in the one-day window told nothing either (`G57ctl-d-03-added.png`), so this is not about refusals.

**3. The date heading opens at the first press (G1-55). Both sizes.**
The expected line says the first press opens nothing. A press on the heading "TUE 10" opens that day's own window at once, with no note. The drag window stays open with his words, and nothing is saved or lost, so this may be meant: whoever reads this should judge. `G55men-d-10-head-1.png`, `G55men-p-10-head-1.png`.

## Scenario by scenario

### G1-54: PASS
- (a) ✕, Discard, ✕, Discard: the first round leaves the window with his words, the tick and B, and the head note "Blocked: the entries for 10–11 Feb changed. Your changes here weren’t saved. Tap ✕ again to close without saving them." The second closes. `G54a-d-04-a2-discard.png`, `G54a-d-08-a4-discard.png`; phone the same names with `-p-`.
- (b) By Escape, the same; the note says "Press Escape again to close without saving them." `G54b-d-03-b2-discard.png`, `G54b-d-06-b4-discard.png`.
- (c), (h) Keep editing, Escape on the card and a press off it, between the rounds: the window, his words and the note stay each time; then ✕ and Discard closes. Never a third round. `G54ch-d-06-h2-keep.png`, `G54ch-d-07-h3-esc.png`, `G54ch-d-10-h5-discard.png`.
- (d) A fast double tap on Discard, in both rounds, and on Keep editing counts as one. Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while the card stands do nothing. `G54d-d-04-d2-dbl.png`, `G54d-d-06-d3-dbl.png`.
- (e) Remark changed between, bridge off, ✕ and Discard: "Family trip two", the tick off and A with B are saved in one step. One Undo takes all back, Redo returns it, a reload keeps it. `G54e-d-04-e3-discard.png`, `G54e-d-06-e4-undo.png`.
- (f) A file alone on the bid: the note, then the second ✕ closes. `G54f-d-02-f1-x.png`, `G54f-d-04-f2-x.png`. RECORD, a file alone over two empty days, where there is no bid to keep it: ✕ asks "Discard what you typed?", with no note. `G54n-d-02-f4-x.png`. My next press put the card away; I did not press its Discard.
- (g) Post out with its outcome and its date changed, and refused words: the first round closes the posting and shows the drag window with his words and the note; the second closes it. `G54g-d-05-g2-x.png`, `G54g-d-07-g3-discard.png`, `G54g-d-11-g4-discard.png`.
- RECORD: "Trip", A and the tick on after every closing without saving, and Undo offers what it did at the start.
- RECORD, tries to save: one. In (a) to (d) and (h) the app was made to refuse one save only, so a second try would have gone through and shown in the record. None did.

### G1-55: FAIL on the date heading only
- ✕ twice, Escape twice: the first shows the note, the second closes. A second press at 0.3 s does nothing; at 0.6 s it closes. `G55ways-d-01-x-03s.png`, `G55ways-d-04-x-06s.png`, `G55ways-d-05-esc-03s.png`.
- A day tapped again at 0.3 s does nothing; tapped later it opens. `G55fast-d-01-day-03s.png`, `G55fast-d-02-day-late.png`.
- Escape held for about 1.6 s: only the note; a fresh press afterwards closes. `G55ways-d-06-esc-held.png`.
- ✕, Escape, Escape: Escape shows its own note first, then closes. `G55ways-d-09-mix-esc1.png`, `G55ways-d-10-mix-esc2.png`.
- His own picked day, an empty day, his other leave, another man's leave, an Event cell, Required and Available: the first press opens nothing; the second closes the window and opens what was tapped, once. `G55men-d-04-own-2.png`, `G55men-d-08-empty-2.png`, `G55men-d-20-anvil-2.png`, `G55rows-d-04-event-2.png`, `G55rows-d-12-req-2.png`, `G55rows-d-16-avail-2.png`; phone `G55man-p-04-man-2.png`, `G55rows2-p-07-req-2.png`, `G55rows2-p-11-ava-2.png`. On the phone Required and Available were behind "Manning", folded; I opened it first.
- With no window open, Required, Available and the heading open the same things. `G55plain-d-02-plain-req.png`.
- The date heading: fault 3 above.
- RECORD, the words on Event, Required and Available: the same note, "Tap the day again to open it without saving them." `G55rows-d-02-event-1.png`, `G55rows-d-10-req-1.png`, `G55rows-d-14-avail-1.png`.
- RECORD, two different cells: they count as one repeat. X showed the note, then Y closed the window without saving and opened Y at once, so the third press, X again, was never reached. `G55rows-d-18-xy-1.png`, `G55rows-d-20-xy-2.png`; the phone did the same.

### G1-56: PASS
After a refused ✕, one thing in between, then ✕ with the refusal still on:

| In between | What the next ✕ did | Picture of it |
|---|---|---|
| the till tick | note again; the one after closes | `G56c1-d-05-till-x2.png` |
| a file added | same | `G56c1-d-12-addfile-x2.png` |
| the new file taken off | same | `G56c1-d-19-offfile-x2.png` |
| words changed | same | `G56c1-d-26-words-x2.png` |
| words changed and put back | same | `G56c1-d-33-back-x2.png` |
| Inputs and back | same; the window and his words kept, the note gone on return | `G56c4-d-04-inputs-back.png`, `G56c4-d-07-inputsback-x2.png` |
| Approvals and back | same | `G56c6-d-06-approvals-back.png`, `G56c6-d-09-apprback-x2.png` |
| AM | closes without saving | `G56c2-d-05-am-x2.png` |
| Auto-approve | closes | `G56c2-d-10-auto-x2.png` |
| Grant OIL opened | closes | `G56c2-d-15-oil-x2.png` |
| a click and a selection in Remarks | closes | `G56c2-d-20-click-x2.png` |
| the viewer opened and closed | closes | `G56c2-d-27-viewer-x2.png` |

- Inputs and back, bridge off, one ✕: his words, the tick and A with B saved in one step; one Undo and Redo right. `G56c4-d-24-save-off.png`.
- RECORD, words put back: the note stays on screen, yet the next ✕ tries again.
- RECORD, a reload: the browser gives no warning. Afterwards the bid holds "Trip", the tick on and A; nothing is half saved, and the typed words are gone. `G56c5-d-09-reloaded.png`, `G56c5-d-10-reopened.png`.
- RECORD, two minutes in another tab: the note is still there and the next ✕ closes. The two minutes were jumped on the test clock, and the test browser may not truly hide a tab. `G56c5-d-03-tab-back.png`.

### G1-57: FAIL on two parts (faults 1 and 2); the other parts PASS
Every refused press showed one grey note, never amber, never "This change could not be saved.": "Blocked: the entries for 10–11 Feb changed. Nothing was saved. Check with the people affected."

| Press | Refused, then pressed again |
|---|---|
| waiting leave (OL) | PASS `G57pend-d-02-refused.png`, `G57pend-d-05-good.png` |
| Auto-approve leave (OL) | PASS `G57auto-d-02-refused.png`, `G57auto-d-05-good.png` |
| CSE, OD | PASS `G57cse-d-02-refused.png`, `G57od-d-02-refused.png` |
| Attach | PASS `G57atch-d-02-refused.png` |
| Other | the refusal PASS, the second press FAIL (fault 1) |
| Give FO | PASS, the note above Days `G57give-d-02-refused.png` |
| Approve, Refuse, Move | PASS `G57appr-d-02-refused.png`, `G57refu-d-02-refused.png`, `G57move-d-02-refused.png` |
| Delete's second tap | PASS `G57del-d-04-refused.png` |

- The note stood above the row pressed. For the four in rows, that is above the leave buttons for leave, CSE and OD, and above the actions for Approve, Refuse, Move and Delete.
- The pressed button did not move at all on either size (Attach and Other sit in a menu that closes, so they were not measured).
- The note stayed through typing, Duration, the Auto-approve switch and the tick, and went at the next press.
- For the ten that could be pressed again, the good press saved the change with his words in one step; one Undo took both back and Redo returned both, on both sizes. A reload kept it: desktop only.
- The refusal changed nothing saved, offered no Undo step and told nothing in Changes. Ranger's bell held one line, the good press's own, and none after Move or Give FO. Bell: desktop only.
- (12) Approve refused, then CSE refused: the note moves to the row pressed; only one. `G57twelve-d-02-r1.png`, `G57twelve-d-04-r2.png`.
- (13) Over "Type how many days", a refused Refuse and a refused Give each replace it with the one grey note. `G57twelve-d-06-dayserr.png`, `G57twelve-d-08-r3.png`, `G57twelve-d-10-r4.png`. Over the amber Delete question, the same. `G57thirteen-d-02-r1.png`. An older result line ("N decided") was NOT DONE: every good press closed the window, so I never had one on screen.
- (14) FCL over a refused bid: the amber line "Placing leave replaces all 2 days of Ranger's refused LL (10–11 Feb). Its remarks and Documents won't carry over." and the grey note stand together. `G57fourteen-d-03-fcl.png`.
- (15) Piston and Ranger: "… Nothing was saved for anyone. Check with the people affected." `G57fifteen-d-03-men.png`.
- (16) and anything at 125%: NOT DONE, as the order says.
- RECORD, the sync dot: the same grey before and after the refusal.

### N-02: PASS
| After the refused ✕ | Then |
|---|---|
| Delete tapped once | the note goes, "Delete 2 days for Ranger? Tap Delete again."; ✕ brings the note back; the next closes `G56c3-d-03-del1-mid.png`, `G56c3-d-05-del1-x2.png` |
| an approval also refused | "Nothing was saved."; ✕ brings the closing note; the next closes `G56c3-d-10-appr-refused.png`, `G56c3-d-13-appr-x2.png` |
| a letter typed and taken back; the page left and come back to | ✕ brings the note back; the next closes (table above) |
| AM; the click and selection; Auto-approve; Grant OIL opened | the next ✕ closes (table above) |

Nothing was saved in any of these; with the bridge off the next ✕ saved the words once. ✕ never closed without a note in sight, and no third ✕ was needed where the note had stayed.
These rows are the same runs as G1-56, not walked a second time.

## How it was done, and what was not looked at
- On the phone the "Selected days" window was opened by holding a pointer and moving it over the two days, then every press was a finger's tap. "Pick a range" was not used: it opens only in the one-day window, and that window does not offer it over a leave of several days. A finger's own drag was not tried.
- The one-day window's own refused saves were not walked.
- The phone's test browser says "Couldn't save that document"; files were judged on the desktop, and on the phone only by the bid's own list of files. That message covers part of the window in some phone pictures.
- To reach Approvals I scrolled the page up first: the tabs were off screen. In the first try (`G56c4-d-13-approvals.png`) the press did not land; `G56c6` is the one that counts.
- In `G55men` the words were saved between two parts by my own script closing the window with the bridge off. That is not the app's doing.
- The shared helper files were not changed or used; my own script did the pressing. Pictures were reduced to 128 colours to save space. Pictures of early test runs that stopped before their scenario were not kept.
- Fit and wrapping were not judged. No page error or console error was seen in any run.

END: 5 of 5
