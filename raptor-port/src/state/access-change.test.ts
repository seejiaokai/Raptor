// @vitest-environment jsdom
/* WHAT IS AN ACCESS CHANGE (his D4590; the plan docs/superpowers/plans/2026-12-26-undo-one-squadron-at-a-time.md §3), WRITTEN BY HAND and never read off the code's own
   function: a line for every field of every kind of row it is read from, one for every kind of settings row there is, and one for every door. A sign-in row that gains
   a field, or the settings a new kind of row, fails here until somebody has said which it is: left unsaid, a new way of changing who may do what would leave the Undo
   of the other squadron's standing. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Change } from '../command'
import { signInAs, withThird } from '../test-support/msq-world'
import { ACCT, PEOPLE, PID, addUnit, call, cs, done, file, give, moveUnit, name, note, ok, places, rawEnter, role, saveAccess, setPlace, start, third, tick, updateAccount, updatePersonField } from '../test-support/undo-access-kit'
import { archivePerson, postOut, restoreArchivedAs, restoreArchivedPerson, undoPostOut } from '../leavewar/sync'
import { _timelineEntries } from '../undo/timeline'
import { ACCESS_REQS, accountById, addAccount, addPersonAndAccount, approveRequest, approveRequestNew, declineRequest, linkablePeople, requestAccess, setMaster, type Account } from './accounts'
import { isAccessChange, accessFacts, standsNow, type FactKind } from './access-change'
import { setMembersFile } from './memberfile'
import { SETTINGS_KEYS, SETTINGS_ROW_PREFIXES } from './people-settings-commit'
import { deletePerson } from './person-delete'
import { addRosterPerson } from './roster-add'
import { removeGrant, setGrant, setHome, todayIso } from './units'
import type { Grant, Place, Unit, UnitPlace } from './units-model'

const ch = (collection: string, id: string, before: unknown, after: unknown): Change => ({ collection, id, op: after == null ? 'delete' : 'put', before, after }) as any
const kinds = (l: readonly Change[]): FactKind[] => accessFacts(l).map(f => f.kind)
type Line<T> = { [K in keyof Required<T>]: [other: unknown, is: FactKind[]] }

describe('every field of the rows it is read from', () => {
  const signin: Line<Account> = {
    name: ['new', ['name']], role: ['admin', ['role']], pid: ['prowler', ['signin']], on: [false, ['on']], master: [true, ['master']],
    /* not: the row's key; the days and the moments; where his history starts; how he was suspended; the Plans a master admin held before */
    id: ['x', []], offBy: ['po', []], seenFrom: [{ at: 5 }, []], createdAt: [5, []], masterFrom: ['2026-07-20', []], pidFrom: ['2026-07-20', []], adminOf: ['u149', []], adminFrom: ['2026-07-20', []],
    adminAt: [5, []], masterAt: [5, []], kept: [{ u149: 5 }, []],
  }
  const right: Line<Grant> = { account: ['a2', ['right', 'right']], unit: ['u150', ['right', 'right']], level: ['admin', ['right']], id: ['x', []], from: ['2026-07-20', []], first: [true, []], fromAt: [5, []] }
  const unit: Line<Unit> = { num: ['143', ['squadron']], id: ['x', []], kind: ['x', []], parent: ['u1', []], slot: [3, []] }
  const place: Line<Place> = { name: ['Bravo', ['placeName']], tz: ['Asia/Tokyo', ['placeTz']], id: ['x', []] }
  const at: Line<UnitPlace> = { place: ['p2', ['at']], unit: ['u149', ['at', 'at']], from: ['2026-07-21', ['at', 'at']], id: ['x', []] }
  const ROWS: [string, string, any, Line<any>, string, string][] = [
    ['a sign-in', 'account:a1', { id: 'a1', name: 'old', role: 'main', pid: 'bane', on: true }, signin, 'accounts.ts', 'Account'],
    ['a right', 'grant:g1', { id: 'g1', account: 'a1', unit: 'u149', level: 'view' }, right, 'units-model.ts', 'Grant'],
    ['a squadron', 'unit:u1', { id: 'u1', num: '142', kind: 'sqn', slot: 1 }, unit, 'units-model.ts', 'Unit'],
    ['a place', 'place:p1', { id: 'p1', name: 'Alpha', tz: 'Asia/Singapore' }, place, 'units-model.ts', 'Place'],
    ['where a squadron is', 'unitplace:up1', { id: 'up1', unit: 'u142', place: 'p1', from: '2026-07-20' }, at, 'units-model.ts', 'UnitPlace'],
  ]
  describe.each(ROWS)('%s', (_n, id, row, table, src, type) => {
    it('has just these fields', () => {
      const body = new RegExp(`export interface ${type} \\{([^\\n]*)\\}`).exec(readFileSync(join(__dirname, src), 'utf8'))![1]!
      expect(body.split(';').map(f => /^\s*(\w+)\??:/.exec(f)?.[1]).filter(Boolean).sort()).toEqual(Object.keys(table).sort())
    })
    it.each(Object.entries(table) as [string, [unknown, FactKind[]]][])('%s', (field, [other, is]) => { expect(kinds([ch('settings', id, row, { ...row, [field]: other })])).toEqual(is) })
    it('written again as it stood: nothing', () => { expect(kinds([ch('settings', id, row, { ...row })])).toEqual([]) })
  })
  it('there or gone: a sign-in, a right, a squadron, a place', () => {
    expect(ROWS.map(([, id, row]) => [kinds([ch('settings', id, null, row)]), kinds([ch('settings', id, row, null)])].map(k => k[0]))).toEqual([['signin', 'signin'], ['right', 'right'], ['squadron', 'squadron'], ['place', 'place'], ['at', 'at']])
  })
  it('of a man’s own record his callsign alone, and only where he had one before and has one after', () => {
    const p: any = { ...(PEOPLE as any)[PID.ranger], archived: false, deleted: false, sans: false, sxo: false }
    for (const k of Object.keys(p)) expect([k, kinds([ch('people', PID.ranger, p, { ...p, [k]: k === 'cs' ? 'Rex' : { other: 1 } })])]).toEqual([k, k === 'cs' ? ['callsign'] : []])
    expect([kinds([ch('people', PID.ranger, null, p)]), kinds([ch('people', PID.ranger, p, null)])]).toEqual([[], []])
  })
  it('one right over two rows in one Save, and one record written twice in one step: each judged from first to last', () => {
    const g = (id: string, level: string) => ({ id, account: 'a1', unit: 'u149', level })
    expect(kinds([ch('settings', 'grant:g1', g('g1', 'view'), null), ch('settings', 'grant:g2', null, g('g2', 'view'))])).toEqual([])
    expect(kinds([ch('settings', 'grant:g2', null, g('g2', 'admin')), ch('settings', 'grant:g1', g('g1', 'view'), null)])).toEqual(['right'])
    expect(kinds([ch('settings', 'grant:g1', null, g('g1', 'admin')), ch('settings', 'grant:g1', g('g1', 'admin'), null)])).toEqual([])
  })
})

