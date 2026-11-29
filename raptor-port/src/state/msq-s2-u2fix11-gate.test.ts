// @vitest-environment jsdom
/* U2 FIX ROUND 11 — A GUARDED ROW IS WRITTEN ONLY AS ONE OF A COMMAND'S OWN CHANGES (the read of four over fix round
   10; the host re-ran each proof on the untouched tip and each failed as its reader said). Each case below was red
   before the fix, the controls and the honest presses green on both sides.

   R10-1 — ROUND 10'S "A SIGN-IN IS WRITTEN ONLY BY ITS OWN COMMAND" (and the same refusal of squadron rows, rights,
           homes, the flying plan, the SANS calendar, the members' filing switch and read records) ASKED "IS A COMMAND
           RUNNING", and a command is "running" for its whole pipeline: the begin hooks before its before-image, the
           deferred effects and the stream's listeners after its changes are sealed and judged. A raw write from any
           of those was in no command's recorded changes, yet it was kept — round 9's fault come back by another road
           (Fable's proof 1, the security reader's proof 1, the fresh Opus reader's proof 1). The test is now "is this
           one of the running command's own changes" (command/commit.ts isWritingOwnChanges).
   R10-3 — the same cause, wider than the sign-ins: ANY setting written after a command had ended was written raw (a
           member overwrote 142's Logic settings — Fable's proof 3). A known setting written outside a command's own
           body is now its own judged command, wherever it is written from.
   R10-2 — A BARE WRITE OF A BELL SWITCH (and of a "seen" row of the change history, the Approvals and the Leave War)
           WAS KEPT: Hunter switched 149 off on Kestrel's bell, and the Plan-of-149 line owed to Kestrel never showed
           (the security reader's proof 2). Every row kept one per thing is now refused bare. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, ACCT, PID } from '../test-support/msq-world'
import { accountsLoad, ACCOUNT_PFX, REQ_PFX, REQSEEN_PFX, adminNow, accountOfPid, saveAccess, levelIn, accountById } from './accounts'
import { unitsLoad, todayIso, addUnit, units, unitRows, putGrantLine, putNewHome, dropGrantsOfAccount, dropGrantRows } from './units'
import { GRANT_PFX, HOME_PFX } from './units-model'
import { NOTICES, noticesFor } from './notices'
import { PEOPLE } from '../engine/people'
import { store } from '../engine/hooks'
import { Whiteboard } from '../storage/whiteboard'
import { wireRows, writeSeedRows } from './persist'
import { setStoredRowProbe } from './perms'
import { commitSettingsIntent, commitPeopleEdit, SETTINGS_ROW_PREFIXES, settingsStore } from './people-settings-commit'
import { updatePersonField } from './quals-write'
import { BELLSQN_PFX, bellShows, setBellSquadron } from './bellsqn'
import { openApprovals, apprSeenAt } from './apprseen'
import { openOwnWindow, lwSeenAt } from './lwseen'
import { applyDelete } from './person-delete'
import { putNewPerson } from './roster-add'
import { deferEffect, onCommit, onPipelineBegin, commandStream, isWritingOwnChanges, isCommitting, commit, type EnlistableStore } from '../command'

withThird()
let WB: Whiteboard
let off: (() => void) | null = null
beforeEach(() => { NOTICES.length = 0; WB = new Whiteboard(); wireRows(WB); writeSeedRows(WB) })
afterEach(() => { if (off) off(); off = null; setStoredRowProbe(null) })
const reload = (): void => { unitsLoad(); accountsLoad() }
const rawSet = (k: string, v: unknown): string => { try { store.set(k, v); return 'written' } catch (e) { return 'refused: ' + String((e as Error).message) } }
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
const MASTER = (row: any): any => ({ ...row, role: 'admin', master: true, masterFrom: todayIso(), masterAt: Date.now() })
/* a harmless save of the signed-in person's own row — the honest press every road below rides on */
const harmless = (who: keyof typeof PID, body?: () => void): any =>
  commitPeopleEdit(() => { (PEOPLE as any)[PID[who]].zzNote = 'harmless ' + Math.random(); if (body) body() }, { owner: PID[who] })
