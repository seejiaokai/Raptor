# Live walk, part w3b: the bell, his own drag, two tabs and the earlier fixes

- Commit walked: `731b1d6e018a985e4b307082ec3eab6aac6a48ad`
- Bundle: `index-BSBSaAtN.js` / `index-CGv7B7iy.css`, built from that commit and served on port 4610
- Date the app's page shows: Mon 13 Jul 2026, 09:00 (UTC+08:00), left running. B43 was also opened on Wed 15, Thu 16 and Fri 17 Jul, as said there.
- Desktop: Chrome for Testing 159.0.8154.112, 1536 by 864. Phone: WebKit 26.5, 402 by 874, touch.
- Started 23:30 UTC 22 Dec 2026, ended 00:03 UTC 23 Dec 2026.
- Real storage in every world. Page errors, console errors and failed requests over the whole walk: none.
- Every press and what was read after it: `steps.txt`. It also holds the tries that went nowhere.

**Result: 8 PASS, 2 FAIL, 2 RECORD, 1 not reachable (N9).** S40 fails on a second quick press landing on whatever lies behind; at worst it picks another man's OIL answer. B43 fails on one line that the backlog already holds.

## The 13 scenarios

| No. | Result | Size | What was seen | Picture |
|---|---|---|---|---|
| N5 | PASS | both | Saber made a rejected Duty, then a rejected course, an Other. "Goes to" showed Ground Programme, and after a reload each stood on its day's Ground Programme. Ranger's own read "Rejected by a scheduler" and stayed rejected after Save and a reload. | `N5d-07-duty-as-other`, `N5d-13-wed-ground`, `N5d-15-ranger-as-other`, `N5d-19-saber-thu`; phone `N5p-07`, `N5p-13`, `N5p-15` |
| N6 | PASS | desktop | "→ Ground" on a rejected, unanswered Duty asked the OIL question first. "Don't put back" left it rejected and the bar said "Not put back — OIL not answered". "→ Unavail" asked too. Same on the week's card and, in a fresh world, on the board. The day was a public holiday Wednesday, not a Saturday (see Not done). | `N6-06-week-accept`, `N6-07-week-back`, `N6b-04-board-back` |
| N9 | NOT REACHABLE | desktop | With the question up, from the List or from the window, its veil covers Undo: a press there closes the question and undoes nothing. Tab stays inside the question. Ctrl+Z does nothing, with or without a question. So no stale answer could be given. Once the question was closed, his Undo of the holiday took "Not answered yet" away at once. | `N9c-01-question`, `N9c-02-undo-pressed`, `N9c-08-win-question-undo-pressed`, `N9c-10-undo-window-open` |
| N11 | PASS | desktop | Hex's answered Duty on holiday Wed 5 Aug, its window open. Deleting the holiday took the OIL line and "Change…" away at once; the List's row had no OIL button. | `N11-04-holiday-row`, `N11-06-holiday-delete`, `N11-07-list` |
| N12 | PASS | desktop | Undo cannot be pressed under the question: the press closes it and the bar says "Not moved — OIL not answered". After undoing the hours (06:00–18:00 back to 08:00–10:00), "Answer OIL" asked again with the new amount, a half day instead of a full one. The saved record held the right hours and amount. Nothing changed: it saved. | `N12c-03-undo-pressed`, `N12c-06-bar-answer`, `N12c-07-answered` |
| B34 | RECORD (R2) | desktop | He picked 14 Jul, then dragged the bar to 15 Jul: "Changed while this window was open. start date — theirs 15 Jul, yours 14 Jul". Save: "Choose which to keep first — your change, or the one made while this window was open", nothing saved. Keep mine saved the 14th. Take theirs, in a second go, saved the dragged day. Undo with the box up: box gone, the saved 16 Jul shown, "Undid: Hex's Duty. Your change to Dates was replaced."; ✕ then closed at once. | `B34-08-dropped`, `B34-10-save-while-asked`, `B34-13-saved-mine`, `B34-18-saved-theirs`, `B34-21-undo-with-box` |
| B35 | PASS | both | Undo: Remarks "back by 1630", his all-day tick kept, no box, "Undid: Ranger's Training. Your change to Remarks was replaced." Redo: "back by 1800"; "late" never came back. Save, reload and View-only Sched all showed 1800 and all day. | `B35d-02-undo`, `B35d-04-redo`, `B35d-07-reopened`; phone `B35p-02`, `B35p-04` |
| B41 | PASS | both, one part desktop only | The bell asked about X's typing first. Keep editing left X whole, with no OIL question then or at its next open. Discard and open brought the other input and asked about Fri only. X's OIL was untouched after a reload. Second waiting line (desktop only): a press on the page closes the card, so I answered that line from the List's "OIL?" with X still open; the bell then went to the one still waiting, and nothing was done to the wrong one. | `B41d-01-bell`, `B41d-10-discard-open`, `B41d-12-saved`, `B41two-13-discard-after-at`; phone `B41p-03-bell`, `B41p-07-discard-open` |
| B42 | PASS | both | Nothing typed: "Weekend/PH work — confirm your OIL", Fri only. Hours changed: Fri and Sat asked, neither picked. Back kept the hours in the window and saved nothing. Answered: hours and both answers saved. The single Undo and the day calendar were checked on the desktop: one Undo gave back the lot. | `B42d-04-bell-hours-changed`, `B42u-01-some-days`, `B42u-05-one-undo`; phone `B42p-04`, `B42p-07` |
| B43 | **FAIL** (one line, already filed) | both | Posted out from Thu: right. Crew list and CUR CK offered him Mon to Wed, not from Thu; his signed names still read "Ace"; no other name in his place. Archived by hand: signed names, seats and his input all still read "Ace", and it saved without changing him. **Fails:** once his posting has archived him, he is gone from Mon to Wed as well. | FAIL 2 below; `B43wk-01-wed-clock-monday`, `B43p-05-ace-input` |
| B44 | PASS | both | New squadron 150 opened on its own JAN - DEC 26 with nobody in it, since nobody had been added. With one person added it showed that person only, on every visit and after a reload, never 142's people and never striped over. Undo took the squadron out of the list, Redo brought it back. | `B44d-14-w150-second`, `B44d-25-w150-p1`, `B44d-29-w150-p2`, `B44d-35-w150-p3`; phone `B44p-04`, `B44q-06`, `B44q-08` |
| B45 | RECORD | desktop | See below. | `B45t2-03-tab2-saved`, `B45-04-tab1-save`, `B45-06-tab1-reloaded` |
| S40 | **FAIL** | both | The bell line and the holiday list's card both ask before losing typing, and the three undo and redo keys changed nothing while a question stood. A quick second press falls through. | FAIL 1 below |

