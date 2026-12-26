# Opus 5.5, fresh and blind, chat 397, 14 Dec 26: its final message word for word, saved by script from its transcript. It read an exported copy of commit ef0114b80 (D:/raptor-work/397/read2). About 269k tokens. Both failing tests REPRODUCED by the host on this branch (D:/raptor-work/397/fix5/repro-opus.log).

I am Opus, fresh and blind; I read D:/raptor-work/397/read2 (commit ef0114b80).
No compaction happened and no handoff block entered my context. I read nothing outside the copy and no other reader's or walk's report.

I found two faults, each proved by a test that fails now. Both are new: I took the patch back out of the copy, ran both tests against the commit before it (37af95786), and both passed. Then I put the files back byte for byte.

## Finding 1 (most harmful): a new signature is missed in a box you last saw empty (D2 broke it)

**Setup.** Hunter signs Friday's CUR CK box. Saber marks it seen.

**Action.**
1. Hunter puts a man on Friday. Saber has not seen it. The box empties with no line of its own.
2. Saber makes her own change on Friday (adds a ground row). The box shows empty to her, and her own line stores it as empty.
3. Hunter signs CUR CK again. Saber has not seen it.

**What the screen shows.** Friday reads "1 new". The changes window does list Hunter's new "Signed" line as new.

**What it should show.** "2 new": the man, and a signature in a box she last saw empty. This follows D2's own rule, "what you last knew is what it showed", and D3466. The commit before the patch showed 2.

**Cause.** In `ui/changesmodel.ts`, inside `newPlaces`, the `readBoxes` step returns early with `if (box.cur === to) return`. It does this before it records anything, even when the line is yours or seen. Hunter's unseen line had already moved the replayed box to empty. So Saber's own line, whose stored boxes say empty, records nothing about what she knew. Her last known value stays Hunter, so when Hunter re-signs, nothing has changed as far as the count can tell. The builder's own comment says "A known change fixes the comparison point", and the code does not do it. Before the patch, the old guess (`knownEdit`) covered this case. The same early return also affects a known Undo or Redo line.

**Fix — what the app must do.** In `readBoxes`, for a line that is yours or seen:
- Always move the box's current value to the stored value.
- Add a known event with the stored value whenever the last event is not already a known event with that same value, even if the replayed value did not change.
- Clear `contentBox` for that box.

For a line that is new to you, keep the present behaviour.

**Proof** — `raptor-port/src/zz-proof-opus-1.test.tsx` (fails: expected 2, got 1):
```tsx
// @vitest-environment jsdom
import { it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, weekRows, linesFor } from './ui/changesmodel'
import { markSeen } from './state/changes'
import { DAYS } from './engine/data'
import { signShown, SCHED } from './engine/publish'
import { writeSign } from './ui/oilsign'
import { applyDrop, setDrag } from './ui/drag'
import { boardMbtn } from './ui/board'
import { ELOG } from './engine/editlog'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const FRI = 4
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
const cellOn = (row: number): HTMLElement => { const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell); return cell }
const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0)).toBe(true) }
const press = (data: Record<string, string>) => {
  const b = document.createElement('button')
  b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b)
  boardMbtn({ target: b } as any); b.remove()
}
const cur = () => (signShown(FRI) as any).cur || ''

it('Saber sees the CUR CK box empty after her own change; Hunter then signs it again: the new signature is new to her', async () => {
  // 1. Hunter signs Friday's CUR CK; Saber marks it seen
  as('hunter'); writeSign(FRI, 'cur', PID.hunter); await settle()
  as('saber'); expect(markSeen(weekRows())).toBe(true); await settle()
  expect(chgDayNew(FRI)).toBe(0)
  // 2. Hunter puts a man on Friday (unseen): the box empties with no line of its own
  as('hunter'); fromCrewList(PID.ranger, freeRows()[0]!); await settle()
  expect(cur()).toBe('')
  // 3. Saber makes her own change on Friday: the box shows EMPTY to her, and her line records it so
  as('saber'); press({ gradd: String(FRI) }); await settle()
  expect(cur()).toBe('')
  const mine = ELOG.rows[ELOG.rows.length - 1]!
  expect(mine.pid).toBe(PID.saber)
  expect(mine.boxes?.['2026-07-17']?.[0], 'her own line stores the box as she saw it: empty').toBe('')
  expect(chgDayNew(FRI), 'only Hunter\'s man is new').toBe(1)
  // 4. Hunter signs CUR CK again (unseen by Saber)
  as('hunter'); writeSign(FRI, 'cur', PID.hunter); await settle()
  expect(cur()).toBe(PID.hunter)
  // 5. Saber: she last knew the box EMPTY (what it showed after her own change); it now shows Hunter
  as('saber')
  const fresh = linesFor(['2026-07-17']).filter(l => l.fresh).map(l => l.rows[0]!.lbl)
  expect(fresh.some(l => l.startsWith('Signed')), 'the window lists the new signature as new').toBe(true)
  expect(chgDayNew(FRI), 'Hunter\'s man AND his new signature in a box she last saw empty').toBe(2)
})
```

