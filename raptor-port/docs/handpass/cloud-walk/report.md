# Walk W4 — the Tracker, the top bar's questions, five stacks of three

| | |
|---|---|
| Commit | `651f19028de417c91671445f148b460ea6892118` |
| Bundle | `assets/index-Bi-A2qxN.js`, `assets/index-BkSOWee0.css` |
| The app's date | Tue 14 Jul 2026 (the clock set to 09:00, UTC+08, and left running) |
| Browsers | Desktop: Chrome for Testing 159.0.8154.112, 1440 × 900. Phone: WebKit 26.5, 402 × 874, scale 3, touch |
| Start and end | 23:26 UTC 22 Dec 2026 to 00:03 UTC 23 Dec 2026 |
| Branch | `claude/cloud-walk-530-landing-w4-1` |
| Pictures | 601, all in this folder. Every press, reading and picture name is in `steps.txt` |

No page error and no console error was printed in any run.

## Results

| Row | Desktop | Phone | In one line |
|---|---|---|---|
| E-15 | PASS | PASS | The "Discard what you typed?" card stands whole over raised windows; no press goes through it |
| E-21 | PASS | PASS, two parts NOT DONE | The chart's question holds everything on Stay, saves once on Save them |
| E-22 | **FAIL** (Find) | PASS (taps) | The Find list opens under the Calendar; every other item walked is in front |
| E-28 | **FAIL** (joining) | PASS (folded tools) | Escape does not let go of a half-made join; the next press finishes it and it can be saved |
| E-26 | **FAIL** on stack (d) | not asked | Pressing the Events list does not bring it in front of the OIL list |
| E-29 | PASS | PASS | List, then calendar, then parent; only the dates really picked were saved |
| G5-03 | PASS | PASS | One question at a time, the card first; nothing lost |

## The three FAILs

**1. E-22: the Tracker's Find list is hidden under the Calendar.** Seen in two worlds.
With the Calendar up on the Tracker, type in Find. The list of matches opens underneath the Calendar: none of the points tested on it was in front.
The first Escape then clears that hidden list, so the person cannot see what the key closed.
Pictures: `e22d-find-0over`, `e22d-find2-0over`, and in a fresh world `e22z-5-find`, `e22z-find2-esc1`.

**2. E-28: Escape does not let go of a half-made join.** Seen in two worlds.
In the Tracker's layout editing, choose Connect and press one event. Press Escape: the ring stays on that event.
The next press on any other event finishes the join. After Save changes, ACG-05 held ACG-04 as something to be done first, a join the person had tried to cancel.
A half-drawn line does let go on Escape, so the two tools differ.
Pictures: `e28j-1-first`, `e28j-2-esc`, `e28j-3-second`; the other world `e28d-12-join`, `e28d-13-join-esc`, `e28d-14-join-later`.

**3. E-26 (d): pressing the Events list does not bring it forward.** Seen in two worlds.
On the Leave War, adding a public holiday in the Events list raises the OIL list over it. Pressing the Events list again, on its body and on its title bar, leaves the OIL list in front.
The first Escape then closes the OIL list, not the Events list as the row expects. Every Escape did close what was drawn in front, so the picture and the key agree; what fails is "a press counts as opening it again".
Pictures: `e26b-d2-3`, `e26b-d2-esc1`, `e26b-d2-esc2`; the other world `e26dd-1-over`, `e26dd-2-pressed`, `e26dd-x-esc1`.
The row's exact order could not be built: pressing the Calendar's title bar while the Events list is up closes the Events list (`e26b-d-3cal`).

## Row by row

### E-15 — PASS, desktop and phone
- Desktop: with a person half typed on Admin and two windows dragged under the top bar, the card was whole and pressable for the squadron list (by the keys), Logout and the member-view switch. `e15d-03-up`, `e15d-04-card`, `e15d-17-logout-card`, `e15d-18-role-card`
- Tab stayed in the card, the undo keys did nothing, and Escape kept the typing. `e15d-05-esc`
- A press outside, on a live Calendar button, only cancelled the card; the next press did its work. `e15d-06-outside1-0`, `e15d-07-outside2`
- Fast double presses on both answers, with live buttons right behind, pressed nothing behind. `e15d-11-card-over-live`, `e15d-12-keep-dbl-0`, `e15d-13-discard-dbl`
- Discard did the one thing asked for: 149, the member view, or the sign-in card. `e15d-19-role-discard`, `e15d-20-logout-discard`
- Phone: the same from the menu for the squadron, Logout, the member view and Help. `e15p-09-card`, `e15p-10-outside`, `e15p-11-logout`, `e15p-11-role`, `e15p-13-help`, `e15p-17-discard2`
- RECORD: while the card is up the top bar covers the title bar and ✕ of the raised windows. `e15d-04-card`
- RECORD: only two movable windows can stand on Admin (Calendar, Every Monday), not three. Both close on Discard to 149 or to the member view. `e15d-13-discard-dbl`
- RECORD: from the schedule's input pop-up the squadron list cannot be reached by the keys; Tab stays inside (30 presses). `e15d5-22-input-popup`
- RECORD: on that pop-up, Escape with a remark typed asks "This input has unsaved changes. Close it and lose them?" and keeps the typing. `e15d5-23-popup-esc`