**B45, exactly.** Hex's Duty, 17 to 18 Jul, all day, Sat Yes, Fri unanswered. Tab 1 typed the remark "typed in tab 1". Tab 2 made it 08:00–12:00 and answered both days Yes, saved as half days. Tab 1, still showing "all day", then pressed Save: it asked its own OIL question for full days, was answered, and saved. After reloading both tabs the input was all day, with full-day OIL on both days and tab 1's remark. **Tab 2's hours and half-day answers were gone, and neither tab said anything.** I did not repeat this sequence inside one tab. The nearest one-tab case is B34, where the "Changed while this window was open" box does come up.

## FAILs, worst first

### 1. S40: a quick second press lands on what is behind (both sizes)

The question or card goes at the first press, and the second presses whatever was under it. The speeds tried are given for each. A single press is right every time.

**a. Phone: "Keep editing" pressed twice picks an OIL answer for another input.** Seen in 2 worlds of 2, at gaps of 70 and 200 ms.
- He did: as Saber, typed in Ranger's input, opened Founders Day's OIL list from the bell, pressed Hex's card, then tapped Keep editing twice.
- He saw: "Yes · FO" lit on Ranger's Duty, a line he never touched, and "1 of 4 answered". Nothing says so. It is not saved until he presses Save on the list, but Save would then write a full day of OIL he did not choose.
- He should have seen: the card gone, nothing answered.
- Pictures: `S40lp-04-list-card` before, `S40lp-05-keep-twice-at` and `S40lp-06-keep-twice` after; again in `S40keepp-01-keep-twice-at`.
- On the desktop the same double press brings up the question for a different input: `S40list-08-list-keep-twice`.

**b. Save pressed twice opens an unrelated input.**
- The OIL question, phone: "OIL answer saved", then Ranger's 18 Jul Training opened. 4 worlds of 4, gaps of 60 to 300 ms. `S40rp150-04-save-twice`.
- The holiday's OIL list, desktop: Saint's 14 Jul Appointment opened. `S40w-05-save-twice-at`. Phone: ALL's 22 Jul Event opened. `S40lp-08-save-twice`. One world each.
- The answer itself was saved once and correctly, and no other input was changed.

**c. "Discard and open" pressed twice loses the question it leads to.** Both sizes, 4 worlds of 4 on each, gaps of 60 to 300 ms.
- From the bell, the second press falls on the OIL question's veil and closes it. He is left in the other input's window, with only "Weekend/PH work — confirm your OIL" passing by. `S40rd150-02-discard-twice`, `S40rp150-02-discard-twice`.
- From the holiday list, desktop, he pressed Hex's card and ended in Ranger's input. `S40list-15-list-discard-twice`.

