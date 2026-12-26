<!-- GPT-6.3 Astra, a fresh session, blind (his D4003), chat 386, 13 Dec 26: its final message word for word (codex exec -o). It read an exported copy of commit bb611afc4 (D:/raptor-work/386/read3). Tokens: 4,721,148 input (4,579,200 cached), 15,867 output. -->

# Blind code review — fix round 3

**Five faults proved. Three introduced by this patch, two still present from before. I recommend another fix round.**

I reviewed the exported copy of `claude/draft-count-handover-360` at `bb611afc4`, against the supplied patch from `3fdf725cc`. I did not read another reader’s report or a walk report.

| Rank | Finding | Result | Before this patch |
|---|---|---|---|
| 1 | Moving a meeting from Ground to Unavailable goes unnoticed | 0 instead of 1 | Same fault |
| 2 | Editing a remark again loses a change on the day the meeting left | 0 instead of 1 | Introduced |
| 3 | Mark all as seen leaves a count that cannot be cleared from that week | 1 instead of 0 | Introduced |
| 4 | Removing one of two rows hides a change that still stands on the other | 1 instead of 2 | Introduced |
| 5 | An earlier Undo makes a restored signature count twice | 2 instead of 1 | Same fault |

The comparisons with the previous version come from reading the supplied patch. I ran the proof tests against the current copy only.

## 1. A meeting moved under Unavailable goes unnoticed

**C2 · High · Proof 4**

**Setup.** Saber files Ranger’s Thursday meeting. It stands on the Ground Programme.

**Action.** Hunter presses Reject, then accepts it under Unavailable. Saber has marked neither action seen.

**What shows.** After Reject, Thursday correctly reads “1 new”. Once Hunter accepts the meeting under Unavailable, Thursday returns to the History button and the week’s clock drops to zero.

**What should show.** Thursday and the week should both show one new change. The meeting has moved from the programme to Unavailable. That matters to the person planning the day.

I reproduced this using the app’s own Reject and Unavailable buttons.

**Cause.** `ui/changesmodel.ts`, `newPlaces`, in the handling of `:filed` changes involving rejection. Both Ground and Unavailable become the same value, meaning present. The two actions therefore cancel each other even when the destination changed.

**Fix instructions**

1. Keep whether the input stands on the day and where it is filed as separate facts.
2. Preserve the actual filing before rejection and after acceptance.
3. Compare the last known filing with the final filing whenever the input stands on the day again.
4. Count Ground → rejected → Ground as zero if unseen, and Ground → rejected → Unavailable as one.
5. Keep a rejection that still stands as one removal. Check both directions, Undo, Redo and a reload.

**Previous version.** The same rejection handling was already there.

## 2. Editing a remark again erases the change on the day left behind

**C2 · High · Proof 2**

**Setup.** Hunter files a Thursday meeting. Saber changes its remark to “Room 1”. Saber now knows the Thursday meeting exists through his own edit.

**Action.** Hunter moves it to Tuesday. Saber edits that same remark on Tuesday to “Room 2”, without marking the move seen.

**What shows.** Thursday correctly reads “1 new” immediately after the move. Editing the Tuesday remark makes Thursday’s count disappear.

**What should show.** Thursday should keep “1 new”. Saber changed the remark on Tuesday. He did nothing that acknowledged the removal from Thursday. This is the distinction in D3955.

**Cause.** `ui/changesmodel.ts`, `newPlaces`, where the app works out which days a person knew an input occupied. It examines only the latest known edit of each detail. Once the second remark is saved, the first remark stops supplying evidence that Saber knew the meeting stood on Thursday.

**Fix instructions**

1. Continue comparing the remark once across the whole input.
2. Separately remember every known save that established the input’s presence on a day.
3. For each day, retain the latest such observation alongside the latest known arrival or departure.
4. A later remark on Tuesday must leave Thursday’s earlier observation intact.
5. Repeat the proof with a title, time and shared membership change, including a move across weeks.

**Previous version.** Introduced by this patch. The previous separate Thursday remark retained that observation.

## 3. Mark all as seen leaves an empty list with “1 new”

**C2 · High · Proof 1**

**Setup.** Saber files a Thursday meeting.

**Action.** Hunter moves it to the following week, adds “Bring the folder” there, then moves it back to Thursday. Saber opens the original week’s changes and marks everything seen.

**What shows.** The week's New to you list has no entries left. Thursday still reads “1 new” and the week’s clock still reads 1. The button for marking entries seen is now disabled.

**What should show.** The remark should be available to read and acknowledge from the week where it now counts. After acknowledging it, both numbers should clear.

