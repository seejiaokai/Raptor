// @vitest-environment jsdom
/* [SIGNIN-ADMIN-TOLD] — A MAN ALREADY ON THE ROSTER, GIVEN A NEW SIGN-IN AS AN ADMIN, IS TOLD ON HIS OWN BELL (his D2952,
   29 Nov 26: "2 as recommended" — "A man already on the roster given a new sign-in as an admin is told on his bell,
   'Made an admin · <who>', as a Role change tells him. Built with the writers (Add a sign-in, Approve a request) and the
   commit gate together; '+ New squadron''s first admin keeps its own lines."; D2251: a person is told on his own bell
   whenever his account's status changes).
   The words are the Role change's own line, as the app writes it: "Made an admin of 149 · Kestrel" (notices.ts
   acctWords) — no new wording.

   EVERY DOOR THAT CAN GIVE A MAN A NEW SIGN-IN, each decided from the ruling's words:
   - Add a sign-in / "Give sign-in" on a row with none (accounts.ts addAccount)                 — told (the ruling names it)
   - Approve a request, linked to a man on the roster (approveRequest)                          — told (the ruling names it)
   - the same two, as a MEMBER                                                                  — nothing (the ruling: "as an admin")
   - "+ Add a person" with a sign-in (addPersonAndAccount), Approve with New person
     (approveRequestNew): a BRAND-NEW man and his sign-in in one step                           — told too since his D3328
     (5 Dec 26, his answer to the question this file's pins were kept for): the describe block of that number, below
   - the re-link door (updateAccount with another `pid` — on no screen, his D2266): an admin's
     sign-in moved to a man of the roster                                                       — NOT ORDERED ("a new sign-in"
     could mean new to him, or newly made): pinned as it stands today, no line; a question
   - the re-link, then a new sign-in for the man left with none: msq-s2-u2fix9-gate.test.ts, R8-5 — told
   - "+ New squadron"'s first admin (units.ts addUnit): no sign-in is made; its own lines kept  — pinned
   - Restore, Enable, a posting's take-back: the same sign-in switched back on, never a new one — "Enabled", as before
     (his D2903: switching an admin back on is not making an admin)
   - the first boot's first admin (boot.ts, the seed): nobody's command                          — not asked
   THE TWINS: Undo and Redo of each telling door; a master admin adding it for another squadron's man; a Plan holder
   (refused: D2806); a man who moved squadron before; and THE GATE — a hand-made command that adds the admin sign-in
   without the line is refused exactly as a Role change without its line is, a suspended one too, and a line that says
   "Made an admin" of a member's new sign-in is refused as a line nothing owes.
   The world: three squadrons (withThird — his D2630), Wed 15 Jul 26, 09:00. Kestrel is 149's own admin, Osprey its
   member, Merlin a 149 man with no sign-in; Hunter 142's admin holding Plan of 149 and View of 150; Saber the master
   admin; Mako 150's own admin. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, moveMan, pastMidnight, PID, ACCT, third, mem } from '../test-support/msq-world'
import {
  addAccount, approveRequest, approveRequestNew, addPersonAndAccount, requestAccess, updateAccount, saveAccess,
  accountsLoad, accountOfPid, accountByName, adminNow, levelIn, stampMoments, ACCESS_REQS, ACCOUNT_PFX,
} from './accounts'
import { unitsLoad, todayIso, addUnit, homeOn, putNewHome } from './units'
import { enterSquadron } from './store'
import { NOTICES, noticeWords, noticeAccount, noticesFor } from './notices'
import { NOTICESEEN_PFX, noticeSeenLoad, hasRead, isUnread } from './noticeseen'
import { commitSettingsIntent, commitPeopleSettingsIntent } from './people-settings-commit'
import { putNewPerson } from './roster-add'
import { ME } from './auth'
import { hydrate, wirePersist } from './persist'
import { Whiteboard } from '../storage/whiteboard'
import { accessWas, tellAccess } from './acctlines'
import { HOOKS, store } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { rosterOf } from '../engine/roster'
import { globalUndo, globalRedo } from '../undo/timeline'

withThird()
beforeEach(() => { NOTICES.length = 0 })

const MERLIN = 'mer9'
const reload = (): void => { unitsLoad(); accountsLoad() }
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
const said = (r: any): string => String(r?.message ?? '')
const isAcct = (n: any): boolean => (n.what || []).some((p: any) => p.k === 'acct')
/* his own account's lines, as his bell words them: "<what> · <who>" */
const own = (pid: string): string[] => NOTICES.filter(n => String(n.to) === pid && isAcct(n))
  .map(n => { const w = noticeWords(n); return `${w.what}${w.who ? ` · ${w.who}` : ''}` })
