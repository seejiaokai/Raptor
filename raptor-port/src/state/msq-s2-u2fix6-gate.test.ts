// @vitest-environment jsdom
/* U2 FIX ROUND 6, PART B — THREE HOLES AT THE COMMIT GATE (the read of four over fix rounds 4 and 5; the host re-ran each
   proof on an untouched copy and each failed as its reader said). Each proof is kept as its reader wrote it, adapted only
   to this file; each was red before the fix.

   B1 — A BLANK CALLSIGN SILENCES A MOVE (the security reader's proof 1): a hand-made `people.edit` blanking the mover's
   callsign passed the gate; the app's writer named a line `cs ? cs : <id>` while the gate wanted `cs ?? id`, so for ''
   the two disagreed and every `account.told` of his move was refused, each day: 149's admins (Kestrel, Saber) never told
   "Plan of 149 ended: he moved to 150". Fixed twice over: one name body for the writers and the gate (notices.ts
   lineName), and the belt — the gate refuses a person's command whose callsign is not a name the doors would store.
   B2 — DELETING AN EXPIRED PLAN ROW ERASES AN OWED MOVE (Astra's proof 1): Hunter's Plan of 149 no longer holds once his
   move counts, so the gate's Plan check passed Kestrel's hand-made `grant.remove` of it — and the move pass, which reads
   what the move ended from that very row, owed nothing. Fixed: an ended right is history, and a person's command never
   removes or rewrites one (save the doors that must — a person delete, a re-link — and a verified Undo or Redo).
   B3 — A HAND-MADE PLAN GIVEN WITH NO BELL LINES (Astra's proof 2): the gate asked only that the lines a command carries
   are owed, never that the owed ones are there. Fixed: a forward person's command carries every line its change owes —
   his own account's (D2251) and the squadron's Plan lines (D2211) — or is refused whole.

   The world: three squadrons (withThird — his D2630), Wed 15 Jul 26, 09:00. Hunter is 142's admin holding Plan of 149 and
   View of 150; Kestrel 149's own admin; Mako 150's own admin; Saber the master admin (home 142). */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, moveMan, pastMidnight, on, PID, ACCT, SIGN, third } from '../test-support/msq-world'
import { accountsLoad, signIn, sessionFor, saveAccess, levelIn } from './accounts'
import { setSession, setMe } from './auth'
import { unitsLoad, homeOn, todayIso, unitRows, dropGrantRows, putGrantLine } from './units'
import { GRANT_PFX } from './units-model'
import { NOTICES, noticeWords, noticeAccount, type Notice } from './notices'
import { commitPeopleIntent, commitSettingsIntent } from './people-settings-commit'
import { PEOPLE } from '../engine/people'
import { store, HOOKS } from '../engine/hooks'
import { planMovesOwed, setTellMovesFirst } from './acctlines'
import { updateAccount, accountById } from './accounts'
import { addRosterPerson } from './roster-add'
import { setConflictChecker } from '../command'
import { updatePersonField } from './quals-write'
import { globalUndo } from '../undo/timeline'
import { deletePerson } from './person-delete'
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
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
/* another person at the keys with no notify (signInAs notifies, which runs the move pass) */
function as(who: 'mako' | 'hunter' | 'kestrel'): void {
  const [name, pw] = SIGN[who]
  setSession(sessionFor(signIn(name, pw))); setMe(PID[who]); reload()
}
function saberMovesHunter(): void {
  signInAs('saber')
  expect(moveMan(PID.hunter, third.u150), 'setup: Saber moves Hunter (Plan of 149) to 150 from the 16th').toMatchObject({ ok: true })
}
/* a hand-made people command: a man's callsign set as given */
function setCs(pid: string, v: unknown): { ok: boolean; message?: string } {
  const r: any = commitPeopleIntent('people.edit', null, () => { (PEOPLE as any)[pid].cs = v })
  reload()
  return { ok: r.ok !== false, message: r.message }
}

