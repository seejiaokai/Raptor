# The list of changes keeps the lines being read — evidence (30 Dec 26, chat 669, overnight)

[CHANGES-LIST-JUMPS], branch `claude/changes-list-669`, pull request 1110. The plan `docs/superpowers/plans/2026-12-30-changes-list-place-plan.md`, written after the build and saying so.

**The fault, on the live app too.** The list of changes open and scrolled; someone is put on a line already in it: the list went to its top and the lines being read were gone.

## The eight answers and the tier
1 Money NO: nothing worked out changes. 2 Published record NO. 3 Saved data NO: a scroll place, never stored. **4 Shared drawer YES:** one window on Edit Schedule, View-only Sched and the Scheduler Board. 5 Gesture NO: no new control; the scroll itself is the browser's as before. 6 Surface NO. 7 Roles NO. 8 Warnings NO. **Tier WALK, low risk. The walk first, then the read (D4692).**

## Sizing, before the walker (30 Dec, 09:15)
1. **Type:** a thing drawn again under a person who is reading it.
2. **What only a walk finds here:** the order of changes a person really presses; the board over the week; a wheel or a finger still moving; the phone's bar; the keys on a line. The tests carry: a line listed already, its Undo and Redo, a new line, the line being read the one that changes, the very top, "Who", a fold, another day, the window made taller, "To go out", in two engines.
3. **The walk chosen:** one fresh Opus on his PC (low risk, D4342), the plain-user round and 11 rows, the build before beside it. First estimate: 60 minutes. Two lists designed blind (Astra 19, a fresh Opus 20), joined by the host.
4. **Found by the scenarios before any walker:** "To go out" is written anew whole at every change, and the plan had left its scroll alone. Pressed by the host on both builds: every change pushed the lines being read down one line (47 px on a computer, 43 on a phone), on the live app too. **Mended the same hour,** its test failing first at both sizes; pressed again, 14 of 14 presses with a line to hold hold it.

**Scenarios set aside, each with its reason**
- Astra 1, 7, 12 to 14, 17 and 18 where they ask what a tap opens, what is counted or which box is marked ("as before"): nothing there changed; a tap and its place are walked once each on a computer and a phone.
- The fresh Opus's 6 (one item filling the box): the plan says which line is held; row 2 records the like.
- A real iPhone's flick: no machine; named under Not walked.

**The lessons of §7.11, checked once at sizing**
- Held by a row: 1 (each tab and grouping, rows 1 to 5), 2 (a flick, row 8), 4 (the page behind an open window: every row), 10 and 60 (the bar and back, row 7), 11 (the window at three sizes, row 6), 12 (each door, rows 1, 3, 11), 19 and 56 (Escape, the keys, row 10), 25 (lists made in the walk, not the demo's), 26 and 40 (where the line stands, not how far the list scrolled: the driver measures it), 28 (real presses), 31 (125%), 39 (the browser's own scroll anchoring: the very cause), 45 and 52 (the driver says when the list did not change).
- Cannot apply: 3, 5, 6, 7, 8, 9, 13 to 18, 20 to 24, 27, 29, 30, 32 to 38, 41 to 44, 46 to 51, 53 to 55, 57 to 59, 61 to 69 (no drawing, box to type in, keyboard, pinch, print, clock, question, right, count, saved answer or word is touched).

## Roll-call: every door to the list
To be filled from the walk.

## The walk
To be filled.

## The read
To be filled.

## The break tests
The builder broke the build one way at a time: nothing held; the places taken from the last redraw; held at the top; a fold not known; another list not sent to its top; a moved item held. Each was caught by a test of the new file. "To go out": its test failed on the build before its mend.

## Checks
- `e2e/changes-list-place.spec.ts`: 25 passed, Chromium and WebKit, after the mend.
- `changeswin.spec.ts`: 2 of 56 fail on his PC ("dragged to its smallest"), on `main`'s code too; GitHub's run decides.
- Build, `lint:changed`, `rulecheck`: green.

## Errors
To be filled.

## What was not walked, and why
- A real iPhone (its flick, its bounce): no machine.
- A second person's change arriving while the list is read: nobody can do it in the app today.