/* every account line on anyone's bell, and every other line at all */
const allAcct = (): string[] => NOTICES.filter(isAcct).map(n => `${n.to} · ${noticeWords(n).what}`)
const others = (): number => NOTICES.filter(n => !isAcct(n)).length
/* a stranger asks to join 149; the request's id */
const ask = (cs: string): string => {
  signInAs(`${cs.toLowerCase()}@mail`)
  expect(requestAccess({ cs, ini: 'NV', seat: 'FCP', cat: 'C' } as any, 'u149')).toBeNull()
  return ACCESS_REQS.find(r => r.cs === cs)!.id
}
const asKestrel = (): void => { signInAs('kestrel'); reload() }
const asSaber149 = (): void => { signInAs('saber'); enterSquadron('u149'); reload() }
/* he has read everything on his bell up to now (his own read record's stored row, as msq-acct-lines.test.ts seeds it) */
const hasReadAll = (pid: string): void => { mem[`sqn142_${NOTICESEEN_PFX}${pid}`] = JSON.stringify({ upto: Date.now(), ids: [] }); noticeSeenLoad() }

describe('D2952 — the doors that give a man already on the roster a new sign-in as an admin', () => {
  beforeEach(() => {
    expect(accountOfPid(MERLIN), 'premise: Merlin has no sign-in').toBeUndefined()
    expect(homeOn(MERLIN, todayIso()), 'premise: Merlin is 149\'s').toBe('u149')
  })

  it('Add a sign-in: Kestrel gives Merlin a new sign-in as an admin — Merlin\'s bell says "Made an admin of 149 · Kestrel", once, and nobody else\'s says anything', () => {
    asKestrel()
    expect(addAccount('merlin@mail', MERLIN, 'admin')).toBeNull()
    reload()
    expect(adminNow(accountOfPid(MERLIN)), 'he is an admin of 149 now').toBe(true)
    expect(own(MERLIN)).toEqual(['Made an admin of 149 · Kestrel'])
    expect(allAcct()).toEqual([`${MERLIN} · Made an admin of 149`])
    expect(others(), 'no squadron line, no other line').toBe(0)
    /* …and it is on his bell as he will see it at his first sign-in, unread */
    const seen = noticesFor(MERLIN).filter(isAcct)
    expect(seen.map(n => noticeWords(n).what)).toEqual(['Made an admin of 149'])
    expect(isUnread(seen[0]!, MERLIN), 'unread').toBe(true)
  })
  it('…the line is the Role change\'s own, part for part: the same words Osprey reads when the Role box makes him an admin', () => {
    asKestrel()
    expect(saveAccess(ACCT.osprey, { role: 'admin' } as any)).toBeNull()
    expect(addAccount('merlin@mail', MERLIN, 'admin')).toBeNull()
    const part = (pid: string): unknown => NOTICES.find(n => String(n.to) === pid && isAcct(n))?.what
    expect(part(MERLIN)).toEqual(part(PID.osprey))
    expect(own(MERLIN)).toEqual(own(PID.osprey))
  })
  it('Add a sign-in as a MEMBER tells nothing (the ruling: "as an admin")', () => {
    asKestrel()
    expect(addAccount('merlin@mail', MERLIN, 'main')).toBeNull()
    expect(NOTICES.length).toBe(0)
  })
  it('Approve a request, linked to Merlin, as an admin: he is told the same, signed by the approver', () => {
    const id = ask('Nova')
    NOTICES.length = 0
    asKestrel()
    expect(approveRequest(id, MERLIN, 'admin')).toBeNull()
    reload()
    expect(accountOfPid(MERLIN)?.name).toBe('nova@mail')
    expect(own(MERLIN)).toEqual(['Made an admin of 149 · Kestrel'])
    expect(allAcct()).toEqual([`${MERLIN} · Made an admin of 149`])
  })
  it('Approve a request, linked to Merlin, as a MEMBER tells him nothing', () => {
    const id = ask('Nova')
    NOTICES.length = 0
    asKestrel()
    expect(approveRequest(id, MERLIN, 'main')).toBeNull()
    expect(allAcct()).toEqual([])
  })
  it('Saber, the master admin, on 149\'s page: Merlin is told "Made an admin of 149 · Saber" — his own squadron\'s number, the presser\'s name', () => {
    asSaber149()
    expect(addAccount('merlin@mail', MERLIN, 'admin')).toBeNull()
    reload()
    expect(own(MERLIN)).toEqual(['Made an admin of 149 · Saber'])
  })
  it('Hunter, a Plan holder of 149, is refused the admin sign-in (D2806): nothing saved, nothing told', () => {
    signInAs('hunter'); enterSquadron('u149'); reload()
    expect(addAccount('merlin@mail', MERLIN, 'admin')).toBe("Only 149's own admins or a master admin can make an admin of 149.")
    expect(accountOfPid(MERLIN)).toBeUndefined()
    expect(NOTICES.length).toBe(0)
  })
  it('a man who moved squadron before: a 142 man moved to 149, given his first sign-in as an admin the day he is 149\'s — "Made an admin of 149 · Kestrel"', () => {
    const mover = rosterOf('u142', todayIso()).find(p => !accountOfPid(p) && !(PEOPLE as any)[p]?.special && !(PEOPLE as any)[p]?.archived)!
    expect(mover, 'setup: a 142 man with no sign-in').toBeTruthy()
    signInAs('saber')
    expect(moveMan(mover, 'u149')).toMatchObject({ ok: true })
    pastMidnight(); reload()
    expect(homeOn(mover, todayIso())).toBe('u149')
    NOTICES.length = 0
    asKestrel()
    expect(addAccount('mover@mail', mover, 'admin')).toBeNull()
    reload()
    expect(levelIn(accountOfPid(mover)!.id, 'u149', todayIso())).toBe('admin')
    expect(own(mover)).toEqual(['Made an admin of 149 · Kestrel'])
  })
})

