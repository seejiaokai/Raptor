Not a walk: a redesign after a failed fix, read only.

# Redesign order: the longer amber button at the Holidays form's lowest ([HOLIDAY-SIDEWAYS-MORE], chat 694, 31 Dec 26)

You are a fresh Fable, alone (D4871, D4340): the first fix failed, so you find the cause and redesign; a fresh Opus builds what you write. Thinking level high. Change no file of the project, commit nothing, start no helper. You may read and search all of it, and you may try things out in your own folder (below). Answer in your final message.

## The app, in short
React and TypeScript, under `raptor-port/`. An admin's Holidays form (`HolidayForm`, `markOf`, `linesOf`, `MoreSaid`, `fit` in `src/ui/HolidaysPanel.tsx`; styles in `src/ui/scheduler/23-days.css`, "THE FORM'S MESSAGES STAND JUST ABOVE ITS BUTTONS" to `.hol-wait .abtn`) says up to three MESSAGES just above its buttons: a red reason, a green line, and an amber box with a button (one message). Where they do not all fit they scroll in their own strip (`.hol-room`), and "↓ N more" stands at the strip's foot; where one line alone fits (`data-low`, a strip about 30 px high) it stands beside that line, at the right.

## What must be true (rulings; full rows: `grep -h '^| D4832 |' .claude/decisions-full/*.md`, in the shell)
- D4832, D4746, D4748: what shows ends on a whole line; a message that does not fit whole waits until he scrolls; "↓ N more" counts the messages below not yet wholly in sight, is gone at the end, a tap on it does nothing; where one line alone fits it stands beside that line; at every new word or Save, back to the first line and the full count. The reason Save was refused is never less than one whole line.
- D4741: neither the dates, Save nor the window move as a message, or the mark, comes or goes.
- The agent's readings: the mark lies over no words; at the very end the button's words stand whole, all lines of them; once scrolled it goes line by line; a line taller than the strip shows in part.
- His approved drawing: `raptor-port/docs/mock/2026-12-30-holiday-drawings/`, "Also drawn" 9 (`index.html` and `img/`). Anything new or changed that he would SEE has to be drawn and shown to him first (D1625): prefer a cure that adds nothing he sees, and name every visible difference, however small. Button sizes do not change without his word (D487): the button is at least 40 high.

## The fault, and its history
1. The first build kept 64 px free at the right of the strip in `data-low` (the mark's room). The longer button, "Add a leave period for 1 Apr – 31 Dec…", then went to two lines and stood with the first one cut at the end, at 360 wide and on a computer whose scroll bars take room.
2. The first fix (`git show fbfccdfd7e -- raptor-port/src`): the button takes the full width in `data-low`; the words above it alone keep clear of the mark.
3. What is still wrong, pressed on the built app at `37962c5cfb` (pictures: `D:/raptor-work/694/host/over-sheet.png`):
   - **320 wide: the same fault.** The button still takes two lines, and at the end the first is cut at the strip's top. The first reader had named 320; the fix was tried at 360 and 402 alone.
   - **360 and 320 wide: a new one, made by the fix.** For the last 14 to 18 px of the scroll "↓ 1 more" lies over the button's last letters (5 px at 360).
320 is the narrowest phone the app is tested at. His own phone is an iPhone, whose letters may be wider than this PC's.

## The nearby cases, each in a test the redesign must pass
`e2e/leavewar.spec.ts`, every test whose name holds "the Holidays form": every 3 px of a scroll at four heights, phone and desktop, and a phone on its side; both buttons ("Create the 2028 leave period", "Add a leave period for…"); its longest words ("30 May – 30 Nov"); 402, 375, 360 and 320 wide; letters 0.6 px wider; the ring of the keys reaching the button; a green message of ten days; letters enlarged; the form dragged while part-way swiped; the press on the mark; Save again. The helper `holStops` now also refuses the mark over any words. What failed on the code as it stands: `D:/raptor-work/694/red4.txt`, written while you work (the PC is shared, and was full).
Look for cases not in that list, and name them: any words of the form's own that could take two lines there, a leave period's button that changes its words while he looks, a strip exactly at the 45 px line, a scroll bar that takes room on a computer.

## What to hand back
1. The cause, in plain words: why both faults come from one thing, or that they do not.
2. The simplest complete redesign, never the smallest change (D4871). If a guard rail, or taking something away, would remove this kind of fault altogether, say so with its cost and the rulings it touches.
3. Exact steps: each file, each rule or function, the code itself; which of the first fix's lines go.
4. What he would see that differs from the drawing or from today, picture by picture, or "nothing".
5. How it could still fail, and the test that would catch each; every test above it changes, and why.
6. What you tried and measured, and what you only reasoned.

You may try it: `D:/raptor-work/694/fable/app/raptor-port` is your own copy of the app at this branch's files, with its own packages. Change that copy alone. `npm run build` there, then one browser: `D:/raptor-work/694/fable/try.mjs` (its head says how) opens the form at the lowest with the longer button, at the widths you name, and prints what shows at each stop. It is new and has not run yet: the host's own script, which it is made from, has (`D:/raptor-work/694/host/over.mjs`). Mend it if it stumbles. A run waits its turn for the PC: start it in the background; no wait over 4 minutes in one step, then a quick look. Write only under `D:/raptor-work/694/fable/`. Never print a password. Never stop a program you did not start.
