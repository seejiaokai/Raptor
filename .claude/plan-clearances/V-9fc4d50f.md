Cleared: V-9fc4d50f by helper acc5237cfd4a5ff7a, 35 lines of its files written before
Build: claude/plan-not-last-admin-632
# A question card with an amber line, on a short screen (chat 644, 29 Dec 26)

**Status: parts 1 and 2 are built (before this plan was written; the small-fix limit covered them); part 3 is not.** For pull request 1099, whose own plan is `2026-12-28-admin-for-150.md`. No word, size, colour or place changes; nothing a person sees is new beyond the line he approved (D4723).

Files it changes: raptor-port/src/ui/AskCard.tsx

**The rulings it stands on.** D4723: the question a Leave War posting sheet asks before a Delete carries the sheet's amber line, under the grey line, so the cost is read before Delete is pressed. D4347: the warning before a shared input is deleted names everyone it removes. `docs/ui-contracts.md`, the question card: names taller than the screen allows scroll inside the card, the question and the answers staying in view, and the keys scroll them by whole lines. D1628: the card hangs at the control pressed.

## 1. The amber line is in the part that scrolls (built)
The card's amber line stands inside the grey line's own part (`.askcard-sub`), 9 under it. On a screen too short for both, the two scroll together, and the grey is never squeezed to nothing.

## 2. The card is placed again when its words change (built)
The amber line can come or go while the question stands (149's other admin leaves at midnight). The card is then placed again at once, by its question, its grey line and its amber line, so its answers never stand under the screen's edge. The keys stay on the answer they were on.

## 3. The keys bring every line whole into sight, the amber ones too (to build)
**The fault, found by both last blind readers on 29 Dec.** Where the words are longer than the card shows, the arrows and the Page keys move them by whole lines (the contract). They count in the grey line's height, 16.2. The amber lines start 9 lower and are 16.8 tall. So on the way down a part 17 to 25 tall, or 33, goes by an amber line that is never whole in sight; by the readers' sums, not seen in a browser, that is a PC window about 201 to 225 high. On the way up from the end, a line is missed at more heights (33, and 36 to 41 with three amber lines), and on a question with names alone too (25 to 31, 41 to 48). Wheel and finger are not touched.

**The change.** A key lands on the top of a line as the lines really stand: the grey ones, then the amber ones, measured from the drawn card.
- Down: two lines on where both show whole together, else one. Page Down: as far as the last line that showed whole, which stays in sight at the top; never less than an arrow's step.
- Up: the same, mirrored, counted from the first line that starts in sight. End and the wheel can leave the words inside a line, and today a key up then goes by the line cut at the top, on a question with names alone too.
- Home and End as today. Where all the words show, no key is taken, as today. A shortcut with Ctrl, Alt or the Windows key is the browser's, as today.
- Where there is no amber line, every key down lands exactly where it lands today, and every key up from a line's edge, the same tests holding it.

**Tests, written first** (`ui/askcard-click-keys.test.tsx`): from Home by Arrow Down and by Page Down, from End by Arrow Up and by Page Up, for each height of the part from 17 to 90, with one or two grey lines and two or three amber, and with five grey alone: no line that was never whole in sight. The three tests that stand for the keys pass unchanged.

**Seen in the running app, by the host, on a desktop.** Saber (master admin) signed in, 142 in view. On Admin → Users he makes Ranger an admin of 142; on Admin → Squadrons he makes 150 by "+ New squadron", "Give Plan to" Ranger. Nobody else can plan 150. On the Leave War he taps Ranger's day tomorrow, ⋯, "Post out", "Delete": the one-day sheet's amber line must read "From" that date "only a master admin can plan 150…" before anything else is pressed. The window is then made low (about 205, then 215 high), "Post out" pressed, and "Delete Ranger?" carries the same line. From Home by Arrow Down, then by Page Down, and from End by Arrow Up, then by Page Up: at each stop which lines are whole in sight is read from the page, and every line must have been.
