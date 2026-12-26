# KR-6 brief — fresh Fable check (6 Dec 26)

Brief read: `raptor-port/docs/superpowers/briefs/2026-12-06-msq-s1-kr6-brief.md`. Read only; nothing changed but this file.

## Q1 — is D2827 B already built? NO.

Traced on today's code, his own squadron in view, editor open, nothing moved, the badge pressed:
- `state/store.ts switchFrom` → `trackerSwitchAskAtDoor` returns null (`needs` is `sylDirty` only, core.js l.133) →
  `closeThenSwitch` → `doorwait.ts closeThenEnter` → `ui/guard.ts closeOpen`.
- `closeOpen` reaches the Tracker only through the `trk` row's `trackerCloseOpen()` (guard.ts l.241) and the show-only
  rows. core.js `onTrackerCloseOpen` (l.226) closes `dlg, infoId, editId, sylModalOpen, ordMode, copyOpen, flexWinOpen,
  showAllOpen, lullPick, lullCopy` — never `arrangeMode`, which is `counts: 'no'` in `TRK_WINDOWS` (l.181) and so is not
  even reported (`onTrackerWindows` filters 'no'). No guard row has an `end` for it (only `lgedit`, `qedit`).
- `enterRoleView` (store.ts l.867): `pageUnit('own')` unchanged → no `enterSquadron`, so the Tracker does not leave the
  squadron (the only thing that ends the editor where pages move — `follow` → `leaveSquadron`). `switchRoleBody` touches
  nothing of the Tracker.
- An existing test PINS this: `msq-guard-doors-switch.test.tsx` l.380, "(pin, today's too) Saber on his own 142, Edit
  chart layout open and nothing moved … the switch leaves the editor open", expecting `editor: true`.
So the brief's "FIRST — is it already held?" will come out "not held"; the build is needed. (Its STOP branch is dead.)

## Findings

**F1 — tests 3–5 can pass without the editor ever being open (the kit's edit helper closes it).**
Place: the brief's "Tests" 3, 4, 5. `test-support/msq-guard-testkit.ts chartEdit()` (l.315) — and `newEvent()` in the
test file (l.118), which calls it — ends with `C.toggleArrange()`: the editor is CLOSED when it returns. Every B14/B15
test makes its unsaved edit this way. A builder who follows them gets: test 5 "Save → the editor closed" green before and
after, proving nothing — and Save is the one question path that really needs the new code (`persistSyl` does not leave
the editor; `discardChartEdits` already does). Failure: the build could ship with Save leaving the editor open in the
member view, tests green.
Fix to the brief: "For tests 3–5 open the editor again after the edit (`trkDo(() => C.toggleArrange())`) and assert the
premise `{ editor: true, dirty: true }` on the line before the press; tests 1–2 assert `{ editor: true, dirty: false }`
(as l.372 does). A test whose premise line is missing does not count."

**F2 — "1–5 failing first" is wrong; only 1, 2 and 5 fail on today's code.**
Place: "Tests … The patch method shows 1–5 failing first (or all passing — then the STOP above)."
Test 3 (Discard) passes today: `discardChartEdits()` already runs `if (arrangeMode && !keepEditor) toggleArrange()`
(core.js l.118). Test 4 (Stay) passes today by design. Failure: the builder sees a mixed result the brief says cannot
happen — and may bend 3 and 4 until they fail, or take the mix as "partly built" and stop.
Fix: "Expected on today's code: 1, 2, 5 fail; 3 and 4 pass (pins, marked `(pin, today's too)`). Any other pattern: stop
and report." Delete the "all passing → STOP" branch or keep it as a one-line fallback.

**F3 — the existing pin at l.380 contradicts test 1 and the brief does not name it.**
Place: "Tests … beside B14". `msq-guard-doors-switch.test.tsx` l.380–389 expects the editor OPEN after the very press
test 1 covers; it goes red with the build. Also stale after it: that file's header (l.11) and the comment above
`enterRoleView` in store.ts ("where the switch moves his own pages…").
Fix: "The pin at l.380 is the old behaviour: rewrite it as test 1 (D2827 B) — do not leave it, do not delete its premise.
Update the comment above `enterRoleView` and the test file's header line to say the editor closes on his own squadron
too (D2827 B)."

**F4 — a roll-call test pins the exact source line the close sits beside.**
Place: "The build" (no mention). `ui/msq-guard-rollcall.test.ts` l.909 (R5 a) holds, byte for byte,
`if (pageUnit('own', iso) !== ownWas) { enterSquadron(UNIT, false, true); markEntryTried() }`. Adding `else …` on that
line, or reshaping it into a block, fails R5 with "no longer found" + "a door's caller the roll-call does not know".
Failure: a red the builder may "fix" by editing the roll-call list wrongly.
Fix: "Keep that line byte for byte; put the close on its own line after it (`else trackerEndArrange()` on the next line
keeps the pin). If the line must change, change the pinned string in `msq-guard-rollcall.test.ts` l.909 to match and say
so in the report."

