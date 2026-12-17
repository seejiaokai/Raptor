# Fable 5.2, fresh and blind, chat 397, 14 Dec 26: its final message word for word, saved by script from its transcript. It read an exported copy of commit ef0114b80 (D:/raptor-work/397/read1). About 364k tokens. All 13 failing tests REPRODUCED by the host on this branch (D:/raptor-work/397/fix5/repro-fable.log).

I am Fable, fresh and blind; I read D:/raptor-work/397/read1 (commit ef0114b80).
No compaction happened. No handoff block entered my context, and I opened no other reader's or walk's report. I worked only inside the copy.

## In short

Seven findings, each with a test that fails on this commit. Three are things this patch broke: they pass on the commit before (37af95786), which I checked by reversing the patch inside the copy, running the proofs, and putting the files back byte for byte.

| # | What goes wrong | Before the patch |
|---|---|---|
| 1 | A day says "1 new", its window lists nothing new, and its "Mark all as seen" cannot clear it | Correct — broken by D5 with D1 |
| 2 | A sign-off signed again is not new, when my own change was made with another week on screen | Correct — broken by D2 |
| 3 | Someone's sign-off I never marked seen stops counting after my own change and its put-back | Correct — broken by D2 |
| 4 | A remark on a leave approved on the Leave War counts on the wrong day, twice, or after the leave is gone | Same |
| 5 | "The day of your own edit is known" holds for the day a meeting arrived on, not a day it stayed on | Half fixed by D4 |
| 6 | The window files the newly listed line under the day it was written, not where the meeting stands | New with D1 |
| 7 | History's bubble on the meeting's row does not tell the line the window now lists and counts | Same gap; now out of step with the window |

Proof files are in `raptor-port/src/`: `zz-proof-fable-1` to `-7.test.tsx`. All seven run together gave 13 failing and 1 passing (the control in proof 1).

I also left `zz-fuzz-fable.test.tsx`: random runs of Saber's and Hunter's actions that check every count is listed and cleared by "Mark all as seen". Over 510 runs it broke 4 times, all finding 1. It is a search tool, not a proof, and always passes; breaks go to `zz-fuzz.log`.

---

## Finding 1 — a day counts what its window does not list (D1 with D5; D170, D3501)

**Setup → action → screen → should be**
- **1a.** Saber files a meeting on Friday. Hunter takes it off the programme; Saber has not seen that. Saber moves the taken-off meeting to Thursday herself.
  - Screen: Thursday says "1 new", Thursday's window lists nothing new, and its button is greyed.
  - Should be: no count on Thursday without a new line listed there.
- **1b.** Hunter takes it off and moves it to Thursday, both unseen. Saber opens Thursday's window and presses "Mark all as seen".
  - Screen: the window then lists nothing new, but Thursday still says "1 new". Only Friday's or the week's window clears it.
  - Should be: Thursday reads nothing new.

**Cause** — three rules disagree about whether a taken-off meeting stands on a day:
- `ui/changesmodel.ts newPlaces`: the dates line marks the meeting as standing on the day it arrives (the `write('inp:' + r.iid, before ? '1' : '', after ? '1' : '')` branch), even while it is taken off.
- Same function, D5: the "taken off the programme" line is now also a detail (`if (input) set(at(r.pl, …))`), counted on every day the count believes the meeting stands on.
- `engine/editlog.ts elogInputDays`: the window lists detail lines on the meeting's present days only while it is not taken off (`input.acc === 'r'` is skipped).

