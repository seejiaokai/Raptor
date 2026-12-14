## Blind read of fix rounds 2 and 3 — the Leave War's Undo row landing (`1299c61f2..ae65de20f`)

**One finding (ranked 1). Everything else asked closes; two low notes at the end.** No repo file changed; my test sits outside the repo.

---

### Finding 1 — R4 and R2 close only for round 1's switch; the Undo's OTHER period switch still changes the period under an open form, and under Balances / Approvals (reproduced, 3 failing tests)

**Scope honesty first:** this switch is older than round 1 (`loadContext`), so rounds 2–3 did not cause it. But it is the same harm the R4 test proved real for 13 forms, by the neighbouring kind of step, and round 2 rewrote the roll's reason for it — a reason that does not hold.

**What a person does** (desktop 1536 at 125%, or phone 402; an admin on the Leave War):
1. With JAN–DEC 27 in front, place a bid (or add a holiday, an event, a Required figure — anything saved in the period's own record) on a day in January 2027.
2. Pick JAN–DEC 26 at the Period picker.
3. Pick days in July and open the Required panel; type a figure and choose "From … on" (two boxes). The panel is not modal, so the top bar's Undo is reachable.
4. Press Undo (Redo the same).

**What the screen does:** the period flips to JAN–DEC 27 under the open panel, nothing asked — the exact state round 2's own comment describes ("Required kept July's figures over the wrong year"). The same press made while Balances or Approvals stands in the grid's place flips the period under that page too (R2's harm).

**What the rule says:** D3413 — no press loses or mislays typed work in an open form without asking first; and the code's own kept line, "Pressed on the Leave War while he reads Balances, nothing moves".

**Cause:** `raptor-port/src/state/undo-wire.ts` `loadContext` — `else if (ctx.kind === 'war') { selectWar(ctx.warId) }`, run by `undo/timeline.ts` `snap()` before `snapView`. Every step touching `lw.cell` or `lw.war` carries a war context (`undo/derive.ts` `warOf`). Round 2's guard (`warSheetCounts().some(...)`) and R2's `lwPage() !== 'grid'` return sit only in `snapView`, which awards and approved leave reach (the ledger and inputs name no war) — which is why every round-2 test uses an award (`grantOil`) and passes. The roll entry in `src/ui/msq-guard-discard-warswitch.test.tsx` now reads "loadContext loads a war named by the step … Undo or Redo already asks for Selected days" with cell "must not": true for Selected days only; any form that stays open is not asked about.

**Fix:** give `loadContext`'s war branch the same two conditions as `snapView` — skip `selectWar` when pressed on the Leave War with `lwPage() !== 'grid'`, or when a counted war form holds work that the restore does not close (best as one shared helper both calls use). The restore itself does not need the period in front (the award test shows a step going through with the period left alone) — but confirm that for `lw.cell` / `lw.war` writes before relying on it; if the write does need the war loaded, route through the guard's ask instead. Then correct the roll's reason.

**Failing test** — `C:/Users/User/AppData/Local/Temp/claude/s/391592383352/scratchpad/rd2/a.test.ts`, run from `raptor-port/` with
`npx vitest run --config "C:/Users/User/AppData/Local/Temp/claude/s/391592383352/scratchpad/rd2/vitest.config.mts" a.test.ts`
Result: 3 failed, 1 passed (the control). Setup is `undoland.test.ts`'s own; a form is planted with `setWarSheetsProbe(() => [{ showOnly:false, close(){}, count: () => ({ boxes: 2 }) }])` (the Required panel's shape: a count, no `goesAt`). Core of each case:

```ts
function twoPeriods() { setPage('leavewar'); const first = getState().currentId
  createWar('Next', '2031-01-01', '2031-12-31')
  const next = getState().wars.find(w => w.period.name === 'Next')!.period.id
  return { first, next, pid: getState().people[0].id } }

// PASSES — round 2's case (control)
it('an award in the other period: the period stays', () => { const { first, pid } = twoPeriods(); selectWar(first)
  expect(grantOil([pid], 1, '2031-02-10', 'walk')).toBeNull()
  for (const step of [globalUndo, globalRedo]) { expect(step().ok).toBe(true); expect(getState().currentId).toBe(first) } })

// FAILS — expected 'y2026', received 'war-2031-01-01-2031-12-31'
it('a BID in the other period: the period stays under the open form', () => { const { first, next, pid } = twoPeriods()
  selectWar(next); expect(setCell(pid, '2031-02-10', 'LL')).toBe(true); selectWar(first)
  for (const step of [globalUndo, globalRedo]) { expect(step().ok).toBe(true); expect(getState().currentId).toBe(first) } })

// FAILS the same — holidayAdd('2031-02-10', 'Day') in place of setCell

// FAILS the same — no form planted, setBalancesUp(true) before Undo; lwPage() stays 'balances' but the period flips
```

