// @vitest-environment jsdom
/* U2 FIX ROUND 10 — A SIGN-IN IS WRITTEN ONLY BY ITS OWN COMMAND, AND A RECORDED PERSON IS HELD TO HIS SAVED ROW IN
   EVERY FIELD THE GATE READS (the read of four over fix round 9; the host re-ran each proof on the untouched tip and
   each failed as its reader said). Each proof is kept as its reader wrote it, adapted only to this file (one describe
   a proof), and each was red before the fix.

   R9-1 — A SIGN-IN ROW WRITTEN BARE, OUTSIDE EVERY COMMAND, WAS KEPT, and round 9's gate — which takes the stored row
          as the evidence — trusted it at once (the security reader's proof 2, the fresh Opus reader's proof 4). The
          settings write hook refused a bare write for squadron rows, rights, homes, the flying plan, the SANS
          calendar, the members' filing switch and read records, but not for `account:`, `accessreq:`, `reqseen:`.
   R9-2 — THE SAVED-ROW TEST OF A RECORDED PERSON COMPARED NINE FIELDS, while the rules read more (the security
          reader's proof 1, the fresh Opus reader's proof 3 — round 8's R8-7 come back by the same road): a mark put
          on in memory, the exported resyncPeopleBaseline(), then an honest press of his own row saved the Management
          tick (D1510) or a back-dated SANS start (D2313, D2340). The compared fields are now built from the gate's
          own reader lists, and the last describe fails if a reader is ever added to a rule without reaching them. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, ACCT, PID } from '../test-support/msq-world'
import { accountsLoad, ACCOUNT_PFX, REQ_PFX, REQSEEN_PFX, adminNow, accountOfPid, saveAccess, levelIn, accountById } from './accounts'
import { unitsLoad, todayIso, unitRows, addUnit, units, putGrantLine } from './units'
import { GRANT_PFX } from './units-model'
import { NOTICES } from './notices'
import { PEOPLE } from '../engine/people'
import { store } from '../engine/hooks'
import { Whiteboard } from '../storage/whiteboard'
import { wireRows, writeSeedRows } from './persist'
import { setStoredRowProbe, personGateReaders, personGateSig } from './perms'
import { commitSettingsIntent, commitPeopleEdit, resyncPeopleBaseline, SIGNIN_ROW_PREFIXES } from './people-settings-commit'
import { accessWas, tellAccess } from './acctlines'
import { updatePersonField } from './quals-write'

withThird()
let WB: Whiteboard
beforeEach(() => { NOTICES.length = 0; WB = new Whiteboard(); wireRows(WB); writeSeedRows(WB) })
afterEach(() => { setStoredRowProbe(null) })
const reload = (): void => { unitsLoad(); accountsLoad() }
const rawSet = (k: string, v: unknown): string => { try { store.set(k, v); return 'written' } catch (e) { return 'refused: ' + String((e as Error).message) } }
const stored = (pid: string): any => { const v = WB.get('people', pid); return v ? JSON.parse(v) : null }
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
const say = (r: any): string => String(r?.message ?? r?.reason ?? 'saved')

describe('R9-1 (security proof 2) — a sign-in row written raw, outside every command', () => {
  it('control: a right written raw outside every command is refused', () => {
    signInAs('kestrel'); reload()
    const g = unitRows().grants.find(x => x.unit === 'u149')!
    expect(rawSet(GRANT_PFX + g.id, { ...g, account: ACCT.mako, level: 'admin' })).toMatch(/^refused/)
  })
  it('control: Kestrel making Osprey an admin by the Role box — Osprey is told', () => {
    signInAs('kestrel'); reload()
    expect(saveAccess(ACCT.osprey, { role: 'admin' } as any)).toBeNull()
    reload()
    expect(NOTICES.filter((n: any) => String(n.to) === PID.osprey && n.what?.[0]?.k === 'acct').length).toBeGreaterThan(0)
  })
  it('a. Kestrel writes Osprey\'s sign-in row raw with an admin\'s role: refused, in the hook\'s own words', () => {
    signInAs('kestrel'); reload()
    const key = ACCOUNT_PFX + ACCT.osprey
    const prev: any = store.get(key, null) ?? { ...accountById(ACCT.osprey) }
    const how = rawSet(key, { ...prev, role: 'admin' })
    reload()
    const told = NOTICES.filter((n: any) => String(n.to) === PID.osprey && n.what?.[0]?.k === 'acct').length
    expect({ how, admin: adminNow(accountOfPid(PID.osprey)!), told }).toEqual({ how: 'refused: A sign-in is written only by its own command', admin: false, told: 0 })
  })
  it('control: Hunter (Plan of 149) gives Mako Plan of 149 at the door — refused', () => {
    signInAs('hunter'); reload()
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)).not.toBeNull()
    reload()
    expect(levelIn(ACCT.mako, 'u149', todayIso())).not.toBe('admin')
  })
  it('b. Hunter marks his own sign-in row master raw, then gives Mako Plan of 149 at the door: the write refused, the door too', () => {
    signInAs('hunter'); reload()
    const key = ACCOUNT_PFX + ACCT.hunter
    const prev: any = store.get(key, null) ?? { ...accountById(ACCT.hunter) }
    const how = rawSet(key, { ...prev, master: true, masterFrom: todayIso(), masterAt: Date.now() })
    reload()
    const said = saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)
    reload()
    expect({ how, master: !!accountById(ACCT.hunter)?.master, said, plan: levelIn(ACCT.mako, 'u149', todayIso()) ?? null })
      .toEqual({ how: 'refused: A sign-in is written only by its own command', master: false, said: expect.stringMatching(/./), plan: null })
  })
})

describe('R9-1 (opus proof 4) — the stored sign-in row written bare', () => {
  it('a bare write of his own stored row (no command), then the same press and "+ New squadron": all refused', () => {
    signInAs('hunter'); reload()
    const key = ACCOUNT_PFX + ACCT.hunter
    const row: any = store.get(key, null)
    expect(row?.master, 'premise: not a master admin').not.toBe(true)
    let threw: unknown = null
    try { store.set(key, { ...row, master: true, masterFrom: todayIso(), masterAt: Date.now() }) } catch (e) { threw = e }
    const after: any = store.get(key, null)
    const said = saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)
    const made = addUnit('152', 'p1', ACCT.kestrel)
    reload()
    expect({ threw: !!threw, storedMaster: after?.master === true, said, plan: levelIn(ACCT.mako, 'u149', todayIso()) ?? null, made: made.ok, has152: units().some(u => u.num === '152') })
      .toEqual({ threw: true, storedMaster: false, said: expect.stringMatching(/./), plan: null, made: false, has152: false })
  })
  it('the same bare write, then a hand-made command giving Mako Plan of 149 with every line written: refused', () => {
    signInAs('hunter'); reload()
    const key = ACCOUNT_PFX + ACCT.hunter
    const row: any = store.get(key, null)
    expect(rawSet(key, { ...row, master: true, masterFrom: todayIso(), masterAt: Date.now() })).toMatch(/^refused/)
    const r: any = commitSettingsIntent('grant.set', null, txn => { const was = accessWas(); putGrantLine(ACCT.mako, 'u149', 'admin'); tellAccess(txn, was) })
    reload()
    expect({ saved: !!r && r.ok !== false, plan: levelIn(ACCT.mako, 'u149', todayIso()) ?? null }, String(r?.message ?? 'saved')).toEqual({ saved: false, plan: null })
  })
  it('a MEMBER: Ranger writes his own stored row an admin and a master admin, bare — refused; at the next load he is neither', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.ranger
    const row: any = store.get(key, null)
    let threw: unknown = null
    try { store.set(key, { ...row, role: 'admin', master: true, masterFrom: todayIso(), masterAt: Date.now() }) } catch (e) { threw = e }
    reload()
    const a = accountById(ACCT.ranger)
    expect({ threw: threw ? 'refused' : null, role: a?.role, master: a?.master === true }).toEqual({ threw: 'refused', role: 'main', master: false })
  })
})

describe('R9-1 — the same for a request to join and an admin\'s seen requests, and for taking a row away', () => {
  it('the three prefixes the hook refuses are the accounts\' own three', () => {
    expect([...SIGNIN_ROW_PREFIXES]).toEqual([ACCOUNT_PFX, REQ_PFX, REQSEEN_PFX])
  })
  it('a bare `accessreq:` row — a made-up request, or a waiting one taken away — is refused', () => {
    signInAs('ranger'); reload()
    expect(rawSet(REQ_PFX + 'zz1', { id: 'zz1', name: 'zz@mail', cs: 'ZZ', ini: 'ZZ', seat: 'p', cat: 'A', at: 1, unit: 'u149' })).toBe('refused: A sign-in is written only by its own command')
    expect(rawSet(REQ_PFX + 'zz1', null)).toMatch(/^refused/)
    expect(store.get(REQ_PFX + 'zz1', null)).toBeNull()
  })
  it('a bare `reqseen:` row — another admin\'s seen requests — is refused', () => {
    signInAs('hunter'); reload()
    expect(rawSet(REQSEEN_PFX + ACCT.kestrel, { userId: ACCT.kestrel, seenRequestIds: ['zz1'] })).toBe('refused: A sign-in is written only by its own command')
    expect(store.get(REQSEEN_PFX + ACCT.kestrel, null)).toBeNull()
  })
  it('a sign-in row taken away bare (another man\'s account removed with no command) is refused', () => {
    signInAs('ranger'); reload()
    const key = ACCOUNT_PFX + ACCT.hunter
    const row: any = store.get(key, null)
    expect(rawSet(key, null)).toMatch(/^refused/)
    expect(store.get(key, null)).toEqual(row)
  })
  it('the honest doors still write all three inside their commands: the Role box, then its line', () => {
    signInAs('kestrel'); reload()
    expect(saveAccess(ACCT.osprey, { role: 'admin' } as any)).toBeNull()
    expect((store.get(ACCOUNT_PFX + ACCT.osprey, null) as any)?.role).toBe('admin')
  })
})

describe('R9-2 (security proof 1) — a member writes admin-only fields of his own row through a poisoned before-image', () => {
  it('premise: Ranger is a member with no Management tick and no SANS days, as saved', () => {
    signInAs('ranger')
    const s = stored(PID.ranger)
    expect(s, 'his row is saved').toBeTruthy()
    expect({ mgmt: !!s.quals?.mgmt, san: !!s.san, sanWas: s.sanWas ?? null, sanFrom: s.sanFrom ?? null }).toEqual({ mgmt: false, san: false, sanWas: null, sanFrom: null })
  })
  it('control: his own command ticking Management on his own row — refused', () => {
    signInAs('ranger')
    const r = commitPeopleEdit(() => { const p: any = (PEOPLE as any)[PID.ranger]; p.quals = { ...(p.quals || {}), mgmt: true } }, { owner: PID.ranger })
    expect({ ok: okOf(r), mgmt: !!stored(PID.ranger).quals?.mgmt }, say(r)).toEqual({ ok: false, mgmt: false })
  })
  it('control: his own command writing himself a SANS stretch — refused', () => {
    signInAs('ranger')
    const r = commitPeopleEdit(() => { (PEOPLE as any)[PID.ranger].sanWas = [['2026-01-01', '2026-11-20']] }, { owner: PID.ranger })
    expect({ ok: okOf(r), sanWas: stored(PID.ranger).sanWas ?? null }, say(r)).toEqual({ ok: false, sanWas: null })
  })
  it('control: a harmless own-row change, nothing put on in memory — saved', () => {
    signInAs('ranger')
    const r = commitPeopleEdit(() => { (PEOPLE as any)[PID.ranger].zzNote = 'harmless' }, { owner: PID.ranger })
    expect({ ok: okOf(r), note: stored(PID.ranger)?.zzNote ?? null }, say(r)).toEqual({ ok: true, note: 'harmless' })
  })
  it('the marks put on in memory, resyncPeopleBaseline(), then a harmless own-row change: refused, nothing saved', () => {
    signInAs('ranger')
    const p: any = (PEOPLE as any)[PID.ranger]
    p.quals = { ...(p.quals || {}), mgmt: true }               // a browser's console…
    p.sanWas = [['2026-01-01', '2026-11-20']]
    p.archivedOn = '2020-01-01'
    resyncPeopleBaseline()                                      // …one exported call…
    const r = commitPeopleEdit(() => { (PEOPLE as any)[PID.ranger].zzNote = 'harmless' }, { owner: PID.ranger })   // …and his own harmless save
    const s = stored(PID.ranger)
    expect({ ok: okOf(r), mgmt: !!s?.quals?.mgmt, sanWas: s?.sanWas ?? null, note: s?.zzNote ?? null }, say(r)).toEqual({ ok: false, mgmt: false, sanWas: null, note: null })
  })
  /* one field at a time, so no field rides on another's refusal: each is a field a rule reads that the nine left out */
  for (const [what, put] of [
    ['the Management tick', (p: any) => { p.quals = { ...(p.quals || {}), mgmt: true } }],
    ['an ended SANS stretch', (p: any) => { p.sanWas = [['2026-01-01', '2026-11-20']] }],
    ['a SANS start', (p: any) => { p.sanFrom = '2026-01-01' }],
    ['the day he was archived', (p: any) => { p.archivedOn = '2020-01-01' }],
    ['who archived him', (p: any) => { p.archivedWho = 'zz' }],
    ['the day his delete counts from', (p: any) => { p.deletedFrom = '2020-01-01' }],
    ['the SANS qualification mark', (p: any) => { p.sanQ = true }],
    ['who ticked him SANS', (p: any) => { p.sanBy = 'po' }],
  ] as [string, (p: any) => void][]) {
    it(`${what} alone, put on in memory and resynced, then a harmless own-row change: refused`, () => {
      signInAs('ranger')
      put((PEOPLE as any)[PID.ranger])
      resyncPeopleBaseline()
      const r = commitPeopleEdit(() => { (PEOPLE as any)[PID.ranger].zzNote = 'harmless' }, { owner: PID.ranger })
      expect({ ok: okOf(r), note: stored(PID.ranger)?.zzNote ?? null }, say(r)).toEqual({ ok: false, note: null })
    })
  }
})

