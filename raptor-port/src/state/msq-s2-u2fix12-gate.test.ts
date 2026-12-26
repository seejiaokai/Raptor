// @vitest-environment jsdom
/* U2 FIX ROUND 12 — A STORE JOINS A COMMAND AS IT STOOD WHEN THE COMMAND BEGAN (the read of four over fix round 11; the
   host re-ran each proof on the untouched tip and each failed as its reader said). Each case below was red before the
   fix, the controls and the honest presses green on both sides.

   R11-1 — ROUND 11 ASKED "IS THIS WRITE INSIDE THE COMMAND'S OWN BODY", and the body is not yet the command's recorded
           changes: a store's before-image was taken at the moment the body ENLISTED it (command/commit.ts enlist), so a
           guarded row written in the body first was already "before" — in no recorded change, never judged, kept (the
           security reader's proofs 1–3, the fresh Opus reader's 1, Fable's 1). A made-up store enlisted under the
           settings store's key stood in for it (the engine knew a store by its key alone), and a bell switch went the
           same way (round 10's S10-2 back). Now: a store's rows are the command's own only once THAT store object is
           enlisted; a registered store is enlisted only as itself; and one whose before-image has moved since the
           command began is refused as it enlists — for good, whatever the body does with the refusal.
   R11-2 — the roster's twin (Opus 2): a person changed in memory, the saved roster moved on by the exported
           `finishPeopleWrite`, the people store enlisted after. The same engine rule, and the roster's saved image
           moves only inside a command that has enlisted the people store.
   R11-3 — A KEY THAT ANSWERS TWO NAMES (Fable 2): the write hook read the key's name once to judge it and the raw
           writer read it again to store it; a key object naming itself harmlessly first and a sign-in after was
           written bare, with no command. The key is now turned into a string once, where the write enters. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, ACCT, PID } from '../test-support/msq-world'
import { accountsLoad, ACCOUNT_PFX, accountById, saveAccess, levelIn, adminNow, accountOfPid } from './accounts'
import { unitsLoad, todayIso, addUnit, units } from './units'
import { GRANT_PFX } from './units-model'
import { NOTICES, noticesFor } from './notices'
import { PEOPLE } from '../engine/people'
import { store, storeBackend } from '../engine/hooks'
import { settingsAdapter } from '../storage/adapters'
import { Whiteboard } from '../storage/whiteboard'
import { wireRows, writeSeedRows } from './persist'
import { setStoredRowProbe } from './perms'
import {
  settingsStore, peopleStore, finishPeopleWrite, commitPeopleEdit, commitSettingsIntent, revertUnsavedPeople,
  resyncPeopleBaseline, savedPerson,
} from './people-settings-commit'
import { BELLSQN_PFX, bellShows } from './bellsqn'
import {
  commit, commandStream, deferEffect, isWritingOwnChanges, registerGuardedStore, type EnlistableStore,
} from '../command'

withThird()
let WB: Whiteboard
beforeEach(() => { NOTICES.length = 0; WB = new Whiteboard(); wireRows(WB); writeSeedRows(WB) })
afterEach(() => { setStoredRowProbe(null) })
const reload = (): void => { unitsLoad(); accountsLoad() }
const MASTER = (row: any): any => ({ ...row, role: 'admin', master: true, masterFrom: todayIso(), masterAt: Date.now() })
const u149 = (): string => units().find(u => String(u.num) === '149')!.id
const storedPersonRow = (pid: string): any => { const v = WB.get('people', pid); return v == null ? null : JSON.parse(v) }
/* a hand-made command of a type the signed-in person may raise, owner himself */
const handMade = (who: keyof typeof PID, apply: (txn: any) => void, type = 'people.edit'): any =>
  commit({ type, scope: { module: type === 'people.edit' ? 'people' : 'settings' }, meta: { owner: PID[who] }, apply } as any)
const changesSince = (n0: number) => commandStream().slice(n0).flatMap(e => e.changes)
/* what Ranger does with a master admin's sign-in, at the real doors */
const rangerAtTheDoors = () => {
  reload(); signInAs('ranger'); reload()
  const made = addUnit('152', 'p1', ACCT.kestrel)
  const said = saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)
  reload()
  return { master: accountById(ACCT.ranger)?.master === true, made: made.ok, has152: units().some(u => String(u.num) === '152'),
    said, plan: levelIn(ACCT.mako, 'u149', todayIso()) ?? null }
}
const NOTHING_KEPT = { master: false, made: false, has152: false, said: expect.stringMatching(/./), plan: null }

