# Fable 5.2, fresh and blind, chat 386, 13 Dec 26: its final message word for word, saved by script from its transcript. It read an exported copy of commit bb611afc4 (D:/raptor-work/386/read1).

I am Fable, fresh and blind; I read the copy in D:/raptor-work/386/read1 (branch claude/draft-count-handover-360 at bb611afc4, fix round 3) and nothing outside it. No compaction happened and no handoff block entered my context.

## Summary

Five findings, each proved by a failing test in this copy. Two are new with this patch (1 and 2); three behave the same on the commit before it (3, 4, 5). I checked "before" by reversing the patch on `ui/changesmodel.ts` and `state/changelines.ts` in my copy, running the proofs, and restoring both files (the builder's `draft-count-fix3.test.tsx` passes again, 9 of 9).

| # | What goes wrong | Patch part | Before the patch |
|---|---|---|---|
| 1 | A day says "1 new" that "Mark all as seen" cannot clear | C2 | Not there (new) |
| 2 | An input someone moved, which you then change yourself, still counts on the day you changed it | C2 | Correct (new) |
| 3 | A box signed again as you last knew it counts again if you made and undid a change of your own in between | C1 | Same |
| 4 | An input taken off the programme and put under Unavailable, unseen, counts nothing | C2 area | Same |
| 5 | A hidden warning still counts after its man is taken off the row | C4 | Same |

---

## Finding 1 — a "1 new" that the window cannot clear (new with C2)

**Setup → action → screen.** Saber files a Meeting on Thursday. Hunter moves it to Tuesday, adds a remark there, and moves it back to Thursday. Saber sees "1 new" on Thursday, opens Thursday's changes window and presses "Mark all as seen".
- **Shows:** Thursday still says "1 new". The window lists nothing new and its button is greyed.
- **Should show:** nothing left to see on Thursday once nothing new is listed there.
- The count only clears if he opens Tuesday's window, where the heading shows no count to send him there.

**Two more forms, same cause:**
- **Another week:** the input goes to next week, gets a remark there, and comes back. The whole week's window lists nothing new, yet Thursday and the top bar's clock stay at 1. He would have to load the other week to clear it.
- **His own move:** Hunter adds a remark on Thursday (unseen); Saber moves the input to Tuesday himself. Tuesday says "1 new" and lists nothing new; the unseen line is listed under Thursday, which shows no count.

**Cause.** `ui/changesmodel.ts newPlaces` (the C2 block near the end) counts a detail on every day the input stands on now. The detail's history line stays dated where the input stood when it was written. The window lists a day's lines by date (`linesFor` → `rowTouches`), and "Mark all as seen" marks only what it listed (`ui/ChangesWindow.tsx`, `state/changes.ts markSeen`).

**Fix — what the app must do.**
1. `newPlaces` already knows, for each counted place, the unseen lines behind it (every event after the last known one). Hand that list out per day alongside the count.
2. The day's window (and the week's) must also list those lines when they are dated elsewhere, marked new, and include them in what "Mark all as seen" marks.
3. Test: after "Mark all as seen" in a day's window, that day's count is 0 in all three forms; and no day shows a count while its window lists nothing new.

A product reading for him, not the builder: whether seeing the line "moved back to Thursday" should by itself count as knowing the input as it arrived. I did not assume it.

**Proof:** `src/zz-proof-fable-1.test.tsx`, 3 tests, all fail. Before the patch the two "moved back" cases stop earlier because Thursday read 0 (the old fault), and the "own move" case passes.