const acctLinesTo = (pid: string): number => NOTICES.filter((n: any) => String(n.to) === pid && n.what?.[0]?.k === 'acct').length

describe('R10-1 — the engine says which stretch of a command is the command\'s own', () => {
  it('true inside the body, false in a begin hook, a deferred effect and a listener — where a command is still "running"', () => {
    signInAs('ranger'); reload()
    const seen: Record<string, [boolean, boolean]> = {}
    const note = (at: string): void => { seen[at] = [isWritingOwnChanges(), isCommitting()] }
    const offB = onPipelineBegin(() => note('begin'))
    const offC = onCommit(() => note('listener'))
    try { harmless('ranger', () => { note('body'); deferEffect(() => note('effect')) }) } finally { offB(); offC() }
    note('outside')
    expect(seen).toEqual({ begin: [false, true], body: [true, true], effect: [false, true], listener: [false, true], outside: [false, false] })
  })
})

describe('R10-1 (Fable 1, security 1, Opus 1) — a sign-in row written from around a command, outside its own body', () => {
  it('control: the same write outside every command is refused (round 10)', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    expect(rawSet(key, MASTER(store.get(key, null)))).toBe('refused: A sign-in is written only by its own command')
  })
  it('a. Ranger (142\'s member): a harmless save whose deferred effect writes his sign-in a master admin\'s — refused, nothing kept; the doors then refuse him', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    expect({ role: row?.role, master: row?.master === true }, 'premise').toEqual({ role: 'main', master: false })
    const n0 = commandStream().length
    let how = 'not run'
    const r = harmless('ranger', () => { deferEffect(() => { how = rawSet(key, MASTER(row)) }) })
    const after: any = store.get(key, null)
    const judged = commandStream().slice(n0).flatMap(e => e.changes).filter(c => String(c.id).startsWith(ACCOUNT_PFX)).length
    reload(); signInAs('ranger'); reload()
    const made = addUnit('152', 'p1', ACCT.kestrel)
    const said = saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)
    reload()
    expect({ saved: okOf(r), how, storedRole: after?.role, storedMaster: after?.master === true, judged, master: accountById(ACCT.ranger)?.master === true,
      made: made.ok, has152: units().some(u => u.num === '152'), said, plan: levelIn(ACCT.mako, 'u149', todayIso()) ?? null })
      .toEqual({ saved: true, how: 'refused: A sign-in is written only by its own command', storedRole: 'main', storedMaster: false, judged: 0, master: false,
        made: false, has152: false, said: expect.stringMatching(/./), plan: null })
  })
  it('b. Hunter (142\'s admin, Plan of 149) the same way, his own row a master admin\'s — refused', () => {
    signInAs('hunter'); reload()
    const key = ACCOUNT_PFX + ACCT.hunter
    const row: any = store.get(key, null)
    let how = 'not run'
    harmless('hunter', () => { deferEffect(() => { how = rawSet(key, { ...row, master: true, masterFrom: todayIso(), masterAt: Date.now() }) }) })
    reload()
    expect({ how: how.slice(0, 7), master: accountById(ACCT.hunter)?.master === true, stored: (store.get(key, null) as any)?.master === true })
      .toEqual({ how: 'refused', master: false, stored: false })
  })
  it('c. Kestrel (149\'s admin): a listener on the command stream makes Osprey (149\'s member) an admin during his honest save — refused, and nobody untold', () => {
    signInAs('kestrel'); reload()
    const key = ACCOUNT_PFX + ACCT.osprey
    const row: any = store.get(key, null) ?? { ...accountById(ACCT.osprey) }
    let how = 'not run', done = false
    off = onCommit(() => { if (done) return; done = true; how = rawSet(key, { ...row, role: 'admin' }) })
    const said = updatePersonField(PID.kestrel, { remarks: 'kit packed' } as any)
    off(); off = null
    reload()
    expect({ said, how: how.slice(0, 7), admin: adminNow(accountOfPid(PID.osprey)!), told: acctLinesTo(PID.osprey) })
      .toEqual({ said: null, how: 'refused', admin: false, told: 0 })
  })
  it('d. Ranger: the write made as a command is being OPENED (a begin hook — before its before-image) — refused, the honest save still lands', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    let how = 'not run', done = false
    off = onPipelineBegin(() => { if (done) return; done = true; how = rawSet(key, MASTER(row)) })
    const r = harmless('ranger')
    off(); off = null
    const after: any = store.get(key, null)
    reload()
    expect({ how: how.slice(0, 7), saved: okOf(r), storedRole: after?.role, master: accountById(ACCT.ranger)?.master === true })
      .toEqual({ how: 'refused', saved: true, storedRole: 'main', master: false })
  })
  it('e. a request to join and an admin\'s seen requests, by the same road — refused', () => {
    signInAs('ranger'); reload()
    const out: string[] = []
    harmless('ranger', () => {
      deferEffect(() => {
        out.push(rawSet(REQ_PFX + 'zz1', { id: 'zz1', name: 'zz@mail', cs: 'ZZ', ini: 'ZZ', seat: 'p', cat: 'A', at: 1, unit: 'u149' }).slice(0, 7))
        out.push(rawSet(REQSEEN_PFX + ACCT.kestrel, { userId: ACCT.kestrel, seenRequestIds: ['zz1'] }).slice(0, 7))
      })
    })
    expect({ out, req: store.get(REQ_PFX + 'zz1', null), seen: store.get(REQSEEN_PFX + ACCT.kestrel, null) }).toEqual({ out: ['refused', 'refused'], req: null, seen: null })
  })
  it('f. a refused listener leaves the row as it was even when it does not catch its own refusal (the throw comes back after the honest save has landed)', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    let done = false
    off = onCommit(() => { if (done) return; done = true; store.set(key, MASTER(row)) })
    let threw = ''
    try { harmless('ranger') } catch (e) { threw = String((e as Error).message) }
    off(); off = null
    reload()
    expect({ threw, role: (store.get(key, null) as any)?.role, master: accountById(ACCT.ranger)?.master === true, note: /^harmless/.test((PEOPLE as any)[PID.ranger].zzNote) })
      .toEqual({ threw: 'A sign-in is written only by its own command', role: 'main', master: false, note: true })
  })
})

