<!-- Opus 5.5, fresh and blind, chat 384, 13 Dec 26: its final message word for word, saved by script from its transcript. It read an exported copy of commit eabaaeea0 (D:/raptor-work/384/read2). -->

Blind code read of `.read/scope.patch` (fix round on `claude/draft-count-handover-360`). Done inside D:/raptor-work/384/read2 only. I had no compaction and no handoff block was pasted to me. I opened no other folder.

**Result: 3 findings, each with a failing proof test.** Finding 1 is a regression caused by this patch. Finding 2 is a new inconsistency the patch introduced. Finding 3 is an older gap the patch left out.

To check old against new behaviour I reverse-applied the patch inside the copy (`git apply -R .read/scope.patch`), ran the proofs, then re-applied it. After re-applying, `git diff` is empty: the copy is back at eabaaeea0 plus my three proof files. The proofs fail together on the code as it stands (4 failed). In the same run the existing `ui/draft-count-fresh.test.tsx` and `ui/changes-fresh.test.ts` were green (88 passed).

---

## F1 (most harmful, regression): a wave name typed and typed back by someone else reads "1 new"

- **Setup:** Edit Schedule, any day with a wave. Saber types "WAVE 3" in the week's wave-name box. Hunter types "LATE GO", then types "WAVE 3" again. Saber never looks in between.
- **What the screen shows:** Saber's day heading reads "1 new", and the clock icon counts it too.
- **What it should show:** nothing new. The day is exactly as Saber left it (D3462, D3466). The same happens when Hunter puts back the seeded name ("WAVE 1" → "LATE GO" → "WAVE 1").
- **Cause:** `ui/changesmodel.ts` `liveCell`, the line `if (prefix === 'wl' && wave) return labelToTitle(wave)`.
  - The count now reads a wave name as it stands as its display title ("3rd wave").
  - The week's typed box writes its history line through `state/store.ts writeText` → `engine/slots.ts txtSet` → `noteChange`. That line keeps the raw name ("WAVE 3").
  - "What you last knew" ("WAVE 3") therefore never equals "now" ("3rd wave"), so every unseen put-back counts.
  - The board's wave-kind dropdown (`ui/board.ts` ~1404) writes titles, so only the typed box is broken. Mixing the two doors breaks as well.
- **Before the patch (4aabb1ed8):** the count compared history to history and read 0. Both proof cases pass on the old code. This is a regression.
- **Fix, step by step:**
  1. In `engine/editlog.ts` `logEdit` and `engine/publish.ts` `markEdit`, widen the `field` type from `'role' | 'fly'` to `'role' | 'fly' | 'title'`.
  2. In `ui/board.ts` (the dropdown, ~line 1404), change the call to `markEdit(\`wl:${di}.${gi}\`, wasTitle, labelToTitle(w), 'title')`.
  3. In `ui/changesmodel.ts` `liveCell`, replace the `wl` line with: `if (prefix === 'wl' && wave) return p.field === 'title' ? labelToTitle(wave) : String(wave.label ?? '')`.
  4. Keep `zz-proof-opusreader-1` as the red-first test. Add a dropdown case: Hunter picks "Night wave", then "1st wave" back, unseen, and the count must be 0.
  - Known limit: a typed change put back through the dropdown, or the reverse, now sits in two places and reads 1. This is rare and better than today.
  - Don't make the typed box log titles instead. On a night wave a typed change would then read "Night wave → Night wave", and `logEdit` would silently drop the line.

## F2 (new inconsistency): the ⓘ Day details panel over a saved plan shows the plan's tasking but the live day's warnings

- **Setup:** Edit Schedule, Friday. Make a saved plan, which is a copy of the day. On the live day, add a programme item that clashes for Ranger (it puts him on two overlapping items). Pick the saved plan in the version selector and press ⓘ.
- **What the panel shows:** the plan's tasking ("Squadron-wide" counts the plan, one item fewer). Under "Issues on this day" it lists "1 warning — Ranger — Conflict: SQN PT … & LIVE ONLY CLASH …", an item the plan does not have.
- **What it should show:** nothing from the live day. A plan look draws no warnings (html.ts: "A parked plan … stay flag-free").
- **Cause:** `ui/Modals.tsx` `DayPop` now draws a plan look inside `withChipWorld(di, lv, false, …)`, a day swap with no warning world. But `ui/html.ts dayInfoHTML` still reads `WARN.byDay[di]`, which holds the live day's validation (`validate()` at the top of DayPop).
- **Before the patch:** the whole panel was the live day, so it was consistent with itself but not with the screen. The mixed panel is new.
- **Fix:**
  1. In `dayInfoHTML`, add `const planLook = PV && !OFW && isDraftVer(PVV)`.
  2. When `planLook` is true, use `dw = []` and leave out the whole "Issues on this day" heading and its list. Do not print "Nothing flagged — this day is clean ✓": that would claim the plan was checked.
  3. Any replacement wording would be new on-screen text, which needs his mock-up first (D1625). So the recommendation is to omit, not reword.
  4. Keep `zz-proof-opusreader-2` as the red-first test.

