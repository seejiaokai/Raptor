GPT-6 Astra — read of 34 new cases in an exported copy, blind to the other reader and without opening earlier review reports or builders’ logs. The copy’s commit is `134698183851ada8ad3c497ddd610e259e5cd5e6`; the original repository commit was not supplied. I did not open `HANDOFF.md`. Historical review references embedded in source comments and required documents were visible.

**Four findings. I would not yet count these cases as holding every claimed rule.** No tests, mutations, builds or browser checks were run. All findings below are reasoned from source.

**Finding 1 — The save test never checks that the answer reached storage.**

Case: `D530 — a blue/red answer is saved: its stored row holds the side chosen`, [msq-b5-role-undo.test.ts:95](/D:/raptor-work/a279/read9/raptor-port/src/state/msq-b5-role-undo.test.ts:95).

The test creates a storage backend, answers Red and flushes pending writes, but its final assertion reads `wb.get`: the in-memory whiteboard. A successful whiteboard write does not establish a successful backend write.

Concrete break in [postman.ts:109](/D:/raptor-work/a279/read9/raptor-port/src/storage/postman.ts:109):

```ts
// Before
await this.backend.putMany(group)

// After
await this.backend.putMany(
  group.filter(e => e.collection !== 'settings' || !e.id.includes('@missionrole:'))
)
```

New answers would disappear after reloading from storage. This case should still pass because its whiteboard retains Red.

Fix: keep the existing assertion, then check the backend after the flush:

```ts
const key = 'u142@missionrole:' + t.id
expect(
  JSON.parse(be.peek('settings', key) ?? 'null')?.side,
  'the backend stored the chosen Red answer'
).toBe('red')
```

Host command, from `raptor-port`, with the break applied separately:

```powershell
npx vitest run src/state/msq-b5-role-undo.test.ts -t "a blue/red answer is saved"
```

**Run status:** not run; predicted surviving break.

**Finding 2 — Two stale-answer cases can pass after their particular question check is removed.**

Cases in [mission-roles.test.ts:308](/D:/raptor-work/a279/read9/raptor-port/src/state/mission-roles.test.ts:308):

- `D535 — an answer pressed after the formation’s wording changed…`
- `D535 — an answer pressed after someone else answered the same formation…`

These tests call the answer command with the original captured target. The screen has an additional path: it can renew an open question through `sameQuestion`. Neither case checks that path.

Two separate breaks in [mission-roles.ts:113](/D:/raptor-work/a279/read9/raptor-port/src/state/mission-roles.ts:113):

1. Remove `t.id===now.id &&` from `sameQuestion`. The wording test still refuses because the text edit advanced the day revision, checked by `targetIsCurrent`.
2. Remove `&& t.roleRevision===now.roleRevision` from `sameQuestion`. The competing-answer test still refuses through the explicit revision check in `setMissionRole`; the command’s expected revision provides another backstop.

These are consequential omissions. `reconcileAsking` uses `sameQuestion` to rebuild a question with a fresh target. With either break, it can renew a question that should have ended—after changed wording or another person’s answer. Pressing that renewed question uses the fresh revisions, bypassing the protections that make these tests pass.

Fix, separately in both cases:

1. Assert `sameQuestion(t)` is non-null before the intervening action.
2. Perform the existing action.
3. Add the applicable assertion below before attempting the stale answer.
4. Keep the existing refusal and unchanged-answer assertions.

```ts
expect(sameQuestion(t), 'changed wording ends the original question').toBeNull()
```

```ts
expect(sameQuestion(t), 'another person’s answer ends the original question').toBeNull()
```

A mounted-screen companion should also let reconciliation finish, then assert that the old question is absent.

Host commands, one break at a time:

```powershell
npx vitest run src/state/mission-roles.test.ts -t "wording changed is refused"
npx vitest run src/state/mission-roles.test.ts -t "after someone else answered"
```

**Run status:** neither run; predicted surviving breaks.

**Finding 3 — All four amendment cases check calculated figures, leaving the displayed figures untested.**

Cases begin at [insights-published.test.ts:263](/D:/raptor-work/a279/read9/raptor-port/src/ui/insights-published.test.tsx:263): cancellation, removal from a seat, hidden warning, and joining the flying programme.

Each correctly asserts both halves:

- While waiting: the calculated figure remains unchanged.
- After amendment: the calculated figure changes.

However, `figures()` only calls `computeInsights()`. None of these four cases reads `insightsHTML()`. D478’s full row expressly applies to every figure **of the window**.

Concrete independent breaks in [insights-html.ts](/D:/raptor-work/a279/read9/raptor-port/src/ui/insights-html.ts:18), each leaving the corresponding new case unaffected:

| Case | Renderer break |
|---|---|
| Cancellation | Replace the Sorties tile’s `${I.sorties}` with literal `0`. |
| Removal from a seat | Replace `lgT(w.mins)` with `lgT(0)` in the work-hours value. |
| Hidden warning | Replace the issues tile’s `${I.issues}` with literal `0`. |
| Joining the flying programme | Replace the idle-list mapping with an empty string, leaving nobody displayed. |

Fix: keep the calculation assertions and add assertions against the generated window at baseline, while waiting, and after amendment. For example, the cancellation case needs:

```ts
const tile = (i: number) =>
  Number(el(insightsHTML()).querySelectorAll('.itile .n')[i]!.textContent)

// While waiting
expect(tile(0), 'displayed sorties still match publication').toBe(before.sorties)
expect(tile(1), 'displayed formations still match publication').toBe(before.forms)

// After amendment
expect(tile(0), 'displayed sorties follow the amendment').toBe(before.sorties - k)
expect(tile(1), 'displayed formations follow the amendment').toBe(before.forms - 1)
```

Also check Tuesday’s displayed sorties/formations. In the other cases, check the selected person’s displayed sortie and hours values; the issues tile, Tuesday row and Long day row; and the person’s presence/absence among `.ichip` elements. Each needs the same waiting/amended expectations already asserted against the calculations.

Host commands, applying only the corresponding renderer break:

```powershell
npx vitest run src/ui/insights-published.test.tsx -t "a formation cancelled on published Tuesday"
npx vitest run src/ui/insights-published.test.tsx -t "a man taken off a seat on published Tuesday"
npx vitest run src/ui/insights-published.test.tsx -t "a warning hidden on published Tuesday"
npx vitest run src/ui/insights-published.test.tsx -t "a man not flying put on a seat"
```

**Run status:** none run; predicted surviving breaks. These remain useful calculation tests, but do not alone hold the window’s rule.

**Finding 4 — The work-hours case assumes an unguarded property of the demo programme.**

Case: `D478 — a man taken off a seat on published Tuesday: his sorties and his work hours move only with the amendment`, [insights-published.test.tsx:282](/D:/raptor-work/a279/read9/raptor-port/src/ui/insights-published.test.tsx:282).

`firstFlown(TUE)` selects the first occupied pilot seat. Nothing establishes that this flight determines either end of that person’s working day. Work hours measure the span of all qualifying activities, so removing a flight need not reduce them.

Concrete input change: add this Tuesday ground item in [data.ts](/D:/raptor-work/a279/read9/raptor-port/src/engine/data.ts:35):

```ts
{ prog: 'GROUND DUTY', str: '0500', end: '1800', who: 'nact' }
```

Nact occupies the first Tuesday pilot seat in this copy. That ground duty spans his flight. Removing the flight correctly reduces his sorties but leaves his working hours unchanged. The final `toBeLessThan` would then fail despite correct application behaviour.

Fix:

1. Give this case a controlled Tuesday fixture and a dedicated person.
2. Give that person exactly one timed flight and no other activities or inputs.
3. Assert that the initial hours are positive.
4. After the amendment, assert both counts are zero:

```ts
expect(mins(before, id), 'set-up: the sole flight gives him work hours')
  .toBeGreaterThan(0)
expect(n(after, id), 'amended: his sole sortie is gone').toBe(0)
expect(mins(after, id), 'amended: his sole work activity is gone').toBe(0)
```

Restore the fixture through the existing reset arrangements.

Host command with the additional ground duty:

```powershell
npx vitest run src/ui/insights-published.test.tsx -t "a man taken off a seat on published Tuesday"
```

**Run status:** not run; predicted false failure caused by changed demo data.

**Seen in the app, not part of this change**

No additional application defect established. The deliberate breaks above describe hypothetical regressions, not faults found in the unchanged application.

**Explicit negatives and requested checks**