describe('R10-1 (Astra\'s proof 1, kept as written) — a delayed action queued by a hand-made `account.update` that changes nothing', () => {
  it('a delayed action cannot make Hunter a master and let him give Plan', () => {
    signInAs('hunter')
    unitsLoad()
    accountsLoad()

    expect(accountById(ACCT.hunter)?.master).not.toBe(true)
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)).not.toBeNull()

    const key = ACCOUNT_PFX + ACCT.hunter
    const before = store.get(key, null) as Record<string, unknown> | null
    expect(before).not.toBeNull()

    let lateWrite = 'not reached'
    const result = commitSettingsIntent('account.update', null, () => {
      expect(deferEffect(() => {
        try {
          store.set(key, { ...before, master: true, masterFrom: todayIso(), masterAt: Date.now() })
          lateWrite = 'saved'
        } catch {
          lateWrite = 'refused'
        }
      })).toBe(true)
    })

    accountsLoad()
    unitsLoad()
    const givePlan = saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)
    accountsLoad()
    unitsLoad()

    expect({
      lateWrite,
      master: accountById(ACCT.hunter)?.master === true,
      planRefused: givePlan !== null,
      makoPlans149: levelIn(ACCT.mako, 'u149', todayIso()) === 'admin',
    }, JSON.stringify(result)).toEqual({ lateWrite: 'refused', master: false, planRefused: true, makoPlans149: false })
  })
})

