# KR-6 — the builder's report (chat 301's fresh Opus builder, 6 Dec 26)

Brief: `2026-12-06-msq-s1-kr6-brief.md`, its closing section (F1–F10) winning. Branch `claude/msq-s1-guard-6ae5e1`, local,
nothing committed or pushed, the branch not switched, no stash.

## What was built — his D2827 B
"Edit chart layout" left open with nothing moved now closes at the member-view switch on his own squadron too (where the
switch does not move his pages), as it already did on another squadron. With moves unsaved the Tracker's question still
asks first; Stay leaves everything as it was; Discard or Save, then the switch, the editor closed.

## Files changed, and why
- `raptor-port/src/tracker/role.js` — the bridge: `onTrackerEndArrange` / `trackerEndArrange()`. No imports; try/catch
  "never stops a door"; a no-op while the Tracker is not loaded — the shape of `trackerCloseOpen`.
- `raptor-port/src/tracker/app/core.js` — imports `onTrackerEndArrange` and registers it, beside `onTrackerStay`:
  `if (!arrangeMode) return; if (cancelGestures()) renderBoard(); toggleArrange();` — `toggleArrange`'s own leaving path,
  the one "✓ Done editing chart" runs. Nothing else: no `clearDirty`, no `discardChartEdits`, no `loadCourse`, no save
  (F6). `cancelGestures()` first, redraw if it ended a press, as `follow()` does (F9, the host's decision).
- `raptor-port/src/state/store.ts` — `enterRoleView` only (F5): the pinned line kept byte for byte (F4), and on its own next
  line `else trackerEndArrange()`, before `notify()`. Reached only after `switchRoleBody()` returned true, so a Stay, a
  refusal ("Not saved") or a step-7 refusal never closes it. The import line gains `trackerEndArrange`. The comment above
  `enterRoleView` now says the editor closes on his own squadron too (F3), the "back" half tagged `READING D2827` (F10).
  `msq-guard-rollcall.test.ts` not touched — its R5 pin still matches.
- `raptor-port/src/ui/msq-guard-doors-switch.test.tsx` — the header (D2827 B added, the "back" half tagged), the old pin
  at B14's end ("…the switch leaves the editor open") rewritten as test 1, a pointer comment where it stood, and a new
  block `KR-6 — "Edit chart layout" left open closes at the view switch on his own squadron too (D2827 B)` holding tests
  1–8, each with its premise on the line before the press (F1).

No word on screen added or changed. No off-limits file touched.

## The tests — on the old code (patch method: tests written first, run before any app code changed) and on mine
All Saber, the master admin, on his own 142.

| # | Test | Old code | New code |
|---|---|---|---|
| 1 | editor open, nothing moved, badge → member view, editor closed, Tracker on 142 | FAIL (editor still open) | PASS |
| 2 | in the member view, editor open, nothing moved, badge back → admin view, editor closed (READING D2827) | FAIL | PASS |
| 3 | move unsaved, editor reopened, badge → question; Discard → member view, editor closed, move gone (pin) | PASS | PASS |
| 4 | move unsaved, badge → question; Stay → admin view, editor open, move kept (pin) | PASS | PASS |
| 5 | move unsaved, badge → question; Save → stored in 142, member view, editor closed | FAIL (editor still open) | PASS |
| 6 | editor open, nothing moved, then Inputs, badge → member view, editor closed | FAIL | PASS |
| 7 | editor open, saver made to fail, badge → the Retry note, admin view, editor still open (pin) | PASS | PASS |
| 8 | editor open with "Add event"'s name box up, badge → box gone, no event added, member view, editor closed | FAIL — on its LAST line only | PASS |

**The one difference from the brief's expected pattern (F2/F8, and the host's "1, 2, 5 (and 6) fail, the rest pass"):
test 8 failed on the old code.** Its first half — the box gone, no event added, the member view — held on the old code, as
F8 said; its last line, "the editor closed", is D2827 B's own assertion and cannot hold on the old code at home (the same
cause as 1, 2, 5, 6). F8 called the whole test a pin; that was not quite right. I did NOT stop for it, because the failure
is fully explained and on the same line as the others; I retitled test 8 "(D2827 B; the order)" with a comment saying which
half held before, and changed none of its assertions. Name it if you would rather I had stopped.