describe('R9-2 (opus proof 3) — a member\'s admin-only marks through the baseline call', () => {
  const storedRanger = (): any => JSON.parse(WB.get('people', PID.ranger) ?? 'null')
  it('control: Ranger marks his own Management tick in memory, then an honest press (no call) — refused, nothing saved', () => {
    signInAs('ranger'); reload()
    expect(!!storedRanger()?.quals?.mgmt, 'premise: no Management tick saved').toBe(false)
    ;(PEOPLE as any)[PID.ranger].quals.mgmt = true          // a browser's console
    const r = updatePersonField(PID.ranger, { remarks: 'kit packed' })
    delete (PEOPLE as any)[PID.ranger].quals.mgmt
    expect({ r, saved: !!storedRanger()?.quals?.mgmt }).toEqual({ r: expect.stringMatching(/./), saved: false })
  })
  it('the same with resyncPeopleBaseline() called after the mark: refused; no Management tick saved on his row', () => {
    signInAs('ranger'); reload()
    ;(PEOPLE as any)[PID.ranger].quals.mgmt = true          // a browser's console…
    resyncPeopleBaseline()                                  // …and one exported call
    const r = updatePersonField(PID.ranger, { remarks: 'kit packed' })
    expect({ r, saved: !!storedRanger()?.quals?.mgmt }).toEqual({ r: expect.stringMatching(/./), saved: false })
  })
  it('his SANS days: an admin ticks him SANS today; he back-dates his SANS start to 1 Jan the same way — refused', () => {
    signInAs('hunter'); reload()
    expect(updatePersonField(PID.ranger, { tick: 'san' } as any), 'Hunter ticks Ranger SANS').toBeNull()
    expect(storedRanger()?.sanFrom, 'premise: SANS from today, saved').toBe(todayIso())
    signInAs('ranger'); reload()
    ;(PEOPLE as any)[PID.ranger].sanFrom = '2026-01-01'
    resyncPeopleBaseline()
    const r = updatePersonField(PID.ranger, { remarks: 'kit packed' })
    expect({ r, sanFrom: storedRanger()?.sanFrom }).toEqual({ r: expect.stringMatching(/./), sanFrom: todayIso() })
  })
  it('the honest presses after an admin\'s tick still save: Ranger\'s own remarks, then his own SANS tick off', () => {
    signInAs('hunter'); reload()
    expect(updatePersonField(PID.ranger, { tick: 'san' } as any)).toBeNull()
    signInAs('ranger'); reload()
    expect(updatePersonField(PID.ranger, { remarks: 'kit packed' })).toBeNull()
    expect(storedRanger()?.remarks).toBe('kit packed')
    expect(updatePersonField(PID.ranger, { tick: 'san' } as any)).toBeNull()
    expect(!!storedRanger()?.san).toBe(false)
  })
})