```tsx
// @vitest-environment jsdom
// PROOF 1 (Fable, blind read of fix round 3): a "1 new" that "Mark all as seen" cannot clear.
// C2 counts an input's detail on the day the input stands on NOW, but the detail's history line stays on the day
// (or the week) the input stood on when it was written. The changes window lists a day's lines (linesFor) and
// "Mark all as seen" marks exactly the lines listed (ChangesWindow.tsx) - so the line behind the count is never listed.
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, weekNew, linesFor } from './ui/changesmodel'
import { SCHED } from './engine/publish'
import { markSeen } from './state/changes'
import { weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'
import { INPUTS } from './engine/inputs'
import { commitNewInput, commitInput, draftOf } from './ui/inputedit'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const TUE = 1, THU = 3
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
const file = async () => {
  const wk = weekDates(CURWEEK)
  const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...draft, start: wk[THU]! })).toBe(true); await settle()
  return wk
}
const save = async (change: Record<string, unknown>) => {
  expect(commitInput(meeting(), { ...draftOf(meeting()), ...change }, [PID.ranger])).toBe(true); await settle()
}
/* what the window's "Mark all as seen" does for the days picked (ChangesWindow.tsx: linesFor(pick) -> fresh -> markSeen) */
const markAllSeen = async (dates: string[]) => {
  const fresh = linesFor(dates).filter(l => l.fresh)
  const did = fresh.length ? markSeen(fresh.flatMap(l => l.rows)) : false
  await settle()
  return { listed: fresh.length, did }
}

describe('a detail changed while the input stood elsewhere, the input then brought back', () => {
  it('same week: Thursday\'s window, Mark all as seen - Thursday must not keep a count with nothing new listed', async () => {
    as('saber'); const wk = await file()
    as('hunter')
    await save({ start: wk[TUE]! })
    await save({ remarks: 'Bring the folder' })
    await save({ start: wk[THU]! })
    as('saber')
    expect(chgDayNew(THU)).toBe(1)
    await markAllSeen([wk[THU]!])
    const left = linesFor([wk[THU]!]).filter(l => l.fresh).length
    expect(left, 'Thursday\'s window lists nothing new any more (its button is greyed)').toBe(0)
    expect(chgDayNew(THU), 'so Thursday must not still say "1 new"').toBe(0)
  })
  it('his own move: Hunter\'s unseen remark on Thursday, Saber moves the input to Tuesday - Tuesday counts what only Thursday lists', async () => {
    as('saber'); const wk = await file()
    as('hunter'); await save({ remarks: 'Bring the folder' })
    as('saber'); await save({ start: wk[TUE]! })
    const tue = chgDayNew(TUE), listed = linesFor([wk[TUE]!]).filter(l => l.fresh).length
    expect(tue > 0 && listed === 0, `Tuesday says "${tue} new" and its window lists ${listed} new line(s)`).toBe(false)
  })
  it('another week: the WEEK\'s window, Mark all as seen - the count and the clock must clear', async () => {
    as('saber'); const wk = await file()
    as('hunter')
    await save({ start: '2026-07-21' })
    await save({ remarks: 'Bring the folder' })
    await save({ start: wk[THU]! })
    as('saber')
    expect(chgDayNew(THU)).toBe(1)
    await markAllSeen(wk)
    expect(linesFor(wk).filter(l => l.fresh).length, 'the whole week\'s window lists nothing new').toBe(0)
    expect(chgDayNew(THU), 'Thursday').toBe(0)
    expect(weekNew(), 'the clock').toBe(0)
  })
})
```

---

## Finding 2 — D3955 broken for a moved input (new with C2)

**Setup → action → screen.** Saber files a Meeting on Thursday. Hunter moves it to Tuesday (unseen). Saber then writes a remark on it himself, on Tuesday.
- **Shows:** Tuesday "1 new" and Thursday "1 new".
- **Should show:** Tuesday nothing (he changed it there himself), Thursday "1 new" (the place their change left). That is D3955.
- Before the patch: correct (my proof passes there).

**Cause.** `newPlaces`: the `inp:<id>:dates` detail is now one place counted on every day the input stands on now, including the day it arrived on. The presence place for Tuesday honours "you edited it there, so you knew it was there" (the `observed` map); the dates detail does not. The patch deleted the old rule ("only the days in both spans have a change of dates on a continuing input").

**Fix — what the app must do.**
1. For the dates detail only, read the two spans being compared (the value last known and the value now; both are stored as JSON).
2. Count it on a day only when that day is inside both spans.
3. On a day the input entered or left, let the presence place alone speak.
4. Keep the builder's own C2 tests green: there, the days entered or left already count through presence.

**Proof:** `src/zz-proof-fable-3.test.tsx`, "proof 3" (text under finding 4).

---

## Finding 3 — C1 holds for its own test, not the next case (same before)

