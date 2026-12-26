# What nobody can do in the app today, and what he has ruled that is not built yet

His D4568 and D4573, [ASK-GATE]. Every helper is handed the lines below as it starts, and a chat is shown them before a question or a drawing goes to him. A line is written only after it is checked against the code, and only with a test that fails when the thing becomes possible (part 1) or is built (part 2): the line and its test go in that same change. The document check (`scripts/docsize.mjs`) fails a line with no test, a test that is gone or skipped, an "Ends when" that is no open item, a name that stands twice and a row it cannot read (a name without a hyphen among them).

**How to read "Gives it away":** each phrase in backticks is looked for in a find's plain words; `/` parts the words that may stand in one place. They flag a line for a second look and refuse nothing.

## Part 1. What nobody can do today

| Name | Nobody can | Why, and where it is stated | Gives it away | Ends when |
|---|---|---|---|---|
| `others-change` | have another person's change arrive while they are signed in, or after it with their Undo list still standing. **Can be met today:** one signs out, the other signs in and finds the change | one browser holds the whole app; the Undo list empties at every sign-in (`undo-contract.md` §4) | `another/other/second person's/admin's/man's change/edit/press/save`, `arrives/lands while his/her/their list/undo`, `while his/her/their list/undo stands/still`, `while his/her/their undo list` | [DB-STEP] |
| `second-device` | use a second device, or rely on a second tab: two tabs of one browser open, but overwrite each other | one browser per store (`ui-contracts.md`, `data-schema.md`) | `from/on another device`, `second device/browser/tab`, `another browser/tab`, `two tabs/devices/browsers` | [DB-STEP] |
| `man-moved` | move a man from one squadron to another | no screen does it (D2243, D2265) | `moves/moved/moving/move between squadrons`, `moves/moved/moving/move to 149/142`, `becomes 149's/142's`, `moveman`, `acrossmove` | [XFER] |
| `borrowed-man` | put another squadron's man on their own day | borrowing is not built (D2091); the save check refuses it | `borrow/borrows/borrowed/borrowing` | [MULTI-SQN-DESIGN] |
| `shared-entry` | make a meeting or other entry naming men of two squadrons | follows from the two above: the people picker offers one squadron's people | `men/people of two/both squadrons`, `names/naming a 149/142 man` | [XFER] or [MULTI-SQN-DESIGN] |

## Part 2. What he has ruled that is not built yet

| Name | He has ruled | What the app does today | Ends when |
|---|---|---|---|
| `undo-boxes` | When his own Undo, Redo or other change on this screen alters what a box, form or window that stays open shows, it shows what the thing now is and asks nothing: what he typed or picked in the part that changed is replaced, a note saying so, the rest stays (where who an input is for changes, everything not saved in its window goes), and an undone value never returns by itself. A box that saves itself when he leaves it is saved first, and that Undo takes back only that typing. Not for Admin → Users rows, Display's colour slide, the war's drag window or an Undo into another period (D4360, D4359, D4451, D4452) | only an input's window follows, only at his Undo and Redo, and where the people change most of what he typed or picked still stays; in 17 other places, read in the code and not all pressed, the undone value stays in the box and the next Save, or leaving the box, saves it again, or a press is lost, or the Save is refused wrongly; the smaller ones are groups 2 to 4 of `docs/superpowers/briefs/2026-12-22-undo-boxes-list.md` | [UNDO-BOXES-FOLLOW], [UNDO-SMALL-ONES] and [INPUT-SEVEN-ANSWERS] |

A find or a question that needs a line of part 1 is filed at that step, by name, and not worked on, reported as a fault or asked now (D4568). It is never dropped. One that a line of part 2 explains is cured by building the ruling, never by a patch. Harm only in parts that go at the move to the database is accepted, not filed (D4182).

An item or a ruling that stands only on another branch says so, "(on `<branch>`)". Once this folder's backlog holds the item, the mark goes.

## The test that holds each line

| Name | Test file | Title |
|---|---|---|
| `others-change` | `src/state/cannot-happen-today.test.ts` | `others-change: no app file outside the tests commits a change with the origin remote` |
| `second-device` | `src/state/cannot-happen-today.test.ts` | `second-device: the app keeps its records only in this browser or in memory` |
| `man-moved` | `src/state/cannot-happen-today.test.ts` | `man-moved: no app file calls setHome` |
| `borrowed-man` | `src/ui/msq-fix-w4f2-drag-day.test.tsx` | `Ranger dragged from his Thu 16 seat onto Fri 17: refused in words, he stays where he was` |
| `shared-entry` | `src/state/cannot-happen-today.test.ts` | `the people picker of Saber (the master admin) offers nobody of the other squadron` |
| `undo-boxes` | `src/state/cannot-happen-today.test.ts` | `a place renamed, its row opened again, the rename undone, a new time zone saved: the undone name is saved again` |