## Finding 2: Tuesday keeps "1 new" that "Mark all as seen" cannot clear (D5 together with D1)

**Setup.** Saber files a meeting on Thursday, on the programme.

**Action.**
1. Hunter takes it off Thursday's programme (the reject, ✕). Saber has not seen it.
2. Hunter moves the meeting, still off the programme, to Tuesday. Saber has not seen it.
3. Saber opens Tuesday's changes window and presses "Mark all as seen".

**What the screen shows.** Tuesday reads "1 new" before the press and still "1 new" after it. Its window lists nothing new, so the button is greyed. The day is stuck until Thursday's window, or the week's, is marked too.

**What it should show.** Tuesday at 0 after "Mark all as seen". The promise (D170, D3501) is that a day reads new only while a line on it is new to you, and the fix's own after-each check says the same.

**Cause.** Since D5, the reject line also changes the input's "filed" detail (`newPlaces`: `if (input) set(...)` now runs for rejection lines). That detail is counted on every day where the replay says the input is present. Moving the input to Tuesday made it "present" on Tuesday, even though it is off the programme. Meanwhile, the window's list of an input's lines (`engine/editlog.ts` `elogInputDays`) skips inputs that are off the programme (`input.acc === 'r'`). So Thursday's reject line is never listed on Tuesday and cannot be marked there, but the count keeps counting it on Tuesday. The two halves use different rules for which days an input's lines belong to. Before the patch, a reject line touched only whether the input stood on the day, and the test passes there.

**Fix — what the app must do.** The count and the window must use one rule for which days an input's details belong to. My recommendation is to fix the count side:
- An input that is off the programme stands on no day. When a dates line moves an input whose replayed filing is off the programme, it writes no "now on this day".
- An input's details are counted only on days where the input stands and is not off the programme.

The other way round is to make `elogInputDays` keep inputs that are off the programme. That would list the reject line on Tuesday, but Tuesday would still say "1 new" for a meeting that is not on its programme.