**Setup → action → screen.** Hunter signs CUR CK on Friday; Saber marks it seen. Saber adds a ground item and removes it again; the box shows Hunter throughout. Hunter then puts a man on (the box empties with no line) and signs again.
- **Shows:** "2 new".
- **Should show:** "1 new" (the man). The box reads exactly as Saber last knew it.
- This is C1's own test with one step of the viewer's own in between.

**Cause.** `newPlaces`, the sign-off branch. `knownEdit` records "a known line on this day came after the box's last line", and the passing-through empty value is then treated as known to the viewer. A known line need not have emptied the box:
- the viewer's own change may have been put back;
- a hidden warning never empties a box, yet `pl` starting `hide` is in the list;
- an input line may not touch the day's signed content.

The list also leaves out kinds that do empty a box (a Blue/Red answer, a template applied, a sort). There the viewer's own change empties the box and a re-signing by someone else would count nothing. **Not proved** — I did not build that test.

**Fix — what the app must do.** Stop guessing; record it.
1. At the end of each command that keeps a history line on a day, when what the four boxes show changed without a line of its own, store the boxes' before and after on that line (a new optional field).
2. Read it back in `elogLoad` and describe it in `data-schema.md` §Edit log.
3. In `newPlaces`, play it as an ordinary event of the box, with that line's own seen state.
4. Remove `knownEdit` and the `silent` mark.
5. Keep both C1 tests and add mine.

A narrower stop-gap with no stored change: ignore a known line whose own place has returned to its earlier value by the time of the signing, and drop `hide` from the list. It fixes my proof but not the kinds the list leaves out.

**Proof:** `src/zz-proof-fable-2.test.tsx` — fails, 2 against 1; the same on the commit before.

```tsx
// @vitest-environment jsdom
// PROOF 2 (Fable, blind read of fix round 3) - C1's own case, one step on: the viewer's OWN change that he put back
// himself, made between the two signings, makes the re-signed box count again.
// changesmodel.ts newPlaces: `knownEdit` says "a known line on this day came after the box's last line", and the
// passing-through value is then taken as KNOWN to the viewer. But a known line need not have emptied the box (here the
// viewer added a ground item and removed it again: the box showed Hunter before, during his look, and after).
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, weekRows } from './ui/changesmodel'
import { SCHED, signShown } from './engine/publish'
import { markSeen } from './state/changes'
import { applyDrop, setDrag } from './ui/drag'
import { writeSign } from './ui/oilsign'
import { boardMbtn } from './ui/board'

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

describe('C1, one step on - the viewer adds a ground item and removes it again between the two signings', () => {
  it('the box reads Hunter, exactly as Saber last knew it: only the man put on is new', async () => {
    as('hunter'); writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber'); expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(FRI)).toBe(0)
    // Saber's own change and his own put-back: the box is Hunter's again, and he never saw anything else stand in it
    press({ gradd: String(FRI) }); await settle()
    press({ grdel: `${FRI}.${DAYS[FRI].ground.length - 1}` }); await settle()
    expect(cur(), 'Saber put his own change back: the box shows Hunter again').toBe(PID.hunter)
    expect(chgDayNew(FRI)).toBe(0)
    // now exactly C1's own test: Hunter changes the day (the box empties with no line), then signs again
    as('hunter'); fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect(cur()).toBe('')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    expect(cur()).toBe(PID.hunter)
    as('saber')
    expect(chgDayNew(FRI), 'the box is as Saber last knew it: only the man put on is new').toBe(1)
  })
})
```

---

## Finding 4 — taken off the programme, then put under Unavailable, counts nothing (same before)

**Setup → action → screen.** Saber files a Meeting on Thursday, on the programme. Hunter takes it off the programme, then files it under Unavailable; Saber sees neither.
- **Shows:** nothing new on Thursday.
- **Should show:** "1 new". It stood on the ground programme when he last knew it and stands in the Unavailable block now.
- The control (taken off, put back on the programme) correctly reads nothing.

**Cause.** `newPlaces`, the `rejection` case. A filing line whose before or after is "taken off" (`r`) is played only as the input leaving or returning. Its filing detail (`inp:<id>:filed`) is never played, so on-the-programme → off → under-Unavailable nets to "there before, there now".

