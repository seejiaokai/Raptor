Not a walk: a blind code read of a finished fix, read only.

# Code read brief 2: one record of presses for the whole app (chat 648, 29 Dec 26)

You are a fresh, blind code reader. Another reader gets this same brief; neither sees the other's report, a walk's report or the builder's account. Your folder is an exported copy of the branch, made without pictures; `change.diff` at its top is the whole FIX (app, tests, browser tests), against the code before any press record stood in it, and nothing else of the branch. An earlier try at this fix was read by two others and replaced; their finds are not in your folder, and you need not look for the earlier try. Withheld on purpose, each replaced by a line saying so: every block of `HANDOFF.md`, the
backlog items [LW-APPROVALS-PHONE-FLAKE], [LW-GUARD-FROM-THE-DRAW], [LW-DOUBLETAP-LEFTOVERS], [LW-GRID-LANDINGS] and [ASK-GATE], this job's evidence sheet, scenario lists, walk orders and the first read's brief. If a handoff block is ever pasted into you, do not read it, and say so. Thinking level high. Change no file, start no helper, run no app; you may search and read. You cannot run tests: for each
claim name the exact test or input you would run, and the host runs it. In your report's first lines name this brief's title, quote its last sentence and name the commit you read.

## The app, in short
React and TypeScript, under `raptor-port/`. The Leave War page: a grid of people by days. Windows stand over it (a day's panel, a person's window, bid windows, move banners); some draw a shade, some leave the grid live behind them. Question cards ("Discard what you typed?", "Delete … for all 3 people?") hang from buttons all over the app. Saber is an admin, Ranger a member. A scheduler is always an admin (D785). There is
no guest view.

## The fault, and what the fix promises
A finger taps a window's ✕ twice, about 0.2 s apart. The first tap closes the window; the second must do nothing to what stood behind. The app remembered ONE press, the newest to go down. On a busy page the second press is heard before the first one's click (GitHub's machines: 19 of 160 runs), so the close and both clicks were put down to the wrong press, and the day behind opened.
1. **Every click is put down to its own press, and every close to the click made inside the window that went,** in whatever order the page hears them. One record, `src/ui/presses.ts`, for the whole app; the grid's guard (`src/leavewar/ui/gridguard.ts`) asks it, before Move's own listener (`select.ts`) can act; so do the question cards' eater and the windows with a shade (`src/ui/AskCard.tsx`, `src/ui/sheetfocus.ts`), which keep no record of their own now.
2. **A second tap opens, places, answers or deletes nothing** in what came under the finger, however late the page hears it.
3. **Nothing he means is lost.** What went through before still does: a mouse's single click, a quick tap elsewhere on the grid, a month button, a key's click, a deliberate tap on the same spot once the moment is over (0.6 s after the close; 0.45 s for "Show ›"; 0.5 s for the cards), the grid itself, Undo pressed twice quickly (two steps back). The host's reading of the code's own comments, not a ruling. The top bar: the grid's guard never touches it; the cards' eater does take a second tap on it within 24 px and half a second of a shaded window's ✕, as before (D1984 says the bell may open; it is known, and put to him).

Rulings it stands on (full rows: `grep -h '^| D4272 |' .claude/decisions-full/*.md`, in the shell): D262 Move; D1984 and D1985, two double taps he said to leave; D4272 and D4416, a second press counts only after about half a second; D3225, D3286, D3287, D3292, D3314 the question cards; D4503 a test is never weakened. `raptor-port/docs/performance.md` Part 1: nothing on a scroll or a drag. Rule on what the code makes each word of
the promise cover ("its own press", "however late", "nothing he means") and say where that is wider or narrower than you would read it.

## The instruction (as written)
> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

What nobody can do in the app today is in `raptor-port/docs/cannot-happen-today.md`: mark such a find NOT TODAY with its name there.

## Your main job
- **Astra:** trace each press from the browser's event to what it saves or opens, by every road that arms or asks the record; list every refusal (every place a press can be eaten) and show that each press he means still works, on every page of the app and not only the Leave War; what survives an Undo, a reload, a change of squadron, a sign-out while a press is remembered.
- **Opus:** whether the design itself is right and small enough; safety and lost work (a press eaten that he meant, a leave placed or deleted unasked); whether any test was weakened; whether the change follows the rulings.

## Look hard at
- How a click finds its press: by the browser's number where it names it, else by order and place. Two fingers, two presses at one spot, a drag or a long press that makes no click, a press on a control that is removed, a click made by code, by a key, by a label; a mouse after a finger; a pen; a stamp from another clock. Can a press be left waiting and take a later click that is not its own?
- What the record holds and for how long; what clears it; what a test, a hidden page, a page left open for hours or a ninth press does to it.
- `eatAnswerTwin` and what was added beside it: every caller in the app, before and after. Is there one whose second press was right to go through and is now eaten, or the reverse?
- A press the app itself ate, whose click never comes: can it still take a later tap's click? A press refused by its number: is it always given back, or can a refusal outlive it and eat something he means?
- The guard no longer ends at the first late click: what ends it, and can an old one stand?
- What read the newest press before: is one left behind (`grep -rn "lastPress" raptor-port/src`), and does it matter?
- The tests: does each new one fail without the fix, for the reason it says; does a helper that sends a click with no press still say what it said; does the browser tests' own trace prove that the second tap met what it claims.

## Your report
Whole, as your final message. Findings first, the worst first. Each: is it new or was it there before this fix; the state and the presses; what the screen shows against what the ruling or the promise says; the cause (file and line); the exact fix, step by step; the failing test you would add. Hold each against the rulings: name the one it breaks, or write "no ruling found" with the words you searched. Then explicit negatives ("I checked X and found nothing"), then a short tidiness note
on the changed lines. End with the lines the hand-back form asks for: for each find, who is signed in, on which screen and what they press, or NO PRESSES KNOWN, NOT TODAY or NOT THE APP. This is the brief's last sentence: one record, and every click takes one press from it.