**Proof** — `raptor-port/src/zz-proof-opus-2.test.tsx` (fails: expected [1, 0], got [1, 1]):
```tsx
// @vitest-environment jsdom
import { it, expect, beforeEach } from 'vitest'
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
const TUE = 1, THU = 3, tue = '2026-07-14', thu = '2026-07-16'
const onBoard = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')

it('Hunter takes Saber\'s meeting off Thursday\'s programme, then moves it to Tuesday; Saber marks Tuesday seen: Tuesday must not keep "1 new"', async () => {
  onBoard('saber')
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: thu })).toBe(true); await settle()
  expect(meeting().acc).toBe('g')
  onBoard('hunter')
  expect(unacceptInput(THU, meeting())).toBe(true); afterSchedMutate(); await settle()
  expect(meeting().acc).toBe('r')
  expect(commitInput(meeting(), { ...draftOf(meeting()), start: tue }, [PID.ranger])).toBe(true); await settle()
  expect(meeting().acc).toBe('r')
  onBoard('saber')
  const before = chgDayNew(TUE)
  // Tuesday's changes window, "Mark all as seen"
  const fresh = linesFor([tue]).filter(l => l.fresh)
  if (fresh.length) markSeen(fresh.flatMap(l => l.rows))
  await settle()
  const left = linesFor([tue]).filter(l => l.fresh).length
  expect(left, 'Tuesday\'s window lists nothing new any more').toBe(0)
  expect([before, chgDayNew(TUE)], 'Tuesday before and after "Mark all as seen"').toEqual([before, 0])
})
```

## Not proved (a suspicion only)
The same split between the count and the window can happen in two rarer cases. Both need a detail line written while the input stood in another week, and then:
- the input stops belonging to the squadron in view (a posting), so `inputsOnDay(UNIT, …)` drops it while the count's replay still has it present; or
- it is a SANS availability record hidden on that day.

I wrote no test for either.

## Explicit negatives — checked, nothing found
- **A box emptied by a line written with another week on screen** (the line carries no boxes): the box does not count by itself, and "Mark all as seen" clears the day. I tested this and it passed, so I deleted that test.
- **A box emptied with no line at all** (for example ▲/▼): a box whose last change you knew is skipped (`k === n-1`), so it never counts by itself.
- **The box replay in other orders**: an unseen sign then an unseen emptying; an emptying and its Undo; the same after a reload; Redo; a seen emptying then an unseen re-sign; an explicit "Sign-off cleared"; a publish (its quiet emptying). All behave as the rulings say.
- **D1**: a detail line and its Undo and Redo lines written in another week are listed on the live days. The step lookup and the Undo's choice of day match the count's replay. The "does this day have lines" check uses the same live days. The week list's earlier "overlaps the week" test and the new day-by-day test agree.
- **D3**: taking the highest number across every known event gives the same result as before for cells. For inputs, it now correctly keeps Thursday after a later known save on Tuesday. A known edit of a meeting that is off the programme could wrongly mark it "present", but D5's filed detail hides that, so nothing visible.
- **D4**: the dates detail counts only on days common to both spans. Arrival and departure days count through "present on the day" alone. The week clock still counts the input once.
- **D5**: taken off and put back, under the programme or Unavailable; taken off then moved out of the week; taken off, moved, then accepted again on the new day. All correct apart from Finding 2.
- **D6**: no other reader uses the warnings' new `keys` or `shared` fields, and no JSON or digest compares warnings, so the extra fields change no signature or pending result. A whole-day contributor (no key) gives `*`.
- **D7**: the memo keyed on the warning list's identity is sound, because the list is cached until the next validate. The tag memo does not read hides.
- **The saved record**: `boxes` is written as each line is kept and read back with its shape checked. Older lines without it still load.

## Tidiness notes (filed, not fixed)
- `engine/editlog.ts` `push`: the boxes block is packed onto a few lines, with a leading-semicolon statement and no spaces, unlike the rest of the file.
- The comment above `elogInputDays` ("including the particular Undo or Redo line…") describes `elogRowsForDates`, not the function it sits on.
- `elogInputDays` returns a map keyed by input, not days. `inputDetail` returns the input's own place, not a detail. Both names mislead.
- In `ui/changesmodel.ts` `newPlaces`, the output loop changes `p.warningRow` while reading. This is a side effect in a reader, after `observed` was already built from the old value.
- `readBoxes`' comment opens with review codes ("A23, B4, C1"). `Place.warningKey` has no comment, while its neighbours do.
- A sentence is glued onto the end of a long line in the big header comment ("Input details have no date of their own until counted.").
- `engine/validate.ts` line 805 crams the merge logic (keys, shared) onto one long line.