### E-21 — PASS
- READING: moving a box on the chart saves by itself, so the unsaved edit used here is a join made with Connect.
- Desktop: the question "You have unsaved chart edits on “2026”. Save them before switching to 149?" stood in front of everything on Edit Schedule and on the Leave War. `e21d-09-ask`, `e21d-18-lw-ask`
- Escape answered Stay once and kept the picked seat, the windows and the chart edit. `e21d-10-esc`, `e21d-19-lw-esc`
- Save them, pressed twice fast, switched once. After a reload 142 held the join and 149 was untouched. `e21d-20-save2`, `e21d-21-reload-a`, `e21d-22-reload-b`
- Phone: Stay kept all; Discard them went to 149; after a reload both charts were as they began. `e21p-08-ask`, `e21p-09-stay2`, `e21p-10-discard2`
- NOT DONE on the phone: a picked seat (my tap landed on the count beside it) and the Leave War part.
- RECORD: with the question up the bell cannot be opened by the keys; Tab stays in the question. `e21d-09-ask`

### E-22 — FAIL on Find (above), the rest PASS
- Over the Calendar, each of these was in front and went one Escape at a time, newest first: the course, syllabus and file menus, Legend, Flex settings, the marking window, its Done-on calendar and month list, event details, Show All and its edit form, the lull calendar, Copy to, the failure log, Reorder, Export and Edit events. `e22d-menu-course-0over`, `e22d-legend-0over`, `e22d-flex-0over`, `e22d-mark-0over`, `e22d-done-2months`, `e22d-showall-0over`, `e22d-reorder-0over`, `e22d-faillog-esc1`
- Event details with two boxes changed asked its own question first and kept the typing on Escape. `e22d-details-esc1`, `e22d-details-esc2`
- Ranger: one item an Escape; Flex settings opens read-only. `e22d-R-flex`, `e22d-R-mark+bell-esc1`
- Phone: the Calendar fills the screen, so nothing of the Tracker is reachable under it. Each Tracker item was whole and the first tap off it closed it. `e22p-00-cal-over`, `e22p2-mark-1tap`, `e22p2-legend-1tap`
- NOT DONE: the down-day log. Its button shows "—" for this demo student and opens nothing, even with both flight dates set. `e22z-7-down-alone`
- NOT DONE: the Calendar opened after event details. That window blocks the page behind it.
- RECORD: pressing the Calendar closes the marking window. `e22d-mark-then-cal`
- RECORD: on the phone, the tap that closes a menu also opens the event under the finger. `e22p2-file-1tap`

### E-28 — FAIL on the joining (above), the rest PASS
- A half-drawn line went on its own Escape and a later press drew nothing. `e28d-01-half`, `e28d-02-esc`, `e28d-03-tap-later`
- The bell, the Calendar, the question and Edit events each went first, then the line. `e28d-06-bell`, `e28d-07-esc1`, `e28d-08-ask`, `e28d-09-esc1`, `e28d-11-editevents`
- After a reload only the finished line, the moved box and the joins were saved; 149 was untouched. `e28d-17-saved`, `e28d-18-reload`, `e28d-19-line-in-edit-after-reload`
- Phone, on its side, where the tools fold: choosing Move dropped the half line and a later tap drew nothing. `e22p-07-tools-open`, `e22p-08-tap-off`, `e22p-09-later`
- NOT DONE: the fit of the phone's layout tools (look only). `g5p-2-arr`

### E-26 — FAIL on (d) (above), the others PASS
- (a) RECORD: with Selected days typed in, the bell's line left the page and **no card appeared**. Nothing was lost: the window was there with its typing on return. `e26d-a-card`, `e26d-a-back-on-lw`
- (a) With a person half typed on Admin the card did hang in the bell's list. RECORD: the first Escape took the card and the list together; the typing stayed whole. `e26d-a2-card`, `e26d-a2-esc1`
- (b) Bell, month list, then the unsaved-changes question, which Escape answers as keep. PASS. READING: walked on the Inputs page's window, as the schedule's pop-up has no date calendar. `e26b-b-2bell`, `e26b-b-esc1`, `e26b-b-esc2`, `e26b-b-esc3`
- (c) Cancel card, Changes, board. PASS. RECORD: the squadron list cannot be reached by the keys from there, as the board covers the bar. `e26d-c-1cx`, `e26d-c-esc1`, `e26d-c-esc3`
- (e) The "?" list closed by itself when the day was pressed; then the day, then the input. PASS. `e26d-e-help`, `e26d-e-daypressed`, `e26d-e-esc1`