**Fix — what the app must do.**
1. On every filing line, the taken-off ones included, also play the filing detail place from its stored before to its stored after, with "taken off" as a value like any other.
2. Keep the presence write for taken-off lines as it is.
3. Register both for Undo and Redo.
4. The detail is already counted only where the input is present now, so a parked input stays quiet.

**Proof:** `src/zz-proof-fable-3.test.tsx`, "proof 4" — second test fails 0 against 1, the control passes. The same on the commit before.

```tsx
// @vitest-environment jsdom
// PROOFS 3 and 4 (Fable, blind read of fix round 3) - an input's details.
// 3 (D3955; brought in by this patch): someone moves an input, unseen; you then change it yourself on the day it now
//   stands on. That day must not be new to you (you changed the thing there), the day it left still counts.
//   The "dates" detail is now counted on every day the input stands on now - the day it arrived on included.
// 4 (D3466, D3956; the same before the patch): an input you know on the programme is taken off it and then put under
//   Unavailable by someone else, unseen. It is not as you last knew it, and nothing counts: a filing line that touches
//   "taken off" is read only as the input leaving or coming back, never as where it is filed.
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { setPage, setBoardDay, VWORK, DPREV, afterSchedMutate } from './state/view'
import { chgDayNew, weekNew } from './ui/changesmodel'
import { SCHED } from './engine/publish'
import { weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'
import { INPUTS } from './engine/inputs'
import { commitNewInput, commitInput, draftOf } from './ui/inputedit'
import { acceptInput, unacceptInput } from './engine/slots'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const TUE = 1, THU = 3
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
const week = () => [0, 1, 2, 3, 4, 5, 6].map(d => chgDayNew(d))
const file = async () => {
  const wk = weekDates(CURWEEK)
  const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...draft, start: wk[THU]! })).toBe(true); await settle()
  return wk
}
const save = async (change: Record<string, unknown>) => {
  expect(commitInput(meeting(), { ...draftOf(meeting()), ...change }, [PID.ranger])).toBe(true); await settle()
}

describe('proof 3 - D3955: a moved input you then change yourself is not new on the day you changed it', () => {
  it('Hunter moves Thursday to Tuesday (unseen); Saber writes a remark on it on Tuesday', async () => {
    as('saber'); const wk = await file()
    as('hunter'); await save({ start: wk[TUE]! })
    as('saber')
    expect(week(), 'before his own change: it left Thursday, it came to Tuesday').toEqual([0, 1, 0, 1, 0, 0, 0])
    await save({ remarks: 'mine' })
    expect(week(), 'Tuesday: he changed it there himself. Thursday: the place their change left still counts').toEqual([0, 0, 0, 1, 0, 0, 0])
    expect(weekNew()).toBe(1)
  })
})

describe('proof 4 - D3466: taken off the programme and filed under Unavailable instead, unseen', () => {
  it('the control: taken off and put back ON THE PROGRAMME reads nothing new', async () => {
    as('saber'); await file()
    expect(meeting().acc).toBe('g')
    as('hunter')
    expect(unacceptInput(THU, meeting())).toBe(true); afterSchedMutate(); await settle()
    expect(acceptInput(THU, meeting(), 'g')).toBe(true); afterSchedMutate(); await settle()
    as('saber')
    expect(meeting().acc).toBe('g')
    expect(chgDayNew(THU)).toBe(0)
  })
  it('taken off and put UNDER UNAVAILABLE: Thursday is not as Saber left it - "1 new"', async () => {
    as('saber'); await file()
    expect(meeting().acc, 'Saber filed it on the programme').toBe('g')
    as('hunter')
    expect(unacceptInput(THU, meeting())).toBe(true); afterSchedMutate(); await settle()
    expect(acceptInput(THU, meeting(), 'u')).toBe(true); afterSchedMutate(); await settle()
    as('saber')
    expect(meeting().acc, 'it now stands under Unavailable').toBe('u')
    expect(chgDayNew(THU), 'on the programme when he last knew it, under Unavailable now').toBe(1)
    expect(weekNew()).toBe(1)
  })
})
```

