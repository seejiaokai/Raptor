# The Unpublish marks: the redesign, and what it still gets wrong ([UNPUBLISH-MARKS], 1 Jan 2027)

Bug 17 of [FAILED-FIX-TRIAL]. The first mend (`5bc56f19d0`) and the redesign by a fresh Fable, built by Opus (`d86a04b644`), are in
the history of pull request 1088 whole, with their tests (`src/ui/unpublish-marks.test.tsx`, `src/ui/marks-rebuilt.test.tsx`).
`git show d86a04b644` gives the code. Whether they stand in the app or were taken out again: the backlog item.

## What the three blind reads of 1 Jan 2027 said (two Astras and an Opus; each find run by the host and true)

The working-out held: an Opus reader's 138 random runs of presses, with amendments, Unpublish, plans, loads and meetings, found no wrong
mark made by it but the one below. 79 of the matrix's 208 cases failed before it; none after.

1. **The fault that failed it, both Astras.** Notes are joined by their hidden ids; the count (`engine/units.ts writtenNotes`, by
   `engine/listmatch.ts matchLines`) joins them by their words. A note deleted and typed again word for word, or two notes moved and their
   words typed back in place, read as published, "0 pending", and wear a waiting mark; the next amendment freezes it in its colour. Seen on
   screen too. Older than the redesign: the deleted note typed again already went out in the next amendment's colour; new: it is dotted at once, and
   the swapped pair goes out wrong. The cure both name: make the marks from the note match the count already uses (which issued note is which), for the earlier
   colour, what came, what went and the order, all four; an addition brought back to its issued words loses its `added` key as well. To
   hold: a note put in or taken off above, two notes of the same words, a changed note moved, a plan, a load, Unpublish, Undo.
2. **Older, a missing call.** A person deleted (Admin, Users) empties the seat on a published day to come: counted, not marked; an AL1 mark
   stays on the empty seat. `state/holderbase.ts rederive` rebuilds the marks only where a request's row changed. Cure: also where the
   removal pass changed the day (`remarkDay`). Also a posting out that deletes on its date; duties, sims, crowds; another week on screen.
3. **Older, a missing call.** A press that marks and changes nothing: "Save reason" on a cancelled row with the reason unchanged; one of two
   identical in-time lines dragged past the other. `state/sched-commit.ts touchedDays` compares the day's content alone. Cure: count a day
   touched where its marks differ from the command's before-image too.
4. **Older, a missing call.** A person dragged from a meeting on one day to a seat on another (or swapped): the seat's day is not made
   again. `ui/drag.ts applyDrop`, the branches through `ui/reqdoor.ts rowPut` and `rowLeaveTo`. Cure: `reconcileIssuedMarks` for the seat's
   day inside that transaction.

One step closes 3 and 4 and any door added later: the working-out run at the end of every command (`applyEnd`, `state/sched-commit.ts`), for
each published day whose content or marks differ from the before-image. It touches Undo and saved data, so it is read as high risk.
In 2 to 4 no wrong mark goes out: publishing makes the marks again first.

**He must see before it is live (D1625):** a new SC, AVALON or BB wave, and a wave or duty block from a template, dots the words it comes with
and not its title alone; a whole line cancelled dots its callsign; MAIN or SPARE on a new standby wave dots nothing. Pictures were put to him
1 Jan 2027 (Question 12).

**The walk:** 13 cases for these marks were designed (Astra and a fresh Opus, blind to each other): at the end of this page's folder,
`../briefs/2027-01-01-unpublish-marks-walk.md`.

## The readers' proof tests (each failed on `d86a04b644`; put in `raptor-port/src/zz-reader/` to run)