### E-29 — PASS, desktop and phone
- Input: the calendar is part of the input's own window, so the lists go first and then the window. `e29d-i1-lists`, `e29d-i2-moved`, `e29d-i2-esc1`, `e29d-i2-esc2`
- Posting: lists, calendar, then the Post out sheet. `e29d-p2-lists`, `e29d-p2-esc1`, `e29d-p2-esc2`, `e29d-p2-esc3`
- Tracker mark: lists, calendar, then the marking window. `e29d-t1-lists`, `e29d-t1-esc1`, `e29d-t1-esc2`, `e29d-t1-esc3`
- No list was hidden under its calendar. On the desktop input the window's own foot covers the lists' last lines until the window is scrolled. `e29d-i1-lists`, `e29d-i1-arrows`
- Keys in the input's remarks, untouched: the box took no Escape. Really typed in: the list went first, then the window asked about the unsaved change and kept the words. `e29d-i3 box untouched-esc1`, `e29d-i4 box typed-esc1`, `e29d-i4 box typed-esc2`
- The bell by the keys over the input's month list: the bell first, then the list. The other order: opening the list closed the bell by itself. `e29d-v-list-then-bell`, `e29d-v-esc1`, `e29d-w-bell-then-list`
- RECORD: the posting's and the Tracker's calendars hold the keys, so no other window can be opened by the keys over them, and no box elsewhere can keep the keys. Words left in Find stayed as typed. `e29d-p3-trapped`, `e29d-t4hSearch3`
- NOT DONE: a box that puts its own words back, behind a date calendar. I found none I could reach.
- SAVED, after a reload: the input on 16 Jul, the posting from 30 Jul, the mark done on 10 Jul, with the app's own lines for them. No Escape saved a date. `e29d-z-inputs`, `e29d-p5-saved`, `e29d-y-reload`
- RECORD: on the Tracker a picked date is kept only once a mark is pressed; closing before that drops it without a word. The label does say "Done on (when marked)". `e29d-t5-pick`, `e29d-z-tracker`
- Ranger: the same on his own input and on the Tracker. `e29r-i-esc1`, `e29r-saved`, `e29r-t-esc1`
- Phone: the same order on all three, and all three dates were in the saved record after a reload. A tap outside closes the list and its calendar together. `e29p-t3-lists`, `e29p-l3-lists`, `e29p-i2-lists`, `e29p-t-tap1`, `e29p-l6-saved`, `e29p-t5-dco`

### G5-03 — PASS, desktop and phone
- Set up: an unsaved join on 142's chart, Help's two boxes filled, and a real line for 149 in the bell (149's admin posted a man out). `g5k-5-setup`, `g5k-4-bell149`
- The bell's line raised the Help card first and alone. Keep editing and Escape each stopped everything, both pieces whole. `g5k-6-card`, `g5k-7-keep`, `g5k-8-esc`
- Discard then raised the chart's question alone; no second card came. Stay and Escape both kept the chart edit. `g5k-9-discard`, `g5k-10-stay`, `g5k-11-esc2`, `g5k-12-trk`
- **RECORD, asked for: after Discard and then Stay, Help's report is still there in full, both boxes.** `g5k-10-stay`, `g5p-6-stay`
- Save them: one press went to 149 and to the man's row; only 142's chart was saved. `g5k-23-save`, `g5k-24-landed`
- Discard them: walked from the squadron list on the desktop and from the bell on the phone; the discarded join was not saved. `g5k-35-disc`, `g5k-38-reload`, `g5p-10-disc`
- With the Calendar and Every Monday dragged under the top bar, the card was whole over them and could be pressed. `g5k-30-raised`, `g5k-32-card`
- RECORD: from the squadron list only the chart's question comes, no Help card. Nothing is lost: Help stays open and its words come along to 149 and back. The row expected "the same" as the bell. `g5k-34-card`, `g5k-35-disc`, `g5k-36-back`, `g5k-37-onlyhelp`
- Phone: the same. `g5p-3-card`, `g5p-5-trk`, `g5p-6-stay`, `g5p-8-listq`, `g5p-11-landed`

## Leads (seen in passing, not judged)
- The app names two different days as today. The page clock, the Leave War and the Calendar say 14 Jul; Edit Schedule heads Monday 13 Jul as Today, and the input window's own calendar marks 13 as today. `e26d-10b-today13`, `e29d-i-0`
- After Escape answers the chart's question or the input's unsaved-changes question, the keys land on the page itself, not on the control that raised it. `e21d-10-esc`, `e26b-b-esc4`
- Phone: nothing shows where a half-drawn line starts. After the bar is hidden the hint says to click to start, yet the next tap finishes the old line. `e22p-03-half-0`, `e22p-11-hide`, `e22p-12-tap`
- Outside layout editing a finished loose line shows only as a tiny stub. `e28d-18-reload`, `e28d-19-line-in-edit-after-reload`

END: 7 of 7
