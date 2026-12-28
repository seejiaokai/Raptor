// @vitest-environment jsdom
/* PIECE C AT EVERY DOOR (the reshape plan §5.2, §5.4): the one words table, and every door that can take a squadron's
   last admin away saying the lock in it — Suspend, Demote, Archive, Delete, the Undo of an account step, the removal and
   lowering of a right, "+ New squadron", a move of squadron, a re-link and a posting; and the commit gate holding the
   same for the new commands it now judges (a right, a squadron) when written past the door. The world: Wed 15 Jul 26,
   the seeded sign-ins (test-support/msq-world.ts).
   TURNED 28 Dec 26 (his D4720 — his ruling — ask him before changing): a squadron is protected from its first admin of
   its own, and one who only holds Plan of it never counts. Until then Hunter's Plan of 150 made him its last admin and
   every door here refused; now each lets it through, and refuses for Mako, 150's own admin, though Hunter holds Plan. */
import { describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, PID, ACCT } from '../test-support/msq-world'
import { updateAccount, deleteAccountProblem, lastAdminIfGone, accountsRestoreProblem, ACCOUNTS_LIST, accountOfPid, levelIn, saveAccess, addPersonAndAccount, accountByName } from './accounts'
import { addUnit, removeGrant, setGrant, setHome, unitRows, unitsLoad, todayIso } from './units'
import { GRANT_PFX, UNIT_PFX, UNITPLACE_PFX } from './units-model'
import { archiveProblem, poHeldReason } from '../leavewar/sync'
import { commitSettingsIntent } from './people-settings-commit'
import { accessWas, tellAccess } from './acctlines'
import { store } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { globalUndo, globalRedo } from '../undo/timeline'
import { rosterToday } from '../engine/roster'

useMsqWorld()

/* 150 made by the master, Hunter given Plan of it — it has no admin of its own */
function plan150(): string {
  signInAs('saber')
  const r = addUnit('150', 'p1', ACCT.hunter)
  expect(r.ok, JSON.stringify(r)).toBe(true)
  return r.id!
}
/* …and 150 with one of its own: Mako, added there as an admin, Hunter still holding Plan */
function own150(): { u: string; mako: string; pid: string } {
  const u = plan150()
  expect(addPersonAndAccount('mako', { cs: 'Mako', ini: 'MK', seat: 'FCP', cat: 'C' }, 'admin', undefined, u)).toBeNull()
  unitsLoad()
  const a = accountByName('mako')!
  expect(levelIn(a.id, u, rosterToday()), 'Mako is 150\'s own admin').toBe('admin')
  return { u, mako: a.id, pid: String(a.pid) }
}
/* …and the day after, Mako gone to 149 and Hunter come in: his Plan from "+ New squadron" is what makes him its admin then */
function handover(): { u: string } {
  const { u, pid } = own150()
  expect(setHome(PID.hunter, u)).toMatchObject({ ok: true })
  expect(setHome(pid, 'u149')).toMatchObject({ ok: true })
  unitsLoad()
  return { u }
}
const MAKO_150 = "Mako is 150's last admin. Make another admin of 150 first."
const HANDOVER = "Hunter is 150's last admin from Thu 16 Jul, when Mako moves to 149. Make another admin of 150 first."
const OTHER_MAN = () => Object.keys(PEOPLE).find(pid => {
  const p = (PEOPLE as any)[pid]
  return p && !p.special && !p.archived && !p.deleted && !accountOfPid(pid) && pid !== PID.hunter
})!

