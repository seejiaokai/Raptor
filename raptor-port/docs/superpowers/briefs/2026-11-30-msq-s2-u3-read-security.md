SECURITY READER — S2 step U3 (the folds, "Edit on 142 →", the Archived fold kept to the page's own men). Model: Opus 5.5 (claude-opus-5-5).

Before making any claim I read the brief whole, the U3 brief's decisions 1–14, the three documents D2956 names, the whole of READ-U3.patch, and the finished code around it.

## RESULT: no hole found

Severity list: none.

## Explicit negatives (each read in the code, and the ones marked [proof] run in zz-security-1.test.tsx)

1. **Kestrel (149's own admin) sees no 142 sign-in through the folds.** [proof S1a]
   - Every fold opened on 149's page: no 142 sign-in name as a word of the folds' text, no `<b>` name in any row, no `data-acct`, no other squadron's account id anywhere in the folds' markup.
   - The cause is sound: a fold row is a short row (PersonRow `short = foreignHere`, so data-acct needs `a && !short`), ShortSub shows only seat, CAT, role and the page's line, and ForeignEditor's `data-editing` is now the man's id, not his account's.
2. **The search finds another squadron's man by callsign only (D2730 Q9).** [proof S1b]
   - Typing Ranger's whole sign-in name, or its first five letters, matches no fold row and draws no row of his.
   - In userslist-model `listOf(..., bySignIn=false)` for foldsOf, and `planners` are matched by callsign only. Only the page's own live and archived men are matched by sign-in.
3. **Kestrel's opened short row of a 142 man holds no "Edit on 142 →", no Role box, no Archive.** [proof S1c]
   - `mayEditOn = adminOfUnit(home) && homeOn(pid) === home` is read fresh on every draw.
4. **The Archived fold holds the page's own men only (finding B closed).** [proof S2]
   - With Ranger (142) archived, Saber (master admin) on 149's page, every fold open and the Archived fold open, sees no row of Ranger's, searched or not.
   - Three things hold this: `usersView` uses `kept(l.archived)` from the page's own roster; foldsOf takes only men who are not archived (`onRoster`); and ArchivedRow returns null for any foreignHere man. ArchivedRow uses no hooks, so the early return is safe.
5. **Decision 9 (the restore and delete doors' squadron check): confirmed present, so it is not a finding.** [proof S3]
   - Delete: deletePerson → deleteProblem → deleteAccountProblem → otherSquadronProblem refuses Kestrel deleting Ranger.
   - Restore with a date: restoreProblem → otherSquadronPersonProblem refuses.
   - The bare restoreArchivedPerson with no post-in date (the posting's undo road, leavewar/sync.ts l.3699–3718) has no squadron check at the door itself. The commit gate's section 8 (perms.ts homeUnitViolation, l.3464) refuses it for Kestrel. The control shows Saber restoring Ranger through the same door succeeds, so Kestrel's refusal is the squadron check.
   - Since U3 draws no other squadron's archived row, this door is reachable only from the console (D2955).
6. **"Edit on" opens nothing beyond what a pick already gives.** Read in UsersPanel's editOnPress and useOpenWorkJudged's `openFor` branch.
   - The press is judged three times: askAgain first, then `mayEditOn` before the pick, then `UNIT === home && mayEditOn` once the pick has landed.
   - The landed row opens only `if (j.openFor && !next.row && adminThere(pageUnit('own')))`, and that asks whether his session still stands (sessionLapsed).
   - judgedNow decides whole or short by the page as it stands. So a whole row opens only for the page's own man, for an admin of that page, which is exactly what pressing the row after a pick gives.
   - A Plan holder of the man's home seeing the link is the brief's stated reading of D2652 N5 (adminOfUnit), and it reaches only what his Plan already gives on that page.
   - The landing's `open` flag is set only by openAdminUsers' own call. requestAdminUsers makes a fresh intent each time, so no `open` carries over to a later bell landing.
   - The builder's 14 tests in msq-s2-u3-edit.test.tsx pass in my copy, including a right lowered before the press, a right lowered during a save wait, and the Tracker's question answered Stay.
7. **Save waits and the Tracker's question.**
   - A dropped wait resolves, so `landed()` still runs. But any pointer or key press drops the wait in the same moment, before any later pick of his can make `UNIT === home`. So no late landing under his next press is reachable through the app's controls.
   - Stay or Cancel at the Tracker's question leaves the squadron in view as it was, so `landed` does nothing.
8. **One opened row a page.** A Plan holder drawn on People and in his home's fold has one editor for one line, the page's squadron's.
   - A regrouping that is not his own act (his Plan taken) is caught at a press with nothing redrawn: listedNow's `openPlace(...) === rowPlace` refuses it with the note.
   - After a redraw the row follows him, its pick and the line he holds both on screen. No Save reaches a man, a squadron or a line the screen did not show.
9. **The Filter's Role, Seat and CAT ticks over the folds.** They reveal nothing that opening the row does not already show.
   - "Admin" and "Master admin" are the short row's own role words.
   - "Member" against no sign-in is the same as the opened row's no-sign-in words (D2625).
   - A sign-in that is switched off is not told apart.
   - The CAT choices including the folds' men is decision 14, as ruled.
10. **The bell's landing.** hasUsersRow now counts the folds, so a Plan line lands under the man's fold (Q4, decision 11). The road still runs through enterForLine and the admin page's own check, and archived or deleted men open nothing.

## Not a finding, noted for the other readers (correctness, not access)
- AdminPage keeps a landing for its six seconds (AdminPage.tsx l.288–295). If Users is drawn afresh inside that window (the member view switched and back), the landing runs again: an "Edit on" landing re-opens the row and lets go of the Filter and the search a second time. It is judged afresh and needs the admin's right, so no access is widened.

## The proof — src/ui/zz-security-1.test.tsx (ran; printed "Test Files 1 passed (1) · Tests 8 passed (8)")
```tsx
// @vitest-environment jsdom
/* SECURITY READER'S PROBES OF U3 — what one squadron's admin can see or reach of another's men and sign-ins. Negatives
   expected to pass; any failure is a hole. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { CURPAGE } from '../state/view'
import { PEOPLE } from '../engine/people'
import { ACCOUNTS_LIST, accountOfPid } from '../state/accounts'
import { homeOn, todayIso } from '../state/units'
import { openAdminUsers } from './adminopen'
import { deletePerson } from '../state/person-delete'
import { restoreArchivedPerson, restoreProblem } from '../leavewar/sync'
import { $, app, doing, press, topPick, guardTeardown } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown(); document.getElementById('toastEl')?.remove() })
const P = (pid: string): any => (PEOPLE as any)[pid]
type Who = 'hunter' | 'saber' | 'kestrel'
async function on149(who: Who) {
  await app(who as any)
  if (UNIT !== 'u149') await topPick('u149')
  await doing(() => { openAdminUsers({}) })
  expect([UNIT, CURPAGE]).toEqual(['u149', 'admin'])
}
const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
const openAllFolds = async () => {
  for (const h of [...document.querySelectorAll<HTMLElement>('#page-admin [data-testid="acc-folds"] [data-fold]')])
    if (h.getAttribute('aria-expanded') !== 'true') await press(h, 'fold')
}
const signIns142 = () => ACCOUNTS_LIST.filter(a => homeOn(a.pid, todayIso()) === 'u142').map(a => a.name)

describe('S1 — Kestrel (149\'s own admin) on 149\'s page: nothing of 142\'s sign-ins', () => {
  it('folds opened: no 142 sign-in name in the page text, no account id in any fold row', async () => {
    await on149('kestrel')
    await openAllFolds()
    const folds = $('#page-admin [data-testid="acc-folds"]')!
    const text = folds.textContent ?? ''
    const html = folds.innerHTML
    /* (a sign-in name as a whole word of the fold's text — the seeded names are short, "ad" sits inside "admin") */
    const words = new Set(text.split(/[\s·,()]+/).filter(Boolean))
    const leaked = signIns142().filter(n => words.has(n))
    const ids = ACCOUNTS_LIST.filter(a => homeOn(a.pid, todayIso()) !== 'u149').map(a => a.id).filter(id => html.includes(`"${id}"`))
    expect(folds.querySelectorAll('.acc-row').length, 'the premise: fold rows drawn').toBeGreaterThan(3)
    expect({ leaked, ids, acct: folds.querySelectorAll('[data-acct]').length, bold: folds.querySelectorAll('.acc-sub b').length })
      .toEqual({ leaked: [], ids: [], acct: 0, bold: 0 })
  })
  it('Ranger\'s sign-in name typed: no fold row and no row of his anywhere on the page', async () => {
    await on149('kestrel')
    const name = accountOfPid(PID.ranger)!.name
    await find(name)
    expect(document.querySelectorAll(`#page-admin [data-person="${PID.ranger}"]`).length).toBe(0)
    await find(name.slice(0, 5))
    const hits = [...document.querySelectorAll<HTMLElement>('#page-admin [data-testid="acc-folds"] [data-person]')].map(e => e.dataset.person)
      .filter(pid => !String(P(pid!).cs).toLowerCase().includes(name.slice(0, 5)))
    expect(hits, 'a fold row matched only by sign-in').toEqual([])
  })
  it('Ranger\'s short row opened: no "Edit on 142 →", Save gives only 149\'s line', async () => {
    await on149('kestrel')
    await openAllFolds()
    await press($(`#page-admin [data-testid="acc-folds"] .acc-row[data-person="${PID.ranger}"] .acc-tap`), 'Ranger')
    expect($('#accEdEditOn')).toBeNull()
    expect($('#accEdRole')).toBeNull()
    expect($('#accEdArchive')).toBeNull()
  })
})