describe('B1 — a blank callsign never silences a move (the security reader\'s proof 1)', () => {
  it('control: the move is told to 149\'s admins at the midnight wake', () => {
    saberMovesHunter()
    pastMidnight(); reload()
    expect(homeOn(PID.hunter, todayIso())).toBe(third.u150)
    expect(audience()).toEqual(READERS())
  })
  it('control: Hunter renames himself to a plain callsign by the same hand-made command — saved, and the move is told', () => {
    saberMovesHunter()
    signInAs('hunter'); reload()
    expect(setCs(PID.hunter, 'Zed').ok).toBe(true)
    pastMidnight(); reload()
    expect(audience()).toEqual(READERS())
  })
  it('Hunter (an admin, his own row) blanks his callsign on the 15th by a hand-made command: refused, and 149 is told', () => {
    saberMovesHunter()
    signInAs('hunter'); reload()
    const r = setCs(PID.hunter, '')
    expect(r.ok, 'a blank callsign refused at the gate').toBe(false)
    expect((PEOPLE as any)[PID.hunter].cs, 'his callsign kept').toBe('Hunter')
    pastMidnight(); reload()
    raptorNotify(); reload()
    expect(audience()).toEqual(READERS())
  })
  it('Mako (150\'s admin, Hunter now his man) blanks Hunter\'s callsign on the move day before any wake: refused, and 149 is told', () => {
    saberMovesHunter()
    on(16, 9); reload()                       // the day came, no wake
    as('mako')
    const r = setCs(PID.hunter, '')
    expect(r.ok, 'a blank callsign refused at the gate').toBe(false)
    raptorNotify(); reload()
    on(17); window.dispatchEvent(new Event('focus')); reload()
    expect(audience()).toEqual(READERS())
  })
  it('the belt\'s other shapes: a callsign of spaces, untrimmed, over 14 letters or not a word at all — each refused', () => {
    signInAs('saber'); reload()
    for (const v of ['   ', ' Zed', 'Zed ', 'ABCDEFGHIJKLMNO', 0, null]) expect(setCs(PID.ranger, v).ok, JSON.stringify(v)).toBe(false)
    expect((PEOPLE as any)[PID.ranger].cs).toBe('Ranger')
    expect(setCs(PID.ranger, 'ABCDEFGHIJKLMN').ok, '14 letters is the limit, not over it').toBe(true)
  })
  it('the writers and the gate name a man one way: a stored blank callsign (data from before the belt) no longer refuses the move\'s telling', () => {
    saberMovesHunter()
    /* (put straight in memory, as no command can now — D56's old data; the name body alone must hold the telling) */
    ;(PEOPLE as any)[PID.hunter].cs = ''
    pastMidnight(); reload()
    expect(audience()).toEqual(READERS())
    expect(NOTICES.filter(isMoveOf).every(n => n.name === PID.hunter), 'named by his id, as the writer names a man with no callsign').toBe(true)
  })
  it('control: a rename at Quals through its own door still saves', () => {
    signInAs('saber'); reload()
    expect(updatePersonField(PID.ranger, { callsign: 'Rook' })).toBeNull()
    expect((PEOPLE as any)[PID.ranger].cs).toBe('Rook')
  })
})