describe('the words table', () => {
  it('today — "Kestrel is 149\'s last admin. Make another admin of 149 first."', () => {
    signInAs('saber')
    expect(updateAccount(ACCT.kestrel, { on: false })).toBe("Kestrel is 149's last admin. Make another admin of 149 first.")
  })
  it('a later date — the approved drawing\'s words, with the day and the move that makes it', () => {
    signInAs('saber')
    expect(updateAccount(ACCT.osprey, { role: 'admin' })).toBeNull()
    expect(setHome(PID.osprey, 'u142').ok).toBe(true)
    expect(updateAccount(ACCT.kestrel, { on: false }))
      .toBe("Kestrel is 149's last admin from Thu 16 Jul, when Osprey moves to 142. Make another admin of 149 first.")
  })
  it("to one who cannot make an admin there (his D2806): Hunter, holding Plan of 149, suspending Kestrel, its only admin", () => {
    signInAs('saber')
    expect(setGrant(ACCT.hunter, 'u149', 'admin', PID.hunter).ok).toBe(true)
    signInAs('hunter')
    expect(updateAccount(ACCT.kestrel, { on: false })).toBe("Kestrel is 149's last admin. Only 149's own admins or a master admin can make another.")
    expect(ACCOUNTS_LIST.find(a => a.id === ACCT.kestrel)!.on, 'nothing saved').toBe(true)
  })
  it("the same where 150 has no admin of its own: Ranger, 142's admin, suspends Hunter, who holds its only Plan — saved, nothing said (D4720; it read \"Only a master admin can make another.\", D2816)", () => {
    plan150()
    expect(updateAccount(ACCT.ranger, { role: 'admin' })).toBeNull()
    signInAs('ranger')
    expect(updateAccount(ACCT.hunter, { on: false })).toBeNull()
    expect(ACCOUNTS_LIST.find(a => a.id === ACCT.hunter)!.on).toBe(false)
  })
})

describe('no door says the lock for Hunter, who only holds Plan of 150 (D4720 — his ruling — ask him before changing)', () => {
  it('Suspend', () => { plan150(); expect(updateAccount(ACCT.hunter, { on: false })).toBeNull() })
  it('made a member (his Plan goes with it — R7)', () => {
    const u = plan150()
    expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull(); unitsLoad()
    expect(levelIn(ACCT.hunter, u, rosterToday())).toBeNull()
  })
  it('Archive', () => { plan150(); expect(archiveProblem(PID.hunter)).toBeNull() })
  it('Delete', () => { plan150(); expect(deleteAccountProblem(PID.hunter)).toBeNull() })
  it('his Plan taken away', () => {
    const u = plan150()
    expect(removeGrant(ACCT.hunter, u)).toMatchObject({ ok: true }); unitsLoad()
    expect(levelIn(ACCT.hunter, u, rosterToday())).toBeNull()
  })
  it('his Plan lowered to View', () => {
    const u = plan150()
    expect(setGrant(ACCT.hunter, u, 'view', PID.hunter)).toMatchObject({ ok: true }); unitsLoad()
    expect(levelIn(ACCT.hunter, u, rosterToday())).toBe('view')
  })
  it('his sign-in re-linked to another man (every right dropped with the link — guardrail 1)', () => {
    plan150()
    expect(OTHER_MAN(), 'a man with no sign-in to link it to').toBeTruthy()
    expect(updateAccount(ACCT.hunter, { pid: OTHER_MAN() })).toBeNull()
  })
  it('a posting (Overseas Sqn) does not wait', () => {
    plan150()
    expect(lastAdminIfGone(PID.hunter)).toBeNull()
    expect(poHeldReason(PID.hunter, 'overseas')).toBeNull()
  })
  it('the Undo of an account step (the restore leaving his sign-in off)', () => {
    plan150()
    const list = ACCOUNTS_LIST.map(a => (a.id === ACCT.hunter ? { ...a, on: false } : a))
    expect(accountsRestoreProblem(list, null, PEOPLE as any)).toBeNull()
  })
})

