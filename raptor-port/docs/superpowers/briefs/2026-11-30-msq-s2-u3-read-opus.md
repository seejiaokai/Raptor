I'm Opus 5.5 (claude-opus-5-5).

# Blind code read of U3 — fresh Opus reader

**Result: one hole found (Medium). Everything else I pressed on held — the checks that came back clean are listed under "Explicit negatives".**

## Finding 1 (Medium — a right written that no one chose): a Plan holder's row opened from his home's folded group gets past the two guards built to close and refuse it

**Who and how (rulings: rejudge5 §33, the fresh Fable's finding 2 — "brought back, it is closed"; rejudge10 §60, the security reader's F1 of the ninth read).**
- Since U3 a Plan holder of 149 appears twice on 149's page: on People, and in his home squadron's folded group (decision 1).
- The guards that close or refuse his short row when his Plan goes were only built for the People copy.
- Pressed in the fold, the same acts give a right.

**Case (a), the row put away (§33's own set-up):**
1. Saber (master admin) on 149 gives Mako (150's own admin) Plan of 149.
2. Saber opens "▸ 150" and presses Mako's row there. He picks View, to lower the Plan; it is not saved.
3. Saber types a search that hides the row, presses Undo (Mako now holds nothing of 149), then clears the search.
4. What happens: the row comes back open with View picked. Save gives Mako View of 149.
5. What should happen: pressed on People, the same steps bring the row back closed with nothing given. That is §33's rule.

**Case (b), Save with nothing redrawn (the §60 case):**
1. Saber on 149 opens Hunter's (142's admin, Plan of 149) row under "▸ 142". He picks View.
2. Kestrel (149's own admin, made a master here) takes Hunter's Plan. Nothing is redrawn.
3. Saber presses Save.
4. What happens: View of 149 is written to a man who holds nothing, and no note is said.
5. What should happen: pressed on People, this is refused with the note, nothing written. The builder's re-pointed test says this case is now closed. It is closed only for that one copy.

**Cause**, in `raptor-port/src/ui/UsersPanel.tsx`:
- The open row's "where he stood" is held only as the place pressed (People or a group): `PageAt` and `ListAt` at l.1457–1458.
  - `stillListed` (l.1466–1471) asks `openPlace(...) === seen.at.place`.
  - `listedNow` (l.2073–2076) asks `openPlace(v, pid, openAt) === rowPlace`.
- Under U3 a man in a fold never leaves the list when his Plan goes. So for a row pressed in his home's group the place stays "150" or "142". Neither guard fires.
- The thing these guards protect is "his Plan was what put him on People". That fact is never held.

**Fix, step by step:**
1. Add `people: boolean` to `PageAt` and to `ListAt` (l.1457–1458).
2. In `toggle` (l.2113–2114), set `const people = !P(pid)?.archived && view.groups.some(g => g.rows.includes(pid))` and pass `people` in both the `setSeen` record and its `at`.
3. In the call to `useOpenWorkJudged` (l.2087), add `people: !!editing && view.groups.some(g => g.rows.includes(editing))` to `now`.
4. In `useOpenWorkJudged` (l.1542–1543):
   - add `|| was.people !== j.now.people` to the `see(...)` condition;
   - add `people: j.now.people` to the fresh `at`.
5. In `stillListed`, after l.1470, add `&& !(seen.at.people && !v.groups.some(g => g.rows.includes(pid)))`.
6. In `listedNow`, refuse the open row's press when its People standing changed with nothing redrawn:
   `const onP = (x: UsersView) => x.groups.some(g => g.rows.includes(pid)); return rowInView(v, pid, archOpenNow) && (pid !== editing || (openPlace(v, pid, openAt) === rowPlace && onP(v) === onP(view)))`

What this leaves alone: on-screen regrouping keeps its pick, which is [MSQ-S2-U1-READS-LEFT] (f) as filed. A man who gains a Plan is not closed.

**I tried this fix in my copy, then restored the original file.** With it in place, all of these passed, each run as a single file:

| Test file | Result |
|---|---|
| `zz-opus-1` | 2/2 |
| `zz-opus-2` | 2/2 |
| `msq-s2-rejudge5` | 83/83 |
| `msq-s2-rejudge10` | 21/21 |
| `msq-s2-u3-page` | 17/17 |
| `msq-s2-rejudge3` | 39/39 |
| `msq-s2-rejudge4` | 110/110 |
| `msq-s2-u3-edit` | 14/14 |
| `msq-s2-rejudge7` | 14/14 |

After restoring, `zz-opus-1` fails again as shown below.

**Proof 1 — `D:\rr\s2-223u3-opus\raptor-port\src\ui\zz-opus-1.test.tsx` (run).** Whole text:
```tsx
// @vitest-environment jsdom
/* zz-opus-1 — the fresh Opus reader's proof: rejudge5 §33's harm comes back through the Plan holder's OTHER row (his
   home's folded group), the one U3 adds. Same man, same acts as §33's case; only which of his two rows was pressed. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, third, signInAs, PID, ACCT } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, saveAccess, levelIn } from '../state/accounts'
import { unitsLoad, todayIso } from '../state/units'
import { pickSquadron } from '../state/pick'
import { globalUndo } from '../undo/timeline'
import { notify } from '../state/store'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
function Live() { useVersion(); return <UsersPanel shown /> }

async function setUp(where: 'people' | 'fold') {
  signInAs('saber')
  await act(async () => { await pickSquadron('u149') })
  expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: Saber gives Mako Plan of 149').toBeNull(); reload()
  const page = render(<Live />)
  const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
  const click = async (s: string) => { await act(async () => { fireEvent.click($(s)!) }) }
  const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
  if (where === 'fold') {
    await click(`[data-testid="acc-folds"] [data-fold="${third.u150}"]`)
    await click(`[data-testid="acc-folds"] .acc-list[data-unit="${third.u150}"] .acc-row[data-person="${PID.mako}"] .acc-tap`)
  } else {
    await click(`[data-testid="acc-groups"] .acc-row[data-person="${PID.mako}"] .acc-tap`)
  }
  expect($('.acc-edit')?.getAttribute('data-short'), 'premise: his short row').toBe('1')
  /* pick View, to LOWER his Plan (rejudge5 §33's set-up, word for word) */
  const n = $('[data-testid="acc-sq"] .acc-sq-n[data-unit="u149"]')!
  await act(async () => { fireEvent.click((n.nextElementSibling as HTMLElement).querySelector('[data-line="view"]')!) })
  expect($('.acc-edit')?.getAttribute('data-unsaved'), 'premise: View picked, not saved').toBe('true')
  /* put away by his own search, then his own Undo takes the Plan away */
  await find('zzzz')
  expect($('.acc-edit'), 'premise: put away').toBeNull()
  await act(async () => { expect(globalUndo().ok).toBe(true); reload(); notify() })
  expect(levelIn(ACCT.mako, 'u149', todayIso()), 'premise: Mako holds nothing of 149').toBeNull()
  /* brought back by the search cleared */
  await find('')
  if (where === 'fold' && !$(`[data-testid="acc-folds"] .acc-list[data-unit="${third.u150}"]`))
    await click(`[data-testid="acc-folds"] [data-fold="${third.u150}"]`)
  const reopened = !!$('.acc-edit')
  if ($('#accEdSave')) await click('#accEdSave')
  reload()
  return { reopened, after: levelIn(ACCT.mako, 'u149', todayIso()) }
}

describe('zz-opus-1 — a Plan holder\'s short row put away, his Plan taken: brought back it is closed, whichever of his two rows was pressed', () => {
  it('control (rejudge5 §33): pressed on People — brought back closed, nothing given', async () => {
    expect(await setUp('people')).toEqual({ reopened: false, after: null })
  })
  it('pressed under his home\'s group (150) — must be the same: brought back closed, nothing given', async () => {
    expect(await setUp('fold')).toEqual({ reopened: false, after: null })
  })
})
```
What it printed: `Tests 1 failed | 1 passed (2)` — `AssertionError: expected { reopened: true, after: 'view' } to deeply equal { reopened: false, after: null }`. The People control passed.

**Proof 2 — `D:\rr\s2-223u3-opus\raptor-port\src\ui\zz-opus-2.test.tsx` (run).** Whole text:
```tsx
// @vitest-environment jsdom
/* zz-opus-2 — the fresh Opus reader's proof: rejudge10's "as built until U3, now refused" case (Saber lowers Hunter's
   Plan of 149 to View; Kestrel takes the Plan, nothing redrawn; Save) is refused only on Hunter's People row. Pressed
   on his OTHER row, under 142's folded group, the same Save GIVES View to a man who now holds nothing of 149. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { changedWhileOpenWords } from './useraccess-model'
import { accountsLoad, levelIn, saveAccess, sessionFor, signIn } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { todayIso, unitsLoad } from '../state/units'
import { pickSquadron } from '../state/pick'
import { HOOKS } from '../engine/hooks'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}
function Live() { useVersion(); return <UsersPanel shown /> }
const notes = (cs: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords(cs)).length

async function run(where: 'people' | 'fold') {
  signInAs('saber')
  expect(saveAccess(ACCT.kestrel, { role: 'admin', master: true })).toBeNull(); reload()
  await act(async () => { await pickSquadron('u149') })
  const page = render(<Live />)
  const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
  const click = async (s: string) => { await act(async () => { fireEvent.click($(s)!) }) }
  if (where === 'fold') {
    await click('[data-testid="acc-folds"] [data-fold="u142"]')
    await click(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID.hunter}"] .acc-tap`)
  } else {
    await click(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"] .acc-tap`)
  }
  expect($('.acc-edit[data-short="1"] [aria-pressed="true"]')?.getAttribute('data-line'), 'premise: the screen shows his Plan').toBe('plan')
  await click('.acc-edit[data-short="1"] [data-line="view"]')
  /* Kestrel (a master admin here) takes Hunter's Plan of 149 — nothing redrawn */
  expect(as('kestrel', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } }))).toBeNull(); reload()
  vi.mocked(HOOKS.toast).mockClear()
  await click('#accEdSave')
  reload()
  return { saved: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') }
}

