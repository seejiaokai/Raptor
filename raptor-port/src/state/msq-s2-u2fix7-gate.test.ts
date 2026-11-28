// @vitest-environment jsdom
/* U2 FIX ROUND 7 — WHAT A HAND-MADE COMMAND COULD CHANGE THAT THE GATE DID NOT READ (the read of four over fix round 6;
   the host re-ran each proof on the untouched tip and each failed as its reader said). One root, five roads; each proof
   is kept as its reader wrote it, adapted only to this file, and each was red before the fix.

   R6-1 — A MARK ON THE MOVER SILENCES HIS MOVE (Fable 1, security 1, Opus 1): the move pass owes nothing for a man marked
   a placeholder (`special`) or deleted, read truthy (acctlines.ts moveTellingsOwed); a hand-made `people.edit` setting the
   placeholder mark, or `deleted: 1`, passed the gate, and 149's admins were never told "Plan of 149 ended: he moved to
   150" (his D2908).
   R6-2 — THE SAME MARK AROUND "EVERY LINE OWED IS THERE" (security 2): a marked man was skipped by round 6's B3, so an
   admin marked him, ended his View with no line, and cleared the mark (his D2251).
   R6-3 — A ROLE CHANGE ON THE MOVE DAY (all four): the role door's own command with no tell-first, or a raw
   `account.update`, lost the mover's own "Made a member: you moved to 150".
   R6-4 — A SIGN-IN MADE AND GIVEN PLAN IN ONE COMMAND (Opus 3): B3 skipped an account missing before the command.
   R6-5 — A COMMAND THAT ONLY CALLS ITSELF A RESTORE (Astra 1): B3 ran for origin `user` alone, so the label was enough.

   Fixed by: no person's command writes the placeholder mark or a delete mark that is not exactly `true`; ONE general
   rule in place of round 6's list (a line a move owed before the command is owed after it, or the command is refused —
   perms.ts untoldMoveLossViolation); B3 reading a new sign-in as holding nothing before, and skipping only a man who
   was a placeholder or deleted before the command too; and a restore judged as a forward command unless the timeline
   vouches for it.

   The world: three squadrons (withThird — his D2630), Wed 15 Jul 26, 09:00. Hunter is 142's admin holding Plan of 149 and
   View of 150; Ranger 142's member with View of 149; Kestrel 149's own admin; Mako 150's own admin; Saber the master
   admin (home 142). */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, moveMan, on, at, PID, ACCT, SIGN, third, type Who } from '../test-support/msq-world'
