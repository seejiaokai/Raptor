# Section 1 (the guard rail), step KR-6 — the Tracker's "Edit chart layout" closes at the view switch on his own squadron too (his D2827 B) (chat 301, 6 Dec 26)

**Status: a draft by chat 301 (Opus 5.5).** A fresh Fable checks it before any builder starts (his D3350); its findings
are folded in under a closing section that wins over anything above.

**You are a fresh Opus builder.** Working copy `C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e`,
local branch `claude/msq-s1-guard-6ae5e1` (no upstream), at `f165b271c` or later (later commits carry only records).
Build **KR-6**, red first. Commit nothing, push nothing, never switch the branch, never `git stash` (the patch method:
`git diff > file`, `git apply -R`, run, `git apply`). Report to
`raptor-port/docs/superpowers/briefs/2026-12-06-msq-s1-kr6-report.md`, and give it as your final reply.
`raptor-port/node_modules` is a junction to the main folder's: never delete through it. Edit with the Edit tool, never
`sed -i`.

## What he ruled — D2827 B (27 Nov 26, "as recommended", question 24)
"Edit chart layout" left open, nothing moved, closes at the member-view switch on his own squadron too, as on another.
(D2827 A, the Tracker's question's words on the way back, is built — B15; nothing to build.) Open the full row:
`grep -h '^| D2827 |' .claude/decisions-full/*.md`. The area: `.claude/rules/decisions/people-accounts.md` (search
D2827, D2627 A20, D2654 E3, D2403) and the Tracker's page `.claude/rules/decisions/tracker.md`.

## What to read first
- The plan `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` §9 (KR-6's lines) and §5's
  view-switch rows; §11's KR-6 row.
- `src/state/store.ts` — `enterRoleView` (l.~867) and the long comment above `switchRoleView` (the door's eight steps);
  where the switch MOVES his pages (a Plan holder or master admin with another squadron in view) the entry already
  closes an open editor with nothing unsaved (`enterSquadron(…, byPick)`, his D2654 E3); where it does NOT move them
  (his own squadron in view) nothing closes it today — that is the gap D2827 B closes.
- `src/tracker/role.js` (the bridge: `trackerSwitchAskAtDoor`, `trackerCloseOpen`, `trackerWindowsOpen`),
  `src/tracker/app/core.js` (`toggleArrange` l.~6816; l.~118 shows `if (arrangeMode && !keepEditor) toggleArrange()`),
  `src/tracker/components/Header.jsx` l.~279 (the button).
- The tests beside it: `src/ui/msq-guard-doors-switch.test.tsx` §B14/B15 (l.~313).

## FIRST — is it already held? (KR-3 converted the switch: its step 6 closes "what is open" by `closeOpen`)
Before writing code, write the plan's tests (below) and run them on today's code. If the editor already closes at the
switch on his own squadron with nothing moved (because the Tracker's chart editor is already a row `closeOpen` closes),
D2827 B is already built: keep the tests as pins (green, each naming D2827 B), change no app code, and say so in the
report — STOP there. Only if they fail, build as below.

## The build (only if the tests fail on today's code) — the plan's §9
- A new `trackerEndArrange()` in `tracker/role.js` (the bridge), wired in `core.js` to run exactly what "✓ Done editing
  chart" runs when nothing is unsaved (no save, nothing moved, the editor closed). Never a second way of leaving the
  editor: reuse `toggleArrange`'s own leaving path.
- Called from the switch where it does not move his pages, after the Tracker's question (step 4) has passed — so with
  moves unsaved the question still asks first (D2627 A20), Discard or Save then closing the editor; Stay leaves all as it
  was. **Both ways** (to the member view and back) — the planner's reading in §9, not his rule: name it in the report.
- Nothing else changes: the pick, the bell, the page door, Undo; the words on screen; the Tracker's question.

## Tests, red first (beside B14 in `msq-guard-doors-switch.test.tsx`), each naming D2827 B
1. At home (his own squadron in view), the editor open, nothing moved → the badge to the member view → the editor closed.
2. Back to the admin view with the editor open again, nothing moved → closed.
3. A move unsaved → the badge → the Tracker's question; Discard them → switched, the editor closed, the move gone.
4. A move unsaved → the question → Stay → nothing switched, the editor still open, the move still there.
5. Save them → saved, switched, the editor closed.
The patch method shows 1–5 failing first (or all passing — then the STOP above).

## Off limits — stop and report if one seems to need a change
- `undo/timeline.ts`, `src/engine/`, `ui/guardnote.ts`, `ui/guard.ts`'s Part B (KR-5's brief), the bell chat's files
  (`state/perms.ts`, `ui/DisplayPanel.tsx`, `state/displaycolours.ts`, `state/sqncolour.ts`, `ui/topbits.tsx`,
  `ui/AdminPage.tsx`, `ui/icons.tsx`, `storage/keyowner.ts`, `storage/tables.ts`). No word on screen added or changed.
- A comment line under `raptor-port/src` giving a reading without `READING D<n>` fails `npm run docsize`.

## Checks (from `raptor-port/`, by its full path inside each command)
- While building: `msq-guard msq-trk msq-kr msq-night tracker` with `--maxWorkers=4`, old code first.
- Under the checks lock (`node scripts/gatelock.mjs status`; held → NOT RUN, never wait in a loop): **the Tracker smoke**
  `node scripts/gatelock.mjs exec "301-guard — KR-6 smoke" -- npm run smoke:tracker`; then `npm run build` and the full
  unit suite the same way (output to a scratchpad file under `C:/Users/User/AppData/Local/Temp/claude/s/709941647870/scratchpad/`).
- `npm run lint:changed` (name any finding); `npm run docsize`.

## After the build (the host's)
Its own code read (plan §9, "Astra 10"): Astra on an exported copy, a fresh blind Opus, a fresh blind Fable (his D2440
standing call for this build). The look: the Tracker on a desktop and a phone, the editor open, the badge pressed.
