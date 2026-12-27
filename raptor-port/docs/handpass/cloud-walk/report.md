# Walk W11, job C603-FULL-W11

## 1. The build and the run

- Commit `4bb4f209137d5fe0e114ac14823e135ddd973611` (checked with `git rev-parse HEAD`). Bundle `index-6G1nOxk6.js`.
- The app's date: Tue Jul 14 2026 09:00:00 GMT+0800, left running in every world.
- Browsers: phone WebKit 26.5 (402 × 874, touch, scale 3). Touch and desktop: installed Chrome 159.0.8154.112.
- `thinking=high`
- Start 27 Dec 2026 09:50 UTC, last press 10:12 UTC.
- No console error and no page error in any world.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 53 | PASS | `53-1c-DECIDES`, `53-2-pair01-DECIDES` to `53-2-pair10-DECIDES`, `53-3a-DECIDES`, `53-4b-DECIDES`, `53-4p-Q-DECIDES`, `53-4p-W-DECIDES`, `53-4e-slide-settled` | Every second tap opened the second box at the first try, every letter went there and the first box kept its words. Thursday's wave became SC. The week and the board agreed. The finger that slid into a scroll typed nothing and the page still moved. After a reload every box on both squadrons was the same, and nothing typed on 149 stood on 142. |
| 2 | PASS | `2-2-DECIDES`, `2-3b-DECIDES`, `2-3d-DECIDES`, `2-4a-DECIDES`, `2-4b-DECIDES` | The three expected behaviours came, the notes word for word, at the phone's foot, clear of Undo, Redo and the bell. Undo took back the repair, so Ranger had View again. In the fresh world the fast second tap took the day note and Redo brought it back. All held after a reload. |
| 43 | PASS | `43-2j-question-DECIDES`, `43-2k-keep-DECIDES`, `43-2l-after-discard-DECIDES`, `43-4a-inputs-DECIDES`, `43-4b-bid-DECIDES`, `43-4d-tracker-DECIDES`, `43-4e-quals-DECIDES` | The question named the form ("New input, Jul 24"). Keep editing, twice fast, brought it back whole. The menu stayed open after the pick. The course, the OL, the bid with its last remark and the Tracker mark were there after signing in again; the undone tick was gone; 149 showed none of it. Hunter's leave day, figures and Quals row could not be changed. Walked without the guide. |
| 13p | PASS | `13p-2a-week-undo-DECIDES`, `13p-2c-board-undo-DECIDES`, `13p-2d-tracker-undo-DECIDES`, `13p-3b-undo-DECIDES`, `13p-3c-redo-DECIDES`, `13p-3d-undo-DECIDES`, `13p-3e-redo-DECIDES`, `13p-5a-reload-undo-DECIDES` | Each grey arrow named one squadron, 150 first and then 149, and at the end "Nothing to undo.". Nothing moved on a grey tap. With no window open the note was clear of Undo, Redo and the bell. After a reload both arrows read "Nothing to…". |
| 14p | PASS | `14p-1b-undo-member-DECIDES`, `14p-2e-redo-member-DECIDES`, `14p-3a-undo-member-DECIDES`, `14p-3d-undo-admin-DECIDES`, `14p-2a-149-menu` | In the member view both arrows only told him to switch back, and nothing was spent. Back in the admin view the words were as expected. 149 in the member view read "View only" and kept "Back to the admin view". The squadron picked did not change at a switch. Hunter's Plan stood after a reload. |
| 34p | PASS | `34p-2b-bell-DECIDES`, `34p-2e-tap-DECIDES`, `34p-2g-no-second-ring`, `34p-3b-after-reload-DECIDES` | Hunter's lines on Cutter and Gannet began with 142 and 149 in their colours; his own account's two lines had no number. Show 149 off and on took its line away and back. The tap picked 149 and ringed Gannet's row once only. Show choices and what was read held after a reload. |

The other squadron, one line each:

- 53: compared box by box on both, nothing crossed.
- 2: 149's Friday had no note, and Osprey was still suspended there.
- 43: 149 offered Ranger only View-only Sched and Help, with nothing of his on it.
- 13p: 149 and 150 each kept only their own note.
- 14p: Osprey still suspended on 149 after the reload.
- 34p: the bell read the same with 149 picked.

## 3. The RECORDs

- **2, step 4, could the note be read before it went?** No. The second tap came 210 ms after the first. The first note ("Can’t undo that, because you’ve changed access on 149 since. Ranger still has View of 149. Change it back on Admin → Users. Press Undo again for your older change: a day note.") had only just come up when "Undid: a day note" replaced it. `2-4a-100ms`, `2-4a-DECIDES`.
- **13p, the Tracker's own words:** "Nothing to undo." and "Nothing to redo.", also while 150 and 149 still had something to undo, or to redo. It never names a squadron. `13p-2d-tracker-undo-DECIDES`, `13p-2e-tracker-redo-DECIDES`, `13p-3f-tracker-undo-DECIDES`.
- **13p, grey Undo with the input window open:** "Pick 150 to undo your last change there." stood at the very top of the screen, over Undo, Redo, the window's title and its ✕, on both taps. The form stayed as it was. `13p-4b-undo-with-input-DECIDES`. (Its place under the bar is marked "not built".)
- **How many steps a new note made (149 and 150):** two each. "Undid: a day note", then "Undid: a change to the schedule".