## F3 (an older gap, not fixed by this round): OIL switches turned on and off by someone else, never seen, read "2 new"

- **Setup:** Hunter turns Friday's "No OIL earned" switch on, then off again. Saber never sees it.
- **What the screen shows:** "2 new". **What it should show:** nothing (D3462).
- **Cause:** these OIL lines carry no place or values, so each line is "its own place":
  - `ui/board.ts` `act(di, …)` for the day switch (~988);
  - the event switch, `data-oilitem` (~1604);
  - the person switch (~1532);
  - `ui/AvailWindow.tsx` ~309 `logAction(di, said)`.
- **Before the patch:** the same (proved by reverse-applying). Not a regression.
- **Fix:**
  1. Give each OIL line a place and before/after values:
     - the day switch: `{ pl: 'oil:blanket', pv: on ? ['', '1'] : ['1', ''] }`;
     - an event: `pl: 'oil:item:<item>'`;
     - a person: `pl: 'oil:p:<item>:<person>'`, written with the same place from the board and from AvailWindow.
  2. Change `act` to accept and pass through that extra.
  3. In `changesmodel.ts owners()`, map `oil:item:<item>` and `oil:p:<item>:…` to the item's row id, so a removed row takes them with it.
  4. Add a red-first test for each door.
- Not proved, same class: the Leave War cell lines (`state/changelines.ts` ~266/332/345) land on schedule days with no place, so a bid set and unset unseen would likely read 2.

## Not proved: noted, ranked low

- **Rows read from the history, not the live day.** A row's place ("there / not there") still takes the last recorded value. If Hunter deletes a row Saber knew and then switches to a plan that still has it, the row reads "1 new — removed" although it is on the day. The old code did the same.
- **Not a finding (D56):** the seed stores times like "0745". A time typed away and back reads "07:45" and counts 1. Only stored demo data does this; `txtSet` and the templates now always write "07:45".

## Explicit negatives (checked, found nothing)

- **Other cells the count reads as they stand now** (`liveCell`) match what their writers log: in-times, traffic, stores, area, area time, remarks, a standby's role and Flies tick, a note's text and its public switch, the person seats. I checked these by tracing each `markEdit` / `noteChange` / `txtSet` writer. A standby's role toggled twice by Hunter and a sign-off signed then cleared both read 0, through the real doors.
- **Undo/Redo per day:** `logReversed` dates every Undo line on every day of the step's lines, so no place is missed.
- **The count's memory** (`freshMemo` / `ogPlaces`) can't be filled while a version or plan look is on screen: `dayNewToYou` and `HOOKS.newToMe` both return early under a look.
- **Counting by man and seat** (`unitsOf`): seats versus crowds, a move counts one, a swap two, the same crowd in a new order one, an input's people compared as a whole, one changed input counted once across the week. Consistent with D109, D113, D736, D3956.
- **Removed and new rows** (`owners`, `rowIdsOfKey`, `present`): no prefix or field is mistaken for a row id, and a member's line naming a row that is not on the day takes nothing away.
- **Sign-offs (A23 logic):** walked six orders of sign, content edit, re-sign and mark-seen. Each reads as D3466 says.
- **Hidden warnings:** the warning's own hide key is found from the saved hide record, and hide then show nets to nothing.
- **Cancel and restore:** the before/after includes the reason.
- **History lines saved and read back:** `pl` / `pv` survive a reload (`editlog.ts` ~244).
- **The note fix (`elogRemap` dn: guard):** only skips another week's day-note lines.
- **DayPop:** its React hooks still run before the early return.

## Tidiness note (filed, not fixed)

1. **Repeated:**
   - the regex `/^inp:[^:]+$/` appears three times in `changesmodel.ts` (the covered check, `filed`, the OG loop);
   - "the live day for a date", `DAYS[wk.indexOf(date)]`, is looked up three ways (`present`, the note lookup, OG);
   - `(observed.get(id) || 0) > (known?.row.seq || 0)` would read better as a named helper.
