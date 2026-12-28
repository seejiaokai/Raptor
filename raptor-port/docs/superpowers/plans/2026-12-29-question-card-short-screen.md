# A question card with an amber line, on a short screen (chat 644, 29 Dec 26)

**Status: parts 1 and 2 are built (before this plan was written; the small-fix limit covered them). Part 3 was built once and is redesigned below.** For pull request 1099, whose own plan is `2026-12-28-admin-for-150.md`. No word, size, colour or place changes; nothing a person sees is new beyond the line he approved (D4723).

Files it changes: raptor-port/src/ui/AskCard.tsx

**The rulings it stands on.** D4723: the question a Leave War posting sheet asks before a Delete carries the sheet's amber line, under the grey line, so the cost is read before Delete is pressed. D4347: the warning before a shared input is deleted names everyone it removes. `docs/ui-contracts.md`, the question card: names taller than the screen allows scroll inside the card, the question and the answers staying in view, and the keys scroll them by whole lines. D1628: the card hangs at the control pressed.

## 1. The amber line is in the part that scrolls (built)
The card's amber line stands inside the grey line's own part (`.askcard-sub`), 9 under it. On a screen too short for both, the two scroll together, and the grey is never squeezed to nothing.

## 2. The card is placed again when its words change (built)
The amber line can come or go while the question stands (149's other admin leaves at midnight). The card is then placed again at once, by its question, its grey line and its amber line, so its answers never stand under the screen's edge. The keys stay on the answer they were on.

## 3. The keys bring every line whole into sight, the amber ones too (to build)
**The fault, found by both last blind readers on 29 Dec.** Where the words are longer than the card shows, the arrows and the Page keys move them by whole lines (the contract). They count in the grey line's height, 16.2. The amber lines start 9 lower and are 16.8 tall. So on the way down a part 17 to 25 tall, or 33, goes by an amber line that is never whole in sight; by the readers' sums, not seen in a browser, that is a PC window about 201 to 225 high. On the way up from the end, a line is missed at more heights (33, and 36 to 41 with three amber lines), and on a question with names alone too (25 to 31, 41 to 48). Wheel and finger are not touched.

**The first build, and why it was replaced.** It landed on the lines as they stand, but still counted from "the line the words stand on". Its blind readers showed that a wheel, the end, or the browser's own rounding leaves the words off a line's edge: a key then went by a line, or stuck at two-thirds zoom, or, in a part lower than one line, went back from the end. A fresh Fable found the cause and redesigned it (D4340); the design, its code and its proof: `D:/raptor-work/644/report-KEYS-FABLE.md`, `keys-fable-model.mjs`.

**The change.** How far a key goes follows from what shows at that press; the lines, as they really stand, are only the places to land and the things to keep whole.
- No key goes past the first line, in its way of travel, that is not whole in sight: down, no further than that line's top; up, no further than its foot at the foot of what shows.
- Within that, an arrow lands on the second line's top, so about two lines as today, and a page keeps one line that was whole in sight, never less than an arrow.
- Where that line cannot come whole, for the part is lower than a line, a key goes by exactly what shows: nothing is gone by, the end is reached, and no key ever goes back.
- The browser may put the words a pixel of the screen past the place asked: the place is read back, and one pixel given back.
- Home and End as today. Where all the words show, no key is taken, as today. A shortcut with Ctrl, Alt or the Windows key is the browser's, as today.
- Where there is no amber line, a key down from a line's edge lands where it lands today, but for a pixel of the screen where the browser used to round past it. A key up does too, but where the part is less than a pixel over a whole number of lines: one line less. From inside a line a key goes to the next line's top, often one line less far than today.

**Tests, written first** (`ui/askcard-click-keys.test.tsx`): the ends to the other ends for each height from 17 to 90; each fault the readers showed, by its own numbers; from everywhere, by every key, at four zooms and three ways of rounding, that no line is gone by and no key sticks or goes back. The three tests that stood for the keys pass unchanged.

**Seen in the running app, by the host, on a desktop.** Saber (master admin) signed in, 142 in view. On Admin → Users he makes Ranger an admin of 142; on Admin → Squadrons he makes 150 by "+ New squadron", "Give Plan to" Ranger. Nobody else can plan 150. On the Leave War he taps Ranger's day tomorrow, ⋯, "Post out", "Delete": the one-day sheet's amber line must read "From" that date "only a master admin can plan 150…" before anything else is pressed. The window is then made low (about 205, then 215 high), "Post out" pressed, and "Delete Ranger?" carries the same line. From Home by Arrow Down, then by Page Down, and from End by Arrow Up, then by Page Up: at each stop which lines are whole in sight is read from the page, and every line must have been. The same after the words are moved a little by the wheel, and with the page at two thirds and at 125%.
