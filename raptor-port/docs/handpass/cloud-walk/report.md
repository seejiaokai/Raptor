# Walk W17: second walker, refused saves (LW-UNDO-LANDING)

- **Commit:** `965137b05fb5a61bce693a634001b94796beb516`
- **Bundle:** `assets/index-D_IWQDv8.js`, `assets/index-DlxQzlTS.css`
- **The app's date:** Leave War, 5 Jan 2026 ("Open for bidding 5 Jan – 31 Mar"). N-01 and N-05: Tue 14 Jul 2026.
- **Browsers:** D = Chrome 159.0.8154.112 at 1440 × 900. P = WebKit 26.5 at 402 × 874, touch, scale 3.
- **Times (UTC+08:00):** start 12:01, walking ended 12:38, Wed 23 Dec 2026.
- **Pictures:** 731, named `<row>-<size>-<case>-<step>.png`; `-0` is the one straight after the press. Colours were cut to 256 a picture to make them smaller. Every reading is in `steps.txt`.

## Verdicts

| Row | Verdict | In one line |
|---|---|---|
| G1-54 | PASS (B) | First round keeps the window, second closes it, one try to save |
| G1-57 | **FAIL** (B) | 10 of 11 presses pass. After a refusal the grey note covers "Other" in the ⋯ menu, so it cannot be pressed |
| G1-63 | PASS (B), with RECORDs | Logout behaves as written. Refused words in the one-day window are lost with nothing said (RECORD) |
| G1-67 | PASS (B) | Nothing saved by any press that does nothing. A blank amount is not refused (READING) |
| N-05 | **FAIL** on Move (D); the rest PASS | Move gives a wrong reason and never names the damaged week |
| N-01 | **FAIL** | Sending back or refusing a leave of 25 files in its own window leaves 20, with nothing said on the window |

## Faults

**1. N-01: five files dropped by a send-back.** An approved leave held 25 files (20, then 5 on the Inputs page). In its own window, "Approved" pressed to send it back: 25 became 20, and N21 to N25 were gone. Every note on screen was recorded during the press and none spoke of files. Changes does carry a line, "25 documents" to "20 documents". Undo brings back 25. Without Undo, approving again leaves 20, also after a reload. Seen in three desktop worlds and two phone worlds. "Refuse" in the same window also gives 20 (one world, D).
Pictures: `n01-D-back-own-before.png` (25), `n01-D-back-back-0.png`, `n01-D-back-own-after.png` (20), `n01-P-back-own-after.png`, `n01-D-ownrefuse-own-refuse.png`.

**2. N-01: the drag window will not refuse a 25-file leave.** Refuse with nothing added is blocked: "Blocked: Ranger's leave on 20 Jul would have 25 files, and it can hold only 20. Nothing was saved. Take a file off or add fewer." No file is lost, but nothing was being added, and this window shows none of the 25 to take off. So the two windows answer the same press differently. D and P. `n01-D-s2-refuse25.png`, `n01-P-s2-refuse25.png`.

**3. G1-57: "Other" is under the grey note.** With a refusal's note above the leave buttons, ⋯ opens its menu behind the note. "Other" is hidden and "Post out" partly so. A press on "Other" lands on the note: the menu closes and nothing is filed. With no note, the same item works. Seen twice at each size, in fresh worlds, after a refusal of Other and after one of CSE. `g57o-D-cse-menu-no-note.png`, `g57o-D-cse-menu-with-note.png`, `g57o-D-cse-other-pressed.png`, `g57o-P-cse-menu-with-note.png`.

**4. N-05: Move blames the day landed on.** Leave of 26–27 Jul, the week of 27 Jul damaged. Landing on 16 Jul, 22 Jul or 5 Aug gives "That lands outside what you can edit — pick another day." No other day can work, and the damaged week is not named. With nothing damaged the same move to 16 Jul goes through. The leave stayed as it was. READING: the row quotes no line for Move; this is judged by "what stayed is told". `n05-D-move-moved.png`, `n05-D-move2-to07-16.png`, `n05-D-move2-to08-05.png`, control `n05-D-moveok-ok.png`.

## G1-54: PASS, D and P