Note: these two tests drive the engine's take-off and accept directly, followed by the board's own closing step, not the buttons. The history lines written are the real ones ("filed: on the programme → taken off the programme", then "→ under Unavailable").

---

## Finding 5 — C4's next case: the warning goes because the man is taken off (same before; partly a reading for him)

**Setup → action → screen.** Saber knows an empty ground row "Review" on Monday. Hunter puts a medically-down man on it, hides the warning, then takes the man off again — all unseen.
- **Shows:** "1 new" (the hide), though the row is empty as Saber left it and no warning stands.
- **Should show:** nothing, by the same reasoning as C4 — a change and its put-back he never saw.

**Cause.** C4 takes a hidden warning away only with a removed row (`warningRow` and `present` in `newPlaces`). A warning that stops existing any other way — the man taken off, the input behind it deleted — keeps its hide counting.

**Fix — what the app must do.** Count a hide place only while a warning with that hide key still stands on that day (hidden or not). That one rule also covers the removed row.

**For his call:** the hide is still stored and the warning comes back hidden if the same man returns, so "Hunter hid a warning" could be argued as news. I rank it last for that reason.

**Proof:** `src/zz-proof-fable-4.test.tsx` — fails 1 against 0; the same on the commit before.

```tsx
// @vitest-environment jsdom
// PROOF 5 (Fable, blind read of fix round 3) - C4, the next case of the same kind: the hidden warning goes away because
// the MAN is taken off the row, the row staying. Everything on screen is as the viewer last knew it (the row, empty; no
// warning), and the day still reads "1 new" for the hide of a warning that no longer exists.
// C4 takes a hidden warning away only with a REMOVED ROW (changesmodel.ts newPlaces, `warningRow` and `present`).
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { setPage, setBoardDay, VWORK, DPREV, toggleWarnOff } from './state/view'
import { chgDayNew, weekRows } from './ui/changesmodel'
import { SCHED } from './engine/publish'
import { markSeen } from './state/changes'
import { boardMbtn } from './ui/board'
import { writeSlot, writeText } from './state/store'
import { validate, workingWarn } from './engine/validate'
import { hideKey, hideDetail } from './engine/warnhide'
import { schedWriteValue, SCHED_TYPES } from './state/sched-commit'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const MON = 0
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(MON) }
const press = (data: Record<string, string>) => {
  const b = document.createElement('button')
  b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b)
  boardMbtn({ target: b } as any); b.remove()
}

describe('C4, the next case - the man is taken off the row, the row stays', () => {
  it('Hunter puts a man on, hides his warning, takes the man off again - all unseen: nothing is new to Saber', async () => {
    as('hunter')
    press({ gradd: '0' })
    const i = DAYS[MON].ground.length - 1
    writeText(`gr:0.${i}.prog`, 'Review'); await settle()
    as('saber'); expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(MON), 'Saber knows the row, with nobody on it').toBe(0)
    as('hunter')
    writeSlot(`g:0.${i}`, 'divot'); await settle(); validate()   // medically down on the demo Monday
    const warning = () => workingWarn().byDay[MON].warns.find((w: { key: string }) => w.key === `g:0.${i}`)
    const w = warning()
    expect(w).toBeTruthy()
    schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(hideKey(w)), { key: hideDetail(true, MON, w.msg) })
    await settle(); validate()
    expect(warning().off).toBeTruthy()
    writeSlot(`g:0.${i}`, ''); await settle(); validate()
    expect(warning(), 'the warning is gone with the man').toBeUndefined()
    as('saber')
    expect(chgDayNew(MON), 'the row is empty as Saber left it and no warning stands: a change and its put-back he never saw').toBe(0)
  })
})
```

---

## Not proved (no failing test; reported for completeness)

