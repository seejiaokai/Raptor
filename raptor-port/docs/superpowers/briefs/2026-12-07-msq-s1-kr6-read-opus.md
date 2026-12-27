# KR-6 — fresh, blind Opus code read (5b9e9e6cb..f51b151bd, raptor-port/src)

**Verdict: no findings. The change does what D2827 B asks, in the one place the brief allows, and the reading tags are in order.**

## Q1 — can a chart move be lost or saved into the wrong place?
Traced `switchFrom` → `afterSwitchAsk` → `closeThenSwitch` → `closeThenEnter` → `enterRoleView` → `trackerEndArrange` →
`onTrackerEndArrange` → `toggleArrange`. No path found.
- The close runs only inside `enterRoleView`, after `switchRoleBody()` returned true, on the no-move branch. Stay
  (`ask` resolves false), a "Not saved" refusal, a refusal or a stop after a save wait never reach it (test 4 and test 7 hold this).
- Moves unsaved: the question asks first. Discard already closes the editor itself (`discardChartEdits` → `toggleArrange`) before
  the switch; Save runs `persistSyl` and waits for it (a failed save keeps him where he is); only then does the new close run, with
  `sylDirty` false. Test 5 checks the save lands in 142's own record.
- `toggleArrange`'s leaving path writes nothing: no save, no clearing, no reload. A move made after the question (while a save
  was being waited for) stays in memory, marked unsaved. The next switch asks about it again. Nothing is dropped.
- A press held at the switch: `cancelGestures()` stops every live drag (each one is registered through `gestureBegan`), so the
  drag's lift (`markDirty(); saveLayout()`) cannot run after the switch. The press is rolled back to its snapshot, as
  `follow()` does on a move. This is the reading marked READING D2827 (2).
- Name box up (test 8): `closeOpen` cancels the box before `enterRoleView`, and `addModule` returns on the empty answer.
  Input window's chip: same path, with `skip` only. Another page (test 6): the Tracker stays mounted once visited (Shell.tsx
  `trEver`). `renderBoard` and `place` both cope when there is no board.
- Pinch running: guarded by `arrangeFlips`, which `toggleArrange` bumps.

## Q2 — does the close happen where it should not?
- It cannot run twice: `if (moved) {enterSquadron…} else trackerEndArrange()`, and the new closer returns early when `!arrangeMode`.
- It is not called from `switchRoleBody`, `switchRoleViewRaw`, `refreshAccess`, a pick, the bell, Undo or `enterSquadron`.
  `enterRoleView`'s only caller is `closeThenSwitch`.
- The rollcall pin (msq-guard-rollcall.test.ts l.909) is unchanged byte for byte; the close sits on its own `else` line.

## Q3 — the tests
- I ran `msq-guard-doors-switch.test.tsx` on today's code: **111 passed, 0 failed.**
- I did not run the old code: that would mean changing files in the working copy, which this read may not do.
  Red-before therefore rests on the code read. The old pin (5b9e9e6cb, B14's last test) made exactly test 1's presses and
  asserted `{ editor: true, trk: 'u142' }`, and it passed on the old code. Test 1 now asserts `editor: false` on that same
  sequence, so it must have failed before the change.
  - Tests 2, 5, 6 and the last line of 8 fail on the old code for the same reason: nothing on the no-move branch closed the editor.
  - Tests 3, 4 and 7 pass on both, as their "pin" titles say. Discard closes the editor itself; Stay and the refusal never switch.
- Every test asserts its premise before the press (`{editor, dirty}`, plus `page` in test 6 and `named` in test 7).
- The old pin was the old behaviour and nothing else. It was rewritten as test 1, which keeps its premise and its
  `trk: 'u142'` check and adds `held`/`cover`. No other test was changed or loosened; the only other change is the file's header.

## Q4 — scope and comments
- Outside the four src files, the only change is D2827's full row: a READING, OPEN mark covering both readings.
- `npm run readings D2827` lists four tagged places (store.ts:871, core.js:251, test :12, :390) and **0 unrecorded**.
  Each tag sits in the same sentence as its reading (the check folds the line breaks).

## Observations (not findings: no failure shown that KR-6 causes)
1. On a page other than the Tracker (test 6's case), the Tracker board is hidden, and `toggleArrange` works out where to
   centre the chart from a board with no size. The same thing already happens when Discard is pressed in the pick's
   question over another page. Worth one look on the walk: open the editor, go to Inputs, press the badge, go back to the
   Tracker, and check where the chart sits and its zoom.
2. Where his pages move but the Tracker is already on the squadron they move to (it can only be there if it was held, e.g.
   by his own move at midnight), neither branch closes the editor. This is D2654 E3's branch, not KR-6's. I found no press
   that reaches it today.

## Tidiness note (filed, not fixed)
- The comment over the KR-6 test block says "Tests 2 and 6 go the other way or from another page: the switch back to the
  admin view closes it too (READING D2827…)". But test 6 switches to the member view; only test 2 is "back". The
  sentence attaches the reading to test 6, which does not rest on it.
- `onTrackerEndArrange`'s comment says "exactly as ✓ Done editing chart does". That is true of the leaving path, but the
  closer first ends a held press, which Done never needs to. The next sentence says so, so this is wording only.
