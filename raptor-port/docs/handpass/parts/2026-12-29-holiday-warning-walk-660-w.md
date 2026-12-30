# Walk w: the Holidays form dragged low, and in a computer's narrow or low window

FIND 1 | TODAY | Saber ; Inputs, gear, Calendar…, Holidays, + Add, on an upright phone 844 or 874 high in Chrome (not in the phone engine) ; day Tue 4 Jan 28 published first ; January 2028, 4 Jan, (Save), drag the form by its title to 650 or lower, swipe to the second or third week, tap a date (or Save): the form leaps to its top | D4741: breaks it
FIND 2 | TODAY | Saber ; the same form on a computer, 1536 x 864 ; 4 Jan, Save, then Shift+Tab back to the dates and Arrow down: the cursor goes to dates hidden behind the messages (25 Jan where the form opens) and the form does not scroll to show it ; Enter takes the date all the same
FIND 3 | TODAY | Saber ; Leave War on a computer whose scroll bars take room, gear, Calendar…, + Add ; drag the form to the right edge of the screen: its last 15 px, its own scroll bar with them, lie under the page's scroll bar
FIND 4 | TODAY | Saber ; the same form on an upright phone in Chrome (not in the phone engine) ; drag it to its very lowest, swipe on the 7 or 8 px strip of form where that strip is blank or a box: the whole window is dragged instead, once 118 px off the foot of the screen, Save with it

## 1. The build