import { accountsLoad, signIn, sessionFor, saveAccess, levelIn, updateAccount, accountById, accountByName, addAccount, stampMoments, ACCOUNT_PFX } from './accounts'
import { setSession, setMe } from './auth'
import { unitsLoad, homeOn, todayIso, unitRows, dropGrantRows, putGrantLine } from './units'
import { GRANT_PFX } from './units-model'
import { NOTICES, noticeWords, type Notice } from './notices'
import { commitPeopleIntent, commitSettingsIntent, settingsStore } from './people-settings-commit'
import { PEOPLE } from '../engine/people'
import { store } from '../engine/hooks'
import { movesOwed, planMovesOwed, setTellMovesFirst } from './acctlines'
import { addRosterPerson } from './roster-add'
import { deriveActor } from '../command/actor'
import { commitAs } from '../command/commit'
import { setConflictChecker } from '../command'
import { updatePersonField } from './quals-write'
import { globalUndo, globalRedo } from '../undo/timeline'
import { deletePerson } from './person-delete'
import { archivePerson } from '../leavewar/sync'
import { pickSquadron } from './pick'
import { notify as raptorNotify } from './store'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const reload = (): void => { unitsLoad(); accountsLoad() }
const DAY = '2026-07-16'
const READERS = (): string[] => [PID.kestrel, PID.saber].sort()
const isMoveOf = (n: Notice): boolean => {
  const p: any = n.what?.[0]
  return p?.k === 'sqplan' && p.who === PID.hunter && p.c === 'moved' && n.u === 'u149' && n.day === DAY
}
const audience = (): string[] => NOTICES.filter(isMoveOf).map(n => String(n.to)).sort()
const owedTo = (): string[] => planMovesOwed().filter(o => o.part.who === PID.hunter && o.u === 'u149' && o.day === DAY).map(o => String(o.to)).sort()
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
const said = (r: any): string => String(r?.message ?? '')
/* another person at the keys with no notify (a sign-in's own notify runs the move pass) */
function as(who: Who): void {
  const [name, pw] = SIGN[who]
  setSession(sessionFor(signIn(name, pw))); setMe(PID[who]); reload()
}
function saberMovesHunter(): void {
  signInAs('saber')
  expect(moveMan(PID.hunter, third.u150), 'setup: Saber moves Hunter (142\'s admin, Plan of 149) to 150 from the 16th').toMatchObject({ ok: true })
}
/* the move day came, no wake yet; Mako (150's own admin, Hunter now his man) at the keys */
function moveDayNoWake(): void {
  saberMovesHunter()
  on(16, 9); reload()
  expect(homeOn(PID.hunter, todayIso())).toBe(third.u150)
  expect(owedTo(), 'premise: the move is owed to 149\'s admins').toEqual(READERS())
  expect(movesOwed().filter(o => o.to === PID.hunter).map(o => o.part.c).sort(), 'premise: his own lines owed').toEqual(['member', 'planEnd'])
  as('mako')
}
const wake = (iso?: string): void => { if (iso) at(iso); raptorNotify(); window.dispatchEvent(new Event('focus')); reload() }
const hunterLines = (): string[] => NOTICES.filter(n => String(n.to) === PID.hunter).map(n => noticeWords(n).what).sort()
const toldMember = (): boolean => hunterLines().includes('Made a member: you moved to 150')
/* a hand-made people command: one field of a man set as given (`undefined` takes the field away) */
function setMark(pid: string, key: 'special' | 'deleted' | 'flight', v: unknown): { ok: boolean; message: string } {
  const r: any = commitPeopleIntent('people.edit', null, () => { if (v === undefined) delete (PEOPLE as any)[pid][key]; else (PEOPLE as any)[pid][key] = v })
  reload()
  return { ok: okOf(r), message: said(r) }
}

describe('R6-1 — a mark on the mover\'s person never silences his move (Fable 1, security 1, Opus 1)', () => {
  it('control: an ordinary hand-made people.edit of Hunter by Mako (his flight) saves, and 149 is told', () => {
    moveDayNoWake()
    expect(setMark(PID.hunter, 'flight', 'B').ok).toBe(true)
    wake(); wake('2026-07-17')
    expect(audience()).toEqual(READERS())
  })
  it('a. Mako marks Hunter a placeholder (special: true) by a hand-made command: refused, and 149 is told', () => {
    moveDayNoWake()
    const r = setMark(PID.hunter, 'special', true)
    wake(); wake('2026-07-17')
    expect({ refused: !r.ok, mark: !!(PEOPLE as any)[PID.hunter].special, audience: audience() }, r.message)
      .toEqual({ refused: true, mark: false, audience: READERS() })
    expect(r.message, 'in the mark\'s own words').toMatch(/a placeholder mark/)
  })
  it('b. Mako sets deleted: 1 on Hunter by a hand-made command: refused, and 149 is told', () => {
    moveDayNoWake()
    const r = setMark(PID.hunter, 'deleted', 1)
    wake(); wake('2026-07-17')
    expect({ refused: !r.ok, mark: !!(PEOPLE as any)[PID.hunter].deleted, audience: audience() }, r.message)
      .toEqual({ refused: true, mark: false, audience: READERS() })
    expect(r.message, 'in the mark\'s own words').toMatch(/a delete mark/)
  })
  it('the delete mark\'s other shapes — "yes", 0, false, null — each refused; only the delete door writes it', () => {
    signInAs('saber'); reload()
    for (const v of ['yes', 0, false, null]) expect(setMark(PID.ranger, 'deleted', v).ok, JSON.stringify(v)).toBe(false)
    expect('deleted' in (PEOPLE as any)[PID.ranger], 'Ranger untouched').toBe(false)
  })
  it('the mark set, kept a month and cleared (security 1): refused at the first step, so nothing is lost', () => {
    moveDayNoWake()
    const saved = setMark(PID.hunter, 'special', true).ok
    wake(); wake('2026-07-17'); wake('2026-08-01')
    at('2026-08-17'); reload(); as('mako')
    const cleared = setMark(PID.hunter, 'special', false).ok
    wake(); wake('2026-08-18')
    expect({ saved, cleared, special: !!(PEOPLE as any)[PID.hunter].special, audience: audience() })
      .toEqual({ saved: false, cleared: false, special: false, audience: READERS() })
  })
  it('the mover himself: Hunter (142\'s admin, his own row) marks himself a placeholder on the 15th — refused, and the move told', () => {
    saberMovesHunter()
    signInAs('hunter'); reload()
    const saved = setMark(PID.hunter, 'special', true).ok
    on(16, 9); wake(); wake('2026-07-17')
    expect({ saved, audience: audience() }).toEqual({ saved: false, audience: READERS() })
  })
  it('(a pin — refused before round 7 as well) a new person made a placeholder by a hand-made command: no door makes one', () => {
    signInAs('saber'); reload()
    const r: any = commitPeopleIntent('people.add', null, () => { (PEOPLE as any).zzph = { cs: 'Zzph', seat: 'FCP', q: 'C', special: true, archived: true } })
    reload()
    expect(okOf(r), said(r)).toBe(false)
    delete (PEOPLE as any).zzph
  })
})

