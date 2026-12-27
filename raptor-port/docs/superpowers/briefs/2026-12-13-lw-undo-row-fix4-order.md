# Work order — Astra, fix round 4 of the Leave War's Undo row landing (chat 376, 13 Dec 26)

GPT-6.3 Astra, round 4 under the Model B trial (his D3941, D3991 — this order is his word for it). Rounds 1–3 are yours
(`1299c61f2`, `510aed0ef`, `ae65de20f`). Same rules: this folder, branch `claude/msq-s1-guard-340`; commit nothing,
push nothing, touch no record file or anything under `docs/`; `npx tsc -b`; name every unit test file you run. **The
host HOLDS the PC's checks lock for you this round** — run browser tests directly, never call `gatelock.mjs`, never
touch `C:\Users\User\.raptor-gates-lock`; one e2e file per command, `E2E_PORT=4376`.

## L1 — R4's harm on the Undo's OLDER period switch (two blind readers, independently; REPRODUCED by the host)

Round 2 (R4) stopped `snapView`'s period switch while a Leave War form that stays open holds typed work, and R2 stopped
it under Balances / Approvals. But `state/undo-wire.ts loadContext` — `else if (ctx.kind === 'war') selectWar(ctx.warId)`,
run by `undo/timeline.ts snap()` BEFORE `snapView` — still switches the period for every step that names its war
(`undo/derive.ts warOf`: any `lw.cell` / `lw.war` record — a bid, a holiday, an event, a Required figure…). So: on
JAN–DEC 27 place a bid on 11 Jan 2027; pick JAN–DEC 26; drag the Required row over 20–21 Jul, type 4, "From … on" (two
boxes); press Undo → the period flips to 2027 under the open panel, which still holds July 2026's 4 (Apply would write
July 2026 out of sight); a day list holding an award edit is closed by the grid's "war changed" effect and its words
lost. Under Balances / Approvals the period flips the same way. This is his D3413 (no press loses or mislays typed
work in an open form without asking first) and the kept line "Pressed on the Leave War while he reads Balances,
nothing moves". The road is older than round 1, but round 2 rewrote the roll's reason to vouch for both calls ("Undo
or Redo already asks for Selected days"), true for Selected days only.

**The failing test** (the standing Fable reader's, reproduced red by the host — `expected ['y2027','4',2] to deeply
equal ['y2026','4',2]`): `D:/raptor-work/376-fix/fable-read2/r4road.test.tsx`, its "LL" case (its "FO" case fails only
because that code is refused on that day — ignore it). Put the LL case into `src/ui/msq-guard-discard-warswitch.test.tsx`
inside the `G1-fix4 item 8` describe, as the reader wrote it (`typedReq` gains a second argument `pre?: () =>
Promise<void>` run right after `await goLeaveWar()`); add the same for a holiday and for Balances up (no form) — the
Opus-seat reader's planted-form cases are in `C:/Users/User/AppData/Local/Temp/claude/s/391592383352/scratchpad/rd2/a.test.ts` if it exists.

**First find out** whether a war's step (`lw.cell`, `lw.war` writes — a bid, a holiday) restores correctly with that war
NOT in front (round 2 showed it for an award, which names no war). Then fix, red first:
- if it restores correctly off screen: give `loadContext`'s war branch the same two conditions as `snapView` — no
  switch when pressed on the Leave War with `lwPage() !== 'grid'`, nor while a counted war form holds work the restore
  does not close — one shared helper both calls use;
- if it does NOT: route the step through the guard's ask instead (`ui/guard.ts stepAtRisk` counting every war form
  that holds work when the step names a war other than the one in front, so "Discard what you typed?" comes first and
  Keep editing stops the step) — and say so plainly in your last message, since that changes what the guard rail asks.
Then make the roll's reason for `state/undo-wire.ts` true for both calls. Keep `msq-guard-discard-warswitch.test.tsx`,
`msq-guard-rollcall.test.ts`, `msq-guard-discard-undo-war.test.tsx`, `undoland.test.ts`, `undo-wire.test.ts` green.

**F4 — the speed check's own sign-in (the Opus reader):** `probes/perf-port.cjs` `boot` (~l.87) still waits a fixed
`waitForTimeout(900)` then `go('editsched')` — the same pattern P13 found; under the held sign-in it may time a hidden
week. Give it round 3's wait (`#vWeek .day` attached) and run the probes gate (`npm run build`, then
`node scripts/ci/probes-gate.mjs --port 4376`) — all green.

**NOT this round (parked for him or filed):** an Undo whose change is in another period, left off screen with only
"Undid: …" said, versus asking first like the Period picker (a reading for his call); a weekday rule whose days are all
off screen asking nothing (as before round 1). Do not change either.

**Also, small:** import `lwPage` in `undo-wire.ts` from `leavewar/ui/lwnav` directly and drop the mid-file re-export
round 2 added to `leavewar/sync.ts`, if nothing else uses it.

## Checks
- The five unit files above and any of a file you change; `npx tsc -b`; `npm run lint:changed`.
- `E2E_PORT=4376 npx playwright test e2e/leavewar.spec.ts -g "Undo row|Undo and Redo bring the changed"`.
- Your last message: what you changed, which way you fixed L1 and why, each test red before / green after.
