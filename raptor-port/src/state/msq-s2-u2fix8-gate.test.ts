// @vitest-environment jsdom
/* U2 FIX ROUND 8 — A COMMAND'S OWN LABEL IS NOT EVIDENCE, AND NEITHER IS WHAT ONLY MEMORY HOLDS (the read of four over
   fix round 7; the host re-ran each proof on the untouched tip and each failed as its reader said). Each proof is kept
   as its reader wrote it, adapted only to this file, and each was red before the fix.

   R7-1 — THE SAVED-ROW SECOND PASS EXCUSED A RESTORE ON ITS LABEL (security S7-1, Fable 2): a hand-made command calling
   itself a restore saved a bell line, or a request, made up in memory.
   R7-2 — "EVERY LINE OWED IS THERE" EXCUSED EVERY LABEL BUT `user` (security S7-2, Opus 2): a person's own command
   labelled `projection` gave Plan, or ended a View, with no line.
   R7-3 — THE SAME CHECK PAIRED BEFORE AND AFTER BY THE SIGN-IN'S ID (Fable 1, Astra A1): a sign-in row taken away, or
   swapped for a new id, changed a man's role, Plan, View or switch with no line.
   R7-4 — A MARK HELD ONLY IN MEMORY (Opus 1): a placeholder mark set on the live roster inside a command that never
   enlisted the roster was seen by no rule — the roster's change check read the saved copy.
   R7-5 — A MANUAL SUSPENSION DRESSED AS A POSTING'S (Astra A2): a made-up posting marker made "Suspended" unsigned.
   And, the same shape, lower: the retired command type and the master mark's type check asked the label.

   The world: three squadrons (withThird — his D2630), Wed 15 Jul 26, 09:00. Hunter is 142's admin holding Plan of 149 and
   View of 150; Ranger 142's member with View of 149; Kestrel 149's own admin; Osprey 149's member; Mako 150's own admin;
   Saber the master admin (home 142). */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, moveMan, on, at, PID, ACCT, SIGN, third, type Who } from '../test-support/msq-world'
import {
  accountsLoad, signIn, sessionFor, saveAccess, levelIn, updateAccount, accountById, accountByName, accountOfPid, addAccount,
  addPersonAndAccount, stampMoments, setMaster, adminNow, ACCOUNT_PFX,
} from './accounts'
import { setSession, setMe } from './auth'
import { unitsLoad, homeOn, todayIso, unitRows, dropGrantRows, putGrantLine } from './units'
import { GRANT_PFX } from './units-model'
import { NOTICES, noticeWords } from './notices'
import { commitPeopleIntent, commitSettingsIntent, settingsStore, peopleStore, finishPeopleWrite } from './people-settings-commit'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { store } from '../engine/hooks'
import { accessWas, tellAccess, movesOwed, planMovesOwed } from './acctlines'
import { addRosterPerson } from './roster-add'
import { deriveActor } from '../command/actor'
import { commitAs } from '../command/commit'
import { onCommit } from '../command'
import type { CommitEnvelope } from '../command/types'
import { updatePersonField } from './quals-write'
import { globalUndo, globalRedo } from '../undo/timeline'
import { deletePerson } from './person-delete'
import { archivePerson, restoreArchivedPerson, postOut, undoPostOut } from '../leavewar/sync'
import { pickSquadron } from './pick'
import { notify as raptorNotify, writeInputsBatch } from './store'
import { Whiteboard } from '../storage/whiteboard'
import { wireRows, writeSeedRows } from './persist'
import { setStoredRowProbe, ownershipViolation } from './perms'
import { schedStore, schedApplyEnd, resyncBeforeEnlist } from './sched-commit'
import { ELOG, elogSweep, logAction, elogFlush } from '../engine/editlog'
import { madeUpLines } from '../testing/histstamp-guard'

madeUpLines('a line to sweep')   // written by this test, by no command of the app

withThird()
beforeEach(() => { NOTICES.length = 0 })
const reload = (): void => { unitsLoad(); accountsLoad() }
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
const said = (r: any): string => String(r?.message ?? '')
/* another person at the keys with no notify (a sign-in's own notify runs the move pass) */
function as(who: Who): void {
  const [name, pw] = SIGN[who]
  setSession(sessionFor(signIn(name, pw))); setMe(PID[who]); reload()
}
const wake = (iso?: string): void => { if (iso) at(iso); raptorNotify(); window.dispatchEvent(new Event('focus')); reload() }
const acctLinesTo = (pid: string): string[] => NOTICES.filter((n: any) => String(n.to) === pid && n.what?.[0]?.k === 'acct').map((n: any) => String(n.what[0].c))
const sqLinesAbout = (pid: string): string[] => NOTICES.filter((n: any) => n.what?.[0]?.k === 'sqplan' && n.what[0].who === pid).map((n: any) => `${n.what[0].c}>${n.to}`)
const handMade = (type: string, origin: string, apply: (txn: any) => void, module = 'settings'): any =>
  commitAs({ type, scope: { module }, apply } as any, { actor: deriveActor(), origin } as any)