```ts
// @vitest-environment jsdom
import {beforeEach,expect,it} from 'vitest'
import {useMsqWorld} from '../test-support/msq-world'
import {as,plainDay,friday,useFriday,note,seat,intime}
  from '../test-support/waiting-doors'
import {press,arrow} from '../test-support/waiting-kit'
import {pub,amend,unpub,go,undo,redo,settle,txt,pend}
  from '../test-support/ground-load-kit'
import {SCHED,alAttr} from '../engine/publish'
import {dayHTML,itMarks} from '../ui/html'
import {cxCommit} from '../ui/board'
import {deletePerson} from '../state/person-delete'
import {setPage} from '../state/view'

useMsqWorld()
useFriday()
beforeEach(async()=>{
  plainDay()
  as('saber',7)
  await settle()
})

const solid='data-alc="1"', front='4.0.0.0.p'
const title=()=>txt('wl:4.0','EARLY')

it('restored note words',async()=>{
  await note(0,'FOD')
  await note(1,'BRIEF')
  await pub(4)
  arrow('mv:n.4.0','mv:n.4.1')
  await settle()
  await note(0,'FOD')
  await note(1,'BRIEF')
  expect(pend(4)).toBe(0)
  expect.soft([0,1].map(i=>alAttr('dn:4.'+i)))
    .toEqual(['',''])
  await title()
  expect(pend(4)).toBe(1)
  expect(await amend(4)).toBe(true)
  const a=SCHED.als[0]
  expect(a.units).toBe(1)
  expect([0,1].map(i=>a.snap.c['dn:4.'+i]))
    .toEqual([undefined,undefined])
})

it('replacement note',async()=>{
  await pub(4)
  await note(0,'FOD')
  await amend(4)
  await note(0,null)
  await note(0,'FOD')
  expect(pend(4)).toBe(0)
  expect.soft(alAttr('dn:4.0')).toContain(solid)
  await title()
  expect(await amend(4)).toBe(true)
  expect.soft(SCHED.als[1].snap.c['dn:4.0']).toBe(1)
  expect(await unpub(4)).toBe(true)
  expect.soft(alAttr('dn:4.0')).toContain(solid)
})

async function removePilot(){
  setPage('admin')
  expect(deletePerson('rocky')).toBeNull()
  await settle()
  await go(4)
  expect(pend(4)).toBeGreaterThan(0)
}

it('pilot on Original',async()=>{
  await pub(4)
  await removePilot()
  expect(friday().waves[0].formations[0].aircraft[0].p)
    .toBe('')
  await go(7)
  await go(4)
  expect(alAttr(front)).toContain('data-aln="1"')
})

it('pilot added in AL1',async()=>{
  await seat(front,'')
  await pub(4)
  await seat(front,'rocky')
  expect(await amend(4)).toBe(true)
  expect(alAttr(front)).toContain(solid)
  await removePilot()
  const page=document.createElement('div')
  page.innerHTML=dayHTML(4,true)
  const box=page.querySelector('[data-slot="4.0.0.0.p"]')!
  expect(box.classList.contains('empty-slot')).toBe(true)
  expect.soft(box.getAttribute('data-aln')).toBe('2')
  expect.soft(box.getAttribute('data-alc')).toBeNull()
  await title()
  expect(alAttr(front)).toContain('data-aln="2"')
})

it('same reason',async()=>{
  const cx=async()=>{
    press({pcx:'4.0'})
    cxCommit(true,'WX')
    await settle()
  }
  const mark=()=>alAttr('ap:4.0.prog')
  await pub(4)
  await cx()
  await amend(4)
  expect(mark()).toContain(solid)
  await cx()
  expect(pend(4)).toBe(0)
  expect.soft(mark()).toContain(solid)
  await go(7)
  await go(4)
  expect.soft(mark()).toContain(solid)
  await undo()
  expect.soft(mark()).toContain(solid)
  await redo()
  expect.soft(mark()).toContain(solid)
  await title()
  await amend(4)
  expect(mark()).toContain(solid)
})

it('equal in-times',async()=>{
  await intime(0,'06:00 VL')
  await intime(1,'06:00 VL')
  await pub(4)
  arrow('mv:it.4.0.0','mv:it.4.0.1')
  await settle()
  expect(pend(4)).toBe(0)
  expect(itMarks(4,0,friday().waves[0]).lines)
    .toEqual(['',''])
})
```

