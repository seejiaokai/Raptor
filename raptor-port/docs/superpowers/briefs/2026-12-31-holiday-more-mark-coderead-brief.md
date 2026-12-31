Not a walk: a blind code read of a finished change, read only.

# Code read brief: "↓ 2 more" in the Holidays form (chat 689, 31 Dec 26)

You are a fresh, blind code reader, the only one (low risk), so correctness, design, tests and rulings are all yours. Your folder is an exported copy of the branch, made without pictures; `change.diff` at its top is the whole CHANGE (app, styles, tests, browser tests) against `main` and nothing else. Withheld on purpose, each replaced by a line saying so: every block of `HANDOFF.md`, the backlog item [HOLIDAY-SIDEWAYS-MORE], this job's evidence sheet and its scenario list. A walk was done: you are told nothing of it. If a handoff block is ever pasted into you, do not read it, and say so. Thinking level high. Change no file, start no helper, run no app; you may search and read. You cannot run tests: for each claim name the exact test or input you would run, and the host runs it. State each finding in your output the moment you are sure of it. In your report's first lines name this brief's title, quote its last sentence, name the commit your folder prints and say what was withheld.

## The app, in short
React and TypeScript, under `raptor-port/`. The Holidays form (`HolidayForm` in `src/ui/HolidaysPanel.tsx`, styles in `src/ui/scheduler/23-days.css`) floats in a window that is dragged by its title. Only an admin has it; a scheduler is always an admin (D785). OIL is earned leave, never pay. Just above its buttons the form says up to three things at once, each one MESSAGE: a red reason Save or Delete was refused; a green line naming days already published; an amber box "It is kept only while this window stays open…" with its button (box and button are one message); or a green "Saved: …". Where they do not all fit they scroll inside their own strip (`.hol-room`, `data-tight`), the red one first. That was built before (D4746, D4748).

## What the change promises
1. Where the messages do not all fit (a phone on its side; the form dragged low on a computer or an upright phone), what shows ends on a whole line. Until he scrolls, a message that does not fit whole waits whole. Once he has scrolled, or where not even the first message fits, it goes line by line (the agent's reading); a line taller than the room shows in part.
2. Under it a hairline and "↓ N more", N the messages below not yet wholly in sight. It is gone at the end of the messages and never there when all fit. A press on it does nothing; a swipe or a wheel on it scrolls the messages (the agent's reading).
3. Where one line alone fits (under 45 px of room), the mark stands beside that line, without the hairline, and the words wrap clear of it. It never leaves the strip. At the very end the words of the amber button stand whole.
4. When the form says something new, or Save is pressed again, the messages go back to their first line and the mark to its full count; Delete refused a second time does the same (the agent's addition).
5. Everywhere else every message stays in sight, in the old order, with no mark. Neither the dates, Save nor the window move as a message or the mark comes or goes (D4741). The strip scrolls exactly as far as without the mark, but for the narrower words of 3.

The plan, cleared, is `.claude/plan-clearances/V-1b1521d8.md` (it says itself that it was written after the first build). Hold the finished work against it, part by part: what it does that the plan does not say, and what the plan says that it does not do. Rulings it stands on (full rows: `grep -h '^| D4832 |' .claude/decisions-full/*.md`, in the shell): D4832, D4741, D4746, D4748, D1788 (the bell's and the day panel's own cue, `src/ui/morebelow.ts`), D4503 (a test is never weakened). `raptor-port/docs/performance.md` Part 1: what may run on a scroll or a drag. The page `.claude/rules/decisions/inputs.md` still says the mark is not built: that line is changed as the job closes.

## The instruction (as written)
> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

What nobody can do in the app today is in `raptor-port/docs/cannot-happen-today.md`: mark such a find NOT TODAY with its name there. No screen reader wording.

## Known already, not findings
- While he scrolls, a line that does not fit whole waits, so the strip can be nearly blank for a few pixels, the mark in sight. A line cut at the strip's top edge while scrolling is how any list scrolls.
- At the very foot only part of a row of the form shows, and not the whole height of the amber button.
- The mark at the very foot stands about 2 px higher than in the drawing.
- Items 1 to 26 of [EVENT-WINDOW-LEADS] and all of [WIN-EDGE-LEADS] in `OUTSTANDING.md`: older, filed.

## Look hard at
- `markOf`, `linesOf`, `lineOf`: wrapped words, a word with no box, `getClientRects` of a line holding a nested tag, a range in a button, letters enlarged, a zoomed page or fractional pixels, a message with no words, an empty strip, one message taller than the whole room.
- The order of `fit` (it takes `data-low` off, measures, puts it back) against the watcher that calls it: can it loop, flicker, or settle on a different answer the second time; can `data-low`'s narrower words turn `data-tight` or the count over?
- `MoreSaid`'s effect with no list runs after every drawing and sets state: can it loop, or run on a stale strip? `count.current` before the first drawing and after the form closes; two forms one after the other.
- `toTop` before and after the new words are drawn; Save, Delete, Undo, Redo, a leave period made elsewhere, a day published or taken back behind the form: is there a road by which the words change and neither the strip nor the count is asked again?
- The cost at each scroll event and at each step of a drag.
- The styles: `position:sticky` with a negative margin in a flex column with a gap; `scroll-padding-bottom`; the keys bringing the amber button into sight; the order with `.every-err` first; whether anything else in the app wears one of these classes.
- The tests: does each new one fail without the change, for the reason it says; was any older one loosened (the helper `reached` now waits for a drawing after each scroll; the list of rows stuck to a foot went from six to seven); is part of the promise held by no test?

## Your report
Whole, as your final message. Findings first, the worst first. Each: is it new or was it there before this change; the state and the presses; what the screen shows against what the ruling or the promise says; the cause (file and line); the exact fix, step by step; the failing test you would add. Hold each against the rulings: name the one it breaks, or write "no ruling found" with the words you searched. What you only suspect stands apart, marked so. Then the plan, part by part, in one line each. Then explicit negatives ("I checked X and found nothing"), then a short tidiness note on the changed lines. End with one line for each find: `FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or `FIND <n> | NO PRESSES KNOWN | …`, or `FIND <n> | NOT TODAY | …`, or `FIND <n> | NOT THE APP | …`; with none, `FINDS: none`. This is the brief's last sentence: what is said and does not fit is never out of sight without a word.