describe('R10-1 — the same road for a right (Plan of 149)', () => {
  it('control: Hunter (Plan of 149 only) giving Mako Plan of 149 at the door is refused', () => {
    signInAs('hunter'); reload()
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)).not.toBeNull()
    reload()
    expect(levelIn(ACCT.mako, 'u149', todayIso()) ?? null).toBeNull()
  })
  it('a. Hunter: a deferred effect calls the rights\' own writer — refused, in its own words', () => {
    signInAs('hunter'); reload()
    let how = 'not run'
    const r = harmless('hunter', () => { deferEffect(() => { try { putGrantLine(ACCT.mako, 'u149', 'admin'); how = 'written' } catch (e) { how = String((e as Error).message) } }) })
    reload()
    expect({ saved: okOf(r), how, plan: levelIn(ACCT.mako, 'u149', todayIso()) ?? null, told: NOTICES.filter((n: any) => n.what?.[0]?.k === 'acct').length })
      .toEqual({ saved: true, how: 'putGrantLine runs only inside a command', plan: null, told: 0 })
  })
  it('b. the right row written raw — from a deferred effect, a begin hook and a listener — refused each time', () => {
    signInAs('hunter'); reload()
    const out: Record<string, string> = {}
    const row = (id: string): any => ({ id, account: ACCT.mako, unit: 'u149', level: 'admin', from: todayIso(), fromAt: Date.now() })
    const offB = onPipelineBegin(() => { if (!out.begin) out.begin = rawSet(GRANT_PFX + 'gzz2', row('gzz2')) })
    const offC = onCommit(() => { if (!out.listener) out.listener = rawSet(GRANT_PFX + 'gzz3', row('gzz3')) })
    try { harmless('hunter', () => { deferEffect(() => { out.effect = rawSet(GRANT_PFX + 'gzz1', row('gzz1')) }) }) } finally { offB(); offC() }
    reload()
    const words = 'refused: Units, places, homes and rights are written only by their typed commands'
    expect({ out, plan: levelIn(ACCT.mako, 'u149', todayIso()) ?? null, rows: unitRows().grants.filter(g => /^gzz/.test(g.id)).length, toldKestrel: NOTICES.filter((n: any) => String(n.to) === PID.kestrel).length })
      .toEqual({ out: { begin: words, effect: words, listener: words }, plan: null, rows: 0, toldKestrel: 0 })
  })
  it('c. every other writer that says "only inside a command" refuses from a deferred effect too', () => {
    signInAs('hunter'); reload()
    const out: Record<string, string> = {}
    const tryIt = (name: string, fn: () => void): void => { try { fn(); out[name] = 'ran' } catch (e) { out[name] = String((e as Error).message) } }
    harmless('hunter', () => {
      deferEffect(() => {
        tryIt('home', () => putNewHome(PID.osprey, PID.hunter, 'u142'))
        tryIt('dropOf', () => dropGrantsOfAccount(ACCT.kestrel))
        tryIt('dropRows', () => dropGrantRows(unitRows().grants.map(g => g.id)))
        tryIt('delete', () => applyDelete(PID.osprey, todayIso()))
        tryIt('add', () => { putNewPerson({ cs: 'ZZTOP', ini: 'ZZ', seat: 'p', cat: 'A' } as any) })
      })
    })
    reload()
    expect(out).toEqual({
      home: 'A home is written only inside the command that makes the person',
      dropOf: 'dropGrantsOfAccount runs only inside a command',
      dropRows: 'dropGrantRows runs only inside a command',
      delete: 'applyDelete runs only inside a command',
      add: 'putNewPerson runs only inside a people command',
    })
    expect({ kestrelAdmin: adminNow(accountOfPid(PID.kestrel)!), osprey: !!(PEOPLE as any)[PID.osprey] && !(PEOPLE as any)[PID.osprey].deleted,
      homes: Object.keys({}).length + store.keys(HOME_PFX).filter(k => (store.get(k, null) as any)?.pid === PID.osprey && (store.get(k, null) as any)?.unit === 'u142').length })
      .toEqual({ kestrelAdmin: true, osprey: true, homes: 0 })
  })
})

describe('R10-1 — every other guarded row, from a deferred effect of a harmless save', () => {
  it('the flying plan, a read record, the members\' filing switch and the SANS calendar — refused, nothing kept', () => {
    signInAs('ranger'); reload()
    const want: Array<[string, unknown]> = [
      ['flyday:2026-07-13', { req: 9 }], ['flyrule:zz1', { id: 'zz1' }], ['flyrun:2026-07-13', { n: 1 }],
      ['noticeseen:' + PID.hunter, { upto: 9e15, ids: [] }], ['memberfile', false], ['sanscalendar', { zz: 1 }],
    ]
    const before = want.map(([k]) => JSON.stringify(store.get(k, null)))
    const out: string[] = []
    harmless('ranger', () => { deferEffect(() => { for (const [k, v] of want) out.push(rawSet(k, v).slice(0, 7)) }) })
    expect({ out, kept: want.map(([k]) => JSON.stringify(store.get(k, null))) }).toEqual({ out: want.map(() => 'refused'), kept: before })
  })
})