describe('R7-2 — a person\'s own command owes its lines whatever it calls itself (security S7-2, Opus 2)', () => {
  const give = (origin: string): any => handMade('grant.set', origin, txn => { txn.enlist(settingsStore); putGrantLine(ACCT.mako, 'u149', 'admin') })
  const endView = (origin: string): any => {
    const g = unitRows().grants.find(x => x.account === ACCT.ranger && x.unit === 'u149')!
    return handMade('grant.remove', origin, txn => { txn.enlist(settingsStore); dropGrantRows([g.id]) })
  }
  const planOfMako = (): boolean => levelIn(ACCT.mako, 'u149', todayIso()) === 'admin'
  it('control: Kestrel gives Mako Plan of 149 by a hand-made command labelled user, no line: refused', () => {
    signInAs('kestrel'); reload()
    const r = give('user'); reload()
    expect({ saved: okOf(r), plan: planOfMako() }, said(r)).toEqual({ saved: false, plan: false })
  })
  it('control: …and labelled restore with no Undo behind it (round 7, R6-5): refused', () => {
    signInAs('kestrel'); reload()
    const r = give('restore'); reload()
    expect({ saved: okOf(r), plan: planOfMako() }).toEqual({ saved: false, plan: false })
  })
  it('the same, labelled projection, his own actor: refused — nobody told is nothing saved', () => {
    signInAs('kestrel'); reload()
    expect(deriveActor().role, 'premise: a person\'s actor, not the app').toBe('admin')
    const r = give('projection'); reload()
    const lines = NOTICES.filter((n: any) => n.what?.[0]?.k === 'acct' || n.what?.[0]?.k === 'sqplan').length
    expect({ saved: okOf(r), plan: planOfMako(), lines }, said(r) || 'saved').toEqual({ saved: false, plan: false, lines: 0 })
    expect(said(r)).toMatch(/no line to tell him|its change owes, missing/)
  })
  it('control: Kestrel ends Ranger\'s View of 149 by a hand-made command labelled user, no line: refused', () => {
    signInAs('kestrel'); reload()
    expect(levelIn(ACCT.ranger, 'u149', todayIso()), 'premise').toBe('view')
    const r = endView('user'); reload()
    expect({ saved: okOf(r), view: levelIn(ACCT.ranger, 'u149', todayIso()) }).toEqual({ saved: false, view: 'view' })
  })
  it('the same, labelled projection: refused, the View kept', () => {
    signInAs('kestrel'); reload()
    const r = endView('projection'); reload()
    expect({ saved: okOf(r), view: levelIn(ACCT.ranger, 'u149', todayIso()) }, said(r) || 'saved').toEqual({ saved: false, view: 'view' })
  })
  it('(a pin) the label widens no WHO: Hunter, a Plan holder of 149, giving Mako Plan of 149 labelled projection is refused', () => {
    signInAs('hunter'); reload()
    const r = give('projection'); reload()
    expect({ saved: okOf(r), plan: planOfMako() }).toEqual({ saved: false, plan: false })
  })
  it('the one honest person\'s projection — the change history\'s sweep — touches no sign-in, right or squadron row, and still saves', () => {
    signInAs('saber'); reload()
    logAction(null, 'a line to sweep', { date: todayIso(), sect: 'day' }); elogFlush()
    expect(ELOG.rows.length, 'premise: a line to sweep').toBeGreaterThan(0)
    /* the history's lines are written raw inside the sweep's command and are no records of the command layer
       (people-settings-commit.ts, the settings rows' note), so the command records NO change at all: an envelope is
       put on the stream only when it carries one (command/commit.ts), and none is */
    const seen: CommitEnvelope[] = []
    const off = onCommit(env => { seen.push(env) })
    const rows = ELOG.rows.length
    const n = elogSweep(null, null)
    off()
    expect({ swept: n, left: ELOG.rows.length }, 'the sweep saved, as the person\'s own projection').toEqual({ swept: rows, left: 0 })
    expect(seen.map(e => `${e.type}: ${e.changes.map(c => `${c.collection}/${c.id}`).join(', ')}`), 'no sign-in, right, squadron or person row — no record at all').toEqual([])
  })
})