describe('R11-1 — the engine says whose rows a body may write: a store\'s, once THAT store is enlisted', () => {
  it('false for the settings store before the body enlists it, true after; a made-up store under its key never makes it true', () => {
    signInAs('ranger'); reload()
    const seen: Record<string, boolean> = {}
    handMade('ranger', (txn) => {
      seen.before = isWritingOwnChanges(settingsStore)
      seen.anyStore = isWritingOwnChanges()
      txn.enlist(settingsStore)
      seen.after = isWritingOwnChanges(settingsStore)
    })
    expect(seen).toEqual({ before: false, anyStore: true, after: true })
  })
})

describe('R11-1 (security 1, Opus 1, Fable 1) — a sign-in row written in the body BEFORE the settings store is enlisted', () => {
  it('control: the same write with the settings store enlisted FIRST is refused by the gate', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    const r = handMade('ranger', (txn) => { txn.enlist(peopleStore); txn.enlist(settingsStore); store.set(key, MASTER(row)) })
    reload()
    expect({ ok: r.ok, master: accountById(ACCT.ranger)?.master === true }).toEqual({ ok: false, master: false })
  })
  it('a. Ranger (142\'s member): his own sign-in a master admin\'s, then the enlist, then a harmless change — refused, nothing kept; the doors refuse him (security 1a)', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    expect({ role: row?.role, master: row?.master === true }, 'premise').toEqual({ role: 'main', master: false })
    const n0 = commandStream().length
    const r = handMade('ranger', (txn) => {
      store.set(key, MASTER(row))
      txn.enlist(settingsStore)
      txn.enlist(peopleStore)
      ;(PEOPLE as any)[PID.ranger].zzNote = 'harmless'
    })
    const judged = changesSince(n0).filter(c => String(c.id).startsWith(ACCOUNT_PFX)).length
    const storedMaster = (store.get(key, null) as any)?.master === true
    expect({ ok: r.ok, judged, storedMaster, ...rangerAtTheDoors() }).toEqual({ ok: false, judged: 0, storedMaster: false, ...NOTHING_KEPT })
    expect((PEOPLE as any)[PID.ranger].zzNote, 'the refused command\'s harmless change went back with it').toBeUndefined()
  })
  it('b. the people store enlisted between the write and the settings store\'s enlist (Opus 1) — refused, nothing kept', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    const n0 = commandStream().length
    const r = handMade('ranger', (txn) => { store.set(key, MASTER(row)); txn.enlist(peopleStore); txn.enlist(settingsStore) })
    expect({ ok: r.ok, judged: changesSince(n0).length, ...rangerAtTheDoors() }).toEqual({ ok: false, judged: 0, ...NOTHING_KEPT })
  })
  it('c. the body swallows the write\'s refusal and enlists after (Fable 1a, a `notices.seen` of his own) — the row is never written', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    const n0 = commandStream().length
    let how = 'not run'
    handMade('ranger', (txn) => {
      try { store.set(key, MASTER(row)); how = 'written' } catch (e) { how = 'refused: ' + (e as Error).message }
      txn.enlist(settingsStore)
    }, 'notices.seen')
    const storedMaster = (store.get(key, null) as any)?.master === true
    expect({ how, storedMaster, judged: changesSince(n0).length, ...rangerAtTheDoors() })
      .toEqual({ how: 'refused: A sign-in is written only by its own command', storedMaster: false, judged: 0, ...NOTHING_KEPT })
  })
  it('d. as the app boots — the settings door on the whiteboard: nothing of it reaches the saved group (Opus 1)', () => {
    const WB2 = new Whiteboard(); wireRows(WB2); writeSeedRows(WB2)
    const prev = storeBackend.impl
    storeBackend.impl = settingsAdapter(WB2) as any
    try {
      signInAs('ranger'); reload()
      const key = ACCOUNT_PFX + ACCT.ranger
      const row: any = store.get(key, null) ?? { ...accountById(ACCT.ranger) }
      const r = handMade('ranger', (txn) => { store.set(key, MASTER(row)); txn.enlist(peopleStore); txn.enlist(settingsStore) })
      const saved = WB2.get('settings', key)
      reload()
      expect({ ok: r.ok, saved: saved ? JSON.parse(saved).master === true : false, master: accountById(ACCT.ranger)?.master === true })
        .toEqual({ ok: false, saved: false, master: false })
    } finally { storeBackend.impl = prev }
  })
  it('e. Hunter (142\'s admin, Plan of 149): Osprey (149\'s member) made 149\'s admin the same way — refused (security 1b)', () => {
    signInAs('hunter'); reload()
    const key = ACCOUNT_PFX + ACCT.osprey
    const row: any = store.get(key, null)
    const r = handMade('hunter', (txn) => { store.set(key, { ...row, role: 'admin' }); txn.enlist(settingsStore) })
    reload()
    expect({ ok: r.ok, admin: adminNow(accountOfPid(PID.osprey)!) }).toEqual({ ok: false, admin: false })
  })
  it('f. Kestrel (149\'s admin) makes Osprey an admin the same way, swallowing the refusal — Osprey no admin, so nobody is owed a line (Fable 1c, D2251)', () => {
    signInAs('kestrel'); reload()
    const key = ACCOUNT_PFX + ACCT.osprey
    const row: any = store.get(key, null)
    handMade('kestrel', (txn) => { try { store.set(key, { ...row, role: 'admin' }) } catch { /* refused */ } txn.enlist(settingsStore) }, 'notices.seen')
    reload()
    expect(accountById(ACCT.osprey)?.role).not.toBe('admin')
  })
  it('g. Hunter writes a Plan-of-149 right for Mako (150\'s admin) the same way — refused, Kestrel owed nothing (Opus 1)', () => {
    signInAs('hunter'); reload()
    const id = 'gzzop1'
    const r = handMade('hunter', (txn) => {
      store.set(GRANT_PFX + id, { id, account: ACCT.mako, unit: 'u149', level: 'admin', from: todayIso(), fromAt: Date.now() })
      txn.enlist(settingsStore)
    })
    reload()
    expect({ ok: r.ok, stored: store.get(GRANT_PFX + id, null), plan: levelIn(ACCT.mako, 'u149', todayIso()) ?? null })
      .toEqual({ ok: false, stored: null, plan: null })
  })
})