```ts
// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import {
  as, plainDay, seat, FRONT, useFriday, note, intime
} from '../test-support/waiting-doors'
import {
  pub, file, amend, pend, settle, THU, FRI, inp,
  undo, redo, ver, go, sheet
} from '../test-support/ground-load-kit'
import { arrow } from '../test-support/waiting-kit'
import { setBoardDay } from '../state/view'
import { deletePerson } from '../state/person-delete'
import { dayHTML, itMarks } from '../ui/html'
import { boardHTML } from '../ui/board'
import { wireRowDrag } from '../ui/rowdrag'
import { applyDrop, dragFrom, setDrag } from '../ui/drag'
import { slotVal } from '../engine/slots'
import { idsOf } from '../engine/inputs'
import { alAttr, daySnapOf } from '../engine/publish'

useMsqWorld()
useFriday()

beforeEach(async () => {
  plainDay()
  as('saber', 7)
  await settle()
})

function week() {
  setBoardDay(null)
  const w = document.createElement('div')
  w.innerHTML = dayHTML(THU, true) + dayHTML(FRI, true)
  return w
}

// FIND 1
for (const move of [false, true])
it('identical notes, moved ' + move, async () => {
  await pub(FRI)
  await note(0, 'CHECK')
  if (move) await note(1, 'SPEAK')
  await amend(FRI)

  const k = 'dn:4.0', issued = alAttr(k)
  expect(issued).toContain('data-alc="1"')

  if (move) {
    arrow('mv:n.4.0', 'mv:n.4.1')
    await settle()
  } else await note(0, null)

  await note(0, 'CHECK')
  if (move) await note(1, 'SPEAK')

  expect(pend(FRI)).toBe(0)
  expect.soft(alAttr(k)).toBe(issued)

  await seat(FRONT, 'pike')
  await amend(FRI)
  expect.soft(alAttr(k)).toContain('data-alc="1"')
  expect.soft(daySnapOf(FRI, ver(FRI))!.c[k]).toBe(1)
})

// FIND 2
it('deleted person leaves a marked seat', async () => {
  await pub(FRI)
  as('saber', 8)
  expect(deletePerson('rocky')).toBeNull()
  await settle()

  expect(slotVal(FRONT)).toBe('')
  expect(pend(FRI)).toBeGreaterThan(0)
  expect.soft(week().querySelector(
    '[data-slot="' + FRONT + '"]'
  )!.getAttribute('data-aln')).toBe('1')
  expect.soft(alAttr(FRONT)).toContain('data-aln="1"')

  await go(7)
  await go(FRI)
  expect.soft(alAttr(FRONT)).toContain('data-aln="1"')
})

// FIND 3
for (const swap of [false, true])
it('seat restored across days, swap ' + swap, async () => {
  await file(swap ? ['pike'] : ['pike', 'shaft'], THU)
  await pub(FRI)
  await seat(FRONT, 'pike')
  await amend(FRI)

  expect(ver(FRI)).toMatch(/#1$/)
  const issued = alAttr(FRONT)
  expect(issued).toContain('data-alc="1"')

  await seat(FRONT, 'rocky')
  const w = week()
  const jet = w.querySelector('[data-slot="' + FRONT + '"]')!
  const person = w.querySelector(
    '[data-slot^="g:3."] [data-person="pike"]'
  )!
  expect(person).toBeTruthy()

  setDrag(dragFrom(swap ? jet : person))
  expect(applyDrop(swap ? person : jet, 0, 0)).toBe(true)
  await settle()

  expect(idsOf(inp())).toEqual(swap ? ['rocky'] : ['shaft'])
  expect(slotVal(FRONT)).toBe('pike')
  expect(pend(FRI)).toBe(0)
  expect.soft(alAttr(FRONT)).toBe(issued)
  expect.soft(week().querySelector(
    '[data-slot="' + FRONT + '"]'
  )!.getAttribute('data-alc')).toBe('1')

  await undo()
  expect(slotVal(FRONT)).toBe('rocky')
  await redo()
  expect.soft(alAttr(FRONT)).toBe(issued)

  await go(7)
  await go(FRI)
  expect.soft(alAttr(FRONT)).toBe(issued)
})

// FIND 4
it('in-times moved past the same words', async () => {
  await intime(0, '06:00 A')
  await intime(1, '06:00 A')
  await pub(4)
  expect(sheet(4).waves[0].intimes).toHaveLength(2)

  const h = document.createElement('div')
  document.body.append(h)
  h.innerHTML = boardHTML(4)
  const rows = h.querySelectorAll('.itrow')
  const off = wireRowDrag(h)
  const send = (el: EventTarget, t: string) =>
    el.dispatchEvent(new PointerEvent(t, {
      bubbles: true, pointerId: 1
    }))

  try {
    send(rows[1]!.querySelector('.sb-grip')!, 'pointerdown')
    send(rows[0]!, 'pointermove')
    send(document, 'pointerup')
    await settle()
  } finally {
    off()
    h.remove()
  }

  expect(pend(4)).toBe(0)
  expect.soft(alAttr('it:4.0')).toBe('')
  expect.soft(itMarks(4, 0, sheet(4).waves[0]).lines)
    .toEqual(['', ''])
})
```

