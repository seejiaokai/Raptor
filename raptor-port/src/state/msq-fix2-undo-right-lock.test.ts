// @vitest-environment jsdom
/* fable2 — the Undo of a right GIVEN is a right taken away. TURNED 28 Dec 26 (his D4720 — his ruling — ask him before
   changing): 150 has no admin of its own, so neither the Undo nor the Redo that ends its last Plan is refused; each used
   to answer "Kestrel is 150's last admin." and "Hunter is 150's last admin." */
import { describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, PID, ACCT, on } from '../test-support/msq-world'
import { updateAccount, levelIn, accountsLoad, saveAccess } from './accounts'
import { addUnit, setGrant, removeGrant, setHome, unitRows, unitsLoad, todayIso } from './units'
import { archivePerson } from '../leavewar/sync'
import { globalUndo, globalRedo } from '../undo/timeline'
import { WHOM, act, redoOver } from '../test-support/by-whom'

useMsqWorld()

describe('fable2 — Undo and Redo ending the last Plan of a squadron with no admin of its own', () => {
  it('Saber gives Kestrel Plan of 150, archives Hunter (its first admin), presses Undo', () => {
    signInAs('saber')
    /* an older step of his, to see whether the list is jammed behind the refused one */
    expect(updateAccount(ACCT.ranger, { on: false })).toBeNull()
    const r = addUnit('150', 'p1', ACCT.hunter)
    expect(r.ok, JSON.stringify(r)).toBe(true)
    const u = r.id!
    expect(setGrant(ACCT.kestrel, u, 'admin', PID.kestrel).ok).toBe(true)
    const arch = archivePerson(PID.hunter)
    expect(arch.bad, JSON.stringify(arch)).toBeNull()
    unitsLoad(); accountsLoad()
    expect(levelIn(ACCT.kestrel, u, todayIso())).toBe('admin')
    const und1 = globalUndo() as any
    unitsLoad()
    expect({ ok: und1.ok, reason: und1.reason }, 'it goes through').toMatchObject({ ok: true })
    expect(levelIn(ACCT.kestrel, u, todayIso()), "Kestrel's Plan taken back").toBeNull()
  })
  it.each(WHOM)('Redo of a removal that has since become the last goes through: Saber removes Hunter’s Plan (Kestrel holds one), Undo, Kestrel’s taken off %s, Redo; or his own change has ended it (D4590)', who => {
    /* (Osprey a second master admin: only 150's own, or a master, may end a Plan of 150) */
    signInAs('saber'); expect(saveAccess(ACCT.osprey, { role: 'admin', master: true })).toBeNull(); signInAs('saber')
    const r = addUnit('150', 'p1', ACCT.hunter)
    const u = r.id!
    expect(setGrant(ACCT.kestrel, u, 'admin', PID.kestrel).ok).toBe(true)
    expect(removeGrant(ACCT.hunter, u).ok).toBe(true)
    expect((globalUndo() as any).ok).toBe(true)
    unitsLoad()
    /* Kestrel's Plan taken (Hunter holds one again) — on another record */
    act(who, () => { const g = removeGrant(ACCT.kestrel, u); expect(g.ok, JSON.stringify(g)).toBe(true) }, 'osprey')
    if (redoOver(who)) return expect(levelIn(ACCT.hunter, u, todayIso())).toBe('admin')
    const red = globalRedo() as any
    unitsLoad()
    expect({ ok: red.ok, reason: red.reason }, 'it goes through').toMatchObject({ ok: true })
    expect(levelIn(ACCT.hunter, u, todayIso())).toBeNull()
  })
})
