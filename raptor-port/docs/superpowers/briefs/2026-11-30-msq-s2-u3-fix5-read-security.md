Model: Opus 5.5 (claude-opus-5-5), the security reader (D1411), blind, on the copy `D:\rr\s2-223u3f5-security`.

**Result: no hole found.** Fix round 5 gives no admin of one squadron anything new to see or reach of another squadron's men or their sign-ins. It also leaves no Save able to reach a man or a right the screen did not show.

Findings: none.

**What round 5 changes, from a security view.** The change is one line in the code that picks where the keys go after Escape closes a row (`raptor-port/src/ui/UsersPanel.tsx`, lines 1955 and 1959). It only takes one choice away: step 2 (his home's heading) is now skipped for a man who is archived or deleted, or who has no record. Taking a choice away cannot widen access. Every place the keys can still land is a button the signed-in admin could already press with the app's own controls:
- the heading or row where he was working;
- for a man live today, his row or heading under his home squadron;
- any row of his still on the page;
- the Archived fold's button, still limited to the page's own squadron's archived men who are not deleted;
- the search box.

I checked the facts the line relies on:
- An archived man keeps his home squadron (state/units.ts `homeOn` reads the home rows), so the test for "another squadron's man" stays right for archived men. That means another squadron's archived man can never get the Archived fold's button as his landing place.
- The Archived list is built only from the page's own roster (`ui/userslist-model.ts`, around line 53).
- A man with no record now skips step 2. Before, it would have named the demo's fallback squadron's heading. The new behaviour is the stricter one.

**Negatives, each proved by a test I wrote and ran (all passed):**
1. Kestrel (149's admin) opens Ranger (142's member) in the 142 fold, or Hunter (142's admin, Plan of 149) on People. Saber (master admin) then archives him, or archives and deletes him, with nothing redrawn. After Escape:
   - his row is closed;
   - the keys are never on the Archived fold's button and never on the page body (Ranger: the 142 heading; Hunter: the search box);
   - pressing where the keys landed opens no editor and shows no row of his;
   - 149's Archived fold, opened by hand, never lists him.
   4 of 4 passed.
2. Step 2 still runs for a live man (round 5 kept this). Kestrel opens Hunter on People and Hunter's Plan of 149 is taken unseen, with 142 either folded or open by Kestrel's tap. After Escape the keys land on the 142 heading, or on Hunter's row under 142. Pressing through to his row opens only the short row:
   - only 149's line is shown;
   - no Suspend/Enable, Archive, Delete or sign-in-box note;
   - no account id of his in the page's markup.
3. Osprey (149's member) is archived unseen. After Escape the keys go to the Archived fold's button. Pressed, it lists only 149's own archived men, Osprey among them.
   3 of 3 passed.

**Not tested here.** The rest of U3 ("Edit on 142 →", how a Save is judged again, the folds, the counts, the bell) is unchanged by round 5. I read the guards round 5 sits beside — "Edit on" re-checked at the press and again after the squadron is picked; nothing opens unless the signed-in person is still an admin of the page's squadron — and they stand as built. I wrote no new tests for them; earlier rounds' reads covered them.

**Test 1** — `D:\rr\s2-223u3f5-security\raptor-port\src\ui\zz-security-1.test.tsx`, run with `npx vitest run src/ui/zz-security-1.test.tsx`:
```tsx
// @vitest-environment jsdom
/* SECURITY READER (D1411) — fix round 5 of U3: where Escape puts the keys never reaches another squadron's archived or
   deleted man, nor any list or editor 149's admin could not open by his own presses. Negatives, proved. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, sessionFor, signIn } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad, todayIso } from '../state/units'
import { archivePerson } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { usersListOf } from './userslist-model'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
function Live() { useVersion(); return <UsersPanel shown /> }
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...page.container.querySelectorAll<HTMLElement>(sel)]
  const press = async (el: HTMLElement | null) => { await act(async () => { fireEvent.click(el!) }) }
  return { $, $$, press }
}
const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}
/* every man whose record any list or editor on the page now shows */
const shown = (p: ReturnType<typeof panel>) => p.$$('.acc-row[data-person]').map(r => r.dataset.person!)

describe('security — Escape after another squadron\'s man was archived or deleted unseen', () => {
  for (const gone of ['archived', 'archived and deleted'] as const) {
    for (const where of ['fold', 'people'] as const) {
      const man = where === 'fold' ? 'ranger' : 'hunter'
      it(`Kestrel (149's admin) opens ${man} (142's) on ${where}; Saber (master admin) has him ${gone}; Escape, then the keys' place pressed: no editor, no record of his, never the Archived fold`, async () => {
        signInAs('kestrel')
        const p = panel()
        if (where === 'fold') await p.press(p.$('[data-testid="acc-folds"] [data-fold="u142"]'))
        const row = where === 'fold'
          ? p.$(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID[man]}"]`)
          : p.$(`[data-testid="acc-groups"] .acc-row[data-person="${PID[man]}"]`)
        expect(row, 'premise: his row drawn').not.toBeNull()
        await p.press(row!.querySelector('.acc-tap'))
        expect(p.$('.acc-edit[data-short="1"]'), 'premise: his short row open').not.toBeNull()
        p.$('#accEdCancel')!.focus()
        expect(as('saber', () => archivePerson(PID[man])).bad).toBeNull(); reload()
        if (gone !== 'archived') { expect(as('saber', () => deletePerson(PID[man]))).toBeNull(); reload() }
        await esc()
        const at = document.activeElement as HTMLElement
        console.log(`[${man} ${where} ${gone}] keys on:`, at.id || at.getAttribute('data-fold') || at.className)
        expect(p.$('.acc-edit'), 'closed').toBeNull()
        expect(at.id, 'never the Archived fold for another squadron\'s man').not.toBe('accArchToggle')
        expect(at === document.body, 'never the page body').toBe(false)
        /* press where the keys are, as Enter would */
        await p.press(at)
        expect(p.$('.acc-edit'), 'the press opens no editor').toBeNull()
        expect(shown(p), 'no record of his on 149\'s page').not.toContain(PID[man])
        /* …and the Archived fold, opened by hand, never holds him: 142's archived man is not 149's to reach */
        const arch = p.$('#accArchToggle')
        if (arch && arch.getAttribute('aria-expanded') !== 'true') await p.press(arch)
        expect(shown(p), 'not in 149\'s Archived fold').not.toContain(PID[man])
        expect(usersListOf('u149', todayIso(), '').archived).not.toContain(PID[man])
      })
    }
  }
})
```
It printed: `[ranger fold archived] keys on: u142`, `[hunter people archived] keys on: accFind`, `[ranger fold archived and deleted] keys on: u142`, `[hunter people archived and deleted] keys on: accFind`, then `Tests 4 passed (4)`.

**Test 2** — `D:\rr\s2-223u3f5-security\raptor-port\src\ui\zz-security-2.test.tsx`, run with `npx vitest run src/ui/zz-security-2.test.tsx`:
```tsx
// @vitest-environment jsdom
/* SECURITY READER (D1411) — fix round 5 of U3, step 2 still taken for a man live today: where it puts the keys, a press
   opens only what the signed-in admin may open — another squadron's man SHORT, never whole; and step 4 still opens only
   the page's own archived men. Negatives, proved. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, saveAccess } from '../state/accounts'
import { unitsLoad, todayIso, homeOn } from '../state/units'
import { archivePerson } from '../leavewar/sync'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
function Live() { useVersion(); return <UsersPanel shown /> }
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...page.container.querySelectorAll<HTMLElement>(sel)]
  const press = async (el: HTMLElement | null) => { await act(async () => { fireEvent.click(el!) }) }
  return { $, $$, press }
}
const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }

describe('security — step 2 for a live man, step 4 for the page\'s own: what a press where the keys land opens', () => {
  for (const tapped of [false, true]) {
    it(`Kestrel (149's admin) opens Hunter (142's admin) on People${tapped ? ', 142 open by his tap' : ''}; Hunter's Plan of 149 taken unseen; Escape; the keys' place pressed (twice where it is the heading): Hunter opens SHORT — no sign-in box, no role, no Suspend/Archive/Delete`, async () => {
      signInAs('kestrel')
      const p = panel()
      if (tapped) await p.press(p.$('[data-testid="acc-folds"] [data-fold="u142"]'))
      await p.press(p.$(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"] .acc-tap`))
      p.$('#accEdCancel')!.focus()
      expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull(); reload()
      await esc()
      let at = document.activeElement as HTMLElement
      console.log('keys on:', at.getAttribute('data-fold') ?? at.className)
      expect(homeOn(PID.hunter, todayIso())).toBe('u142')
      if (at.getAttribute('data-fold')) {
        expect(at.getAttribute('data-fold'), 'his home\'s heading only').toBe('u142')
        await p.press(at)
        at = p.$(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID.hunter}"] .acc-tap`)!
        expect(at).not.toBeNull()
      }
      await p.press(at)
      const ed = p.$('.acc-edit')
      expect(ed, 'his row opened').not.toBeNull()
      expect(ed!.getAttribute('data-short'), 'SHORT — 142\'s man on 149\'s page').toBe('1')
      for (const id of ['#accEdOnOff', '#accEdArchive', '#accEdDel', '#accEdNameNote']) expect(p.$(id), id).toBeNull()
      expect(p.$$('[data-testid="acc-sq"] .acc-sq-n').map(n => n.dataset.unit), 'only 149\'s line').toEqual(['u149'])
      expect(p.$$('[data-acct]').some(e => e.dataset.acct === ACCT.hunter), 'no account id of his in the markup').toBe(false)
    })
  }
  it('Kestrel opens Osprey (149\'s member) on People; Osprey archived unseen; Escape: the Archived fold\'s button; pressed: 149\'s own archived men only, Osprey among them', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.$(`[data-testid="acc-groups"] .acc-row[data-person="${PID.osprey}"] .acc-tap`))
    p.$('#accEdCancel')!.focus()
    expect(archivePerson(PID.osprey).bad).toBeNull(); reload()
    await esc()
    expect(document.activeElement).toBe(p.$('#accArchToggle'))
    await p.press(document.activeElement as HTMLElement)
    const rows = p.$$('#accArchList .acc-row[data-person]').map(r => r.dataset.person!)
    expect(rows).toContain(PID.osprey)
    expect(rows.filter(pid => homeOn(pid, todayIso()) !== 'u149'), 'no other squadron\'s archived man').toEqual([])
  })
})
```
It printed: `keys on: u142` (142 folded), `keys on: acc-main acc-tap` (142 open by his tap, so his row under 142), then `Tests 3 passed (3)`.

No app file was changed. The two test files above are the only files I added, both inside the copy. I ran each file on its own, never the full suite and never a build.