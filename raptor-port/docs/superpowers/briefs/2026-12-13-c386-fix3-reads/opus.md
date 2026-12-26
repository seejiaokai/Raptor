# Opus 5.5, fresh and blind, chat 386, 13 Dec 26: its final message word for word, saved by script from its transcript. It read an exported copy of commit bb611afc4 (D:/raptor-work/386/read2).

I am Opus, fresh and blind. I read D:/raptor-work/386/read2: fix round 3's patch, plus `ui/changesmodel.ts`, `state/changelines.ts` (inputLines, logReversed, the hide-line writer), `state/changes.ts`, `engine/editlog.ts rowTouches/elogWeekRows`, `engine/warnhide.ts`, `engine/slots.ts` accept/unaccept, `ui/oilsign.ts writeSign`, `ui/html.ts` (the day heading's buttons) and the CSS they use. No compaction happened, and no handoff block was pasted in.

I found two faults, each proved by a test that fails now. The draft-count tests that were already there still pass: fresh, fix2, changes-fresh and fix3, 111 in all.

## Finding 1 (most harmful): C2 — a day reads "1 new" that nothing can clear

**Setup:** Saber files a Meeting on Thursday.

**Action, step by step:**
1. Hunter moves the Meeting to next week (21 Jul).
2. Hunter adds a remark there.
3. Hunter moves it back to Thursday.
4. Saber opens the week and presses "Mark all as seen".

**What the screen shows:** Thursday reads "1 new", and the clock reads 1, for good. After step 4 no line on Thursday is new to Saber, and "Mark all as seen" has nothing left to mark. The changes window for this week does not list the remark line at all, because its date and its "was" date are both next week.

**What it should show:** "1 new" before step 4, because the remark is new to her. After step 4: nothing. A day reads new only while a line on it is new to you (D170, D3501).

**Cause:** in `ui/changesmodel.ts newPlaces`, C2 now reads every input detail line, in any week. That is the change `if (!dates.length && !input && !r.rv) continue`, with the detail place compared once. But "seen" is per line, and `markSeen(weekRows())` / `elogWeekRows` only ever take lines dated in the loaded week. A detail line written while the input stood elsewhere can therefore count on this week's day, yet never be listed or marked seen here. The Undo and Redo lines of such a step have the same gap: they are filed only on the other week's run.

**Before the patch (3fdf725cc):** I checked by reversing the patch on my copy. The same scenario read 0 from the start: the remark was never counted, which is the fault C2 set out to fix. The patch turned a missing "1 new" into one that cannot be cleared.

**Fix — what the app must do:**
- The lines the count reads for a day must be the lines the window lists, and the lines "Mark all as seen" marks, for that week.
- When an input stands on a day of the loaded week, its detail lines kept while it stood outside the week (lines whose place starts `inp:<iid>:`) must join that week's rows. That means `elogWeekRows`, which feeds `weekRows`, `markSeen` and the window's lines. They are listed on the day or days the input stands on now.
- Their Undo and Redo lines go with them.
- Add the invariant this test checks: after "Mark all as seen", no day of the week reads new.

## Finding 2: C1 — the fix holds for its own test, but not once any harmless line you know of comes between

**Setup:**
1. Hunter signs CUR CK on Friday.
2. Saber marks it seen.
3. Saber hides a warning on Friday herself. Hunter's name stays in the box.

**Action:** Hunter puts a man on Friday, which empties the box without writing a line. Hunter then signs again with his own name.

**What the screen shows:** "2 new".

**What it should show:** "1 new", only the man put on, exactly as fix3's own test expects when step 3 is left out. That case passes, and my test covers both.

**Cause:** in `newPlaces` (the sign branch), the empty value just before the press is marked "known" when `knownEdit.get(date) > box.evs.at(-1).row.seq`. In words: any line Saber knows of on the day, made after the box's last line. That counts lines that never empty a box. `knownEdit` takes any line with `key`, `iid`, `row:`, `cx:` or `hide…`. A hidden warning leaves signatures standing, and I proved that in the test; an input's OIL answer does too (D2800, D2801). It also counts a known line made before the edit that actually emptied the box.

**Before the patch:** it read 2 in both variants.

