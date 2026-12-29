// @vitest-environment jsdom
/* THE NOTE WHERE A SAVE LEAVES NOBODY BUT A MASTER ADMIN ABLE TO PLAN A SQUADRON (state/planlost.ts), and the one Undo and
   Redo that say it (state/undo-wire.ts). Admin → Users' presses: ui/planlost-note.test.tsx.
   Every test here holds his D4720 (28 Dec 26) — his ruling — ask him before changing. The words: "Version 2" of
   docs/superpowers/briefs/2026-12-28-plan-not-last-admin-drawing.md.
   The world: Wed 15 Jul 26, 142 and 149; Saber — master admin, home 142; Hunter — 142's admin; Kestrel — 149's admin;
   Osprey — 149's member; and 150, 151, 152 as each test makes them, with no admin of their own. */
import { describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, on, PID, ACCT } from '../test-support/msq-world'
import { rawEnter, rawRole } from '../test-support/raw-entry'
import { accountById, accountByName, accountsLoad, addPersonAndAccount, levelIn, saveAccess, updateAccount } from './accounts'
import { addUnit, removeGrant, setGrant, todayIso, unitsLoad } from './units'
import { planLost, planLostWords, plansNow, withPlanLost } from './planlost'
import { updatePersonField } from './quals-write'
import { undoNoteReplaced } from './undo-wire'
import { notify } from './store'
import { postOut } from '../leavewar/sync'
import { PEOPLE } from '../engine/people'
import { globalRedo, globalUndo } from '../undo/timeline'
import { clearToast, toastShowing } from '../ui/toast'

useMsqWorld()

const ok = (r: any) => { expect(r === null || r?.ok === true, 'SET-UP ' + JSON.stringify(r)).toBe(true); unitsLoad(); return r }
const make = (num: string, holder: string): string => ok(addUnit(num, 'p1', holder)).id
/* the Undo or Redo pressed: did it go, and the one note on the screen after it */
const press = (go: () => any) => { clearToast(); const r = go(); unitsLoad(); accountsLoad(); return { ok: r.ok, reason: r.reason, note: toastShowing()?.msg ?? null, kind: toastShowing()?.kind || 'plain' } }
const ASK = 'Only a master admin can plan 150 now. Ask one to make an admin of 150.'
const MAKE = 'Only a master admin can plan 150 now. Make an admin of 150 on its Admin → Users.'

describe('the words, by both readers', () => {
  const setUp = () => { signInAs('saber'); return [make('150', ACCT.hunter), make('151', ACCT.hunter), make('152', ACCT.hunter)] as const }
  it.each([
    ['anyone else', 'hunter', [ASK, 'Only a master admin can plan 150 and 151 now. Ask one to make an admin of each.', 'Only a master admin can plan 150, 151 and 152 now. Ask one to make an admin of each.']],
    ['a master admin', 'saber', [MAKE, 'Only a master admin can plan 150 and 151 now. Make an admin of each on its own Admin → Users.', 'Only a master admin can plan 150, 151 and 152 now. Make an admin of each on its own Admin → Users.']],
  ] as const)('%s: one, two and three squadrons, every one named', (_who, name, want) => {
    const [a, b, c] = setUp()
    signInAs(name)
    expect([[a], [a, b], [a, b, c]].map(planLostWords)).toEqual(want)
  })
  it('a master admin in the member view cannot make one there, so he reads "Ask one"', () => {
    const [a] = setUp()
    rawRole('main')
    expect(planLostWords([a])).toBe(ASK)
  })
  it('after a receipt: a full stop between where it ends in none, never two', () => {
    signInAs('saber')
    const u = make('150', ACCT.hunter), was = plansNow()
    expect(withPlanLost('Saved', was), 'nothing lost').toEqual({ msg: 'Saved', lost: false })
    ok(removeGrant(ACCT.hunter, u))
    expect(withPlanLost('Saved', was)).toEqual({ msg: `Saved. ${MAKE}`, lost: true })
    expect(withPlanLost('Saved.', was).msg).toBe(`Saved. ${MAKE}`)
  })
})

describe('which squadrons were lost', () => {
  it('two at once, his own squadron\'s order; one that still has a second Plan holder is not among them', () => {
    signInAs('saber')
    const c = make('152', ACCT.hunter), a = make('150', ACCT.hunter), b = make('151', ACCT.hunter)
    ok(setGrant(ACCT.kestrel, b, 'admin', PID.kestrel))
    const was = plansNow()
    ok(updateAccount(ACCT.hunter, { role: 'main' }))
    expect(planLost(was)).toEqual([a, c])
  })
  it('a second Plan holder whose sign-in is suspended does not count: lost', () => {
    signInAs('saber')
    const u = make('150', ACCT.hunter)
    ok(setGrant(ACCT.kestrel, u, 'admin', PID.kestrel))
    expect(addPersonAndAccount('rex', { cs: 'Rex', ini: 'RX', seat: 'FCP', cat: 'C' }, 'admin', undefined, 'u149')).toBeNull()
    ok(updateAccount(ACCT.kestrel, { on: false }))
    const was = plansNow()
    ok(removeGrant(ACCT.hunter, u))
    expect(planLost(was)).toEqual([u])
  })
  it('its Plan holder made a master admin has lost it nothing: none', () => {
    signInAs('saber')
    make('150', ACCT.hunter)
    const was = plansNow()
    ok(saveAccess(ACCT.hunter, { role: 'admin', master: true }))
    expect(accountById(ACCT.hunter)!.master).toBe(true)
    expect(planLost(was)).toEqual([])
  })
  it('one that nobody could plan before is not lost again; one made since is not read', () => {
    signInAs('saber')
    const u = make('150', ACCT.hunter)
    ok(removeGrant(ACCT.hunter, u))
    const was = plansNow()
    ok(removeGrant(ACCT.kestrel, make('151', ACCT.kestrel)))
    expect(planLost(was)).toEqual([])
  })
})