---

### The questions

**1. Do R1–R4 and P13 close?**
- **R1 — closes.** `flyDateOf(entry, land.primary !== 'leavewar')`: a weekday rule pressed on the war names no day, so no jump and no period switch, Undo and Redo, either period in front. A Required figure that runs (its landing is the Leave War) still lands on its date; a single day's class still asks its day. From another page a rule still lands on Inputs as before. Test reproduced red by the host on `1299c61f2`.
- **R2 — closes for `snapView`'s switch** (early return when pressed on the war with Balances or Approvals' page up; Approvals' slim bar counts as the grid; from another page the grid still comes forward). No row ask is left dangling — `focusDay` is not called at all. **Not closed for the older switch — Finding 1.**
- **R3 — closes.** The panel is counted against the changed cell's box, not the row. The cell is a `td` inside the row's `tr` (`MatrixRows.tsx`), so the lookup is sound. A phone's foot sheet spans the cell's column, so X2 is kept. End-of-grid room is now added only when the panel was counted.
- **R4 — closes for the award / approved-leave road** it was written for, all 14 forms. The guard is stricter than the Period picker's (one box is enough, where the picker asks at two) — safe side. A form with nothing typed still lets the period change; the grid then closes the bid window and event sheet with nothing lost. **Not closed for bids, holidays, events, Required figures — Finding 1.**
- **P13 — closes.** Same wait the project's browser tests use (`e2e/app.ts`).
- **Tests red without their fix:** R1, R2 (host), R3 (host: 570 → 621), R4 (13 + the roll count) — yes. I did not re-run the browser ones.

**2. Anything broken from rounds 1 or earlier?** No. X1 (note), X2, X3, X4 untouched in substance; X5 still switches when nothing stands in the way (and now after `showWarGrid`, harmless); X6 a day's class and an absence still ask their day (`lwLandingOf` changed in comments only); X7 untouched.
**R4's "leave the period alone":** yes, the change is then undone out of view and the grid shows nothing of it — it cannot, the period is not in front. It is not silent: the "Undid: …" note still appears. This is what happened before round 1 for every such step, so nothing that worked before round 1 is lost; it is narrower than round 1's X5 only while a form holds work. I do not rank it a finding.

**3. The probes.** Only when they start. Seven sign-ins swap a fixed 0.9 s for "the signed-in week is attached"; no expectation, selector under test or count changed. If anything stricter: a sign-in that never finishes now fails the probe instead of driving a half-signed-in app.

---

### Low notes (not ranked as findings)

- **R3, the other side:** a desktop day panel dragged to the foot-LEFT, over the frozen names, with the changed cell clear of it — the row is no longer moved, though its name is under the panel ("wholly on screen"). The person put the panel there; judgement call, file if wanted.
- **R3 wait:** with a panel at the foot, the landing now waits for the changed cell and gives up silently after 4 s if that cell is never drawn, where before it moved by the row alone. I found no case where a drawn row lacks its cell for the landed date.
- **R1:** a weekday rule whose first day is later than anything on screen, undone on the war, moves nothing and only the note says so — as before round 1, and as the order asked.
- Style, one line: `sync.ts` re-exports `lwPage` from `ui/lwnav` only so `undo-wire.ts` can reach it.

**Files:** `raptor-port/src/state/undo-wire.ts` (`loadContext`, `snapView`, `flyDateOf`), `raptor-port/src/leavewar/ui/cellring.ts` (`bringRowIntoView`), `raptor-port/src/undo/timeline.ts` (`snap`), `raptor-port/src/undo/derive.ts` (`warOf`), `raptor-port/src/ui/msq-guard-discard-warswitch.test.tsx` (the roll, ~l.609).