/* HIS D3328 (5 Dec 26): "A brand-new man given an admin sign-in in one step is told 'Made an admin · <who>' on his bell too".
   Built 26 Dec 26 (the Astra look-back's R3-6 and R4-6). Two pins here said "no line (as it stands)" until his answer. */
describe('D3328 — a brand-new man given an admin sign-in in one step is told too', () => {
  const man = (cs: string): any => ({ cs, ini: 'NV', seat: 'FCP', cat: 'C' })
  /* his bell as he sees it, signed in as himself: the words, and whether the line is unread */
  const bell = (mail: string): string[] => {
    signInAs(mail)
    return noticesFor(ME).filter(isAcct).map(n => { const w = noticeWords(n); return `${w.what} · ${w.who}${isUnread(n, ME) ? ' · unread' : ''}` })
  }
  it('"+ Add a person" with an admin sign-in: Kestrel adds Blaze to 149 — his bell says "Made an admin of 149 · Kestrel", unread, once, and nobody else\'s says anything', () => {
    asKestrel()
    expect(addPersonAndAccount('blaze@mail', man('Blaze'), 'admin')).toBeNull()
    reload()
    const a = accountByName('blaze@mail')!
    expect(adminNow(a)).toBe(true)
    expect(allAcct()).toEqual([`${a.pid} · Made an admin of 149`])
    expect(others(), 'no squadron line, no other line').toBe(0)
    expect(bell('blaze@mail')).toEqual(['Made an admin of 149 · Kestrel · unread'])
  })
  it('Approve with New person, as an admin: Wren is told the same, signed by the approver', () => {
    const id = ask('Wren')
    NOTICES.length = 0
    asKestrel()
    expect(approveRequestNew(id, man('Wren'), 'admin')).toBeNull()
    reload()
    const a = accountByName('wren@mail')!
    expect(adminNow(a)).toBe(true)
    expect(allAcct()).toEqual([`${a.pid} · Made an admin of 149`])
    expect(bell('wren@mail')).toEqual(['Made an admin of 149 · Kestrel · unread'])
  })
  it('the line is still there after the app is opened again', () => {
    const wb = new Whiteboard()
    wirePersist(wb)
    asKestrel()
    expect(addPersonAndAccount('blaze@mail', man('Blaze'), 'admin')).toBeNull()
    NOTICES.length = 0
    hydrate(wb); reload()
    expect(bell('blaze@mail')).toEqual(['Made an admin of 149 · Kestrel · unread'])
  })
  it('as a MEMBER, by either door, he is told nothing', () => {
    const id = ask('Wren')
    NOTICES.length = 0
    asKestrel()
    expect(addPersonAndAccount('blaze@mail', man('Blaze'), 'main')).toBeNull()
    expect(approveRequestNew(id, man('Wren'), 'main')).toBeNull()
    expect(NOTICES.length).toBe(0)
  })
  it('with no sign-in typed there is no account, and nobody is told', () => {
    asKestrel()
    expect(addPersonAndAccount('', man('Blaze'), 'admin')).toBeNull()
    expect(NOTICES.length).toBe(0)
  })
  it('the number is the squadron he is put in, never the adder\'s: Saber, 142\'s, adds one man to 142, one to 149 and one to 150, from 142\'s page', () => {
    signInAs('saber'); reload()
    for (const [cs, unit, num] of [['Blaze', 'u142', '142'], ['Swift', 'u149', '149'], ['Frost', third.u150, '150']] as const) {
      expect(addPersonAndAccount(`${cs.toLowerCase()}@mail`, man(cs), 'admin', todayIso(), unit)).toBeNull()
      reload()
      const a = accountByName(`${cs.toLowerCase()}@mail`)!
      expect(homeOn(String(a.pid), todayIso())).toBe(unit)
      expect(own(String(a.pid)), cs).toEqual([`Made an admin of ${num} · Saber`])
    }
  })
  it('a post-in date ahead (D308 — his sign-in works at once): told at once, once, and not again on the day', () => {
    asKestrel()
    expect(addPersonAndAccount('blaze@mail', man('Blaze'), 'admin', '2026-07-16')).toBeNull()
    reload()
    const pid = String(accountByName('blaze@mail')!.pid)
    expect(own(pid)).toEqual(['Made an admin of 149 · Kestrel'])
    pastMidnight(); reload()
    expect(own(pid)).toEqual(['Made an admin of 149 · Kestrel'])
  })
  it('a refused add tells nobody and leaves nobody', () => {
    asKestrel()
    expect(addPersonAndAccount('blaze@mail', man('Osprey'), 'admin')).toMatch(/already taken/)
    expect(accountByName('blaze@mail')).toBeUndefined()
    expect(NOTICES.length).toBe(0)
  })
  /* …and the commit gate owes the line, as it does for a man already on the roster: the door's own rows, by hand */
  const byHand = (lines: (txn: any, was: any, pid: string) => void): any => commitPeopleSettingsIntent('account.addNew', null, txn => {
    const was = accessWas()
    const pid = putNewPerson(man('Blaze'))
    putNewHome(pid, PID.kestrel, 'u149')
    store.set(ACCOUNT_PFX + 'acforge9', stampMoments(undefined, { id: 'acforge9', name: 'blaze@mail', role: 'admin', pid, on: true, createdAt: Date.now() } as any))
    lines(txn, was, pid)
  })
  it('the same rows by hand with NO line: refused — "no line to tell him"; no man, no sign-in saved', () => {
    asKestrel()
    const r = byHand(() => {})
    reload()
    expect({ saved: okOf(r), account: accountByName('blaze@mail'), man: Object.values(PEOPLE).some((p: any) => p?.cs === 'Blaze') }).toEqual({ saved: false, account: undefined, man: false })
    expect(said(r)).toMatch(/no line to tell him/)
  })
  it('…and with the line the doors write: saved', () => {
    asKestrel()
    const r = byHand((txn, was) => { tellAccess(txn, was) })
    reload()
    expect(okOf(r), said(r)).toBe(true)
    expect(own(String(accountByName('blaze@mail')!.pid))).toEqual(['Made an admin of 149 · Kestrel'])
  })
})