**Fix**
1. In the count, a move of a meeting that is taken off must not mark it as standing on the arrival day. Keep "taken off" in the replay (the filed detail's value is `'r'`).
2. When it is accepted again, mark it standing on the days it covers at that moment (the accept line's own dates).
3. Use one rule for "the days an input stands on" in both `elogInputDays` and the count, so they cannot part again.
4. Tests: both orders above, the move undone and redone, accepted again afterwards, and a reload between steps.

**Before the patch:** both proofs pass.

```tsx
// raptor-port/src/zz-proof-fable-7.test.tsx
// @vitest-environment jsdom
/* PROOF 7 (D1 + D5, D170, D3501) — a day counts what its window does not list, and its "Mark all as seen" cannot clear.
   A meeting taken off the programme (rejected) and then moved to another day:
   · the move marks it as standing on the day it arrives (ui/changesmodel.ts newPlaces, the dates line's presence), though
     it is still taken off;
   · where it is filed is a detail of its own since this patch (D5), so the unseen "taken off the programme" line now
     counts on the day the count believes it stands on;
   · but the window lists an input's detail lines on the days it stands on only while it is NOT taken off
     (engine/editlog.ts elogInputDays skips acc 'r'), so that line is listed only on the day it was written on. */
import { it, expect, describe, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage, setBoardDay, VWORK, DPREV, afterSchedMutate } from './state/view'
import { chgDayNew, linesFor } from './ui/changesmodel'
import { markSeen } from './state/changes'
import { INPUTS } from './engine/inputs'
import { commitNewInput, commitInput, draftOf } from './ui/inputedit'
import { DAYS } from './engine/data'
import { SCHED } from './engine/publish'
import { unacceptInput } from './engine/slots'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const THU = 3, FRI = 4, thu = '2026-07-16', fri = '2026-07-17'
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const row = () => (INPUTS as any[]).find(r => r.title === 'Review')
const save = async (patch: object) => { expect(commitInput(row(), { ...draftOf(row()), ...patch }, [PID.ranger])).toBe(true); await settle() }
const saberFilesOnFriday = async () => {
  as('saber')
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: fri })).toBe(true); await settle()
}
const takeOff = async () => { expect(unacceptInput(FRI, row())).toBe(true); afterSchedMutate(); await settle(); expect(row().acc).toBe('r') }
/* the window's "Mark all as seen" for one day (ChangesWindow.tsx: linesFor(pick) -> fresh -> markSeen) */
const markDaySeen = async (d: string) => { const f = linesFor([d]).filter(l => l.fresh); if (f.length) markSeen(f.flatMap(l => l.rows)); await settle(); return f.length }

describe('PROOF 7 — a meeting taken off the programme, then moved to another day', () => {
  it('Hunter takes it off (unseen); I move it to Thursday myself: Thursday must not count what its window does not list', async () => {
    await saberFilesOnFriday()
    as('hunter'); await takeOff()
    as('saber'); await save({ start: thu })
    const n = chgDayNew(THU), listed = linesFor([thu]).filter(l => l.fresh).length
    expect(n > 0 && listed === 0, `Thursday says "${n} new" and its window lists ${listed} new line(s)`).toBe(false)
  })
  it('Hunter takes it off and moves it to Thursday (unseen); I press Mark all as seen in Thursday\'s window: Thursday reads nothing new', async () => {
    await saberFilesOnFriday()
    as('hunter'); await takeOff(); await save({ start: thu })
    as('saber')
    expect(chgDayNew(THU)).toBeGreaterThan(0)
    expect(await markDaySeen(thu), 'Thursday\'s window listed something new').toBeGreaterThan(0)
    expect(linesFor([thu]).filter(l => l.fresh).length, 'and lists nothing new now (its button is greyed)').toBe(0)
    expect(chgDayNew(THU), 'so Thursday must not still say "N new"').toBe(0)
  })
})
```
Fails with: `Thursday says "1 new" and its window lists 0 new line(s)`; and `so Thursday must not still say "N new": expected 1 to be 0`.

---

## Finding 2 — a re-signed box is missed when my own change was made with another week on screen (D2)

**Setup → action → screen → should be**
- Hunter signs CUR CK on Friday; Saber marks it seen.
- Saber, with next week on screen, files a meeting on this Friday. The Inputs page and the Leave War are not tied to the week on screen. The box empties.
- Hunter signs the box again.
- Screen: Friday reads nothing new to Saber.
- Should be: "1 new". The same story with Friday's week on screen reads "1 new" (the control, which passes).

**Cause**
- `engine/editlog.ts push`: `boxes` is stored only for days of the week on screen (`weekDates()` and that week's `SCHED.sign`). A line touching a day of a week not on screen stores nothing.
- `ui/changesmodel.ts readBoxes`: returns at once when a line has no `boxes`, so the count still believes Saber last knew "Hunter".
- The older rule (`knownEdit`, removed by this patch) covered this case.
- The same gap applies to a line of someone else's that I later mark seen.

**Fix**
1. For a line that touches a day of the loaded week, is mine or seen, is not a sign-off, and carries no `boxes` for that day: remember "the box may have changed under my eyes on this day".
2. At the next sign-off line on that day whose stored "before" differs from the replay's value, take that "before" as what I last knew. This is the old rule, kept only as the fallback for lines without `boxes`.
3. Or store the boxes for the other week at write time from its saved sign-off record. That is heavier.
4. Test with the Inputs page, the Leave War and a two-week meeting, and after a reload.

**Before the patch:** passes.

```tsx
// raptor-port/src/zz-proof-fable-1.test.tsx
// @vitest-environment jsdom
/* PROOF 1 (D2) — a sign-off box: "what you last knew is what it showed" holds only while the day's own week is on screen.
   Hunter signs CUR CK on Friday; Saber marks it seen. Saber files a meeting on that Friday herself — which empties the box.
   Hunter signs the box again. Saber should read "1 new" on Friday (the box she last knew empty is signed again), and does
   when her own change was made with Friday's week on screen (the control). Made with NEXT week on screen — the Inputs page
   and the Leave War are not tied to the week on screen — her line stores no `boxes`, and Friday reads nothing new. */
import { it, expect, describe, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, weekRows } from './ui/changesmodel'
import { markSeen } from './state/changes'
import { commitNewInput, draftOf } from './ui/inputedit'
import { DAYS } from './engine/data'
import { SCHED, signShown } from './engine/publish'
import { writeSign } from './ui/oilsign'
import { loadWeek } from './state/store'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const FRI = 4, fri = '2026-07-17'
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const cur = () => String((signShown(FRI) as any).cur || '')
const fileOnFriday = async () => {
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: fri })).toBe(true); await settle()
}

describe('PROOF 1 — my own change made with another week on screen, then the same man signs again', () => {
  for (const otherWeek of [false, true]) it(otherWeek ? 'with NEXT week on screen when I file the meeting: Friday must read "1 new" too' : 'the control — with Friday\'s week on screen: "1 new"', async () => {
    as('hunter'); writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber'); expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(FRI)).toBe(0)
    if (otherWeek) { loadWeek('20/07/2026'); await settle() }
    await fileOnFriday()
    if (otherWeek) { loadWeek('13/07/2026'); await settle(); setBoardDay(FRI) }
    expect(cur(), 'my meeting emptied the box').toBe('')
    expect(chgDayNew(FRI), 'my own change is not new to me').toBe(0)
    as('hunter'); writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber')
    expect(cur()).toBe(PID.hunter)
    expect(chgDayNew(FRI), 'the box I last knew empty is signed again: "1 new"').toBe(1)
  })
})
```
Fails with: `the box I last knew empty is signed again: "1 new": expected 0 to be 1` (the other-week case only).

---

## Finding 3 — a sign-off I never marked seen stops counting after my own change and its put-back (D2, D170)

**Setup → action → screen → should be**
- Hunter signs CUR CK on Friday. Saber reads "1 new".
- Saber adds a ground row (the box empties) and takes it back, by Undo or by deleting the row by hand.
- Screen: the box shows Hunter again, the window still lists his signature as new, and Friday reads nothing new.
- Should be: "1 new". His sign-off stands and she never marked it seen; her put-back should cancel only her own change.

**Cause** — `ui/changesmodel.ts readBoxes`: any line of mine whose stored boxes differ from the replay is recorded as "known" (`if (known) box.evs.push(…)`). My put-back shows Hunter's name again, so his name becomes what I "last knew", though the only line that put it there is still new to me. The patch guards the mirror case (someone else's unseen change and its put-back, `contentBox`) but not this one.

**Fix**
1. When a line of mine returns a box to the value its last sign-off line left it at, do not record a new known value.
2. Drop the known "empty" recorded by my own emptying as well, so the box is back to exactly the events it had before my change, with that sign-off as new or as seen as it was.
3. Tests: Undo, by hand, Redo, and after a reload.

**Before the patch:** both variants pass.

```tsx
// raptor-port/src/zz-proof-fable-2.test.tsx
// @vitest-environment jsdom
/* PROOF 2 (D2, D170) — someone else's sign-off I never marked seen stops counting after my own change and its put-back.
   Hunter signs CUR CK on Friday: Saber reads "1 new". Saber adds a ground row (the box empties) and takes it back — by
   Undo, or by deleting the row by hand. The box shows Hunter again, the changes window still lists his signature as new
   to her, yet Friday reads nothing new. */
import { it, expect, describe, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, linesFor } from './ui/changesmodel'
import { DAYS } from './engine/data'
import { SCHED, signShown } from './engine/publish'
import { writeSign } from './ui/oilsign'
import { globalUndo } from './undo/timeline'
import { boardMbtn } from './ui/board'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const FRI = 4, fri = '2026-07-17'
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const cur = () => String((signShown(FRI) as any).cur || '')
const press = (data: Record<string, string>) => {
  const b = document.createElement('button')
  b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b)
  boardMbtn({ target: b } as any); b.remove()
}

describe('PROOF 2 — Hunter\'s signature, never marked seen, after my own change and its put-back', () => {
  for (const how of ['Undo', 'by hand'] as const) it(`I add a ground row and take it back (${how}): Friday must still read "1 new"`, async () => {
    as('hunter'); writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber')
    expect(chgDayNew(FRI), 'Hunter signed and I have not marked it seen').toBe(1)
    press({ gradd: String(FRI) }); await settle()
    expect(cur(), 'my row emptied the box').toBe('')
    if (how === 'Undo') expect(globalUndo().ok).toBe(true)
    else press({ grdel: `${FRI}.${DAYS[FRI].ground.length - 1}` })
    await settle()
    expect(cur(), 'my put-back: the box shows Hunter again').toBe(PID.hunter)
    const sig = linesFor([fri]).filter(l => l.fresh && l.rows.some(r => r.lbl.startsWith('Signed · ')))
    expect(sig.length, 'the window still lists his signature as new to me').toBe(1)
    expect(chgDayNew(FRI), 'his signature stands and I never marked it seen: "1 new"').toBe(1)
  })
})
```
Fails with: `his signature stands and I never marked it seen: "1 new": expected 0 to be 1` (both variants).

---

## Finding 4 — a remark on a leave approved on the Leave War counts in the wrong place (D8, D3956, D109)

The patch's D8 test covers only a remark written after the move. A remark written before the leave is moved or deleted goes wrong four ways. In each, Saber approves Ranger's Tuesday leave on the war and Hunter writes a remark on it:

| | What happens next | Screen | Should be |
|---|---|---|---|
| a | Remark unseen; Saber deletes the leave herself | Tuesday still "1 new" | Nothing new — the leave is gone by her own hand |
| b | Hunter deletes the leave; all unseen | Tuesday "2 new" | "1 new" — one leave gone, as a meeting reads |
| c | Hunter moves it to Thursday; all unseen | Tuesday 2, Thursday 1, the clock 2 | 1, 1, and 1 on the clock |
| d | Remark unseen; Saber moves it to Thursday herself | Tuesday "1 new", Thursday nothing | Tuesday nothing, Thursday "1 new" — his remark shows there now |

The window does list the line on Tuesday, so "Mark all as seen" there clears it. The number and the day are what is wrong.

**Cause**
- `state/changelines.ts`: the war's own lines (approved, moved, deleted, approval taken back — `warInputLines`) carry no place (`pl`). The count has no record of where the leave stands.
- `ui/changesmodel.ts newPlaces`: with no record it falls back to the first detail line's own date (`rowTouches(p.evs[0]!.row, date)`).
- A leave moved on the war is filed again under a new id, so nothing carries the earlier remark to it.

**Fix**
1. The war's lines must carry the leave's place, as an ordinary input's do: approved — standing; deleted or taken back — gone; moved — the old id gone on the days left and the new id standing on the days reached.
2. On a war move, what was known of the old leave's details must carry to the new id, or the leave must keep its id.
3. Then one leave counts once (D3956) and a gone leave takes its details with it, which is the count's own stated rule.

**Before the patch:** the same four results.

```tsx
// raptor-port/src/zz-proof-fable-3.test.tsx
// @vitest-environment jsdom
/* PROOF 3 (D8, D3956, D109) — a detail of a leave approved on the Leave War counts on the day it was written, whatever
   has happened to the leave since. The war's own lines (approved, moved, deleted) carry no place, so the count has no
   record of where the leave stands and falls back on the remark line's own date:
   a) Hunter writes a remark on Ranger's Tuesday leave (unseen); Saber deletes the leave herself: Tuesday still "1 new";
   b) Hunter writes the remark and deletes the leave, all unseen: Tuesday reads "2 new" (a meeting reads 1);
   c) Hunter writes the remark and moves the leave to Thursday on the war, all unseen: Tuesday "2 new", the clock 2;
   d) Hunter writes the remark (unseen); Saber moves the leave to Thursday herself: the remark stays "new" on Tuesday,
      where the leave no longer stands, and Thursday — where his remark now shows — reads nothing. */
import { it, expect, describe, beforeEach } from 'vitest'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, weekNew, weekRows } from './ui/changesmodel'
import { markSeen } from './state/changes'
import { setLeaveRemarks } from './ui/inputedit'
import { DAYS } from './engine/data'
import { SCHED } from './engine/publish'
import { setCell, getState, decideRequestById, movableRecords, moveRecords, clearCells } from './leavewar/state/store'
import { leaveInputAt } from './leavewar/sync'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const TUE = 1, THU = 3, tue = '2026-07-14', thu = '2026-07-16'
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const saberApprovesTuesdayLeave = async () => {
  as('saber')
  expect(setCell('bane', tue, 'LL')).toBe(true)
  const rec = getState().wars.flatMap(w => (w.recs as any).bane?.[tue] ?? [])[0]
  expect(decideRequestById('bane', tue, rec.id, 'approved')).toBe(true); await settle()
}
const hunterRemark = async () => { as('hunter'); expect(setLeaveRemarks(leaveInputAt('bane', tue), 'From Hunter')).toBe(true); await settle() }
const deleteOnWar = async () => { expect(clearCells([{ personId: 'bane', date: tue }]).written).toBe(1); await settle(); expect(leaveInputAt('bane', tue)).toBeFalsy() }
const moveOnWar = async () => { moveRecords(movableRecords([{ personId: 'bane', date: tue }]), 2); await settle(); expect(leaveInputAt('bane', tue)).toBeFalsy(); expect(leaveInputAt('bane', thu)).toBeTruthy() }

describe('PROOF 3 — a remark on a leave decided on the Leave War, after the leave is deleted or moved there', () => {
  it('a) Hunter\'s unseen remark; I delete the leave myself: the leave is gone by my own hand — Tuesday reads nothing new', async () => {
    await saberApprovesTuesdayLeave(); await hunterRemark()
    as('saber'); expect(chgDayNew(TUE)).toBe(1)
    await deleteOnWar()
    expect(chgDayNew(TUE), 'a remark on a leave I deleted myself').toBe(0)
  })
  it('b) Hunter writes the remark and deletes the leave, all unseen: one leave gone is "1 new", as a meeting reads', async () => {
    await saberApprovesTuesdayLeave(); markSeen(weekRows()); await hunterRemark()
    await deleteOnWar()
    as('saber')
    expect(chgDayNew(TUE)).toBe(1)
  })
  it('c) Hunter writes the remark and moves the leave to Thursday, all unseen: it left Tuesday (1), it came to Thursday (1)', async () => {
    await saberApprovesTuesdayLeave(); markSeen(weekRows()); await hunterRemark()
    await moveOnWar()
    as('saber')
    expect([chgDayNew(TUE), chgDayNew(THU), weekNew()]).toEqual([1, 1, 1])
  })
  it('d) Hunter\'s unseen remark; I move the leave to Thursday myself: his remark is new where the leave stands now', async () => {
    await saberApprovesTuesdayLeave(); await hunterRemark()
    as('saber'); await moveOnWar()
    expect((leaveInputAt('bane', thu) as any).remarks, 'the leave on Thursday carries his remark').toBe('From Hunter')
    expect([chgDayNew(TUE), chgDayNew(THU)], 'Tuesday (the leave no longer there), Thursday (his remark shows there)').toEqual([0, 1])
  })
})
```
Fails with: a) `expected 1 to be 0`; b) `expected 2 to be 1`; c) `expected [2, 1, 2] to deeply equal [1, 1, 1]`; d) `expected [1, 0] to deeply equal [0, 1]`.

