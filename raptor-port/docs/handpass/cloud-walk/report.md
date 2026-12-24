# Cloud walk 590, step 7, walker A — "Affects schedule · Everything"

- Commit: `c3a4d959f6770595b280dcdc6c546a0353423cc7` (`git rev-parse HEAD` printed the same)
- Bundle: `assets/index-CBDqS7vM.js`, `assets/index-_vILtTsv.css`
- The app's date: Mon 13 July 2026, 09:00 (GMT+8), left running; Monday's heading reads "Jul 13 · Today"
- Browsers: Google Chrome for Testing 159.0.8154.112; WebKit 26.5 (Playwright's)
- `thinking=high`
- Start 24 Dec 2026 23:28 UTC, end 23:52 UTC
- Second admin: Blade, given a sign-in on Admin → Users (`s00-second-admin.png`)
- Every change was made by the app's own controls. A world once made was saved from the browser and opened again in fresh ones, so later scenarios start from the same changes.
- In `steps.txt` AS = Affects schedule, EV = Everything. The FAIL lines there that were the script's own fault are listed at the foot of this report.

## Results

| # | Result | In one line |
|---|---|---|
| 1 | PASS | plain-user round, desktop and phone |
| 2 | PASS | the sentence and "Show everything", at 320, 402 and 1229 |
| 3 | **FAIL on the desktop**, PASS on the phone turned sideways | at the window's smallest no line can be read |
| 4 | PASS | nothing else moves |
| 5 | **FAIL by Item when a man was dragged**, PASS for all else | one move is drawn as two lines and counted as one, in both views |
| 6 | PASS | the phone's bar |
| 7 | PASS | every door |
| 8 | PASS | how long the choice holds |
| 9 | **FAIL for the words at the foot**, PASS for all else | "every change" stands under AS, which is not every change |
| 10 | PASS on Edit Schedule, **FAIL on the Board** | Tab leaves the window for the Board's first button |
| 11 | PASS | days of one kind |
| 12 | PASS | folds, scroll, live changes |
| 13 | PASS | window over window |
| 14 | PASS | real taps, nothing moves |

## The four FAILs, with the presses

### 3. The desktop window at its smallest shows no line of the list
Edit Schedule at 1229 by 800, 6 changes made → the clock → All changes → drag the bottom right corner up and left as far as it goes.
- The window stops at 280 by 240 px. The list is left 16 px high; one line is 46 px. Turning the wheel moves the list, but no line is ever readable, on AS or on EV.
- Repeated from a fresh browser with a real wheel: the same. Pictures `s03-repeat-1229-as-wheel.png`, `s03-repeat-1229-ev-wheel.png`, `s03-1229-small-as.png`.
- Height left for the list as the window grows: 280 by 270 → 23 px; 280 by 300 → 53 px (one line fits); 380 by 240 → 19 px; 380 by 270 → 49 px (one line fits).
- How much is this change's: the new row is 41 px high. "New to you" has no such row and its list is 16 px at the same size too (`s03-repeat-1229-new.png`), so the smallest size was already too small there; its button takes the room. I did not run the app from before this change.
- Phone turned sideways (844 by 390): PASS. The list is 49 to 53 px high, one line at a time, readable, and a finger scrolls it in both views (`s03-844x390-as-top.png`, `s03-844x390-ev-foot.png`, `s03-844x390-finger-as.png`). It is tight.

### 5. A man dragged from one item to another
Edit Schedule, Monday: drag Warden from MET + NOTAM BRIEF to SODB → the clock → All changes → Item.
- The tab says 1 and "1 entry this week"; two lines are drawn: "Warden moved in from MET + NOTAM BRIEF" under SODB and "Warden moved out to SODB" under MET + NOTAM BRIEF. By Who: 1 and one line.
- The same on AS and on EV. Repeated from a fresh browser with that one drag and nothing else: the same (`s05-repeat-one-drag.png`). The code draws a move under both items on purpose, so this looks older than the change.
- All the rest agrees. In the mixed world, by hand: Week AS 15 and EV 18; Mon 7 and 7; Tue 9 and 11; Wed 1 and 2; Thu to Sun 0. By Item, Week and Mon draw one line more, that move. Every group's own number matched its lines. Leave over Mon to Wed: one line in the week, one on each of Mon, Tue and Wed (`s05-week-as-item.png`, `s05-week-ev-item.png`, `s05-week-as-who.png`, `s05-week-ev-who.png`, `s05-mon-ev-item.png`).

### 9. The words at the window's foot, for a member
View-only Sched → a day's clock → All changes.
- On EV: "Read only — every change and who made it, for everyone to see." True there.
- On AS: the same words. Not true there: Tuesday showed 9 of its 11 changes, the calendar note and the document left out.
- Seen in four separate browsers: member and admin seeing as a member, desktop and phone (`s09-1229-member-as.png`, `s09-402-member-as.png`, `s09-1229-as-member-as.png`, `s09-402-as-member-as.png`).

### 10. The keyboard on the Scheduler Board
Edit Schedule → Tuesday's date → the Board's History → All changes → Thu → Tab.
- Expected "Affects schedule"; the keys went to the Board's "Calendar" button. The same from the choice, from Group by and from New to you: every Tab leaves the window (`s10-board-tab-jumped.png`).
- By the keyboard alone (Enter on History, then Tab 60 times) the window was never reached.
- Repeated from a fresh browser: the same. Why: the Board keeps Tab to itself, and the list of windows it stands aside for (`src/ui/boardescape.ts`, `LAYERS`) does not name the changes window. That is older than this change, but the new choice cannot be reached by Tab there.
- What does work on the Board: with a chip clicked first, left, right, up, down, Home and End switch the view, the keys go with it, and the Board's day and scroll stay put (`s10-board-arrows.png`); Enter on "Show everything", the keys put there by the script, switches to EV with the keys on "Everything" (`s10-board-enter.png`); Escape closes the window only and the Board stays (`s10-board-escape.png`).

## Every scenario

1. **PASS.** Desktop 1229 and phone 402 (WebKit), before opening the route guide. Changed a start (07:45 to 07:50), a seat (Ace), a CAT (Ace, A to B), filed leave (Anvil) and a note ("Room 2"). AS listed 4, EV 5; the note is only in EV. Days, tabs, both views, Item / Who, a group's fold, Hide and Show, X and Escape all did what they say. `s01-d-1-window.png` to `s01-d-5-tue.png`, `s01-p-1-window.png` to `s01-p-5-bar.png`. What confused me: the window opened on "New to you 0 — Nothing new to you this week" just after I had made five changes; I had to guess at "All changes".
2. **PASS.** Tue, AS: "No changes on Tuesday affect the schedule." with "Show everything". Pressed: "Everything" lit, 1 line, the keys on "Everything". Week: "No changes this week affect the schedule.", the same after the press. The same by Item and by Who, at 1229, 402 and 320. `s02-1229-tue.png`, `s02-402-tue.png`, `s02-402-tue-pressed.png`, `s02-320-tue.png`, `s02-320-week-who.png`.
3. **FAIL (desktop), PASS (phone sideways).** Above.
4. **PASS.** Desktop and phone. Tuesday published, then Blade made two starts, a seat, a document and a note. Saber read: the clock "5 new to you this week"; Tuesday "3 pending" with its gold dot; a gold dot on Tue in the window; New to you 5 lines (document, note, seat, two starts); To go out 3 (seat, two starts). After five switches all the same, lists included. A published day shows "N pending" and no "N new", so "N new" was checked on Wednesday, unpublished: "1 new" stayed the same. On AS "✓ Mark all as seen": in EV the gold lines on Tuesday went from 5 to 0; All changes kept 8 (AS) and 10 (EV). `s04-1229-new.png`, `s04-402-togoout.png`, `s04-402-ev-before.png`, `s04-402-ev-after-seen.png`.
5. **FAIL for a dragged man by Item, PASS for the rest.** Above.
6. **PASS.** AS 15, bar "15 entries"; EV 19, bar "19 entries"; hidden, a start typed: 20; Undo: 21 (the Undo is a line of its own); Show: still EV. A line tapped: the bar came, Show went back to the same view, from EV and from AS. Thursday (one note) on AS: "0 entries". `s06-bar-as.png`, `s06-bar-ev.png`, `s06-bar-after-start.png`, `s06-bar-after-undo.png`, `s06-tapped-line.png`, `s06-bar-0.png`.
7. **PASS.** Desktop and phone. The top clock, Monday's clock, Wednesday's "1 new", Tuesday's "5 pending" and the Board's History: AS. View-only Sched, Monday's and Tuesday's clock: EV. `s07-1229-*`, `s07-402-*`.
8. **PASS.** Desktop: EV held through another day, each tab, Item / Who, another day's clock, "1 new", the Board opened and closed. After X, Escape and the clock: AS. Next week by its button: the window shut, opened again on AS. View-only: EV; AS picked there; back on Edit Schedule: AS. Signed out with the window open, Blade signed in: shut, and AS. Phone in Chrome: X and the clock, then AS; a finger swiped to the week of 6 July, once with the bar and once with the window open: shut, opened again on AS. Escape on the phone was pressed in scenario 1. `s08-1229-board-open.png`, `s08-1229-second-admin.png`, `s08-402-after-swipe.png`, `s08-402-after-swipe-reopened.png`.
9. **FAIL for the foot's words, PASS for the rest.** Starts on EV, switches to AS and back. Nothing can be edited: the window holds only tabs, days, chips, folds and lines, there is no Undo and no clock on the top bar, and a line tapped changed no saved record. The one box on the page is the picker of the issued schedule or the working draft.
10. **PASS on Edit Schedule, FAIL on the Board** (above). Edit Schedule: from Sun, Tab lands on the lit chip with a 2 px ring; left, right, up, down, Home and End switch and the keys follow; the page and the week did not move; Tab goes to "Item"; Shift+Tab comes back, and again to "Sun"; Enter on "Show everything"; Escape closes. `s10-edit-ring.png`, `s10-edit-show-focus.png`, `s10-edit-show-enter.png`, `s10-edit-escape.png`.
11. **PASS.** Desktop and phone, Item and Who. Mon (AS lines only): 9 and 9, the same list. Thu (one note): the sentence of 2, then 1 line. Fri (none): "No changes on Friday yet.", no button, in both views. `s11-*`.
12. **PASS.** EV held 22. Two groups folded, scrolled to the foot, AS and back: never blank, both folds held, every group's number right, no group of 0; the same with Who. The same line (Wed SODB start) pressed from each view landed on the same place. With the window open on AS: a start typed 18 → 19, a seat 18 → 19, a warning hidden 19 → 20, at once. `s12-ev-foot-folded.png`, `s12-as-after-foot.png`, `s12-ev-back.png`, `s12-tap-as.png`, `s12-tap-ev.png`, `s12-live-seat.png`, `s12-live-warning.png`.
13. **PASS.** Desktop and phone: the ALL AVAIL window opened over it and closed by X and by Escape, a history bubble opened and gone, the Board opened and closed: still EV, the same number and the same list. `s13-1229-avail-over.png`, `s13-402-avail-over.png`, `s13-402-bubble.png`, `s13-402-board.png`.
14. **PASS.** WebKit 402, Chrome 402 and desktop: in a picture begun about 40 ms after the tap was done (roughly the 100 ms asked) and in one once settled, only the chosen chip has the lit background, edge and ink. The window, tabs, days, chips, Group by and list kept their places to 0.1 px. `s14-webkit-402-ev-100ms.png` and the rest of `s14-*`.

Extra, asked by the change's own words: Undo and Redo of a calendar note are in EV only; Undo and Redo of a start are in both (`s15-undo-redo.png`).

## Oddities
- Scrolled to the foot of EV, then AS, then EV again: the list comes back at or near its top, not where it was (desktop and phone; `s12-ev-back.png`, `s12-402-ev-back.png`). Never blank.
- Phone, WebKit: after "Show everything" the first line of the list looks lightly tinted, because it now lies under the place just tapped (`s02-402-tue-pressed.png`). The chips do not do this.
- Undo of a calendar note pressed on Edit Schedule takes you to Inputs, so the window shuts and the choice starts again on AS (`s15-undo-went-to.png`).

## OLDER
- A dragged man is drawn twice and counted once by Item (scenario 5).
- On the Board, Tab cannot reach or stay in the changes window (scenario 10).
- By Who, a sitting inside one minute reads "09:00–09:00".
- An old time is written "0745" beside a new "07:50".
- At 320 wide the bell runs off the right edge of the top bar (`s02-320-tue.png`).

## Errors seen
No page error, console error or failed request in any browser from the phone half of scenario 1 onwards. The desktop half of scenario 1 ran in an earlier driver whose error list I did not read before it was restarted.

## Hard to find
- "All changes", when the window opens on an empty "New to you".
- On the phone, a day on the Inputs calendar opens only from a clear part of its square; a press on a bar there does not open the day.

## Lines in steps.txt that are not the app's
- `[9 …] FAIL nothing to edit … boxes to type in on the page 1`: my check counted the picker of the issued schedule or the working draft. It edits nothing.
- `[10 board] FAIL` from the first Tab on: one fault, the one above; the arrows after it were pressed with the keys already on the Board.
- In `[5]` the four FAIL lines are the one dragged man.

Not covered: Firefox; a real iPhone; the keyboard on a phone; swipes in WebKit (done in Chrome by touch).

Pictures: 142. Branch: `claude/cloud-walk-590-step7-a`.

END: 14 of 14