**Cause.** Three parts now disagree.

- `ui/changesmodel.ts`, `newPlaces`, correctly brings the changed remark back to Thursday.
- `ui/changesmodel.ts`, `linesFor`, still selects its history line only by the dates on which it was written.
- `ui/ChangesWindow.tsx`, the Mark all as seen button, passes only the listed lines to `state/changes.ts`, `markSeen`.

The remark remains unseen in the following week.

**Fix instructions**

1. Keep track of which unseen history lines account for each input detail that still differs.
2. Make those lines readable from the day and week where their difference now counts, retaining their true original dates.
3. Include the relevant lines in Mark all as seen, once each.
4. Leave unrelated changes in the other week untouched.
5. Check that every positive day count has something the person can acknowledge there. After marking the whole week seen, its clock and day counts should clear.
6. Repeat with a move within one week, a move between weeks, Undo, Redo and a reload.

**Previous version.** Introduced by this patch. Previously the remark made away was missed on the returning Thursday altogether. This patch fixes its arrival in the count but leaves its acknowledgement behind.

## 4. A hidden warning still stands on the surviving row

**C4 · Medium · Proof 5**

**Setup.** Saber creates two Monday ground rows with the same title and the same medically unavailable person. The two produce an identical warning, shown once.

**Action.** Hunter hides that warning and removes the first row.

**What shows.** The surviving row still has the hidden warning. Saber sees “1 new”.

**What should show.** Saber should see “2 new”. One row was removed. The warning on the surviving row was hidden. Both changes still stand.

**Cause.** `engine/validate.ts`, the `add` inside validation, combines identical warnings before `state/changelines.ts`, `changeLinesFor`, looks for their owner. Finding one displayed warning is therefore insufficient to establish that only one row owns it.

`ui/changesmodel.ts`, `newPlaces`, then drops the hide when the first row disappears, even though the same hidden warning survives.

**Fix instructions**

1. When identical warnings are combined, retain every distinct row that contributed to the warning.
2. Assign a single owner only when all contributions belong to the same row.
3. Keep shared warnings independent of a single row’s removal.
4. Before dropping a hide with a removed row, check whether that same warning still stands elsewhere on the day.
5. Check removal in either order, the last remaining row’s removal, Undo, flagging again and a reload.

**Previous version.** Introduced by this patch. Previously the hide counted separately, which was correct for this shared case.

## 5. An earlier Undo makes the same signature count again

**C1 · Medium · Proof 3**

**Setup.** Saber signs Friday’s CUR CK box. He adds Ranger to a programme row, then presses Undo. His signature comes back. Friday correctly has nothing new to Saber.

**Action.** Hunter adds Ranger and puts Saber’s name back in CUR CK. Saber has seen neither action.

**What shows.** Friday reads “2 new”.

**What should show.** Friday should read “1 new”. Ranger has been added. CUR CK shows exactly the name Saber last knew.

**Cause.** `ui/changesmodel.ts`, `newPlaces`, uses `knownEdit` to decide whether Saber knew the box had emptied. Any known edit after the last signature qualifies. That includes Saber’s Undo, even though the Undo restored his signature. The later unseen emptying is consequently treated as known.

**Fix instructions**

1. Establish what each sign-off box actually showed after a known edit or reversal.
2. When an Undo restores a signature, retain that restored name as the viewer’s last known value.
3. Treat an emptying as known only when the known action actually left that box empty.
4. Compare the later signature against that value.
5. Preserve the existing cases where a genuinely known empty box is signed again, and where an unseen signing followed by clearing adds nothing.

**Previous version.** The previous version always treated the intermediate empty box as known. This case therefore still fails.

---

## Checks that found nothing else

| Area checked | Result |
|---|---|
| **C1 — straightforward re-signing** | I found nothing else in the two supplied same-name cases, the known-empty case, or an unseen signing followed by clearing. |
| **C2 — ordinary moves** | I found nothing else when a remark was changed with the move, changed away and put back, changed away and retained, or undone and redone in another week before returning. |
| **C2 — shared inputs** | I checked a shared meeting moved away, given a different remark and an additional person, then returned. The remark and additional person correctly counted separately. |
| **C2 — deletion and restoration** | I checked that shared meeting through deletion, Undo, Redo, another Undo and reading the saved history back. The counts were correct throughout. Marking both relevant days seen cleared the clock. |
| **C3 — programme crowd** | I found no empty place in either the week's programme or the Scheduler Board. The two names, add button, day figures and Undo were correct in the supplied test. |
| **C4 — singly owned warning** | I found nothing else in the supplied single-row removal case. The existing checks for two separate clashes and for flagging a clash again also passed. |
| **People and views** | I checked the separate member and admin counts, the issued face, working draft, saved-plan look, pending count, day details, week clock, changes window and OG tags. I found no additional fault in those paths. |
| **Saved history** | I checked that the saved place and before-and-after values are read back, including the new warning place. I found no additional loss in the history reader. |
| **Publishing** | I found nothing else in the existing checks for publishing, withdrawing, pending changes and the issued face carrying no new count. |

