# Work order — Astra, fix round 2 of the Leave War's Undo row landing (chat 376, 13 Dec 26)

You are GPT-6.3 Astra, building fix round 2 under the Model B trial (his D3941, D3991 — this order is his word for this
build, the agent's reading in `raptor-port/docs/codex-guide.md` §When you build). You built round 1 (`1299c61f2`).
Three blind readers (a fresh Opus, two fresh Fables) read it; the host reproduced R1 and R2 below with failing tests.

## Where and how — as round 1

- This folder, branch `claude/msq-s1-guard-340`. **Commit nothing, push nothing, touch no record file** (`HANDOFF.md`,
  `OUTSTANDING*.md`, `DECISIONS*`, rulings pages, the skill log, the evidence sheet, anything under `docs/`).
- From `raptor-port/`. Type-check with `npx tsc -b` (never `--noEmit`). Name every unit test file you run
  (`npx vitest run <files>`) — a run with no file named counts as a full run and a guard refuses it.
- **Browser tests share his PC.** One e2e file per command, `E2E_PORT=4376`. Before each browser run, wait with this
  command and nothing of your own (it waits for the PC's checks lock, takes it, runs your one command, always
  releases it — fail-closed):
  `node scripts/gatelock.mjs exec "claude/msq-s1-guard-340 — Astra fix round 2 browser test" -- npx playwright test e2e/leavewar.spec.ts -g "<title>"`
  (set `E2E_PORT=4376` in front of `node`). Never check the lock folder by hand.
- House style: `raptor-port/CLAUDE.md` §Coding conventions. **Comments say WHY, in the file's own fuller style** —
  the readers noted round 1 cut the dated "why" comments on the approved-leave landing in `state/undo-wire.ts`
  (which read and which ruling set each case: walker C of [LW-RETURN-KEEPS-SEARCH], chat 358's fresh Opus read, D670,
  D672). Put that reasoning back beside the code it explains, shortened only where the code changed.
- Your last message: what you changed, file by file; each test red before, green after; what you could not do.

## Fix, red first

**R1 — a weekday's rule, undone or redone on the Leave War, jumps the grid and can switch the period (all three
readers; reproduced).** Round 1's X6 branch in `snapView` (`from === 'leavewar' && land.also.includes('leavewar')`)
takes every flying-plan step; `flyDateOf` gives a `flyrule:` step its `from` date, so the grid jumps to the rule's first
day and X5's `warHolding` / `selectWar` switches the period to it — though every day the rule colours on screen was the
change, and before round 1 nothing moved (D672: a change in view does not move the screen; D670 (2) names "a day's
class", one day). Fix: in that branch, ask a day only for a single day's class (`flyday:`); a `flyrule:` step asks
nothing and switches no period, as before round 1. Also look at a step setting several days' classes at once: it lands
on the earliest day only — if that is out of view while a later changed day is in view, it should not move; fix it if
it is a small change in the same function, otherwise say so and leave it. Tests: the readers' (below), into
`src/leavewar/undoland.test.ts`.

**R2 — X5's period switch fires while Balances or Approvals stands in the grid's place (all three readers;
reproduced).** `snapView` calls `selectWar` whatever page of the war is showing; the code's own kept comment says
"Pressed on the Leave War while he reads Balances, nothing moves (the Balances builder's 4)", and the grid drops the
soft ask while `lwPage() !== 'grid'`. Fix: switch the period only when `from !== 'leavewar'` (the grid is then brought
forward) or `lwPage() === 'grid'`. Test: the readers' (below).

**R3 — desktop: a day panel dragged to the screen's foot counts as the foot for every row (two readers; NOT yet
proven).** In `leavewar/ui/cellring.ts bringRowIntoView`, the sideways-overlap test (`panel.left < r.right &&
panel.right > r.left`) is always true for a grid row, which spans the whole table; the board's test it was copied
from measures one box. First prove it in the browser (desktop project): the day panel dragged to the foot-right, a
man's row wholly on screen at the panel's height, his changed cell clear of the panel, Undo — `scrollY` before and
after should be equal. If it moves, fix (count the panel against the changed cell's box, or only on a phone where the
panel is a foot sheet — your call, say which and why) and keep the test; if it does not move, say so and change
nothing.