describe('Undo and Redo', () => {
  it('Undo of Plan given: the receipt, the two sentences, in amber', () => {
    signInAs('saber')
    const u = make('150', ACCT.hunter)
    ok(removeGrant(ACCT.hunter, u))
    ok(saveAccess(ACCT.hunter, { grants: { [u]: 'plan' } }))
    expect(press(globalUndo)).toEqual({ ok: true, reason: undefined, note: `Undid: Plan of 150 given · Hunter. ${MAKE}`, kind: 'warn' })
    expect(levelIn(ACCT.hunter, u, todayIso())).toBeNull()
  })
  it('Redo of a suspension, read by one who cannot make an admin of 150', () => {
    signInAs('saber')
    make('150', ACCT.hunter)
    ok(updateAccount(ACCT.ranger, { role: 'admin' }))
    signInAs('ranger')
    ok(updateAccount(ACCT.hunter, { on: false }))
    const back = press(globalUndo)
    expect([back.ok, back.kind], 'the Undo gives 150 its Plan holder back: the plain note').toEqual([true, 'plain'])
    expect(back.note).not.toMatch(/master admin can plan/)
    const again = press(globalRedo)
    expect(again).toMatchObject({ ok: true, kind: 'warn' })
    expect(again.note).toBe(`${again.note!.split('. ')[0]}. ${ASK}`)
    expect(again.note).toMatch(/^Redid: /)
  })
  it('a window\'s own sentence still joins the same note, and it stays amber', () => {
    signInAs('saber')
    const u = make('150', ACCT.hunter)
    ok(removeGrant(ACCT.hunter, u)); ok(saveAccess(ACCT.hunter, { grants: { [u]: 'plan' } }))
    press(globalUndo)
    undoNoteReplaced(['The remark you typed was replaced.'])
    expect(toastShowing()).toEqual({ msg: `Undid: Plan of 150 given · Hunter. ${MAKE} The remark you typed was replaced.`, kind: 'warn' })
  })
  it('Undo of "+ New squadron": 150 goes with its Plan, nothing said of planning it', () => {
    signInAs('saber')
    make('150', ACCT.hunter)
    expect(press(globalUndo)).toMatchObject({ ok: true, note: 'Undid: adding 150', kind: 'plain' })
  })
  it('a refused Undo says only its refusal, and the next good press does not speak from what it read', () => {
    signInAs('saber')
    const u = make('150', ACCT.hunter), lost = make('151', ACCT.kestrel)
    expect(addPersonAndAccount('mako', { cs: 'Mako', ini: 'MK', seat: 'FCP', cat: 'C' }, 'main', undefined, u)).toBeNull(); unitsLoad()
    ok(saveAccess(accountByName('mako')!.id, { role: 'admin' }))
    const no = press(globalUndo)
    expect(no.ok, 'Mako is 150\'s first admin of its own').toBe(false)
    expect(no.reason).toMatch(/^Mako is 150.s last admin\. Make another admin of 150 first\./)
    expect(no.reason).not.toMatch(/can plan/)
    /* 151 loses its one Plan by somebody else's save meanwhile, and Saber then makes and undoes a change of his own */
    signInAs('saber')
    ok(removeGrant(ACCT.kestrel, lost))
    expect(updatePersonField(PID.osprey, { callsign: 'Quillon' } as any)).toBeNull()
    const good = press(globalUndo)
    expect(good, good.reason).toMatchObject({ ok: true, kind: 'plain' })
    expect(good.note).not.toMatch(/can plan/)
  })
  it('an Undo that frees a waiting posting, which ends 150\'s only Plan: the note says so, once', () => {
    /* on 149's page: Kestrel holds the only Plan of 150, his Overseas Sqn posting set for Thu 16 Jul. Osprey, 149's other admin, suspended on the 15th, it waits
       on the 16th; the suspension undone, it runs */
    signInAs('saber')
    const u = make('150', ACCT.kestrel)
    rawEnter('u149')
    expect(postOut(PID.kestrel, '2026-07-16', 'overseas'), 'SET-UP the posting').toBe(true)
    ok(updateAccount(ACCT.osprey, { role: 'admin' }))
    ok(updateAccount(ACCT.osprey, { on: false }))
    on(16); unitsLoad(); notify()
    expect(!!(PEOPLE as any)[PID.kestrel].archived, 'it waits').toBe(false)
    const r = press(globalUndo)
    expect(!!(PEOPLE as any)[PID.kestrel].archived, 'it ran').toBe(true)
    expect(levelIn(ACCT.kestrel, u, todayIso())).toBeNull()
    expect(r).toMatchObject({ ok: true, kind: 'warn' })
    expect(r.note!.endsWith(`. ${MAKE}`), r.note!).toBe(true)
    expect(r.note!.split('Only a master admin').length - 1, 'said once').toBe(1)
  })
})
