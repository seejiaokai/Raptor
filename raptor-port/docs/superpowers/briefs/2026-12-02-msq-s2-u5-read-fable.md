# U5 read — a fresh blind Fable 5.2 (exported copy D:/cx/u5r-fable of 3b90152d3; its final reply, saved by the host, 2 Dec 26)

**Model: Fable 5.2 (claude-fable-5-2).** Fresh, blind read of U5 in `D:/cx/u5r-fable` only. No handoff block was pasted into me; no other reader's report or walk was opened. No repo file changed; my only files are the two proof tests below (an exploratory test of mine was run and then removed).

Two findings, both confirmed by a failing test that was run. Neither gives or keeps a right; both lose an admin's unsaved typing on a row of the page's own man.

---

## Finding 1 — MEDIUM-LOW: a row he put out of sight is dropped silently when its man moves between People, Outgoing and Incoming

**What happens.** Kestrel opens Osprey's row under Outgoing and types a new sign-in. He then types something else in the search (the row is out of sight, still counted by the leave-guard). Midnight passes and Osprey's posting lands. On that very draw the row is closed without a word, the typing is gone and the guard stops counting it. The same happens the other way: row open on People, put away by the search, a posting out set through the Leave War's door, search cleared — the row is gone.

**Why it is wrong.**
- The same row, when it is on the page, follows him and keeps the typing with no note (the branch's own test "past midnight his row is open on People, what was typed kept, counted, no note (R8)").
- Nothing about the man's rights or his row's facts changed; the judge reads the row as unchanged.
- Before U5 a page's own man had one place (People), so a put-away row always came back open. That is read from the patch's removed lines (old `openPlace`, old `people`), not run — the copy has no history.

**Cause.** `src/ui/UsersPanel.tsx`, `stillListed` (lines 1539–1545). It demands `openPlace(v, pid, openAt) === seen.at.place` and `seen.at.people === onPeople(v, pid)`. Since Pass C both facts flip when a page's own man moves People ↔ Outgoing ↔ Incoming, because `v.groups` now leaves the movers out. The judge then reads `lost` (line 1609) and closes silently (lines 1610–1612). Those two facts were built to catch a change of right (Plan taken: People → his home's heading); for an own man's posting they say nothing about rights.

**Fix, step by step.**
1. Beside `GROUP_AT` (line 1973) add:
   - `const OWN_AT: readonly string[] = [PEOPLE_AT, OUTGOING, INCOMING]`
   - `const ownStanding = (v: UsersView, pid: string) => OWN_AT.some(at => placeHolds(v, pid, at))`
   - `const samePlace = (a: string | null, b: string | null) => a === b || (a !== null && b !== null && OWN_AT.includes(a) && OWN_AT.includes(b))`
2. In `stillListed`, replace the place test with `(seen.at.place === null || samePlace(openPlace(v, pid, openAt), seen.at.place))`.
3. In `stillListed`, replace `seen.at.people === onPeople(v, pid)` with `(seen.at.people || seen.at.place === OUTGOING || seen.at.place === INCOMING) === ownStanding(v, pid)`.
4. Leave `seen.at.block === blockAt(v, pid)` and `listedNow` as they are, so R8a and the ruled "press on a screen still showing him under Outgoing is refused" stay.
5. Pin with the two tests below.

**Proof — `src/ui/zz-fable-proof-1.test.tsx`** (run alone, 2 failed):