describe('B2 — an ended Plan row is history: no person\'s command erases it (Astra\'s proof 1)', () => {
  it('a signed-in command cannot erase an untold move by deleting its expired Plan row', () => {
    signInAs('saber')
    expect(moveMan(PID.hunter, third.u150)).toMatchObject({ ok: true })
    signInAs('kestrel')
    /* the day changes before the normal wake sends the move's lines */
    on(16, 9)
    unitsLoad()
    accountsLoad()
    expect(homeOn(PID.hunter, todayIso())).toBe(third.u150)
    const grant = unitRows().grants.find(g => g.account === ACCT.hunter && g.unit === 'u149' && g.level === 'admin')
    expect(grant).toBeDefined()
    const owed = () => planMovesOwed().filter(o => o.part.who === PID.hunter && o.u === 'u149' && o.day === DAY).map(o => o.to).sort()
    expect(owed()).toEqual(READERS())
    /* a normal user-origin command, with Kestrel derived as its actor */
    const result = commitSettingsIntent('grant.remove', null, () => { dropGrantRows([grant!.id]) })
    unitsLoad()
    accountsLoad()
    expect(okOf(result), 'the ended Plan row\'s removal refused').toBe(false)
    expect(store.get(GRANT_PFX + grant!.id, null), 'the row kept').not.toBeNull()
    expect(owed()).toEqual(READERS())
    window.dispatchEvent(new Event('focus'))
    expect(audience(), 'and the move told').toEqual(READERS())
  })
  it('…nor rewrites it: Kestrel re-dating the ended row to today is refused too', () => {
    saberMovesHunter()
    signInAs('kestrel')
    on(16, 9); reload()
    const grant = unitRows().grants.find(g => g.account === ACCT.hunter && g.unit === 'u149' && g.level === 'admin')!
    /* (a View from today, no Plan moment — so no other rule of the row refuses it: the ended row's own rule must) */
    const result = commitSettingsIntent('grant.set', null, () => { store.set(GRANT_PFX + grant.id, { id: grant.id, account: grant.account, unit: grant.unit, level: 'view', from: todayIso() }) })
    reload()
    expect(okOf(result)).toBe(false)
    expect(String((result as any).message ?? ''), 'refused by the ended row\'s own rule').toMatch(/a right that has ended removed or rewritten/)
    expect(store.get(GRANT_PFX + grant.id, null)).toEqual(grant)
  })
  it('control: Mako deletes Hunter on the 16th through the delete door — saved, his ended rows go with him, the move told first', () => {
    saberMovesHunter()
    on(16, 9); reload()
    as('mako')
    expect(deletePerson(PID.hunter)).toBeNull()
    reload()
    expect(unitRows().grants.filter(g => g.account === ACCT.hunter), 'his rights, ended ones too, gone with his sign-in').toEqual([])
    expect(audience()).toEqual(READERS())
  })
})

/* THE NARROW RULE BESIDE B2 (the host's call): B2 keeps two roads open on purpose — a person delete and a re-link must drop
   a man's ended rows — and their doors tell his due moves first. A hand-made delete or re-link skips that; here it is
   the door's own command with its tell-first switched off (acctlines.ts setTellMovesFirst(null) — the world wires it
   again each test), so the command the gate judges is exactly the one a hand-made copy of the door would send. */