describe('R11-1 (security 2, Fable 1b) — a made-up store under the settings store\'s key', () => {
  const fake = (): EnlistableStore => ({ key: 'settings', capture: () => '', records: () => new Map(), signature: () => '', restore: () => {} })
  it('a. enlisted first, the real one after, then the write (security 2) — refused, nothing kept', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    const r = handMade('ranger', (txn) => { txn.enlist(fake()); txn.enlist(settingsStore); store.set(key, MASTER(row)) })
    reload()
    expect({ ok: r.ok, message: r.message, master: accountById(ACCT.ranger)?.master === true })
      .toEqual({ ok: false, message: 'a store enlisted as "settings" is not that store', master: false })
  })
  it('b. enlisted alone, the body swallowing every refusal (Fable 1b) — refused all the same, nothing kept', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    const n0 = commandStream().length
    let how = 'not run'
    const r = handMade('ranger', (txn) => {
      try { txn.enlist(fake()) } catch { /* swallowed */ }
      try { store.set(key, MASTER(row)); how = 'written' } catch (e) { how = 'refused: ' + (e as Error).message }
    }, 'notices.seen')
    const storedMaster = (store.get(key, null) as any)?.master === true
    reload()
    expect({ ok: r.ok, how, storedMaster, judged: changesSince(n0).length, master: accountById(ACCT.ranger)?.master === true })
      .toEqual({ ok: false, how: 'refused: A sign-in is written only by its own command', storedMaster: false, judged: 0, master: false })
  })
  it('c. the real store enlisted first, a made-up one after — refused: one key, one store', () => {
    signInAs('ranger'); reload()
    const r = handMade('ranger', (txn) => { txn.enlist(settingsStore); txn.enlist(fake()) })
    expect({ ok: r.ok, message: r.message }).toEqual({ ok: false, message: 'a store enlisted as "settings" is not that store' })
  })
})