```tsx
// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, pastMidnight, PID } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { workOn } from './guard'
import { changedWhileOpenWords } from './useraccess-model'
import { postOut } from '../leavewar/sync'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
const notes = (cs: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords(cs)).length
function Live() { useVersion(); return <UsersPanel shown /> }
const OUT = '[data-testid="acc-outgoing"]', PEOPLE_BOX = '[data-testid="acc-groups"]'
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const press = async (el: Element | null) => { await act(async () => { fireEvent.click(el!) }) }
  const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
  const rowIn = (sel: string, pid: string) => $(`${sel} .acc-row[data-person="${pid}"]`)
  return { $, press, find, rowIn }
}

describe('a row he put away by his search, its man then changing place by no act of his', () => {
  it('Osprey out from tomorrow, his row open under Outgoing, sign-in typed; "zzqq" typed; past midnight; cleared — open on People, typing kept', async () => {
    signInAs('kestrel')
    expect(postOut(PID.osprey, '2026-07-16', 'none')).toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel()
    await p.press(p.rowIn(OUT, PID.osprey)!.querySelector('.acc-tap'))
    await act(async () => { fireEvent.change(p.$(`${OUT} #accEdName`)!, { target: { value: 'osp9x' } }) })
    await p.find('zzqq')
    expect([p.$('.acc-edit'), workOn('userrow')], 'the premise: put away, still counted').toEqual([null, true])
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { pastMidnight() })
    expect(workOn('userrow'), 'still held while out of sight').toBe(true)
    await p.find('')
    expect({ open: !!p.rowIn(PEOPLE_BOX, PID.osprey)?.querySelector('.acc-edit'), typed: (p.$('#accEdName') as HTMLInputElement | null)?.value, counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('Gannet\'s row open on People, a CAT picked or name typed; "zzqq" typed; a posting out set for him; cleared — open under Outgoing', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.rowIn(PEOPLE_BOX, PID.osprey)!.querySelector('.acc-tap'))
    await act(async () => { fireEvent.change(p.$('#accEdName')!, { target: { value: 'osp9x' } }) })
    await p.find('zzqq')
    expect([p.$('.acc-edit'), workOn('userrow')], 'the premise: put away, still counted').toEqual([null, true])
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { expect(postOut(PID.osprey, '2027-01-04', 'sans')).toBe(true); reload(); notify() })
    await p.find('')
    expect({ open: !!p.rowIn(OUT, PID.osprey)?.querySelector('.acc-edit'), typed: (p.$('#accEdName') as HTMLInputElement | null)?.value, counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
})
```
(The second test's title says Gannet; the man it uses is Osprey — the title is mine and mislabelled, the test body is right.)

Output:
```
× Osprey out from tomorrow, his row open under Outgoing, sign-in typed; "zzqq" typed; past midnight; cleared — open on People, typing kept
  AssertionError: still held while out of sight: expected false to be true      (zz-fable-proof-1.test.tsx:48)
× Gannet's row open on People, ...; a posting out set for him; cleared — open under Outgoing
  AssertionError: expected { open: false, typed: undefined, counted: false, note: 0 } to deeply equal { open: true, typed: 'osp9x', counted: true, note: 0 }   (:64)
Tests  2 failed (2)
```

---

## Finding 2 — LOW (the host's call): another control's press, past midnight with nothing redrawn, closes the carried row with the note

**What happens.** Osprey's row is open under Outgoing with typing in it; a request is waiting. The day passes with nothing redrawn and Kestrel presses Refuse on the request. The Refuse goes through, and Osprey's row is closed with "Osprey's row changed while it was open, so nothing was saved", the typing lost. A plain draw at that moment would have carried the row to People with the typing kept and no note.

**Why I report it.** The file's own rule for this path says the other piece of open work is "judged as the draw judges it, all of it". The press here is not on Osprey's row, so the ruled "a press on a screen still showing him where he no longer stands is refused" does not plainly cover it. The same shape has existed since U3 for a Plan taken (People → his home's heading), where a right did change; U5 extends it to a man whose rights did not change. If the host reads "any press" in R8a as covering this, it is a note, not a fault.

**Cause.** `src/ui/UsersPanel.tsx` `otherAtPress`, line 1736: `if (x.rowOnScreen && !x.listed(e.pid)) return { close: true, named: true }`. `x.listed` is `listedNow` (lines 2356–2360), whose place and People tests now fail for an own man the day has moved.

**Fix, step by step.**
1. Add to `PressAt` a second reader, `carried: (pid: string) => boolean`.
2. In `UsersPanel`, build it as `listedNow` is built, but with finding 1's `samePlace` for the place test and `ownStanding` for the People test; keep `blockAt(v, pid) === rowBlock` exactly.
3. In `otherAtPress` line 1736 use `x.carried` in place of `x.listed`.
4. Leave `askAgain`, the short row's line press and `editOnPress` on `listedNow`.

**Proof — `src/ui/zz-fable-proof-2.test.tsx`** (run alone: control passed, 1 failed):

```tsx
// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, requestAccess } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { workOn } from './guard'
import { changedWhileOpenWords } from './useraccess-model'
import { postOut } from '../leavewar/sync'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
const notes = (cs: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords(cs)).length
function Live() { useVersion(); return <UsersPanel shown /> }
const OUT = '[data-testid="acc-outgoing"]', PEOPLE_BOX = '[data-testid="acc-groups"]'
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const press = async (el: Element | null) => { await act(async () => { fireEvent.click(el!) }) }
  const rowIn = (sel: string, pid: string) => $(`${sel} .acc-row[data-person="${pid}"]`)
  return { $, press, rowIn }
}
async function setup() {
  signInAs('newface@mail', 'x')
  expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u149'), 'setup: Newface asks to join 149').toBeNull()
  signInAs('kestrel')
  expect(postOut(PID.osprey, '2026-07-16', 'none'), 'setup: Osprey out from tomorrow, no outcome').toBe(true)
  reload(); signInAs('kestrel'); notify()
  const p = panel()
  await p.press(p.rowIn(OUT, PID.osprey)!.querySelector('.acc-tap'))
  await act(async () => { fireEvent.change(p.$(`${OUT} #accEdName`)!, { target: { value: 'osp9x' } }) })
  expect([!!p.$('[data-decline]'), workOn('userrow')], 'the premise: a request waiting, the row counted').toEqual([true, true])
  vi.mocked(HOOKS.toast).mockClear()
  return p
}
describe('Refuse on the waiting list beside Osprey\'s open row under Outgoing', () => {
  it('control — the same day: the row stays open under Outgoing, typing kept, no note', async () => {
    const p = await setup()
    await p.press(p.$('[data-decline]'))
    expect({ open: !!p.rowIn(OUT, PID.osprey)?.querySelector('.acc-edit'), typed: (p.$('#accEdName') as HTMLInputElement | null)?.value, note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', note: 0 })
  })
  it('the day passed with nothing redrawn: the row is open on People as the draw carries it, typing kept, no note', async () => {
    const p = await setup()
    const d = new Date(); vi.setSystemTime(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 1))
    await p.press(p.$('[data-decline]'))
    expect({ open: !!p.rowIn(PEOPLE_BOX, PID.osprey)?.querySelector('.acc-edit'), typed: (p.$('#accEdName') as HTMLInputElement | null)?.value, counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
})
```

Output:
```
× the day passed with nothing redrawn: the row is open on People as the draw carries it, typing kept, no note
  AssertionError: expected { open: false, typed: undefined, counted: false, note: 1 } to deeply equal { open: true, typed: 'osp9x', counted: true, note: 0 }   (zz-fable-proof-2.test.tsx:60)
Tests  1 failed | 1 passed (2)
```

---

## Looked at and found sound

**Run:**
- The branch's own `msq-s2-u5-model.test.ts` (65 passed) and `msq-s2-u5-page.test.tsx` (93 passed), each alone.
- An exploratory model test of mine (run, then removed): 149's page gives the same People, Outgoing, Incoming, block, "View only" and folds whether read as Kestrel, as Saber before and after picking 149, or as Hunter after picking 149. Counts agreed with rows: "People · 7" with two out and one in. The tag and the group agreed ("posting out 4 Jan · Overseas Sqn", "posting in 14 Dec").
- Same test: Hunter (142, Plan of 149) posted out of 142 stands under Outgoing on 142's page and in the block alone on 149's — never 149's Outgoing. Searching "hun" on 149 shows him in the block only, 142's fold with no rows, its count whole.

**By reading:**
- **One place.** A page's own man is in exactly one of People, Outgoing, Incoming. Movers are read from the unsearched roster through the one posting reader; People's rows and count are the roster less the same set. A block man is never on the page's roster, so never in Outgoing.
- **Named and "View only" never overlap.** One account a person; a master admin is read first.
- **Counts.** The block's count is named plus "View only"; `withPage` rebuilds it correctly; the folds' counts stay whole while searching.
- **The posting reader.** `postingPendingTag` is a faithful refactor (same order: post-in first, then posting out, same outcome words, the "posted out" tail unchanged). The Leave War's Approvals page reads the same tag.
- **The fold rule.** Defaults; a press during a search wins over the match; "View only" held holds the block; the block folded over a row held in "View only" closes it once; a landing writes both keys for a View holder.
- **D3085 lines.** In a class of their own; only one `#accNoMatch` can be drawn at a time (People's own only with no search, the page's only while searching).
- **The guard (R8a).** `blockAt` is held at the press, compared in `listedNow`, `stillListed` and the judge's re-hold; the short row's Save, its line press and "Edit on 142 →" all go through `listedNow`. I found no road for a Save to give or keep a right after an unseen change — a master-admin change is caught by the judge's own copy, a Plan/View change by the block fact from either copy, including the row that followed him into the block by search.
- **D3084.** The followed row keeps its pressed place, so it returns under his heading on clearing; `stillListed` stays true across search → hidden → cleared and across search/tick combinations I traced.
- **Landing.** People, then Outgoing/Incoming, block, "View only", fold; "Edit on 142 →" onto a man under Outgoing opens there by the fallback and opens the heading.
- **Escape.** Candidates for each new place end at the group's heading, the search box always last.
- **Other consumers.** `hasUsersRow` still true for block men through their home fold; the Squadrons page's count is whole by design.
- **Re-pointed older tests.** I skimmed the removed assertions; each maps to a ruled change (Plan holders off People, the two "refused where it used to save" cases named in the brief).

## Notes, not findings
- A master admin or View holder whose home cannot be read stands nowhere on the page (not in the block, on no fold). Stored-data shape, as before U5 for the master admin.
- A landing on a man whose row is open under his home heading rings his closed copy in the block, not the open one — the same pattern U3 had with People.
- KR (not built) would change nothing I found.

## Could not check
- `e2e/users-fit.spec.ts` and `e2e/onedoor.spec.ts`, the 18px first-line gap in a real browser, and the phone layout: they need a build, which the brief forbids. The CSS selectors read right for People, Archived, the three groups and a squadron heading first.
- The pre-U5 behaviour for finding 1: read from the patch's removed lines, not run.
- The security reader's scope (what one squadron's admin sees of another's men) only as far as: block rows are short rows, and the block is matched by callsign only.
