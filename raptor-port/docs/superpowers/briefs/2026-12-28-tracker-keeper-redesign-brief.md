# The order for the second redesign: how a drawn line and its prerequisite are held together (28 Dec 26, chat 630)

[TRK-LINE-LOSES-LINK]. His D4597: the same fault still stood after a Fable's redesign, so a fresh Opus and a fresh Astra, both on extra thinking
(`xhigh`), each redesign it, blind to each other. The host takes the better design and Opus builds it. You are one of the two. Do not look for the
other's work. Read only: change, commit and push nothing in the project.

## The fault, in one line
On a chart, a drawn line and the prerequisite it stands for are one fact kept in two places, and every rule tried so far for keeping the two in
step takes away, or adds, a prerequisite nobody touched.

## What stands, and is not yours to redesign
`raptor-port/docs/superpowers/plans/2026-12-28-tracker-line-link-plan.md` is the plan. Two blind readers agree on its saving half, and it is built as
written with their corrections: the draft and the saved chart kept apart, a move that stores only the balls it names, one ✓ Save of the whole
draft, one loader rule, Export reading only the store, Duplicate only the draft (§2 A0 to A2, A5 to A9, A11 to A13; §3). You may change a line of it
only where your design needs that; say which and why.

## What you redesign
§2 **A3** (the keeper), **A4** (what an edit hands it), **A10** (↺ Reset layout), and with them: which way a line runs, what a prerequisite "made by a
line" means and who owns it, and whether drawing the chart may change the chart. Start from the cause, one level deeper than the finds. Make the
wrong states impossible where you can, rather than repairing them after.

## What it must meet
Both reports, whole: `D:/raptor-work/630/readers/plan2-opus-report.md` and `D:/raptor-work/630/readers/plan2-astra-report.md`. Their cures are
suggestions; they do not agree with each other everywhere, and you may refuse either with a reason. Reproduced by the host on today's code, in
failing tests: `raptor-port/src/tracker/trk-chart-keeper.test.tsx`. Every case there and in `trk-line-link`, `trk-chart-edits`, `trk-chart-halves`
must pass on your design. What the finished chart holds, always:
1. **An edit takes or adds only the prerequisites it names.** Taking out one arrow, one event, one line, or turning one line changes that alone. What
   only rested on it stays in the list.
2. **Nothing but an edit to a line or a prerequisite changes a prerequisite.** Not a moved ball, a letter size, a bend, a merge, a drawing of the
   chart, a save, an Undo of a move, a reload, a copy, an export and import, or "Revert edits only" laid over moved balls.
3. **The drawing never says a prerequisite the list has not got,** by eye as well as in the record: an end that no longer joins must not go on touching
   the ball or arrow it left (Astra's 9).
4. **A prerequisite made by hand is never a line's to take,** whatever came between: a line drawn over it, a Reset, an Undo, a Redo, a second Reset.
5. **No edit is refused because of something it did not do.** A refusal says why. A refused turn does not make "no arrow" unreachable (Astra's 11).
6. **↺ Reset layout does what he ruled (D4672;** `grep -h '^| D4672 |' .claude/decisions-full/tracker.md`**):** the app's own lines back as the app drew them,
   a line he turned, bent or re-ended among them; only added lines gone; the prerequisites the deleted lines had made stay; a second Reset changes
   nothing; on a chart nobody changed it is no change at all. Say exactly when an app line still cannot come back, and find the fewest such cases:
   he was told all 82 do.
7. **A reference to something gone does not stay:** a prerequisite naming an event taken out in Edit events; a Connect, Merge or picked line begun
   before the chart, an Undo or a Reset took its first half away.
8. **One new optional field on a stored line is allowed** if the design needs it (say how a chart without it is read: the four shipped charts, his own
   charts already stored, an imported file). No new record, no new store, no change to what an ordinary file holds otherwise. Harm only in data
   already stored is no reason for anything (D56), but his own charts must load and look as they did (D464).
9. **Cheap:** nothing heavy while a finger moves; `trkStore.capture()` stays as cheap as it is.
10. **Fewest moving parts.** Say what your design lets the build delete.

Not this job, each filed as its own: an ordinary (not drawn) arrow turned round says the opposite of the list (Astra's 6: his to decide); the marks of
an event added and deleted before a save (Astra's 8); an event named like the chart's own records (Astra's 13, its first half); Edit events taking a
list that loops. Do not make them worse. `LEAVE man-moved`, `LEAVE others-change`.

## Prove it
Work it as code on the real data before you send it. Load the real functions from `raptor-port/src/tracker/app/core.js` (`lineComponents`, `lineFlow`,
`lineArrow`, `linePts`, `anchorPt`, `wouldCycle` and what they call) and the four charts in `raptor-port/src/tracker/data/`. At the least, on all four
charts: every arrow taken out, every event taken out, every drawn line deleted, turned and re-ended, every ball moved four ways and then a letter size,
and each followed by a Reset and a second Reset. Report the counts of prerequisites lost or added that nobody touched, of drawings that say what the
list has not got, of refusals, and of app lines a Reset left out. Zero, or each case named with its reason.

## Send back, whole, in your final message; write no file in the project
1. **The cause,** in a few lines.
2. **The design:** text to stand as the plan's new A3, A4 and A10, and each other line of the plan that changes, exact enough that Opus builds it
   without guessing: each function, what it takes, returns, reads and writes, in which order.
3. **The same thing as one runnable module,** in one code block, so the host can run both designs through the same checks. Plain JavaScript, no imports.
   A chart is `{ SYL, layout }`, `layout` holding the six `__` keys as stored; `shipped` is the app's own `{ SYL, layout }` or null; `lib` gives you the real
   functions above, each working on the chart last handed to `lib.use(chart)`.
   `export function edit(chart, kind, change, lib)` → `{ ok, loop, chart }`, where `change(chart)` makes the raw edit and `kind` is one of `delEvent, delLink,
   addLink, listEdit, addEvent, drawLine, delLine, turnLine, moveEnd, bend, font, merge`; `export function reset(chart, shipped, lib)` → `chart`;
   `export function load(chart, shipped, lib)` → `chart` (what a load does, if your design needs it to do anything, else the chart as given).
4. **A table:** each find of both reports (Opus: STOP 1 to 3, S1 to S7, N1 to N5; Astra: 1 to 15) against the line that meets it, or why not.
5. **The tests** to add beyond those standing, and any standing one that expects the wrong thing, with the ruling or contract line that allows the
   change (D4503).
6. **What he would newly see or read,** and anything that is his to decide, with your recommendation.
7. **What could still go wrong with your own design:** the three likeliest, and the test that would show each.
8. **What you did not read or could not settle.**

No single wait past 4 minutes. A script you need stands as a plain `.mjs` file outside the project, never an encoded inline loader.
