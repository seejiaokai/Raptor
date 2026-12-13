<!-- Fable 5.2, fresh and blind, chat 384, 13 Dec 26: its final message word for word, saved by script from its transcript. It read an exported copy of commit eabaaeea0 (D:/raptor-work/384/read1). -->

# Blind code read (Fable) — `[DRAFT-COUNT-HANDOVER]` fix round 1, copy at `D:/raptor-work/384/read1`

Six findings, each proved by a failing test inside the copy (`raptor-port/src/zz-proof-fable-1…6.test.tsx`, all six run together: 7 tests fail as claimed, 1 control passes). Two are caused by this patch (1 and 2). No handoff block was pasted into my context and I had no compaction. I opened nothing outside the copy and ran no package command.

"Before the patch" below is read from `.read/scope.patch` only — the copy has no way to run commit 4aabb1ed8.

---

## Findings, most harmful first

### 1. An input you moved yourself, saved with another detail in the same save, then moved back by someone else: the day it came back to shows nothing (D3954) — CAUSED BY THE PATCH
- **Setup → action:** Saber files a meeting on Thursday. In ONE save he moves it to Tuesday and rewrites its remark. Hunter moves it back to Thursday.
- **Screen shows:** Tuesday "1 new", Thursday nothing.
- **Should show:** Thursday "1 new" too (Saber's own change put back by someone else). With the day alone moved in Saber's save, both days read 1 — the control in the proof passes.
- **Cause:** `ui/changesmodel.ts` `newPlaces`, the `observed` pass (A25). Every line of a combined save is dated on both spans (`state/changelines.ts` `inputLines` `base()` gives `wdate`/`wend`), and the remarks line is written AFTER the dates line (higher `seq`). So on Thursday Saber's remark line is a known event on `Thu|inp:<id>:remarks` with a seq above his own "left Thursday" event on `Thu|inp:<id>`; `from` is forced to `'1'` ("you observed it there") and equals the value now.
- **Affects:** any save that moves dates plus one of times, title, to, remarks, till, filed, OIL, documents, CX, red box, info, LATE, F/O/A (all written after the dates line). Also when the combined save is someone else's that you marked seen.
- **Before the patch:** `observed` did not exist (`from = k >= 0 ? evs[k].to : p.first`), so no.
- **Fix, exact:** in `newPlaces`, replace the `observed` loop
  ```ts
  for (const p of places.values()) {
    const seq = p.evs[lastKnown(p)]?.row.seq
    if (seq) for (const id of parents(p)) observed.set(id, Math.max(seq, observed.get(id) || 0))
  }
  ```
  with
  ```ts
  for (const p of places.values()) {
    const ev = p.evs[lastKnown(p)]
    if (!ev) continue
    const r = ev.row
    // a detail line of a save that also moved the input is dated on the days it LEFT too: no observation there
    if (p.date && r.iid && !r.rv && !rowTouches({ date: r.date, end: r.end, days: r.days }, p.date)) continue
    for (const id of parents(p)) observed.set(id, Math.max(r.seq, observed.get(id) || 0))
  }
  ```
  Do not instead stop writing the detail place on the old days: I checked that a combined move-and-remark save, then its combined put-back, nets correctly only because those places exist.

### 2. A wave's name typed on Edit Schedule and put back (by hand or by Undo), never seen: "1 new" (D3461, D3462) — CAUSED BY THE PATCH
- **Setup → action:** Hunter types an ordinary wave's name on the week ("WAVE 1" → "MORNING GO"), then types "WAVE 1" back — or presses Undo. Saber never looked in between.
- **Screen shows:** "1 new" on that day. **Should show:** nothing (History button).
- **Cause:** two doors write the same `wl:` key in two forms. The week's box goes through `engine/slots.ts` `txtSet` → `noteChange('wl:…', label)` and logs the stored label ("WAVE 1"); the board's title picker logs titles (`ui/board.ts` ~1404, `labelToTitle`). The patch's `liveCell` reads NOW as `labelToTitle(wave)` ("1st wave") only, so a typed label never equals it. Every seed wave is "WAVE n"; a night or standalone wave reads "Night wave" / its kind's title whatever was typed, so any typed-and-put-back name there fails too.
- **Before the patch:** `to = last.to` — "WAVE 1" equalled "WAVE 1", nothing new.
- **Fix, exact:** in `changesmodel.ts`
  1. change `function liveCell(p: Place): string` to `function liveCell(p: Place, from = ''): string`;
  2. replace `if (prefix === 'wl' && wave) return labelToTitle(wave)` with
     ```ts
     if (prefix === 'wl' && wave) { const title = labelToTitle(wave), label = String(wave.label || ''); return from === label ? label : title }
     ```
  3. at the call, `else if (p.kind === 'key') to = liveCell(p, from)`.
  The place then reads "not new" when the live name equals what you knew in either form, and new otherwise.

### 3. The three OIL switches write history lines with no place — on and off again, never seen, reads "2 new" (D3461, D3462) — a missing call site
- **Setup → action:** Hunter turns the day's "No OIL earned" switch on, then off again. Saber never saw either.
- **Screen shows:** "2 new". **Should show:** nothing.
- **Cause:** `ui/board.ts` `boardMbtn` — the day switch (`data-oilblank`, ~line 988), one person's switch (~1532), an item's switch (~1604) — and `ui/AvailWindow.tsx` ~309 all write through `act(di, msg)` / bare `logAction(di, said)`. No `pl`/`pv`, so each line is its own place and can never net with its put-back. This is the walk's R7, fixed in this job for cancel, hidden warning, row and input, and missed here. (Undo of the switch nets, through its step; only the hand put-back fails.)
- **Before the patch:** the same (these writers are not in the patch).
- **Fix, exact:**
  1. `board.ts`: `const act = (di: any, msg: string, at?: LineAt) => { logAction(di, msg, at); return toast(msg) }` (import `LineAt` from `engine/editlog`).
  2. Day switch: `return act(di, …, { pl: 'oil:day', pv: on ? ['', 'off'] : ['off', ''] })`.
  3. Item switch: `act(di, …, { pl: 'oil:item:' + item, pv: on ? ['off', ''] : ['', 'off'] })` (`on` there means "earns again").
  4. Person switch, both in `board.ts` and `AvailWindow.tsx`: `{ pl: 'oil:man:' + item + ':' + person, pv: on ? ['off', ''] : ['', 'off'] }` — check `toggleOilPerson`'s return sense before fixing the pair's order.
  5. Nothing to change in the reader: `newPlaces`' generic `r.pl` branch and `unitsOf`'s `else n++` already handle a new `pl` prefix. Add `oil:` to the `pl` comment in `ELogRow` and to `docs/data-schema.md` §Edit log.
  6. If `item` is a positional id rather than a row's stable id, use the row's `rid` in the place instead.

### 4. A removed wave does not take its lines' Blue/Red answers with it — counts 2 for one removal
- **Setup → action:** Saber knows a wave and its line. Hunter answers Red on the line, then removes the whole wave. Never seen.
- **Screen shows:** "2 new". **Should show:** "1 new" (the wave is gone; "a removed row takes its details with it" — A12 holds this for a removed LINE only).
- **Cause:** `changesmodel.ts` `owners()` — a `role` place is owned by its line's id alone (`[p.key]`). A wave's removal line names only the wave (`row:<wave rid>`), so `date|row:<line rid>` is never in `covered`.
- **Before the patch:** cannot tell — the old `dropped(p)` is not shown in the patch.
- **Fix, exact:** in `newPlaces`, replace the last loop's body with
  ```ts
  for (const x of out) x.coveredByRow = parents(x.p).some(id => covered.has(id))
    || (x.p.kind === 'role' && !!x.p.date && !present(x.p.date, x.p.key))
  ```
  (`present` already lists formations through `rowsOf`).

### 5. A sign-off box signed and cleared by someone else, never seen, after the day moved out from under your own name: the box counts 1 (D3462)
- **Setup → action:** Saber signs CUR CK. Hunter puts a man on the day (unseen) — the box empties with no line and the day rightly reads "1 new". Hunter then signs CUR CK and clears it, never seen. The box shows exactly what it showed before those two presses.
- **Screen shows:** "2 new". **Should show:** "1 new".
- **Cause:** `newPlaces`, sign branch. A23's catch-up (`box.evs.push({ to: r.pv[0], known: true, row: edit })`) runs only when the content edit is KNOWN to the reader (`!isNew(edit)`). After an unseen edit the box's "last knew" stays Saber's name, so any unseen line on the box makes it differ from the empty box on screen.
- **Before the patch:** the same (old compare was `from = evs[k].to`, `to = boxNow`).
- **Fix, exact:** replace
  ```ts
  if (r.pv && edit && edit.seq > (box.evs.at(-1)?.row.seq || 0) && !isNew(edit) && box.cur !== r.pv[0]) {
    box.evs.push({ to: r.pv[0], known: true, row: edit })
  }
  ```
  with
  ```ts
  // the box showed something else than its last line left: emptied with no line. Never counted by itself, whoever emptied it
  if (r.pv && box.cur !== r.pv[0]) { box.evs.push({ to: r.pv[0], known: true, row: edit && edit.seq > (box.evs.at(-1)?.row.seq || 0) ? edit : r }); box.cur = r.pv[0] }
  ```
  Then re-run the sign-off tests (A21f, A23, "Hex signs CUR CK, seen; Hex clears it").

### 6. (Low — window words) A man taken off a programme row and put back on the same row is listed as "moved from Programme · SODB to Programme · SODB"
- **Cause:** `changesmodel.ts` `linesOf`. The patch's A29 guard is `off.key !== on.key`, but a programme row appends (`engine/slots.ts` `fillSlot` → `a:di.ri.<length>`), so he returns at a new index and the keys differ.
- **Before the patch:** the same pairing, without A29.
- **Fix, exact:** replace `off.key !== on.key` with `personPlace(off.key) !== personPlace(on.key)` (the import is already there; a crowd is one `.L` place, a seat is its own key).
- Not a count fault: I checked the count there reads 1, and a published day's pending reads 1 for the same two presses, so the count matches "as pending counts it".

---

## Explicit negatives — checked, nothing found
- **Live value against logged value, every keyed writer** (`markEdit` / `noteChange` / `logEdit` call sites): person seats and crowds (`slotVal`), `st:`, `it:`, `tr:`, `ar:`, `at:`, `fr:` remarks / role / Flies, `sr:…who`, `ff:`, `ap:`, `gr:`, `dr:`, `dl:`, the note blocks and the public/scheduler-only switch — same form on both sides. Only `wl:` differs (finding 2).
- **Seed times stored without a colon** ("0745"): typed away and back reads "1 new" because the app saves "07:45". Only `engine/data.ts`, `week2.ts`, `week149.ts` hold that form — demo data, and the same before the patch. Not a finding (D56).
- **A look at a version or plan cannot poison the count's memo:** every reader goes through `dayNewToYou(di, PV)` or `inVersionLook()`, and `withDaySnap` restores in `finally`.
- **Day details panel (`DayPop`):** a saved plan's look and an issued version draw their own day with no "N new" / pending; the null panel arises only when the looked-at version no longer resolves.
- **Notes:** note typed, a note above removed, typed back → only the removed note counts; `elogRemap`'s own-week guard and `note:<rid>` hold.
- **Cancel:** un-cancel then cancel with the same reason → 0; with another reason → 1.
- **Rows:** added then typed on by you then removed by another → 1; added and removed unseen → nothing; a new row covers its cells; nested chains (wave.line.jet) are covered through `rowIdsOfKey`.
- **OG tag:** on the place a man was moved to, not on the place he left, gone once marked seen.
- **Hidden warning line:** the `sched.mutes` change id does end `#<di>`; the mute key is found from before/after.
- **Undo / Redo lines:** written per run of days, played per day; `elogLoad` reads `pl` and `pv` back.
- **Input membership:** all lines of one save share one place and value; a sole hand-over counts as the input; week count dedupes across days.
- **Standby role and Flies tick:** logged and read in the same words, each its own place beside the remarks.
- **Permissions, published record, pending:** the patch touches no permission check and no pending/amendment derivation; `canonical.ts` only exports two helpers.
- **Not covered:** Leave War lines, multi-squadron filing, a real browser, the full suite.

## Tidiness note on the changed lines (filed, not fixed)
- **Repeated:** the test `/^inp:[^:]+$/` three times and `p.key.slice(4).split('.').at(-1)` three times in `changesmodel.ts` — each wants one named helper; `JSON.stringify(x.slice().sort())` twice in `changelines.ts`.
- **Named unclearly:** the comments' "A1 … A31" point at a list that is not in the code or the copy; `Place.key` holds three different things by `kind`; `observed`, `covered`, `present`, `parents`, `parentId`, `owners` are six near-synonyms for two ideas.
- **Comment out of step with the code:** the block comment above `Place` still says "one of its people" and "each person put in or taken out … is one each" by a per-person place, and `unitsOf` / `freshOf` still handle `inp:<id>:p:<person>`, which no writer makes any more; `liveCell`'s two-line header (A11, legacy rows) does not say it is where NOW is read.

---

## The proof tests, in full

### `raptor-port/src/zz-proof-fable-1.test.tsx` (finding 2 — wave name)
```tsx
// @vitest-environment jsdom
/* PROOF (fable 1): a wave's name typed on Edit Schedule (the week's own box, key wl:) is logged as the stored label
   ("WAVE 1"), but the count reads the place's value NOW as the board's title ("1st wave" — changesmodel.ts liveCell,
   labelToTitle). So a name another scheduler typed and typed back (or took back with Undo), never seen, reads "1 new"
   — D3461 / D3462 / D3466 say nothing. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'
import { writeText } from './state/store'
import { globalUndo } from './undo/timeline'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, linesFor } from './ui/changesmodel'
import { SCHED } from './engine/publish'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const FRI = (DAYS as any[]).findIndex(d => (d.waves || []).some((w: any) => /^WAVE [0-9]+$/.test(w.label) && !w.night && !w.standalone))
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const gi = () => ((DAYS[FRI] as any).waves as any[]).findIndex(w => /^WAVE [0-9]+$/.test(w.label) && !w.night && !w.standalone)

describe('a wave name typed on the week and put back, never seen', () => {
  it('typed back by hand: nothing new', async () => {
    const g = gi(); expect(g, 'Friday has an ordinary "WAVE n" wave').toBeGreaterThanOrEqual(0)
    const was = (DAYS[FRI] as any).waves[g].label
    as('hunter')
    expect(writeText(`wl:${FRI}.${g}`, 'MORNING GO')).toBe(true); await settle()
    expect(writeText(`wl:${FRI}.${g}`, was)).toBe(true); await settle()
    expect((DAYS[FRI] as any).waves[g].label).toBe(was)
    as('saber')
    expect(linesFor([weekDates(CURWEEK)[FRI]!]).length, 'both lines are in the window').toBe(2)
    expect(chgDayNew(FRI), 'a change and its put-back Saber never saw').toBe(0)
  })
  it('taken back by Undo: nothing new', async () => {
    const g = gi()
    as('hunter')
    expect(writeText(`wl:${FRI}.${g}`, 'MORNING GO')).toBe(true); await settle()
    expect(globalUndo().ok).toBe(true); await settle()
    as('saber')
    expect(chgDayNew(FRI), 'a change and its Undo Saber never saw').toBe(0)
  })
})
```
Result: both fail, `expected 1 to be +0`. (`FRI` here is the first day of the test week that has an ordinary "WAVE n" wave; the name is kept from the harness.)

### `raptor-port/src/zz-proof-fable-2.test.tsx` (finding 1 — input moved back)
```tsx
// @vitest-environment jsdom
/* PROOF (fable 2): Saber moves an input from Thursday to Tuesday AND rewrites its remark in ONE save. The remark's line is
   written after the dates' line and is dated on both spans (its `wdate` is Thursday), so the count's "you edited a
   detail, so you knew its input was there" note (changesmodel.ts newPlaces — `observed`, A25) reads Saber as having seen
   the input ON Thursday after he himself moved it off Thursday. Hunter then moves it back to Thursday: Thursday shows
   nothing new, though Saber's own change was put back by someone else there (D3954 — "1 new"). */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { ELOG, weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'
import { INPUTS } from './engine/inputs'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew } from './ui/changesmodel'
import { SCHED } from './engine/publish'
import { commitNewInput, commitInput, draftOf } from './ui/inputedit'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const TUE = 1, THU = 3
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')

describe('your own move of an input, saved with another detail, then put back by someone else (D3954)', () => {
  it('Thursday reads "1 new" once Hunter moves the input back onto it', async () => {
    const wk = weekDates(CURWEEK), tue = wk[TUE]!, thu = wk[THU]!
    as('saber')
    const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...draft, start: thu })).toBe(true); await settle()
    const n = ELOG.rows.length
    // ONE save: the day and the remark
    expect(commitInput(meeting(), { ...draftOf(meeting()), start: tue, remarks: 'Moved for the visit' }, [PID.ranger])).toBe(true); await settle()
    const lines = ELOG.rows.slice(n)
    expect(lines.map(r => r.pl), 'the save wrote its dates line, then its remarks line').toEqual([`inp:${meeting().iid}:dates`, `inp:${meeting().iid}:remarks`])
    expect(chgDayNew(TUE) + chgDayNew(THU), 'his own changes: nothing new to Saber').toBe(0)
    as('hunter')
    expect(commitInput(meeting(), { ...draftOf(meeting()), start: thu }, [PID.ranger])).toBe(true); await settle()
    as('saber')
    expect(chgDayNew(TUE), 'Tuesday: the input Saber put there is gone again').toBe(1)
    expect(chgDayNew(THU), 'Thursday: the input Saber took off it is back, by someone else').toBe(1)
  })
  it('the control — the same, with the day alone moved in Saber\'s save: both days read "1 new"', async () => {
    const wk = weekDates(CURWEEK), tue = wk[TUE]!, thu = wk[THU]!
    as('saber')
    const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...draft, start: thu })).toBe(true); await settle()
    expect(commitInput(meeting(), { ...draftOf(meeting()), start: tue }, [PID.ranger])).toBe(true); await settle()
    as('hunter')
    expect(commitInput(meeting(), { ...draftOf(meeting()), start: thu }, [PID.ranger])).toBe(true); await settle()
    as('saber')
    expect([chgDayNew(TUE), chgDayNew(THU)]).toEqual([1, 1])
  })
})
```
Result: the first fails on Thursday, `expected +0 to be 1`; the control passes.

### `raptor-port/src/zz-proof-fable-3.test.tsx` (finding 6 — "moved from X to X")
```tsx
// @vitest-environment jsdom
/* PROOF (fable 3, low): a man taken off a programme crowd and put straight back on the SAME row comes back at a new
   index (engine/slots.ts fillSlot appends — `a:di.ri.<length>`), so the window's move pairing (changesmodel.ts linesOf),
   which the patch's A29 guards only by `off.key !== on.key`, still joins the two lines into one that reads
   "moved from <row> to <row>". A29's own words: off and back on the same place are two entries, never a move. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'
import { writeSlot } from './state/store'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { linesFor } from './ui/changesmodel'
import { SCHED } from './engine/publish'
import { applyDrop, setDrag } from './ui/drag'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const FRI = 4
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
const cellOn = (row: number): HTMLElement => { const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell); return cell }
const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0), `${pid} lands on row ${row}`).toBe(true) }

describe('off a programme crowd and back on the same row', () => {
  it('the window lists two entries, never "moved from X to X"', async () => {
    as('saber')
    const x = freeRows()[0]!
    fromCrewList(PID.ranger, x); fromCrewList(PID.saber, x); await settle()
    as('hunter')
    writeSlot(`a:${FRI}.${x}.0`, ''); fromCrewList(PID.ranger, x); await settle()     // Ranger off, and back on the same row
    const lines = linesFor([weekDates(CURWEEK)[FRI]!]).filter(l => l.pid === PID.hunter)
    for (const l of lines) { const m = /^moved from (.*) to (.*)$/.exec(l.text); if (m) expect(m[1], `"${l.text}" names one row twice`).not.toBe(m[2]) }
    expect(lines.length, 'taken off, put on: two entries').toBe(2)
  })
})
```
Result: fails — `"moved from Programme · SODB to Programme · SODB" names one row twice`.

### `raptor-port/src/zz-proof-fable-4.test.tsx` (finding 4 — Blue/Red under a removed wave)
```tsx
// @vitest-environment jsdom
/* PROOF (fable 4): a Blue/Red answer's place is owned by its LINE alone (changesmodel.ts owners — `role` → [the line's
   id]), so a removed line takes it away (A12) but a removed WAVE does not: the wave's removal names the wave's id only,
   the answer's line is never "covered", and the day counts the answer beside the wave that took it away.
   Saber knows the wave and its line. Hunter answers Red, then removes the whole wave, never seen: one thing is new
   (the wave is gone) — "a removed row takes its details with it" (the count's own rule, A21d / A12). */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { ensureRowIds } from './engine/rowids'
import { setMissionTracking } from './engine/insights-config'
import { roleTarget, setMissionRole } from './state/mission-roles'
import { writeText } from './state/store'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew } from './ui/changesmodel'
import { SCHED } from './engine/publish'
import { boardMbtn } from './ui/board'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const FRI = 4
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const press = (data: Record<string, string>) => { const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b); boardMbtn({ target: b } as any); b.remove() }

describe('a removed wave takes its lines\' Blue/Red answers with it', () => {
  it('Hunter answers Red on a line Saber knows, then removes its wave: "1 new", not 2', async () => {
    as('saber')
    setMissionTracking(true)
    ;(DAYS[FRI] as any).waves.push({ label: '1', night: false, intimes: [], formations: [] })
    ensureRowIds(DAYS)
    const gi = (DAYS[FRI] as any).waves.length - 1
    press({ gline: `${FRI}.${gi}` })
    const fs = (DAYS[FRI] as any).waves[gi].formations, i = fs.length - 1
    writeText(`ff:${FRI}.${gi}.${i}.msn`, 'ACM')
    writeText(`fr:${FRI}.${gi}.${i}.0`, 'DS for EAGLE')
    await settle()
    expect(chgDayNew(FRI), 'all his own work').toBe(0)
    as('hunter')
    expect(setMissionRole(roleTarget(FRI, fs[i].rid)!, 'red')).toMatchObject({ ok: true }); await settle()
    as('saber')
    expect(chgDayNew(FRI), 'the answer, unseen').toBe(1)
    as('hunter')
    press({ gdel: `${FRI}.${gi}` }); await settle()
    expect((DAYS[FRI] as any).waves.length, 'the wave is gone').toBe(gi)
    as('saber')
    expect(chgDayNew(FRI), 'the wave is gone, and its line\'s answer with it').toBe(1)
  })
})
```
Result: fails at the last line, `expected 2 to be 1`.

### `raptor-port/src/zz-proof-fable-5.test.tsx` (finding 5 — sign-off box)
```tsx
// @vitest-environment jsdom
/* PROOF (fable 5): Saber signs CUR CK. Hunter changes the day (unseen), which empties the box with no line — the count
   rightly reads 1 (the change; "a box emptied this way never counts by itself"). Hunter then signs the box himself and
   clears it again, never seen: the box shows exactly what it showed before those two presses (empty), yet the day now
   reads 2. D3462 / D3461: a change and its put-back you never saw show nothing.
   Cause: changesmodel.ts newPlaces — the box's "what you last knew" stays Saber's own name through the silent emptying
   (A23's catch-up runs only for a content edit that is KNOWN to the reader), so any unseen line on the box afterwards
   makes it differ from the empty box on screen. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew } from './ui/changesmodel'
import { SCHED, signShown } from './engine/publish'
import { applyDrop, setDrag } from './ui/drag'
import { writeSign } from './ui/oilsign'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const FRI = 4
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
const cellOn = (row: number): HTMLElement => { const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell); return cell }
const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0)).toBe(true) }

describe('a sign-off box signed and cleared by someone else, never seen, after the day moved out from under your name', () => {
  it('counts nothing more than the day\'s change', async () => {
    as('saber')
    writeSign(FRI, 'cur', PID.saber); await settle()
    as('hunter')
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect((signShown(FRI) as any).cur || '', 'the change emptied Saber\'s box').toBe('')
    as('saber')
    const before = chgDayNew(FRI)
    expect(before, 'the man put on, unseen — the emptied box does not count by itself').toBe(1)
    as('hunter')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    writeSign(FRI, 'cur', ''); await settle()
    expect((signShown(FRI) as any).cur || '', 'the box is empty again, as before the two presses').toBe('')
    as('saber')
    expect(chgDayNew(FRI), 'a sign-off and its clearing Saber never saw').toBe(before)
  })
})
```
Result: fails at the last line, `expected 2 to be 1`.

### `raptor-port/src/zz-proof-fable-6.test.tsx` (finding 3 — OIL switch)
```tsx
// @vitest-environment jsdom
/* PROOF (fable 6): the day's "No OIL earned" switch (ui/board.ts boardMbtn, data-oilblank — and the same writer shape for
   an item's and a person's OIL switch, board.ts and AvailWindow.tsx) writes its history line through `act` / a bare
   logAction, with no place. So the count gives each line a place of its own, and a switch turned on and off again by
   someone else, never seen, reads "2 new" — the walk's R7, fixed in this job for a cancel, a hidden warning, a row and
   an input, and missed here. D3461 / D3462: a change and its put-back you never saw show nothing. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { ELOG } from './engine/editlog'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew } from './ui/changesmodel'
import { SCHED } from './engine/publish'
import { boardMbtn } from './ui/board'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const FRI = 4
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const flip = () => { const sw = document.createElement('input'); sw.type = 'checkbox'; sw.dataset.oilblank = String(FRI); document.body.appendChild(sw); boardMbtn({ target: sw } as any); sw.remove() }

describe('the day\'s "No OIL earned" switch turned on and off again by someone else, never seen', () => {
  it('nothing new', async () => {
    as('hunter')
    const n = ELOG.rows.length
    flip(); await settle()
    flip(); await settle()
    const lines = ELOG.rows.slice(n)
    expect(lines.map(r => r.lbl), 'the two presses wrote their two lines').toEqual(['Nothing on this day earns OIL, including anything added later', 'This day can earn OIL again, and the marks underneath are back'])
    expect.soft(lines.map(r => r.pl || ''), 'each line says its place, so the two can net').not.toEqual(['', ''])
    as('saber')
    expect(chgDayNew(FRI), 'a change and its put-back Saber never saw').toBe(0)
  })
})
```
Result: fails twice — neither line carries a place, and `expected 2 to be +0`. Only the day switch is proved by a test; the item's and the person's switch are claimed from reading the same writer shape (not proved).

---

Files in the copy: `D:/raptor-work/384/read1/raptor-port/src/zz-proof-fable-1.test.tsx` … `zz-proof-fable-6.test.tsx`. My scratch probe file and its output were deleted; nothing else in the copy was changed.
