<!-- Fable 5.2, fresh and blind, chat 384, 13 Dec 26: its final message word for word, saved by script from its transcript. It read an exported copy of commit b5fd2b061 (D:/raptor-work/384/read3). -->

# Blind code read — fix round 2 of [DRAFT-COUNT-HANDOVER], the count and the history (B1, B2, B3, B4, B6)

Reader: a fresh Fable, working only inside `D:/raptor-work/384/read3`. I read the brief whole, the patch, the changed files, and the full rows of D3466, D3462, D3954–D3957, D3461, D187, D3960. No handoff block was pasted into my context. I ran no package command, no build, no browser, and no full suite.

**Three findings, all proved by failing tests. One was broken by this patch (B4); two are the next case of B2's kind and behave the same on the commit before.**

To compare with eabaaeea0 I reverse-applied the patch's `src` parts inside this copy, ran the proofs, then restored the files. `git status` shows no tracked file changed. The only files I added are the two proof tests below.

---

## Finding 1 (most harmful) — an input's detail changed while it sat on another day, then moved back: the day reads nothing new

- **Setup:** Saber files a meeting for Ranger on Thursday.
- **Action:** Hunter, never seen by Saber, makes three saves: moves it to Tuesday; adds the remark "Bring the folder" on Tuesday; moves it back to Thursday.
- **Screen shows:** no count on Thursday, and the week's clock reads 0.
- **Should show:** Thursday "1 new" and the clock 1 (D3466, D3956). The input on Thursday is not as Saber last knew it. The control — the same remark added with no moves — reads "1 new".
- **Before the patch:** the same. Left out, not broken.
- **Proof:** `raptor-port/src/zz-proof-fable-2.test.tsx`, "proof 3" — fails with `expected +0 to be 1`.

**Cause** — `src/ui/changesmodel.ts`, `newPlaces`, the `else if (r.pl)` branch.
- A detail line (`inp:<iid>:<detail>`) is written once per day the line touches, into a place keyed `<date>|inp:<iid>:<detail>`.
- Its "now" is `last.to` — the last value recorded on that day, never the input's value now.
- The remark line touched Tuesday only, so Thursday has no remarks place at all. Tuesday's is covered because the input has left Tuesday.

## Finding 2 — B4 broke this: a sign-off box signed again exactly as you last knew it counts as one more thing new