- (a), (b) First ✕ or Escape, then Discard: the window stays, the words stay, and the head note reads "Blocked: the entries for 10–11 Feb changed. Your changes here weren't saved. Tap ✕ again to close without saving them." (or "Press Escape again to close…"). The second round asks once more and closes. Saved afterwards: "Trip", till on, A alone, no Undo step. `g54-D-a-2-discard1.png`, `g54-D-a-4-discard2.png`, `g54-P-b1-2-discard1.png`.
- **Tries to save: exactly 1.** With only one refusal set, a second try would have saved the words; they were not saved. D and P (a1, b1).
- Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while the card stood did nothing.
- (c) Keep editing keeps everything, and the next ✕ asks again. (d) A fast double tap on Discard counts as one. `g54-D-d-dbl.png`
- (e) New words saved in one step. Undo, Redo and a reload agree. `g54-D-e-e-go.png`
- (f) A file alone over empty days: the card, then closed, nothing saved. `g54-D-f-f-card.png` (g) Two changed posting boxes: the card names "Post out: Ranger", then closes; nobody posted. `g54-D-g-g-card.png`
- (h) Keep editing, Escape on the card and a press off it each leave the window and note as they were; ✕ and Discard then close. `g54-D-h-h-go.png`
- RECORD (D): refused at ✕, then left by Escape, the app tries to save again, and that time it saved. `g54-D-i-i-esc.png`

## G1-57: FAIL on "Other"; the other ten PASS, D and P

Each press refused once: one grey note above the row pressed (Give: above Days), "Blocked: the entries for 10–11 Feb changed. Nothing was saved. Check with the people affected." No amber, no "This change could not be saved." Nothing in storage changed. The note stayed through typing, Duration, the switch and the till.

| Press | Box still | Good press: steps | One Undo takes both | Reload the same | Ranger's bell |
|---|---|---|---|---|---|
| OL, waiting | yes | 1 | yes | yes | "LL bid changed to OL" |
| OL, Auto-approve | yes | 1 | yes | yes | "OL added and approved" |
| CSE | yes | 1 | yes | yes | "CSE Tue 10 Feb You were added" |
| OD | yes | 1 | yes | yes | "OD Tue 10 Feb You were added" |
| Attach | ⋯ yes | 1 | yes | yes | "Attach Tue 10 Feb You were added" |
| **Other** | ⋯ yes | **0: cannot be pressed** | – | – | – |
| Give FO | yes | 1 (2 awards and the words) | yes | yes | nothing new |
| Approve | yes | 1 | yes | yes | "LL approved" |
| Refuse | yes | 1 | yes | yes | "LL refused" |
| Move | yes | 1 (the words; the move not landed) | words only | yes | nothing new |
| Delete, second tap | sides and foot still; grows up 14 px for "Delete — sure?" | 1 | yes | yes | "LL bid deleted" |

- No bell line came from any refusal. Changes, read for Give only: one documents line, "1 document" to "2 documents", none from the refused press.
- Pictures: `g57-<size>-<ol, olauto, cse, od, attach, other, give, approve, refuse, move, del>-refused.png` and `-good.png`.
- (12) A second refusal in another row: the note moves there, never two. `g57b-D-n12-fcl.png`
- (13) Over the below-zero line and over "Days come in halves — 1, 1.5, 2 …": the old line goes, one grey note stands. An older "N decided" line was not tried. `g57b-D-n13-over-line.png`, `g57b-D-n13-over-err.png`
- (14) The amber replacement line and the grey note stand together. `g57b-D-n14-fcl1.png`, `g57b-P-n14-fcl1.png`
- (15) Two men: "Nothing was saved for anyone." Neither man changed. `g57b-D-n15-men.png`
- (16) full height, reduced motion, and 125%: **NOT DONE** (left to the PC list).
- RECORD: the sync dot looked the same before, during and after every refusal.

## G1-63: PASS, D and P where named

