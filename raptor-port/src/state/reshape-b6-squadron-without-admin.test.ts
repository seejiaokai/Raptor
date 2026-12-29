// @vitest-environment jsdom
/* B6 (Opus B3): a squadron can start with no admin, and its first admin can be taken away, leaving it with none.
   D2191: "A master admin makes squadrons, names each new squadron's first admin". D2184 Q10: a step that would leave a
   squadron with no admin is refused at once — "and so is any later step that would cause it, such as removing another
   admin". Plan O2 / §3.4: "a squadron is never left with no admin". The new squadron's first admin is only a GRANT admin
   (units.ts addUnit), and every lock counts only admins at home there.
   Copied word for word from docs/superpowers/briefs/2026-11-20-multi-sqn-b1-repro/b-b06-squadron-without-admin.test.ts.txt
   — only the harness changed (test-support/msq-world.ts, the same world). Red on the core before Piece C, green after.
   ONE CASE TURNED 28 Dec 26 (his D4720): a squadron must still be MADE with somebody to plan it, but until it has an
   admin of its own the last Plan of it may be taken away. */
import { describe, expect, it } from 'vitest'
import { useMsqWorld as useWorld, signInAs } from '../test-support/msq-world'
import { addUnit, removeGrant, unitRows } from '../state/units'
import { ACCOUNTS_LIST, levelIn, isMasterAccount } from '../state/accounts'
import { rosterToday } from '../engine/roster'

useWorld()

/* the non-master accounts that are an admin of the unit today, however (home role or a grant) */
const adminsOf = (unit: string) => ACCOUNTS_LIST.filter(a => !isMasterAccount(a.id) && a.on && levelIn(a.id, unit, rosterToday()) === 'admin').map(a => a.id)

describe('B6 — a squadron is never made with no admin', () => {
  it('"+ New squadron" with nobody picked to give Plan to is refused', () => {
    signInAs('ad', 'a')
    const r = addUnit('150', 'p1')
    expect(r.ok, 'a squadron made with no admin').toBe(false)
  })
  /* (D4720 — his ruling — ask him before changing: it was refused, Hunter counting as 151's last admin) */
  it("the master takes away the new squadron's only Plan (Hunter's, of 151, which has no admin of its own yet): it goes through", () => {
    signInAs('ad', 'a')
    const r = addUnit('151', 'p1', 'acad2')
    expect(r.ok).toBe(true)
    expect(adminsOf(r.id!)).toEqual(['acad2'])
    expect(removeGrant('acad2', r.id!)).toMatchObject({ ok: true })
    expect(adminsOf(r.id!), 'nobody but a master admin plans 151 now').toEqual([])
  })
  it("Hunter, 152's only admin, takes his own right away: refused", () => {
    signInAs('ad', 'a')
    const r = addUnit('152', 'p1', 'acad2')
    expect(r.ok).toBe(true)
    signInAs('ad2', 'a2')
    const rm = removeGrant('acad2', r.id!)
    expect(rm.ok, '152 left with no admin').toBe(false)
    expect(unitRows().grants.some(g => g.unit === r.id && g.account === 'acad2')).toBe(true)
  })
})