- **The buttons line on a real iPhone.** The fixed heights (Templates 22; Publish 25 on a PC, 23 on a phone) match the comments' measured figures, taken with Windows letters. The app loads no fonts, and Apple's letters give a shorter natural line. Before the patch Templates and Publish on his iPhone were probably about 1 to 1.5 px shorter than they will be now. That is a button size change (D487) on his phone only. It needs one measurement on his device or an Apple-letter browser.
- **The viewer's own box-emptying change of a kind `knownEdit` does not list** (see finding 3).
- **A leave moved on the Leave War** writes no input-dates line, so no presence place. A detail of that input would then be counted on the days of its first detail line, not where the leave stands now. Read only. Counting where the live input stands, rather than from the first line's dates, would close it.
- **A parked (taken-off) input given a new remark, unseen:** the day counts nothing while its window lists one new line. Seen in a run; the same shape existed before. Finding 4's fix does not change it.

## The CSS, read against the markup

- **Templates** (`.dhbtn`, border-box, 10.5px letters, 3px padding): natural 22 with Windows letters. Fixed 22 on PC and on a Windows-emulated phone — as before.
- **Publish day / Publish AL** (`data-beak`, `data-alpub`): PC natural 25, fixed 25. Phone (padding cut to 3px by the responsive rule) natural 23, fixed 23. As before, provided the measured naturals were whole numbers.
- **Unpublish** (`data-unpub`, not caught by the fixed-height rule): natural 22, only capped at 25 / 23 — unchanged.
- **The Scheduler Board's Publish buttons** sit outside `.day-head` — untouched.
- **Between 820 and 821 px wide** (possible at his 125% display) neither media rule sets `--day-publish-height`. The fixed heights then fall away and the buttons keep their natural size. Harmless, but the line is not held there.

## Checked, nothing found

- **C2 orders, by test run:**
  - remark seen, then moved, removed and moved back (Thursday 1);
  - move with remark in one save, then Undo (all 0);
  - a seen remark undone (1), redone (0);
  - a seen move-with-remark undone (1 on each day, clock 1), then only one of its two Undo lines seen;
  - another week: move, remark, two Undos (0);
  - several-day input changed and shortened;
  - filed on Tuesday, moved, remark, all unseen (1 on Thursday only);
  - deleted (1), delete undone (0), remark then delete then Undo (1);
  - shared input: a man added, moved, the man taken out and moved back;
  - taken off and put back on the programme (0).
- **Undo and Redo replay of a detail:** the Undo's lines are written on the step's own days, so the detail's date is always covered by one of them; replayed once.
- **C4:** the row removed and the removal undone (the hide counts again, 1); a warning with no single row, or two warnings sharing a key, falls back to the plain `hide:` place; nested flight rows are found as present.
- **The saved record:** `hide-row:` is kept and read back by `elogLoad`; nothing else in `src` reads `pl`. `data-schema.md` §Edit log agrees with what the writers store for sign-offs, cancels, hides and input details.
- **C1:** the builder's two cases; the box emptied then seen, then re-signed (1); signed, changed and re-signed all unseen (2); the viewer's own signature voided by his own change and re-signed in his name by someone else (1).
- **C3:** read the test only; no app change to read.

## Tidiness notes on the changed lines (filed, not fixed)

- `Op.detail` holds a history line used only for its dates; the name does not say so.
- `detail.input` is set by hand after `at()` while `set()` reads it on the next line — it works only in that order.
- The `hide-row` → `hide` renaming sits inside the general `write` helper, rebuilt on every day of every line.
- `knownEdit`'s list of line kinds repeats knowledge held elsewhere and is already out of step (finding 3).
- The counted copies `{ ...p, date }` are no longer the objects in `places`; anything later that compares by identity would miss.
- The big comment above `Place` still describes an input's details per day ("a row or an input that is gone takes what was changed on it with it") and does not mention that a detail now has no date.
- `unitsOf` and the tag loop still carry the old `inp:<id>:p:<person>` branch that no writer produces.

## Files

- Proofs: `D:/raptor-work/386/read1/raptor-port/src/zz-proof-fable-1.test.tsx`, `zz-proof-fable-2.test.tsx`, `zz-proof-fable-3.test.tsx`, `zz-proof-fable-4.test.tsx`. 7 failing tests and 1 passing control.
- Run with `npx vitest run src/zz-proof-fable-<n>.test.tsx` from `raptor-port/`.
- My exploration files are deleted and the two source files I briefly reversed are restored. No package command, build, browser or full suite was run.