describe('R6-2 — the placeholder mark is no road around "every line owed is there" (security 2)', () => {
  const viewEnded = (): number => NOTICES.filter((n: any) => n.to === PID.ranger && n.what?.[0]?.k === 'acct' && n.what[0].c === 'viewEnd' && n.what[0].u === 'u149').length
  it('control: the same hand-made removal with Ranger unmarked is refused (B3)', () => {
    signInAs('hunter'); reload()
    const g = unitRows().grants.find(x => x.account === ACCT.ranger && x.unit === 'u149')!
    const r = commitSettingsIntent('grant.remove', null, () => { dropGrantRows([g.id]) })
    reload()
    expect(okOf(r)).toBe(false)
    expect(levelIn(ACCT.ranger, 'u149', todayIso())).toBe('view')
  })
  it('Hunter marks Ranger a placeholder, ends his View of 149 with no line, clears the mark: every step refused, the View kept', () => {
    signInAs('hunter'); reload()
    NOTICES.length = 0
    const s1 = setMark(PID.ranger, 'special', true).ok
    const g = unitRows().grants.find(x => x.account === ACCT.ranger && x.unit === 'u149')!
    const r = commitSettingsIntent('grant.remove', null, () => { dropGrantRows([g.id]) })
    reload()
    const s2 = okOf(r)
    const s3 = setMark(PID.ranger, 'special', false).ok
    const ended = levelIn(ACCT.ranger, 'u149', todayIso()) !== 'view'
    expect({ s1, s2, s3, ended, told: viewEnded() }, said(r)).toEqual({ s1: false, s2: false, s3: false, ended: false, told: 0 })
  })
  it('one command that marks him AND ends his View with no line: refused whole (the mark\'s own rule speaks first; behind it B3 skips only a man marked before the command too)', () => {
    signInAs('hunter'); reload()
    const g = unitRows().grants.find(x => x.account === ACCT.ranger && x.unit === 'u149')!
    const was = { ...(PEOPLE as any)[PID.ranger] }
    const r = commitPeopleIntent('people.edit', null, (txn: any) => {
      (PEOPLE as any)[PID.ranger].special = true
      txn.enlist(settingsStore)
      dropGrantRows([g.id])
    })
    ;(PEOPLE as any)[PID.ranger] = was
    reload()
    expect(okOf(r), said(r)).toBe(false)
    expect(levelIn(ACCT.ranger, 'u149', todayIso())).toBe('view')
  })
})