- (a) D. Signed out at once. Signed in again: the words, till off and both files are on the bid; the change is under Saber's account. `g63-D-a-out.png`
- (b) D and P. Still signed in: "…Press Logout again to leave without saving them." The second press signs out; the bid still reads "Trip". `g63-D-b-first.png`, `g63-P-b-first.png`
- (c) P. The note shows after the menu closes; ☰ and Logout again leaves. `g63-P-b-second.png`
- (d) D and P. From Inputs, the same note at the foot of that page. `g63-D-d-first.png`, `g63-P-d-first.png`
- (e) D and P. The card names "Report a problem". Keep editing keeps it. Discard with words refused: still signed in, the report exactly as typed. `g63-D-e-discard.png`, `g63-D-e-after.png`
- (f) RECORD, D. One box in each of two forms: no question. The words were saved, the Help text went, signed out. `g63-D-f-ask.png`
- (g) D; Stay and refused words also P. Words that save go first, then the Tracker asks "Save them before logging out?".
  - RECORD Stay: still signed in, words saved, picked days closed, chart edits still there. `g63b-D-gStay-answer.png`
  - Save and Discard both sign out. `g63b-D-gSave-answer.png`, `g63b-D-gDiscard-answer.png`
  - Words refused: the Tracker asks nothing and keeps its edits; the second Logout asks. `g63b-D-gRefused-ask.png`, `g63b-D-gRefused-second.png`
- (h) D PASS: the card names "Ranger, 19 Jan → 21 Jan". Discard with words refused leaves the Inputs window as typed. `g63b-D-h-go.png` P RECORD: that window covers ☰, so Logout cannot be reached until it is closed. `g63b-P-h-inpwin.png`
- (i) **RECORD, D and P: looks like a fault.** The one-day window covers Logout, so the first press only closes that window. With its save refused, the typed remark is gone and nothing is said. The same by ✕ (D, P), Escape and a press outside (D). `x3-D-x-x-0.png`, `x3-P-x-x-0.png`, `g63b-D-i2-one.png`
- (j) D PASS. Logout with a Move picked up: signed out; no move mode or ring on return, the leave unmoved. `g63-D-j-back.png`

## G1-67: PASS, D and P

"Nothing saved" means no row of storage changed, no Undo step, the window and words kept, and no "Saving…" seen.

- LL: "Nothing could be written. Those cells are already holding leave or a medical." CSE, OD, Attach, Other: "10 Feb 26 already holds a CSE — left as it is" (and so on). Then ✕ saves the words alone, one step. `g67-D-ll-LL.png`, `g67-D-cse-CSE.png`
- Amounts: 0.3 and 1.25 "Days come in halves — 1, 1.5, 2 …"; 0, -1 and abc "Type how many days"; 366 "That is more than 365 days". `g67-D-oil-give0.3.png`, `g67-D-oil-give366.png`
- **READING, blank:** emptying the box lights FO · 1 and the button reads "Give FO". Pressing it gives one day on each day, so blank is not refused. It does what the button says. The award and words are one Undo. The row's separate "correct to 1" was not reached. `g67-D-oil-blank.png`
- Grant abandoned at 0.3, then ✕: the words alone, one step, no credit. `g67-D-gone-x.png`
- Approve over leave already approved: "Nothing to decide — 2 already approved." `g67-D-elig-Approve.png` Delete with nothing to delete: not tried.
- Redo lit first: still lit after a refusal, a do-nothing LL and a refused amount. `g67-D-redo-LL.png`
- The demo never yet saved: the same; nothing saved until ✕. `g67-D-fresh-LL.png`
- Added, Auto-approve on over leave already approved (D): nothing saved, the same LL line. `g67-D-autoon-LL.png`
- Added, a posting exactly as saved: Post out is dim, nothing saved. `g67-D-post-post2.png`
- RECORD: ✕ saving a new remark on an approved leave adds one line to Ranger's bell. Undo takes it back.

## N-05: FAIL on Move, the rest PASS (planted)

The order's storage key does not exist in this build. The one used was `raptor:weeks/u142@20-07-2026#2`, and a note was typed on the Wednesday too, so that its row existed. On the phone the week was opened by the local bridge, as no button for it was on screen. Edit Schedule said "This week's saved copy could not be read, so it can't be shown." `n05-D-refuse-week-damaged.png`

