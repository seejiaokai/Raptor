# The order for the redesign of the Tracker's line-and-link fix (28 Dec 26, chat 629)

[TRK-LINE-LOSES-LINK], [TRK-EXPORT-NOT-FULL]. For one fresh Fable that has written none of it, on high thinking (D4340, D4597: two readers, blind
to each other, held the plan and said the way it enforces its rule is wrong). It finds the cause and redesigns. Opus builds. Read only: change,
commit and push nothing.

## The job
A chart is stored as two records, the event list and the layout. The rule is right and stays (`raptor-port/docs/ui-contracts.md`, "The STORE is
the record"): a moved ball saves itself; every other chart edit waits for ✓ Save changes, and is then kept whole or dropped whole. The plan's way
of holding to it compares the screen with the store, and cannot tell a moved ball from a Reset, or an Undo from a place never set.

Say what the real cause is, one level deeper than "the layout is stored too early" if there is one. Then write the design that makes the half-kept
states impossible, not one that patches each. Both readers point one way (the plan's §6 S3 and Astra's "The safer design"): a finished move stores
only the balls it moved, its step carrying their stored places; an edit changes the screen alone; ✓ Save writes one whole snapshot. Take it, better
it or refuse it with reasons.

## Read, as deep as you judge right; your report says what you skipped
- The plan, whole: `raptor-port/docs/superpowers/plans/2026-12-28-tracker-line-link-plan.md`. §1 the fault, §2 to §5 what you replace, §6 to §8
  what the replacement must meet.
- Both reports: `D:/raptor-work/628/readers/plan-astra-report.md`, `D:/raptor-work/628/readers/plan-opus-report.md`.
- The tests, in `raptor-port/src/tracker/`: `trk-line-link.test.tsx`, `trk-chart-edits.test.tsx`, `trk-chart-halves.test.tsx`,
  `trk-export-full.test.tsx`, their presses in `trk-chart-testkit.ts`. They are what the finished build must pass. If you think one expects the wrong
  thing, say which and why.
- The code: `raptor-port/src/tracker/app/core.js`, 8,000 lines: find your way by function name, from the plan and the reports, and read every caller
  of what you change. `components/Modals.jsx` (the Export window), `components/formcount.js`, `src/state/undo-wire.ts` `trackerWork`.
- The rulings: `.claude/rules/decisions/tracker.md`, `.claude/rules/seams/tracker.md`; a ruling's full row by its number in
  `.claude/decisions-full/`, by the shell's grep. For this job: D464, D120, D124, D130, D126, D372, D1625, D3349, D3613, D4249, D4503, D4670, D56.

## What the design must hold
1. Every row of the plan's §8 marked WRONG today becomes right, every "guard" stays right, and the whole-chart check over all 16 kinds of edit passes.
2. ✓ Save changes stays ONE saved group: marks, event list and layout in one command. One Undo or Redo stays one restore command.
3. The stored records and the exported file keep their shape. No new store, no second history. A chart already stored with a line and no link is
   demo data (D56).
4. A press still in the hand never reaches the store, and never the next chart. The pinch's take-back (D134) and Escape's (D1581) stay.
5. Reset, "Revert edits only", Duplicate, Add, Delete, Import, Export, a pick of another squadron, the view switch, sign-out and the load's own
   repair: say for each what it reads, what it writes and when.
6. The refusals pinned today (`trk-refusals`, `msq-fix2-trksave`, `msq-warfix-trk-refused`) stay as they are.
7. Speed: `trkStore.capture()` runs on every command and stays as cheap as it is; nothing heavy while a finger moves.
8. Fewest moving parts: name what the design lets you delete.

## His to decide: do not settle these, prepare them
- **↺ Reset layout and prerequisites.** Today it takes every drawn line and keeps every prerequisite; the arrows the lines had stood for are then
  drawn by the chart itself. Give the honest choices (all kept; those his own lines had made go too; on a chart the app ships, the shipped lines
  come back rather than vanish; any other you find right), what a person would see in each, what each does to "Plannable now", your recommendation
  and why. The design must take any of them as a small change.
- Anything a person would newly see or read (a refused loop's words, for one): list it, with the app's existing words where it has them. Each goes
  to him as a picture before it is built (D1625).

## Leave
- Astra's find 8 and its 5: a refused save takes a man moved between squadrons. `LEAVE man-moved`. The Opus reader's note on an arriving record:
  `LEAVE others-change`.
- Astra's find 14, [TRK-BACKUP-HIDDEN-CHART]: its own job. Do not make it worse.
- Faults only in data already stored (D56).

## Send back, in your final message, whole; write no file
1. **The cause**, in a few lines.
2. **The design**: text to stand as the plan's new §2 (part A), §3 (part B), §4 (tests) and §5 (order), exact enough that Opus builds it without
   guessing: each function changed or added, what it takes, returns, reads and writes, the shape of a history step, every writer of the layout
   named with which of the kinds it is. Tests whose expectation turns round: what each expected, what it expects now, the ruling or contract line
   that allows it (D4503).
3. **A table**: each find (Astra 1 to 14, the Opus reader's S1 to S9, the plan's §8 extra) against the line of the design that meets it, or why not.
4. **His to decide**: as above.
5. **What could still go wrong with your own design**: the three likeliest, and the test that would show each.
6. **What you did not read or could not settle.**

You may run one test file at a time (`npx vitest run <file>` from `raptor-port/`), never the whole set. Every claim about what the code does names
its function. Do not wait on anything longer than 4 minutes in one step.