---

## Finding 5 — "the day of your own edit is known" stops at the day a meeting arrived on (D4, D3955) — a reading for his call

**Setup → action → screen → should be**
- Saber files a two-day meeting, Wednesday–Thursday. Hunter moves it to Thursday–Friday (unseen). Saber writes a remark on it herself, as it now stands.
- Screen: Wednesday 1, Thursday 1, Friday 0.
- Should be (my reading): Wednesday 1 (the place their change left), Thursday 0, Friday 0. She edited it on both days, in a window that showed the new dates.

**Cause** — `ui/changesmodel.ts newPlaces`: my own save fixes only whether the meeting stood on a day (`observed`). The dates detail (`inp:<id>:dates`) is still compared from the last dates line I knew, so it counts on Thursday, the day common to both spans.

**Fix** — a save of mine on a meeting also fixes what I knew of its dates: the save's own line carries the span it stood on (`date`–`end`). Compare that span with the span now. If he reads D3955 as "only the very detail I changed", this is not a fault and Thursday's 1 stands.

**Before the patch:** 1, 1, 1. The patch fixed Friday only.

```tsx
// raptor-port/src/zz-proof-fable-5.test.tsx
// @vitest-environment jsdom
/* PROOF 5 (D4, D3955) — "the day of your own edit is known" holds for the day an input arrived on, not for a day it
   stayed on. Saber files a two-day meeting, Wednesday–Thursday. Hunter moves it to Thursday–Friday (unseen). Saber then
   writes a remark on it herself, as it stands. Wednesday (the place their change left) still counts — right. Friday (the
   day it arrived on) reads nothing — the fix. Thursday (a day of her own edit too) still reads "1 new". */
import { it, expect, describe, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew } from './ui/changesmodel'
import { INPUTS } from './engine/inputs'
import { commitNewInput, commitInput, draftOf } from './ui/inputedit'
import { DAYS } from './engine/data'
import { SCHED } from './engine/publish'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const WED = 2, THU = 3, FRI = 4, wed = '2026-07-15', thu = '2026-07-16', fri = '2026-07-17'
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const row = () => (INPUTS as any[]).find(r => r.title === 'Review')
const save = async (patch: object) => { expect(commitInput(row(), { ...draftOf(row()), ...patch }, [PID.ranger])).toBe(true); await settle() }

describe('PROOF 5 — a two-day meeting moved on by a day, then my own remark on it', () => {
  it('Wednesday still counts; Thursday and Friday are both days of my own edit', async () => {
    as('saber')
    const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 15', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...d, start: wed, end: thu })).toBe(true); await settle()
    as('hunter'); await save({ start: thu, end: fri })
    as('saber')
    expect([chgDayNew(WED), chgDayNew(THU), chgDayNew(FRI)], 'before my own change').toEqual([1, 1, 1])
    await save({ remarks: 'mine' })
    expect([chgDayNew(WED), chgDayNew(THU), chgDayNew(FRI)], 'Wed: the place their change left. Thu, Fri: I changed it there myself').toEqual([1, 0, 0])
  })
})
```
Fails with: `expected [1, 1, 0] to deeply equal [1, 0, 0]`.