## Fable's report, whole

REPORT: [UNPUBLISH-MARKS], the redesign. A fresh Fable, alone, thinking level extra, 1 Jan 2027.

### 0. Where it stands

- The redesign is built as a trial in `D:/raptor-work/717/fable`, uncommitted, nothing pushed. The worktree is cut from `1400e906b8`; the two later commits on the branch are notes alone by their titles, so the patch should apply to the tip (check with `git apply --check`).
- On the final code: the new matrix passes (207 passed, 1 shown as skipped), the 19 tests of `unpublish-marks.test.tsx` pass, 92 other files pass (2,116 tests), 3 Leave War files pass (47 tests), and types are clean (`npx tsc -b`, exit 0).
- Not proved: 8 slow files your PC refused to run here (`sharedinputmark`, which the order names, is one), the rest of the suite, the browser tests, the probes, the build and the code check. Only GitHub's full check proves those.
- Two existing tests now say otherwise (section 7), and a person will see two things differently on ordinary presses (section 6). Both need the owner before this goes live.

### 1. The one cause

Nothing in the app says in one place what "the same thing, unchanged" is. "What differs from the version that is out" was worked out three times:

- **The count** ("N pending", "To go out") has a body of its own, and was right throughout.
- **Marks by hand**: each press marks what it touched, and a sweep after every command (`reconcileIssuedMarks`) could only take a stale mark off.
- **The rebuild** (`rebaseDayPending`) works the marks out from the two documents, for a load, a pick, a filing and, since `5bc56f19d0`, an Unpublish.

The last two both lean on the key walker (`engine/restore.ts dayKeys`). It gives every box an address and a value, and for three kinds of thing those are not the thing's own:

- a note's address is its place in the list, though it has an id;
- a line's area and area time carry one entry per jet;
- an empty box on a row the version lacks has an address, so it "differs".

Marking by hand hid this, because a press marks only what it touched. The rebuild shows it. Moving Unpublish from one to the other traded one fault for the other.

Marking by hand cannot do an Unpublish at all. Its marks are relative to one version, and cannot be re-based when something left and came back, moved, or was changed by two amendments. That was the first fault.

### 2. The design: one body

**Is the rebuild the right thing to call?** Yes. Only a working-out from the two documents can answer against a different version. It had to be made exact.