- Commit `a7a7cb2ffbcb2e314c75f8eb3e5bca7236d032fe`; bundle `index-TEX8HjcY.js` (style `index-CKoJP97U.css`).
- The app's date: Wed 15 Jul 2026, read from the form's own calendar in one world. Every other world was set by the same line of the script; I did not read the date out in each. The pictures I opened show July 2026 and "15" on the today button.
- Chromium 151.0.7922.34; WebKit 26.5 (from the package's list, not read from the running engine). One browser at a time, several fresh worlds in it.
- Start 23:09, end 23:35, 29 Dec 2026. No page error and no console error in any world.

## 2. The scenarios

| Scenario | D | P | Deciding picture | What was seen |
|---|---|---|---|---|
| W5 | PASS | PASS (Chrome, finger) | `w5D-13-save-low-DECIDES`, `w5Q-12-created-DECIDES` | Three holidays added with the form at the lower right, top left, low and high. Each was saved once and is in the list. FINDs 2 and 3 came from the computer's round. |
| W1 | PASS at 1536, 620, 500 | - | `w1-1536-2-save-DECIDES`, `w1-620-2-save-DECIDES`, `w1-500-2-save-DECIDES` | Nothing moved by a pixel at any press, sideways too. The bar proved: 678 over 678 before, 803 over 678 after, its room 15 px both times. After Cancel the Leave War still held two leave periods. |
| W2 | PASS at 700 and 864 | - | `w2a700-down-*-DECIDES`, `w2a700-up-*-DECIDES`, `w2a864-…` the same, `w2c-2-480-high-DECIDES` | Down and up alike: at 250 (and 300, 450) every message in sight, green above red; lower, red first and in sight. Kind, Name, On grid and 31 Jan reached, the date pressed was the date taken, Save whole. (b) Save and the window's edges still. (c) 480, 700 and 480 again: the old order, all in sight. Create pressed at the lowest: the holiday there once, also after a reload. |
| W3, 402 x 700 | - | PASS, both engines | `w3a700-down-530-DECIDES`, `w3a700k-down-530-DECIDES` | As W2. A swipe inside the messages did not slide the form. Saved once, still there after a reload. |
| W3, 402 x 874 | - | **FAIL in Chrome**; PASS in the phone engine | `w3a874-down-705-date13-DECIDES` against `w3a874k-down-705-date13-DECIDES` | The failed line: nothing moves as a message comes or goes. At 705 a date tapped made the form leap 368 px to its top (FIND 1). The date was taken; Save and the window's edges held. Everything else as W2. |
| W4 | - | PASS, both engines | `w4a-240-DECIDES`, `w4ak-240-DECIDES`, `w4a-b1-upright-DECIDES`, `w4a-b2-side-again-DECIDES` | (a) At 180, 200 and 240 the red line first and whole, Save whole, each control reached and those pressed answered. (b) Upright: the middle, green above red, all in sight; on its side: 200, red first; nothing lost. (c) The question came, the cursor back in Name, the box in sight. |

**NOT SIGNED OFF.** One line of W3 fails, at 402 x 874 in Chrome only: the form leaps to its top as a date or Save is pressed (FIND 1). In the phone engine and on a computer it held everywhere I tried it. All else in the five scenarios passed.

## 3. RECORD

- **W3, the lowest.** 8 px of the form show above the messages at 402 x 700 (top 530), 7 px at 402 x 874 (top 705), the same in both engines (`w3s700-0-lowest-DECIDES`, `w3s874k-0-lowest-DECIDES`). A finger's press on them still takes a date: 10 Jan taken on the strip in both engines, at both heights. Kind, Name and On grid can be brought into the strip; I did not press a box there. The button "Create the 2028 leave period" shows 19 to 29 of its 40 px there, and a press on it worked.
- **W4 (c), how much of the Name box shows after Keep editing.** Upright at 500: 38 of 42 px. On its side at 200: 42 of 42 (`w4c-up-4-kept-DECIDES`, `w4c-side-4-kept-DECIDES`). The question's words: "Discard what you typed?", "Add a holiday", "Discard", "Keep editing".
- **The words, as they stood:** "Tue 4 Jan is already published. Publish it again so the crew earn OIL." / "No leave period covers 4 Jan 28 yet." / "It is kept only while this window stays open, and saved by itself as soon as a leave period covers it." / "Create the 2028 leave period" / with no date, "Pick its day — or its first and last day — on the calendar." / "Saved: PH, Thu 10 Sep." All clear to me.
- At the very lowest the green line standing alone is cut after "so the crew", its second line a scroll away (`w2b700-2-pick4-DECIDES`).

## 4. Leads, and my own paths

**FIND 1, the leap (`jump2-650-press-now`, `jump2-650-press-DECIDES`).** Why: W3's date press moved everything. More than ten times, in fresh worlds.
- It leapt at 402 x 874 with the top at 650, 680, 695, 703, 705 and 707, and at 402 x 844 with the top at 620. By a finger, and by a mouse on the same phone-sized page. At a date, and at Save (`own-save874-save-DECIDES`). With the wait standing and without it.
- It held at 402 x 874 where the form opens and at 450 and 620; at 402 x 800, 760 and 700, low; on a computer at 864, 950 and 1080 high, low; in the phone engine at 874 (650, 680, 700, 705), 844 (620) and 700.
- What the page's own record showed: at the press the window's height limit is taken off and put back, and the form stands at its top some 4 ms later. I did not prove the cause.
- What it costs: the date is taken, but the person who picks a first and a last day must swipe back down between the two.

**FIND 2, the keys (`own-keys-open-down-3`, `w5E-03-after-tabs`).** Seen where the form opens (25 Jan shows 0 of 44 px) and at 620 (11, 18 and 25 Jan, 0 of 44). In a third world Tab from the Name box, at 620, went through the month's name, its arrows and the date chosen, all behind the messages.

**FIND 3, the right edge (`w5D-01-lower-right`, `w5E-07-top-right`).** Twice. The form reaches 1536, the page ends at 1521. Save is whole (it ends at 1520); the cross is cut by a few pixels and its middle is clear. The wheel still scrolls the form. I did not try other windows.

**FIND 4, the strip.** In my first W3 run and in the strip's own run, Chrome only, both heights. My finger began inside the strip, but Chrome gave the press to the title just above it. A swipe that began on a date in the strip, or on the row of buttons, scrolled the form as it should.

**Paths of mine, one line each**
- D: lower right, 20 Jul, a name, Save and add another: still, saved.
- D: top left, 21 to 24 Aug, Save and add another: still, saved.
- D: low at 560, Save with nothing picked, 4 Jan, Save, the wheel on the grid behind, the messages to their end, Create: all still, the form closed.
- D: low at 620, amber, a name typed: the wait ended, the green line stayed.
- D: the browser window 600 high and back with the form low: red first both times, the form back at 620.
- D: Cancel with a name and a date changed: closed without asking, as Cancel does.
- D: a saved holiday opened, dragged to 640, Off day pressed, Delete: deleted.
- P: low, 22 Jul, Save and add another: the OIL question's list came over the form's title; Later, and on.
- P: high, 21 to 24 Aug; then low at the left, low at the right (the form keeps its 12 px at each side).
- P: 4 Jan low, Save, one long swipe inside the messages: at their end, the form not moved; Create.
- P: the month's own lists opened while low: the first rows lie out of sight below, a swipe away (`own-save700-month-lists`). Seen once at each height.
- After Create the form closes with no word of what was saved, and the list still shows 2026, so the 2028 holiday is seen only after two presses on ›. As the order describes the button; a remark, not a fault found.

## 5. Where I had to look for a control

- Low, the dates, the Name box and the month's arrows are a wheel or a swipe up or down inside the form.
- Low, "Create the 2028 leave period" is at the end of the messages, one swipe inside them.
- At the very lowest on a phone in Chrome the swipe is best begun on the row of buttons (FIND 4).

## 6. What I did not look at, and why

- W5 on the phone was walked in Chrome with a finger only, not in the phone engine: W3 and W4 were walked there.
- Swipes in the phone engine: its driver cannot; the form and the messages were moved from the script there.
- A real Android phone or a real iPhone: Chrome here is the test browser playing a phone.
- Fit, wrapping and letters cut: NOT DONE, judged elsewhere.
- The event window, and the rest of the form: not part of this walk.
- Four of my script's runs stopped on the way (a date not yet in sight, the OIL list over the button, two short swipes, FIND 4) and were run again. In `steps.txt` three W4 lines for the phone engine read "NO" for the red line: my script measured a point below a shorter line of letters; the same lines say "(whole)", and the pictures show it whole.

## 7. Pictures

695 pictures, in `D:/raptor-work/660/walk/out/`; every step in `steps.txt`; the scripts in `s/`.

END: 5 of 5
