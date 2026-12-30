Cleared: V-3ffbc2f3 by helper a533e71953cfca977, 219 lines of its files written before
Build: claude/users-small-644
# Three small faults of Admin → Users (chat 644, 29 Dec 26)

**Status: written after the code (branch `claude/users-small-644`, cut from pull request 1099's branch), for the check of what goes live.** The three faults are [FIRST-ADMIN-WALK-LEADS] (5), (21) and (22), each met by a walker of 28 Dec. No word, size, colour or place on screen changes. Medium risk; a WALK, two fresh Opus; read by one Astra and one Opus.

Files it changes: raptor-port/src/ui/UsersPanel.tsx, raptor-port/src/state/undo-wire.ts, raptor-port/src/state/store.ts, raptor-port/src/state/view.ts, raptor-port/src/ui/onscreen.ts, raptor-port/src/undo/timeline.ts

## 1. The second half of a quick double press lands on nothing
**Today:** on Admin → Users a press that closes the opened row moves the list up, and the second half of a quick double press lands on whatever came under the finger: Saber (master admin) presses "Save" on Ranger's row twice, and another person's row opens. In "Waiting for access", "Refuse" pressed twice quickly can refuse the next person too. On an archived man's row, "Save name" pressed twice arms "Delete", which has taken its place.
**After:** the app's one guard for this, `eatAnswerTwin` (`ui/AskCard.tsx`, not changed), stands behind every such press: Save, Suspend, Enable, Give sign-in, Archive, Restore, Delete's second press, Cancel, a short row's own Save and Cancel, another name pressed while a row is open, "Refuse", "Give access" and its form's own two buttons, "+ Add a person", its "Cancel" and an add that went through, "Save name" on an archived man, "Clear" beside "Showing …", "Edit on 149 →", and each heading as it folds ("What each role allows" among them), the heading itself spared.
**As today:** a second press after the guard's half second; a refused save, whose row stays open and whose second press is its own; a key's press; the same name pressed twice, which folds and opens his own row; "Delete" and its "Tap again to delete" ([ASK-TWICE-AMBER], ruled, its own job); the jumps, the Filter and its ticks, "None", "View" and "Plan", under whose finger nothing that can be pressed was seen to come.

## 2. An Undo or Redo of a change to a person shows him (D672)
**Today:** pressed from another page it opens Admin → Users at its top, the changed person out of sight.
**After:** the person is read from the step's own records of accounts, rights and home squadron.
- Pressed on another page: Users opens at his row, with the ring the page draws for a landing today. An archived person's group opens for him, and another squadron's heading. Whoever may give access to the squadron in view sees the other squadrons' headings, as today (D2629, D2635); who may see whom does not change.
- Pressed on Admin: another person's open row, what is typed in it, the search and the ticks stay. The changed person's own open row closes as today where he is one of the squadron's own people or archived, with its note, or its "Discard what you typed?" first where two boxes or more are changed (D4636, D3413). A row in another squadron's list stays open, as today, while he is still on the list: nothing is asked, what is picked stays, and a Save then stops with "…'s row changed while it was open, so nothing was saved. Open it again." (D4636, D3167); if the Undo takes him off the list, the row closes with the Undo's own note. The page scrolls to him only where he is on the list as drawn and his row is not wholly on screen, clear of the top bar and the page's pinned rows (D672, its reading 6), by the least movement, with no ring. Where he stands in two places, one row wholly on screen is enough; else the nearer one is brought.
- An archived person's "Save name", undone: today it goes to Quals, where an archived person has no row; after, to his row in the Archived list; pressed on Users with that list folded, nothing opens and nothing moves, as for anybody the list is not showing. Every other name, CAT or qual change keeps its landing on Quals.
- A request put back by the Undo of "Refuse": pressed on another page, Users opens at its top, where "Waiting for access" stands, as today. Pressed on Users scrolled down, the page moves to that request where it is not wholly on screen, by the least movement (D672). Its Redo takes the request off again: pressed on Users nothing moves; from another page Users opens at its top, as today.
- A step naming nobody, or a deleted person: Users opens at its top, as today.
- It points at him only once the step has gone through, so a refused step shows nobody.

## 3. "Switch back to the admin view to undo that." goes once he has
**Today:** it stands for the rest of its seconds after he has switched back, and is then untrue. The Redo's sentence too.
**After:** it is taken down the moment his admin view is in force again, by the name badge, the ☰ menu's line, or his right coming back. That note alone, and only while it is the one showing.

**Tests, each seen failing first:** `ui/users-second-press.test.tsx`, `ui/undo-lands-on-man.test.tsx`, `ui/switch-back-note.test.tsx`; in a real browser `e2e/users-fit.spec.ts`, a phone and a desktop.