These are code and unit-test checks. I made no browser measurements.

### Button heights

I compared the new sizing rules with the actual buttons and their earlier styling.

| Button | PC | Phone | Assessment |
|---|---:|---:|---|
| Templates | 22 px | 22 px | Matches the recorded original height. |
| Publish day | 25 px | 23 px | Matches the recorded original heights. |
| Publish AL | 25 px | 23 px | Uses the same styling and dimensions as Publish day. |
| Unpublish | Natural, maximum 25 px | Natural, maximum 23 px | Keeps its previous natural height unless the letters would make it exceed the limit. |
| Withdraw — confirm | Natural, maximum 25 px | Natural, maximum 23 px | Same treatment as Unpublish. |
| History, count, selector and ⓘ | Unchanged | Unchanged | The new sizing rules do not select them. |

Templates occupies 25 px including its margins on a PC and 23 px on a phone. That reserves the Publish button’s space when Publish is absent.

The Scheduler Board uses a separate container. These new heights do not apply there. View-only Sched has no edit-button line.

**I found no proved button-sizing fault.** Exact agreement on the physical PC and phone remains unverified, as required by the no-browser instruction.

### Tidiness — filed here, unchanged

- The revised Edit log documentation still directs the reader to `netLines` for the day’s count. The current new-count work is in `newPlaces` and `freshOf`. That reference should be updated.
- The comment saying that only a known edit changes what the viewer last knew overstates what `knownEdit` establishes. It remembers an edit’s position in history, without establishing what happened to the signature.
- The warning writer and reader separately construct and interpret the new warning place. One shared definition would reduce the chance of them drifting apart.

### Test results

| Test file | Passed | Failed |
|---|---:|---:|
| `draft-count-fix3.test.tsx` | 9 | 0 |
| `draft-count-fix2.test.tsx` | 14 | 0 |
| `draft-count-fresh.test.tsx` | 43 | 0 |
| `draft-count-after-undo.test.tsx` | 16 | 0 |
| Five new failing proofs | 0 | 5 |
| New shared-input control | 1 | 0 |
| **Total** | **83** | **5** |

Every file was run separately with Vitest from `raptor-port`. No packages installed, no build, no browser, no full suite. Only the six proof files were added to the throwaway copy. No application or documentation changes, commit or push.

**Rulings:** None.

---

# Full proof tests

## Proof 1 — the count that Mark all as seen cannot clear

`raptor-port/src/zz-proof-astra-1.test.tsx`

```tsx
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage } from './state/view'
import { chgDayNew, weekNew, linesFor } from './ui/changesmodel'
import { markSeen } from './state/changes'
import { INPUTS } from './engine/inputs'
import { commitNewInput, commitInput, draftOf } from './ui/inputedit'

useMsqWorld()
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched') }
const row = () => INPUTS.find(r => r.title === 'Review')!
const save = async (patch: object) => {
  expect(commitInput(row(), { ...draftOf(row()), ...patch }, [PID.ranger])).toBe(true)
  await Promise.resolve()
}
const thu = '2026-07-16'
const file = async () => {
  as('saber')
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review',
    date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: thu })).toBe(true)
  await Promise.resolve()
}

it('Mark all as seen clears the week after a meeting returns with a remark', async () => {
  await file()
  as('hunter')
  await save({ start: '2026-07-21' })
  await save({ remarks: 'Bring the folder' })
  await save({ start: thu })
  as('saber')
  const dates = Array.from({ length: 7 }, (_, i) => '2026-07-' + (13 + i))
  const fresh = () => linesFor(dates).filter(l => l.fresh)
  expect(chgDayNew(3)).toBe(1)
  expect(markSeen(fresh().flatMap(l => l.rows))).toBe(true)
  await Promise.resolve()
  expect(fresh()).toHaveLength(0)
  expect([chgDayNew(3), weekNew()]).toEqual([0, 0])
})
```

Failed at the final check. Received `[1, 1]`.