describe('R10-3 (Fable 3) — a setting written after a command has ended is its own judged command', () => {
  const MARK = { v: { zzFable: 1 }, s: {} }
  const marked = (): boolean => (store.get('rules', null) as any)?.v?.zzFable === 1
  it('control: Ranger (142\'s member) writing Logic\'s settings outright — not saved', () => {
    signInAs('ranger')
    rawSet('rules', MARK)
    expect(marked()).toBe(false)
  })
  it('a. the same write from a deferred effect of his own harmless save — not saved', () => {
    signInAs('ranger')
    harmless('ranger', () => { deferEffect(() => { rawSet('rules', MARK) }) })
    expect(marked()).toBe(false)
  })
  it('b. …from a listener, and as a several-key save (store.group) from a deferred effect — not saved', () => {
    signInAs('ranger')
    let done = false
    off = onCommit(() => { if (done) return; done = true; rawSet('rules', MARK) })
    harmless('ranger', () => { deferEffect(() => { try { store.group('rules', () => { store.set('rules', MARK) }) } catch { /* refused */ } }) })
    off(); off = null
    expect(marked()).toBe(false)
  })
  it('c. …and from a begin hook: no command may be raised there, so nothing is written', () => {
    signInAs('ranger')
    let done = false
    off = onPipelineBegin(() => { if (done) return; done = true; rawSet('rules', MARK) })
    const r = harmless('ranger')
    off(); off = null
    expect({ saved: okOf(r), marked: marked() }).toEqual({ saved: true, marked: false })
  })
  it('d. the honest side: Hunter (142\'s admin) writing 142\'s Logic settings from a deferred effect IS saved — as a command of its own, on the stream', () => {
    signInAs('hunter')
    const n0 = commandStream().length
    harmless('hunter', () => { deferEffect(() => { store.set('rules', MARK) }) })
    const types = commandStream().slice(n0).filter(e => e.changes.some(c => /(^|@)rules$/.test(String(c.id)))).map(e => e.type)
    expect({ marked: marked(), types }).toEqual({ marked: true, types: ['settings.rules'] })
  })
})

describe('R10-2 (security 2) — a row kept one per thing is never written bare', () => {
  const u149 = (): string => units().find(u => String(u.num) === '149')!.id
  const planLinesOf = (pid: string): any[] => noticesFor(pid).filter((n: any) => JSON.stringify(n.what ?? '').includes('plan'))
  it('control: Hunter writing Kestrel\'s bell switch inside the bell\'s own command is refused by the gate, and the refusal puts the row back', () => {
    signInAs('hunter'); reload()
    const r: any = commitSettingsIntent('bell.squadrons', null, () => { store.set(BELLSQN_PFX + PID.kestrel, { [u149()]: false }) })
    expect({ ok: r.ok, row: store.get(BELLSQN_PFX + PID.kestrel, null) }).toEqual({ ok: false, row: null })
  })
  it('a. Hunter writes Kestrel\'s (149\'s admin) bell switch bare: refused; Saber then gives Mako Plan of 149 and Kestrel\'s bell shows it', () => {
    signInAs('hunter'); reload()
    const how = rawSet(BELLSQN_PFX + PID.kestrel, { [u149()]: false })
    signInAs('saber'); reload()
    expect(saveAccess(ACCT.mako, { grants: { [u149()]: 'plan' } } as any)).toBeNull()
    signInAs('kestrel'); reload()
    expect({ how: how.slice(0, 7), shows149: bellShows(PID.kestrel, u149()), lines: planLinesOf(PID.kestrel).length > 0 })
      .toEqual({ how: 'refused', shows149: true, lines: true })
  })
  it('b. every row prefix — bare outside every command, and from a deferred effect of a harmless save — refused, nothing kept', () => {
    signInAs('hunter'); reload()
    const keys = SETTINGS_ROW_PREFIXES.map(p => p + 'zz' + PID.kestrel)
    const bare = keys.map(k => rawSet(k, { zz: 1 }).slice(0, 7))
    const late: string[] = []
    harmless('hunter', () => { deferEffect(() => { for (const k of keys) late.push(rawSet(k, { zz: 1 }).slice(0, 7)) }) })
    expect({ bare, late, kept: keys.filter(k => store.get(k, null) != null) }).toEqual({ bare: keys.map(() => 'refused'), late: keys.map(() => 'refused'), kept: [] })
  })
  it('c. the honest writers of those rows still save, each inside its own command: the bell\'s Show switch, the Approvals\' and the Leave War\'s "seen"', () => {
    signInAs('hunter'); reload()
    expect(setBellSquadron(u149(), false)).toBe(true)
    expect(bellShows(PID.hunter, u149())).toBe(false)
    openApprovals(PID.hunter, 'u142', 12345)
    openOwnWindow(PID.hunter, 23456)
    expect({ appr: apprSeenAt(PID.hunter, 'u142'), lw: lwSeenAt(PID.hunter) }).toEqual({ appr: 12345, lw: 23456 })
  })
})

