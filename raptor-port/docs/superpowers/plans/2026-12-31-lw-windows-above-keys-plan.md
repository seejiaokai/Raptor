# The Leave War's windows and the phone's keyboard: the build plan ([LW-WINDOWS-ABOVE-KEYS], chat 699, 31 Dec 26)

**ON HOLD until the move to the new repo (31 Dec 26): not to be worked on before it.** **DRAFT, written before the drawings changed, read by nobody, nothing built. The drawings are approved ("Yes to all", 31 Dec 26).** To do before the build: part 4 and the tests rewritten to D4920, a part for D4921 and D4922, the open points at the foot settled, then its two readers (Astra, then a fresh Opus), one round each.

**The rules:** D4750, D4751, D4920 (a merged event's two buttons, one day changed alone), D4921 (the computer's place), D4922 (the look: 420 wide on a computer, the brighter mark, the five Kinds on one row), their full rows. Beside them: D4747 (Save at the foot, the words' order), D4749, D4437 ("Not saved"), D1412 (one movement),
D1048, D2030 and D2031 (what is pressed stays), D1289 and D1290 (the mark, the grid moving up), D3613 (what counts as typed), D487. The drawings of record:
`raptor-port/docs/mock/2026-12-31-lw-windows-keys/` (`page.html`, `img`; `v2.mjs` holds the style rules). The other areas: the item in `OUTSTANDING.md` and Astra's review it names.
Files it changes: raptor-port/src/leavewar/ui/Sheet.tsx, EventSheet.tsx, EventRows.tsx, Matrix.tsx, eventfoot.ts, cellinsight.ts, eventsheet.css, matrix.css, a new
eventmark.ts (all in leavewar/ui), raptor-port/src/ui/kbscroll.ts if part 1 needs it, their tests, `raptor-port/docs/ui-contracts.md`, `file-map.md`.

**Risk: high (the agent's ranking).** Part 4 changes which day a merged event is saved on, a public holiday among them, and that decides who earns OIL (time off banked).
**Tier: FULL**, walk first: there are new marks, new words and a new movement.

## 1. The window rises with the keys (`Sheet.tsx`)
- **Today:** `useKeyboardInset` pins every open sheet's TOP to the visible top while any keys are up and sets his drag to nothing.
- **New:** the lift is an offset of its own (as `--lw-warn` is), never written into his drag. So the window goes back to where he put it by itself ([EVENT-WINDOW-LEADS] 36).
  - lift = how far the window's foot at rest stands below the line 8 above the keys, never less than 0. A window whose foot is already clear does not move.
  - The foot is what holds, so the window grows upwards. Its greatest height is the room from that line up to the clear top: the visible top, the top bar while seen,
    "Not saved" while up.
  - Only the window that holds the box being typed in lifts. Another box in the same window: checked again, nothing dropped and raised between.
  - All measures by `screenBox` and `fixedOrigin` (`ui/kbscroll.ts`), never `innerHeight`: his iPhone counts from the visible top once panned.
  - Android's Firefox and Edge shorten the whole page: the foot rises by itself and the lift is 0.
- **Kept as they are, on today's code:** `page`, `full`, and Grades. The windows that place themselves (the person window) get the same offset over their own place.
- **One movement.** His iPhone gives the final numbers at once and then slides (chat 653's and the keyboard job's recordings), so a lift written at once jumps, then slides.
  The box typed in travels from where it stood to where it ends in one eased movement of the keys' own length; the Kinds' growth is part of it.
  **No stand-in proves this (lesson 7 of the bug-check order), and six earlier rounds of this kind failed on his phone.** So this part is built first and alone, and goes to him
  as a trial link on his iPhone before parts 2 to 5 are finished on top of it. Two ways to try against each other: (a) the eased lift beside Safari's own slide;
  (b) the box focused without Safari's slide (`preventScroll`), the app making the whole movement.
- **A press that closes the keys** must not move what was pressed before its second tap: the window holds its place for a while after a press inside it. How long: an open point.
- **At full height** a line that comes in above the pressed button scrolls the contents by its own height, so the button stays.
- **The top is always in reach**, keys or no keys: a window dragged up and then made taller is brought down just enough ([EVENT-WINDOW-LEADS] 30); one moved up beside "Not saved"
  does not grow off the foot as the warning goes (31). Dragged down by him, its foot may still go below the screen (D4749).
- The app-wide keyboard scroll (`ui/kbscroll.ts`, `raise`) must not lift the same window a second time.

## 2. The event window opens without the keys (`EventSheet.tsx`)
- By a finger: no box active, a new event or one there, an iPad and a phone on its side too. By a mouse or the keyboard: Name ready to type, as today. Asked of the press that
  opened it (`ui/presses.ts`), not of the screen's width.
- Name tapped by a finger with nothing picked: "Other…" lights and the Kinds come. The app lit it, so it is not counted as typed: with it counted, one name typed would be two
  boxes and closing would wrongly ask "Discard what you typed?" (D3613).

## 3. The mark, and the grid moving up
- A small store of its own (`eventmark.ts`: line, from, to), written by the event window and read by `EventRows` alone, so the big grid is not drawn again at each date picked
  (`docs/performance.md` §E). React draws the mark, so it holds as months are drawn anew and as he scrolls sideways. Whole cells wear the grid's cyan with a rule that outweighs the
  row's tint; part of a merged bar is marked by its own part inside the bar, placed by the dates' own columns.
- A new event from the Events list marks nothing until a date is picked. One already there marks its real days.
- On a phone the grid moves up until the day stands 8 above the window, with 21 more for a preset's line when it has to move; again when the window grows over it. Never while the keys
  are up, never sideways, never past the pinned dates, never again once he has scrolled himself. The room lent under the grid is given back at the close (`releaseCellRoom`).

## 4. The day tapped, and the amber line (OLD: written to D4752; D4920 changes it — one day changed, moved or deleted splits the bar and leaves the rest, Delete names its days, the line is for Save alone)
- `EventRows` gives the day under the finger, found by the date columns, not the first day of the bar. **Nearby case, the same root:** the bar that prints a blocked run's reason opens
  the window on the run's first day, wherever it is tapped. The same cure (the agent's reading, to be told to him).
- The line, only on a merged bar of several days: the bar's days less the days Save would write (`eventDays(place())`). None left out, or a place Save would refuse: Delete's half alone.
  Days in the middle picked leave two runs: "14–15 Dec and 17–18 Dec" (the agent's reading, not drawn). A run opened from the Events list: Delete's half alone. One day: no line.
- It stands first in `.evsaid`, above the green words, and is part of what `useEventFoot` watches.

## 5. The records
`ui-contracts.md` §The event sheet on a phone keyboard, `find-your-way.md` if a route changes, [KBS-LW-SHEETS] and [EVENT-WINDOW-LEADS] 29, 30, 31, 35, 36 closed, 11 and 12 measured again.

## Tests, each seen to fail first
- Unit: the lift's sums (foot clear, foot under, dragged up, dragged down, pinned foot, panned phone, whole page shortened); which windows lift; back to his place; the line's words for
  every shape above; the day tapped at each end, in the middle, zoomed, scrolled part out of sight; the count with "Other…" lit by the app; opened by a finger, a mouse, a key.
- Browser: `e2e/eventfoot-leavewar.spec.ts` as it stands must pass, save where D4750 or D4751 changes the answer (each named with its ruling, D4503). `sheet-keyboard.test.tsx` holds
  today's "pinned to the top" and "ready to type at a tap": both change by those rulings.

## Other chats
Pull request 1111 (chat 666) changes `Sheet.tsx` (one block, for a window just opened) and `Matrix.tsx`. Its answer, 31 Dec 26: nothing here is in its way. It does not touch
`useKeyboardInset`, `useSheetDrag`, the event window's files, or where `Matrix.tsx` opens it; about 700 other lines of `Matrix.tsx` move, so take line numbers with it in. Two things to know:
a window whose test name or label changes while it is up counts as just opened and ignores a finger for half a second (D4790); a browser test waits about 0.65 s after a window opens before a
finger's press. Its `doubletap*.test.tsx` files stay whole.

## Open points
1. An iPad's place for the window (D4921 speaks of a computer only); which part of a split bar keeps the event's own record; the undo of a split is one step.
2. How long the window holds its place after a press that closes the keys.
3. Whether part 1 goes live alone or with the rest.
4. [EVENT-PICKED-PRESET] is in the same file: after this job, never at the same time.