## 4. Leads

1. **An Undo that worked is reported as "nothing was saved".** Saber, Admin → Users.
   - Presses: give Hunter Plan of 149, Save, press Hunter's row again so that it is open, change nothing in it, press Undo.
   - Seen: "Hunter’s row changed while it was open, so nothing was saved. Open it again.", and the row closed. Opened again, it read None: the Undo **had** gone through. Redo did the same the other way.
   - With the row closed the same press says "Undid: Plan of 149 given · Hunter".
   - Phone, twice, in two worlds; once with Osprey's Suspend on 149; once on a desktop. No data is lost, but a person would think his Undo had failed, and may press again and take back something else.
   - `own-1d-row-open-undo-DECIDES`, `own-1a-row-closed-DECIDES`, `own-1e-149-row-open-undo-DECIDES`, `own1-desktop-DECIDES`.
2. **Two quick taps on boxes right beside each other select the word.** Saber, Edit Schedule, touch in Chrome only.
   - Presses: tap a formation's mission, then its own callsign just above, 0.17 s apart, and type.
   - Seen: the right box opens, but its word is selected, so the typing replaces it: HK became ZZ, not HK with letters added. Same on 142 with VL. It looks like the browser's own double tap.
   - From 0.7 s apart it did not happen. On the phone engine (WebKit) it did not happen: HK became QHK.
   - `53-lead-neighbour-149`, `53-lead-neighbour-142`, `53-4b-DECIDES`.
3. **The input window hides ☰ on a phone.** Ranger, Inputs, + Input, type Meeting. The window opens 13 px from the top, so 3 of the button's 30 px can be touched. Dragging the window down by its title frees the button. Twice. `43-2g-second-typed`, `own3-1-open`, `own3-2-dragged`.
4. **Small: two "todays".** With the clock on 14 July the Inputs calendar rings the 14th, while the calendar inside + Input marks the 13th as today, and its button reads 13. It may only be the set clock. `13p-4a-input-open`, `14p-1b-undo-member-DECIDES`.

### My own paths

1. Undo while the man's row is open: lead 1.
2. A callsign half typed, the box still open, then the other squadron picked from ☰. Tried to see whether the letters get lost or land on the other squadron. Both ways: they were kept on their own squadron, nothing reached the other, the same after a reload. Nothing found. `own2-2-picked`, `own2b-2-picked`.
3. Reaching ☰ with the input window open: lead 3.
4. Saber's and Kestrel's bells, a quick look beyond 34p. Saber's bell opened Help with Osprey's report ("149", "New"). Kestrel's bell had 149's lines, no numbers, and his Help did not show the report. Nothing found. `34p-3e-saber-bell`, `34p-3f-kestrel-bell`, `34p-3g-kestrel-help`.

## 5. Where I had to look for a control

- ☰ with the input window open: only its top edge showed; I tapped that edge (lead 3).
- Users after adding a squadron: Admin was still on Squadrons, so the ‹ at the top came first.
- The Quals ticks: off to the right, by a sideways scroll. While editing, the Edit button becomes Done.
- Gannet's row after coming back to Users: inside the folded "Archived · 1".
- Friday on the week: four days to the right.

## 6. What I did not look at, and why

- **The desktop parts 13d, 14d and 34d:** not in this order. That includes Admin → Display's colours, and Saber's Show 149.
- **43:** I did not try to change another man's medical entry, nor press Ranger's own SANS box (my scroll left it under the pinned name column). Tapping his own Callsign/Name opened nothing and said nothing.
- **Scrolling:** the phone engine's driver cannot swipe, so pages there were moved by a stepped scroll in the script, each one written in `steps.txt`. Real finger drags were done in Chrome for 53 and lead 3 only.
- **Name lists** (sign-off, type, place, first admin) were set through the browser's own list, not by the phone's wheel.
- **The caret itself:** the picture tool does not draw it. The pictures show the lit edge of the box; where the caret stood was read from the page and proved by the letters typed.
- **"Within 100 ms" pictures:** started 30 to 60 ms after the press, but each took about 0.1 to 0.5 s to take.
- **Fit, wrapping and exact looks:** NOT DONE, as ordered.
- In `steps.txt`, the lines "focus BODY" and the first run of "short-tap check" are my own script's fault (it opened the Legend panel); the second run is the true one. A first 13p run stopped at the Tracker for a wrong name in my script and was done again whole in a fresh world.

## 7. Count

201 pictures. Branch `claude/cloud-walk-614-w11`.

END: 6 of 6