describe('R6-3 — a role change on the move day never loses the mover\'s own "Made a member: you moved to 150" (all four)', () => {
  it('control: the wake alone tells him', () => {
    moveDayNoWake()
    wake()
    expect(hunterLines()).toContain('Made a member: you moved to 150')
  })
  it('control: the door (its tell-first wired) — Mako makes him a member: saved, and he is told of the move first', () => {
    moveDayNoWake()
    expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull()
    reload(); wake()
    expect(accountById(ACCT.hunter)?.role).toBe('main')
    expect(toldMember()).toBe(true)
    expect(audience()).toEqual(READERS())
  })
  it('a hand-made copy of the door (no tell first): refused, and he is told at the wake (Fable 2, Opus 2)', () => {
    moveDayNoWake()
    setTellMovesFirst(null)
    const r = updateAccount(ACCT.hunter, { role: 'main' })
    reload()
    expect(r, 'the role change refused').not.toBeNull()
    expect(accountById(ACCT.hunter)?.role, 'his stored role kept').toBe('admin')
    wake(); wake('2026-07-17')
    expect(toldMember()).toBe(true)
    expect(audience()).toEqual(READERS())
  })
  it('a raw account.update writing his stored role as a member: refused, and he is told (security 3)', () => {
    moveDayNoWake()
    const row: any = store.get(ACCOUNT_PFX + ACCT.hunter, null)
    expect(row?.role, 'premise: stored admin').toBe('admin')
    const { adminOf: _o, adminFrom: _f, adminAt: _t, ...rest } = row
    const r: any = commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.hunter, { ...rest, role: 'main' }) })
    reload()
    expect(okOf(r), said(r)).toBe(false)
    expect(said(r), 'refused by the one rule, in its words').toMatch(/a move not yet told, which this change would lose/)
    wake(); wake('2026-07-17')
    expect(toldMember()).toBe(true)
  })
  it('…and Astra\'s form of it — the list reloaded inside the command: refused or told, never lost (Astra 2)', () => {
    moveDayNoWake()
    const owed = movesOwed().find(o => o.to === PID.hunter && o.part.c === 'member' && o.part.why === 'moved')!
    const key = ACCOUNT_PFX + ACCT.hunter
    const next = { ...(store.get(key, null) as any), role: 'main' }
    delete next.adminOf; delete next.adminFrom; delete next.adminAt
    const r: any = commitSettingsIntent('account.update', null, () => { store.set(key, next); accountsLoad() })
    reload()
    if (!okOf(r)) expect(accountById(ACCT.hunter)?.role).toBe('admin')
    wake()
    expect(NOTICES.some(n => n.id === owed.id), 'Hunter receives the member line his move owed').toBe(true)
  })
  it('no jam: a move held today (its telling refused) does not block the role change', () => {
    moveDayNoWake()
    setTellMovesFirst(null)
    expect(updateAccount(ACCT.hunter, { role: 'main' }), 'premise: refused while the move is owed and not held').not.toBeNull()
    reload()
    /* (every telling of a move refused, so the pass marks it held — leavewar/sync.ts mvHeld) */
    setConflictChecker((changes: any[]) => changes.some(c => c.collection === 'notices' && String(c.id).startsWith('sqplan:mv:')) ? 'held for this test' : null)
    wake()
    expect(audience(), 'premise: the telling was refused, so the move is held').toEqual([])
    expect(updateAccount(ACCT.hunter, { role: 'main' }), 'the change goes through though the move could not be told').toBeNull()
  })
})