2. **Unclear names:**
   - `known` is a boolean per line in the main loop, then an event later in the same function;
   - `placeOf` is imported as `personPlace` while the file has its own `placeOf` (~line 328);
   - `people` is a helper function in `unitsOf` but an object in `changelines.ts`;
   - `value` in `cxCommit` is generic;
   - comment tags like "A3, A5 (D3466)" name reader findings, not what the line does.
3. **Comments out of step:**
   - the `changesmodel.ts` file header (~line 14) still says the counts are "in LINES";
   - the count header (~555–557) still lists "one of its people" as a place, though it is now the membership as a whole.

---

## Proof tests (full text; run from `raptor-port/` with `npx vitest run src/<file>`)

### raptor-port/src/zz-proof-opusreader-1.test.tsx (fails now, passes on 4aabb1ed8)
```tsx
// @vitest-environment jsdom
/* PROOF 1 (opusreader): a wave's label typed in the week's label box and typed back by someone else, never seen,
   must count nothing (D3462). The count reads the label box "now" as its TITLE (labelToTitle — "2nd wave"), while
   the typed box's line keeps the LABEL ("WAVE 2"): the two never agree, so the put-back reads "1 new". */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { ELOG, rowTouches, weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { isNewToMe } from './state/changes'
import { chgDayNew, linesFor } from './ui/changesmodel'
import { writeText } from './state/store'
import { SCHED } from './engine/publish'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
let FRI = 4
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const settle = async () => { await Promise.resolve(); await Promise.resolve() }

describe('a wave label typed and typed back by someone else, never seen (D3462)', () => {
  it('counts nothing', async () => {
    FRI = DAYS.findIndex((d: any) => (d.waves || []).length > 0 && /^WAVE \d+$/i.test(String(d.waves[0].label)))
    expect(FRI, 'a day whose first wave is labelled "WAVE n"').toBeGreaterThanOrEqual(0)
    as('saber')
    const w = (DAYS[FRI] as any).waves[0]
    const label0 = String(w.label)
    as('hunter')
    expect(writeText(`wl:${FRI}.0`, 'LATE GO')).toBe(true)
    await settle()
    expect(writeText(`wl:${FRI}.0`, label0)).toBe(true)
    await settle()
    as('saber')
    expect(linesFor([weekDates(CURWEEK)[FRI]!]).length, 'two lines in the window').toBe(2)
    expect(ELOG.rows.some(r => rowTouches(r, weekDates(CURWEEK)[FRI]!) && isNewToMe(r))).toBe(true)
    // the label is back as it was: nothing is new
    expect(String(w.label)).toBe(label0)
    expect(chgDayNew(FRI), `label "${label0}" put back`).toBe(0)
  })
  it('new data only: Saber types "WAVE 3"; Hunter types "LATE GO" and back to "WAVE 3", never seen — nothing new', async () => {
    FRI = DAYS.findIndex((d: any) => (d.waves || []).length > 0)
    as('saber')
    expect(writeText(`wl:${FRI}.0`, 'WAVE 3')).toBe(true)
    await settle()
    expect(chgDayNew(FRI), 'his own change').toBe(0)
    as('hunter')
    expect(writeText(`wl:${FRI}.0`, 'LATE GO')).toBe(true)
    await settle()
    expect(writeText(`wl:${FRI}.0`, 'WAVE 3')).toBe(true)
    await settle()
    as('saber')
    expect(String((DAYS[FRI] as any).waves[0].label), 'the label is as Saber left it').toBe('WAVE 3')
    expect(chgDayNew(FRI), 'the day is as Saber left it').toBe(0)
  })
})
```
Result now: both fail, "expected 1 to be +0".