describe('R7-3 — a sign-in row taken away or swapped for a new id never hides a change of the man\'s access (Fable 1, Astra A1)', () => {
  it('control: Kestrel rewrites Osprey\'s stored role to admin in place, no line — refused', () => {
    signInAs('kestrel'); reload()
    const prev: any = accountByName('us9')
    const r: any = commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.osprey, stampMoments(prev, { ...prev, role: 'admin' } as any)) })
    reload()
    expect(okOf(r), said(r)).toBe(false)
    expect(said(r)).toMatch(/no line to tell him/)
  })
  it('a. Kestrel makes Osprey an admin of 149 by swapping his sign-in row for a new id: refused', () => {
    signInAs('kestrel'); reload()
    expect(accountByName('us9')?.role, 'premise: Osprey is a member').toBe('main')
    const r: any = commitSettingsIntent('account.update', null, () => {
      store.set(ACCOUNT_PFX + ACCT.osprey, null)
      store.set(ACCOUNT_PFX + 'acswap1', stampMoments(undefined, { id: 'acswap1', name: 'us9', role: 'admin', pid: PID.osprey, on: true, createdAt: Date.now() } as any))
    })
    reload()
    const now = accountByName('us9')
    expect({ saved: okOf(r), id: now?.id, admin: !!now && adminNow(now), told: acctLinesTo(PID.osprey) }, said(r) || 'saved').toEqual({ saved: false, id: ACCT.osprey, admin: false, told: [] })
  })
  it('b. Saber ends Hunter\'s Plan of 149 (and View of 150) by swapping his sign-in row for a new id: refused', () => {
    signInAs('saber'); reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'premise: Hunter holds Plan of 149').toBe('admin')
    const r: any = commitSettingsIntent('account.update', null, () => {
      for (const g of unitRows().grants.filter(x => x.account === ACCT.hunter)) store.set(GRANT_PFX + g.id, null)
      store.set(ACCOUNT_PFX + ACCT.hunter, null)
      store.set(ACCOUNT_PFX + 'acswap2', stampMoments(undefined, { id: 'acswap2', name: 'ad2', role: 'admin', pid: PID.hunter, on: true, createdAt: Date.now() } as any))
    })
    reload()
    expect({ saved: okOf(r), id: accountByName('ad2')?.id, plan: levelIn(ACCT.hunter, 'u149', todayIso()), his: acctLinesTo(PID.hunter), sq: sqLinesAbout(PID.hunter) }, said(r) || 'saved')
      .toEqual({ saved: false, id: ACCT.hunter, plan: 'admin', his: [], sq: [] })
  })
  it('c. Saber makes Hunter (142\'s admin) a member by the same swap: refused', () => {
    signInAs('saber'); reload()
    const r: any = commitSettingsIntent('account.update', null, () => {
      for (const g of unitRows().grants.filter(x => x.account === ACCT.hunter)) store.set(GRANT_PFX + g.id, null)
      store.set(ACCOUNT_PFX + ACCT.hunter, null)
      store.set(ACCOUNT_PFX + 'acswap3', stampMoments(undefined, { id: 'acswap3', name: 'ad2', role: 'main', pid: PID.hunter, on: true, createdAt: Date.now() } as any))
    })
    reload()
    expect({ saved: okOf(r), id: accountByName('ad2')?.id, role: accountByName('ad2')?.role }, said(r) || 'saved').toEqual({ saved: false, id: ACCT.hunter, role: 'admin' })
  })
  it('d. the two-step form: Kestrel takes Osprey\'s sign-in row away by hand (no door does): refused, so no "Add a sign-in" as admin follows untold', () => {
    signInAs('kestrel'); reload()
    const r: any = commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.osprey, null) })
    reload()
    expect({ saved: okOf(r), still: accountByName('us9')?.id }, said(r) || 'saved').toEqual({ saved: false, still: ACCT.osprey })
    expect(said(r)).toMatch(/a sign-in taken away with its man kept/)
  })
  it('…and Saber taking Hunter\'s sign-in row and its rights away, Hunter kept (Fable\'s observation): refused', () => {
    signInAs('saber'); reload()
    const r: any = commitSettingsIntent('account.update', null, () => {
      for (const g of unitRows().grants.filter(x => x.account === ACCT.hunter)) store.set(GRANT_PFX + g.id, null)
      store.set(ACCOUNT_PFX + ACCT.hunter, null)
    })
    reload()
    expect({ saved: okOf(r), plan: levelIn(ACCT.hunter, 'u149', todayIso()) }, said(r) || 'saved').toEqual({ saved: false, plan: 'admin' })
  })
  it.each(['suspend', 'demote'] as const)('Astra A1: a replacement sign-in that would %s Osprey with no line: refused', change => {
    signInAs('kestrel'); reload()
    if (change === 'demote') { expect(saveAccess(ACCT.osprey, { role: 'admin' } as any)).toBeNull(); reload() }
    const old: any = store.get(ACCOUNT_PFX + ACCT.osprey, null)
    expect({ pid: old?.pid, on: old?.on }).toEqual({ pid: PID.osprey, on: true })
    const next: any = { ...old, id: 'zz_astra_replacement' }
    if (change === 'suspend') next.on = false
    else { next.role = 'main'; delete next.adminOf; delete next.adminFrom; delete next.adminAt }
    const before = new Set(NOTICES.map(n => n.id))
    const r: any = commitSettingsIntent('account.update', null, () => {
      store.set(ACCOUNT_PFX + ACCT.osprey, null)
      store.set(ACCOUNT_PFX + 'zz_astra_replacement', next)
    })
    reload()
    expect(okOf(r), said(r) || 'accepted without a line').toBe(false)
    expect(accountById(ACCT.osprey)).toMatchObject({ pid: PID.osprey, on: true, role: change === 'demote' ? 'admin' : 'main' })
    expect(accountById('zz_astra_replacement')).toBeUndefined()
    expect(NOTICES.filter(n => !before.has(n.id))).toEqual([])
  })
  it('control: the real Delete takes his sign-in with the man — saved', () => {
    signInAs('kestrel'); reload()
    expect(deletePerson(PID.osprey)).toBeNull()
    reload()
    expect({ deleted: (PEOPLE as any)[PID.osprey]?.deleted, acct: accountOfPid(PID.osprey) ?? null }).toEqual({ deleted: true, acct: null })
  })
  it('control: a posting\'s Delete, run at once by the posting\'s own door — saved', async () => {
    signInAs('kestrel'); await pickSquadron('u149'); reload()
    expect(postOut(PID.osprey, todayIso(), 'delete')).toBe(true)
    raptorNotify(); reload()
    expect({ deleted: (PEOPLE as any)[PID.osprey]?.deleted, acct: accountOfPid(PID.osprey) ?? null }).toEqual({ deleted: true, acct: null })
  })
  it('control: Add a sign-in, its Undo (the row goes, the man stays) and its Redo — all saved', () => {
    signInAs('mako'); reload()
    expect(addRosterPerson({ cs: 'Zedd', ini: 'ZD', seat: 'FCP', cat: 'C' } as any)).toBeNull()
    reload()
    const zed = Object.keys(PEOPLE).find(k => (PEOPLE as any)[k]?.cs === 'Zedd')!
    expect(addAccount('zedd', zed, 'main')).toBeNull()
    reload()
    expect(accountByName('zedd')?.pid).toBe(zed)
    expect(globalUndo().ok, 'Undo of Add a sign-in').toBe(true)
    reload()
    expect({ acct: accountByName('zedd') ?? null, man: !!(PEOPLE as any)[zed] && !(PEOPLE as any)[zed].deleted }).toEqual({ acct: null, man: true })
    expect(globalRedo().ok, 'Redo').toBe(true)
    reload()
    expect(accountByName('zedd')?.pid).toBe(zed)
  })
  it('control: "+ Add a person" with his sign-in — saved (its Undo is not offered: adding a person is no step of Undo, D350)', () => {
    signInAs('mako'); reload()
    expect(addPersonAndAccount('yank', { cs: 'Yank', ini: 'YK', seat: 'FCP', cat: 'C' } as any, 'main')).toBeNull()
    reload()
    expect(accountByName('yank')).toBeTruthy()
  })
  it('control: Give access (Plan of 149 to Mako), its Undo and Redo; an archive and a restore — all saved, the sign-in kept', async () => {
    signInAs('kestrel'); reload()
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } })).toBeNull()
    expect(globalUndo().ok).toBe(true)
    expect(globalRedo().ok).toBe(true)
    reload()
    expect(levelIn(ACCT.mako, 'u149', todayIso())).toBe('admin')
    await pickSquadron('u149'); reload()
    expect(archivePerson(PID.osprey).bad).toBeNull()
    reload()
    expect(accountOfPid(PID.osprey)?.on).toBe(false)
    expect(restoreArchivedPerson(PID.osprey, todayIso())).toBe(true)
    reload()
    expect(accountOfPid(PID.osprey)?.on).toBe(true)
  })
})

