Not a walk: a blind code read of one redesigned mend, read only.

# Code read brief, round 4: where the keys go in the Holidays form ([HOLIDAY-SIDEWAYS-MORE], chat 701, 31 Dec 26)

You are a fresh, blind code reader, the only one (low risk), so correctness, design, tests and rulings are all yours. Your folder is an exported copy of the branch, made without pictures. `fix.diff` at its top is all you judge; `change.diff` is the whole change it sits in, for understanding only. Withheld on purpose, each replaced by a line saying so: every block of `HANDOFF.md`; in `OUTSTANDING.md` this job's item, its line in the list and [FAILED-FIX-TRIAL]; this job's evidence sheet, scenario list, walk ledger row, first brief and redesign orders. If any of it is pasted into you, do not read it, and say so. Thinking level high. Change no file, start no helper, run no app; you may search and read. For each claim name the exact test or input you would run: the host runs it. State each finding in your output the moment you are sure of it. In your report's first lines name this brief's title, quote its last sentence, and name the commit your folder prints.

## The app, in short
React and TypeScript, under `raptor-port/`. The Holidays form (`HolidayForm` in `src/ui/HolidaysPanel.tsx`, styles in `src/ui/scheduler/23-days.css`) floats in a window dragged by its title. Only an admin has it. Just above its buttons it says up to three messages; where they do not all fit they scroll inside their own strip (`.hol-room`, `data-tight`), and "↓ N more" stands under or beside what shows. The last message, an amber box, holds a button: "Create the 2028 leave period" or "Add a leave period for 1 Apr – 31 Dec…". The second opens the New period window (`src/leavewar/ui/WarSheet.tsx`), which gives the keys back to what opened it as it closes (`src/ui/sheetfocus.ts`). When the button's words change, the messages go back to their first line (D4832).

## What the mend promises
1. Whenever the FORM puts the button out of sight (its words change; the window dragged lower or the phone turned) or takes it away (the wait ends in a refusal), or a window opened from it closes by then, the keys go to Save, which is always in sight: never left on the button unseen, never on nothing. At once, before another key can land: a second Enter already on its way opens nothing.
2. Where the button's words are in sight, or the keys reach it by Tab or Shift+Tab, they stay on it and it is brought into sight, as before. The keys can always reach it.
3. A finger's or a mouse's press on the button, on Save, or anywhere else does what it did.
4. No other window or form of the app gives the keys back otherwise than before: only a box that registers (`useKeysRest`) is asked, and only this form does. Nothing else changes: no message, no place he swiped to, no date, no window moves for it.
5. The tests changed with it are stricter, never looser (D4503): the button's words must be there and come into sight together; the last stop before the end is looked at; the larger letters reach the green line too.

Rulings (full rows: `grep -h '^| D4832 |' .claude/decisions-full/*.md`, in the shell): D4832, D4741, D4746, D4748, D4503. `raptor-port/docs/design-practices.md` §2 (the keys). `raptor-port/docs/performance.md` Part 1.

## The instruction (as written)
> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

What nobody can do in the app today is in `raptor-port/docs/cannot-happen-today.md`: mark such a find NOT TODAY with its name there. No screen reader wording.

## Known already, not findings
- He himself scrolls the messages, by a wheel or a swipe, away from a button the keys stand on: his own doing, as on any page.
- A Leave War window that opens leaves the keys on what opened it until the first Tab, in every such window: older, filed.
- The holiday saved and the form gone, the keys back on "+ Add": a second Enter close behind opens a new, empty form. Older, true of any window an Enter closes onto its opener.
- Letters larger than the app's own; a browser that knows no `overflow: clip`.
- A line cut at the strip's top edge while scrolling; the strip nearly blank for some pixels, the mark in sight.

## Look hard at
- `useKeysRest`, `restOf` and `turnOf` in `ui/sheetfocus.ts`, shared by every window: a registration left behind or missing (the form mounted anew, two forms, a box that is gone), the order of effects as a window closes and the form is drawn in one go, a null where there was none before.
- `hadWay`, read while the form is drawn: a drawing thrown away or made twice; the keys moved between the drawing and the effect; the effect that does not run though `hadWay` was true.
- `keysSeen` in `fit`, which runs as the window is dragged, the phone turned and the messages change: could it take the keys from a button a person can see, or as Tab has only just given them, before the browser has scrolled?
- One button now for two duties: its name for the tests, its press, a press begun on one meaning and ended on the other.
- Every road by which the keys can still be left out of sight in this strip, or on nothing, because of something the APP did.
- The tests: does each fail without the redesign, for the reason it says; will any be unsteady on a slower machine.

## Your report
Whole, as your final message, short. Findings first, the worst first. Each: new with the mend, older in this change, or on `main` before it; the presses; what the screen shows against what the promise says; the cause (file and line); the failing test you would add; the exact fix; the ruling it breaks, or "no ruling found" with the words you searched. What you only suspect stands apart, marked so. Then the promise, point by point, one line each. Then explicit negatives. End with one line for each find: `FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or `FIND <n> | NO PRESSES KNOWN | …`, or `FIND <n> | NOT TODAY | …`, or `FIND <n> | NOT THE APP | …`; with none, `FINDS: none`. This is the brief's last sentence: whoever works by the keys always sees where they are.