**Can hand marks and rebuilt marks come from one body?** Yes, and in the trial they do. The pass after every command is now the rebuild itself, for the published days that command touched. A press still writes its own mark, but on a published day the pass replaces it in the same command. Unpublish, load, pick, filing and every press end in the same function.

What the one body says, joining things by their ids:

- a row by its id, a note by its own id, and a line's area by the line's own value plus each jet that is on both sides;
- a box that differs from the same thing's issued value waits;
- a box that stands as issued wears its issued mark again, so an earlier amendment's colour survives;
- a row or note that came is marked once on its name, and any other box of it only where it holds something: words, a CX, a red box or a Flies tick;
- a row or note that went is one removal mark; those that stay in another order are one move mark for that list;
- a place that went out empty and is gone wears nothing.

**Comes in** (all in `rebaseDayPending`): the note join, the area comparison, the "holds something" test read off the walker's own blank row, one marker for a row that came, and ids minted for the day being worked out (a new row has none until the command ends).

**Goes out:**
- the sweep's table in `reconcileIssuedMarks` (67 lines out, 28 in);
- in `publish.ts unpublishDay`, the loop that re-opened the withdrawn amendment's marks and put back its adds;
- the second request for a rebuild at a filing, in `board.ts` and `interactions.ts`, with both imports;
- the place-by-place comparison of notes, kept only where a note has no id.

**Stored that was not:** nothing. One thing is stored and no longer read: the `added` list on an amendment's record, still written by `alIssue`.

### 3. Files and lines (uncommitted; the whole app change is `D:/raptor-work/717/fable/.fable-log/redesign.patch`)

| File | What |
|---|---|
| `raptor-port/src/engine/drafts.ts` (+134 −109) | Head comment 468–499. `rebaseDayPending` 500–709: ids 502–508, notes 534–542, area 547–558, "holds something" 559–572, the two value loops 590–606, rows that came 642–656, notes that came, went or moved 664–675. Blank-row table 711–714. `reconcileIssuedMarks` 818–845, now also refusing a week kept read-only. Comment at 440. |
| `raptor-port/src/engine/publish.ts` (+5 −13) | `unpublishDay`, 1913–1919 |
| `raptor-port/src/ui/board.ts` (+2 −2) | `fileOnBoard`, 969–970, and the import |
| `raptor-port/src/ui/interactions.ts` (+3 −3) | 1256–1258, and the import |
| `raptor-port/src/state/sched-commit.ts` (+3 −2) | comment only, 924–926; `commitUnpublish` still calls `remarkDay` |
| `raptor-port/src/engine/drafts.test.ts` (+16 −4) | two tests, section 7 |
| `raptor-port/src/ui/marks-rebuilt.test.tsx` (new, 499 lines) | the matrix |

### 4. The cases, before and after

The matrix has 208 cases: 140 single changes, 19 with the marks said outright, 42 runs over one, two and three amendments, and 7 other roads. Each single change checks three things: working the marks out again gives what the presses left; putting the change out and withdrawing it leaves the day as before; putting it out again marks what it marked the first time.

| | Code as it stood | Final code |
|---|---|---|
| Tests | 79 failed, 129 passed | 207 passed, 1 skipped |
| Single changes | 40 of 140 failed | all pass |
| Said outright | 18 of 19 failed | all pass |
| Runs over amendments | 17 of 42 failed | all pass |
| Other roads | 4 of 7 failed | all pass |
| Recorded cases where two ways disagreed | 57 of 180 | 0 of 181 |

The one skipped case is void by the app's own design: a meeting has no "Unavailable" button.

An earlier step, with only the rebuild made exact and the old sweep kept, still left 11 of 164 disagreeing. That is why patching the rebuild alone is not the answer.

What the 57 showed before, by kind:

- **Notes** (first or middle note taken off; moved; moved and changed; added with the first taken off; six runs over amendments). Every note below the one that went waited dotted and went out again in the amendment's colour. A swap lost its one move mark and dotted both notes. After withdrawing AL2, AL1's own mark on its note was gone. Now: one removal or one move, no untouched note marked, AL1's mark stays.
- **Area and area time** (a jet added, added and crewed, taken off; area changed then a jet added; four runs). The line's untouched area and area time waited dotted, and AL1's own marks on them were lost. Now neither happens.
- **Empty boxes of a row that came** (a wave, standby wave, line, jet, duty block, duty row, sim row, AMT block, Common row, ground line, and the filled variants). Every empty seat and box waited dotted, and once out read "Empty, changed in AL1"; a new wave showed 14 such marks. Now: the name box, and what holds something.
- **A desk that went out with an empty place and then a man, the man taken off.** The empty place was marked as someone taken off. Now only his place.
- **Other roads.** A meeting filed, re-timed or deleted dotted untouched notes and areas. A copy of the plan with a pick of the other and back did the same. An older version loaded, and Undo and Redo of a withdrawal, failed for the same reasons. Now the marks of everything else stand.

Passing before and after: the version that is out loaded, with Undo; a day template refused on a published day; and "what must not move" (the count, "To go out" and its names, the four signatures, the frozen Original and AL1 byte for byte, the withdrawn amendment's record).

Every case's literal marks, before and after, are in `.fable-log/before2-summary.txt` and `.fable-log/last-summary.txt` (records `rec-before2.jsonl`, `rec-last.jsonl`).

The readers' files now pass: `opus-proof` 11 (4 failed before), `retained` 3 (all failed), `routes` 19 (4 failed), `mixed` 4, `saved` 1, `opus-last` 4, `opus-diff` 80 (not run before the change).

### 5. What the presses themselves now leave differently: 16 of 180 cases

The count and "To go out" are the same in every case.

- **Stale or false marks gone.**
  - A note moved and moved back kept two move marks; so did a ground line (4 cases).
  - A note typed back after the one above was taken off stayed dotted and went out in the amendment's colour.
  - The same for an area typed back after a jet was added, and an area time after a jet was taken off.
  - A box typed and emptied on a new line stayed dotted.
- **More marks.**
  - A standby wave added now also dots each line's callsign, mission and times; before, the title alone.
  - A duty block from a template also dots its roles.
  - A cancelled line also dots its callsign; a cancelled line on a new wave dots its empty callsign box.
- **One mark lost.** On a standby wave that is itself new, flipping a row MAIN to SPARE used to dot that row's remark box; now it wears no mark of its own. From two documents a flip cannot be told from a row made SPARE. A Flies tick, a CX and a red box on a new row are still marked.
- **Two reference runs changed** only because they had passed through the old filing rebuild.

### 6. For him, in plain words

- Withdrawing an amendment now leaves the day looking as if that amendment had never gone out. The earlier amendment's colours come back, and nothing he did not touch is dotted.
- Two things look different on ordinary presses. Each needs a picture before it is live (D1625):
  1. Adding a standby wave, or a wave or duty block from a template, dots the words it comes with at once, not only its title. I recommend yes: they do differ from the version that is out, and any later load or filing on that day already dotted them, empty boxes too.
  2. Flipping MAIN or SPARE on a standby wave added since the last version no longer dots that row. The wave is dotted as new and the count is unchanged.
- The alternative is the handoff's: keep the live behaviour and take the one-line mend out. Then the faults in section 12 stay.

### 7. Two existing tests that now say otherwise (`src/engine/drafts.test.ts`; D4503)

1. Line 700, once "a del: tombstone and an inp: key are inert marks — reconcile never touches them by name".
   - It used to expect a removal mark typed in by hand, with no removal behind it, to be left alone.
   - It now expects that mark to go, and a real removal to leave exactly one.
   - Ruling: AM20 of 16 Aug 26 and D98, a mark means "differs from what was issued". If you judge these do not cover it, it is his to allow before it goes live.
2. Line 725, the info-only flip. Same expectation; it now reads the mark under the row's own id, as the app stores it, and also checks the place-based key is gone. Not an opposite.

No other test was changed.

### 8. Checks run on the final code, one at a time

- `src/ui/marks-rebuilt.test.tsx`: 207 passed, 1 skipped.
- The order's list and 76 more mark-reading files: 92 files, all passed (2,116 tests; 2 skips are `ground-cure-4`'s own). Results in `.fable-log/LAST-summary.txt`.
- One failure met on the way and mended: `ui/al-emptied.test.tsx`, the fix list's item 7. That is the empty-place rule in section 2, and the desk case in section 4 now holds it.
- Leave War project: `oilworkstart-published` 32, `oil-bidagainst` 11, `unpublish-al-oil` 4.
- `npx tsc -b`: exit 0.
- Speed of the pass on a full day (412 boxes), in the test runner: 0.27 ms before, 1.68 ms now, per command.