## The checks (from `raptor-port/`)
- Working set, old code first: `npx vitest run src/ui/msq-guard-doors-switch.test.tsx -t "KR-6"` — 5 failed, 3 passed, as
  above. New code: `npx vitest run msq-guard msq-trk msq-kr msq-night tracker --maxWorkers=4` — PASS, 66 files, 1,878
  passed, 9 todo.
- Under the checks lock (status free each time; each `gatelock.mjs exec`, released on exit):
  - the Tracker smoke, `npm run smoke:tracker` — PASS, 472 passed, 0 failed;
  - `npm run build` — PASS (only the usual large-chunk notice);
  - the full unit suite, `npx vitest run` (= `npm test`) — PASS, 1,292 files, 20,924 passed, 5 expected fail, 21 skipped,
    16 todo.
- `npm run lint:changed` — PASS, no new finding.
- `npm run docsize` — **FAIL, 4 problems, all one cause:** each `READING D2827` tag (store.ts, core.js, and the test file
  twice) needs D2827's full row to carry a `READING, OPEN` mark, and it carries none. The tags are what the brief asks
  (F9, F10). Adding the mark edits a ruling's full row (`.claude/decisions-full/people-accounts.md`, D2827) — a record, not
  a file this brief names — so I STOPPED there and left it to the host. The mark wanted, in the row's form, for example:
  `**READING, OPEN (6 Dec 26, not asked): (1) the editor also closes on the switch BACK to the admin view, both ways (the KR
  plan §13 R9); (2) a press still held on the chart at the switch ends first, the press never happened, as at a move
  (core.js onTrackerEndArrange — the builder's reading of "as on another").**` Once it is in, `npm run docsize` should pass
  (the other lines it prints — HANDOFF.md and OUTSTANDING.md over their tripwires — are notes, not failures, on a code
  change: D29). Its other remedy, rewording the comments without the tags, would go against F9 and F10.

## Readings (mine and the planner's — none is his rule)
- **Both ways** — the editor also closes on the switch back to the admin view (test 2). The planner's reading, the KR plan
  §13 R9; tagged `READING D2827` wherever a comment says it.
- **The held ball** — a press still held on the chart at the switch is ended first (`cancelGestures()`, redraw if it ended
  one), so its lift cannot add an unsaved move after the question was asked or skipped. The builder's reading of "as on
  another" (F9, decided by the host), tagged `READING D2827`. No test presses a held ball (none was asked); the code
  mirrors `follow()`'s two lines.
- **Mine:** "whatever page he is on" — no page test (F7, test 6); and the close runs on the switch made by the Input
  window's own chip too, since it reaches the same `enterRoleView` (no test presses it there; nothing in the brief asked).

## Open items
- The `READING, OPEN` mark on D2827's full row (above) — the host's; `npm run docsize` fails until then.
- Test 8's title differs from F8's "pin" (above).
- The host's own reads (Astra on an exported copy, a fresh blind Opus, a fresh blind Fable) and the look on a desktop and
  a phone — not mine.

Status: INCOMPLETE — built and green except `npm run docsize`, which waits on the D2827 reading mark (a record, the host's)
Changes: `src/tracker/role.js` (the bridge), `src/tracker/app/core.js` (its closer), `src/state/store.ts` (the call in
  enterRoleView, its comment), `src/ui/msq-guard-doors-switch.test.tsx` (tests 1–8, the old pin rewritten, the header)
Checks: working set PASS (old code: 1, 2, 5, 6, 8 FAIL; 3, 4, 7 PASS) · Tracker smoke PASS 472/0 · build PASS · full suite
  PASS 1,292 files · lint:changed PASS · docsize FAIL (the missing reading mark only) — all from `raptor-port/`
Open items: the D2827 reading mark; test 8's old-code result; the host's reads and look
Readings: "both ways" (the planner's, KR plan §13 R9) and the held press ended first (the builder's, F9) — both tagged
  READING D2827, neither yet marked open on D2827's row; whatever page he is on (F7); the chip's switch closes it too (mine)
