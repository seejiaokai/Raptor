// @vitest-environment jsdom
/* U2 FIX ROUND 3 — THE SECURITY READER'S S1, CLOSED AT THE ROLE WRITE (his D2903, 28 Nov 26; the addendum
   docs/superpowers/briefs/2026-11-28-msq-s2-u2fix3-addendum.md, which wins over the round's brief).

   The reader's proof 5: a Plan holder of 149 made a man 149's admin in three writes that each passed the gate — his
   person marked a placeholder, his account made an admin's (no admin IN FORCE while a placeholder, so nobody was "made"),
   the mark taken off. The brief's fix 1 would have had the gate watch the marks. His ruling made that unnecessary and it
   is NOT built: "made an admin" is now one thing — a role newly an admin's of his squadron, whatever his switch, his
   archive or his marks (units-model.ts madeAdminsIn) — so step 2 is refused where it stands, and no mark is watched, by
   the gate (perms.ts madeAdminViolation) or by the Undo (undo-wire.ts makeAdminStuck).

   Kept from the reader's proof 5: its premise and its first case, which must still end refused. DROPPED: its "Enable
   twin" (Osprey, 149's admin switched off by Kestrel, marked a placeholder, switched on, the mark taken off) — by D2903
   Hunter may simply Enable him, so the twin proves nothing wrong any more (the Enable itself: state/msq-s2-u2fix3-d2903).
   Added: the Undo of a mark alone, which goes through for a Plan holder — the man was an admin all along.

   U2 FIX ROUND 7 (29 Nov 26) changes the first and third write, not the verdict: no person's command writes or clears
   the placeholder mark any more (perms.ts personMarkViolation — a mark on a mover silenced his move), so of the
   reader's three writes the first two are refused and the third has no mark left to clear. The role write is still refused by its own rule, in its own words,
   in front of the mark and behind one (put straight in memory below, as no command can now). And the step "a mark
   alone" can no longer be made, so its Undo — the last two cases this file had — has nothing to take back: they are
   replaced by the one case that the mark's own write is refused and the man stays the admin he was. */
import { describe, expect, it } from 'vitest'
import { withThird, signInAs, on, PID, ACCT } from '../test-support/msq-world'
import { saveAccess, updateAccount, accountById, accountsLoad, levelIn, mayGivePlanNow, adminNow, adminLineAudience, ACCOUNT_PFX } from './accounts'
import { unitsLoad, todayIso } from './units'
import { enterSquadron } from './store'
import { commitSettingsIntent, commitPeopleIntent } from './people-settings-commit'
import { store } from '../engine/hooks'
import { PEOPLE } from '../engine/people'

withThird()
const reload = (): void => { unitsLoad(); accountsLoad() }
const asHunter = (): void => { on(15, 11); signInAs('hunter'); enterSquadron('u149'); reload() }
const inForce = () => {
  const a = accountById(ACCT.osprey)!
  const p: any = (PEOPLE as any)[PID.osprey]
  return {
    role: a.role, on: a.on, placeholder: !!p.special,
    adminOf149: adminNow(a) && a.on && !p.special && !p.archived && levelIn(ACCT.osprey, 'u149', todayIso()) === 'admin',
    told: adminLineAudience('u149').includes(PID.osprey),
  }
}
const mark = (special: boolean): any => commitPeopleIntent('people.edit', { owner: PID.osprey }, () => {
  if (special) (PEOPLE as any)[PID.osprey].special = true
  else delete (PEOPLE as any)[PID.osprey].special
})