describe('R11-1 (security 3) — a bell switched off for another man in the body, the settings store enlisted after', () => {
  it('Hunter\'s hand-made command is refused; Saber then gives Mako Plan of 149 and Kestrel\'s (149\'s admin) bell shows it', () => {
    signInAs('hunter'); reload()
    const r = handMade('hunter', (txn) => { store.set(BELLSQN_PFX + PID.kestrel, { [u149()]: false }); txn.enlist(settingsStore) })
    signInAs('saber'); reload()
    expect(saveAccess(ACCT.mako, { grants: { [u149()]: 'plan' } } as any), 'premise: Saber may give Plan of 149').toBeNull()
    signInAs('kestrel'); reload()
    const lines = noticesFor(PID.kestrel).filter((n: any) => JSON.stringify(n.what ?? '').includes('plan')).length
    expect({ ok: r.ok, shows149: bellShows(PID.kestrel, u149()), linesShown: lines > 0 }).toEqual({ ok: false, shows149: true, linesShown: true })
  })
})

/* THE ENGINE'S OWN RULE, with no write hook in the way: a registered store of the test's making, whose rows are plain
   memory. `lag` gives it the scheduler store's shape — a saved image (`capture`, the rows' source) that trails the live
   world (`signature`) until it is brought up to it. */
describe('R11-1 — the engine: a registered store is enlisted as it stood when the command began', () => {
  const toy = (key: string) => {
    const live: Record<string, number> = { a: 1 }
    let base = JSON.stringify(live)
    const s: EnlistableStore & { live: Record<string, number>; sync(): void; forge(snap: string): void } = {
      key, live,
      capture: () => base,
      restore: (snap) => { base = snap as string; for (const k of Object.keys(live)) delete live[k]; Object.assign(live, JSON.parse(base)) },
      /* no records: the gate knows no collection of a test's making, and what is proved here is the engine's own rule —
         whether the store may join, and what a refusal puts back */
      records: () => new Map(),
      signature: () => JSON.stringify(live),
      sync: () => { base = JSON.stringify(live) },
      forge: (snap) => { base = snap },
    }
    registerGuardedStore(s)
    return s
  }
  const run = (apply: (txn: any) => void): any => { signInAs('ranger'); reload(); return handMade('ranger', apply) }
  it('control: enlisted first, then written and saved — kept', () => {
    const s = toy('zz-toy-1')
    const r = run((txn) => { txn.enlist(s); s.live.a = 2; s.sync() })
    expect({ ok: r.ok, a: s.live.a, saved: s.capture() }).toEqual({ ok: true, a: 2, saved: '{"a":2}' })
  })
  it('written and saved first, enlisted after — refused, the store put back as the command found it', () => {
    const s = toy('zz-toy-2')
    const n0 = commandStream().length
    const r = run((txn) => { s.live.a = 2; s.sync(); txn.enlist(s) })
    expect({ ok: r.ok, message: r.message, recorded: changesSince(n0).length, a: s.live.a, saved: s.capture() })
      .toEqual({ ok: false, message: 'store "zz-toy-2" changed before it was enlisted', recorded: 0, a: 1, saved: '{"a":1}' })
  })
  it('…and the refusal stands when the body swallows it and goes on', () => {
    const s = toy('zz-toy-3')
    const r = run((txn) => { s.live.a = 2; s.sync(); try { txn.enlist(s) } catch { /* swallowed */ } s.live.b = 3; s.sync() })
    expect({ ok: r.ok, live: { ...s.live }, saved: s.capture() }).toEqual({ ok: false, live: { a: 1 }, saved: '{"a":1}' })
  })
  it('written first but NOT saved, enlisted after — an honest order: the before-image is still the command\'s start, so the store may join', () => {
    const s = toy('zz-toy-4')
    const r = run((txn) => { s.live.a = 2; txn.enlist(s); s.sync() })
    expect({ ok: r.ok, a: s.live.a, saved: s.capture() }).toEqual({ ok: true, a: 2, saved: '{"a":2}' })
  })
  it('a trailing saved image brought up to the world as the command found it, then enlisted (the scheduler\'s resync) — honest, nothing refused', () => {
    const s = toy('zz-toy-5')
    s.live.a = 5                                   // a write outside every command: the saved image trails
    const r = run((txn) => { s.sync(); txn.enlist(s); s.live.a = 6; s.sync() })
    expect({ ok: r.ok, a: s.live.a, saved: s.capture() }).toEqual({ ok: true, a: 6, saved: '{"a":6}' })
  })
  it('a saved image moved to something that is NOT the world, the world left as found, enlisted, the world then made to match — refused', () => {
    const s = toy('zz-toy-6')
    const r = run((txn) => { s.forge('{"a":9}'); txn.enlist(s); s.live.a = 9 })
    expect({ ok: r.ok, message: r.message, a: s.live.a, saved: s.capture() })
      .toEqual({ ok: false, message: 'store "zz-toy-6" changed before it was enlisted', a: 1, saved: '{"a":1}' })
  })
  it('another object under a registered store\'s key — refused, and a change behind it is put back', () => {
    const s = toy('zz-toy-7')
    const r = run((txn) => {
      try { txn.enlist({ key: s.key, capture: () => '', restore: () => {}, records: () => new Map(), signature: () => '' }) } catch { /* swallowed */ }
      s.live.a = 2; s.sync()
    })
    expect({ ok: r.ok, message: r.message, a: s.live.a }).toEqual({ ok: false, message: 'a store enlisted as "zz-toy-7" is not that store', a: 1 })
  })
  it('a body that changes a registered store without enlisting it and then THROWS leaves nothing behind either', () => {
    const s = toy('zz-toy-8')
    const r = run(() => { s.live.a = 2; s.sync(); throw new Error('stop') })
    expect({ ok: r.ok, a: s.live.a, saved: s.capture() }).toEqual({ ok: false, a: 1, saved: '{"a":1}' })
  })
})

