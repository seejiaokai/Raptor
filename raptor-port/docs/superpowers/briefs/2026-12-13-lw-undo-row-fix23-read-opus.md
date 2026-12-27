## Blind read of fix rounds 2 and 3 (`git diff 1299c61f2 ae65de20f`), Opus seat

I changed no repo file. My proof tests are outside the repo, in `C:/Users/User/AppData/Local/Temp/claude/s/391592383352/scratchpad/o3/`:
- `lc.test.tsx`, run with `cfg.mjs`, uses the msq world through the real Leave War page.
- `rl/rule.test.ts`, run with `rl/cfg.mjs`, uses the same set-up as `undoland.test.ts`.

I ran no browser test and not the full suite. The round's own unit files are green: `undoland.test.ts` and `msq-guard-discard-warswitch.test.tsx`, 85 of 85.

### Findings, ranked

**F1 (medium): R4 and R2 do not close for the most common war step, a bid. The older period switch in `loadContext` still drops or misplaces typed work, with nothing asked.**
- **Steps** (desktop or phone):
  1. Hunter, on the Leave War, picks JAN–DEC 27 and places LL on a man's 12 Jan 27.
  2. He picks JAN–DEC 26 again.
  3. He drags the Required row over 20–21 Jul, types 4 and ticks "From … on" (two boxes). Or he opens a bid window on 20 Jul and types remarks.
  4. He presses Undo.