describe('zz-opus-2 — Save on a screen still showing Hunter\'s Plan, after it was taken unseen', () => {
  it('control (rejudge10, re-pointed at U3): pressed on People — refused, nothing written, the note', async () => {
    expect(await run('people')).toEqual({ saved: null, note: 1 })
  })
  it('pressed on his row under 142\'s group — must be the same: refused, nothing written, the note', async () => {
    expect(await run('fold')).toEqual({ saved: null, note: 1 })
  })
})
```
What it printed: `Tests 1 failed | 1 passed (2)` — `AssertionError: expected { saved: 'view', note: +0 } to deeply equal { saved: null, note: 1 }`. The People control passed.

**Why this is not the filed (f).** (f) covers a row that is on screen and regrouped, which keeps its pick. Neither case here is that:
- In (a) the row was put away and brought back, and nothing regrouped it.
- In (b) nothing was redrawn.

The builder's own comments say both guards were kept for exactly these cases; they are kept only for the People copy.

## Explicit negatives (checked, no hole)

**"Edit on 142 →" — who sees it:**
- It shows only where the signed-in person may act as an admin of the man's home squadron that day and the man is still that squadron's own. This is read again on every draw.
- Kestrel never sees it on Ranger's row.
- A row whose home changed while it was open never shows it.

**"Edit on 142 →" — the press:**
- The row is judged first: a stale row closes with the note.
- The destination is judged again at the press.
- A pick the door refuses, a "Stay", a "Not saved", and a save wait dropped by his next press all leave the squadron as it was, so nothing opens.
- After any wait, the landing asks again that the squadron is the man's home and that he still has the right.
- The "already in view" branch cannot land on the wrong page: when the squadron picked is the man's home and he is an admin of it, the page is always that squadron.
- The landed row opens through the page's one write, only under the "is he still an admin here" check, and whole only because his home is now the page's.
- The landing's ring cannot re-open the row later: the ring is lost when the Admin page goes, and Users stays mounted across the Admin cards.
- The unsaved-pick refusal is as built, waiting for KR.

**Folds, search, counts and the Filter:**
- The groups hold live men only: no archived, deleted or placeholder men, and no Restore or Delete.
- The Archived fold holds the page's own men only, with a guard that draws nothing for anyone else's.
- The search matches every man who is not the page's own, Plan holders included, by callsign only (Q9).
- No account id is in a short row's markup: no account id in the row, the open editor names the man not his account, and no dots, badge or held-tag are drawn.
- Role ticks inside the folds reveal nothing that opening the short row does not.
- The CAT choices include the folds' men (decision 14).
- The heading counts match their rows.

**One opened row a page:**
- The place the row is drawn is worked out once a draw, and only one row gets the editor.
- Escape picks the opened copy.
- "On the list" and "drawn" always agree: when the man is on the list, the place the row is drawn is always on screen.
- A heading pressed over its open row closes it silently, as Cancel does.
- A press on a screen showing him on People after a regrouping is refused.

**Not findings:**
- The CAT chips leave out the page's own archived men's CATs. This was so before U3.
- A landing that sets the search doesn't let go of his presses on the headings. That can't be reached today.

**Two things to know about my copy:**
- I changed `UsersPanel.tsx` in my copy only to try the fix, then restored it byte for byte; probe 1 fails again on the restored file.
- My two proof files are left in place as named above.