---

## Finding 6 — the window files the newly listed line under the day it was written on (D1, D340)

**Setup → action → screen → should be**
- Saber files a meeting on Thursday. Hunter moves it to Tuesday of next week, writes a remark there, and moves it back.
- Screen, Thursday's window: two groups with the same heading "Input · Ranger · Review" — one with the moves, one with the remark alone.
- Screen, the week's window: the remark sits under "Tue · Input · Ranger · Review", though the meeting never stood on this week's Tuesday.
- Should be: one item for the meeting on the day it stands on (D340), with the remark under it.

**Cause** — `ui/changesmodel.ts anchorOf` and `itemOf` (via `entriesOf` / `byItem`): a line that touches none of the window's days falls back to its own date (`|| r.date`). Before this patch such a line was never in the list. The patch lists it but did not change where it is filed.

**Fix** — for a detail line listed because its input stands on the window's days, file it under the day the input stands on: the picked day in a day's window, and in the week's window the first day of the week it stands on now. A tap already goes to where the input stands; I checked `ui/changesjump.ts jumpOf`.

**Before the patch:** the remark was not listed at all, so the "Tue" heading could not appear.

```tsx
// raptor-port/src/zz-proof-fable-4.test.tsx
// @vitest-environment jsdom
/* PROOF 4 (D1, D340) — the line the patch now lists on the day the input stands on is filed under the day it was WRITTEN
   on. In Thursday's window the input has two groups with the same heading; in the week's window a remark written while
   the meeting stood on Tuesday of NEXT week is headed "Tue · Input · …", a day of this week the meeting never stood on.
   (itemOf / anchorOf in ui/changesmodel.ts still take the line's own date.) */
import { it, expect, describe, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { linesFor, byItem } from './ui/changesmodel'
import { INPUTS } from './engine/inputs'
import { commitNewInput, commitInput, draftOf } from './ui/inputedit'
import { DAYS } from './engine/data'
import { SCHED } from './engine/publish'
import { weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const THU = 3, thu = '2026-07-16'
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const row = () => (INPUTS as any[]).find(r => r.title === 'Review')
const save = async (patch: object) => { expect(commitInput(row(), { ...draftOf(row()), ...patch }, [PID.ranger])).toBe(true); await settle() }
const story = async () => {
  as('saber')
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: thu })).toBe(true); await settle()
  as('hunter')
  await save({ start: '2026-07-21' }); await save({ remarks: 'Bring the folder' }); await save({ start: thu })
  as('saber')
}

describe('PROOF 4 — where the window files the remark written while the meeting stood in next week', () => {
  it('Thursday\'s window: the meeting is ONE item (D340), the remark under it', async () => {
    await story()
    const groups = byItem(linesFor([thu]), false, [thu])
    const mine = groups.filter(g => g.title === 'Input · Ranger · Review')
    expect(mine.flatMap(g => g.entries).some(e => e.to === 'Bring the folder'), 'the remark is listed on Thursday').toBe(true)
    expect(mine.length, 'groups headed "Input · Ranger · Review" in Thursday\'s window').toBe(1)
  })
  it('the week\'s window: no heading names Tuesday — the meeting never stood on this week\'s Tuesday', async () => {
    await story()
    const wk = weekDates(CURWEEK)
    const titles = byItem(linesFor(wk), true, wk).map(g => g.title)
    expect(titles.filter(t => t.startsWith('Tue · ')), 'headings that say Tuesday').toEqual([])
  })
})
```
Fails with: `groups headed "Input · Ranger · Review" in Thursday's window: expected 2 to be 1`; and `headings that say Tuesday: expected ['Tue · Input · Ranger · Review'] to deeply equal []`.