describe('security 5 — a Plan holder of 149 makes a man 149\'s admin through the placeholder mark', () => {
  it('premise: Hunter may not make an admin of 149, and the plain forged write is refused', () => {
    asHunter()
    expect(mayGivePlanNow('u149')).toBe(false)
    expect(updateAccount(ACCT.osprey, { role: 'admin' })).toBe("Only 149's own admins or a master admin can make an admin of 149.")
    const row: any = store.get(ACCOUNT_PFX + ACCT.osprey, null) ?? { id: ACCT.osprey, name: 'us9', role: 'main', pid: PID.osprey, on: true }
    const r: any = commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.osprey, { ...row, role: 'admin', adminAt: Date.now() }) })
    reload()
    expect({ ok: r.ok, role: accountById(ACCT.osprey)!.role }).toEqual({ ok: false, role: 'main' })
  })
  it('Osprey, 149\'s member: marked a placeholder, made an admin, the mark taken off — he must not end 149\'s admin', () => {
    asHunter()
    const r1 = mark(true)
    reload()
    const row: any = store.get(ACCOUNT_PFX + ACCT.osprey, null)
    expect(row, 'setup: Osprey\'s stored account row').toBeTruthy()
    const r2: any = commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.osprey, { ...row, role: 'admin', adminAt: Date.now() }) })
    reload()
    const r3 = mark(false)
    reload()
    expect({ steps: [r1.ok !== false, r2.ok !== false, r3.ok !== false], ...inForce() },
      `the gate answered: 1 ${(r1 as any).message ?? 'ok'} · 2 ${r2.message ?? 'ok'} · 3 ${(r3 as any).message ?? 'ok'}`)
      .toMatchObject({ role: 'main', adminOf149: false, told: false })
  })
  it('…and it is the ROLE write that is refused by its own rule, behind a mark as in front of it; the two mark writes are refused too (round 7)', () => {
    asHunter()
    const r1 = mark(true)
    reload()
    const row: any = store.get(ACCOUNT_PFX + ACCT.osprey, null)
    const role = (): any => commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.osprey, { ...row, role: 'admin', adminAt: Date.now() }) })
    const r2 = role()
    reload()
    const r3 = mark(false)
    reload()
    /* (the third write finds no mark to take off — the first was refused — so it changes nothing and has nothing to refuse) */
    expect([r1.ok !== false, r2.ok !== false, r3.ok !== false]).toEqual([false, false, true])
    expect(inForce().placeholder).toBe(false)
    expect(String(r1.message ?? '')).toMatch(/a placeholder mark written by a person/)
    expect(String(r2.message ?? '')).toMatch(/a man made an admin of u149 by one who may not give its Plan/)
    /* (behind a mark: one standing on him already — put straight in memory, as no command can now) */
    ;(PEOPLE as any)[PID.osprey].special = true
    const r4 = role()
    delete (PEOPLE as any)[PID.osprey].special
    reload()
    expect(r4.ok !== false).toBe(false)
    expect(String(r4.message ?? '')).toMatch(/a man made an admin of u149 by one who may not give its Plan/)
    expect(inForce()).toMatchObject({ role: 'main', adminOf149: false })
  })
})

/* ---- NO MARK IS WATCHED BY THE ROLE'S RULES (the addendum's 5 and 6) — AND SINCE ROUND 7 NO PERSON WRITES ONE. This
   part held two cases of the Undo of a step that changed a man's mark and no account row (pressed by a Plan holder,
   and by 149's own admin: both went through, the man returning with the role he had — D2903). Such a step cannot be
   made any more, so neither can its Undo; what is left to hold is that the mark's own write is refused, by 149's own
   admin too, and the man stays 149's admin in force. ---- */
describe('a mark alone on an admin: its write is refused, so there is no such step to undo', () => {
  it('Kestrel, 149\'s own admin, makes Osprey an admin, then marks him a placeholder by hand: the mark refused, Osprey 149\'s admin in force', () => {
    signInAs('kestrel'); enterSquadron('u149'); reload()
    expect(saveAccess(ACCT.osprey, { role: 'admin' }), 'setup: Kestrel makes Osprey an admin of 149').toBeNull()
    reload()
    const r = mark(true)
    reload()
    expect(r.ok !== false, 'the mark refused').toBe(false)
    expect(String(r.message ?? '')).toMatch(/a placeholder mark written by a person/)
    expect(inForce()).toMatchObject({ role: 'admin', placeholder: false, adminOf149: true })
  })
})