/* a person of 150 with no sign-in, made on the 15th — before the move counts, so no pass the add wakes owes anything */
function zuluOf150(): string {
  as('mako')
  expect(addRosterPerson({ cs: 'Qzork', ini: 'QZ', seat: 'RCP', cat: 'C' }, undefined, third.u150), 'setup: Mako adds Qzork to 150').toBeNull()
  const id = Object.keys(PEOPLE).find(k => (PEOPLE as any)[k]?.cs === 'Qzork')
  expect(id, 'setup: Qzork is on the roster').toBeTruthy()
  return String(id)
}
describe('the narrow rule — a delete or a re-link never loses a move not yet told', () => {
  it('a delete with no tell first (a hand-made copy of the door) is refused while his move is owed; 149 then told', () => {
    saberMovesHunter()
    on(16, 9); reload()                       // the move day, no wake yet
    as('mako')
    setTellMovesFirst(null)
    const r = deletePerson(PID.hunter)
    reload()
    expect(r, 'the delete refused').not.toBeNull()
    expect((PEOPLE as any)[PID.hunter]?.deleted, 'Hunter still here').not.toBe(true)
    window.dispatchEvent(new Event('focus')); reload()
    expect(audience()).toEqual(READERS())
  })
  it('a re-link of his sign-in with no tell first is refused while his move is owed; 149 then told', () => {
    saberMovesHunter()
    const zulu = zuluOf150()
    on(16, 9); reload()
    as('mako')
    setTellMovesFirst(null)
    const r = updateAccount(ACCT.hunter, { pid: zulu })
    reload()
    expect(r, 'the re-link refused').not.toBeNull()
    expect(String(accountById(ACCT.hunter)?.pid), 'the sign-in still Hunter\'s').toBe(PID.hunter)
    window.dispatchEvent(new Event('focus')); reload()
    expect(audience()).toEqual(READERS())
  })
  it('control: the re-link door (its tell first wired) saves, and 149 is told first', () => {
    saberMovesHunter()
    const zulu = zuluOf150()
    on(16, 9); reload()
    as('mako')
    const r = updateAccount(ACCT.hunter, { pid: zulu })
    reload()
    expect(r, `the re-link door: ${r}`).toBeNull()
    expect(String(accountById(ACCT.hunter)?.pid)).toBe(zulu)
    expect(audience()).toEqual(READERS())
  })
  it('a move held today (its telling refused, the pass\'s own mark) does not block the delete: no jam', () => {
    saberMovesHunter()
    on(16, 9); reload()
    as('mako')
    /* (every telling of a move refused, so the pass marks it held — leavewar/sync.ts mvHeld) */
    setConflictChecker((changes: any[]) => changes.some(c => c.collection === 'notices' && String(c.id).startsWith('sqplan:mv:')) ? 'held for this test' : null)
    expect(deletePerson(PID.hunter), 'the delete goes through though the move could not be told').toBeNull()
    reload()
    expect((PEOPLE as any)[PID.hunter]?.deleted).toBe(true)
    expect(audience(), 'its telling was refused (held), so nobody was told — the limit tellMovesFirst names').toEqual([])
  })
})

describe('B3 — a person\'s command carries every line its change owes (Astra\'s proof 2)', () => {
  it('a user command cannot give Plan without all its required bell lines', () => {
    signInAs('kestrel')
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
    /* a normal user-origin command, with Kestrel derived as its actor */
    const result = commitSettingsIntent('grant.set', null, () => { putGrantLine(ACCT.mako, 'u149', 'admin') })
    unitsLoad()
    expect(okOf(result), 'a Plan given with no lines refused').toBe(false)
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
  })
  it('…nor with his own line alone, the squadron\'s admins left out', () => {
    signInAs('kestrel')
    const result = commitSettingsIntent('grant.set', null, (txn: any) => {
      putGrantLine(ACCT.mako, 'u149', 'admin')
      /* (his own line as the writer writes it — the squadron's lines missing) */
      HOOKS.bellEnlist(txn)
      noticeAccount(PID.mako, PID.kestrel, { k: 'acct', c: 'plan', u: 'u149', num: '149' }, todayIso())
      HOOKS.bellEnd()
    })
    unitsLoad()
    expect(okOf(result)).toBe(false)
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
  })
  it('…nor a View taken away with no line to him (D2251)', () => {
    signInAs('mako')
    const result = commitSettingsIntent('grant.remove', null, () => { putGrantLine(ACCT.hunter, third.u150, null) })
    unitsLoad()
    expect(okOf(result)).toBe(false)
    expect(levelIn(ACCT.hunter, third.u150, todayIso()), 'his View of 150 kept').toBe('view')
  })
  it('control: Give access through the screen\'s door (Admin → Users\' one Save) still saves, with its lines', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } })).toBeNull()
    expect(levelIn(ACCT.mako, 'u149', todayIso())).toBe('admin')
    const sq = NOTICES.filter(n => (n.what?.[0] as any)?.k === 'sqplan').map(n => String(n.to)).sort()
    expect(sq).toEqual([PID.hunter, PID.saber].sort())
    expect(NOTICES.filter(n => String(n.to) === PID.mako).map(n => noticeWords(n).what)).toEqual(['Given Plan of 149: full access to 149'])
  })
  it('control: an Undo of that give still works', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } })).toBeNull()
    const r = globalUndo()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    reload()
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
  })
})