- **What the screen does:**
  - No card appears.
  - The period switches to JAN–DEC 27.
  - The Required panel stays open with "4" over the wrong year. Measured: war y2027, panel open, count [2].
  - The bid window closes and its words are gone. Measured: war y2027, box gone.
  - With Balances up instead (R2's neighbour), Balances stays up but now shows JAN–DEC 27. Measured: balances, y2027.
- **The rule:**
  - The guard rail: no press loses typed work in an open form without asking first.
  - D3413: where the form stays open, nothing is asked, so the form must stay as it was.
  - The Balances rule kept in `snapView`'s own comment: pressed on the war while he reads Balances, nothing moves.
- **Cause:** `state/undo-wire.ts` `loadContext`. For `ctx.kind === 'war'` (every `lw.cell` step: a bid, a move, a decision) it calls `selectWar(ctx.warId)` in `undo/timeline.ts snap()`, before `snapView`. So R4's new check in `snapView` and R2's `lwPage()` check never see it.
  - The round's unit tests use `grantOil`. A ledger record carries no war context, so they never reach this path.
  - The roll-call row this round rewrote (`state/undo-wire.ts`, n: 2, "must not") gives as its reason that "Undo or Redo already asks for Selected days". That is not true for the Required panel or a bid window, as shown above.
- **Fix (pick one):**
  - (a) Make the Undo's own ask treat a step whose war is not the one on screen like the Period picker. In `ui/guard.ts stepAtRisk`, when a `kind: 'war'` context differs from `rawState().currentId`, every counted `lwsheet` form is at risk. Keep editing: no step. Discard: close the sheets as `askWarSwitch` does, then switch. With Balances or Approvals up, switch back after the restore, or restore without loading, if the war store can write a war that is not loaded.
  - (b) At the least, apply the same check `snapView` now uses before the `selectWar` in `loadContext`, and refuse the step with a plain line while such a form holds work.
- **Failing tests:** `lc.test.tsx`, all three red on `ae65de20f`.
  ```tsx
  await app('hunter'); await goLeaveWar(); await pickPeriod('y2027')
  const pid = man('2027-01-12')
  await doing(() => { expect(setCell(pid, '2027-01-12', 'LL')).toBe(true) })
  await pickPeriod('y2026')
  await typedReq()                        // the round's own helper: 4, "From … on"
  await press($('#undoBtn'))
  expect([war(), num()?.value]).toEqual(['y2026', '4'])   // received ['y2027', '4'], no card
  // bid window variant:  expect([war(), box()?.value]).toEqual(['y2026','Family trip'])  // received ['y2027', undefined]
  // Balances variant:    expect([lwPage(), war()]).toEqual(['balances','y2026'])        // received ['balances','y2027']
  ```
  This switch is older than round 1, but it is R4's and R2's harm through their next-door path, and this round's roll-call row now approves it.

**F2 (low–medium; needs the host's reading): R4 now leaves a change in another period undone off screen, with only "Undid: Hunter's OIL award" said.**
- **Steps:**
  1. The award is dated 11 Jan 27, and JAN–DEC 26 is in front.
  2. A bid window (or Required, Manning, a day list…) holds words.
  3. He presses Undo.
- **What the screen does:** the award goes, the period stays, and the grid is not asked. After round 1 it was shown, at the cost of the form. The bubble (`undo/describe.ts bubbleText`) gives the step's label, with no date and no period, so he cannot tell where the change went.
- **The rule:** D672 says the screen moves to the change when it is out of view. D3413 says a form that stays open is not asked about. R4 met the second by giving up the first, silently.
- **Fix:** ask the way the Period picker does (`askWarSwitch` with `['lwsheet']`, its threshold of two boxes). Keep editing: nothing is undone. Discard: switch and show the change. Or, at the least, add the period to the bubble ("— in JAN – DEC 27").
- **Proof:** the round's own `it.each(sheets)` test pins the current behaviour (`war()` stays y2026 while `hasAward()` flips).

**F3 (low): R1's neighbour. A weekday rule whose days are all off screen now asks nothing.**
- **Steps:**
  1. "Every Thursday is night, 5 Nov – 26 Nov 26" is set.
  2. On the war he looks at March 26.
  3. He presses Undo or Redo.
- **What the screen does:** nothing moves, and the change undone is out of view. This is the behaviour from before round 1, not new breakage. The same happens for an open-ended rule starting in a later period.
- **Cause:** `undo-wire.ts snapView` now calls `flyDateOf(entry, true)`, which drops every `flyrule:` step on the war.
- **Fix:** for a rule step pressed on the war, ask nothing when any covered weekday (between `from` and `until`) is inside the drawn view. Otherwise ask softly for its first covered day.
- **Failing test** (`rl/rule.test.ts`, red on `ae65de20f`):
  ```ts
  setPage('leavewar')
  expect(setFlyRule({ wd: 4, cls: 'night', from: '2026-11-05', until: '2026-11-26' }).ok).toBe(true)
  focusDay('2026-03-05')
  expect(globalUndo().ok).toBe(true)
  expect(ask()).toMatchObject({ date: '2026-11-05', soft: true })   // received 2026-03-05, soft false, seq unchanged
  ```

**F4 (low): P13's neighbour was not brought up to date.**
- `probes/perf-port.cjs` `boot` (about line 87) still does `waitForTimeout(900)` and then `go('editsched')`. That is the same pattern P13 found, and it runs in the same probes gate (`scripts/ci/probes-gate.mjs`).
- Under the held sign-in (D3951), `go` can do nothing, and the speed check would time the hidden edit week rather than the open one.
- `perf-verdicts.cjs` catches a surface that is missing or empty, but not one that is drawn and hidden.
- **Fix:** the same `waitForSelector('#vWeek .day', { state: 'attached' })` after the submit.

### The three questions
1. **Close?**
   - **R1:** closes for its case: both sizes, Undo and Redo, and the period variant. The test fails without the fix by reading (the old code asked for 7 Jan and switched to y2026). Neighbour: F3.
   - **R2:** closes for page-context steps (award, approved leave). Not for war-context steps: F1.
   - **R3:** closes. The panel is now tested against the changed cell, not the table-wide row, and the foot padding is added only when the panel was counted. The unit test fails on the old code (cases 1 and 2 got padding). The browser test fails on the old code by reading; I did not run it. The phone (X2) is unaffected, because the panel is full width.
   - **R4:** closes for `snapView`'s switch: all 12 sheets plus Required, and Selected days still asks. The tests fail without it, because the old `selectWar` flips `war()`. Not for `loadContext`'s switch: F1.
   - **P13:** closes for the six adapted probes; perf-port is F4.
2. **Broke X1–X7?** Nothing found.
   - X5 holds when nothing stands in the way.
   - X6 still asks for a day's class (`flyday:` is kept when only days are asked for) and for an absence filed on Inputs.
   - X2 now also waits for the changed cell when a panel rests at the foot. The cell is drawn after the jump, so this is harmless.
   - R4's "leave the period alone" does leave the change out of view with only the bare label said: F2.
3. **Probes:** only the start changed. `#vWeek .day` exists only after the session is set (`ui/App.tsx` renders `Shell` only with `SESSION`), so it is a true signed-in signal. Every `T(...)` expectation is unchanged. A missing signal times out red rather than passing.

Tidiness (one line): the rewritten roll-call row's reason ("Undo or Redo already asks for Selected days") reads as covering `loadContext`, which F1 shows it does not.
