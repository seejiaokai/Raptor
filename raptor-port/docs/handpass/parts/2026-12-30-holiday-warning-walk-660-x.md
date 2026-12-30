# Walk x: a window dragged low keeps what was scrolled to, and the form by keys

## 1. What was walked
- Commit `00d62c60821190c2cd3e61644780b9b0b4727311`, bundle `assets/index-CvbLWEmS.js`.
- The app's own date: Wed 15 Jul 2026, 10:00 (its calendars ring 15 July; new records are stamped "Saber · 15/7 10:00").
- Chrome 151.0.7922.34 and the phone engine (WebKit 26.5). Start 23:49 on 29 Dec, end 00:17 on 30 Dec 2026 (PC time).
- Pictures are in `D:/raptor-work/660/walk/outx/shots/`, the log in `steps.txt`, the scripts in `scripts/`.

## 2. Results

| No. | Where | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| X1 | P, finger, 874 and 844, and the phone engine at 874 | FAIL on one line, all else PASS | `X1-874c-05`, `-07`, `-14`, `-16`; `X1-844c-05`, `-07`, `-14`, `-16`; `X1p-874-03`, `-05`, `-11`, `-13` | **The fault this walk is about is cured.** In all six rounds and the phone engine, no date, Kind button or Save press moved the form, a date, the Name box, Save or the window, on any frame. First tap one day, second tap the run. The wait, Save again at once, and Create all worked: the form closed, 4 Jan 28 stood once in the 2028 list, also after a reload. **Failed line:** "what was pressed is still under the finger". 4 Jan pressed in the row just above the buttons is covered by THE LINE the press brings (`X1cover-1-03`, `X1cover-2-03`; twice). |
| X2 | D 1536 x 864 | PASS | `X2-864-04`, `X2-864-10` | Every stop of the cursor whole and in sight, up and down the month, into February and back, Tab and Shift+Tab. Typing and the mouse press moved nothing. |
| X2 | D 1536 x 700, form dragged to 450 | FAIL | `X2-700b-04` (down: right), `X2-700b-11` (up: the fault), `X2-700b-26` (Tab onto Save) | Down the month every date comes out. **Up the month it does not:** from 25 Jan, 18 Jan shows less than a third, 11 and 4 Jan nothing at all, and the cursor then goes left and right along 3 to 8 Jan unseen. Twice, in fresh worlds. Tab, Save, typing and the mouse press: right. |
| X3a | P, finger and phone engine: the input window | PASS | `X3-a-phone-09`, `-13`; `X3-a-phone-wk-06`, `-09` | At 560 and 420: person, kind, two dates, the tick, Remarks: scrolled where it was at every press. Cancel closed it; opened again it stands where it was left. |
| X3b | P, finger and phone engine: the list of changes | PASS | `X3p-chromium-09`, `-10`, `-12`; `X3p-webkit-10`, `-12` | A line pressed shrinks it to the bar; Show brings the list back at once, scrolled where it was, at the height it was dragged to. Hide and Show the same. |
| X3b | D: the list of changes | FAIL on one line | `X3u-dragged-01` (before), `X3u-dragged-03` (after) | A line that goes to its change, and the window's place and size: right. **The schedule changed behind it: the scrolled list can jump to its top** (60 to 0) although it grew longer. Seen in three worlds. The same with the window never dragged, so dragging is not the cause. |
| X3c | D: the ALL AVAIL window | PASS | `X3v2-02`, `X3-c-desk3-05` | Made smaller, dragged low, scrolled to 260: still at 260 as people were put on and taken off behind it, though its count went 39, 38, 37, 38, 39. Closed and opened again: its usual corner and size. |

**NOT SIGNED OFF.** The cure for the jump holds, but the keys' cure (part 2 of this change) works only downwards: in a form dragged low, or in a low browser window, the cursor moved up the month goes out of sight.

## 3. Records
- **Anything the cursor goes to that cannot be seen** (700 high, form at 450): up from 15 Feb: 8 Feb a third in sight, 1 Feb nothing. Up from 25 Jan: 18 Jan a third, 11 Jan and 4 Jan nothing. Then right and left over 5, 6, 7, 8, 7, 6, 5, 4, 3 Jan: nothing. Down again: 10 Jan nothing, 17 Jan a third, 24 Jan whole. `X2-700b-07` to `-23`.
- At 864 the form scrolls by itself as the arrows go down to rows that lie behind the messages (0, 10, 54, 98). It must, to show them. Tab among the messages' button and the three buttons scrolls nothing.
- Shift+Tab to "Create the 2028 leave period" at 700 low scrolls the messages inside their own space only (0 to 113).
- **Where a press itself changes the contents.** Create: the form closes. In the input window: Kind to CSE moves Remarks down 94 (a Title box comes); "all day" moves Remarks up or down 45; the scroll stays.
- The list of changes: To go out and back to All changes opens at the top, dragged or not.
- THE LINE read "Tue 4 Jan is already published. Publish it again so the crew earn OIL." and "Wed 15 Jul is already published. Publish it again so the crew earn OIL."; the red line "No leave period covers 4 Jan 28 yet."; "Saved: PH, Wed 15 Jul." All exact.
- Page errors and console errors: none in any world.

## 4. Leads and my own paths
- **The date hidden by THE LINE (X1).** Phone, form at 650, 4 Jan in the row just above the buttons, pressed: it is taken, nothing moves, and the green line then stands over that row. The line names the date, so the person is told. A second tap at the same place does nothing. With the form at 300, or where it opened, 4 Jan stays in sight. It follows from "nothing moves at a press": whether that is meant is for the host to check in the ruling.
- **The list of changes jumping (X3b, desktop).** Ranger put on the first duty line, a line that already had an entry in the list: 60 to 0, dragged and undragged. The Undo of the first world: 76 to 0. In other cases the list moved by 31 to 56 instead, which kept the same lines before the eyes: not a fault to a person.
- **My own path 1: "Save and add another", low, in a hurry** (phone, 650; Wed 15 Jul published; then 22 and 23 Jul): the form stayed where it was swiped at every press, "Saved: …" each time, all three days in the list. The OIL question's list opened after, as known. `X1h-874-02` to `-14`. Once.
- **My own path 2: the browser window made low, the form never dragged** (1536 x 440): the same fault as X2. Down to 25 Jan, then up: 18 Jan a third in sight, 11 and 4 Jan nothing. `X2l-440-02`. At 1536 x 700, undragged, it does not happen.
- **My own path 3: no message up, form at 450, September 2026:** up from 28 Sep, 14 Sep is cut and 7 Sep is out of sight. So it needs no wait and no published day. Enter there acts on a date nobody can see. `X2e-700-01`, `-02`.

## 5. Where a control had to be looked for
- The form opens again where it was last left. Left low, its month arrows are under the fold: it was dragged up first to turn the months.
- On a published day with changes, the day's clock gives way to the "5 pending" button in the day's heading; that opens the list of changes, on "To go out".
- After a line on the phone is pressed the page has gone to the change, so the day's heading is far above.

## 6. Not looked at
- The first tries that stopped were the scripts' own (a swipe too short, a press on a puck in the box, a control not scrolled to); each was run again. Their pictures are kept and not cited.
- The list of changes changed from behind on a phone: there the window covers the schedule, so it was not tried.
- X3a on a desktop: not asked. Exact fit, wrapping and the look of the cursor's ring: NOT DONE, judged elsewhere.
- Whether the jumping list of changes is older than this change: no earlier build was walked.

## 7. Count
488 pictures in `shots/`.

END: 3 of 3