---

## Finding 7 — History's bubble does not tell the line the window now lists and counts (D1 — a door the patch did not reach)

**Setup → action → screen → should be**
- Saber files a meeting on Thursday. Hunter moves it to Tuesday, writes a remark, and moves it back.
- Screen: Thursday counts the remark and Thursday's window lists it, but the History bubble on the meeting's own row on Thursday tells only the filing and the two moves.
- Should be: the bubble tells the same lines the window lists for that day.

**Cause** — `ui/histbubble.ts`: `storyOf`, `seatInputLines` and the dots' pass (about line 513) still pick an input's lines by each line's own date (`rowTouches(r, day)`). `ui/pendlist.ts` (about line 186, "To go out" finding a line's who and when) reads the same way; I did not prove a fault there.

**Fix** — the bubble and the dots must use the same rule as the window: an input's detail lines belong to the days the input stands on now. Use one shared rule, not a second copy.

**Before the patch:** the bubble was the same, but the window did not list the line either, so the two agreed.

```tsx
// raptor-port/src/zz-proof-fable-6.test.tsx
// @vitest-environment jsdom
/* PROOF 6 (D1 — a door the patch did not reach) — History's bubble on the meeting's own row still tells its story by
   each line's own date (ui/histbubble.ts storyOf: rowTouches(r, day)). The remark Hunter wrote while the meeting stood on
   Tuesday is listed in Thursday's changes window since this patch, and counted on Thursday, but the bubble on the
   meeting's row on Thursday does not tell it. */
import { it, expect, describe, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { linesFor, chgDayNew } from './ui/changesmodel'
import { INPUTS } from './engine/inputs'
import { commitNewInput, commitInput, draftOf } from './ui/inputedit'
import { DAYS } from './engine/data'
import { SCHED } from './engine/publish'
import { storyOf } from './ui/histbubble'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const THU = 3, thu = '2026-07-16', tue = '2026-07-14'
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const row = () => (INPUTS as any[]).find(r => r.title === 'Review')
const save = async (patch: object) => { expect(commitInput(row(), { ...draftOf(row()), ...patch }, [PID.ranger])).toBe(true); await settle() }

describe('PROOF 6 — the History bubble on the meeting\'s row on Thursday', () => {
  it('tells the remark the window lists and the count counts', async () => {
    as('saber')
    const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...d, start: thu })).toBe(true); await settle()
    as('hunter')
    await save({ start: tue }); await save({ remarks: 'Bring the folder' }); await save({ start: thu })
    as('saber')
    expect(chgDayNew(THU), 'Thursday counts the remark').toBe(1)
    const remark = (r: { lbl: string }) => r.lbl.endsWith(' · remarks')
    expect(linesFor([thu]).some(l => l.rows.some(remark)), 'Thursday\'s window lists it').toBe(true)
    const day = document.createElement('div'); day.className = 'day'; day.dataset.day = String(THU)
    const cell = document.createElement('div'); cell.dataset.slot = 'iu:' + row().iid
    day.appendChild(cell); document.body.appendChild(day)
    expect(storyOf(cell).some(remark), 'the bubble on the meeting\'s row on Thursday tells it').toBe(true)
  })
})
```
Fails with: `the bubble on the meeting's row on Thursday tells it: expected false to be true`.