describe('D2952 — what the ruling does not order, pinned as it stands today', () => {
  /* NOT ORDERED — "a new sign-in": the re-link door (on no screen, his D2266) hands an existing admin sign-in to another
     man of the roster. It is no newly made sign-in, though it is new to him; "a re-link owes nothing" is the agent's
     reading told to him (acctlines.ts accessParts, READING D2626). Pinned as it stands; a question for the owner. */
  it('the re-link door: Saber moves Kestrel\'s admin sign-in to Merlin — Merlin signs in as 149\'s admin and no line tells him, nor Kestrel (as it stands)', () => {
    asSaber149()
    expect(updateAccount(ACCT.kestrel, { pid: MERLIN })).toBeNull()
    reload()
    expect(adminNow(accountOfPid(MERLIN))).toBe(true)
    expect(accountOfPid(PID.kestrel)).toBeUndefined()
    expect(allAcct()).toEqual([])
  })
  /* "+ New squadron"'s first admin keeps its own lines (the ruling's last words): he is picked from the existing admins
     and given Plan — no sign-in is made, so no "Made an admin" */
  it('"+ New squadron": Saber makes 151 with Kestrel its first admin — Kestrel reads its own line, "Given Plan of 151…", and no "Made an admin"', () => {
    signInAs('saber'); reload()
    const made = addUnit('151', 'p1', ACCT.kestrel)
    expect(made.ok, JSON.stringify(made)).toBe(true)
    reload()
    expect(own(PID.kestrel)).toEqual(['Given Plan of 151: full access to 151 · Saber'])
    expect(third.u150, 'the world\'s own third squadron is untouched').not.toBe(String((made as any).id))
  })
})

