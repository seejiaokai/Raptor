<!-- GPT-6.3 Astra, a fresh session, blind (his D4003), chat 397, 14 Dec 26: its final message word for word (codex exec -o). It read an exported copy of commit ef0114b80 (D:/raptor-work/397/read3). Tokens: 4,794,221 input (4,622,720 cached), 13,120 output. All six failures REPRODUCED by the host on this branch (D:/raptor-work/397/fix5/repro-astra.log). -->

# Blind code review — chat 397

**Six failures confirmed. I recommend another fix round before approval.**

I reviewed the exported copy of `ef0114b80`, against the supplied changes from `37af95786`. I saw no other reader’s report or walk report.

All **148 existing tests passed**. My seven additional tests produced **six failures and one passing comparison**. All six failures occur with newly created data and survive reloading the history.

The comparisons with the previous version below come from reading the supplied changes. I did not run that version.

## 1. A restored sign-off goes unnoticed when the meeting was edited from another week

**High priority — introduced by this patch.**

- **Setup:** Saber files a Thursday meeting and signs CUR CK.
- **Action:** With next week open, Saber edits Thursday’s meeting time. Back on Thursday, the signature has disappeared. Hunter puts Saber's name back.
- **Actual:** The changes window lists the new signature, but Thursday shows no new count.
- **Expected:** Thursday shows **1 new**. The box was empty when Saber last knew it.

The identical test passes when Thursday’s week remains open.

**Cause:** `engine/editlog.ts`, `push`, saves the sign-off boxes only for dates in the loaded week. `ui/changesmodel.ts`, `newPlaces` and `readBoxes`, consequently compare the restored signature with the earlier signature, missing the empty box between them. The previous version's removed comparison accounted for this particular order of actions.

**Fix instructions**

1. Find every affected day of a saved input, including days outside the loaded week.
2. Work out what each affected day's sign-off boxes show after that save, using that day's own schedule.
3. Keep those results with the history line, including Undo and Redo.
4. Compare the next signature with the last known result for that day.
5. Repeat the proof with the affected week open and closed. Both must give the same answer.

## 2. A rejected meeting leaves a count with nothing to mark seen

**High priority — appears to predate this patch.**

- **Setup:** Saber files Thursday’s meeting. Hunter adds a remark that Saber has not marked seen.
- **Action:** Saber rejects the meeting, then moves the still-rejected meeting to Tuesday.
- **Actual:** Tuesday shows **1 new**. Its New to you list is empty, so there is nothing to mark seen.
- **Expected:** Tuesday shows no new count.

**Cause:** `ui/changesmodel.ts`, `newPlaces`, treats moving the dates as putting the meeting onto Tuesday even though it remains rejected. `engine/editlog.ts`, `elogInputDays`, correctly excludes the rejected meeting when selecting the lines for Tuesday.

**Fix instructions**

1. Keep the meeting's dates and whether it stands on the schedule separately.
2. When the dates change, check its filing before recording an arrival or departure.
3. Keep a rejected meeting off the schedule until an acceptance actually restores it.
4. Use the same answer for the count and the window.
5. Check the day and week after moving it, accepting it again, undoing and redoing.

## 3. The weekly clock loses a change when a shared meeting gains a day and a person

**Medium priority — appears to predate this patch.**

- **Setup:** Saber knows a Thursday meeting for two people.
- **Action:** Hunter extends it through Friday and adds a third person.
- **Actual:** Thursday shows **2 new**, Friday shows **1 new**, and the weekly clock shows only **1**.
- **Expected:** The weekly clock shows **2**. The meeting changed and a person joined it. Friday's arrival does not add a third change.

Marking the week seen clears all three numbers.

**Cause:** `ui/changesmodel.ts`, `unitsOf`, treats the meeting as newly filed across the entire week because it arrived on Friday. That also absorbs the separate membership change on Thursday.

**Fix instructions**

