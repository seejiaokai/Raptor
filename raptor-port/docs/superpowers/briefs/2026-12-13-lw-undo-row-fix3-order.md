# Work order — Astra, fix round 3 of the Leave War's Undo row landing (chat 376, 13 Dec 26)

GPT-6.3 Astra, round 3 under the Model B trial (his D3941, D3991 — this order is his word for it). You built rounds 1
and 2 (`1299c61f2`, `510aed0ef`). Same rules as round 2: this folder, branch `claude/msq-s1-guard-340`; commit nothing,
push nothing, touch no record file or anything under `docs/`; `npx tsc -b`; name every unit test file you run.

**The PC's checks lock: the host HOLDS it for you for this whole round** (taken by hand before you start, released by
the host when you end). So run browser tests and the probes gate DIRECTLY — do not call `gatelock.mjs` and do not
touch `C:\Users\User\.raptor-gates-lock`. One e2e file per command, `E2E_PORT=4376`.

## R3 — PROVEN by the host: fix it

Your round-2 test `e2e/leavewar.spec.ts` "Undo row beside a desktop day panel at the foot stays still (D672)" (~l.4928)
FAILS on `510aed0ef`: `scrollY` 570 before, 621 after — the row wholly on screen beside the panel moved. Cause (the
readers'): in `leavewar/ui/cellring.ts bringRowIntoView` the sideways-overlap test `panel.left < r.right && panel.right
> r.left` is always true for a grid row, which spans the table. Fix it (test the panel against the changed CELL's box,
or count the panel as the foot only on a phone where it is a foot sheet — your call, say which and why); keep X2's
phone test green (`-g "Undo row"` covers both).

## P13 — the cause is FOUND by the host: bring the probe up to date

`probes/adapted/audit-async.cjs` check 13 (~l.243) signs in and, as soon as `window.loadWeek` exists, runs
`loadWeek('04/01/2027'); go('editsched'); openScheduler(0)`. On this batch the sign-in is still finishing at that
moment — the screen reads "Signing in… Waiting for the last change on this page to save" (the batch's held sign-in,
his D3951, D3469 — built on purpose) — so the page buttons are not there and `go('editsched')` does nothing; with the
sign-in finished first, the same three calls open the board and `[data-nadd="0"]` shows (`%TEMP%/raptor376r2/` holds
your diagnostic and its two pictures). Fix the PROBE, not the app: after `waitForFunction(loadWeek)`, wait for the
signed-in app the way the project's own browser tests do (`#vWeek .day` is the "week is up" signal —
`raptor-port/CLAUDE.md` §Build & verify; or `#topnav [data-page="editsched"]` attached), with a comment naming the held
sign-in (D3951) as why. Check whether other checks in the same probe, or the other adapted probes, drive the app the
same way right after sign-in, and give them the same wait where they do. Change no check's expectation.

## Checks

- `npm run build`, then `node scripts/ci/probes-gate.mjs --port 4376` — every probe green.
- `E2E_PORT=4376 npx playwright test e2e/leavewar.spec.ts -g "Undo row|Undo and Redo bring the changed"` — all green.
- `npx vitest run src/leavewar/undoland.test.ts src/state/undo-wire.test.ts` and any unit test of a file you change;
  `npx tsc -b`; `npm run lint:changed`.
- Your last message: what you changed, R3 red before / green after, the probes gate's result, anything not done.