describe('D2952 — Undo and Redo of the new sign-in, as a Role change\'s line is treated', () => {
  it('unread: Undo takes the sign-in and its line away; Redo puts both back, the very line', () => {
    asKestrel()
    expect(addAccount('merlin@mail', MERLIN, 'admin')).toBeNull()
    reload()
    const line = NOTICES.find(n => String(n.to) === MERLIN && isAcct(n))!
    expect(line, 'premise: the door told him').toBeTruthy()
    const u = globalUndo(); reload()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    expect(accountOfPid(MERLIN)).toBeUndefined()
    expect(allAcct()).toEqual([])
    const r = globalRedo(); reload()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    expect(adminNow(accountOfPid(MERLIN))).toBe(true)
    expect(own(MERLIN)).toEqual(['Made an admin of 149 · Kestrel'])
    expect(NOTICES.filter(n => String(n.to) === MERLIN && isAcct(n)).map(n => n.id)).toEqual([line.id])
  })
  /* A Role change's line he had READ is answered by its Undo with the opposite line, "Made a member" (acctlines.ts
     acctFollowUps). Here the Undo leaves him NO sign-in at all: "Made a member" would be untrue, no ruled words say "your
     sign-in was removed", and he cannot sign in to read a bell. So the line simply goes and nothing answers it — as it
     stands, pinned, and put to the owner; the Redo puts the step's line back as it was. */
  it('control — the Role change\'s line, read, then Undo: Osprey is answered "Made a member · Kestrel"', () => {
    asKestrel()
    expect(saveAccess(ACCT.osprey, { role: 'admin' } as any)).toBeNull()
    reload()
    hasReadAll(PID.osprey)
    const u = globalUndo(); reload()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    expect(own(PID.osprey)).toEqual(['Made a member · Kestrel'])
  })
  it('read, then Undo: the line goes with the sign-in and no line answers it (as it stands); Redo puts it back, nothing more', () => {
    asKestrel()
    expect(addAccount('merlin@mail', MERLIN, 'admin')).toBeNull()
    reload()
    hasReadAll(MERLIN)
    expect(hasRead(MERLIN, NOTICES.find(n => String(n.to) === MERLIN && isAcct(n))!), 'premise: he has read it').toBe(true)
    const u = globalUndo(); reload()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    expect(accountOfPid(MERLIN)).toBeUndefined()
    expect(NOTICES.filter(n => String(n.to) === MERLIN).length).toBe(0)
    const r = globalRedo(); reload()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    expect(own(MERLIN)).toEqual(['Made an admin of 149 · Kestrel'])
  })
  it('Approve a request as an admin: Undo takes the sign-in and the line away and the request waits again; Redo puts both back', () => {
    const id = ask('Nova')
    NOTICES.length = 0
    asKestrel()
    expect(approveRequest(id, MERLIN, 'admin')).toBeNull()
    reload()
    expect(own(MERLIN)).toEqual(['Made an admin of 149 · Kestrel'])
    const u = globalUndo(); reload()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    expect(accountOfPid(MERLIN)).toBeUndefined()
    expect(ACCESS_REQS.some(r => r.id === id), 'the request waits again').toBe(true)
    expect(allAcct()).toEqual([])
    const r = globalRedo(); reload()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    expect(own(MERLIN)).toEqual(['Made an admin of 149 · Kestrel'])
  })
})

