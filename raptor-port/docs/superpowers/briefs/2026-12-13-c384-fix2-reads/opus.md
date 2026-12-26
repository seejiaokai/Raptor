<!-- Opus 5.5, fresh and blind, chat 384, 13 Dec 26: its final message word for word, saved by script from its transcript. It read an exported copy of commit b5fd2b061 (D:/raptor-work/384/read4). -->

Blind code read of fix round 2 ([DRAFT-COUNT-HANDOVER], copy at b5fd2b061). I read the whole patch (B1–B6, the five browser-test expectation changes, the comment changes). I worked only inside D:/raptor-work/384/read4. No compaction happened, so no handoff block was pasted into my context. The round's own test file (src/ui/draft-count-fix2.test.tsx) passes: 14 of 14.

## Findings, most harmful first

### F1 — PROVED, and a regression from this patch (B4): a box re-signed with the same name Saber last saw now counts as new
- **Setup:** Friday, a day not yet published. Saber signs CUR CK with his own name, and he has seen it.
- **Action:** Hunter puts Ranger on a programme row. Saber has not seen it. The edit voids Saber's signature, so the box shows empty. Hunter then signs CUR CK with Saber's name; any scheduler can pick a name in a box. The box shows "Saber" again, exactly as Saber last saw it.
- **What the screen shows:** "2 new" for Saber.
- **What it should show:** "1 new", the edit only. The count's design (§4) says: "Seen sign-off voided by another's content change: the content change counts; the box does not". Its rule is that a place is new only when what you last knew differs from now. Here Saber last knew "Saber" and the box shows "Saber".
- **Before the patch:** "1 new". I proved this with a control test (1b) that runs the same steps against the pre-patch counting code (`src/ui/zz-old-changesmodel.ts`, made by reverse-applying the patch's changesmodel hunk inside the copy).
- **Cause:** `ui/changesmodel.ts` newPlaces, the sign-off branch, B4's new block:
  ```
  if (r.pv && box.cur !== r.pv[0]) {
    box.evs.push({ to: r.pv[0], known: true, row: r })
  }
  ```
  Whenever a box changed with no history line, this records what the box showed just before the next press as something Saber *knew*, even when it was another person's unseen edit that emptied it. That replaces Saber's real last-known value ("Saber"). Any later return to that value then reads as new.
- **Fix, step by step:**
  1. Add `silent?: boolean` to the `Place['evs']` item type.
  2. In the sign branch, push `{ to: r.pv[0], known: false, silent: true, row: r }` instead of `known: true`. Do not add it to `ops`, so Undo and Redo stay as they are.
  3. In the final loop, for `p.kind === 'sg'`, after `to = boxNow(...)`: treat the box as not new when `to === from`, or when some event after index `k` has `silent && e.to === to`.
  4. B4's own test still passes: the silent "" matches the final "". Proof 1 passes: "Saber" equals what he knew. The D3466 case (a seen signature cleared by someone else) still reads "1 new": there is no silent event after it.
  5. Keep proof 1 as a test that failed before the fix.

### F2 — PROVED, older than this patch (the same kind as B5, which this patch left out): one drag inside the same programme row reads "moved from Programme · SODB to Programme · SODB"
- **Setup:** Friday's first free programme row (SODB). Saber puts Ranger, then himself, on it.
- **Action:** Hunter drags Ranger's puck from his place on that row onto the same row's "+". This is one action. The drop is accepted.
- **What the changes window shows:** one entry, "moved from Programme · SODB to Programme · SODB". This is the exact wording B5 promises never to show.
- **Cause:** `ui/changesmodel.ts` linesOf. The new condition `off.step === on.step || personPlace(off.key) !== personPlace(on.key)` still pairs an off and an on in the same crowd when they come from one action, and the text is `moved from ${off.lbl} to ${on.lbl}`. The two labels are the same row's.
- **Before the patch:** the same. The old condition `off.key !== on.key` also paired them.
- **Fix:** when the pair shares `personPlace` and one step, keep it as one entry but give it its own words, for example "moved within <row>", instead of "moved from X to X". This is wording people read, so per the rules Opus drafts it and a fresh Fable reviews it. Keep the "moved from … to …" text for pairs across two places.
- **Seen in the same run, not proved as a fault:** after that drag the row's people read `["", "stiff", "bane"]`, with an empty first place left in the crowd. Someone should check whether a drop on "+" inside the man's own crowd should be allowed at all.

## Explicit negatives — checked, nothing found
- **B1, the wave name.** Both doors record the same value: the week's name box, through txtSet → noteChange → logEdit, after the write; and the Board's wave-kind picker, through markEdit with the value from before the pick. No other door writes a wave's label, night, kind, standalone or noconf (I searched every writer). The before value for typing uses the raw stored label, which matches the live value the count reads. Undo plays the recorded before and after back correctly. Only the counting code reads `pl`/`pv`, and saving and reloading keep them, because the wave line carries `pl`.
  - **A published day reads a wave exactly as before:** `waveValue` gives the same string as the old line (`S` = `String(v==null?'':v)`), and `dayKeys` is the only other place that compares a wave. Pending, the amendment and markEdit's pending mark are unchanged.
  - A pick that changes the stored value but not the title writes no line. A native select does not fire a change for the option already chosen, so I judged this unreachable.
- **B2, an input moved back.** I checked: Saber's own move then an Undo or Redo (the reversal line plays the dates and remarks as one line, with the same number, so the "observed" test is unaffected); a span shrinking with a remark (Thu–Fri → Fri); the earlier A25 case (an unseen filing, Saber edits its remarks, then the input is deleted — still new); and the week clock (one input, one count). Nothing wrong.
- **B3, Blue/Red answers.** A role line's `sub` is the formation's row id (changelines.ts), and `rowsOf` lists formations, so the presence test is sound. A removed line was already covered. An answer on a wave whose removal was then undone still counts. An answer Saber had seen is not in the list at all.
- **B4, other paths.** A first press, a publish's quiet empties, an Unpublish's silent clear, a signature cleared by someone else after being seen, and an edit undone so the name shows again. Only F1 is wrong.
- **B5, other cases.** Different places in separate actions, the other order (put on, then taken off), seats (pilot and back seat are separate places), and keys anchored to row ids (`a:` → `.L`). Nothing beyond F2.
- **B6, the ⓘ Day details panel.** Over a saved plan, on Edit Schedule, View-only Sched and the Board, the panel stops before "Issues on this day". A look at a published version still lists its own warnings through withChipWorld/withVersionWarn. An old published version kept with no warnings would list the live ones, but that harm exists only in data already stored, so it is not reported (D56).
- **Comments.** The changesmodel header, the count's block comment and the B-comments match the code.

## Browser-test expectation changes (judged against the code, not run)
- **amendbatch:** `changedInHTML` always puts `<span class="alk alk-o">ORIG</span>` first among the `.alk` entries, and the "To sign" / "To publish" tag is not an `.alk`. So ORIG, AL1…AL7, "AL8 waiting" is correct (D3139).
- **board-escape-traffic:** the edit heading's markup order is the date, DRAFT and badge (neither takes focus), the version selector, ⓘ, then Templates (html.ts, the edit-head template). Shift+Tab from Templates reaches ⓘ, then the selector, then the date. Correct (D3496, D3498).
- **board-undo-land:** in the Board's sign bar the controls row now comes first, and `.signedln` (which starts "Signed") is drawn only where verSigners finds a signed version. The new expectation is correct.
- **geometry:** at PC width, `29-day-head-places.css` puts a line break before Templates (order 20 → 21), Unpublish at 22 and Publish at 30 with `margin-left:auto`. The badge is on line one and Templates and Publish share line two, Publish to the right. The first `.dstat .dbeak` may be Unpublish on a published day, but it is still on line two, right of Templates. Consistent with D3498.
- **lookbanner:** consistent, but weaker. With the selector now at the right end, the hidden case scrolls Switch out of sight too, and presses it by keyboard focus only. The old case — Switch in sight while the selector is past the edge — is no longer tested and may not be reachable in the new layout.

## Tidiness notes (filed, not fixed)
- In `draft-count-fix2.test.tsx`, the bare block `{ let FRI = 4; const as = … }` inside the B1 describe shadows the outer `FRI` and `as`. It is hard to tell which day each case uses.
- `EditField = 'role' | 'fly' | { waveBefore: string }` mixes word tags with an object. A named field would read more clearly.

## Proof tests (all in D:/raptor-work/384/read4/raptor-port/src)
- `zz-proof-opusreader-1.test.tsx` fails on the patched code: expected 1, got 2.
- `zz-proof-opusreader-1b.test.tsx` passes on the pre-patch code (`src/ui/zz-old-changesmodel.ts`, made with `patch -R` from the patch's changesmodel hunk).
- `zz-proof-opusreader-2.test.tsx` fails: "moved from Programme · SODB to Programme · SODB".

### zz-proof-opusreader-1.test.tsx
```tsx
// @vitest-environment jsdom
// Proof 1 (B4): a box re-signed with the SAME name Saber last saw, after an unseen edit voided it, still counts as new.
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
const settle = async () => { await Promise.resolve(); await Promise.resolve() }

describe('B4 follow-on: the box shows exactly what Saber last saw', () => {
  const FRI = 4
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
  const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
  const cellOn = (row: number): HTMLElement => { const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell); return cell }
  const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0)).toBe(true) }
  it('Hunter voids Saber\'s CUR CK with an edit, then puts Saber\'s name back in it: only the edit is new', async () => {
    as('saber')
    writeSign(FRI, 'cur', PID.saber); await settle()
    as('hunter')
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect((signShown(FRI) as any).cur || '', 'the edit voided Saber\'s signature').toBe('')
    as('saber')
    const edit = chgDayNew(FRI)
    expect(edit, 'the man put on, unseen').toBe(1)
    as('hunter')
    writeSign(FRI, 'cur', PID.saber); await settle()
    expect((signShown(FRI) as any).cur, 'the box shows Saber again, as Saber last saw it').toBe(PID.saber)
    as('saber')
    expect(chgDayNew(FRI), 'the box reads as Saber left it; only the edit is new (design section 4: the content change counts; the box does not)').toBe(edit)
  })
})
```

### zz-proof-opusreader-1b.test.tsx (control; identical to proof 1 except these two lines)
Line 2:
```
// Proof 1 CONTROL against the pre-patch changesmodel (B4): a box re-signed with the SAME name Saber last saw, after an unseen edit voided it, still counts as new.
```
Line 7:
```
import { chgDayNew } from './ui/zz-old-changesmodel'
```
Result: passes, so the pre-patch code gives "1 new".

### zz-proof-opusreader-2.test.tsx
```tsx
// @vitest-environment jsdom
// Proof 2 (B5): one drag of a man from his place in a programme row to the same row's "+" reads "moved from X to X".
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { DAYS } from './engine/data'
import { weekDates } from './engine/editlog'
import { CURWEEK } from './engine/waves'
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
const settle = async () => { await Promise.resolve(); await Promise.resolve() }

describe('B5 follow-on: one drag inside the same programme row', () => {
  const FRI = 4
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
  const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
  const cellOn = (row: number): HTMLElement => { const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell); return cell }
  const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0)).toBe(true) }
  it('never "moved from X to X"', async () => {
    as('saber')
    const x = freeRows()[0]!
    fromCrewList(PID.ranger, x); fromCrewList(PID.saber, x); await settle()
    as('hunter')
    setDrag({ kind: 'slot', key: `a:${FRI}.${x}.0` })
    const landed = applyDrop(cellOn(x), 0, 0); await settle()
    const lines = linesFor([weekDates(CURWEEK)[FRI]!]).filter(l => l.pid === PID.hunter)
    console.log('landed', landed, JSON.stringify((DAYS[FRI] as any).allhands[x]), lines.map(l => l.text))
    for (const l of lines) { const m = /^moved from (.*) to (.*)$/.exec(l.text); if (m) expect(m[1], `"${l.text}" names one row twice`).not.toBe(m[2]) }
  })
})
```
Run output: `landed true {"prog":"SODB",…,"who":["","stiff","bane"]} [ 'moved from Programme · SODB to Programme · SODB' ]`, then AssertionError: "moved from Programme · SODB to Programme · SODB" names one row twice.

**Files I left in the copy:** the three proof files above and `src/ui/zz-old-changesmodel.ts`, the pre-patch counting code that the control test needs.