- **Setup:** Hunter signs a box. Saber marks it seen, so Saber knows the box as "Hunter".
- **Action:** Hunter puts a man on a programme row, which empties the box with no history line. The day rightly reads "1 new". Hunter signs the box again.
- **Screen shows:** "2 new".
- **Should show:** "1 new" — the man put on. The box shows Hunter, exactly what Saber last knew (the count's own rule: what you last knew against what stands now, per place). This is the everyday order of work: sign, adjust, sign again.
- **Before the patch:** reads 1. The proof passes on eabaaeea0 and fails on the patch.
- **Proof:** `raptor-port/src/zz-proof-fable-1.test.tsx` — fails with `expected 2 to be 1`.
- **A judgement in this:** if he wants "signed again after a change" to count as new, this is not a fault. By D3466's words and the count's design it is.

**Cause** — `newPlaces`, the sign-off branch.
- B4 replaced "insert a known emptying only when a known edit emptied the box" with "insert a known emptying whenever the box's tracked value differs from the line's before-value":
  `if (r.pv && box.cur !== r.pv[0]) box.evs.push({ to: r.pv[0], known: true, row: r })`.
- That overwrites what the viewer really knew ("Hunter") with "empty", so the re-signature reads as empty → Hunter.

**Fix, step by step**
1. Add an optional `silent?: boolean` to the `evs` entry type in `Place`.
2. In the sign-off branch, push the inserted event with `silent: true`; keep `known: true`.
3. In the closing loop, inside `if (p.kind === 'sg')`, after `to = boxNow(...)` and the old-label line: find the last event with `known && !silent`, take its `to` (or `p.first` if there is none), and `continue` when it equals `to`.
4. Keep the existing `from !== to` test as it is. That holds B4's own case: knew Saber, emptied by an edit, signed and cleared → `to` is empty and equals the inserted baseline, so no count.
5. Keep `draft-count-fix2.test.tsx` B4 green and add proof 1 as the red-first test.

## Finding 3 — an input moved with a remark in one save, the remark taken out there, moved back: "1 new" for nothing

- **Setup:** Saber files a meeting on Thursday.
- **Action:** Hunter, never seen: one save moves it to Tuesday and adds a remark; a second save on Tuesday takes the remark out; a third moves it back to Thursday.
- **Screen shows:** Thursday "1 new", clock 1.
- **Should show:** nothing anywhere (D3466, D3462). The input is exactly as Saber filed it; the test checks the day, remark and times.
- **Before the patch:** the same.
- **Proof:** `zz-proof-fable-2.test.tsx`, "proof 2" — fails with `expected [0,0,0,1,0,0,0] to deeply equal [0,0,0,0,0,0,0]`.

**Cause** — the same per-day projection as finding 1.
- The first save's remark line touches Thursday through its old dates (`wdate`), so Thursday's remarks place records "Moved for the visit".
- The line that took the remark out touches Tuesday only, so Thursday's copy is never put back.
- B2 patched one symptom of this projection (the "observed" rule); the stale value itself is still there.

**Fix for findings 1 and 3 (one change, in `newPlaces`)**
1. Stop keeping an input detail's value per day. For lines whose `pl` matches `inp:<iid>:<detail>` — not the presence place `inp:<iid>`, and not the dates line where it writes presence — keep one place per input and detail, with no date. Record each line once, with its own `known` flag, and let Undo and Redo ops play on that one place.
2. In the closing loop, work out that place's "last knew" and "now" once, as for any `pl` place.
3. If they differ, emit one `NewPlace` for each day of the week the input stands on now: the days whose presence place `<date>|inp:<iid>` has `cur === '1'`, or, for an input with no presence line in the history, the days the detail's lines touch.
4. `placeOn`, `unitsOf` (one input once per day, once on the clock) and the tag loop can then stay as they are.
5. Leave the days it has left alone; they are already covered by the presence place.
6. Re-run `draft-count-fix2.test.tsx` (B2 and its control) and the older count tests. The B2 line in the "observed" loop may then be unnecessary, but remove it only if those stay green.
7. This is a change to the count's shape, not a one-liner. I have not built it, and the A22/A25 rules beside it need a re-check when it is.

---

## Checked and found nothing

**B1 — the wave's name, both doors**
- Ran: picker to Night wave then Hunter's Undo, unseen → 0.
- Ran: SC and back to 1st wave, unseen → 0; flags and label return byte-equal.
- Ran: a seen Night wave put back → 1; made Night again → 0.
- Ran: a wave renamed, then its wave removed → 1, not 2.
- Ran: a line's mission changed, then its wave removed → 1.
- Writers of a wave's label, night, kind, standalone and noconf on an existing wave: only the week's name box and the Board's picker. No third door.
- `markEdit` only passes the new argument through to `logEdit`.
- `elogLoad` keeps `pl` and `pv` for the new lines.
- No other reader of `pl` or `pv` misreads a keyed line with `pl: 'wave'`.
- The picker cannot re-pick its own title, so the "same title, no line" refusal is not reachable with a changed value.

**B1 — the published record**
- `waveValue` is the old line moved, byte for byte: `S(v)` is `String(v == null ? '' : v)`, the same as `String(x ?? '')`.
- `dayKeys` calls it with no second argument, and `pendlist.ts` parses the same five parts.
- A published day's pending and its amendment read a wave exactly as before.

**B2 — an input moved back by someone else**
- Ran: own move with times changed, moved back → Tuesday 1, Thursday 1, clock 1.
- Ran: a seen move-with-remark moved back → 1 and 1.
- Ran: own shortening of a three-day input with a remark, lengthened back → Thursday 1.
- Ran: unseen move-with-remark and all put back in one save → 0.
- Ran: moved back keeping the remark → Thursday 1 only.
- Ran: remark then move, and move then remark → 1 and 1.
- Ran: Saber re-moving it himself → 0.
- Ran: moved on to a third day → right.
- Read: the Undo and Redo cases (`!r.rv`) hold because the reversal's events share one line number.
- Read: people lines are written before the dates line, so they never needed the fix.

**B3 — a removed wave's Blue/Red answers**
- The new test's shape holds.
- An answer's key is a formation's row id, which `rowsOf` lists.
- Cancels, pucks, line details, and the wave's own name and reporting times were already covered by the removal line's place.

**B4 — the sign-off boxes**
- "Sign-offs cleared" (no `pv`), a publish's quiet emptying, and Undo of a signature are unchanged by the patch.
- The only change in behaviour I found is finding 2.

**B6 — Day details over a saved plan**
- The early return sits after the last non-warning section and nothing follows the list, so no markup is lost.
- It is reached on Edit Schedule, the Board, and View-only Sched's plan preview: `withDaySnap` sets the look and its version.
- The title and the tasking read the plan's own day.
- A look at a published version still swaps in that version's warnings. An older version with none kept falls to the live list only for versions issued before warnings were kept — stored demo data, not reported.

---

## Not proved (noted, no test)

- **A hidden warning on a row that is then removed.** The `hide:` place has no owning row, so by reading it would still count beside the removal — B3's kind. I did not drive the hide door.

## Tidiness notes on the changed lines (filed, not fixed)

- `markEdit` / `logEdit`'s fourth argument is still named `field` but now also carries a value (`{ waveBefore }`). The name no longer says what it is.
- `liveCell`'s `labelToTitle(wave)` branch now serves only lines kept before this patch (demo data). Every new wave line takes the `waveValue` branch, so the import and branch are dead going forward.
- The inserted sign-off event names the signature's line (`row: r`) for an emptying that line did not do.
- `raptor-port/docs/data-schema.md` §Edit log still says `pl` / `pv` are for "a line that names no cell… written only through `logAction`", and its list of places has no `wave`. The patch writes both on a keyed line through `logEdit`. The document is outside the patch; it is out of step with it.

---

## Proof tests — full text

Run from `D:/raptor-work/384/read3/raptor-port` with `npx vitest run <file>`.

### `raptor-port/src/zz-proof-fable-1.test.tsx` (finding 2 — fails on the patch, passes on eabaaeea0)

```tsx
// @vitest-environment jsdom
// Proof 1 (fix round 2, B4): a sign-off box you had SEEN signed, emptied by an unseen change, then signed again by the
// same person, shows exactly what you last knew — yet the day counts the box as one more thing new.
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, weekRows } from './ui/changesmodel'
import { SCHED, signShown } from './engine/publish'
import { markSeen } from './state/changes'
import { applyDrop, setDrag } from './ui/drag'
import { writeSign } from './ui/oilsign'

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

describe('proof 1 — B4: a box signed again as you last knew it is not one more thing new', () => {
  it('Hunter signs (Saber marks it seen), changes the day, signs again: the day reads "1 new" (the change), not 2', async () => {
    as('hunter')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber')
    expect(chgDayNew(FRI), 'the signature, unseen').toBe(1)
    expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(FRI), 'Saber has seen Hunter\'s name in the box').toBe(0)
    as('hunter')
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect((signShown(FRI) as any).cur || '', 'the change emptied the box, with no line').toBe('')
    as('saber')
    expect(chgDayNew(FRI), 'the man put on, unseen — the emptied box does not count by itself').toBe(1)
    as('hunter')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    expect((signShown(FRI) as any).cur, 'the box shows Hunter again — exactly what Saber last knew').toBe(PID.hunter)
    as('saber')
    expect(chgDayNew(FRI), 'the box is as Saber last knew it: only the man put on is new').toBe(1)
  })
})
```

### `raptor-port/src/zz-proof-fable-2.test.tsx` (findings 3 and 1 — "proof 2" and "proof 3" fail on the patch and on eabaaeea0; the control passes)

```tsx
// @vitest-environment jsdom
// Proofs 2 and 3 (fix round 2, B2's kind): an input someone else moves to another day and back, never seen.
// A detail's line is kept per DAY, as the days stood when the line was written — so the day the input comes back to
// reads a detail it never carried there (proof 2: a count for nothing), and misses one changed while the input was
// away (proof 3: no count for a real change).
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, weekNew } from './ui/changesmodel'
import { SCHED } from './engine/publish'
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

describe('an input moved away and back by someone else, never seen', () => {
  it('proof 2 — moved with a remark (one save), the remark taken out there, moved back: all as Saber left it, nothing new', async () => {
    as('saber'); const wk = await file()
    expect(week(), 'his own filing').toEqual([0, 0, 0, 0, 0, 0, 0])
    as('hunter')
    await save({ start: wk[TUE]!, remarks: 'Moved for the visit' })   // ONE save: the day and the remark
    await save({ remarks: '' })                                       // on Tuesday: the remark taken out again
    await save({ start: wk[THU]! })                                   // back to Thursday
    as('saber')
    expect(draftOf(meeting()), 'the input is exactly as Saber filed it').toMatchObject({ start: wk[THU]!, remarks: '', sTime: '09:00', eTime: '10:00' })
    expect(week(), 'a change and its put-back Saber never saw (D3466, D3462)').toEqual([0, 0, 0, 0, 0, 0, 0])
    expect(weekNew(), 'and the clock').toBe(0)
  })
  it('proof 3 — moved, a remark added there, moved back: Thursday\'s input is not as Saber left it, "1 new"', async () => {
    as('saber'); const wk = await file()
    as('hunter')
    await save({ start: wk[TUE]! })                    // to Tuesday
    await save({ remarks: 'Bring the folder' })        // on Tuesday: a remark
    await save({ start: wk[THU]! })                    // back to Thursday
    as('saber')
    expect(draftOf(meeting()), 'back on Thursday, with a remark Saber never saw').toMatchObject({ start: wk[THU]!, remarks: 'Bring the folder' })
    expect(chgDayNew(THU), 'the input on Thursday differs from what Saber last knew (D3466, D3956)').toBe(1)
    expect(weekNew(), 'and the clock').toBe(1)
  })
  it('the control — the same remark added without the two moves reads "1 new"', async () => {
    as('saber'); await file()
    as('hunter')
    await save({ remarks: 'Bring the folder' })
    as('saber')
    expect(chgDayNew(THU)).toBe(1)
  })
})
```

### Results as run

| Proof | On the patch (b5fd2b061) | On the commit before (eabaaeea0) |
|---|---|---|
| 1 — box signed again as last known | fails: reads 2, wants 1 | passes |
| 2 — moved with a remark, remark out, moved back | fails: Thursday reads 1, wants 0 | fails the same |
| 3 — remark added while away, moved back | fails: Thursday reads 0, wants 1 | fails the same |
| control — remark added, no moves | passes | passes |
