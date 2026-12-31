Not a walk: a redesign after a failed fix, read only.

# Redesign order: where the keys go in the Holidays form ([HOLIDAY-SIDEWAYS-MORE], chat 701, 31 Dec 26)

You are a fresh Fable, alone (D4871, D4340): the first fix failed, so you find the cause and redesign; Opus builds what you write. Thinking level high. Change no file of the project, commit nothing, start no helper. You may read and search all of it, and you may try things out in your own folder (below). Answer in your final message.

## The app, in short
React and TypeScript, under `raptor-port/`. An admin's Holidays form (`HolidayForm` in `src/ui/HolidaysPanel.tsx`) floats in a window dragged by its title. It says up to three MESSAGES just above its buttons: a red reason, a green line, and an amber box with a button (one message): "Create the 2028 leave period" (`createYear`) or "Add a leave period for 1 Apr – 31 Dec…" (`openNewPeriod`, which opens the Leave War's New period window, `src/leavewar/ui/WarSheet.tsx` in `Sheet.tsx`). Where the messages do not all fit they scroll in their own strip (`.hol-room`, `data-tight`), and "↓ N more" stands at its foot. A closing window gives the keys back to what opened it (`src/ui/sheetfocus.ts`: `useTurn`, `useGivesBack`, `keysBack`, with `preventScroll`).

## What must be true (rulings; full rows: `grep -h '^| D4832 |' .claude/decisions-full/*.md`, in the shell)
- D4832: when the form says something new, the button's own words among it, the messages go back to their first line and the mark to its full count.
- D4741: neither the dates, Save nor the window move as a message comes or goes.
- The design guide, `raptor-port/docs/design-practices.md` §2: focus is always visible; nothing that takes the keyboard may be hidden; a window closed gives the keys back to the button that opened it, or to the nearest sensible place if that is gone. The app is not built for screen readers (D3162): nothing for them.
- Anything new he would SEE has to be drawn and shown to him first (D1625): prefer a cure that adds nothing he sees. The app's own ring on a control that has one already is not new.
- A press by a finger or a mouse does what it does today.

## The fault, and its history
1. The button's words change when a period is made that covers a part of the year, and the messages go back to their first line. The New period window, closing, then gave the keys to the button, now below what shows; Enter opened that window again unseen (Astra's read, pressed by the host).
2. The first fix (`git show 1005b87aea -- raptor-port/src`): `keysSeen` sends the keys to Save where they are on a button out of sight in the strip; asked as what is said changes, and one frame after the button takes the keys (`keysCome`), since a browser tells the button first and scrolls it into sight after, so that Tab still reaches it.
3. **What is still wrong, pressed on the built app (`D:/raptor-work/701/host/fast-*.txt`):** within that frame the button has the keys, and a second Enter opens the window again: 0, 10 and 40 ms behind the first at full speed, 120 ms behind it on a computer slowed six times. (An Enter held down does not.)
4. **The same want beside it, older than this job, on `main` too:** a wait that ends in a refusal takes its button away, and the keys are on nothing. The dates 31 Dec 2028 to 2 Jan 2029, Save, then Enter on "Create the 2028 leave period": the form stands, says "Those dates run past…", and the keys are on the page itself. The same where the New period window made a period that ends inside his dates.

## The nearby cases, each in a test the redesign must pass
`e2e/leavewar.spec.ts` in your copy, every test whose name holds "the keys": closed with nothing made (the keys stay on the button, whole in sight); a part of the year made; the words changed under the keys by a period made elsewhere; reached again by Shift+Tab; the form high, all in sight; at once, with no frame let through; a wait ended by a refusal, from the button and from the window, high and low; and the longer button at 320 to 402 wide as the keys reach it. Look for cases not in that list, and name them: forward Tab; the strip at 29, 44, 45 and 50 px; a second Enter that is already on its way; Undo and Redo; the holiday saved by the period and the form gone; "Change a holiday"; the form opened from Inputs, from the SANS page and from the Leave War; a phone's engine, which does not give the keys to a button a finger pressed.

**Not yours, filed apart:** a Leave War window that opens leaves the keys on what opened it until the first Tab, in every such window. Say only if your design depends on it.

## What to hand back
1. The cause, in plain words: whether the two faults come from one thing.
2. The simplest complete redesign, never the smallest change (D4871). Say whether it belongs in this form alone or in the shared `sheetfocus.ts`, with what else that would touch. If a guard rail, or taking something away, would remove this kind of fault altogether, say so with its cost and the rulings it touches.
3. Exact steps: each file, each function, the code itself; which of the first fix's lines go.
4. What he would see that differs from today, or "nothing".
5. How it could still fail, and the test that would catch each; every test above it changes, and why.
6. What you tried and measured, and what you only reasoned.

You may try it: `D:/raptor-work/701/fable/app/raptor-port` is your own copy of the app at this branch's files, the tests above in it, with its own packages. Change that copy alone. There, `npx playwright test e2e/leavewar.spec.ts --trace off --workers=2 -g "the keys"` builds, serves and runs them, phone and desktop; `D:/raptor-work/701/host/fast.mjs` (its head says how; copy it and `lib.mjs` into your folder, and change `OUT` in the copy) presses a second Enter close behind the first. A run waits its turn for the PC: start it in the background; no wait over 4 minutes in one step, then a quick look. Write only under `D:/raptor-work/701/fable/` and in your copy of the app. Never print a password. Never stop a program you did not start.