describe('R6-4 — a sign-in made and given Plan in one hand-made command owes its lines (Opus 3)', () => {
  function qzork(): string {
    signInAs('saber'); reload()
    expect(addRosterPerson({ cs: 'Qzork', ini: 'QZ', seat: 'FCP', cat: 'C' }), 'setup: Saber adds Qzork to 142, no sign-in').toBeNull()
    reload()
    const id = Object.keys(PEOPLE).find(k => (PEOPLE as any)[k]?.cs === 'Qzork')
    expect(id).toBeTruthy()
    NOTICES.length = 0
    return String(id)
  }
  const linesOf = (pid: string) => ({
    his: NOTICES.filter(n => String(n.to) === pid && (n.what?.[0] as any)?.k === 'acct' && (n.what?.[0] as any)?.c === 'plan').length,
    sq: NOTICES.filter(n => (n.what?.[0] as any)?.k === 'sqplan' && (n.what?.[0] as any)?.who === pid && (n.what?.[0] as any)?.c === 'given').map(n => String(n.to)).sort(),
  })
  it('control: through the doors (add his sign-in an admin, then Give access Plan of 149) he and 149\'s admins are told', () => {
    const pid = qzork()
    expect(addAccount('qz@x', pid, 'admin')).toBeNull()
    reload()
    const acct = accountByName('qz@x')!
    expect(saveAccess(acct.id, { grants: { u149: 'plan' } })).toBeNull()
    reload()
    expect(levelIn(acct.id, 'u149', todayIso())).toBe('admin')
    expect(linesOf(pid)).toEqual({ his: 1, sq: [PID.hunter, PID.kestrel].sort() })
  })
  it('one hand-made command — the sign-in and its Plan of 149, no line: refused', () => {
    const pid = qzork()
    const id = 'acqz1', gid = 'gqz1'
    const r: any = commitSettingsIntent('account.add', null, () => {
      store.set(ACCOUNT_PFX + id, stampMoments(undefined, { id, name: 'qz@x', role: 'admin', pid, on: true, seenFrom: 0, createdAt: Date.now() } as any))
      store.set(GRANT_PFX + gid, { id: gid, account: id, unit: 'u149', level: 'admin', from: todayIso(), fromAt: Date.now() })
    })
    reload()
    expect({ saved: okOf(r), given: levelIn(id, 'u149', todayIso()) === 'admin', ...linesOf(pid) }, said(r)).toEqual({ saved: false, given: false, his: 0, sq: [] })
    expect(said(r), 'refused for the missing line, in its words').toMatch(/no line to tell him|its change owes, missing/)
  })
  it('(a pin) the same road through a re-link — the sign-in moved to another man and given Plan anew — stays refused', () => {
    const pid = qzork()
    const prev: any = store.get(ACCOUNT_PFX + ACCT.hunter, null)
    expect(prev, 'setup: Hunter\'s stored row').toBeTruthy()
    const r: any = commitSettingsIntent('account.update', null, () => {
      const today = todayIso()
      store.set(ACCOUNT_PFX + ACCT.hunter, stampMoments(prev, { ...prev, pid, pidFrom: today } as any))
      for (const k of store.keys(GRANT_PFX)) { const g: any = store.get(k, null); if (g && g.account === ACCT.hunter) store.set(k, null) }
      store.set(GRANT_PFX + 'gqz2', { id: 'gqz2', account: ACCT.hunter, unit: 'u149', level: 'admin', from: today, fromAt: Date.now() })
    })
    reload()
    expect({ saved: okOf(r), ...linesOf(pid) }).toEqual({ saved: false, his: 0, sq: [] })
  })
})

describe('R6-5 — a command that only calls itself a restore is judged as a forward command (Astra 1)', () => {
  it('a new Plan with no bell lines, labelled origin "restore" with no Undo or Redo behind it: refused', () => {
    signInAs('kestrel')
    const before = JSON.stringify(NOTICES)
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
    const result: any = commitAs({
      type: 'grant.set',
      scope: { module: 'settings' },
      apply(txn: any) { txn.enlist(settingsStore); putGrantLine(ACCT.mako, 'u149', 'admin') },
    } as any, { actor: deriveActor(), origin: 'restore' } as any)
    reload()
    expect(result).toMatchObject({ ok: false })
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
    expect(JSON.stringify(NOTICES)).toBe(before)
  })
  it('…and the same under the restore\'s own type name, `undo.restore`: refused', () => {
    signInAs('kestrel')
    const result: any = commitAs({
      type: 'undo.restore',
      scope: { module: 'settings' },
      apply(txn: any) { txn.enlist(settingsStore); putGrantLine(ACCT.mako, 'u149', 'admin') },
    } as any, { actor: deriveActor(), origin: 'restore' } as any)
    reload()
    expect(result).toMatchObject({ ok: false })
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
  })
  it('control: the real Undo of a give, and its Redo, still work — lines taken away and put back', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } })).toBeNull()
    const lines = NOTICES.length
    expect(lines).toBeGreaterThan(0)
    const u = globalUndo()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    reload()
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
    expect(NOTICES.length, 'the unread lines went with the Undo').toBe(0)
    const r = globalRedo()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    reload()
    expect(levelIn(ACCT.mako, 'u149', todayIso())).toBe('admin')
    expect(NOTICES.length, 'and came back with the Redo').toBe(lines)
  })
  it('control: the Undo and the Redo a DAY LATER still work, as the timeline\'s own restore', () => {
    /* (a pin beside the proofs, which are leavewar/multi-sqn-fixread8, 9, 10 and 12: round 7's first form wanted every
       right row of a restore image for image what its step recorded, and refused an honest Undo or Redo whose row the
       restore re-dates — his D2218, D2223 — found by the host's full run) */
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } })).toBeNull()
    on(16, 9); reload()
    const u = globalUndo()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    reload()
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
    const r = globalRedo()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    reload()
    expect(levelIn(ACCT.mako, 'u149', todayIso())).toBe('admin')
  })
})

