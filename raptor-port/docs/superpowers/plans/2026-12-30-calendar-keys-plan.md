# The calendar's keyboard cursor, always in sight: the build plan ([CALENDAR-KEYS-UNSEEN], chat 669, 30 Dec 26)

**For:** the app's one date calendar (`src/ui/DateCal.tsx`), in every window that holds it. Two blind designs, a fresh Opus and a fresh Astra, both on extra thinking (D4597): whole, beside this file, `2026-12-30-calendar-keys-designs.md`. The Opus design is built; three things are added from Astra's (below). A fresh Opus builds it (D4597). Risk: medium (one piece many windows share; nothing saved, nobody's rights). Tier: WALK, the walk first, then the read (D4692).

Files it changes: raptor-port/src/ui/sight.ts, raptor-port/src/ui/DiscardCard.tsx, raptor-port/src/ui/kbscroll.ts, raptor-port/src/ui/DateCal.tsx, raptor-port/src/ui/DateBox.tsx

## What a person gets
On a computer, in a form with little room, the date the arrow keys go to is whole in sight wherever the form has room for a whole row: above the buttons and what is said over them (D4741), below a title stuck to the window's top. In the Holidays form dragged to the very foot, where only part of a row fits, the date's number stands in the middle of what shows (D4748): that is no fault. So is what Tab goes to in that window. A message that comes after Enter may cover the cursor's date until the next key or a scroll, as D4741 means it. Nothing new is on screen (so nothing to draw, D1625).

## The build
1. `sight.ts`, a new file: `Scroller`, `scrollersOf`, `pinnedOf`, `sightOf` moved from `DiscardCard.tsx` word for word, their comments with them; `DiscardCard.tsx` imports them. `kbscroll.ts`: only `export` on `inPinned`.
2. `sight.ts` gains `seen`, `showCursor`, `followTab`, as the Opus design's section 3 gives them.
3. `DateCal.tsx`: `showCursor(el)` after each of its three focus calls (the dates, into the lists and back, Escape to the title); `useEffect(() => followTab(root.current!), [])`; a list's arrow keys end with `showCursor` of that list.
4. `DateBox.tsx`: where the floating calendar opened by keys takes the keyboard, `showCursor`; opened by a mouse or a finger, not. Its own Tab (it goes round inside the card) is followed too.

**Added from Astra's design:**
- (a) **A date pressed with the mouse while an arrow is still held down.** The repeat must not move the form under the button: a repeated key does nothing while a press is down on the calendar (`e.repeat` and the calendar matching `:active`: no state kept, so nothing can stick), and the browser's own default for that key is stopped too, or the browser scrolls the form for the arrow itself. The Opus design says no answer is needed, for such presses already miss at a month's edge; within a month they work today, and this build must not take that away.
- (b) The list picked in is shown by its middle band, the row chosen, not its top (both designs).
- (c) The Leave War's Approvals page: an Undo note over the list, if it covers a date, counts as cover only where it is pinned; looked at in the walk.

## Must hold (each a guard test)
- Nothing moves at a press or a tap, as a message comes or goes (D4741), while typing, or by a wheel. His own scroll stays until a key moves the cursor.
- Tab among buttons in sight moves nothing.
- The phone's keyboard lift is untouched (D1048, D1412): `kbscroll.ts` changes by one word.
- "Keep editing" behaves as before: its tests stay as they are, green.

## Tests, each seen failing first
Browser, a new file `e2e/calendar-keys.spec.ts`, each test under 25 seconds (GitHub stops one at 30), 1536 wide; measured: the focused thing, a hit 3 px inside its top and its foot.
1. The Holidays form, 700 high, dragged to 450, a holiday waiting: arrows all four ways, over a month's edge, one held; Enter and Space on the title (the band whole), Escape, Enter back.
2. The same dragged to 456: the cross focused, Tab; the word "Dates" pressed, Tab; Shift+Tab from Cancel. In WebKit too.
3. The event window, "A range", 440 high: down, then up.
4. Both input windows and "Jump to a date", 480 high: arrows.
5. The OIL question's "Only some days…", 480: arrows; Tab from the cross.
6. A date box, 320 high, the 30th held: opened by Enter, whole in sight; opened by the mouse, not scrolled.
7. Admin → Data, a range, 480: up.
8. (a) above: an arrow held and repeating, a date pressed: that date is taken. This one passes today and must still pass.
Unit, `src/ui/sight.test.ts`: `showCursor` with boxes set by hand: from below, from above, 284 tall in a room of 150, in the foot itself, a box and then the page.

## Not in it
The OIL tracker's Range cut off in a low window, and a "New leave war" sheet dragged below the screen: nothing scrolls there, so no scroll can cure it. Filed apart.
