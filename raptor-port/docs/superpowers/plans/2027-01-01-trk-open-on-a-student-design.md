<!-- A fresh Fable's design (1 Jan 27, about 05:28, chat 713; his D4856), word for word, on the app code of `eaab6ed083`. The brief: ../briefs/2027-01-01-trk-open-on-a-student-brief.md. What its readers changed, if anything, stands at the end. -->

# One cure for what is open on a student

## 1. The cause
Nothing ties what is open on a student to the sheet it was opened over (course, chart, who is on its list). Each window keeps a bare student id (`core.js` 5485, 5515, 5954, 5961) and its Save reads today's tables with it. Those are rebuilt for the list in hand alone (2763, 1084), so a man not on it reads as "no periods" (`lulls[s] || []`, 5503, 5531), and that is saved. The sheet is replaced or thinned in nine places (2672, 1075, 1166, 2582, 479, 6224, 6345, 6173, 6607); each must remember what to shut, and only the midnight delete does (6280-6286).

## 2. What is open on, holds or points at a student, today
Both sizes run one code; 1050 wide or less only hides the Info half behind the Flow chart tab.

| | deleted | Remove | chart or course changes |
|---|---|---|---|
| Marking window | shut if his | stays, marks the next man | shut |
| Failures, Down days | shut | stay (B) | stay |
| Lull window, Copy to… | shut; his tick goes | stay (B) | stay, and save (A) |
| Crew order | row drops; a row in hand goes on by place (C) | same | stays; Save reorders the other chart |
| Questions on him, waiting ones too | cancelled; a Yes in the same turn acts first (D) | | stay; Remove's refused at its turn |
| Bubbles; Undo's steps | taken down; dropped | same | taken down; cleared |

Squadron pick and session end: as ruled (D2654 E4, `endSession`), untouched. Read afresh at each draw, holding nothing: Set pace and the date boxes (keyed by him), Crew menu, Show All, the ball's slices, passing notes.

Other roads to A: whatever brings the page to 1050 or less with the window open (snapping it to half the screen, browser zoom, turning a tablet), then the chart or course menu, or Import… with students. The top bar, where it stands above the lull window's shade (style sheet, not seen), offers Undo and Redo (they shut both lull windows, 3819), page tabs, the squadron pick (refused) and Log out: no road.

## 3. The design: one rule, at one door
**A thing open on a student stands only over the sheet it was opened on: same course and chart, not read again from the store, him still on its list.** Nothing that changes the sheet has to know what is open.

`core.js`
- New `settleOpen()`, called first in `notify()` (56), the one redraw door; idle until `ready`. It keeps one note, the sheet last seen: `course`, `curSylId()`, and a count `readCourse` raises at its start. Sheet moved, or the man off `roster`: Failures, Down days, the lull window and Copy to… shut (a ticked man who left only loses his tick). The marking window shuts if the sheet moved or its man (noted in `openPop`) is no longer the one picked; Crew order if the sheet moved. A question with a `who` is cancelled once he is off the list (`dlgCancelOf`, given a test in place of a set); a chart change alone leaves Remove's question to its turn, as Z30 to Z32 hold. The bubble: down on a move, else asked again (`redrawBubble`).
- `lullDayClick`, `applyLullCopy`: `settleOpen()` first. Each then builds the new list and, where it equals the old, closes and saves nothing, no step: the Redo fault is taken in, two lines each.
- `removeLull`: its act goes on the load queue behind `pressedBy()`, as Remove's is, and asks the list there (D).
- Out: `shutWindowsOf` and its call (6279-6286, 6348); 6347; `redrawBubble()` in `onPeople` (1789); the list check at `SidePanel.jsx` 196. No longer needed, may go: the `pop` resets at 2584, 2592, 2608.
- Untouched: `TRK_WINDOWS` and its closers, `endSession`, Undo's 3819, `dropUndoOf`, `liveEntry`.

`Modals.jsx`, `OrdModalInner`: when the list loses a man (375-377), a row or press in hand ends as cancelled (`dragEnd.current(false)`, `pressEnd.current()`), in a layout effect on the list's length. Z37's row drop and Z41's key stay: the drawing's own.

A half-made choice (a first day, ticks) goes without a word at a chart or course change, as Escape and Undo already drop it. In sight the window's shade covers both menus, so the change comes only with the window out of sight or from an import: a refusal would speak of a window he cannot see, and be new on screen (D1625). A guard at the save ("never for a man off the list") is not enough alone: ZZR1 saves onto a man who is on it.

