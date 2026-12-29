// @vitest-environment jsdom
/* FABLE F2 — the master mark's door lets through what the last-admin gate refuses (the B3 shape; Piece C).
   150 is new, Hunter its only admin (his Plan). Saber makes Hunter a master admin. The one rule never counts a master
   admin as a Plan holder (lastadmin.ts), so the gate refuses the step as leaving 150 with no admin — but setMaster never
   asks the lock, so the screen says "That did not save". RED while the door does not say the lock's words.
   TURNED 28 Dec 26 (his D4720 — his ruling — ask him before changing): Hunter's Plan never makes him 150's last admin, so
   the mark is given; the door and the gate are asked together where the mark coming OFF leaves a squadron none. */
import { describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, on, ACCT, PID } from '../test-support/msq-world'
import { setMaster, levelIn, accountById, accountsLoad } from './accounts'
import { addUnit, setHome, unitsLoad, todayIso } from './units'

useMsqWorld()
describe('F2 — Saber makes Hunter, the only admin of 150 (by Plan), a master admin', () => {
  it('the mark is given, an active account, and his Plan goes with it', () => {
    signInAs('saber')
    const u = addUnit('150', 'p1', ACCT.hunter).id!
    expect(accountById(ACCT.hunter)!.on, 'he can sign in').toBe(true)
    expect(setMaster(ACCT.hunter, true)).toEqual({ ok: true })
    expect(accountById(ACCT.hunter)!.master).toBe(true)
    unitsLoad()
    expect(levelIn(ACCT.hunter, u, todayIso()), 'he plans 150 as a master admin').toBe('admin')
  })
  it("the door and the gate agree where it does bite: Hunter, a master admin now 150's man and its only admin, the mark taken off — the lock's own words, never \"That did not save\"", () => {
    signInAs('saber')
    const u = addUnit('150', 'p1', ACCT.hunter).id!
    expect(setMaster(ACCT.hunter, true)).toEqual({ ok: true })
    expect(setHome(PID.hunter, u)).toMatchObject({ ok: true })
    on(16); unitsLoad(); accountsLoad()
    expect(setMaster(ACCT.hunter, false)).toEqual({ ok: false, message: "Hunter is 150's last admin. Make another admin of 150 first." })
    expect(accountById(ACCT.hunter)!.master, 'nothing saved').toBe(true)
  })
  it('(control) with no squadron resting on his Plan, the mark is given', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true)).toEqual({ ok: true })
  })
})