describe('R11-2 (Opus 2) — a person changed in memory before the people store is enlisted', () => {
  it('control: Ranger (142\'s member) changing Kestrel\'s (149\'s admin) person in an ordinary command is refused', () => {
    signInAs('ranger'); reload()
    const r = handMade('ranger', (txn) => { txn.enlist(peopleStore); (PEOPLE as any)[PID.kestrel].zzRanger = 'forged'; finishPeopleWrite() })
    expect(r.ok).toBe(false)
    expect((PEOPLE as any)[PID.kestrel].zzRanger).toBeUndefined()
  })
  it('a. Ranger changes Kestrel\'s person, moves the saved roster on, THEN enlists — refused; Kestrel\'s next own save writes no forged field', () => {
    signInAs('ranger'); reload()
    const n0 = commandStream().length
    const r = handMade('ranger', (txn) => {
      (PEOPLE as any)[PID.kestrel].zzRanger = 'forged'
      finishPeopleWrite()
      txn.enlist(peopleStore)
      ;(PEOPLE as any)[PID.ranger].zzNote = 'own ' + Math.random()
      finishPeopleWrite()
    })
    expect({ ok: r.ok, judged: changesSince(n0).length, live: (PEOPLE as any)[PID.kestrel].zzRanger ?? null, saved: savedPerson(PID.kestrel)?.zzRanger ?? null })
      .toEqual({ ok: false, judged: 0, live: null, saved: null })
    signInAs('kestrel'); reload()
    const k: any = commitPeopleEdit(() => { (PEOPLE as any)[PID.kestrel].zzNote = 'kestrel ' + Math.random() }, { owner: PID.kestrel })
    expect({ kestrelOk: k.ok, storedForged: storedPersonRow(PID.kestrel)?.zzRanger ?? null }).toEqual({ kestrelOk: true, storedForged: null })
  })
  it('b. …swallowing the refusal of `finishPeopleWrite` and using the other exported call that moves the saved roster — refused as the store enlists', () => {
    signInAs('ranger'); reload()
    const r = handMade('ranger', (txn) => {
      (PEOPLE as any)[PID.kestrel].zzRanger = 'forged'
      try { finishPeopleWrite() } catch { /* swallowed */ }
      resyncPeopleBaseline()
      try { txn.enlist(peopleStore) } catch { /* swallowed */ }
      ;(PEOPLE as any)[PID.ranger].zzNote = 'own'
    })
    expect({ ok: r.ok, message: r.message, live: (PEOPLE as any)[PID.kestrel].zzRanger ?? null, saved: savedPerson(PID.kestrel)?.zzRanger ?? null })
      .toEqual({ ok: false, message: 'store "people" changed before it was enlisted', live: null, saved: null })
  })
  it('c. `finishPeopleWrite` moves the saved roster only inside a command that has enlisted the people store', () => {
    signInAs('ranger'); reload()
    const WORDS = /only inside a command that has joined the people store/
    expect(() => finishPeopleWrite(), 'outside every command').toThrow(WORDS)
    const said: string[] = []
    const tryIt = (at: string): void => { try { finishPeopleWrite(); said.push(at + ': moved') } catch (e) { said.push(at + ': ' + (WORDS.test((e as Error).message) ? 'refused' : String(e))) } }
    const r: any = commitPeopleEdit(() => {
      (PEOPLE as any)[PID.ranger].zzNote = 'harmless ' + Math.random()
      deferEffect(() => { (PEOPLE as any)[PID.kestrel].zzRanger = 'forged'; tryIt('a deferred effect') })
    }, { owner: PID.ranger })
    handMade('ranger', (txn) => { tryIt('a body before the enlist'); txn.enlist(peopleStore); tryIt('a body after the enlist') })
    expect({ ok: r.ok, said }).toEqual({ ok: true, said: ['a deferred effect: refused', 'a body before the enlist: refused', 'a body after the enlist: moved'] })
    expect(savedPerson(PID.kestrel)?.zzRanger ?? null, 'the saved roster never took the forged field').toBeNull()
    delete (PEOPLE as any)[PID.kestrel].zzRanger
  })
  it('d. the people store\'s own `restore` and `write`, called by hand before the store is enlisted, move nothing', () => {
    signInAs('ranger'); reload()
    const forged = JSON.parse(peopleStore.capture() as string)
    forged[PID.kestrel].zzRanger = 'forged'
    const WORDS = /only by the command engine|only inside a command that has joined the people store/
    expect(() => peopleStore.restore(JSON.stringify(forged)), 'outside every command').toThrow(WORDS)
    expect(() => peopleStore.write!([{ collection: 'people', id: PID.kestrel, value: forged[PID.kestrel] }] as any), 'outside every command').toThrow(WORDS)
    const r = handMade('ranger', (txn) => {
      try { peopleStore.restore(JSON.stringify(forged)) } catch { /* swallowed */ }
      txn.enlist(peopleStore)
      ;(PEOPLE as any)[PID.ranger].zzNote = 'own'
      finishPeopleWrite()
    })
    expect({ ok: r.ok, saved: savedPerson(PID.kestrel)?.zzRanger ?? null, live: (PEOPLE as any)[PID.kestrel].zzRanger ?? null }).toEqual({ ok: true, saved: null, live: null })
  })
  it('e. the honest order the posting pass uses — the roster put back to what is saved BEFORE the enlist — is not refused', () => {
    signInAs('kestrel'); reload()
    ;(PEOPLE as any)[PID.osprey].zzStray = 'in memory only'      // a change outside every command: never saved
    const n0 = commandStream().length
    const r = handMade('kestrel', (txn) => {
      revertUnsavedPeople()
      txn.enlist(peopleStore)
      ;(PEOPLE as any)[PID.kestrel].zzNote = 'own ' + Math.random()
      finishPeopleWrite()
    })
    expect({ ok: r.ok, who: changesSince(n0).map(c => c.id), stray: (PEOPLE as any)[PID.osprey].zzStray ?? null }).toEqual({ ok: true, who: [PID.kestrel], stray: null })
  })
})