**R4 — round 1's new period switch is not on the guard rail's roll (pull request 826's run, RED).**
`src/ui/msq-guard-discard-warswitch.test.tsx` "every file calling selectWar( is on the roll, with as many calls as its
cell names" fails: `state/undo-wire.ts` now has 2 `selectWar(` calls, the roll (that test file, ~l.497) names 1, with
the reason "an Undo or Redo of a war's step: the Undo's own ask has already asked about the panel (G1-4 — ui/guard.ts
stepAtRisk, the panel's goesAt 'restore')". The guard rail (his D3413 and the G1 rulings in
`.claude/rules/decisions/people-accounts.md`) says no press loses what someone has typed in an open form without
asking first. `stepAtRisk` asks before an Undo only about a Leave War sheet whose `goesAt` is `'restore'`; a war sheet
or panel meant to STAY open across an Undo is not asked about — and round 1's switch now changes the period under it.
**Prove it first, red:** for each Leave War form the guard counts (`state/guard.ts` GUARD_ROWS — the war's sheets, the
panel for picked days, the new-period window, any other), open it with typed work on one period, make an award or
approved leave in another period, pick the first period again, Undo: is the typed work lost, or does the form now
stand on the wrong period? **If any is:** the switch must not lose it — either skip the period switch while such a
form is open (the change then lands as before round 1, on the period in front) or route it through the guard's ask;
pick the one that matches how the war's other switches behave (`leavewar/ui/sheetask.ts askWarSwitch`) and say why.
**If none is:** say so with the tests that show it. Either way update the roll's entry for `state/undo-wire.ts` to the
true count with a reason that names both calls, and keep `msq-guard-discard-warswitch.test.tsx` and
`src/ui/msq-guard-rollcall.test.ts` green (run both). Never weaken the roll test itself.

**P13 — the probes gate is red on this batch (pull request 826's run; reproduced by the host, `npm run build` then
`node scripts/ci/probes-gate.mjs --port 4376`: "audit-async FAILED").** `probes/adapted/audit-async.cjs` check 13
(~l.243) signs in as `ad`/`a`, runs `loadWeek('04/01/2027'); go('editsched'); openScheduler(0)` and waits 15 s for
`#sbBoard [data-nadd="0"]` (the board's add-a-note control for day 0) — it never shows. The gate is new from `main`
([CHECKS-ON-GITHUB], 12 Dec 26) and this is its first run on the multi-squadron batch; on `main` it passes. **Find the
cause first, in a browser** (a short Playwright script of your own, outside the repo, on port 4377, against the build
in `dist/`): what the screen shows instead — a guard-rail question, another squadron or period in view, the board not
opening for that week, the control renamed or moved by the batch. Then: if the APP is wrong (a press that should open
the board does not), fix it red first; if the PROBE is out of date (the batch changed the control or the road to it
on purpose, by a ruling), bring the probe up to date — its check re-read against the rulings, never just loosened —
and say which ruling. Then run the whole gate again through the lock:
`node scripts/gatelock.mjs exec "claude/msq-s1-guard-340 — Astra P13" -- bash -c "npm run build && node scripts/ci/probes-gate.mjs --port 4376"` — all probes green.

**Tidiness, in passing (one line each, no more):** the end-of-grid room is added whenever a `.lwday` exists — add it
only when the panel was counted as the foot.

## The readers' failing tests (reproduced red on `1299c61f2` by the host)

The host's copies: `D:/raptor-work/376-fix/repro-tests/rule.test.ts` and `bal.test.ts` (written for a scratch config;
move their cases into `src/leavewar/undoland.test.ts`, keeping the file's own setup, and keep their expectations).

## Checks

- `npx vitest run src/leavewar/undoland.test.ts src/state/undo-wire.test.ts src/ui/boardland.test.ts` and any test file
  of a file you change.
- `npx tsc -b`.
- The browser tests of round 1 again, through the lock command above: `-g "Undo row"` and `-g "Undo and Redo bring the
  changed"` on `e2e/leavewar.spec.ts`, plus R3's case.
- `npm run lint:changed`.