describe('R7-4 — a mark held only in memory, the roster never enlisted, is seen (Opus 1)', () => {
  /* a settings-only command whose apply also marks a man a placeholder on the live roster, the roster never enlisted */
  function withMemMark(pid: string, write: () => void): any {
    const r = commitSettingsIntent('account.update', null, () => { (PEOPLE as any)[pid].special = true; write() })
    delete (PEOPLE as any)[pid].special
    reload()
    return r
  }
  const viewEnded = (): number => NOTICES.filter((n: any) => n.to === PID.ranger && n.what?.[0]?.k === 'acct' && n.what[0].c === 'viewEnd' && n.what[0].u === 'u149').length
  it('2a control: Hunter\'s hand-made removal of Ranger\'s View of 149 with no line is refused', () => {
    signInAs('hunter'); reload()
    const g = unitRows().grants.find(x => x.account === ACCT.ranger && x.unit === 'u149')!
    const r = commitSettingsIntent('grant.remove', null, () => { dropGrantRows([g.id]) })
    reload()
    expect(okOf(r), said(r)).toBe(false)
  })
  it('2a. the same removal with Ranger marked a placeholder in memory inside the command: refused, the View kept, the mark gone', () => {
    signInAs('hunter'); reload()
    const g = unitRows().grants.find(x => x.account === ACCT.ranger && x.unit === 'u149')!
    const r = withMemMark(PID.ranger, () => { dropGrantRows([g.id]) })
    wake()
    expect({ saved: okOf(r), view: levelIn(ACCT.ranger, 'u149', todayIso()), placeholder: !!(PEOPLE as any)[PID.ranger].special, told: viewEnded() }, said(r) || 'saved')
      .toEqual({ saved: false, view: 'view', placeholder: false, told: 0 })
    expect(said(r)).toMatch(/un-enlisted store "people" changed/)
  })
  it('2a, the belt: the mark put on in memory BEFORE the command (outside every command) excuses no line either — the gate reads him as saved', () => {
    signInAs('hunter'); reload()
    const g = unitRows().grants.find(x => x.account === ACCT.ranger && x.unit === 'u149')!
    ;(PEOPLE as any)[PID.ranger].special = true                                                   // a browser's console
    const r = commitSettingsIntent('grant.remove', null, () => { dropGrantRows([g.id]) })
    delete (PEOPLE as any)[PID.ranger].special
    reload()
    expect({ saved: okOf(r), view: levelIn(ACCT.ranger, 'u149', todayIso()) }, said(r) || 'saved').toEqual({ saved: false, view: 'view' })
    expect(said(r)).toMatch(/no line to tell him/)
  })
  function moveDay(): void {
    signInAs('saber')
    expect(moveMan(PID.hunter, third.u150), 'setup: Saber moves Hunter to 150 from the 16th').toMatchObject({ ok: true })
  }
  it('2b. Mako, on Hunter\'s move day before the telling, writes his stored role as a member with Hunter marked in memory: refused, and he is told', () => {
    moveDay()
    on(16, 9); reload()
    expect(homeOn(PID.hunter, todayIso())).toBe(third.u150)
    expect(movesOwed().filter(o => o.to === PID.hunter).map(o => o.part.c).sort(), 'premise: his own lines owed').toEqual(['member', 'planEnd'])
    as('mako')
    const row: any = store.get(ACCOUNT_PFX + ACCT.hunter, null)
    const { adminOf: _o, adminFrom: _f, adminAt: _t, ...rest } = row
    const r = withMemMark(PID.hunter, () => { store.set(ACCOUNT_PFX + ACCT.hunter, { ...rest, role: 'main' }) })
    const saved = okOf(r)
    wake(); wake('2026-07-17')
    const his = NOTICES.filter(n => String(n.to) === PID.hunter).map(n => noticeWords(n).what)
    expect({ saved, toldMember: his.includes('Made a member: you moved to 150') }, said(r) || 'saved').toEqual({ saved: false, toldMember: true })
  })
  it('2b, the belt: the mark in memory before the command — the move rule still reads the mover as saved, refused', () => {
    moveDay()
    on(16, 9); reload()
    as('mako')
    const row: any = store.get(ACCOUNT_PFX + ACCT.hunter, null)
    const { adminOf: _o, adminFrom: _f, adminAt: _t, ...rest } = row
    ;(PEOPLE as any)[PID.hunter].special = true                                                   // outside every command
    const r = commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.hunter, { ...rest, role: 'main' }) })
    delete (PEOPLE as any)[PID.hunter].special
    reload()
    expect({ saved: okOf(r), role: accountById(ACCT.hunter)?.role }, said(r) || 'saved').toEqual({ saved: false, role: 'admin' })
  })
  describe('2c — the whole move: a re-link of the mover\'s sign-in, the mover marked in memory (D2908)', () => {
    function setup(): { zed: string; relink: () => void } {
      moveDay()
      as('mako')
      expect(addRosterPerson({ cs: 'Zedd', ini: 'ZD', seat: 'FCP', cat: 'C' } as any), 'setup: Mako adds Zedd').toBeNull()
      reload()
      const zed = Object.keys(PEOPLE).find(k => (PEOPLE as any)[k]?.cs === 'Zedd')!
      on(16, 9); reload()
      expect(planMovesOwed().filter(o => o.part.who === PID.hunter).map(o => String(o.to)).sort(), 'premise: 149\'s admins owed the move').toEqual([PID.kestrel, PID.saber].sort())
      NOTICES.length = 0
      const prev: any = store.get(ACCOUNT_PFX + ACCT.hunter, null)
      const relink = (): void => {
        store.set(ACCOUNT_PFX + ACCT.hunter, stampMoments(prev, { ...prev, pid: zed, pidFrom: todayIso(), role: 'main' } as any))
        for (const k of store.keys('grant:')) { const g: any = store.get(k, null); if (g && g.account === ACCT.hunter) store.set(k, null) }
      }
      return { zed, relink }
    }
    const told = (): string[] => NOTICES.filter((n: any) => n.what?.[0]?.k === 'sqplan' && n.what[0].who === PID.hunter && n.what[0].c === 'moved').map(n => String(n.to)).sort()
    it('control: the same hand-made re-link, nobody marked: refused by the one rule', () => {
      const { relink } = setup()
      const r = commitSettingsIntent('account.update', null, relink)
      reload()
      expect(okOf(r), said(r)).toBe(false)
      expect(said(r)).toMatch(/a move not yet told, which this change would lose/)
    })
    it('with Hunter marked a placeholder in memory inside the command: refused, and 149\'s admins told', () => {
      const { relink } = setup()
      const r = withMemMark(PID.hunter, relink)
      const saved = okOf(r)
      wake(); wake('2026-07-17'); wake('2026-07-18')
      expect({ saved, linkedTo: accountById(ACCT.hunter)?.pid === PID.hunter ? 'Hunter' : 'another man', told: told() }, said(r) || 'saved')
        .toEqual({ saved: false, linkedTo: 'Hunter', told: [PID.kestrel, PID.saber].sort() })
    })
  })
  it('control: an honest roster writer that enlists the roster inside a wider command still saves (a rename at Quals; a hand-made people command)', () => {
    signInAs('kestrel'); reload()
    expect(updatePersonField(PID.osprey, { callsign: 'Ospy' })).toBeNull()
    expect((PEOPLE as any)[PID.osprey].cs).toBe('Ospy')
    const r: any = commitPeopleIntent('people.edit', null, () => { (PEOPLE as any)[PID.osprey].flight = 'B' })
    expect(okOf(r), said(r)).toBe(true)
  })
  it('control: a command that enlists the roster AFTER changing it in the same apply still saves — the enlisted roster may change', () => {
    signInAs('kestrel'); reload()
    const r: any = handMade('people.edit', 'user', txn => { (PEOPLE as any)[PID.osprey].flight = 'C'; txn.enlist(peopleStore); finishPeopleWrite() }, 'people')
    expect(okOf(r), said(r)).toBe(true)
    expect((PEOPLE as any)[PID.osprey].flight).toBe('C')
  })
})