---

## Not proved — looked at, no failing test written

- **Cost of the new `boxes` write.** `engine/editlog.ts push` now works out the four boxes as shown (`signShown`) for every touched, signed day of every line kept. The file's own notes call that look heavy. One action that writes many lines on signed days pays it per line. Not measured.
- **The patch edits the warning collector** (`engine/validate.ts`, the `add` function: `keys`, `shared`). I could not run the full suite, so I did not check whether any test compares whole warning objects, or whether this file falls under the "rules engine stays word for word" ruling (D1537). Worth one look by the host.
- **A merged warning on brand-new rows.** A hide on one new unseen row is covered by the row (I ran this: 1). By reasoning, a hide on a warning shared by two new unseen rows is owned by no row, so it would count beside the two rows — 3 where the single-row case gives 1. Not run.

## Explicit negatives — checked and found nothing

- **Sign-off boxes captured after the action, same week on screen.** I ran each door: an input filed, its remark changed, moved away, deleted and taken off; a ground row added; a ground row's words changed; a row added then Undo then Redo. Each line stored the boxes as the screen showed them afterwards, and Hunter's re-sign read "1 new".
- **Publish, Undo of the publish, the same man signs again:** "1 new".
- **Leave approved on the war on a signed day:** the box stays signed and the line stores it so; consistent.
- **The four fix4 stories for D1** (same week, another week, own move, Undo and Redo of an away remark): the fix4 file passes (30 tests), and my own runs of them agree.
- **A meeting moved away, remarked, moved back, deleted, then the delete undone** (all unseen): counts 1; listed; cleared by the day's "Mark all as seen".
- **A several-day meeting taken off, then put under Unavailable:** each day 1, the clock 1; listed.
- **A several-day meeting moved on by a day** (D4): the day left, the day common and the day reached each read 1, the clock 1.
- **One save that moves a meeting and changes its remark, then my own move on:** counts follow the meeting; listed on its new day.
- **Editing a taken-off meeting after seeing it taken off:** nothing new.
- **A hide on one new row** (D6): covered by the row, counts 1.
- **Hidden warnings under random use** (D6, D7): 210 random runs that included new rows with a medically-down man, hide, flag again, row deleted, man off and on, Undo and Redo broke nothing beyond finding 1.
- **Reload:** half of all random runs reloaded the history before checking; no reload-only break. `boxes` is written with the line and read back by `elogLoad`; no other writer or reader of history lines exists in `src`.
- **The saved-data pages:** `data-schema.md` and `data-model.md` describe `boxes` as the code writes it, including "in the loaded week" — the limit behind finding 2.
- **The mute-key parsing** (`readHidePlace`): the owner ends at the first colon after the prefix; row ids hold no colon; `*` reads as "no single row".
- **Not checked:** multi-squadron views of an input's days, SANS availability inputs, a member's (non-admin) view, saved plans switched in, and the real screen — I ran no browser, by the brief.