- 20–22, "Private", Refuse (D, P): nothing changed on any day, the words stay, the note names the week of 20 Jul. `n05-D-refuse-private.png`
- Remark cleared, Refuse (D, P): "1 decided. 2 not changed: the saved copy of the week of 20 Jul could not be read, so it can't be edited." `n05-D-refuse-cleared.png`
- Wed alone with "Private" (D): refused and the remark saved, on that day only. `n05-D-wed-wed.png`
- Delete over 20–23, one day empty (D, P): "1 deleted. 2 not deleted: the saved copy of the week of 20 Jul…" `n05-D-del-del-2.png`
- The leave's own window, Refuse and Delete (D, P): the grey note, nothing changed. `n05-D-own-own-refuse.png`, `n05-D-own-own-del1.png`
- The day's list (D): Refuse on the approved morning changes nothing, but says "20 Jul 26 is on a locked week — not changed". The week is unreadable, not locked. The waiting afternoon is refused as asked. `n05-D-list-refuse0.png`
- Approvals, Refuse on the waiting Wed 22 (D): goes through. `n05-D-appr-appr-after.png`
- Sun 26 alone, Delete and Refuse (D, P): "Blocked: the saved copy of the week of 27 Jul…", the whole leave kept, the right week named. The "Only part…" lines never appeared. `n05-D-sun-sun-2.png`, `n05-D-sun-sun-refuse.png`
- ✕ with words (D): the note names the week of 27 Jul; the second ✕ closes. `n05-D-x-x.png`
- Move (D): fault 4.
- SAVED: in every case the leave read the same after a reload, and the damaged week's rows were the same letter for letter. "Already decided, or filed on the Inputs page" never appeared.

## N-01: FAIL (faults 1 and 2)

| Step | Files saved |
|---|---|
| 1. Waiting LL, 20 added, closed | 20 |
| 1. One more, ✕ / ✕ again | 20, "would have 21 files, and it can hold only 20" / 20, closed |
| 1. One more, Approve, Refuse or OL | 20 each time, refused, the file still in the window |
| 2. Approved with 20, five more on Inputs | 25 |
| 2. Drag window, Refuse, nothing added | 25, **blocked** |
| 2. **Sent back in its own window** | **20** |
| 2. Undo / Redo / reload | 25 / 20 / 20 |
| 2. Approved again / Undo / reload | 20 / 20 / 20 |
| 2. Refuse in its own window / Undo | **20** / 25 |
| 3. Halves of 11 and 10, whole-day LL / Undo / Redo / reload | 21 / 11 and 10 / 21 / 21 |
| 3. The same, one new file added first | 11 and 10, refused ("would have 22 files") |
| 3. The same, Auto-approve on / Undo / Redo / reload | 21 / 11 and 10 / 21 / 21 |
| 4. Next-door days of 11 and 10, second approved / Undo / Redo | 11 and 10 throughout, none lost |
| 5. The sent-back bid: remark changed / one off / two off / one added / reload | 20 / 19 / 18 / 19 / 19 |

- Step 4 RECORD: the two days did not become one leave. With 3 and 2 files they did not either.
- Step 5 could not start from 25, because the send-back had already cut it to 20.
- Sizes: D for all; P for step 2 (but not Refuse in its own window) and the first whole-day LL of step 3. P gave the same counts.
- Pictures: `n01-D-s1-x21.png`, `n01-D-s1-approve21.png`, `n01-D-s3-whole.png`, `n01-D-s3b-whole.png`, `n01-D-s3c-whole.png`, `n01-D-s4-join.png`, `n01-D-s5-own25.png`.

## Leads

- Refuse pressed over a bid already refused says "None of those could be decided — a decision needs a bid, not a leave filed on the Inputs page." The days do hold a bid. Approve's line in the same case is right. `g67-D-elig-Refuse.png`
- The bell names only the first day of a two-day CSE, OD or Attach. `g57-D-cse-bell.png`
- With the clock on Tue 14 Jul, Edit Schedule marks "Monday Jul 13 · Today", while the Leave War marks the 14th. `x4-D-a-es.png`

## How it was walked

- On the phone the drag window was opened by a mouse drag inside WebKit, because its driver cannot swipe; presses in that window were taps. No finger drag was tried.
- One change was made before each reading by building the row's world; no separate unrelated change was made. Undo's own label and the count of steps were read instead.
- The fast double tap was done on Discard only, not on Keep editing or the Tracker's answers.
- The phone's test browser could not keep files ("Couldn't save that document…"), so there only the counts were judged.
- Saved once at the end, not after every four or five rows. Nothing about fit or wrapping was judged.

Branch: `claude/cloud-walk-530-landing-w17-1`

END: 6 of 6