describe('every kind of settings row there is', () => {
  const ACCESS = ['account:', 'grant:', 'unit:', 'unitplace:', 'place:']
  /* requests, what each person has seen, his own colours, bug reports, the flying plan; which squadron a man is in (no button moves one today) */
  const NOT = ['accessreq:', 'reqseen:', 'seen:', 'noticeseen:', 'apprseen:', 'lwseen:', 'bellsqn:', 'bugreport:', 'bugseen:', 'sqncol:', 'flyday:', 'flyrule:', 'flyrun:', 'home:']
  const KEYS = ['rules', 'stores', 'cxreasons', 'daytpl', 'dutytpl', 'wavetpl', 'wavehide', 'qualcols', 'lookahead', 'secdefault', 'wavedefault', 'insights', 'sanscalendar', 'memberfile']
  it('is one of these', () => { expect([...SETTINGS_ROW_PREFIXES].sort()).toEqual([...ACCESS, ...NOT].sort()); expect([...SETTINGS_KEYS].sort()).toEqual([...KEYS].sort()) })
  const row = { id: 'x1', account: 'a1', unit: 'u149', level: 'admin', name: 'n', role: 'admin', pid: 'bane', num: '7', place: 'p1', from: '2026-07-20', tz: 'UTC' }
  it('and only the five of access say anything', () => {
    expect(NOT.map(p => `${p}x1`).concat(KEYS, KEYS.map(k => `u149@${k}`)).filter(id => kinds([ch('settings', id, null, row), ch('settings', id + '2', row, null)]).length)).toEqual([])
    expect(ACCESS.filter(p => !kinds([ch('settings', p + 'x1', null, row)]).length)).toEqual([])
  })
  it('nor does any other store', () => { expect(['inputs', 'plan', 'weeks', 'lw.recs', 'trk.students', 'notices'].flatMap(c => kinds([ch(c, 'account:x', null, row)]))).toEqual([]) })
})

