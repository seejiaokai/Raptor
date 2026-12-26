## Blind read of fix rounds 2 and 3 (Fable) — the Leave War's Undo row landing

Read: `git diff 1299c61f2 ae65de20f` over `raptor-port/src`, `e2e`, `probes`; the code around it (`state/undo-wire.ts` `snapView` / `lwLandingOf` / `flyDateOf` / `loadContext`, `leavewar/ui/cellring.ts`, the two `Matrix.tsx` callers, `state/guard.ts`, `leavewar/ui/sheetask.ts`, `lwnav.ts`); D670, D672, D3413 full rows. No repo file changed (`git status` clean). No browser test and no full suite run. `src/leavewar/undoland.test.ts` run alone: 19 passed.

### Verdict by question

**1. Do R1–R4 and P13 close?**
- **R1 closes.** Pressed on the Leave War, a weekday rule now names no day (`flyDateOf(entry, true)` reads only `flyday:` rows), so no jump and no period switch, Undo and Redo alike. From another page a rule step never enters the war block (it lands on Inputs). Figures steps (`flyrun:`) always land on the war as before. Test is red without the fix (the ask's sequence and the period both change).
- **R2 closes.** The early return sits before `focusDay`, so nothing is left pending for the grid. Approvals' slim bar still counts as the grid, which is right. From another page the grid still comes forward. Test red without the fix.
- **R3 closes, by reading.** The foot panel is now measured against the changed cell, not the whole row. The unit test is red without the fix (its first case: a panel not at the foot used to add room). The browser test I could not run; its logic is sound and Astra's report gives 570 to 621 before.
- **R4 closes for the road round 1 added, not for the older one — finding 1 below.** The added tests are red without the fix (the period changes).
- **P13 closes.** See 3.

**2. Did the rounds break X1–X7?** Nothing found. X5 still switches when no form holds work (pinned by the "only Discard lets the period change" test). X6: a day's class and an absence still ask their day. Phone day panel: it spans the width, so it always overlaps the cell — unchanged behaviour.
- **R4's "leave the period alone":** the change is undone in the other period and the screen says only the usual "Undid: …" bubble; it does not say the change is in another period. That is the same as before round 1 (no ledger step switched the period then), so not a regression against what is live — but it is a choice his eye may want: one line for him, not a fault.

**3. Probes.** Only when a check starts changed: a fixed 0.9 s became a wait for `#vWeek .day`, eight places in six files. No expectation touched. A sign-in that never finishes now fails the probe outright instead of running on a half-ready page — stricter, not looser.

### Findings, ranked

**F1 (medium) — R4's harm still happens on the older road: Undo of a bid made in another period. PROVEN with a failing test.**
- **What a person does** (desktop 1536 at 125%, admin): on JAN–DEC 27 he places a bid on a man's day (11 Jan 2027). He picks JAN–DEC 26 in the Period picker. He drags along the Required row over 20–21 Jul, types 4, picks "From … on" (two boxes; the panel leaves the top bar working). He presses Undo.
- **What the screen does:** nothing is asked; the grid flips to JAN–DEC 27 with the Required panel still up holding 4 — July 2026's figures over the wrong year (Apply would write July 2026, out of sight). By the same road a day list holding an award edit is closed by the grid's own "war changed" effect (`Matrix.tsx` l.672), its words lost. Redo likewise.
- **The rule:** D3413 — an Undo or Redo that would close a form asks first; no press loses typed work without asking. It is exactly R4's case.
- **Cause:** `state/undo-wire.ts` `loadContext` — `else if (ctx.kind === 'war') selectWar(ctx.warId)`, unconditional, run before `snapView` (`undo/timeline.ts` `snap`). Any step holding an `lw.cell` record names its war (`undo/derive.ts` `warOf`). Round 2's guard is only in `snapView`. The roll's line for `undo-wire.ts` (rewritten this round, `msq-guard-discard-warswitch.test.tsx` ~l.609) says "must not" for both calls with the reason "Undo or Redo already asks for Selected days" — true for Selected days only (`ui/guard.ts` `stepAtRisk` asks only for `goesAt: 'restore'`).
- **Age:** this road predates round 1; rounds 2–3 did not cause it. It is R4's neighbour, left open, and the roll now vouches for it.
- **Fix (suggested):** either the same test as `snapView` in `loadContext` (only safe if a war's step can be restored with that war off screen — to check), or, closer to D3413's words, have `stepAtRisk` count every Leave War form that holds work when the step names a war other than the one on screen, so "Discard what you typed?" is asked first and Keep editing stops the step. The second touches the guard rail, so it may need his reading.
- **Failing test** (ran red: `expected ['y2027','4',2] to deeply equal ['y2026','4',2]`). In `src/ui/msq-guard-discard-warswitch.test.tsx`, inside the `G1-fix4 item 8` describe; give `typedReq` a second argument `pre?: () => Promise<void>` run right after `await goLeaveWar()`:
```ts
it('Undo of a bid made in another period leaves Required on its own year (D3413)', async () => {
  const { setCell } = await import('../leavewar/state/store')
  let ok = false
  await typedReq(true, async () => {
    await pickPeriod('y2027'); expect(war()).toBe('y2027')
    await doing(() => { ok = setCell(PID.ranger, '2027-01-11', 'LL') })
    await pickPeriod('y2026')
  })
  expect(ok, 'the bid written').toBe(true)
  expect(war()).toBe('y2026')
  await press($('#undoBtn'))
  expect([war(), num()?.value, warSheetCounts()[0]?.boxes]).toEqual(['y2026', '4', 2])
})
```
  My runnable copy (outside the repo): `D:/raptor-work/376-fix/fable-read2/r4road.test.tsx`, run from `raptor-port/` with `npx vitest run D:/raptor-work/376-fix/fable-read2/r4road.test.tsx --config D:/raptor-work/376-fix/fable-read2/vitest.scratch.config.mjs -t PROBE` (the "LL" case is the proof; the "FO" case in that file fails only because that code is refused on the day — ignore it). Output: `D:/raptor-work/376-fix/fable-read2/out1.txt`.

**No other finding.**

### Notes, not findings
- A form open but untouched (no box changed) does not hold the period: an untouched Required panel stays up over the other year after the switch. The Period picker already behaves this way below its two-box threshold (pinned "one box: switched quietly"), so I left it.
- `bringRowIntoView`: with a panel at the foot it now waits up to 4 s for the changed cell and then does nothing if the cell never draws. Every caller I traced draws the column first, so no live case found.
- Style, one line: the `export { lwPage } from './ui/lwnav'` re-export sits mid-file in `sync.ts`, far from the other exports; `undo-wire.ts` could import it from `lwnav` directly.