**F5 — the place of the call is ambiguous; say `enterRoleView`, and say where it must NOT go.**
Place: "Called from the switch where it does not move his pages, after the Tracker's question (step 4) has passed".
The plan §9 says "in `enterRoleView`"; the brief dropped that. Read literally a builder may put it in
`afterSwitchAsk`/`closeThenSwitch` (before step 7's refusal — the editor would close and the switch then be refused by
"Not saved": something closed under a refusal), or in `switchRoleBody` — which `switchRoleViewRaw` also runs, breaking
the raw-switch tests that need the editor held open (`tracker/msq-night-press-held.test.tsx` l.119–137,
`msq-night-memberview`, `msq-trk-follows-pick`). Only `enterRoleView` knows whether his pages moved (`ownWas`).
Fix: "In `enterRoleView` only, after `switchRoleBody()` has returned true, on the branch where `pageUnit('own', iso) ===
ownWas`; before `notify()`. Never in `switchRoleBody`, `switchRoleViewRaw`, `refreshAccess`, `switchFrom` or
`afterSwitchAsk`. Nothing closes on a refused or stayed switch."

**F6 — `trackerEndArrange` must be said to drop nothing, and to be safe with moves still unsaved.**
Place: "wired in core.js to run exactly what '✓ Done editing chart' runs when nothing is unsaved".
"When nothing is unsaved" reads as a precondition the builder must enforce — the tempting way is `clearDirty()` or
`discardChartEdits()` first, which would DROP chart moves he never chose to drop (e.g. a job past its last question —
`addModule` after its name — landing its event in the same run). `toggleArrange()`'s leaving path itself keeps every
move and only rewrites the bar's words.
Fix: "`onTrackerEndArrange(() => { if (arrangeMode) toggleArrange() })` — that and nothing else: no `clearDirty`, no
`discardChartEdits`, no `loadCourse`, no save. If moves are somehow still unsaved it still only leaves the editor, the
moves kept and the bar saying they are unsaved (as Done does). role.js: no imports, try/catch 'never stops a door', a
no-op while the Tracker is not loaded — as `trackerCloseOpen`."

**F7 — missing case: the editor left open, then another page, then the badge.**
Place: "Tests" (absent). On another squadron the editor closes whichever page he presses from (the Tracker leaves the
squadron). A builder may gate the new close on the Tracker page being shown; then "Edit chart layout" open → Inputs →
badge leaves it open on his own squadron — not "as on another". (`toggleArrange` is safe off-page: its DOM reads are
guarded, and `discardChartEdits` / the midnight band already call it there.)
Fix: add test 6 — "editor open, nothing moved, `setPage('inputs')`, the badge → the member view, `C.arrangeMode` false";
and one line in the build: "whatever page he is on; no page test."

**F8 — missing pins: 'Not saved' closes nothing; a Tracker window over the editor.**
Place: "Tests" (absent). Both pass today and after — they hold F5's placement.
Fix: add (7) "editor open, nothing moved, the saver made to fail (as B10/B12), the badge → the Retry note, the admin
view still, `C.arrangeMode` true"; (8) "editor open with an 'Add event' name box up (`void C.addModule('acad')`), nothing
unsaved, the badge → the box gone, no event added, the member view, the editor closed" (order: step 6's `trk` closer
first, then the editor at step 8).

**F9 (lower) — a press held on the chart at the switch slips an unsaved move past the question.**
Place: "The build". Where his pages move, `follow()` calls `cancelGestures()` first ("the press never happened",
core.js l.300–306). On his own squadron nothing does: a ball held by one finger while the switch is pressed (second
finger, or the keys) → the editor closes, the lift then runs `markDirty(); saveLayout()` (core.js l.3848, l.3920) → he
is in the member view with "unsaved flow edits" the question never asked about. Nothing is lost, but it is not "as on
another".
Fix: "Before `toggleArrange()`, `cancelGestures()` as `follow()` does (redraw if it returned true). This is the builder's
reading of 'as on another' — name it in the report; a comment stating it carries `READING D2827`." Or, if the host
prefers, leave it and file it — but decide it in the brief.

**F10 — the comment rule, made concrete.**
Place: "Off limits … A comment line … giving a reading without `READING D<n>`". "Both ways" is the planner's reading
(plan §13 R9); the new comments in store.ts, role.js and core.js will say it.
Fix: "Any comment saying the editor also closes on the way BACK to the admin view carries `READING D2827` on that same
line (as `state/acctlines.ts` l.62 does)."

## Checked and found sound
- Stay / Discard / Save order: the question is asked before anything closes; Stay returns false → nothing closed;
  Discard closes the editor itself; a Save that does not take keeps him there (`saveForQuestion`).
- Phone layout: no logic differs (the editor is module state; the badge and the ☰ line both reach `switchRoleView`);
  the Input window's chip goes through `enterRoleView` too.
- The Tracker's own store: `toggleArrange` writes nothing; `followIfHeld()` inside it is a no-op when not held.
- The smoke (`scripts/tracker/smoke.mjs`) never presses the badge or the ☰ switch — it should be unaffected.
- No other chat's file is needed: `store.ts`, `tracker/role.js`, `tracker/app/core.js`, the test file, and one string in
  `msq-guard-rollcall.test.ts` only if F4's line changes. `ui/guard.ts` is not needed (no new guard row; the roll-call's
  `counts: 'no'` list at l.623 stays).

## Verdict
Not built today; the design (the close inside `enterRoleView`, reusing `toggleArrange`) is right, but the brief is NOT
ready as written — fold in F1–F5 (must), F6–F8 (should), F9–F10 (decide), then it can go to the builder.