describe('every door', () => {
  withThird()
  /* what the steps of these presses changed of who may do what */
  const made = (press: () => unknown): FactKind[] => { start(); press(); expect(_timelineEntries().length, 'SET-UP no step').toBeGreaterThan(0); return [...new Set(_timelineEntries().flatMap(e => accessFacts(e.forward).map(f => f.kind)))].sort() }
  const kite = { cs: 'Kite', ini: 'KT', seat: 'FCP', cat: 'C' } as any
  const idOf = (c: string) => Object.keys(PEOPLE as any).find(k => (PEOPLE as any)[k].cs === c && !(PEOPLE as any)[k].deleted)!
  const asks = () => { signInAs('stranger'); ok(requestAccess(kite, 'u142')); start(); return ACCESS_REQS.find(r => r.name === 'stranger')!.id }
  const NEW: FactKind[] = ['master', 'name', 'on', 'role', 'signin']
  it.each<[string, () => unknown, FactKind[]]>([
    ['a sign-in given to a man of the roster', () => ok(addAccount('newman', linkablePeople()[0]!, 'main')), NEW],
    ['a sign-in name', () => name(ACCT.ranger, 'r1'), ['name']],
    ['a role', () => role(ACCT.ranger, 'admin'), ['role']],
    ['a sign-in suspended', () => ok(updateAccount(ACCT.ranger, { on: false })), ['on']],
    ['the master mark, by its own door', () => done(setMaster(ACCT.kestrel, true)), ['master']],
    ['the master mark, by the one Save: his Plan ends with it', () => ok(saveAccess(ACCT.hunter, { role: 'admin', master: true })), ['master', 'right']],
    ['View given', () => give(ACCT.osprey, 'u142', 'view'), ['right']],
    ['Plan lowered to View', () => give(ACCT.hunter, 'u149', 'view'), ['right']],
    ['a right by the Squadrons page', () => done(setGrant(ACCT.osprey, 'u142', 'view', PID.osprey)), ['right']],
    ['a right ended there', () => done(removeGrant(ACCT.ranger, 'u149')), ['right']],
    ['one Save of three things', () => ok(saveAccess(ACCT.ranger, { name: 'r1', role: 'admin', grants: { u149: 'none' } })), ['name', 'right', 'role']],
    ['a squadron added', () => done(addUnit('151', 'p1', ACCT.kestrel)), ['at', 'right', 'squadron']],
    ['a squadron moved to a place there is', () => { done(moveUnit('u149', { name: 'Bravo', tz: 'Asia/Tokyo' })); start(); done(moveUnit('u142', places().find(p => p.name === 'Bravo')!.id)) }, ['at']],
    ['…to a new place', () => done(moveUnit('u142', { name: 'Bravo', tz: 'Asia/Tokyo' })), ['at', 'place', 'placeName', 'placeTz']],
    ['a place renamed', () => done(setPlace({ id: 'p1', name: 'Alpha', tz: places().find(p => p.id === 'p1')!.tz })), ['placeName']],
    ['a place’s time zone', () => done(setPlace({ id: 'p1', name: places().find(p => p.id === 'p1')!.name, tz: 'Asia/Tokyo' })), ['placeTz']],
    ['a callsign on Quals', () => call(PID.ranger, 'Rex'), ['callsign']],
    ['a request approved: it gives a sign-in', () => { const id = asks(); ok(approveRequest(id, linkablePeople()[0]!, 'main')) }, NEW],
    ['a request approved for a man not on the roster yet', () => { const id = asks(); ok(approveRequestNew(id, kite, 'main')) }, NEW],
    ['a person and his sign-in added together', () => ok(addPersonAndAccount('newman', kite, 'main')), NEW],
    ['a man with a sign-in archived', () => expect(archivePerson(PID.ranger).bad).toBeNull(), ['on', 'right']],
    ['…restored', () => { expect(archivePerson(PID.ranger).bad).toBeNull(); start(); expect(restoreArchivedPerson(PID.ranger, todayIso())).toBe(true) }, ['on']],
    ['…restored under a changed callsign', () => { expect(archivePerson(PID.ranger).bad).toBeNull(); start(); expect(restoreArchivedAs(PID.ranger, 'Rex', todayIso())).toBeNull() }, ['callsign', 'on']],
    ['a man with no sign-in restored under a changed callsign', () => { ok(addRosterPerson(kite, todayIso())); expect(archivePerson(idOf('Kite')).bad).toBeNull(); const k = idOf('Kite'); start(); expect(restoreArchivedAs(k, 'Kestral', todayIso())).toBeNull() }, ['callsign']],
    ['a man with a sign-in deleted', () => expect(deletePerson(PID.osprey)).toBeNull(), ['master', 'name', 'on', 'role', 'signin']],
  ])('%s: an access change', (_n, press, is) => { expect(made(press)).toEqual([...is].sort()) })

  it.each<[string, () => unknown]>([
    ['a Quals tick', () => tick(PID.ranger, 'sxo')],
    ['CAT', () => ok(updatePersonField(PID.ranger, { cat: 'D' } as any))],
    ['remarks on Quals', () => ok(updatePersonField(PID.ranger, { remarks: 'Hello' } as any))],
    ['a man with no sign-in added', () => ok(addRosterPerson(kite, todayIso()))],
    ['…archived', () => { ok(addRosterPerson(kite, todayIso())); start(); expect(archivePerson(idOf('Kite')).bad).toBeNull() }],
    ['…restored under his own callsign', () => { ok(addRosterPerson(kite, todayIso())); expect(archivePerson(idOf('Kite')).bad).toBeNull(); const k = idOf('Kite'); start(); expect(restoreArchivedPerson(k, todayIso())).toBe(true) }],
    ['…deleted', () => { ok(addRosterPerson(kite, todayIso())); start(); expect(deletePerson(idOf('Kite'))).toBeNull() }],
    ['a request refused', () => { const id = asks(); ok(declineRequest(id)) }],
    ['the members’ filing switch', () => setMembersFile(false)],
    ['an input', () => file(PID.ranger, 'Duty')],
    ['a day note', () => note(0, 'N')],
    ['a man moved to another squadron (no button does it today)', () => done(setHome(PID.ranger, 'u149'))],
    ['a posting out still to come, of a man with no sign-in', () => { ok(addRosterPerson(kite, todayIso())); start(); expect(postOut(idOf('Kite'), '2026-08-20', 'overseas')).toBe(true) }],
  ])('%s: none', (_n, press) => { expect(made(press)).toEqual([]) })
  it('a posting out that takes his sign-in away with it is one', () => { expect(made(() => { rawEnter('u149'); expect(postOut(PID.osprey, todayIso(), 'delete')).toBe(true) })).toContain('on') })
})