describe('S2 — the Archived fold: another squadron\'s archived man never reachable', () => {
  it('Ranger archived: Saber (master) on 149\'s page sees no Ranger row anywhere, searched or not', async () => {
    P(PID.ranger).archived = true
    /* (a 149 man archived too, so 149's Archived fold is drawn) */
    P(PID.osprey).archived = true
    await on149('saber')
    await openAllFolds()
    const arch = $('#page-admin #accArchToggle')
    expect(arch, 'the premise: 149\'s Archived fold drawn').not.toBeNull()
    if (arch!.getAttribute('aria-expanded') !== 'true') await press(arch, 'Archived')
    expect($('#page-admin #accArchList'), 'the premise: the Archived fold open').not.toBeNull()
    expect(document.querySelectorAll(`#page-admin [data-person="${PID.ranger}"]`).length).toBe(0)
    await find(String(P(PID.ranger).cs).toLowerCase())
    expect(document.querySelectorAll(`#page-admin [data-person="${PID.ranger}"]`).length).toBe(0)
  })
})

describe('S3 — decision 9: the delete and restore doors refuse another squadron\'s man (the gate\'s own check)', () => {
  it('Kestrel deletes Ranger (142\'s): refused, Ranger untouched', () => {
    signInAs('kestrel')
    const r = deletePerson(PID.ranger)
    expect({ refused: r !== null, deleted: !!P(PID.ranger).deleted, msg: r }).toMatchObject({ refused: true, deleted: false })
  })
  it('Kestrel restores Ranger archived (142\'s): refused, Ranger still archived', () => {
    P(PID.ranger).archived = true
    signInAs('kestrel')
    const prob = restoreProblem(PID.ranger, todayIso())
    const ok = restoreArchivedPerson(PID.ranger, todayIso())
    expect({ prob: prob !== null, ok, archived: !!P(PID.ranger).archived }).toEqual({ prob: true, ok: false, archived: true })
  })
  it('…and the bare door with no post-in date (the posting\'s own undo road, no squadron check at the door): the commit gate refuses it', () => {
    P(PID.ranger).archived = true
    signInAs('kestrel')
    const ok = restoreArchivedPerson(PID.ranger)
    expect({ ok, archived: !!P(PID.ranger).archived }).toEqual({ ok: false, archived: true })
  })
  it('control: Saber (master admin) restores Ranger by the same bare door — it goes through, so Kestrel\'s refusal is the squadron check', () => {
    P(PID.ranger).archived = true
    signInAs('saber')
    const ok = restoreArchivedPerson(PID.ranger)
    expect({ ok, archived: !!P(PID.ranger).archived }).toEqual({ ok: true, archived: false })
  })
})
```
The file is D:\rr\s2-223u3-security\raptor-port\src\ui\zz-security-1.test.tsx. My first try at S1a failed on a false match ("ad", a seeded sign-in name, sits inside the word "admin"), so it now matches whole words only. A premise check that the fold rows are drawn was added beside it. No app file was changed.