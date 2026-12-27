Model: Opus 5.5 (claude-opus-5-5), the fresh Opus reader of the read of four, U3 fix round 1.

Findings:
1. MEDIUM — a row put away under the heading is brought back open after his Plan is given unseen, and its Save lowers that Plan.

**Finding 1 (medium) — fault A is fixed in one direction only for a row put away**

The failure:
- **Who and set-up:** Kestrel (149's admin) is on 149's page. Hunter (142's admin) holds nothing of 149, so he is not on People. He stands only under "▸ 142".
- **Presses:** Kestrel opens "▸ 142", opens Hunter's short row there and picks View, which would give him View. He types "zzzz" in the search, so the row is put away. Saber (master admin) then gives Hunter Plan of 149. Kestrel clears the search.
- **What happens:** the row comes back open, with View still picked. Hunter now also stands on People. Save writes View, so the Plan Saber just gave is lowered to View. Nothing was refused and no note was shown.
- **What should happen:** the row comes back closed, silently, as it does in the mirror case (the row put away and his Plan taken, the fix's own "▾ 150" test). The brief's A says "the man's standing on People is held with the place the row was pressed in". The fix's own comment on the press check says "either way round — a Plan taken, or one given, unseen — is refused". The fifth round's rule says a row is never brought back open with a pick whose Save changed meaning. Here the pick was made to give View and its Save now lowers a Plan.

Cause: `raptor-port/src/ui/UsersPanel.tsx`, function `stillListed`, line 1482:
`&& !(seen.at.people && !onPeople(v, pid))`
This closes the row only when he was on People and is not now. The other direction (off People then, on People now) passes. The place check above it does not catch this either: opened under the heading, the row's place stays "u142" whether or not he holds the Plan. That is the same root the fix closed for the press check (`listedNow`, line 2227, compares both ways with `===`).

The fix, step by step:
1. In `stillListed` (UsersPanel.tsx line 1482), replace `&& !(seen.at.people && !onPeople(v, pid))` with `&& onPeople(v, pid) === seen.at.people`.
2. Change the comment above `PageAt` (about line 1462) from "A row he put away whose man has since left People" to "whose man's standing on People has since changed, either way".
3. Add the test below to `msq-s2-rejudge10.test.tsx` §60 beside the "a man GIVEN Plan unseen" case.

I tried this one-line change in my copy, then put the file back as it was. With it:
- my test passed;
- msq-s2-rejudge10 passed, 26 of 26;
- msq-s2-u3-page passed, 24 of 24;
- msq-s2-rejudge5 (the fifth round's put-away tests) passed, 83 of 83.

The failing test, `raptor-port/src/ui/zz-opus-1.test.tsx`. I ran it on the copy as handed over and it failed:
```
// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { useState } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { changedWhileOpenWords } from './useraccess-model'
import { accountsLoad, levelIn, saveAccess, sessionFor, signIn } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { todayIso, unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { clearToast } from './toast'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(() => { cleanup(); clearToast() })
function Live() { useVersion(); const [s] = useState(true); return <UsersPanel shown={s} /> }
const reload = () => { unitsLoad(); accountsLoad() }
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}
const notes = (cs: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords(cs)).length
describe('opus 1 — put away under the heading, his Plan GIVEN unseen, brought back', () => {
  it('Kestrel opens Hunter (no Plan of 149) under "▾ 142", picks View, puts it away by the search; Saber gives Hunter Plan of 149; search cleared — the row should come back closed and Save must not lower the Plan', async () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } }), 'setup: Kestrel ends Hunter\'s Plan of 149').toBeNull(); reload()
    const page = render(<Live />)
    const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
    const click = async (s: string) => { await act(async () => { fireEvent.click($(s)!) }) }
    const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
    expect($(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"]`), 'premise: not on People').toBeNull()
    await click('[data-testid="acc-folds"] [data-fold="u142"]')
    await click(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID.hunter}"] .acc-tap`)
    await click('.acc-edit[data-short="1"] [data-line="view"]')
    expect($('.acc-edit[data-short="1"]')?.getAttribute('data-unsaved'), 'premise: View picked').toBe('true')
    await find('zzzz')
    expect($('.acc-edit'), 'premise: put away').toBeNull()
    expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })), 'Saber gives Hunter Plan of 149').toBeNull()
    await act(async () => { reload(); notify() })
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'premise: Plan now held').toBe('admin')
    vi.mocked(HOOKS.toast).mockClear()
    await find('')
    const reopened = !!$('.acc-edit[data-short="1"]')
    const onPeopleNow = !!$(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"]`)
    if ($('#accEdSave')) await click('#accEdSave')
    reload()
    const after = levelIn(ACCT.hunter, 'u149', todayIso())
    console.log('OPUS1', JSON.stringify({ reopened, onPeopleNow, after, note: notes('Hunter') }))
    expect({ reopened, after }).toEqual({ reopened: false, after: 'admin' })
  })
})
```
What it printed: `OPUS1 {"reopened":true,"onPeopleNow":true,"after":"view","note":0}`, then the assertion failed: expected `{ reopened: false, after: 'admin' }`, received `{ reopened: true, after: 'view' }`.

One fact for whoever rules on this: when the row comes back, the redrawn screen does show Hunter on People and "· also plans 149" on his short row. So in a sense he "saw" it. But the screen showed just as much in the taken direction, and the fifth round and this fix close that one. As built, the two directions are not treated the same.

**Explicit negatives** (what I checked and found sound):
- **A, a press on the screen still standing, nothing redrawn:** with his row open under the heading, a Plan taken or given unseen is refused with the note. The fix's tests pass and the code reads right. The People check is the same on both sides of the comparison, because Plan holders are matched by callsign only on People and in the fold alike. So a search or tick can never show one of his two copies and hide the other.
- **A, a whole row and an archived row:** neither is changed by the new check, since its answer is the same before and after for both.
- **C, a search that hides the open row's man:** his heading stays open, the man is not drawn under it, and pressing it closes the row as Cancel. A row opened on People holds no heading open. There is no Save button anywhere while the row is hidden, so no Save can reach a man the screen does not show.
- **C, the moment a Plan goes while the row is hidden:** for one draw the held place can point at his home's heading. The same draw's check then closes the row, so this is harmless.
- **D, the CAT choices:** they now include only the page's own archived men, read through the page's own roster. No other squadron's archived men are offered, so nothing new can be seen of another squadron. Another squadron's live men's CATs were offered before this fix, by decision 14.
- **E, Escape:** it gives the keys back to the copy that was opened, under the heading or on People, and to the Archived fold for an archived man. When the row moves place while open, it re-registers for Escape again; the open Filter panel still answers Escape first, and I found no other menu it could jump over. One more case with no regression: when a moved row is closed by Escape and the heading it moved under then folds, the keys have nowhere to land. They had nowhere to land before the fix either.
- **B, the role words:** the new style only overrides the desktop hiding of a short row's role words; whole rows still hide theirs beside the badge. The gap and space changes touch only the short row's second line. Seeing the gaps themselves is the walk's job.
- **"Edit on 142 →" and the Filter:** the fix touches neither, beyond what is above.

I left `raptor-port/src/ui/zz-opus-1.test.tsx` in my copy. Every app file is as it was handed over.