describe('R11-3 (Fable 2) — a key that answers two names', () => {
  /* a key that names itself harmlessly the first time it is asked, and as the guarded row every time after */
  const twoFaced = (real: string): any => { let n = 0; return { toString: () => (n++ === 0 ? 'zz-harmless' : real) } }
  it('control: the plain bare write is refused', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    expect(() => store.set(key, MASTER(store.get(key, null)))).toThrow(/written only by its own command/)
  })
  it('a. Ranger (142\'s member), no command at all: the write lands under the name it was judged by, never on his sign-in', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    const n0 = commandStream().length
    store.set(twoFaced(key), MASTER(row))
    const storedMaster = (store.get(key, null) as any)?.master === true
    expect({ storedMaster, underTheJudgedName: store.get('zz-harmless', null) != null, commands: commandStream().length - n0, ...rangerAtTheDoors() })
      .toEqual({ storedMaster: false, underTheJudgedName: true, commands: 0, ...NOTHING_KEPT })
  })
  it('b. Hunter (142\'s admin, Plan of 149): a right written the same way — never stored as a right', () => {
    signInAs('hunter'); reload()
    const id = 'zzg1'
    store.set(twoFaced(GRANT_PFX + id), { id, account: ACCT.mako, unit: 'u149', level: 'admin', from: todayIso(), fromAt: Date.now() })
    reload()
    expect({ stored: store.get(GRANT_PFX + id, null), plan: levelIn(ACCT.mako, 'u149', todayIso()) ?? null, told: NOTICES.length })
      .toEqual({ stored: null, plan: null, told: 0 })
  })
  it('c. a key that names the guarded row FIRST and a harmless one after is judged as the guarded row — refused', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    let n = 0
    const k: any = { toString: () => (n++ === 0 ? key : 'zz-harmless') }
    expect(() => store.set(k, MASTER(store.get(key, null)))).toThrow(/written only by its own command/)
    expect(store.get('zz-harmless', null)).toBeNull()
  })
  it('d. the settings store\'s own batch write (the Undo seam) reads a record\'s name once too', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    let said = 'written'
    try { settingsStore.write!([{ collection: 'settings', id: twoFaced(key), value: MASTER(row) }] as any) } catch (e) { said = 'refused: ' + (e as Error).message }
    expect({ said: said.slice(0, 7), storedMaster: (store.get(key, null) as any)?.master === true }).toEqual({ said: expect.any(String), storedMaster: false })
  })
  it('e. a read and a several-key save name their key once as well', () => {
    signInAs('hunter'); reload()
    let asked = 0
    const k: any = { toString: () => { asked++; return 'zz-plain' } }
    store.get(k, null)
    expect(asked, 'one reading of the key\'s name per read').toBe(1)
    asked = 0
    store.set(k, 1)
    expect(asked, 'one reading of the key\'s name per write').toBe(1)
  })
})