1. Decide whether the input is newly present separately for each day.
2. Include its people in the single arrival count on Friday.
3. Keep the separate person added to the meeting already known on Thursday.
4. Combine the week's results, counting each surviving change once.
5. Repeat with people removed, several people added and a meeting extended across weeks.

## 4. Deleting a rejected input and undoing it produces a false change

**Medium priority — appears to predate this patch.**

- **Setup:** Saber files and rejects a Thursday meeting.
- **Action:** Hunter deletes it and presses Undo before Saber sees either action.
- **Actual:** The meeting is back in its original rejected state, yet Thursday shows **1 new**.
- **Expected:** No new count. Both history entries should remain.

Marking the two entries seen clears the false count.

**Cause:** `state/changelines.ts`, `inputLines`, records deletion as removing an input that was present. `ui/changesmodel.ts`, `newPlaces`, reverses that operation into an arrival, even though the restored input is rejected.

**Fix instructions**

1. Record whether the input stood on the schedule immediately before deletion.
2. Preserve its rejection when reversing the deletion.
3. Restore only the presence and filing that genuinely existed before deletion.
4. Keep both history entries.
5. Repeat for a rejected input, an accepted input and an input under Unavailable.

## 5. An overseas duty put back under Unavailable still counts as new

**Medium priority — introduced by this patch.**

- **Setup:** Saber files an overseas duty. It appears under Unavailable automatically.
- **Action:** Hunter rejects it and immediately files it under Unavailable again.
- **Actual:** The duty is back in the same place, but Saber sees **1 new**.
- **Expected:** No new count. Both entries remain in the window.

**Cause:** `state/changelines.ts`, `inputLines` and `filOf`, already recognise that an overseas duty can be under Unavailable without an explicit filing mark. The saved comparison values nevertheless use the underlying marks. The new handling of rejection and acceptance in `ui/changesmodel.ts`, `newPlaces`, compares those different marks as different destinations.

The previous version omitted these rejection and acceptance lines from the separate filing comparison.

**Fix instructions**

1. Save the actual destination before and after each filing change.
2. Treat automatic and explicitly selected Unavailable as the same destination.
3. Apply the same rule to an overseas duty placed on the programme.
4. Retain the distinction between rejected, programme and Unavailable.
5. Check that a return to the original destination counts zero and a different destination counts one.

## 6. A remark brought back from another week is labelled with the wrong weekday

**Medium priority — newly exposed by this patch.**

- **Setup:** Saber moves Thursday’s meeting to next Tuesday. Hunter adds a remark there.
- **Action:** Saber moves the meeting back to Thursday and opens this week's New to you list.
- **Actual:** Thursday correctly shows **1 new**, but both Group by Item and Group by Who label the remark **Tue**.
- **Expected:** Both weekly views identify it as **Thu**, the day carrying the change in the selected week.

Marking the remark seen clears the weekly clock.

**Cause:** `engine/editlog.ts`, `elogRowsForDates`, now includes the remark in the correct week. However, `ui/changesmodel.ts`, `anchorOf`, `entriesOf`, `byItem` and `whoEntry`, still fall back to the original date when that date lies outside the selected week.

Previously the remark was omitted from this week's list entirely.

**Fix instructions**

1. Keep the original date in the saved history.
2. When choosing the day heading for a listed entry, use its original dates if they fall within the selected days.
3. Otherwise use the first selected day on which the input now stands.
4. Apply the same choice to Item, Who and the associated Undo and Redo entries.
5. Check that the displayed weekday and the destination of a tap agree.

## What I checked and found nothing further

| Area | Result |
|---|---|
| Ordinary moves, replacements, swaps and crowds | No further failure found. |
| Seen and unseen put-backs, Undo and Redo | No further failure found beyond the rejected-input case. |
| Ordinary remarks moved between days and weeks | The new lines and their reversals are included and can be marked seen. The weekday issue is finding 6. |
| Repeated edits of a known input | No further failure found in the tested remark, title, time and people sequences. |
| Ordinary meeting rejection and acceptance | Returning to the programme and changing to Unavailable passed. |
| Sign-offs within the loaded week | The comparison test passed, including after reloading history. |
| Merged warnings, removing either contributing row, flagging again and Undo | No further failure found. |
| Leave War moves | The tested re-filed leave and its new remark passed. |
| Published days, pending priority, issued views and day details | No further failure found in the existing tests. |
| Members, separate seen records and squadron separation | No further failure found in the tested cases. |
| Saved history | The tested new fields survived reloading. I found no separate failure in their loading. |