describe('D2952 — the commit gate owes the line, as it owes a Role change\'s', () => {
  const row = (id: string, over: Record<string, unknown> = {}): any =>
    stampMoments(undefined, { id, name: 'merlin@mail', role: 'admin', pid: MERLIN, on: true, createdAt: Date.now(), ...over } as any)
  const admin = (): boolean => { reload(); const a = accountOfPid(MERLIN); return !!a && adminNow(a) }

  it('control: a Role change written by hand with no line is refused — "no line to tell him"', () => {
    asKestrel()
    const prev: any = accountByName('us9')
    const r: any = commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.osprey, stampMoments(prev, { ...prev, role: 'admin' } as any)) })
    expect(okOf(r), said(r)).toBe(false)
    expect(said(r)).toMatch(/no line to tell him/)
  })
  for (const type of ['account.add', 'access.approve'] as const) {
    it(`a hand-made ${type} that gives Merlin a new sign-in as an admin, no line: refused in the same words, nothing saved`, () => {
      asKestrel()
      const r: any = commitSettingsIntent(type, null, () => { store.set(ACCOUNT_PFX + 'acforge1', row('acforge1')) })
      expect({ saved: okOf(r), admin: admin() }, said(r) || 'saved').toEqual({ saved: false, admin: false })
      expect(said(r)).toMatch(/no line to tell him/)
      expect(allAcct()).toEqual([])
    })
  }
  it('…the same sign-in written SUSPENDED, no line: refused too (a suspended man made an admin is told, as by the Role box)', () => {
    asKestrel()
    const r: any = commitSettingsIntent('account.add', null, () => { store.set(ACCOUNT_PFX + 'acforge2', row('acforge2', { on: false })) })
    reload()
    expect({ saved: okOf(r), has: !!accountOfPid(MERLIN) }, said(r) || 'saved').toEqual({ saved: false, has: false })
  })
  it('…and with the line the door writes, in the same command: saved (the writer and the gate agree)', () => {
    asKestrel()
    const r: any = commitSettingsIntent('account.add', null, txn => { const was = accessWas(); store.set(ACCOUNT_PFX + 'acforge3', row('acforge3')); tellAccess(txn, was) })
    expect({ saved: okOf(r), admin: admin() }, said(r) || 'saved').toEqual({ saved: true, admin: true })
    expect(own(MERLIN)).toEqual(['Made an admin of 149 · Kestrel'])
  })
  it('a "Made an admin" line written beside a MEMBER\'s new sign-in is a line nothing owes: refused', () => {
    asKestrel()
    const r: any = commitSettingsIntent('account.add', null, txn => {
      store.set(ACCOUNT_PFX + 'acforge4', row('acforge4', { role: 'main' }))
      HOOKS.bellEnlist(txn)
      noticeAccount(MERLIN, PID.kestrel, { k: 'acct', c: 'admin', u: 'u149', num: '149' }, todayIso())
      HOOKS.bellEnd()
    })
    reload()
    expect({ saved: okOf(r), has: !!accountOfPid(MERLIN) }, said(r) || 'saved').toEqual({ saved: false, has: false })
    expect(said(r)).toMatch(/no change of his access owes/)
  })
  it('the line signed by someone else, or by no one, is not the line owed: refused', () => {
    asKestrel()
    for (const by of [PID.saber, null]) {
      const r: any = commitSettingsIntent('account.add', null, txn => {
        store.set(ACCOUNT_PFX + 'acforge5', row('acforge5'))
        HOOKS.bellEnlist(txn)
        noticeAccount(MERLIN, by, { k: 'acct', c: 'admin', u: 'u149', num: '149' }, todayIso())
        HOOKS.bellEnd()
      })
      expect({ saved: okOf(r), admin: admin() }, `by ${by}: ${said(r) || 'saved'}`).toEqual({ saved: false, admin: false })
      NOTICES.length = 0
    }
  })
})
