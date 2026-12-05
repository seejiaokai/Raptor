Model: Opus 5.5 (claude-opus-5-5), the security reader (D1411), on copy D:\rr\s2-223u3f4-security.

**No hole found** in fix round 4. No claim survives, so there are no severity lines.

What I read: READ-BRIEF.md in full, including §"Read first" item 3 (D2956: who may do what is the app's own roles, and the database refuses nobody). READ-U3-FIX4.patch line by line. The finished code around it in raptor-port/src/ui/UsersPanel.tsx:
- escBackAt, lines 1926–1960
- escRowAt, line 1919
- openPlace and foldOpen, around lines 1905–1915
- toggle, pressFold and the useEscRow wiring, lines 2170–2207
- the Archived fold's drawing, lines 2293–2306
- foreignHere and otherSqnOf, lines 395–402

I also read useEscRow in raptor-port/src/ui/sheetfocus.ts, lines 282–299. Its `back` runs in an effect after the closing draw, so the keys can only land on something the page has drawn after the row closed.

Why round 4 opens no road for who may see or do what:
- escBackAt only chooses where the keyboard goes. It writes nothing, opens no fold, opens no row and changes nothing on screen. Every place it can pick (a row's open button, a fold heading, the Archived fold's button, the search box) is something the page already draws for this admin.
- A press on whatever holds the keys is the same as a click there. Opening a row still goes through toggle, then judgedNow, then openWork, which judge the man again at that press: short or whole, his home that day, and adminThere for the signed-in person. A Save is judged again on top of that. So the keys landing on an out-of-date row, or on the old squadron's heading, cannot carry an earlier "whole" judgement forward.
- Step 4 (the Archived fold's button only for a man archived, not deleted, and of the page's own squadron) is only about where the keys go. The fold only ever shows the page's own squadron's archived men, which this admin can already open. So even if that check misjudged a man, he would see nothing beyond his own squadron's records.

Explicit negatives (P = proved by a test I ran; R = by reading the code):
1. (P) Kestrel (149's admin) opens Osprey (149's member) whole on People, the keys on Cancel. Osprey is moved to 142 and the day rolls over with nothing redrawn. Escape closes the row and the keys land on the 142 heading (step 2), never on the page body. Enter on the heading, then on his row under 142, opens only his SHORT row. The whole editor is never reached again.
2. (P) Kestrel opens Hunter (142's admin, Plan of 149) on People, and Hunter's Plan of 149 is taken with nothing redrawn. Escape puts the keys on the 142 heading. Enter there opens no editor. His row then opens short, names Hunter, and carries no sign-in's account id.
3. (R) Step 3 (his row wherever the page still draws it) can land only on a row of the same man. Opening it is judged again at that press, so it cannot reach another man's editor.
4. (R) Step 1, the old squadron's heading for a man moved between two other squadrons unseen: a heading press only folds or unfolds that squadron's live men, which every admin's page already shows folded at its foot. It opens no editor (also proved in 2).
5. (R) An Archived-fold row whose man is restored unseen: the keys on the Archived fold's button. Enter there opens or closes the page's own archived men only, which are inside his own squadron.
6. (R) Step 5, the search box: typing finds another squadron's men by callsign only, as before round 4. Round 4 does not change the search.
7. (R) Nothing in round 4 touches "Edit on 142 →", the Save path, the open-row record, the counts, the Filter or the bell's landing.

The proof, raptor-port/src/ui/zz-security-1.test.tsx. I ran it on its own from raptor-port with `npx vitest run src/ui/zz-security-1.test.tsx --silent=false --reporter=verbose`. It printed: "keys on: u142 ▸ 142 · 62 people", "editor: osp9 short= 1", then "Test Files 1 passed (1), Tests 2 passed (2)". It is written as a pin that a hole would fail. It passes on the finished code.

```tsx
// @vitest-environment jsdom
/* SECURITY READER — fix round 4's roads (escBackAt's step 2 "where he stands today", step 1's heading, step 5's search):
   wherever Escape now leaves the keys, the next presses on them never reach a WHOLE editor of a man the page's squadron
   no longer holds, nor any other man's editor. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT, moveMan } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, saveAccess } from '../state/accounts'
import { unitsLoad, todayIso, homeOn } from '../state/units'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
function Live() { useVersion(); return <UsersPanel shown /> }
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const press = async (el: HTMLElement | null) => { await act(async () => { fireEvent.click(el!) }) }
  const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }
  const ownRow = (pid: string) => $(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`)
  const rowIn = (u: string, pid: string) => $(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person="${pid}"]`)
  return { $, press, esc, ownRow, rowIn }
}

describe('security — Escape\'s landing (fix round 4) opens no road past the row\'s judging', () => {
  it('Kestrel (149\'s admin) opens Osprey (149\'s member) WHOLE; Osprey moved to 142 and the day rolls, nothing redrawn; Escape; the presses on the keys reach only his SHORT row', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.ownRow(PID.osprey)!.querySelector('.acc-tap'))
    expect(p.$(`.acc-edit[data-editing]`)!.hasAttribute('data-short'), 'the premise: whole').toBe(false)
    p.ownRow(PID.osprey)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    expect(moveMan(PID.osprey, 'u142'), 'setup: Kestrel moves Osprey to 142 from tomorrow').toMatchObject({ ok: true })
    const d = new Date()
    vi.setSystemTime(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 1))
    reload()
    expect(homeOn(PID.osprey, todayIso()), 'the premise: 142\'s now').toBe('u142')
    await p.esc()
    expect(p.$('.acc-edit'), 'closed').toBeNull()
    const k = document.activeElement as HTMLElement
    console.log('keys on:', k.id || k.getAttribute('data-fold') || k.className, k.textContent)
    expect(k === document.body, 'never the body').toBe(false)
    /* Enter on whatever holds the keys, then his row wherever it is drawn */
    await p.press(k)
    const row = p.rowIn('u142', PID.osprey) ?? p.ownRow(PID.osprey)
    expect(row, 'his row drawn under 142').not.toBeNull()
    if (!p.$('.acc-edit')) await p.press(row!.querySelector('.acc-tap'))
    const ed = p.$('.acc-edit')!
    console.log('editor:', ed.getAttribute('data-editing'), 'short=', ed.getAttribute('data-short'))
    expect([ed.getAttribute('data-editing'), ed.getAttribute('data-short')], 'his short row only').toEqual([PID.osprey, '1'])
  })
  it('Kestrel opens Hunter (142\'s admin, Plan of 149) on People; the Plan taken unseen; Escape → the 142 heading; Enter there and on his row: only his short row, no other man', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.ownRow(PID.hunter)!.querySelector('.acc-tap'))
    p.ownRow(PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull(); reload()
    await p.esc()
    const k = document.activeElement as HTMLElement
    expect(k.getAttribute('data-fold')).toBe('u142')
    await p.press(k)
    expect(p.$('.acc-edit'), 'a heading opens no editor').toBeNull()
    await p.press(p.rowIn('u142', PID.hunter)!.querySelector('.acc-tap'))
    const ed = p.$('.acc-edit')!
    expect([ed.getAttribute('data-editing'), ed.getAttribute('data-short')]).toEqual([PID.hunter, '1'])
    expect(ed.querySelector('[data-acct]'), 'no account id').toBeNull()
  })
})
```

On the builder's two choices: from the security side neither one shows a man or a right the admin could not already reach.
- A man moved unseen gets the old squadron's heading before his new row.
- A man restored unseen gets the Archived fold's button while that fold still stands.

Whether either is the right place for the keys is a question of how the screen behaves, not of access. I leave it to the other readers.

Out of my lane, and I did not test it: step 4 trusts foreignHere, which compares his home today with the page's squadron. If the app gives an archived man of another squadron no home that day, he would count as the page's own, and the keys would go to the Archived fold's button. Even then that fold shows only the page's own archived men, so nothing outside the admin's squadron is reached. It would only be a focus question for the other readers.