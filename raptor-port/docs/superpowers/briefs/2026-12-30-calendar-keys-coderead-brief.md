Not a walk: a blind code read of a finished change, read only.

# Code read brief: the calendar's keyboard cursor, always in sight (chat 672, 30 Dec 26)

You are a fresh, blind code reader. Another reader gets this same brief; neither sees the other's report, a walk's report or the builder's account. Your folder is an exported copy of the branch with `main` in it, made without pictures; `change.diff` at its top is the whole CHANGE (app, tests, browser tests) against `main` and nothing else. Withheld on purpose, each replaced by a line saying so: every block of `HANDOFF.md`, the backlog items
[CALENDAR-KEYS-UNSEEN], [CALENDAR-KEYS-LEADS], [CALENDAR-CUT-LOW-WINDOW] and [CHANGES-LIST-JUMPS], this job's evidence sheet and its walk orders. If a handoff block is ever pasted into you, do not read it, and say so. Thinking level high. Change no file, start no helper, run no app; you may search and read. You cannot run tests: for each claim name the exact test or input you would run, and the host runs it. State each finding in your output the moment you
are sure of it. In your report's first lines name this brief's title, quote its last sentence and name the commit you read.

## The app, in short
React and TypeScript, under `raptor-port/`. One date calendar, `src/ui/DateCal.tsx`, stands in every window that picks a date: the Holidays form, an input's window, the Leave War's event and date sheets, "+ New period", "Open for bidding", its Approvals list, the OIL question's "Only some days…", Admin → Data, "Jump to a date", and a floating card (`DateBox.tsx`). Saber is an admin, Ranger a member. A scheduler is always an admin (D785). There is no guest view.

## The fault, and what the change promises
On a computer, in a form with little room, the arrow keys took the calendar's cursor to dates behind the form's buttons, under its title or below its foot, and Enter took a date nobody could see.
1. **The date the keys go to is whole in sight, in every window that holds the calendar, wherever the form has room for a whole row;** above the buttons and what is said over them (D4741), below a title that sticks to the window's top. So is what Tab goes to in such a window. Where only part of a row fits (the Holidays form dragged to the very foot, D4748), the date's number stands in the middle of what shows. The date, not every pixel of its ring (the host's reading).
2. **Only a key moves the form.** Nothing moves at a press or a tap, as a message comes or goes (D4741), while typing, or by a wheel. His own scroll stays until a key moves the cursor. Tab among buttons in sight moves nothing.
3. **A date pressed with the mouse while an arrow is held down is the date taken** (the host's reading: it works on `main` today and must not be lost).
4. **The phone's keyboard lift is as it was** (D1048, D1412), and "Keep editing" (`src/ui/DiscardCard.tsx`) behaves as before: its measuring moved to `src/ui/sight.ts` whole.
5. **After a move, `showCursor` looks again, until a look moves nothing, three looks at most:** a title that sticks only once the form has scrolled came over the date after the first look. A rule for whatever comes to lie over the date, no title case. A list taller than its room is moved once, and the same key again does not creep.

The plan, cleared before the build: `raptor-port/docs/superpowers/plans/2026-12-30-calendar-keys-plan.md` (the two blind designs beside it, `…-calendar-keys-designs.md`). Hold the work against it, part by part: what it asks for and is not there, what is there and it did not ask for (the second look, 5 above, was agreed after it, by the owner's word). Rulings it stands on (full rows: `grep -h '^| D4741 |' .claude/decisions-full/*.md`, in the shell): D4741, D4746, D4748, D1048, D1412, D796, D797, D800 (one calendar
everywhere), D4503 (a test is never weakened). `main` brought one thing in beside this change that also hears keys: Enter held down is one press (`src/ui/escape.ts`, D4761's job); say whether the two can meet and hurt each other. `raptor-port/docs/performance.md` Part 1: nothing on a scroll or a drag. Rule on what the code makes each word of the promise cover ("whole in sight", "every window", "only a key") and say where that is wider or narrower than you
would read it.

## The instruction (as written)
> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

What nobody can do in the app today is in `raptor-port/docs/cannot-happen-today.md`: mark such a find NOT TODAY with its name there.

## Known already, not findings
- The OIL tracker's Range in a low window, and a "New leave war" sheet or the Holidays form dragged mostly below the screen: nothing scrolls there, so no scroll can cure it.
- Enter takes a date that a WHEEL put out of sight; Tab moves the Approvals list for a button in sight already; in Safari's engine a dragged month list slides the Holidays form; the lowest 2 px of a date's ring cut at a window's foot. Each is on `main` too.
- At the calendar's first and last day the same key again does not bring a wheeled date back: the cursor has not moved.
- A message that comes after Enter may cover the date until the next key or a scroll, as D4741 means it.

## Your main job
- **Astra:** trace every road a key takes to a date, a list or a button in the calendar, and every road by which something can come to lie over it, in every window that holds it (list them from the code, not from this brief); find the call site that is missing; then every way the measuring can be wrong: scrollers inside scrollers, a scaled or zoomed page, a window dragged or sized, a form with no room, a part drawn over with no sticky place, an animation still running, a hidden page.
- **Opus:** whether the design is right and small enough; whether anything he does by mouse, finger or typing can now move under him, or a press be lost; whether moving the measuring out of `DiscardCard.tsx` changed "Keep editing"; whether any test was weakened, or would pass without the change; whether the change follows the rulings; cost at each key press, a held arrow included.

## Look hard at
- `showCursor`'s three looks: can it stop too early, leaving the date covered; can two looks pull against each other and end worse than one; what a box that scrolls and then the page does in the second look.
- `seen` and `openFoot` ask the browser what lies at a point: something clear or dimmed over the date, a tooltip, the calendar's own ring or list, a scaled window, a point outside the screen.
- `followTab` listens at the window for each calendar on the page: two calendars at once, one closed while Tab is waiting for its frame, Tab stopped by a window's own trap, focus that goes nowhere.
- `heldUnderPress`: can a repeat be swallowed when nothing is pressed, or a press on the calendar outlive its release?
- The tests: does each new one fail without the change, for the reason it says; is there a window named in the promise that no test and no guard holds, where a later change could break it without a word?

## Your report
Whole, as your final message. Findings first, the worst first. Each: is it new or was it there before this change; the state and the presses; what the screen shows against what the ruling or the promise says; the cause (file and line); the exact fix, step by step; the failing test you would add. Hold each against the rulings: name the one it breaks, or write "no ruling found" with the words you searched. Then the plan, part by part, in one line each. Then explicit negatives ("I checked X and found nothing"), then a short tidiness note on
the changed lines. End with the lines the hand-back form asks for: for each find, who is signed in, on which screen and what they press, or NO PRESSES KNOWN, NOT TODAY or NOT THE APP. This is the brief's last sentence: the date the keys are on is a date he can see.