**Fix — what the app must do:**
- Treat "the viewer saw the box empty" as true only when she knows some line on that day made at or after the first line, since the box's last event, that empties sign-offs (a content change).
- Lines that leave signatures standing (a warning hidden or flagged again, an input's OIL answer, and any other line the content binding leaves out) must never count as that emptying line.
- A known line made before the emptying line must never count either.
- Keep one list of "lines that empty sign-offs" and use it in both places that set `knownEdit`. Today the plain-line rule and the Undo/Redo rule are two different lists.

## The heading's buttons line (CSS), read against the markup

The CSS changes exactly three things:
- Templates (`.dhbtn`) is fixed at 22. A browser's own style gives buttons `border-box`, so 22 is the whole button.
- Publish day (`[data-beak]`) and Publish AL (`[data-alpub]`) are fixed at the Publish height: 25 on a PC, 23 on a phone.
- Unpublish gets only a ceiling at that same height.

**On a PC:**
- Templates 22, plus 1.5 above and below, makes a 25 line.
- Publish and Publish AL: 25.
- Unpublish stays at its own height, about 22, under the 25 ceiling.

**On a phone:**
- Templates 22, plus 0.5 above and below, makes a 23 line.
- Publish: 23.

These match before only if the measurements quoted in the CSS comment (22, 25 and 23) are each button's natural height. Two cases I cannot settle by reading, so not proved:
- **The locked Publish button.** It carries a 🔒 drawn at 9px in front of the words, which may make its natural height taller than 25 on his PC (125% display). Forced to 25, it would come out smaller than before. One measurement at 125% settles it.
- **His iPhone uses Apple's font.** Templates and Publish there may not naturally be 22 and 23. They are now forced, which is a button size change on the phone (D487), even though the patch means it. And if any font makes Unpublish taller than its ceiling, its words would spill past its border rather than grow it.

## Checked and found nothing wrong

- **C2, a detail changed before, during or after a move, by you or by someone else, seen or unseen.** By reading and by the existing tests. This includes a move and a remark in one save, the remark taken back out, a dates change Mon → Tue → Wed, and a Saber edit followed by Hunter's moves away and back.
- **C2's day-count fallback for an input with no presence lines.** It uses the first detail line's span. Every dates change writes presence on each day entered or left, so it holds, except where the Leave War moves an approved leave: those lines carry no place. That gap was there before the patch; a later remark is now counted on the leave's old day. Low harm, not proved.
- **C2 Undo and Redo,** including across weeks. A detail is replayed once, on the reversal line covering its old (Undo) or new (Redo) start day; the reversal days always include both spans. The undone set kept per change is equivalent to the old per-day key.
- **C2, an input deleted and restored, and added and deleted unseen.** Presence carries it, and a detail counts only where the input stands now.
- **C2, an input rejected and accepted again.** Rejection lines still skip the filing detail, so "on the programme → taken off → under Unavailable" records no filing change. That was already so before the patch, and the row's own line masks it, so I found no wrong count.
- **C2, a shared input and the week's clock:** one input counts once a day and once on the clock.
- **C4:** a removed row (or its parent) takes its hidden warning with it; a hidden warning on a new row is covered by that row; a clash, a shared warning or a whole-day warning falls back to `hide:`; an old `hide:` line still pairs with a new `hide-row:` one; and hiding a warning now counts as knowing its row exists.
- **C1's silence rule otherwise:** a box emptied by an edit, then explicitly cleared or re-signed, behaves as the design intends. The change from an always-known value to a seen-dependent one only goes wrong as in Finding 2.
- **`docs/data-schema.md` against the code:** the places and values agree.

## Tidiness notes (filed, not fixed)

- `data-schema.md` lost three sentences that were still true:
  - which lines carry no place (a Leave War decision, Quals, a posting, "sorted", a template applied, an OIL switch: each is its own place, new until seen);
  - that a line with no `pv` takes its values from its own `from` / `to` (times, till, cx, flag, info, late, offer, type);
  - that nothing a person reads is made from these fields.
- `parents()` in `newPlaces` is now a one-line body in braces, left over from the deleted input branch.
- `Op.detail` holds a history line, not a detail; the name misleads.
- The comment "A1 … one reversal line per run of dates" sits above a loop that no longer goes date by date.
- In `changelines.ts`, `const w = matches.length === 1 && matches[0]` can be `false`; it is read through `?.` and only works by luck of types.
- `knownEdit` is set by two different rules: the Undo/Redo replay excludes only sign-off boxes, while the plain-line rule lists kinds. See Finding 2.

## Proof tests

Run from raptor-port with `npx vitest run <file>`.

### src/zz-proof-opus-1.test.tsx (fails: Thursday after Mark all as seen, expected 0, received 1)

```ts
// @vitest-environment jsdom
/* Proof 1 (C2): a remark made while the input stood in ANOTHER week now counts on the day it comes back to — but its
   line is never in this week's rows, so "Mark all as seen" in this week can never clear it: the day reads "1 new"
   for ever, with no line on that day new to the viewer. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, weekNew, weekRows } from './ui/changesmodel'
import { SCHED } from './engine/publish'
import { markSeen, isNewToMe } from './state/changes'
import { weekDates, ELOG, rowTouches } from './engine/editlog'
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
const THU = 3
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
const save = async (change: Record<string, unknown>) => {
  expect(commitInput(meeting(), { ...draftOf(meeting()), ...change }, [PID.ranger])).toBe(true); await settle()
}

describe('proof 1 — a remark made in another week can never be marked seen from the week it came back to', () => {
  it('Hunter moves the meeting to next week, adds a remark there, moves it back; Saber marks all seen: Thursday still reads "1 new"', async () => {
    as('saber')
    const wk = weekDates(CURWEEK)
    const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...draft, start: wk[THU]! })).toBe(true); await settle()
    as('hunter')
    await save({ start: '2026-07-21' })
    await save({ remarks: 'Bring the folder' })
    await save({ start: wk[THU]! })
    as('saber')
    expect(chgDayNew(THU), 'before marking: the remark is new to Saber').toBe(1)
    expect(markSeen(weekRows())).toBe(true); await settle()
    const thu = wk[THU]!
    const newOnThu = ELOG.rows.filter(r => rowTouches(r, thu) && isNewToMe(r))
    expect(newOnThu, 'no line on Thursday is new to Saber after Mark all as seen').toEqual([])
    expect(markSeen(weekRows()), 'and the window has nothing left to mark').toBe(false)
    // the promise (D170, D3501): a day reads new only while a line on it is new to you, until you mark it seen
    expect(chgDayNew(THU), 'Thursday after Mark all as seen').toBe(0)
    expect(weekNew(), 'the clock after Mark all as seen').toBe(0)
  })
})
```

### src/zz-proof-opus-2.test.tsx (the variant with the hide fails: expected 1, received 2; the variant without it passes)

```ts
// @vitest-environment jsdom
/* Proof 2 (C1): the "seen the edit that emptied the box" test is "any edit you know of on the day, after the box's last
   line". A line you know of that did NOT empty the box — here Saber's own hiding of a warning — makes Hunter's unseen
   edit count as if Saber had seen the box empty, and the box signed again with the very name she last knew counts
   one more thing new. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { setPage, setBoardDay, VWORK, DPREV, toggleWarnOff } from './state/view'
import { chgDayNew, weekRows } from './ui/changesmodel'
import { SCHED, signShown } from './engine/publish'
import { markSeen } from './state/changes'
import { applyDrop, setDrag } from './ui/drag'
import { writeSign } from './ui/oilsign'
import { hideDetail, hideKey } from './engine/warnhide'
import { schedWriteValue, SCHED_TYPES } from './state/sched-commit'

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
const mute = (hide: boolean) => {
  const key = hideKey({ di: FRI, code: 'clash', who: [PID.ranger], items: ['r1', 'r2'], msg: 'Overlap 09:00' })
  schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(key), { key: hideDetail(hide, FRI, 'Overlap 09:00') })
}

describe('proof 2 — a known line that did not empty the box is taken as "Saber saw the box emptied"', () => {
  for (const ownHide of [false, true]) it(`Hunter signs, Saber sees it${ownHide ? ', Saber hides a warning herself' : ''}; Hunter changes the day and signs again: only the change is new`, async () => {
    as('hunter')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber')
    expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(FRI)).toBe(0)
    if (ownHide) {
      mute(true); await settle()
      expect((signShown(FRI) as any).cur, 'hiding a warning leaves Hunter\'s name in the box').toBe(PID.hunter)
      expect(chgDayNew(FRI), 'Saber\'s own hide is not new to her').toBe(0)
    }
    as('hunter')
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect((signShown(FRI) as any).cur || '', 'the change emptied the box, with no line').toBe('')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    expect((signShown(FRI) as any).cur).toBe(PID.hunter)
    as('saber')
    expect(chgDayNew(FRI), 'the box is as Saber last knew it: only the man put on is new').toBe(1)
  })
})
```

To check the commit before the patch, I reversed the patch on `changesmodel.ts` and `changelines.ts` in my copy only, ran both proofs, and put both files back. The copy now differs from the export only by `.read/` and the two proof files.