/* his D4614: archiving, restoring, posting out or deleting a man WITH A SIGN-IN counts as one, whatever it does to the sign-in itself */
describe('an act on a man with a sign-in is one, though no fact of his moves', () => {
  withThird()
  const last = () => _timelineEntries().at(-1)!.forward
  const off = () => { start(); give(ACCT.ranger, 'u149', 'none'); give(ACCT.ranger, third.u150, 'none'); ok(updateAccount(ACCT.ranger, { on: false })); start() }
  it.each<[string, () => unknown]>([
    ['posted out from a later day', () => { start(); expect(postOut(PID.ranger, '2026-08-20', 'overseas')).toBe(true) }],
    ['…to be deleted then', () => { start(); expect(postOut(PID.ranger, '2026-08-20', 'delete')).toBe(true) }],
    ['posted out from today, SANS: he keeps his sign-in', () => { start(); expect(postOut(PID.ranger, todayIso(), 'sans')).toBe(true) }],
    ['archived, his sign-in suspended already', () => { off(); expect(archivePerson(PID.ranger).bad).toBeNull() }],
  ])('%s', (_n, press) => { press(); expect([accessFacts(last()), isAccessChange(last())]).toEqual([[], true]) })
  it('the date alone taken off again is none; nor is a Quals tick, or his input', () => {
    start(); expect(postOut(PID.ranger, '2026-08-20', 'overseas')).toBe(true); expect(undoPostOut(PID.ranger)).toBe(true); expect(isAccessChange(last())).toBe(false)
    tick(PID.ranger, 'sxo'); expect(isAccessChange(last())).toBe(false); file(PID.ranger, 'Duty'); expect(isAccessChange(last())).toBe(false)
  })
})

