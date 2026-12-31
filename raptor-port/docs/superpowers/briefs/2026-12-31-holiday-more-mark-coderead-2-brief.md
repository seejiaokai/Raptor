Not a walk: a blind code read of two mends, read only.

# Code read brief, round 2: the mends of "↓ 2 more" in the Holidays form ([HOLIDAY-SIDEWAYS-MORE], chat 694, 31 Dec 26)

You are a fresh, blind code reader, the only one (low risk), so correctness, design, tests and rulings are all yours. Your folder is an exported copy of the branch, made without pictures. `fix.diff` at its top is all you judge: two mends made after a first code read (a few lines in it about the event window are another job's, merged since: not yours). `change.diff` is the whole change they sit in, for understanding only. Withheld on purpose, each replaced by a line saying so: every block of `HANDOFF.md`; in `OUTSTANDING.md` this job's item, its line in the list and [FAILED-FIX-TRIAL]; this job's evidence sheet, scenario list, walk ledger row, first brief and redesign order. If any of it is pasted into you, do not read it, and say so. Thinking level high. Change no file, start no helper, run no app; you may search and read. You cannot run tests: for each claim name the exact test or input you would run, and the host runs it. State each finding in your output the moment you are sure of it. In your report's first lines name this brief's title, quote its last sentence, name the commit your folder prints and say what was withheld.

## The app, in short
React and TypeScript, under `raptor-port/`. The Holidays form (`HolidayForm` in `src/ui/HolidaysPanel.tsx`, styles in `src/ui/scheduler/23-days.css`) floats in a window dragged by its title. Only an admin has it. Just above its buttons it says up to three things, each one MESSAGE: a red reason Save or Delete was refused; a green line naming days already published; an amber box "It is kept only while this window stays open…" with its button, "Create the 2028 leave period" or "Add a leave period for 1 Apr – 31 Dec…" (box and button are one message); or a green "Saved: …". Where they do not all fit they scroll inside their own strip (`.hol-room`, `data-tight`), the red one first, and "↓ N more" stands under what shows. Where one line alone fits (a strip under 45 px, `data-low`; 29 at the least) it stands beside that line, at the right.

## What the mends promise
1. **At the lowest strip the button's words are whole at the end, all lines of them,** on every phone from 320 wide up and on a computer whose scroll bars take room, by a swipe and by the keys. The button takes the strip's whole width there. Where the strip is too low for its words and its foot together, the foot gives way (`--cut`, `data-cut`), never the words.
2. **The mark lies over no words, ever.** At the lowest strip the mark and the button are never in sight together: the mark goes once the button's words are whole in sight, up to about 14 px before the scroll's end (the agent's reading of "it goes at the end"). In a higher strip it goes at the end, as before.
3. **A button of two lines waits until it is whole** wherever its words fit the strip.
4. **The button's words changing while he looks** (a leave period made or undone behind the form): that is something new said, so the messages go back to their first line with the full count (D4832), and the form is fitted anew. The test in `src/ui/holidaystatus.test.tsx` that expected his place to stay was turned for that ruling. A resize or a drag keeps his place.
5. **Letters larger than ours:** why Save did not save is never hidden whole at the lowest strip, alone or with the other messages.
6. Nothing else he sees changes; neither the dates, Save nor the window move as a message or the mark comes or goes (D4741).

Rulings (full rows: `grep -h '^| D4832 |' .claude/decisions-full/*.md`, in the shell): D4832, D4741, D4746, D4748, D1788, D487 (button sizes), D4503 (a test is never weakened). `raptor-port/docs/performance.md` Part 1: what may run on a scroll or a drag.

## The instruction (as written)
> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

What nobody can do in the app today is in `raptor-port/docs/cannot-happen-today.md`: mark such a find NOT TODAY with its name there. No screen reader wording.

## Known already, not findings
- While he scrolls, a line that does not fit whole waits, so the strip can be nearly blank for some pixels, the mark in sight. A line cut at the strip's top edge while scrolling is how any list scrolls.
- At the very foot only part of a row of the form shows, and not the whole height of the amber button.
- Words of the button that alone are taller than the strip (three lines, or two in letters whose line is over 14.5 px) stand with the first cut: 29 px cannot hold them.
- "↓ 1 more" in a strip of 45 px or more while all the button's words show and only the amber box's foot is hidden.

## Look hard at
- `fit`: it takes `data-low` and `data-cut` off, measures, puts them back. Can it loop with its own watcher, settle on a different answer the second time, be left stale (the button changes, goes or comes back; the letters load late), or lose the place he had scrolled to as the height changes for a moment? `--room` is now read after the cut.
- `markOf`: the mark returned as gone while something is still to come; two roads to `null` that disagree with `data-tight`; fractions of a pixel; the button partly above the strip's top.
- The styles: `overflow:hidden;overflow:clip` on the amber box (its rounded edge, the ring of the keys, a press on the button), a negative margin at the button's foot, `display:block`; a browser without `clip`.
- What a finger presses at the end where the foot is cut: the button, Save, or something behind.
- The tests: does each new one fail without its mend, for the reason it says; does any pass for a wrong reason; the changed expectation in `holStops` (no mark before the end, at the lowest strip alone); is part of the promise held by no test; will any be unsteady on a slower machine or with other letters?

## Your report
Whole, as your final message. Findings first, the worst first. Each: is it new with the mends, older in this change, or on `main` before it; the state and the presses; what the screen shows against what the ruling or the promise says; the cause (file and line); the failing test you would add; the exact fix. Hold each against the rulings: name the one it breaks, or write "no ruling found" with the words you searched. What you only suspect stands apart, marked so. Then the promise, point by point, in one line each. Then explicit negatives ("I checked X and found nothing"), then a tidiness note on the changed lines, three lines at most. End with one line for each find: `FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or `FIND <n> | NO PRESSES KNOWN | …`, or `FIND <n> | NOT TODAY | …`, or `FIND <n> | NOT THE APP | …`; with none, `FINDS: none`. This is the brief's last sentence: the way out of a waiting holiday is always whole, and nothing lies on it.
