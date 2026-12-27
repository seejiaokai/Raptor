# KR-6 code read — fresh, blind Fable (7 Dec 26)

Read: `git diff 5b9e9e6cb..f51b151bd -- raptor-port/src` (store.ts, tracker/role.js, tracker/app/core.js,
ui/msq-guard-doors-switch.test.tsx), with `enterRoleView` → `trackerEndArrange` → core.js's closer → `toggleArrange`,
`cancelGestures`, the switch door (`switchFrom` / `afterSwitchAsk` / `closeThenEnter`), the Tracker's question and
`discardChartEdits` traced in the code. The builder's report and other readers' reports not opened.

Run: `npx vitest run src/ui/msq-guard-doors-switch.test.tsx --maxWorkers=2` on the built code — 111 passed, 0 failed.
NOT run: the tests on the code before the change (read-only brief: no patch-out). "Fails before" below is by reading.

## Verdict
**No fault found that loses a chart move or saves one into the wrong place. One real finding (a test gap), two small
things for the walk to look at.** Safe to go on to the walk.

## Q1 — can a chart move be lost or saved in the wrong place? No path found
- The closer runs only `cancelGestures()` (+ redraw) and `toggleArrange()`'s leaving path. That path saves nothing,
  clears nothing, reloads nothing; `sylDirty`, the chart and the undo list are untouched. No write, so no wrong place.
- Save them: `saveForQuestion` must return saved-and-clean before the door goes on; a save that does not take → he
  stays, the closer never reached. Discard: `discardChartEdits` already closed the editor; the closer is then a no-op.
  Stay: `afterSwitchAsk` never runs. "Not saved" refusal: `refuse()` returns before `closeThenEnter`; also re-checked
  in `closeThenEnter`'s `stop` after a waited save — the closer is not reached.
- A name box or other Tracker window up: closed in step 6 (`closeOpen`) before `enterRoleView`; the job is ended, not
  "skipped on". Test 8 holds it.
- Editor open on another page / the phone: `toggleArrange`, `renderBoard`, `applyFlowZoom` are all safe with no board
  on the page; and role.js's try/catch stops any throw reaching the door.
- The Input window's chip: same door, same last step; nothing different.
- First-finger held save (`firstFinger.save`): the badge press's own pointerdown/keydown releases it (and makes the
  held save) before the click reaches the switch, so `cancelGestures` nulling it drops nothing.
- Edits made dirty after the question was skipped (only by a press during a waited save): not lost — the editor closes,
  the draft stays, the bar says unsaved, and the way back asks. The gap (question not asked again after the wait) is
  the door's, there before KR-6.

## Q2 — does it close where it should not? No
- One caller: `enterRoleView`, the `else` of the pages-moved test, after `switchRoleBody()` returned true. Where his
  pages move, only `enterSquadron(…, byPick)` runs — never both. Not in `switchRoleBody`, `switchRoleViewRaw`,
  `refreshAccess`, the pick, the bell or Undo (grep: one call site).
- The line the roll-call test pins (`enterSquadron(UNIT, false, true); markEntryTried()`) is byte for byte.
- Side effect worth knowing, and right: if the Tracker's door was being held only for an open, clean editor,
  `toggleArrange`'s `followIfHeld()` now lets it move on — as pressing Done would.

## Q3 — the tests
- The old pin (B14's last test: "…the switch leaves the editor open") asserted member view, editor open, Tracker on
  142 — the old behaviour and nothing else. It is rewritten as test 1 with its premise line; no other older test in the
  file changed.
- Each of the 8 has its premise asserted on the line before the press. By reading, before the change: 1, 2, 5, 6 and
  8's last line fail (nothing closed the editor); 3, 4, 7 pass (Discard closes it itself; Stay and the refusal close
  nothing). That is the pattern the brief expected.

**Finding F1 (low — a test gap, not a fault in the app).** `core.js` `onTrackerEndArrange`: the line
`if (cancelGestures()) renderBoard();` — the "finger still held on the chart ends first" reading — has no test. Delete
that line and all 111 stay green. What it guards: a ball being dragged when the switch goes through; without it the
drag's lift lands after the switch, in the member view, with no question asked. Cause: the brief's F9 was built, no
test was listed for it. Fix: one test beside test 1 — editor open, a press begun on a ball and moved (as
`msq-night-press-held.test.tsx` makes one), the badge → member view, editor closed, the ball back where it was,
nothing unsaved, no "could not be saved" box.

**Note N1 (for the walk, not a code finding).** Test 2's premise opens the editor in the member view by calling
`toggleArrange` directly. I did not find whether a member-view person has a control that opens it; if none, the "back
to the admin view" close can only meet an editor left open by some rarer route, and the open reading (1) on D2827
matters very little either way.

**Note N2 (for the walk).** Test 6's route — editor left open, go to Inputs, switch there: the editor leaves while the
chart is not on screen, so `toggleArrange` cannot measure where the chart's middle was. Look, on desktop and phone,
that on returning to the Tracker the chart sits somewhere sensible and at the zoom the editor had.

## Q4 — outside the four files; readings
- Also in the commit range: the D2827 full row (marked READING, OPEN, both readings named) and the builder's report —
  records, as expected. No other source file.
- Every comment that states a reading carries `READING D2827` on that passage: store.ts (back to the admin view),
  core.js (the held press), the test header, the KR-6 block's comment, test 2's title. role.js states only his rule.
  `npm run docsize` not run by me.

## Tidiness (filed, not fixed)
- Is anything said twice? The same paragraph of why/when sits above `trackerEndArrange` in role.js, above the handler
  in core.js and above `enterRoleView` — three tellings; one could point to another.
- Is anything longer than it needs? The closer redraws twice when a press was held (`renderBoard()` then
  `toggleArrange()`'s own) — harmless, one redraw would do.
- Is anything in the wrong place? No.