describe('the same fact today', () => {
  withThird()
  it('each kind, as his change left it, and as it was once taken back by hand', () => {
    start(); const tz = places().find(p => p.id === 'p1')!.tz, was = { cs: cs(PID.ranger), name: accountById(ACCT.ranger)!.name, place: places().find(p => p.id === 'p1')!.name }
    const facts = (press: () => unknown) => { press(); return accessFacts(_timelineEntries().at(-1)!.forward) }
    const both = (press: () => unknown, back: () => unknown) => { const f = facts(press); expect(f.map(standsNow)).toEqual(f.map(x => x.is)); back(); expect(f.map(standsNow)).toEqual(f.map(x => x.was)) }
    both(() => name(ACCT.ranger, 'r1'), () => name(ACCT.ranger, was.name)); both(() => role(ACCT.ranger, 'admin'), () => role(ACCT.ranger, 'main'))
    both(() => ok(updateAccount(ACCT.ranger, { on: false })), () => ok(updateAccount(ACCT.ranger, { on: true })))
    both(() => ok(saveAccess(ACCT.osprey, { role: 'admin', master: true })), () => ok(saveAccess(ACCT.osprey, { role: 'main', master: false })))
    both(() => give(ACCT.ranger, third.u150, 'none'), () => give(ACCT.ranger, third.u150, 'view')); both(() => call(PID.ranger, 'Rex'), () => call(PID.ranger, was.cs))
    both(() => done(setPlace({ id: 'p1', name: 'Alpha', tz: 'Asia/Tokyo' })), () => done(setPlace({ id: 'p1', name: was.place, tz })))
    const made = facts(() => done(addUnit('151', 'p1', ACCT.kestrel))); expect(made.map(standsNow)).toEqual(made.map(f => f.is))
    const moved = facts(() => done(moveUnit('u142', { name: 'Bravo', tz: 'Asia/Tokyo' }))); expect(moved.map(standsNow)).toEqual(moved.map(f => f.is))
  })
})