describe('R7-5 — the app\'s posting signature is the posting\'s alone (Astra A2)', () => {
  const offLines = (): any[] => NOTICES.filter((n: any) => String(n.to) === PID.osprey && n.what?.some((p: any) => p.k === 'acct' && p.c === 'off'))
  it('control: an ordinary suspension names Kestrel', () => {
    signInAs('kestrel'); reload()
    expect(updateAccount(ACCT.osprey, { on: false })).toBeNull()
    expect(offLines().map(n => n.by)).toEqual([PID.kestrel])
  })
  it('a fabricated posting marker with the unsigned "Suspended" line: refused, Osprey still on, no line', () => {
    signInAs('kestrel'); reload()
    const key = ACCOUNT_PFX + ACCT.osprey
    const row: any = store.get(key, null)
    expect({ on: row?.on, offBy: row?.offBy }).toEqual({ on: true, offBy: undefined })
    const before = new Set(NOTICES.map(n => n.id))
    const r: any = commitSettingsIntent('account.update', null, txn => {
      const was = accessWas()
      store.set(key, { ...row, on: false, offBy: 'po' })
      tellAccess(txn, was)
    })
    reload()
    expect(okOf(r), said(r) || 'accepted a false posting cause').toBe(false)
    expect(said(r)).toMatch(/a posting's suspension mark no posting made/)
    expect(accountById(ACCT.osprey)?.on).toBe(true)
    expect(NOTICES.filter(n => !before.has(n.id))).toEqual([])
  })
  it('the marker put on a sign-in already suspended by hand (so a later return would enable it): refused', () => {
    signInAs('kestrel'); reload()
    expect(updateAccount(ACCT.osprey, { on: false })).toBeNull()
    reload()
    const key = ACCOUNT_PFX + ACCT.osprey
    const row: any = store.get(key, null)
    const r: any = commitSettingsIntent('account.update', null, () => { store.set(key, { ...row, offBy: 'po' }) })
    reload()
    expect(okOf(r), said(r) || 'saved').toBe(false)
    expect((store.get(key, null) as any)?.offBy).toBeUndefined()
  })
  it('control: an Overseas Sqn posting run at once suspends him unsigned, and Undo post out enables him — both saved', async () => {
    signInAs('kestrel'); await pickSquadron('u149'); reload()
    expect(postOut(PID.osprey, todayIso(), 'overseas')).toBe(true)
    raptorNotify(); reload()
    const a = accountOfPid(PID.osprey)
    expect({ on: a?.on, offBy: a?.offBy, archived: (PEOPLE as any)[PID.osprey]?.archived }).toEqual({ on: false, offBy: 'po', archived: true })
    expect(offLines().map(n => n.by ?? null), 'the app\'s own "Suspended", no name (D2319)').toEqual([null])
    expect(undoPostOut(PID.osprey)).toBe(true)
    raptorNotify(); reload()
    expect(accountOfPid(PID.osprey)?.on).toBe(true)
  })
  it('control: an Overseas Sqn posting saved for tomorrow, run by the app\'s own pass at the wake — saved, unsigned', async () => {
    signInAs('kestrel'); await pickSquadron('u149'); reload()
    expect(postOut(PID.osprey, '2026-07-16', 'overseas')).toBe(true)
    raptorNotify(); reload()
    expect(accountOfPid(PID.osprey)?.on).toBe(true)
    wake('2026-07-16')
    const a = accountOfPid(PID.osprey)
    expect({ on: a?.on, offBy: a?.offBy }).toEqual({ on: false, offBy: 'po' })
    expect(offLines().map(n => n.by ?? null)).toEqual([null])
  })
})

describe('the same shape, lower — the retired command type and the master mark\'s type check ask the timeline, not the label', () => {
  it('a retired command type is refused whatever it calls itself — user, restore, projection', () => {
    signInAs('hunter'); reload()
    const actor = deriveActor()
    for (const origin of ['user', 'restore', 'projection'] as const) {
      expect(String(ownershipViolation({ type: 'sched.load', origin, actor, changes: [] } as any) ?? 'allowed'), origin).toMatch(/a retired command type/)
    }
  })
  it('the master mark set by a hand-made command named `undo.restore`, labelled restore, a master admin\'s own: refused — only its own commands and the timeline\'s restore change it', () => {
    signInAs('saber'); reload()
    const key = ACCOUNT_PFX + ACCT.kestrel
    const row: any = store.get(key, null) ?? accountById(ACCT.kestrel)
    const r: any = handMade('undo.restore', 'restore', txn => { txn.enlist(settingsStore); store.set(key, { ...row, master: true, masterFrom: todayIso(), masterAt: Date.now() }) })
    reload()
    expect({ saved: okOf(r), master: accountById(ACCT.kestrel)?.master ?? false }, said(r) || 'saved').toEqual({ saved: false, master: false })
    expect(said(r)).toMatch(/the master mark changes only by its own command/)
  })
  it('control: the mark\'s own door, its Undo and its Redo — all saved', () => {
    signInAs('saber'); reload()
    expect(setMaster(ACCT.kestrel, true).ok).toBe(true)
    expect(globalUndo().ok, 'Undo').toBe(true)
    reload()
    expect(accountById(ACCT.kestrel)?.master ?? false).toBe(false)
    expect(globalRedo().ok, 'Redo').toBe(true)
    reload()
    expect(accountById(ACCT.kestrel)?.master).toBe(true)
  })
})

/* (last in the file: it wires a saved copy — the whiteboard with its row writer — as a built site has) */
describe('R7-1 — a record made up in memory is judged as new, whatever the command calls itself (security S7-1, Fable 2)', () => {
  let WB: Whiteboard
  const stored = (coll: 'inputs' | 'notices', id: string): any => { const v = WB.get(coll, id); return v ? JSON.parse(v) : null }
  beforeEach(() => { WB = new Whiteboard(); wireRows(WB); writeSeedRows(WB) })
  afterEach(() => { setStoredRowProbe(null); for (let i = INPUTS.length - 1; i >= 0; i--) if (String((INPUTS as any)[i].iid || '').startsWith('ipd-r8')) INPUTS.splice(i, 1) })
  const madeUp = (iid: string): any => {
    /* outside every command — a browser's console */
    INPUTS.push({ person: 'bane', date: 'Jul 27', yr: 2026, allday: true, type: 'LL', remarks: 'made up', by: 'kes9', at: Date.now() - 30 * 86400000, iid, ord: 99971 } as any)
    return INPUTS.find((r: any) => r.iid === iid)
  }
  const inputsCmd = (type: string, origin: string, change: () => void): any =>
    handMade(type, origin, txn => { resyncBeforeEnlist(); txn.enlist(schedStore); change(); schedApplyEnd() }, 'inputs')
  it('control (fix read 12, fault D): Ranger\'s own leave "filed by Kestrel", saved as a person\'s own command — refused, nothing saved', () => {
    signInAs('ranger')
    const x = madeUp('ipd-r8-a')
    const ok = writeInputsBatch(() => { x.remarks = 'now saved' })
    expect({ ok, stored: stored('inputs', 'ipd-r8-a') }).toEqual({ ok: false, stored: null })
  })
  it('the same save, hand-made and labelled restore with no Undo or Redo behind it: refused too', () => {
    signInAs('ranger')
    const x = madeUp('ipd-r8-b')
    const r = inputsCmd('undo.restore', 'restore', () => { x.remarks = 'now saved' })
    const row = stored('inputs', 'ipd-r8-b')
    expect({ ok: r?.ok !== false, savedAsFiledBy: row?.by ?? null }, said(r) || 'saved').toEqual({ ok: false, savedAsFiledBy: null })
    expect(said(r)).toMatch(/a record never saved, changed as if it were/)
  })
  it('…and its removal under the label (a line to "its filer" for a request that never was): refused', () => {
    signInAs('ranger')
    madeUp('ipd-r8-c')
    const r = inputsCmd('undo.restore', 'restore', () => { INPUTS.splice(INPUTS.findIndex((q: any) => q.iid === 'ipd-r8-c'), 1) })
    expect(r?.ok !== false, said(r) || 'saved').toBe(false)
    expect(said(r)).toMatch(/a record never saved, taken away as if it were/)
  })
  describe('a bell line made up in memory (security proof 1)', () => {
    const IID = 'ipd-r8-sec1'
    const fileFor = (who: string, filer: string) => expect(writeInputsBatch(() => { INPUTS.push({ person: who, date: 'Jul 25', yr: 2026, allday: true, type: 'LL', remarks: 'for him', by: filer, at: Date.now(), iid: IID, ord: 99951 } as any) })).toBe(true)
    const rmk = (words: string) => expect(writeInputsBatch(() => { (INPUTS.find((x: any) => x.iid === IID) as any).remarks = words })).toBe(true)
    function setup(): any {
      signInAs('hunter'); fileFor('bane', 'prowler')
      signInAs('saber'); rmk('Saber changed it')
      const real = NOTICES.find(n => n.to === 'bane' && n.iid === IID)!
      expect(real, 'setup: a real line to Ranger').toBeDefined()
      signInAs('hunter')
      const fake: any = { ...structuredClone(real), id: 'nfabr8', at: new Date(2099, 0, 1).getTime(), by: 'prowler' }
      NOTICES.push(fake)                                                                   // outside every command
      return fake
    }
    const forge = (fake: any, type: string, origin: string): any =>
      inputsCmd(type, origin, () => { (INPUTS.find((r: any) => r.iid === IID) as any).remarks = 'Hunter again'; fake.name = String(fake.name) + ' ' })
    const saved = () => { const s = stored('notices', 'nfabr8'); return s ? { to: s.to, by: s.by, year: new Date(s.at).getFullYear() } : null }
    it('control: as a person\'s own command (origin user) — refused, nothing saved', () => {
      const r = forge(setup(), 'inputs.batch', 'user')
      expect({ ok: r.ok !== false, stored: saved() }, said(r)).toEqual({ ok: false, stored: null })
    })
    it('the same command labelled restore, no Undo or Redo behind it: refused', () => {
      const r = forge(setup(), 'inputs.batch', 'restore')
      expect({ ok: r.ok !== false, stored: saved() }, said(r) || 'saved').toEqual({ ok: false, stored: null })
    })
    it('the same under the restore\'s own type name, undo.restore: refused', () => {
      const r = forge(setup(), 'undo.restore', 'restore')
      expect({ ok: r.ok !== false, stored: saved() }, said(r) || 'saved').toEqual({ ok: false, stored: null })
    })
  })
  it('control: an honest edit of a saved request, its Undo and its Redo, on the saved copy — all saved', () => {
    signInAs('hunter')
    expect(writeInputsBatch(() => { INPUTS.push({ person: 'bane', date: 'Jul 25', yr: 2026, allday: true, type: 'LL', remarks: 'for him', by: 'prowler', at: Date.now(), iid: 'ipd-r8-h', ord: 99952 } as any) })).toBe(true)
    expect(writeInputsBatch(() => { (INPUTS.find((x: any) => x.iid === 'ipd-r8-h') as any).remarks = 'edited' })).toBe(true)
    expect(globalUndo().ok, 'Undo').toBe(true)
    expect(stored('inputs', 'ipd-r8-h')?.remarks).toBe('for him')
    expect(globalRedo().ok, 'Redo').toBe(true)
    expect(stored('inputs', 'ipd-r8-h')?.remarks).toBe('edited')
  })
  it('control: the timeline\'s own Undo puts back what its step recorded even where no saved row holds the record — vouched for, not judged as new', () => {
    signInAs('hunter')
    expect(writeInputsBatch(() => { INPUTS.push({ person: 'bane', date: 'Jul 25', yr: 2026, allday: true, type: 'LL', remarks: 'for him', by: 'prowler', at: Date.now(), iid: 'ipd-r8-u', ord: 99953 } as any) })).toBe(true)
    expect(writeInputsBatch(() => { (INPUTS.find((x: any) => x.iid === 'ipd-r8-u') as any).remarks = 'edited' })).toBe(true)
    WB.delete('inputs', 'ipd-r8-u')                                                       // the saved row lost under the app
    expect(stored('inputs', 'ipd-r8-u'), 'premise: no saved row').toBeNull()
    const r = globalUndo()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    expect((INPUTS.find((x: any) => x.iid === 'ipd-r8-u') as any)?.remarks).toBe('for him')
  })
})