## 4. The cases its tests must hold
Red today, all run here: ZZR1 to ZZR3; Copy with only the source on the new chart (the unseen man's periods change); Copy to… open, then a chart with nobody (counted open, drawn nowhere); Crew order open, chart changed, Save (the other chart reordered); the marking window open as its man is removed (the next man marked); D, forced into one turn; C, the leaving man held by his grip, let go (another man moved and saved); a period set to its own days, a copy that changes nothing (Redo ended).
To stay: Z30 to Z43; a window on a man who stays as another leaves.
New, one table: each of the nine places, with all six things open.

## 5. How it could fail, and what would show it
- A change of sheet reaches a press with no redraw between: that table.
- A window opened in the same turn as an undrawn change shuts at once: a test opening straight after `switchSyllabus`.
- `notify` runs before the engine's state exists (`ready` is at 8112): `settleOpen` must be safe then.
- `closePop` and `dlgClose` call `notify` from inside it: one flag; Z40, Z42.
- It shuts too much. Tried from outside the engine (the rule hung on `notify` in a trial test): the seven red cases needing no change inside a function went green; 18 test files passed unchanged (tracker, trk-who, leftovers, retest, two of the guard's, twelve more). `tracker.test.tsx` 59 and 296 set its two edges: idle until `ready`; the marking window judged by the man picked, not the list.

## 6. Not checked
Not built: `core.js` was not changed; the trial tests are deleted. Nothing pressed on screen, at either size. An import under a hidden lull window. Browser tests.

FIND 1 | TODAY | an admin ; Tracker, desktop, Info panel ; Copy to… on one student, tick another, narrow the window under 1050, pick a chart the first is not on, widen, Copy
FIND 2 | TODAY | an admin ; Tracker, desktop, Info panel ; + Set lull period, a first day, narrow, pick a chart he is not on, widen, a second day
FIND 3 | TODAY | an admin ; Tracker, desktop ; as FIND 1 with a chart nobody is on: Copy to… drawn nowhere, still counted open (tested, not pressed)
FIND 4 | NO PRESSES KNOWN | B, by functions (ZZR3): the shade covers Remove
FIND 5 | TODAY | an admin ; Tracker, Students, Reorder ; hold a row by its grip across the midnight that deletes a posted-out man on the list, let go (tested, not pressed)
FIND 6 | NO PRESSES KNOWN | D: delete signalled and Yes in one turn, a test
FIND 7 | TODAY | an admin ; Tracker, Info panel ; set two lull periods, Undo, tap the one left, press its own two days | D4590: breaks it
FIND 8 | NO PRESSES KNOWN | Crew order open, chart changed, Save order, a test
FIND 9 | NO PRESSES KNOWN | marking window open as its man is removed, a test

---

# What its two readers changed (1 Jan 27, about 06:00; the host's judgement)

Astra and a fresh Opus, blind to each other: both **BUILD IT WITH THESE CHANGES**; the cause, the nine places and the one rule stand (the Opus built it as a trial: 19 test files unchanged). Reports: `D:/raptor-work/713/read6/report-design-astra.md`; the Opus's in chat 713. Where this part and the design differ, this part wins.

1. **Never inside a command that can still be refused** (both): `settleOpen` returns at once while `isInReducer()`. A refused Remove leaves everything open.
2. **Save order** (both): it notes the course, the chart and whose press it is, and asks again at its turn: another chart, refused and said, as Remove; another session, nothing. It then closes nothing and says no "saved".
3. **`ordMode === 'crew'`** alone shuts as the sheet moves; the Syllabus and Course order windows stay (the Opus).
4. **Any change of the list** ends a row in the hand or a press on one, not only a shorter list: A–Z and the arrows too (Astra).
5. **A button held on one man is never the next man's** (Astra): the lull card is keyed by its student, the question's buttons by the question.
6. **`removeLull`** finds its period by its dates, at its turn in the queue (the Opus). So a question left open over a chart changed to another the same man is on still does what it says: lull periods are the course's, not the chart's. Astra would cancel it there; not taken, as nothing is lost and Yes now works. A period already gone: nothing is said, as Remove's "gone already: what he asked for" (a second press on one ✕ must not say a change could not be saved).
7. **Copy to…**: only the men whose periods change are in the step; none, no step (both).
8. **Remove's question** goes without a word when its man is not on the new chart; he on both, it stays and is refused at its turn (Z30 to Z32). Both pinned.
9. **The three `pop` resets stay** (both). The bubble is asked again only as people change, never at every redraw (Astra).
10. **A pick of another squadron**: the design's "refuses" is out of date: D2825, an open lull window closes as an allowed pick goes through; untouched here.

Not taken: keeping half-made choices over an unrelated Import (Astra's suggestion): the sheet is read afresh, so what stood over the old one goes (the Opus agrees). Left, nobody can press it today: a period removed under its own open window (the Opus's suspicion; the shade and Tab block it).