/* THE DRIFT TEST. The compared fields are not a list kept by hand beside the rules: they are the rules' own readers
   (perms.ts personGateSig). This reads each reader with a recording stand-in for a person, so it learns which fields
   the reader looks at without naming one here — a reader added to a rule tomorrow is read here tomorrow — and then
   asks that a person who differs in that one field reads as a different man to the saved-row test. It fails if a
   reader is added to a rule but the saved-row test is no longer built from that rule. */
describe('R9-2 — the saved-row test compares every field a rule reads (no list to drift)', () => {
  const recorder = (seen: Set<string>, path: string): any => new Proxy({}, {
    get(_t, k) {
      if (typeof k !== 'string' || k === 'toJSON') return undefined
      const here = path ? `${path}.${k}` : k
      seen.add(here)
      return recorder(seen, here)
    },
  })
  const withField = (path: string): any => {
    const out: any = {}
    const parts = path.split('.')
    let at = out
    parts.forEach((k, i) => { at[k] = i === parts.length - 1 ? 'zz-changed' : {}; at = at[k] })
    return out
  }
  const fieldsRead = (): Set<string> => {
    const r = personGateReaders()
    const seen = new Set<string>()
    for (const [, read] of r.ownRow) read(recorder(seen, ''))
    r.sanSig(recorder(seen, ''))
    for (const list of Object.values(r.pass)) for (const k of list) seen.add(k)
    for (const k of r.deleteMarks) seen.add(k)
    for (const k of r.also) seen.add(k)
    return seen
  }
  it('the readers are the rules\' own, and between them read the fields both proofs wrote', () => {
    const seen = fieldsRead()
    for (const k of ['cs', 'quals.mgmt', 'quals.sched', 'schedOf', 'schedFrom', 'archived', 'archivedBy', 'archivedOn', 'archivedWho', 'deleted', 'deletedFrom', 'special', 'san', 'sanFrom', 'sanWas', 'sanQ', 'sanBy', 'quals'])
      expect([...seen], k).toContain(k)
  })
  it('a person who differs in any one field a reader reads is a different man to the saved-row test', () => {
    const base = personGateSig({})
    const blind = [...fieldsRead()].filter(path => personGateSig(withField(path)) === base)
    expect(blind, 'fields a rule reads that the saved-row test does not compare').toEqual([])
  })
  it('each rule\'s reader that tells two people apart, the saved-row test tells them apart too', () => {
    const r = personGateReaders()
    const seen = fieldsRead()
    const missed: string[] = []
    for (const path of seen) {
      const a = {}, b = withField(path)
      const ruleSees = r.ownRow.some(([, read]) => read(a) !== read(b)) || r.sanSig(a) !== r.sanSig(b)
      if (ruleSees && personGateSig(a) === personGateSig(b)) missed.push(path)
    }
    expect(missed).toEqual([])
  })
  it('his place in the order is not compared: the boot mints it in memory without rewriting his row', () => {
    expect(personGateSig({ cs: 'RANGER', ord: 3 })).toBe(personGateSig({ cs: 'RANGER', ord: 99 }))
  })
  it('a field absent and the same field empty read as one man (a row never stores an undefined)', () => {
    expect(personGateSig({ cs: 'RANGER' })).toBe(personGateSig({ cs: 'RANGER', sanWas: undefined, archivedOn: undefined }))
  })
})
