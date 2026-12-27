## Blind read of fix round 4 (ae65de20f..1a477df46) — Fable, in the builder's reviewer's seat

**Findings: none.** L1 and F4 both close; nothing rounds 1–3 got right is broken; no probe check was loosened. Three low notes at the end (none is a fault of this round).

No repo file changed or written (`git status` clean at the end). No browser test, no full suite.

### What I read
- The diff over `raptor-port/src`, `e2e`, `probes` (4 files: `state/undo-wire.ts`, `leavewar/sync.ts`, `probes/perf-port.cjs`, `ui/msq-guard-discard-warswitch.test.tsx`).
- Around it: `undo-wire.ts` `loadContext` / `snapView` / `lwLandingOf` / `landingOf` / `squadronRefusal`; `undo/timeline.ts` `snap`; `undo/derive.ts` `warOf` / `deriveContexts`; `leavewar/state/store.ts` `selectWar`, `lwStore.write`, `restoreBlocker`; `leavewar/sync.ts` `warDayRefusal`; `state/guard.ts` `warSheetCounts` / `warSheetGoesAt`; `leavewar/ui/lwnav.ts` `lwPage`; `reference/scheduler.html` sign-in and `bootApp`.
- The L1 / F4 passages of the three saved reads, and the full rows of D670, D672, D3413.

### What I ran
1. `npx vitest run src/ui/msq-guard-discard-warswitch.test.tsx` from `raptor-port/`: **70 passed** (335 s — the PC was busy).
2. **Red check, run, not reasoned.** The same file with round 4's guard on `loadContext` removed in memory only (a vitest config kept outside the repo, `C:\Users\User\AppData\Local\Temp\claude\s\391592383352\scratchpad\nofix.config.mts`, whose transform swaps `ctx.kind === 'war' && canLandOnWar(CURPAGE, ctx.warId)` back to `ctx.kind === 'war'`), filtered to `-t "Undo and Redo of a January"`: **all 4 new tests fail**:
   - LL bid and holiday under Required: `expected ['y2027','4',2] to deeply equal ['y2026','4',2]`
   - Balances and Approvals: `expected 'y2027' to be 'y2026'`

   So each added test fails without its fix.

### Question 1 — do L1 and F4 close?

**L1 closes.**
- `loadContext`'s war branch and `snapView` now ask one shared question, `canLandOnWar(from, warId)`: no switch when pressed on the Leave War with Balances or Approvals up; no switch to another period while any counted war form holds work that the restore keeps; Selected days left out, since the restore closes it and the Undo's own question covers it.
- **Undo and Redo:** one path (`timeline.ts` `snap` runs `loadContext` then `snapView` for both); the tests press both.
- **Each kind of step:** every step naming a war comes through `warOf` (`lw.cell` — a bid, a move, a decision; `lw.war` — a holiday, an event, period-level records). A holiday is stored in its period's `lw.war` record (`holidayAdd`), so the holiday test does exercise the `lw.war` road. An event is not tested by name but takes that same road.
- **Each kind of war form:** the predicate is the very one round 2 proved over its 13 forms with an award; only Required is re-tested through `loadContext`, which is enough since the code is shared.
- **Both sizes:** nothing in the change is size-dependent (no layout read in `canLandOnWar`).
- **A step from another page:** `CURPAGE` is not the Leave War, no war sheet is mounted, so the period is brought forward as before, then `showWarGrid` and the day — unchanged, and right (X5).
- **Does the step itself still go through with its period off screen?** Yes. `lwStore.write` → `applyLwRecord` writes by the war id in the record; `restoreBlocker` looks the war up by id; `warDayRefusal` reads man and day. Nothing reads the period on screen. The tests show the bid and the holiday going and coming back with 2026 on screen.
- **Could a form the Undo's question just discarded wrongly hold the period?** No: the only war sheet that question ever names is Selected days (`ui/guard.ts` `stepAtRisk`), which `canLandOnWar` already leaves out.
- The `lwPage` import moved to its own module; no other file imported it through `sync.ts` (the four test mocks of `sync` spread the original, unaffected).
- The roll-call row keeps its count of two `selectWar` calls, and its reason is now true of both.

**F4 closes.** `perf-port.cjs` `boot` waits for `#vWeek .day` attached in place of the fixed 0.9 s — the same wait as `e2e/app.ts` and the six adapted probes.

### Question 2 — anything broken from rounds 1–3 (X1–X7)?
Nothing found.
- `snapView`'s rewrite is the same decisions in the same order: the Balances / Approvals return still comes before any period change and only when pressed on the Leave War; `showWarGrid` still runs first for a step from another page; a date in no period still goes to `focusDay` as before.
- The note, the phone's day panel, the true edges, the one pass for day and man, and the search ending on a fold are in files this round did not touch.
- A day's class and an absence name no war, so `loadContext` never sees them; `snapView` treats them as before.

**"Leave the period alone" with nothing shown:** yes, in exactly the shapes the brief already lists as parked — plus one of the same shape it does not name; see note 1.

### Question 3 — the probes
Only when the check starts changed; no expectation, ceiling or verdict was touched. I checked the one place it could have mattered: `boot` also opens the read-only reference. There sign-in is synchronous (`bootApp` draws the week inside the submit handler, and no `.day` exists before it), so the new wait returns at once and the reference simply loses 0.9 s of idle time before its 0.6 s + 0.3 s settles. Its timings are printed, never asserted, and two warm-up rounds are thrown away, so nothing a check proves is weaker.

### Low notes (not findings)
1. **For the parked question, one more case of the same shape.** On Balances or Approvals with no form open, an Undo or Redo of a bid, holiday or event in another period now happens with that period off screen and only "Undid: …" said. Before round 4 the period flipped under the page. That is what L1 asked for and what "pressed while he reads Balances, nothing moves" says, so I do not rank it; but the parked question as the brief words it names only "with a form holding work". Worth adding when it is put to him.
2. **Older, outside L1's words, unchanged by this round.** With the full-screen OIL tracker up (the page still counts as the grid), an Undo of a bid in another period switches the period behind the tracker, unseen; he closes the tracker onto a different year. The tracker itself reads no period, so nothing typed is harmed. Filing it or not is the host's call.
3. **Tidiness, one line:** `snapView` now asks `canLandOnWar` and then re-tests `war.period.id !== state.currentId` before `selectWar`, which already returns early on the same id — harmless duplication.
