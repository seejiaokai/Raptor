# Walk W9: what the drag window counts, and postings

- Commit: `651f19028de417c91671445f148b460ea6892118`
- Bundle: `assets/index-Bi-A2qxN.js` (styles `assets/index-BkSOWee0.css`)
- The app's date: Tue 14 Jul 2026, 09:00 (UTC+08:00). P-02, P-03, P-04 and P-08: Wed 15 Jul 2026, 23:50 (P-08 23:54), midnight passed by moving the clock.
- Browsers: installed Chrome 159.0.8154.112; WebKit 26.5
- Start: 2026-12-22 23:21 UTC. End: 2026-12-22 23:52 UTC.
- Pictures: 862 (each name begins with its scenario, size and world; `probe` ones are the walker's own set-up look). Colours reduced to 256 to keep them small.
- Sizes in the names: D = Chrome 1440 × 900, P = WebKit 402 × 874, F = Chrome 402 × 874 by a real finger.
- `steps.txt` holds every press, every reading and the saved records before and after.

**In short: 7 pass, 2 fail (C-03, P-07).**

## The two fails

1. **C-03: a day that is half approved and half waiting.** Approve says "1 decided. 1 skipped (no bid, or filed on the Inputs page)." The approved half is not mentioned. Refuse decides only the waiting half, leaves the approved half standing and does not say so. Also, Delete over a day of leave and an empty day closes the window with no count at all.
2. **P-07: the schedule's crew list still offers a man on days he is posted out.** Blade is posted out from Fri 17 Jul and the grid says PO from Friday, but the crew list for Friday, Saturday and Sunday still shows him as free and counts him.

## Scenarios

### C-01 · PASS (P whole, D for the deciding step and Monday alone)
- Both half-day bids and the empty Tuesday, Approve: "2 decided. 1 skipped (no bid, or filed on the Inputs page)." The window stays. `C01-P-a-04-approve-0.png`, `C01-P-a-05-approve.png`, `C01-D-a-05-approve.png`
- Refuse: the same words, both halves refused. `C01-P-b-05-refuse.png`
- Refused first, then Approve: "2 decided. 1 skipped…", both approved; one Undo goes back to both refused. `C01-P-c-05-refuse-first.png`, `C01-P-c-09-approve.png`. The two halves were refused together by one drag, not one at a time.
- Two LL halves with "Dentist" and "School run": "2 decided. 1 skipped…"; each half keeps its own words. `C01-P-d-05-approve.png`
- Tuesday with a bid too: all three approved, the window closes with nothing said. `C01-P-e-05-approve.png`
- Monday alone: closes with nothing said, both halves approved. `C01-P-f-06-approve.png`, `C01-D-f-06-approve.png`. A press inside the one cell opens the day's list; the drag window over one day came from dragging to Tuesday and back.
- Saved: grid, day's list, Inputs and Approvals agree, and the balance follows. One Undo brings both back, one Redo returns them, and a reload keeps them.
- The phone drags here and in every other P world were made with a mouse in WebKit, as its driver cannot swipe. The finger drag is C-04's.

### C-03 · FAIL (each fault seen at both sizes, in fresh worlds)
What does not match:
- **One half approved, one waiting, and an empty day: Approve.** Expected "1 decided. 1 already approved." with the empty day counted apart. Seen: "1 decided. 1 skipped (no bid, or filed on the Inputs page)." `C03-P-c-05-approve.png`, `C03-D-c-05-approve.png`. When the approved leave is on another day, the app does say "1 decided. 1 already approved." `C03-D-h-05-approve.png`
- **The same day: Refuse.** "1 decided. 1 skipped…": only the waiting half is refused. The approved half stays approved and nothing says so. `C03-P-c2-05-refuse.png`; the halves the other way round, `C03-D-c3-05-refuse.png`. The order gives no words for this case, so that it is a fault is a READING. Refuse over two approved halves does refuse both.
- **Delete over a day of leave and an empty day.** Expected "1 deleted. 1 skipped…". Seen: the window closes with nothing said. `C03-P-a-08-delete.png`, `C03-D-a-08-delete.png`. The same with two such days and an empty third (steps, `C03-P-e`), so "two such days are 2" was never shown on screen. With Tuesday holding a leave filed on Inputs, it does say "1 deleted. 1 skipped: already decided, or filed on the Inputs page." `C03-D-i-10-delete.png`

What matches:
- The question: "Delete 2 days for Ranger? Tap Delete again." It speaks of days, never "2 deleted" for one day. `C03-P-a-06-ask.png`
- Refuse of two approved halves: "2 decided. 1 skipped…". `C03-P-b-05-refuse.png`
- With an OIL award beside a half, the question names it: "Delete 2 days for Ranger, including 1 OIL award (Ranger 1 day)? Tap Delete again." `C03-P-d-09-ask.png`
- Ranger deleting his own two waiting halves: both go. `C03-P-g-05-ask.png`, `C03-P-g-07-delete.png`
- A fast double tap on Delete only asks; nothing is deleted. Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z do nothing while the question stands. `C03-P-a2-05-fast-double.png`
- Saved: both halves and the award go together. One Undo brings back everything, with the words "Dentist", the file and the award's reason. Redo and a reload agree.

### C-04 · PASS (D; F by a real finger, both drags)
- World: Cinch with a leave filed on Inputs, Piston with a whole-day bid, Ranger with two halves, all on Monday.
- Refuse: "3 decided. 4 skipped (no bid, or filed on the Inputs page)." `C04-D-men-08-refuse.png`, `C04-F-men-08-refuse.png`
- Dragged backwards, Approve: the same count. `C04-D-men-14-approve.png`, `C04-F-men-14-approve.png`
- The sum: decided are Piston's one and Ranger's two. Skipped are Cinch Monday, Cinch Tuesday, Piston Tuesday and Ranger Tuesday. All six man-days are counted once.
- No reason needed a name here. The lines on refused bids name Piston and Ranger correctly. One Undo each time.
- **RECORD:** one man's single three-day bid and an empty day, Approve: "3 decided. 1 skipped (no bid, or filed on the Inputs page)." One three-day bid counts as 3. `C04-D-long-04-approve.png`, repeated in `C04-D-none-04-approve.png`

### P-01 · PASS (D and P)
- First posting from Mon 20 Jul: button lit, window closes. `P01-D-10-form2.png` is the form opened again: dim.
- Another date: lit. Put back: dim. SANS or Delete: lit. Overseas Sqn again: dim. Pressing it dim saves nothing.
- "Family trip" was saved on both days by ✕ alone. `P01-D-30-closed.png`
- **NOT DONE: "Return to the leave buttons".** The posting form has no control that goes back; its only way out is ✕. The days were dragged again instead.
- Blade posted out from today: ran at once, window gone. `P01-D-32-today-posted.png`
- Post in for Cinch with its exact saved date: dim; another date: lit; put back: dim. `P01-D-44-postin-dim.png`
- After a reload there is one posting. Admin → Users says "POSTING OUT 20 JUL · OVERSEAS SQN". The grid has the posting's edge at the 20th, his waiting LL still drawn on 20–21, and PO from the 22nd. The bell has no line for Ranger, whose day has not come, and one for Blade. `P01-D-45-grid-after.png`, `P01-D-47-ranger-users.png`

### P-08 · PASS (D and P)
- Dim on Wednesday and dim after midnight, untouched. `P08-D-06-form.png`, `P08-D-07-after-midnight.png`
- He was archived once and his sign-in suspended, with one bell line for Saber. `P08-D-18-midnight-bell.png`, `P08-D-19-midnight-users.png`
- Date changed: lit. Put back: dim.
- Undo post out by its own button: he is back, his sign-in is on again and the bell line is gone. The same proposal is lit, and still lit after a reload. `P08-D-23-undone.png`, `P08-D-27-form-again.png`, `P08-D-32-form-reload.png`

### P-02 · PASS (D and P)
- After midnight the button is lit. `P02-D-09-after-midnight.png`, `P02-P-09-after-midnight.png`
- Saber's bell, once: "Ranger · Thu 16 Jul / Posting out could not run. See his row on Admin → Users." `P02-D-10-midnight-bell.png`
- His row has the amber line: "This posting could not run. The app tries again the next time it opens. If this line is still here after that, report it with “Report a problem” on the Help page." (`P02b-D-row` pictures)
- Hunter's bell has the line once. Signing Saber out opens the app afresh, so by the time Hunter was in, the posting had run by itself and a "Posted out" line stood above it.
- Refused three times: the window stands, date and choice kept, the button does not move, nothing is saved and there is no second bell line. `P02-D-12-refused.png`, `P02-P-12-refused.png`
- **RECORD, the note whole:** "Blocked: the entries for 16–17 Jul changed. Nothing was saved. Check with the people affected." "Nothing was saved" is true. "The entries for 16–17 Jul changed" does not describe this posting: no leave on those days had changed. It is the posting that did not go through. (The order quotes "The" with a capital; the app has a small "the".)
- Going back to the leave buttons again meant ✕ and a new drag, as in P-01. "Handover done" was there and could be selected to copy.
- After the last press he is archived, his sign-in is suspended, the window closes and the amber line is gone. `P02-D-27-runs.png`, `P02-D-34-ran-users.png`
- **Where the words went:** "Handover done" was already saved on his two waiting days when the posting was booked, and is still there after a reload. In a second world new words, "Handover done to Blade", were typed first. The refusal saved nothing; the press that ran saved them on both days (steps, `P02b-D-words`).

### P-03 · PASS for four of five doors; one NOT DONE (D)
- One-day window: refused with the window open, then it ran. `P03-D-oneday-10-refused.png`, `P03-D-oneday-12-runs.png`
- Undo post out: refused with the window open, then it went and the amber line cleared. The same Post out was then lit, refused, and ran. `P03-D-undo-06-undo-refused.png`, `P03-D-undo-15-refused.png`, `P03-D-undo-17-runs.png`
- A week later: refused and the date stayed Thu 16 Jul; then moved to Thu 23 Jul. It waited, and ran on the 23rd. `P03-D-date-08-date-refused.png`, `P03-D-date-12-date-moved.png`, `P03-D-date-14-week-on-users.png`
- SANS: refused and the choice stayed Overseas Sqn; then he became SANS at once. `P03-D-sans-06-sans-refused.png`, `P03-D-sans-08-sans.png`
- **NOT DONE: "his name's ⋯ posting window".** His name opens his balances and leave; there is no ⋯ and no posting control in it. `P03-D-name-04-name.png`. The posting window used for the last three doors was opened from his PO day on the grid.
- **RECORD, what each door says when refused:**

| Door | Words | Look |
|---|---|---|
| Drag window's Post out | "Blocked: the entries for 16–17 Jul changed. Nothing was saved. Check with the people affected." | grey note above the button; button stays put |
| One-day window's Post out | "That posting date was not taken." | amber line under the button; button moves up 27 px |
| Posting window, new date | "That posting date was not taken." | amber line above Undo post out |
| Posting window, SANS | "That posting date was not taken." | the same, though it was the choice that was refused, not the date |
| Posting window, Undo post out | "That did not save" | the same, no full stop |

- READING: the last four say that it failed, not why. Judged a pass because the window stays open and he is never shown as posted while still on the roster.

### P-04 · PASS (D)
- The app did not ask for a replacement admin first. The form already says on Wednesday: "Kestrel is 149's last admin. The posting waits until 149 has another admin." `P04-D-09-form.png`
- After midnight: dim, with the same words. A mouse press does nothing. No "could not run" bell. His sign-in is kept. `P04-D-16-after-midnight.png`, `P04-D-18-mouse-press.png`, `P04-D-28-waiting-users.png`
- By the keys: the dim button cannot take the focus. Enter and Space were not pressed.
- 149's Available P goes from 5 to 4 from the 16th, so he is not counted.
- Osprey made Admin: Kestrel's posting ran by itself straight away. The next day nothing more happened. `P04-D-32-osprey-admin.png`, `P04-D-33-after-osprey-users.png`, `P04-D-36-day-after-users.png`

### P-07 · FAIL (D and P)
- **What does not match:** Blade posted out from Fri 17 Jul. The grid and Admin → Users say so. On Edit Schedule the crew list for Friday, Saturday and Sunday still shows him bright, among the free, and the count is "PILOTS · 24 FREE", the same as with no posting. `P07b-D-friday-02-friday-crew-friday.png` beside `P07b-D-none-02-none-crew-friday.png`; the phone, `P07b-P-friday-02-friday-crew-friday.png`. Someone planning Friday could put him in a seat. Once the posting has run he is gone from the list (23 free), `P07b-D-today-02-today-crew-friday.png`. The row says "all agree at every step"; that this covers a posting still to come is a READING.
- What matches: PO stands from Friday, then from Monday, then nowhere, then from today. Admin → Users follows each time. Quals keeps him until the posting runs, then drops him, and Restore brings him back. `P07-D-03-friday-grid.png`, `P07-D-15-monday-grid.png`, `P07-D-25-back-grid.png`, `P07-D-33-today-grid.png`, `P07-D-43-restored-grid.png`
- Balances keeps his row and the same figures, with no mark, even after he is archived. `P07b-D-today-03-today-balances.png`
- Restore says: "Blade restored — he'll be asked to check his quals and CAT". `P07-D-42-restored.png`
- Ranger, a member, sees PO from Friday; tapping it opens nothing. `P07-D-51-member-grid.png`

## Leads (seen in passing, not judged)
1. After a failed posting has run, "Posting out could not run. See his row on Admin → Users." stays in the bell under "Posted out", still unread, though his row no longer has the amber line. `P02-D-35-reload-bell.png`
2. Edit Schedule marks "Monday Jul 13 · Today" while the clock and the Leave War say Tue 14 Jul. `P07-D-08-friday-sched.png`
3. In the one-day window the refusal's line pushes Post out up by 27 px at both sizes, so a second tap in the same place misses it. `P03-D-oneday-10-refused.png`, `P03-P-oneday` pictures.
4. On the phone, in P-02, the grid stood four days further along after the refused press than it did with the bell open just before. Which of the two moved it was not settled. `P02-P-10-midnight-bell.png`, `P02-P-11-refused-0.png`

## Not judged here
Fit, wrapping and exact looks: NOT DONE, by the order. The pictures are there.

Branch: `claude/cloud-walk-530-landing-w9-1`

END: 9 of 9