describe('every honest door, Undo and Redo still passes on the move day, the move not yet told', () => {
  it('Mako archives Hunter, then deletes him: both saved, 149 told', async () => {
    saberMovesHunter()
    await pickSquadron(third.u150); reload()
    on(16, 9); reload()
    as('mako')
    expect(archivePerson(PID.hunter).bad).toBeNull()
    reload()
    expect(deletePerson(PID.hunter)).toBeNull()
    reload()
    expect((PEOPLE as any)[PID.hunter]?.deleted).toBe(true)
    expect(unitRows().grants.filter(g => g.account === ACCT.hunter)).toEqual([])
    expect(audience()).toEqual(READERS())
  })
  it('Mako suspends Hunter, then enables him: saved, 149 told', () => {
    moveDayNoWake()
    expect(updateAccount(ACCT.hunter, { on: false })).toBeNull()
    reload()
    expect(updateAccount(ACCT.hunter, { on: true })).toBeNull()
    reload(); wake()
    expect(accountById(ACCT.hunter)?.on).not.toBe(false)
    expect(audience()).toEqual(READERS())
    expect(toldMember()).toBe(true)
  })
  it('a door about ANOTHER man while Hunter\'s move is untold, with no tell first at all — Saber makes Osprey an admin of 149: saved; the audience is free to change (D2908)', () => {
    saberMovesHunter()
    on(16, 9); reload()
    as('saber')
    setTellMovesFirst(null)
    const r = saveAccess(ACCT.osprey, { role: 'admin' } as any)
    reload()
    expect(r, `a change of another man's account: ${r}`).toBeNull()
    const now = [PID.kestrel, PID.osprey, PID.saber].sort()
    expect(owedTo(), 'Hunter\'s move still owed whole, to 149\'s admins as they are now').toEqual(now)
    wake()
    expect(audience()).toEqual(now)
    expect(toldMember()).toBe(true)
  })
  it('a rename at Quals of the mover on the move day, and a give to another man with its Undo and Redo: all saved, the move told', () => {
    moveDayNoWake()
    expect(updatePersonField(PID.hunter, { callsign: 'Hunt' })).toBeNull()
    as('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } })).toBeNull()
    expect(globalUndo().ok).toBe(true)
    expect(globalRedo().ok).toBe(true)
    reload(); wake()
    expect(levelIn(ACCT.mako, 'u149', todayIso())).toBe('admin')
    /* (Mako holds Plan of 149 by the time the move is told, so he is one of its admins then — D2908) */
    expect(audience()).toEqual([...READERS(), PID.mako].sort())
  })
  it('the 17th, the move told: Mako makes Hunter an admin of 150 again, Kestrel gives him Plan of 149 anew and takes it away, Mako deletes him', () => {
    saberMovesHunter()
    on(16, 9); reload(); wake()
    expect(audience()).toEqual(READERS())
    on(17, 9); reload()
    as('mako')
    expect(saveAccess(ACCT.hunter, { role: 'admin' } as any)).toBeNull()
    reload()
    as('kestrel')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
    reload()
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } } as any)).toBeNull()
    reload()
    as('mako')
    expect(deletePerson(PID.hunter)).toBeNull()
  })
})