**d. Phone: "Discard and close" pressed twice** opened the page's date-range calendar. One world. `S40x2p-04-close-discard-twice`.

**Held under a double press:** the question's Yes, No, Back and ✕; Keep editing from the bell and from the window's ✕; the bell itself; on the desktop, the question's Save, "Discard and close" and the input window's Save.

**To repeat:**
1. As Saber file for Ranger: a Duty Fri 17 to Sat 18 (Sat Yes), a Training Sat 18, 08:00–12:00 (Yes), a Meeting Fri 17, 08:00–17:00. File Hex a Duty Fri 17 to Sat 18 (Sat Yes).
2. Declare Fri 17 a public holiday and press Later.
3. For a: as Saber open Ranger's Training, type in Remarks. On the phone drag the window down by its bar to reach the bell. Bell, Founders Day, Hex's card, Keep editing twice.
4. For b: as Ranger press the bell, Yes, then Save twice.
5. For c: as Ranger open the Training, type, bell, Discard and open twice.

### 2. B43: after his posting archives him, he is gone from the days he was still here (known)

- What was done: Ace posted out from Thu 16 Jul. The app was then opened on Thu 16 and on Fri 17, when the posting had archived him ("Archived 16 Jul 26 by his posting").
- Seen: Monday to Wednesday's crew lists leave him out, and Tuesday's and Wednesday's CUR CK no longer offer him, though his jobs on those days still stand. Opened on Wed 15, the same world lists and offers him on all three.
- Should be: offered up to his last day, Wednesday.
- Pictures: `B43wk-01-wed-clock-monday` (Wed, he is listed), `B43wk17-01-fri-clock-monday` (Fri, he is not).
- **Already in the backlog as `[ROUND3-SMALL-BUILDS]`, point 11**, with CUR CK still to be settled. Not new.
- Archived by hand on Mon 13 he goes from every day's list at once. That is his archive date, so it is not counted as a fault.

## Oddities, not judged

1. **The window's title keeps the saved dates after a new pick in its own calendar.** 16 to 18 Jul was lit and "Jul 16 → Jul 18" stood under the calendar, while the title still read "17 Jul → 18 Jul". The brief says the title's dates are the days Save will write; it also ties the title to windows where no calendar shows. `N9p-05-now`.
2. On the phone the input's window covers the bell and Undo. He has to drag it down by its bar to reach them. `B41p-01-phone-window`, `B41p-02-window-dragged`.
3. A double press on Yes in the holiday's OIL list picks it and takes it off again. `S40w-03-yes-twice`.
4. Undoing the holiday with an input's window open moved the page behind to the Leave War and turned the window into the pop-up. What it showed was right. `N9c-10-undo-window-open`.
5. Edit Schedule says "Today" on Mon 13 Jul whatever the clock. Known: the demo data's fixed mark.

**A false lead, not a fault.** Some runs showed one input's words in another's Remarks after Ctrl+Z or Ctrl+Y. It happens only when the script fills the box in one go. Typed key by key, and pasted with Ctrl+V, it never happened. Pictures `S40c…`, `S40d…`, `S40m…`, `S40n…`, `S40p…`, `S40q…`, `S40t…` and `S40z…` belong to that search.

## Not done, and why

- **N6 on a Saturday.** I found no way in the app to leave Hex's rejected Saturday Duty unanswered: moving it there asks at once. A public holiday declared over his Wednesday Duty stood in for it.
- **N9 (a) and (b) with the last change being the day or the hours.** Not set up: saving such a change asks every open day, so none was left to ask about. The covered Undo is the same question box in every case.
- **B41's second waiting line on the phone.** The input's window covers the List's rows there.
- **S40 on the phone, "Discard and open" from the holiday list**, and the phone's double press on the input window's own Save.
- **Real finger swipes:** none was needed. The phone's window was moved with the test browser's pointer, not a finger.
- **Fit, wrapping and exact looks:** left for the PC. Nothing looked wrong beyond what is above.

## The pictures

560 pictures, all in this folder. I opened those cited here, most of them on sheets of several at reduced size, and looked over the rest only as small thumbnails. They were reduced to 256 colours to save space. The names say the scenario, `d` for desktop or `p` for phone, and the order; `-at` is the one taken straight after the press. One line of the Admin, Squadrons page prints a town: it is covered in grey in the B44 pictures and written `[town]` in `steps.txt`.

Branch: `claude/cloud-walk-536-msq-w3b`

END: 12 of 13