## Proof 2 — the forgotten Thursday removal

`raptor-port/src/zz-proof-astra-2.test.tsx`

```tsx
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage } from './state/view'
import { chgDayNew, weekNew } from './ui/changesmodel'
import { INPUTS } from './engine/inputs'
import { commitNewInput, commitInput, draftOf } from './ui/inputedit'

useMsqWorld()
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched') }
const row = () => INPUTS.find(r => r.title === 'Review')!
const save = async (patch: object) => {
  expect(commitInput(row(), { ...draftOf(row()), ...patch }, [PID.ranger])).toBe(true)
  await Promise.resolve()
}
const thu = '2026-07-16'
const file = async () => {
  as('hunter')
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review',
    date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: thu })).toBe(true)
  await Promise.resolve()
}

it('editing the same remark again on Tuesday keeps the known Thursday removal', async () => {
  await file()
  as('saber')
  await save({ remarks: 'Room 1' })
  expect(chgDayNew(3)).toBe(0)
  as('hunter')
  await save({ start: '2026-07-14' })
  as('saber')
  expect(chgDayNew(3)).toBe(1)
  await save({ remarks: 'Room 2' })
  expect(draftOf(row()).start).toBe('2026-07-14')
  expect(chgDayNew(3)).toBe(1)
})
```

Failed at the final check. Received `0`.

## Proof 3 — a signature restored by Undo

`raptor-port/src/zz-proof-astra-3.test.tsx`

```tsx
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage, setBoardDay } from './state/view'
import { DAYS } from './engine/data'
import { signShown } from './engine/publish'
import { writeSign } from './ui/oilsign'
import { applyDrop, setDrag } from './ui/drag'
import { globalUndo } from './undo/timeline'
import { chgDayNew } from './ui/changesmodel'

useMsqWorld()
it('my Undo restored my signature before the unseen edit and re-signing', async () => {
  const as = (who: 'saber' | 'hunter') => {
    signInAs(who); setPage('editsched'); setBoardDay(4)
  }
  as('saber')
  const cell = document.createElement('div')
  cell.dataset.fill = 'a:4.' + DAYS[4].allhands.findIndex((r: any) => !r.who) + '.+'
  document.body.append(cell)
  const add = async () => {
    setDrag({ kind: 'roster', id: PID.ranger })
    expect(applyDrop(cell, 0, 0)).toBe(true)
    await Promise.resolve()
    expect(signShown(4).cur || '').toBe('')
  }
  writeSign(4, 'cur', PID.saber)
  await add()
  expect(globalUndo().ok).toBe(true)
  await Promise.resolve()
  expect(signShown(4).cur).toBe(PID.saber)
  expect(chgDayNew(4)).toBe(0)
  as('hunter')
  await add()
  writeSign(4, 'cur', PID.saber)
  await Promise.resolve()
  as('saber')
  expect(signShown(4).cur).toBe(PID.saber)
  expect(chgDayNew(4)).toBe(1)
})
```

Failed at the final check. Received `2`.

## Proof 4 — Ground to Unavailable through Reject

`raptor-port/src/zz-proof-astra-4.test.tsx`

```tsx
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage } from './state/view'
import { chgDayNew, weekNew } from './ui/changesmodel'
import { accCtl } from './ui/html'
import { routeClick } from './ui/interactions'
import { INPUTS } from './engine/inputs'
import { commitNewInput, draftOf } from './ui/inputedit'

useMsqWorld()
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched') }
const row = () => INPUTS.find(r => r.title === 'Review')!
const thu = '2026-07-16'
const file = async () => {
  as('saber')
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review',
    date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: thu })).toBe(true)
  await Promise.resolve()
}

it('a meeting moved from Ground to Unavailable is new', async () => {
  await file()
  expect(row().acc).toBe('g')
  as('hunter')
  const press = (dest: string) => {
    const wrap = document.createElement('div')
    wrap.innerHTML = accCtl(3, row())
    const b = wrap.querySelector<HTMLButtonElement>('[data-acc="' + dest + '"]')!
    b.onclick = routeClick
    b.click()
  }
  press('x')
  await Promise.resolve()
  expect(row().acc).toBe('r')
  as('saber')
  expect(chgDayNew(3)).toBe(1)
  as('hunter')
  press('u')
  await Promise.resolve()
  expect(row().acc).toBe('u')
  as('saber')
  expect([chgDayNew(3), weekNew()]).toEqual([1, 1])
})
```

Failed at the final check. Received `[0, 0]`.

## Proof 5 — the surviving hidden warning