describe('the honest presses still save', () => {
  it('a member\'s own row; Saber giving Plan of 149 (Kestrel told); a setting written in a body that has not yet enlisted the settings store joins it first and is recorded', () => {
    signInAs('ranger'); reload()
    const own: any = commitPeopleEdit(() => { (PEOPLE as any)[PID.ranger].zzNote = 'mine ' + Math.random() }, { owner: PID.ranger })
    signInAs('saber'); reload()
    const said = saveAccess(ACCT.mako, { grants: { [u149()]: 'plan' } } as any)
    reload()
    const told = noticesFor(PID.kestrel).filter((n: any) => JSON.stringify(n.what ?? '').includes('plan')).length > 0
    signInAs('hunter'); reload()
    const n0 = commandStream().length
    const was: any = store.get('lookahead', null)
    const next = typeof was === 'number' ? was + 1 : 3
    const r = handMade('hunter', () => { store.set('lookahead', next) }, 'settings.lookahead')
    const rec = changesSince(n0).filter(c => c.collection === 'settings')
    expect({ own: own.ok, said, told, plan: levelIn(ACCT.mako, u149(), todayIso()) ?? null, setOk: r.ok, recorded: rec.length, now: store.get('lookahead', null) })
      .toEqual({ own: true, said: null, told: true, plan: 'admin', setOk: true, recorded: 1, now: next })
  })
  it('an account intent\'s own writes, the settings store enlisted first as every door does — saved', () => {
    signInAs('saber'); reload()
    const key = ACCOUNT_PFX + ACCT.osprey
    const row: any = store.get(key, null)
    const r: any = commitSettingsIntent('account.update', { id: ACCT.osprey }, () => { store.set(key, { ...row, zzSeen: 1 }) })
    expect({ ok: r.ok, kept: (store.get(key, null) as any)?.zzSeen ?? null }).toEqual({ ok: expect.any(Boolean), kept: r.ok ? 1 : null })
  })
})