### 9. Not run, not pressed, not ended

- **Refused by the PC's door as slow files GitHub runs; I may not push.** For you to send:
  - `src/ui/sharedinputmark.test.tsx` (the order names it)
  - `src/ui/putback-marks.test.tsx`
  - `src/ui/traffic-marks.test.tsx`
  - `src/ui/board.test.tsx`
  - `src/engine/unitswitch.test.ts`
  - `src/ui/changes-doors.test.tsx`
  - `src/ui/histbubble.test.tsx`
  - `src/ui/changes-view.test.tsx`

  By reading, `unitswitch` never reaches the changed code, and I expect `putback-marks` to pass. Neither is proved.
- **Not run at all:** the rest of the suite, browser tests, probes (the probe bridge exposes both functions), the build, the code check.
- **Not pressed:** a wave's night and "no conflict" settings, a duty block's stand-alone setting, ticked stores chips, a duty block moved, OIL ticks, and sheets whose notes or rows have no ids beyond what existing tests cover.
- **Not ended:**
  - The MAIN or SPARE flip in section 5.
  - Every command on a published day ends in the pass because the old sweep's call sites do, not because the command layer does. A door added later without that ending would leave its own mark until the next command on that day. The sure cure is one call in `applyEnd` (`state/sched-commit.ts`); I did not move it, as it touches Undo and saved data.
  - The presses still write their own marks, dead weight on a published day.
  - A shown area read off the jets' own area codes can change when such a jet leaves, with no mark, as by hand today. Only the seeded demo week carries those codes (no press writes one), so D56.

### 10. For the builder

- Take `redesign.patch` and `marks-rebuilt.test.tsx`. The readers' tests in `src/zz-reader/` were already there.
- Comments that still describe the old sweep:
  - `src/state/view.ts` 1523–1526
  - `src/engine/restore.ts` 16
  - `src/engine/slots.ts` 411
  - `src/engine/publish.ts` 1466–1469
  - `src/ui/interactions.ts` 616 and 2282
- Documents that describe it:
  - `docs/engine-rules.md` 4135, 4279, 4332, 4409
  - `docs/ui-contracts.md` 1988
  - `docs/feature-impact.md` 238, 394, 401, 854, 1223
  - `docs/file-map.md` 1470, plus a row for the new test file
- Decide whether `alIssue` stops writing `added`, and whether `reconcileIssuedMarks` keeps its name.

### 11. Two things I did that the order did not ask

- I ran `npx eslint` once, wrongly taking it for the project's code check. The project has none. npx downloaded ESLint 10.17.0 into npm's own cache, `C:\Users\User\AppData\Local\npm-cache\_npx\515228b7c8d004a2` (63 packages), outside the worktree, and it stopped for want of a config. Nothing in the project changed. I left the folder; it is safe to delete.
- For the "before" numbers, a script put five app files back to the commit's versions for about five minutes, twice, then restored mine and compared them byte for byte.