- **`engine/insights-mission-mix.test.ts`:** the three added cases put a person on each standby duty and establish his ordinary sortie count. Neither colour assertion is satisfied by an empty flying list.
- **`engine/mission-role.test.ts`:** the three contrary Blue records are valid and their contexts match the tested formations. The six non-exact missions separately assert both “conditional” and “unresolved.” No defect found in these nine additions.
- **`state/mission-roles.test.ts`:** the Undo case preserves the earlier wording; creation and publication use application actions; the member case captures fresh targets after changing sessions. The disappearance, page-return and same-admin sign-in cases reach their stated conditions. The two masked paths are Finding 2.
- **Member permissions specifically:** removing the question’s `canEditSched()` check alone leaves command authorization enforcing refusal. Relaxing the mission-role permission table alone leaves the question check enforcing refusal. There is also a post-change invariant refusing members’ `insights.role` writes. Thus the case does not independently protect each layer. D527 requires the member’s answer/correction to be refused; it does not prescribe two independently indispensable checks. I count the case as holding that outcome.
- **`state/msq-b5-role-undo.test.ts`:** the added case performs a real answer action rather than installing its expected answer itself. Its storage observation is incomplete as Finding 1 explains.
- **`ui/insights-mix.test.tsx`:** the new case first demonstrates a split, then introduces an unanswered formation and checks the same person’s total, ordinary fill and missing split. No additional defect found.
- **`ui/insights-published.test.tsx`:** every named calculated figure has both waiting and amended assertions. The shortcomings are Findings 3 and 4.
- **`ui/mission-role-interim-fixes.test.tsx`:** the added timing, drag and clause-edit cases verify that their edits actually happened. They check the retained answer or question afterward. No additional defect found.
- **`ui/mission-role-offer.test.tsx`:** the exact-mission case establishes that the cue originally offers Choose, then checks all three exact names. The issued-version case presses the real load button twice, verifies the preview ended, checks both restored missions and explicitly asserts `[true, true]` for unanswered roles before checking that no question opened. No defect found in these two additions.
- **Patch scope:** the supplied patch adds 34 cases across eight test files. It contains no removed lines and no application-file changes. I found no loosened existing assertion in that patch.
- **Readings:** none of these additions relies on D529’s aircraft-add/remove interpretation or D598’s “no cap” interpretation. The load case’s no-burst rule is expressly retained in D598. D531 leaves REDAIR/hyphen spelling treatment to the technical implementation; those variants should not be described as spellings personally prescribed by the owner.

**One line per new case**

“holds” below means no concrete gap found by this source review; it is not a runtime pass.

| Case title’s first words | Verdict |
|---|---|
| D516 — with tracking on, an SC standby duty… | holds |
| D516 — with tracking on, an AVALON standby duty… | holds |
| D516 — with tracking on, a BB standby duty… | holds |
| D518 D531 — a mission of exactly DS… | holds |
| D518 D531 — a mission of exactly RED… | holds |
| D518 D531 — a mission of exactly RED AIR… | holds |
| D518 D531 — a mission of DS-2… | holds |
| D518 D531 — a mission of DS2… | holds |
| D518 D531 — a mission of RED AIR 2… | holds |
| D518 D531 — a mission of REDAIR2… | holds |
| D518 D531 — a mission of RED-AIR2… | holds |
| D518 D531 — a mission of ACM/DS… | holds |
| D526 D530 — a later blue/red answer is its own Undo step… | holds |
| D526 — a day template that creates a line… | holds |
| D526 — nothing blocks publishing a day… | holds |
| D527 — a member, who may not edit the schedule… | holds |
| D530 — a blue/red answer shows in the change history… | holds |
| D535 — an answer pressed for a formation that has since gone… | holds |
| D535 — an answer pressed after the formation’s wording changed… | see finding 2 |
| D535 — an answer pressed after he moved to another page and back… | holds |
| D535 — an answer pressed after a new sign-in… | holds |
| D535 — an answer pressed after someone else answered… | see finding 2 |
| D530 — a blue/red answer is saved… | see finding 1 |
| D523 — one unanswered role among answered blue and red ones… | holds |
| D478 — a formation cancelled on published Tuesday… | see finding 3 |
| D478 — a man taken off a seat on published Tuesday… | see findings 3, 4 |
| D478 — a warning hidden on published Tuesday… | see finding 3 |
| D478 — a man not flying put on a seat… | see finding 3 |
| D525 — with a blue/red role chosen, a take-off time edit… | holds |
| D535 — an open blue/red question stays on screen through a crew change… | holds |
| D525 — with a blue/red role chosen, a remarks change… after //… | holds |
| D525 — with a blue/red role chosen, a remarks change… after ;… | holds |
| D527 D533 D535 — a formation whose Mission is typed as exactly DS… | holds |
| D523 D529 D598 — loading an issued version onto the working copy… | holds |

**What I did not check**

No baseline test execution, deliberate-break execution, browser rendering, timing/flakiness measurement or reload experiment. Older cases were read for shared setup and helpers, not reviewed as a separate scope. The register and check script were excluded as instructed. The export has only its synthetic copy commit, so I could assess additions against the supplied patch, not independently compare the original parent commit.

The host should run each command above on the untouched application, with its specified break, and again after restoration—one break at a time. None of the predicted results should be recorded as reproduced yet.

**Tidiness note — filed here, not fixed**

- **Existing helpers duplicated?** The new crew-drag sequence repeats an existing sequence in the same file; a shared drag helper could keep them aligned.
- **Cases longer than their claims need?** No substantial excess found. The issued-version setup is necessary to establish real unpublished edits and two unanswered formations.
- **Titles understandable in six months?** Generally yes. The four amendment titles should distinguish calculated figures from displayed figures unless renderer assertions are added. D533 in the exact-mission title denotes an old review authorization, not the product rule being held.

Files changed: none. Rulings: none this session. Memory was consulted only for orientation; no historical review report was opened or used as evidence.