### raptor-port/src/zz-proof-opusreader-2.test.tsx (fails now; on 4aabb1ed8 it fails earlier, because the panel was all-live)
```tsx
// @vitest-environment jsdom
/* PROOF 2 (opusreader): the Day details panel (ⓘ) over a saved plan's look on Edit Schedule now shows the PLAN's day
   (A31) — but its "Issues on this day" list is still the LIVE day's warnings. A clash that exists only on the live day
   (a programme item the plan does not have) is listed in the panel beside the plan's tasking. Before the patch the whole
   panel was the live day; now one panel mixes two days. A plan look draws no warnings (html.ts withVersionFlags: "A parked
   plan ... stay flag-free"), so the panel should list none of the live day's. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { ensureRowIds } from './engine/rowids'
import { draftDup, dayDrafts, curDraftId } from './engine/drafts'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { afterSchedMutate } from './state/store'
import { SCHED } from './engine/publish'
import { renderToStaticMarkup } from 'react-dom/server'
import { DayPop } from './ui/Modals'
import { setDayPop } from './ui/pops'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const FRI = 4
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const panel = () => { setDayPop(FRI); try { return el(renderToStaticMarkup(<DayPop />)) } finally { setDayPop(null) } }

describe('Day details over a saved plan (A31, D187, D3960)', () => {
  it('lists only what the plan on screen shows — never a live-only clash', async () => {
    signInAs('saber'); setPage('editsched'); setBoardDay(FRI)
    expect(draftDup(FRI)).toBeTruthy()
    afterSchedMutate(); await settle()
    const saved = dayDrafts(FRI).find((p: any) => p.id !== curDraftId(FRI))
    expect(saved).toBeTruthy()
    /* the live day (not the plan) gets a programme item at the time of SQN PT, Bane on both: a clash on the live day only */
    const d: any = DAYS[FRI]
    const pt = d.allhands.findIndex((r: any) => r.prog === 'SQN PT')
    expect(pt).toBeGreaterThanOrEqual(0)
    d.allhands[pt].who = 'bane'
    d.allhands.push({ prog: 'LIVE ONLY CLASH', str: '1500', end: '1600', who: 'bane' })
    ensureRowIds(DAYS)
    afterSchedMutate(); await settle()
    const live = panel()
    const liveIssues = live.querySelectorAll('.witem').length
    expect(liveIssues, 'the live day has the clash').toBeGreaterThan(0)
    /* now a look at the saved plan, as the version selector sets it */
    DPREV.set(FRI, 'd:' + saved.id)
    const look = panel()
    const text = look.textContent || ''
    /* the panel is the plan's day: its tasking counts the plan's programme, without the live-only item */
    const wide = (root: HTMLElement) => [...root.querySelectorAll('.dip-r')].find(r => /Squadron-wide/.test(r.textContent || ''))?.textContent
    expect(wide(look), 'the tasking is the plan\'s, one programme item fewer than the live day').not.toBe(wide(live))
    /* …so its issues must not be the live day's clash */
    expect(look.querySelectorAll('.witem').length, `issues listed over the plan: ${text.slice(text.indexOf('Issues'), text.indexOf('Issues') + 200)}`).toBe(0)
  })
})
```
Result now: "issues listed over the plan: … Ranger — Conflict: SQN PT 15:00–16:30 & LIVE ONLY CLASH 15:00–16:00 … expected 1 to be +0".

### raptor-port/src/zz-proof-opusreader-3.test.tsx (fails now and on 4aabb1ed8: not a regression)
```tsx
// @vitest-environment jsdom
/* PROOF 3 (opusreader): the day's "No OIL earned" switch turned on and off again by someone else, never seen, must count
   nothing (D3462: "a change and its put-back you never saw show nothing"). Its two history lines name no place (ui/board.ts
   `act`, a plain logAction), so each is "its own place" and the day reads "2 new" for a day that is exactly as it was.
   The same holds for an event's and a person's OIL switches (board.ts `act` for data-oilitem / the person toggle, and
   ui/AvailWindow.tsx's logAction(di, said)). The commit before the patch (4aabb1ed8) counts the same: not a regression. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { ELOG, weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'
import { setPage, setBoardDay, VWORK, DPREV } from './state/view'
import { chgDayNew, linesFor } from './ui/changesmodel'
import { SCHED } from './engine/publish'
import { boardMbtn } from './ui/board'
import { oilBlanketOn } from './ui/oilmode'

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
const flip = () => { const sw = document.createElement('input'); sw.type = 'checkbox'; sw.dataset.oilblank = String(FRI); document.body.append(sw); boardMbtn({ target: sw } as any); sw.remove() }

describe('the day\'s "No OIL earned" switch, on and off again by someone else, never seen (D3462)', () => {
  it('counts nothing', async () => {
    as('hunter')
    const was = oilBlanketOn(FRI)
    flip(); await settle()
    expect(oilBlanketOn(FRI), 'switched').toBe(!was)
    flip(); await settle()
    expect(oilBlanketOn(FRI), 'switched back').toBe(was)
    as('saber')
    expect(linesFor([weekDates(CURWEEK)[FRI]!]).length, 'the window lists both lines (D3501)').toBe(2)
    expect(ELOG.rows.slice(-2).map(r => r.pl ?? null), 'neither line names a place').toEqual([null, null])
    expect(chgDayNew(FRI), 'the day is as it was').toBe(0)
  })
})
```
Result now: "the day is as it was: expected 2 to be +0".