`.fable-log/` in the worktree is my scratch and can go once the records are read.

### 12. Met on the way: faults on today's code by ordinary presses, both cured by this redesign

In both, the box reads exactly as published, stays dotted, and goes out in the amendment's colour.

FIND 1 | TODAY | Saber (142's master admin) ; Edit Schedule, a published day with two or more notes ; press the ✕ of the first note, click into the next note, type other words and click away, click into it again, type its old words back and click away, then publish the amendment | D98: breaks it
FIND 2 | TODAY | Saber (142's master admin) ; Edit Schedule, a published day, a flying line with an area typed ; press the line's add-a-jet button, click its AREA box, type another area and click away, click it again, type the old area back and click away, then publish the amendment | D98: breaks it

## The design to build (1 Jan 27, evening; his D4964)

Astra's redesign, second design, **without the lines of `engine/units.ts withColours` that tell a typed note from a dragged one by its hidden
id**. Whole, as tried: `2027-01-01-unpublish-marks-by-words.patch` beside this page (`git apply` from the repo root; made on `e67a3b47b1`).
It holds the app's change (nine files) and `marks-words.test.tsx`. The checkers' tests, all in `src/zz-reader`, are a second one,
`2027-01-01-unpublish-marks-checks.patch`.

**What it is.** Notes and in-times take the count's own match (`units.ts noteMatch`, `listmatch.ts`), so a mark and the count can no longer
join lines differently. One ending settles every command (`state/sched-commit.ts applyEnd`, `touchedDays`); the derived day settles in
`state/holderbase.ts rederive`; the calls by hand go. Nothing new is stored.

**What was run on it (by the host, in a copy):** `unpublish-marks` 19 of 19; `check2` 13 of 13; `host-astra2` 6 of 6; `marks-words` 189 of 192;
`check` 18 of 20; `host-astra1` 5 of 6; `proof` 6 of 7; `check2-pure` 1 of 2.
**Each failure, and what to do with it:**
- `marks-words` "swap", "remove and overwrite", "a deleted note typed afresh across another note differs by its order", and `check` 2 and 2b:
  they expect the dots he gave up. Turn them round by D4964 and say so in the closing report (D4503).
- `check2-pure`, the second: two notes of the very same words only (20 of 20 listed cases), accepted by D4964. Leave such notes out of it.
- `host-astra1` "same reason": it expects an Undo step after an unchanged Save reason, which no longer makes one. To be told to him.
- `proof`, the speed: it asks for a time below zero, so as to print it; about 1 to 3 ms a rebuild.

**To do in the build:** the patch; the tests in `src/zz-reader` turned into kept tests beside `src/ui/marks-words.test.tsx` (`check`, `check2` and
`opinion` write what they see to the file named in `CHECK_LOG`: make each a real expectation, and name D4964); `marks-words` takes 11 minutes by
itself on his PC, so split it or send it to GitHub; the comments and documents that name the old calls and joins (`engine-rules.md` "The one
working-out", `ui-contracts.md`, `feature-impact.md`, `file-map.md`); then types, build, lint, and three fresh blind reads (high risk: two Astras
and an Opus). **Put in each reader's brief:** D4964, and that two notes of the very same words trading a colour is accepted, not a finding.
**If the same kind of fault comes back: stop and tell him** (D4856).

**What a person sees differently from the live app, beyond the cure:** the extra dots of D4963; notes as D4964 says; a deleted or posted-out
person's emptied places show as waiting; Save reason with nothing changed leaves no mark and no Undo step, so Undo takes back the action before
it; a seat put back by a drag between days has its colour again at once; of two in-times, the changed line is marked and not its twin.

**The reports behind it:** the two refusals, [first](../briefs/2027-01-01-unpublish-marks-check-1.md) and [second](../briefs/2027-01-01-unpublish-marks-check-2.md).