## Tidiness notes on the changed lines (filed, not fixed)

- **The same rule in two places.** "Which Undo or Redo line plays a detail" is written once in `engine/editlog.ts elogRowsForDates` and again in `ui/changesmodel.ts newPlaces`. "Which days an input stands on" is likewise held twice (`elogInputDays` from the live inputs; the count's own replay). Finding 1 is those two drifting apart.
- **`inputDetail` is named unclearly:** it returns the input's own place (`inp:<id>`), not a detail.
- **A comment out of step:** the note on `pl` in `ELogRow` (editlog.ts) lists `hide:` and `hide-row:<rid>:` but not the new `hide-row:*:` form.
- **A comment line run on:** the sentence "Input details have no date of their own until counted." was appended to one long line in the header note above `Place`.
- **Reader codes with no key in the file:** "A23, B4, C1", "C2", "A22", "C4". They mean nothing to the next reader.
- **A read loop that also writes:** `newPlaces` sets `p.warningRow = undefined` in the middle of working out the result.
- **Style of the new code:** `engine/warnhide.ts` (`warningOwner`, `hidePlace`, `readHidePlace`) and the `boxes` block in `push` are unspaced and uncommented beside the rest of their files.
- **`hidePlace` returns the old `hide:` form** when no warning matches, and that form skips the new "still stands" check (D7). I found no path that writes it today, but nothing stops one.
- **A leftover name:** `rejection` in `newPlaces` now only gates one branch; the comment above it still reads as if it decided whether the line is a detail.