`raptor-port/src/zz-proof-astra-5.test.tsx`

```tsx
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { setPage, setBoardDay, toggleWarnOff } from './state/view'
import { chgDayNew } from './ui/changesmodel'
import { boardMbtn } from './ui/board'
import { writeSlot, writeText } from './state/store'
import { validate, workingWarn } from './engine/validate'
import { hideKey, hideDetail } from './engine/warnhide'
import { schedWriteValue, SCHED_TYPES } from './state/sched-commit'

useMsqWorld()
it('a hide still visible on a second row counts beside the first removal', async () => {
  const as = (who: 'saber' | 'hunter') => {
    signInAs(who); setPage('editsched'); setBoardDay(0)
  }
  const press = (data: object) => {
    const b = document.createElement('button')
    b.className = 'mbtn'
    Object.assign(b.dataset, data)
    document.body.append(b)
    boardMbtn({ target: b } as any)
    b.remove()
  }
  as('saber')
  const i = DAYS[0].ground.length
  for (const n of [i, i + 1]) {
    press({ gradd: '0' })
    writeText('gr:0.' + n + '.prog', 'Review')
    writeSlot('g:0.' + n, 'divot')
  }
  await Promise.resolve()
  validate()
  as('hunter')
  const warnings = () => workingWarn().byDay[0].warns
  const w = warnings().find((x: any) => x.key === 'g:0.' + i)
  expect(w).toBeTruthy()
  const key = hideKey(w)
  schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(key),
    { key: hideDetail(true, 0, w.msg) })
  await Promise.resolve()
  validate()
  press({ grdel: '0.' + i })
  await Promise.resolve()
  validate()
  expect(DAYS[0].ground).toHaveLength(i + 1)
  expect(warnings().find((x: any) => hideKey(x) === key)?.off).toBeTruthy()
  as('saber')
  expect(chgDayNew(0)).toBe(2)
})
```

Failed at the final check. Received `1`. The preceding check confirms the warning remains hidden.

## Proof 6 — passing control for the shared meeting

`raptor-port/src/zz-proof-astra-6.test.tsx`

```tsx
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage } from './state/view'
import { dayCounts, weekNew, linesFor } from './ui/changesmodel'
import { globalUndo, globalRedo } from './undo/timeline'
import { elogLoad } from './engine/editlog'
import { markSeen } from './state/changes'
import { INPUTS } from './engine/inputs'
import { commitNewInput, commitInput, draftOf, removeInput } from './ui/inputedit'

useMsqWorld()
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched') }
const row = () => INPUTS.find(r => r.title === 'Review')!
const save = async (patch: object) => {
  expect(commitInput(row(), { ...draftOf(row()), ...patch }, [PID.ranger])).toBe(true)
  await Promise.resolve()
}
const thu = '2026-07-16'
const file = async () => {
  as('saber')
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review',
    date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: thu })).toBe(true)
  await Promise.resolve()
}

it('shared meeting, changed away, deleted and restored', async () => {
  await file()
  const group = [PID.ranger, PID.hunter]
  const edit = async (patch: object, people: string[] = group) => {
    expect(commitInput(row(), { ...draftOf(row()), ...patch }, people)).toBe(true)
    await Promise.resolve()
  }
  await save({ remarks: 'Room 1' })
  await edit({})
  as('hunter')
  await edit({ start: '2026-07-14' })
  await edit({ remarks: 'Room 2' }, [...group, PID.saber])
  await edit({ start: thu }, [...group, PID.saber])
  const counts = () => {
    const unseen = (r: any) => r.pid === PID.hunter
    const c = dayCounts(unseen)
    return [c['2026-07-14']!.fresh, c[thu]!.fresh, weekNew(unseen)]
  }
  expect(counts()).toEqual([0, 2, 2])
  expect(removeInput(row())).toBe(true)
  await Promise.resolve()
  expect(counts()).toEqual([0, 1, 1])
  expect(globalUndo().ok).toBe(true)
  await Promise.resolve()
  expect(counts()).toEqual([0, 2, 2])
  expect(globalRedo().ok).toBe(true)
  await Promise.resolve()
  expect(counts()).toEqual([0, 1, 1])
  expect(globalUndo().ok).toBe(true)
  await Promise.resolve()
  elogLoad()
  expect(counts()).toEqual([0, 2, 2])
  as('saber')
  expect(markSeen(linesFor([thu, '2026-07-14']).flatMap(l => l.rows))).toBe(true)
  expect(weekNew()).toBe(0)
})
```

Passed, including the saved-history check and final acknowledgement.