describe("every door says the lock — Mako, 150's one admin of its own, Hunter's Plan never counting (D4720 — his ruling — ask him before changing)", () => {
  it('Suspend', () => { const { mako } = own150(); expect(updateAccount(mako, { on: false })).toBe(MAKO_150) })
  it('made a member', () => { const { mako } = own150(); expect(updateAccount(mako, { role: 'main' })).toBe(MAKO_150); expect(saveAccess(mako, { role: 'main' })).toBe(MAKO_150) })
  it('Archive', () => { const { pid } = own150(); expect(archiveProblem(pid)).toBe(MAKO_150) })
  it('Delete', () => { const { pid } = own150(); expect(deleteAccountProblem(pid)).toBe(MAKO_150) })
  it('his sign-in re-linked to a man of another squadron', () => { const { mako } = own150(); expect(updateAccount(mako, { pid: OTHER_MAN() })).toBe(MAKO_150) })
  it('his move away', () => { const { pid } = own150(); expect(setHome(pid, 'u149')).toEqual({ ok: false, message: MAKO_150 }) })
  it('a posting (Overseas Sqn) waits, in its own words', () => {
    const { pid } = own150()
    expect(lastAdminIfGone(pid)).toBe(MAKO_150)
    expect(poHeldReason(pid, 'overseas')).toBe("Mako is 150's last admin. The posting waits until 150 has another admin.")
  })
  it('the Undo of an account step (the restore leaving his sign-in off)', () => {
    const { mako } = own150()
    const list = ACCOUNTS_LIST.map(a => (a.id === mako ? { ...a, on: false } : a))
    expect(accountsRestoreProblem(list, null, PEOPLE as any)).toBe(MAKO_150)
  })
  it('a first admin made by mistake: his Undo is refused as any other (the reading told with D4720)', () => {
    const u = plan150()
    expect(addPersonAndAccount('mako', { cs: 'Mako', ini: 'MK', seat: 'FCP', cat: 'C' }, 'main', undefined, u)).toBeNull(); unitsLoad()
    const mako = accountByName('mako')!.id
    expect(saveAccess(mako, { role: 'admin' })).toBeNull()
    const und = globalUndo() as any
    expect(und.ok).toBe(false)
    expect(und.reason).toMatch(/Mako is 150.s last admin\. Make another admin of 150 first\./)
    expect(levelIn(mako, u, rosterToday())).toBe('admin')
  })
  it("Hunter's Plan taken away is not: it never counted", () => {
    const { u } = own150()
    expect(removeGrant(ACCT.hunter, u)).toMatchObject({ ok: true })
  })
  it("the Plan taken before its holder moves in: from Thu 16 Jul Hunter, 150's Plan holder, is its only admin — taken, lowered, or both by the one Save: refused, dated", () => {
    const { u } = handover()
    expect(removeGrant(ACCT.hunter, u), 'taken').toEqual({ ok: false, message: HANDOVER })
    expect(setGrant(ACCT.hunter, u, 'view', PID.hunter), 'lowered').toEqual({ ok: false, message: HANDOVER })
    expect(saveAccess(ACCT.hunter, { grants: { [u]: 'none' } }), "Admin → Users' Save").toBe(HANDOVER)
    unitsLoad()
    expect(levelIn(ACCT.hunter, u, rosterToday())).toBe('admin')
    expect(levelIn(ACCT.hunter, u, '2026-07-16')).toBe('admin')
  })
})

describe('the other doors', () => {
  it('"+ New squadron" with nobody picked to give Plan to (the words: his D4720 — his ruling, ask him before changing)', () => {
    signInAs('saber')
    expect(addUnit('150', 'p1')).toEqual({ ok: false, message: 'Pick an admin to give Plan to.' })
  })
  it("a move of squadron — Kestrel, 149's only admin, to 142", () => {
    signInAs('saber')
    expect(setHome(PID.kestrel, 'u142')).toEqual({ ok: false, message: "Kestrel is 149's last admin. Make another admin of 149 first." })
  })
})

describe('the Undo and Redo of "+ New squadron" and its first admin\'s right (§5.4)', () => {
  it('its Undo takes the squadron and his Plan away (a squadron removed whole is not judged); its Redo puts both back', () => {
    const u = plan150()
    const und = globalUndo() as any
    expect(und.ok, JSON.stringify(und)).toBe(true)
    unitsLoad()
    expect(unitRows().units.some(x => x.id === u), 'the squadron gone').toBe(false)
    expect(unitRows().grants.some(g => g.unit === u), 'his Plan gone with it').toBe(false)
    const red = globalRedo() as any
    expect(red.ok, JSON.stringify(red)).toBe(true)
    unitsLoad()
    expect(unitRows().units.some(x => x.id === u), 'the squadron back').toBe(true)
    expect(levelIn(ACCT.hunter, u, rosterToday()), 'its first admin back').toBe('admin')
  })
})