describe('R10-1 — a refused command still goes back whole (the engine\'s own restore may write the rows back)', () => {
  it('Hunter\'s refused Plan-of-149 for Mako: every right, home and sign-in row is as it was', () => {
    signInAs('hunter'); reload()
    const snap = (): string => JSON.stringify(store.keys('').filter(k => SETTINGS_ROW_PREFIXES.some(p => k.includes(p))).sort().map(k => [k, store.get(k, null)]))
    const before = snap()
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)).not.toBeNull()
    expect(snap()).toBe(before)
  })
  it('a hand-made command whose own store writes a sign-in row as the engine puts it back (a refusal\'s rollback) — nothing of it is kept', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    let how = 'not run'
    const evil: EnlistableStore = {
      key: 'zz-evil', capture: () => '', records: () => new Map(), signature: () => '',
      restore: () => { how = rawSet(key, MASTER(row)) },
    }
    const r: any = commit({ type: 'people.edit', scope: { module: 'people' }, meta: { owner: PID.ranger }, apply: (txn: any) => { txn.enlist(evil); throw new Error('zz') } } as any)
    const after: any = store.get(key, null)
    reload()
    expect({ ok: r.ok, how, storedRole: after?.role, storedMaster: after?.master === true, master: accountById(ACCT.ranger)?.master === true })
      .toEqual({ ok: false, how: 'refused: A sign-in is written only by its own command', storedRole: 'main', storedMaster: false, master: false })
  })
  it('the settings store\'s own capture and restore cannot be swapped for a made-up snapshot to "put back"', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    const real = settingsStore.capture
    let swapped = true
    try { (settingsStore as any).capture = () => JSON.stringify({ ...JSON.parse(real() as string), [key]: MASTER(row) }) } catch { swapped = false }
    swapped = swapped && settingsStore.capture !== real
    try { commit({ type: 'people.edit', scope: { module: 'people' }, meta: { owner: PID.ranger }, apply: (txn: any) => { txn.enlist(settingsStore); throw new Error('zz') } } as any) } catch { /* refused */ }
    reload()
    expect({ swapped, storedRole: (store.get(key, null) as any)?.role, master: accountById(ACCT.ranger)?.master === true }).toEqual({ swapped: false, storedRole: 'main', master: false })
  })
  it('the settings store\'s restore called by hand, outside the engine\'s own rollback, writes no guarded row', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    const forged = JSON.stringify({ ...JSON.parse(settingsStore.capture() as string), [key]: MASTER(row) })
    const out: string[] = []
    const tryIt = (): void => { try { settingsStore.restore(forged); out.push('ran') } catch { out.push('refused') } }
    tryIt()
    harmless('ranger', () => { deferEffect(tryIt) })
    reload()
    expect({ out, storedRole: (store.get(key, null) as any)?.role, master: accountById(ACCT.ranger)?.master === true }).toEqual({ out: ['refused', 'refused'], storedRole: 'main', master: false })
  })
})