## Tidiness note — filed here, unchanged

- **Repeated work:** The count, history selection and displayed weekday each decide which day an input belongs to. Findings 2 and 6 show the cost of maintaining those answers separately.
- **Naming:** `contentBox` and `observed` would be easier to follow if their names said precisely which result they remember and for whom.
- **Comments:** The comment above `chgDayHasLines` still explains the old arrangement that reserved space for a disappearing count. The heading now has a History button and fixed positions.

## Checks

| Test file | Passed |
|---|---:|
| `draft-count-fix4.test.tsx` | 30 |
| `editlog-unit.test.ts` | 4 |
| `inputs-readers.test.ts` | 7 |
| `draft-count-fresh.test.tsx` | 43 |
| `draft-count-surfaces.test.tsx` | 10 |
| `changesmodel.test.ts` | 54 |
| **Existing total** | **148** |
| Additional proof tests | **1 passed, 6 failed** |

**Walk:** None, as instructed. The reported numbers and labels come from the app's own calculations and grouping functions exercised by unit tests. I did not verify a rendered screen.

**Changes:** Only the proof test in the throwaway copy. No application changes, installation, build, browser, commit or push.

**Rulings:** None this session.

## Full proof test

`raptor-port/src/zz-proof-astra-1.test.ts`

```ts
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { setPage, afterSchedMutate } from './state/view'
import { INPUTS, placeOf } from './engine/inputs'
import { removeInput, commitInput, commitNewInput, draftOf } from './ui/inputedit'
import { chgDayNew, linesFor, weekNew, byItem, whoEntry } from './ui/changesmodel'
import { weekDates, elogLoad } from './engine/editlog'
import { acceptInput, unacceptInput } from './engine/slots'
import { markSeen } from './state/changes'

import { writeSign } from './ui/oilsign'
import { signShown } from './engine/publish'
import { loadWeek } from './state/store'
import { globalUndo } from './undo/timeline'

useMsqWorld()
const thu = '2026-07-16', tue = '2026-07-14'
const as = (who: string) => { signInAs(who); setPage('editsched') }
const row = () => INPUTS.find(r => r.title === 'Review')!
async function file() {
  as('saber')
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review',
    date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: thu })).toBe(true)
  await Promise.resolve()
}
async function edit(patch: object, people: string[] = [PID.ranger]) {
  expect(commitInput(row(), { ...draftOf(row()), ...patch }, people)).toBe(true)
  await Promise.resolve()
}

it.each([false, true])('a restored name is new, other week open = %s', async away => {
  await file()
  writeSign(3, 'cur', PID.saber)
  expect(signShown(3).cur).toBe(PID.saber)
  if (away) loadWeek('20/07/2026')
  await edit({ sTime: '09:30' })
  if (away) loadWeek('13/07/2026')
  expect(signShown(3).cur || '').toBe('')
  expect(chgDayNew(3)).toBe(0)
  as('hunter')
  writeSign(3, 'cur', PID.saber)
  await Promise.resolve()
  as('saber')
  elogLoad()
  expect(signShown(3).cur).toBe(PID.saber)
  expect(linesFor([thu]).filter(l => l.fresh)).toHaveLength(1)
  const n = chgDayNew(3)
  expect(markSeen(linesFor([thu]).flatMap(l => l.rows))).toBe(true)
  expect(chgDayNew(3)).toBe(0)
  expect(n).toBe(1)
})

it('moving a rejected meeting cannot strand a new remark on Tuesday', async () => {
  await file()
  as('hunter')
  await edit({ remarks: 'Room 1' })
  as('saber')
  expect(unacceptInput(3, row())).toBe(true)
  afterSchedMutate()
  await Promise.resolve()
  expect(chgDayNew(3)).toBe(0)
  await edit({ start: tue })
  expect(row().acc).toBe('r')
  elogLoad()
  expect(linesFor([tue]).filter(l => l.fresh)).toHaveLength(0)
  expect(chgDayNew(1)).toBe(0)
})

it('unseen deletion and Undo of a rejected input change nothing', async () => {
  await file()
  expect(unacceptInput(3, row())).toBe(true)
  afterSchedMutate()
  await Promise.resolve()
  as('hunter')
  expect(removeInput(row())).toBe(true)
  await Promise.resolve()
  expect(globalUndo().ok).toBe(true)
  await Promise.resolve()
  as('saber')
  elogLoad()
  expect(row().acc).toBe('r')
  const n = chgDayNew(3)
  const fresh = linesFor([thu]).filter(l => l.fresh)
  expect(fresh).toHaveLength(2)
  expect(markSeen(fresh.flatMap(l => l.rows))).toBe(true)
  expect(chgDayNew(3)).toBe(0)
  expect(n).toBe(0)
})

it('an overseas duty put back under Unavailable is unchanged', async () => {
  as('saber')
  const d = draftOf({ person: PID.ranger, type: 'OD', date: 'Jul 16',
    yr: 2026, allday: true, remarks: 'Exercise' })
  let duty: any
  expect(commitNewInput({ ...d, start: thu }, false, undefined, undefined,
    r => { duty = r })).toBe(true)
  await Promise.resolve()
  const current = () => INPUTS.find(r => r.iid === duty.iid)!
  expect(placeOf(current())).toBe('u')
  as('hunter')
  expect(unacceptInput(3, current())).toBe(true)
  afterSchedMutate()
  await Promise.resolve()
  expect(placeOf(current())).toBe('r')
  expect(acceptInput(3, current(), 'u')).toBe(true)
  afterSchedMutate()
  await Promise.resolve()
  as('saber')
  elogLoad()
  expect(placeOf(current())).toBe('u')
  const fresh = linesFor([thu]).filter(l => l.fresh)
  expect(fresh).toHaveLength(2)
  const n = chgDayNew(3)
  expect(markSeen(fresh.flatMap(l => l.rows))).toBe(true)
  expect(chgDayNew(3)).toBe(0)
  expect(n).toBe(0)
})

it('extending a shared meeting must not erase the new person from the clock', async () => {
  await file()
  const group = [PID.ranger, PID.saber]
  expect(commitInput(row(), draftOf(row()), group)).toBe(true)
  await Promise.resolve()
  as('hunter')
  await edit({ end: '2026-07-17' }, [...group, PID.hunter])
  as('saber')
  elogLoad()
  const counts = [chgDayNew(3), chgDayNew(4), weekNew()]
  const fresh = linesFor(weekDates()).filter(l => l.fresh)
  expect(markSeen(fresh.flatMap(l => l.rows))).toBe(true)
  expect([chgDayNew(3), chgDayNew(4), weekNew()]).toEqual([0, 0, 0])
  expect(counts).toEqual([2, 1, 2])
})

it('a remark brought back from next week is listed under Thursday in both views', async () => {
  await file()
  await edit({ start: '2026-07-21' })
  as('hunter')
  await edit({ remarks: 'Room 1' })
  as('saber')
  await edit({ start: thu })
  elogLoad()
  const days = weekDates()
  const fresh = linesFor(days).filter(l => l.fresh)
  expect(fresh).toHaveLength(1)
  expect(chgDayNew(3)).toBe(1)
  const item = byItem(fresh, true, days)[0]!
  const who = whoEntry(fresh[0]!, true, days)
  expect(markSeen(fresh.flatMap(l => l.rows))).toBe(true)
  expect(weekNew()).toBe(0)
  expect([item.title.split(' · ')[0], who.title.split(' · ')[0]]).toEqual(['Thu', 'Thu'])
})
```