describe('the gate holds it past the door — the commands it now judges', () => {
  /* (TURNED with D4720 — his ruling — ask him before changing: these two hand-made writes are still refused, but no longer
     as leaving 150 no admin — for what each lacks; the same writes made whole pass, and are refused again only where the
     Plan is what makes 150's admin of a later day) */
  const take = (id: string, tell: boolean) => commitSettingsIntent('grant.remove', null, txn => {
    const was = accessWas(); store.set(GRANT_PFX + id, null); unitsLoad(); if (tell) tellAccess(txn, was)
  }) as any
  const lower = (g: any, whole: boolean) => commitSettingsIntent('grant.set', null, txn => {
    const was = accessWas()
    store.set(GRANT_PFX + g.id, whole ? { id: g.id, account: g.account, unit: g.unit, level: 'view', from: todayIso() } : { ...g, level: 'view', from: todayIso() })
    unitsLoad(); if (whole) tellAccess(txn, was)
  }) as any
  const hunters = (u: string) => unitRows().grants.find(x => x.unit === u && x.account === ACCT.hunter)!
  it("150's only Plan removed by a write past removeGrant that tells nobody: refused, the Plan kept", () => {
    const u = plan150()
    expect(take(hunters(u).id, false).ok).toBe(false)
    unitsLoad()
    expect(levelIn(ACCT.hunter, u, rosterToday())).toBe('admin')
  })
  it("…its bell lines written with it: saved (D4720)", () => {
    const u = plan150()
    const r = take(hunters(u).id, true)
    expect(r.ok, JSON.stringify(r)).toBe(true)
    unitsLoad()
    expect(levelIn(ACCT.hunter, u, rosterToday())).toBeNull()
  })
  it("150's only Plan lowered to View past setGrant, the first-Plan mark left on the View: refused", () => {
    const u = plan150()
    expect(lower(hunters(u), false).ok).toBe(false)
    unitsLoad()
    expect(levelIn(ACCT.hunter, u, rosterToday())).toBe('admin')
  })
  it("…written as setGrant writes it: saved (D4720)", () => {
    const u = plan150()
    const r = lower(hunters(u), true)
    expect(r.ok, JSON.stringify(r)).toBe(true)
    unitsLoad()
    expect(levelIn(ACCT.hunter, u, rosterToday())).toBe('view')
  })
  it("the same two whole writes where Hunter's Plan makes 150's only admin of Thu 16 Jul: refused by the lock", () => {
    const { u } = handover()
    for (const [what, r] of [['taken', take(hunters(u).id, true)], ['lowered', (unitsLoad(), lower(hunters(u), true))]] as const) {
      expect(r.ok, what).toBe(false)
      expect(JSON.stringify(r), what).toMatch(/left with no admin of its own who can sign in \(on 2026-07-16\)/)
      unitsLoad()
      expect(levelIn(ACCT.hunter, u, '2026-07-16'), what).toBe('admin')
    }
  })
  it('a squadron made with no admin, past addUnit: refused', () => {
    signInAs('saber')
    /* (its starting slot written, a free one — a new squadron's row with none is refused for that alone since chat A282's
       fix round 1, the Opus reader's finding 2; this test is about the missing admin) */
    const r = commitSettingsIntent('unit.add', null, () => {
      store.set(UNIT_PFX + 'ux1', { id: 'ux1', num: '151', kind: 'sqn', slot: 3 })
      store.set(UNITPLACE_PFX + 'upx1', { id: 'upx1', unit: 'ux1', place: 'p1', from: todayIso() })
    }) as any
    expect(r.ok).toBe(false)
    unitsLoad()
    expect(unitRows().units.some(u => u.id === 'ux1')).toBe(false)
  })
  it('(control) the same squadron with somebody given Plan of it, past addUnit: saved', () => {
    signInAs('saber')
    const r = commitSettingsIntent('unit.add', null, () => {
      /* (with its starting slot, as every new squadron's row now must be — fix round 1 of chat A282) */
      store.set(UNIT_PFX + 'ux2', { id: 'ux2', num: '152', kind: 'sqn', slot: 3 })
      store.set(UNITPLACE_PFX + 'upx2', { id: 'upx2', unit: 'ux2', place: 'p1', from: todayIso() })
      /* (its moment — batch 1's second half, §16 D1′: a Plan is dated now as well as today) */
      store.set(GRANT_PFX + 'gx2', { id: 'gx2', account: ACCT.hunter, unit: 'ux2', level: 'admin', from: todayIso(), fromAt: Date.now() })
    }) as any
    expect(r.ok, JSON.stringify(r)).toBe(true)
  })
})
