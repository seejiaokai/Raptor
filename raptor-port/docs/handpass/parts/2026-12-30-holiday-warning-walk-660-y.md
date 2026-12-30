# Walk y: the Holidays form by keys (chat 660, 30 Dec 26), word for word

FIND 1 | TODAY | Saber (142's master admin) ; Inputs, the gear, Calendar…, + Add, the Holidays form on a computer ; Public holiday, Tue 4 Jan 28 (published), Save (it waits), Shift+Tab back to 4 Jan, hold the down (or up) arrow and, while it is still held and repeating, press a date with the mouse: the form scrolls under the button, the date pressed is NOT taken, and nothing says so

`report.md` is not written: my standing instructions as a helper bar report files. This message is the whole report. `steps.txt`, every picture, the scripts and the logs are in `D:/raptor-work/660/walk/outy/`. Folder names below are inside it.

# 1. The run
- Commit `2d7e9c9aeffcf4f6e81c82e66856c6530d3edc97` (checked). Bundle `assets/index-KDlodYXF.js`, `index-CKoJP97U.css`.
- The app's date: Wed 15 Jul 2026. The Leave War rings WED 15 and Inputs marks 15 Jul. Checked once, in the first world (`probe/005-leavewar.png`); every later world set the same clock, not looked at again.
- Chromium 151.0.7922.34, scroll bars showing, 1.25 scale. No WebKit: both scenarios are desktop only.
- 00:40 to 01:15 on 30 Dec 26. About 13 minutes of that was waiting for a place: another chat's test run held the PC's booking record. I left it alone.
- Page errors and console errors: 0.
- Tue 4 Jan 2028 was published by pressing in every world; the board read ORIG each time.

# 2. The scenarios

| No. | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| Y1 | D 864 | PASS | `Y1-864-b/005-waiting-last-week-down-DECIDES.png` | At each of the 40 arrow presses, waiting and again with nothing said, the date was whole and in sight, key down and key up. |
| Y1 | D 700, form at 450 | PASS | `Y1-700-b/005-…-last-week-down-DECIDES.png`, `008-…-first-week-up-DECIDES.png` | About one row shows. 31 Jan (down) and 2 Jan (up) stood whole with their ring, as did every other stop. |
| Y1 | D 440 | PASS | `Y1-440-b/005-…`, `008-…`; nothing said `016-…`, `019-…` | The same. |
| Y2 | D 700, form at 450 | **FAIL, one line** | `Y2s-700-ArrowDown-a/002-aimed.png`, `004-settled-DECIDES.png` | The failed line: "every mouse press is KEPT and takes the date pressed", for a date pressed while an arrow is still held. All else held: `Y2-700-b/012-press-after-ArrowDown-3-DECIDES.png`, `006-tab-hol-save-DECIDES.png`. |
| Y2 | D 864 | **FAIL, the same line** | `Y2s-864-ArrowDown-a/004-settled-DECIDES.png` | Only where the arrow has to scroll the form at that moment. All else held: `Y2-864-b/012-…`, `006-…`. |

**NOT SIGNED OFF**, for that one line only. Everything else in both scenarios held.

**More on Y1**
- Arrows held for about a second, each way: sampled at every frame the page drew, about 100 a hold. No frame showed the cursor out of sight, month turns included.
- An arrow alone never picked a date and never ended the wait.
- Enter took the cursor's date. While a holiday waited, that was shown on a new date at 864 only (3 Jan taken, the wait ended). At 700 and 440 the cursor stood on 4 Jan itself, already picked, so Enter changed nothing and the wait stood. My script marked those two WRONG; that is the script's mistake.
- With nothing said, Enter took the date at all three sizes.

**The failed line, in full**
- 700: down arrow held, cursor on 11 Jan, button pressed on 13 Jan. The form went from 335 to 423 under the button and it came up 72 ms later over 27 Jan. Nothing was picked: still 4 Jan alone, the holiday still waiting.
- Up arrow, pressing 20 Jan: the form went from 383 to 295, not taken.
- Both happened twice, each time in a fresh world. Over all runs with the up or down arrow repeating: 11 of 11 not taken at 700, and 4 of 4 at 440.
- 864, form at its top: 13 Jan pressed, the form went from 0 to 54, not taken, twice in fresh worlds.
- 864 with no scroll needed: the date was taken every time inside one month.
- 864, two more misses came where the held arrow turned the month under the button. The form did not move there, so that is not the new scrolling.
- With the left or right arrow repeating, the date was taken each time I tried it.
- The key was repeated every 28 to 33 ms, as a keyboard does. If the arrow is down but has not begun to repeat, the press is KEPT and taken (`Y2-700-b/018-press-while-held.png`, and the same at 864).
- Weight: rare, and nothing wrong is saved. He would see no date taken and press again. Two expected lines pull against each other here: the held arrow must keep its date in sight, and the press must not move.
- I did not try the build before this change, so I cannot say whether the press was taken there.

**More on Y2, all PASS**
- Tab from Name to Save and Shift+Tab back: every stop whole and in sight. Among the messages' button and the three buttons the form did not move (291 throughout at 700). The messages scrolled inside their own space to bring "Create the 2028 leave period" into sight.
- Typing, arrows, Home and End in Name: the form did not move at all.
- A date half behind the messages, pressed at its visible half: KEPT and taken, twice at each of 700, 864 and 440.
- A date pressed at once after an arrow was let go: KEPT and taken, 3 of 3 at 700 and at 864.
- Kind's two buttons: KEPT.
- The wheel after an arrow, and while one is down: the form stays where the wheel left it.
- No spring back when a key is let go, on Kind's buttons or the month's arrows.
- In a hurry, about a minute at each size, keys and mouse mixed: 296 key moves and 287 date presses, none out of sight, none moved, none missed.

# 3. RECORD
- **A stop where the cursor cannot be seen:** none.
- **Jumps of more than two rows:** none at 864. At 700 and 440 only as the month turns: 31 Jan to 7 Feb and back, 176 and 172 px (132 back with nothing said); 31 Jan to 1 Feb and back, 220 each way; 1 Jan to 31 Dec and back, 172 and 176 (108 left at 700 with nothing said; at 440 with nothing said that pair stayed within two rows). Pictures: `Y1-700-b/006-waiting-into-february.png`, `007-waiting-back-over-the-edge.png`.
- **What moved when a press ended the wait:** the red line and the amber box went. The form, the dates and Save stayed.
- **An arrow on Kind's button or the month's arrows** scrolls the form 40 px a press, and it stays there. At 700 one press can take the button itself partly out of sight; the next press the other way brings it back (`Y2-700-b/024` to `027`).
- **The words, as read:** "Tue 4 Jan is already published. Publish it again so the crew earn OIL." / "No leave period covers 4 Jan 28 yet." / "It is kept only while this window stays open, and saved by itself as soon as a leave period covers it." / "Create the 2028 leave period". Right, and clear on what to do.

# 4. Leads and my own paths
Leads: none beyond FIND 1.

My own paths, once at each of 700, 864 and 440, all held (`Y2c-700-a`, `Y2c-864-a`, `Y2c-440-a`):
- An arrow tapped very fast (3 ms) over the month's edge, singly and up to 22 in a row, in case the key was up before the month had slid. The date was in sight at once and after.
- Home, End, Page Up and Page Down on a date: in sight.
- The cursor's date wheeled right out of sight, then an arrow: the new date came into sight.
- Tab off the dates and back, with the cursor on a date other than the one picked: in sight.
- Enter on the month's arrow by keys: the month turns and the form stays.

# 5. Where I had to look for a control
- At 440, and at 700 dragged low, the month's arrows, the dates, Name and Kind are a turn of the wheel away inside the form. Save was always in sight.

# 6. What I did not look at, and why
- Phone and WebKit: neither scenario asks for them.
- A line already saved and opened to change (its Delete button), and the form reached from the Leave War: not in the order.
- Fit and exact looks: judged elsewhere.
- A date half hidden above the form's top edge, at 864: NOT DONE, my script found none. At 700 and 440 it was KEPT and taken.
- Saving and reloading: neither scenario claims a save.

# 7. Pictures
- 284 screenshots, 12 of them in `aborted/`: a first run stopped by my own script's mistake with Shift+Tab, not used here. `crop-line.png` is my enlargement, not a screenshot.
- `Y2r-…` folders: some of those runs stopped part way on a mistake in my script. The clean repeats are in `Y2s-…`.

END: 2 of 2
