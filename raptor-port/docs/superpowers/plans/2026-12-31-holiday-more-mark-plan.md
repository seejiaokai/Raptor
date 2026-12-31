# "↓ 2 more" in the Holidays form: the plan

Chat 685, 31 Dec 26. [HOLIDAY-SIDEWAYS-MORE] (D4746, D4748, D4832). Branch `claude/musing-germain-677029`. **Written after the code** (the first build is commit `2712399d87`): the report says so.

Files it changes: raptor-port/src/ui/HolidaysPanel.tsx, raptor-port/src/ui/scheduler/23-days.css, raptor-port/src/ui/holidaystatus.test.tsx, raptor-port/e2e/leavewar.spec.ts

## 1. What it is for
On a phone on its side, or where the form is dragged low, its messages scroll inside their own space (built, D4746, D4748). The last line showing was cut through its middle and nothing said that more followed. He agreed the drawing on 31 Dec 26: `raptor-port/docs/mock/2026-12-30-holiday-drawings/`, "Also drawn" 9.

## 2. What it does
- Where the messages do not all fit, what shows ends on a whole line. Until he scrolls, a message that does not fit whole waits whole. Once scrolled, or where not even the first message fits, it goes line by line: a line that does not fit whole waits too, unless it is taller than the room, when a part of it shows.
- Under it, a hairline and "↓ N more" in the bell's small grey words (D1788). N counts the messages not yet wholly in sight; the amber box with its button is one message.
- It is gone at the end of the messages, and never there when all fit.
- Where one line alone fits (under 45 px of room), it stands beside that line, with no hairline, and the words wrap clear of it. It never leaves that strip, whatever is covered there; and at the very end the words of the amber button, taller than the strip, stand whole.
- A press on it does nothing, though the button "Create the 2028 leave period" may lie behind it. A swipe or the wheel on it scrolls the messages.
- When the form says something new, or Save is pressed again, the messages go back to their first line and the mark to its full count.
- Delete refused a second time brings its reason back to the top, as Save does (a lead of the last read of pull request 1092).

## 3. How
- The mark is a child of the messages' own box, `position: sticky` at its foot, its height given back by a negative margin: the box scrolls exactly as far as without it, and neither the dates, Save nor the window move (D4741).
- One function, `markOf`, measures the messages as drawn. It is asked after every drawing, at every scroll of that box, and whenever the form's own watcher (`fit`) sees the window, the messages or the buttons change size. It returns nothing at once where all fits, so an ordinary form pays nothing. A button counts as in sight once its words are.
- A counter of its own, not `ui/morebelow.ts`: that one counts under a foot that stands outside its list, and here there is no room for one.

## 4. What must not change
Every message in sight, in the old order, wherever all fit; the reason first where they do not; Save whole; every box, date and button within reach; no date moving as a message comes or goes (D4741, D4746, D4748). The existing browser tests of the form hold these. Their helper `reached` now looks once the screen is drawn after each scroll, as a person does.

## 5. The check
WALK: a new mark on one screen, no OIL figure, saved data, published record or role. Walk, fix, then read (D4692). Low risk for the code read: it only shows. Not testable here: a real iPhone's letters and its elastic scroll.

## 6. Added by chat 687, 31 Dec 26, before the walk
The three additions above (a line that waits, the mark kept in its strip, the button by its words). Why: scrolled slowly at the lowest, the mark went out of sight between two messages with the way out still to come, and lines stood cut at the foot. The nearby cases, each a test seen to fail first where it was at fault: the evidence sheet `../../handpass/2026-12-31-holiday-more-mark.md` §5.

## 7. The redesign of the button at the lowest (chat 694, 31 Dec 26; number 10 of [FAILED-FIX-TRIAL])
At the form's lowest: the amber button takes the strip's whole width; the mark goes once its words are whole in sight; where the strip is too low for its words and its foot, the foot gives way (`--cut`).
Why, and what was left out of the design: the evidence sheet, §11.
