/* THE LOCK TABLE (the reshape plan §5.4, Piece C): the one last-admin rule (state/lastadmin.ts) over hand-built rows —
   the dates it judges × admins at home × a squadron with no admin of its own (never judged — his D4720) × a master admin
   (counted at home, never as a Plan holder) × an archived admin × a new squadron whose Plan holder has a move saved for a
   later date × a squadron removed whole × the whole app; and who plans a squadron (plannersOn, hasOwnAdmin). Pure: no
   store, no session. Today is Wed 15 Jul 26 throughout.
   A SQUADRON IS PROTECTED FROM ITS FIRST ADMIN OF ITS OWN, AND ONLY ITS OWN ADMINS COUNT (D4720, 28 Dec 26 — his ruling —
   ask him before changing). */
import { describe, expect, it } from 'vitest'
import { lastAdminBreach, plannersOn, hasOwnAdmin, type LockAccount, type LockWorld } from './lastadmin'
import type { UnitRows, Home, Grant, Unit } from './units-model'

const TODAY = '2026-07-15'
const U = (id: string): Unit => ({ id, num: id.slice(1), kind: 'sqn' })
const rows = (units: string[], homes: Home[], grants: Grant[] = []): UnitRows =>
  ({ units: units.map(U), places: [], unitplaces: [], grants, homes })
const h = (pid: string, unit: string, from = '2000-01-01', id = `h-${pid}-${from}`): Home => ({ id, pid, unit, from })
const g = (account: string, unit: string, level: 'admin' | 'view' = 'admin', from = '2026-07-01', id = `g-${account}-${unit}`): Grant => ({ id, account, unit, level, from })
const acct = (id: string, pid: string, role = 'admin', more: Partial<LockAccount> = {}): LockAccount => ({ id, pid, role, on: true, ...more })
const people: Record<string, any> = { stiff: { cs: 'Saber' }, prowler: { cs: 'Hunter' }, kes9: { cs: 'Kestrel' }, osp9: { cs: 'Osprey' }, bane: { cs: 'Ranger' }, arch: { cs: 'Ghost', archived: true } }
const person = (pid: string) => people[pid]
/* the world a step leaves: `after` changes, the rest as before */
function world(before: { rows: UnitRows; accts: LockAccount[] }, after: { rows?: UnitRows; accts?: LockAccount[]; person?: (pid: string) => any } = {}): LockWorld {
  return {
    rowsB: before.rows, rowsA: after.rows ?? before.rows, acctB: before.accts, acctA: after.accts ?? before.accts,
    personB: person, personA: after.person ?? person, today: TODAY, fallback: null,
  }
}
const without = (l: LockAccount[], id: string) => l.filter(x => x.id !== id)
const off = (l: LockAccount[], id: string) => l.map(x => (x.id === id ? { ...x, on: false } : x))

/* the seeded shape: 142 — Saber (master), Hunter (admin); 149 — Kestrel (admin), Osprey (member) */
const HOMES = [h('stiff', 'u142'), h('prowler', 'u142'), h('bane', 'u142'), h('kes9', 'u149'), h('osp9', 'u149')]
const ACCTS = [acct('acad', 'stiff', 'admin', { master: true }), acct('acad2', 'prowler'), acct('acus', 'bane', 'main'), acct('acad9', 'kes9'), acct('acus9', 'osp9', 'main')]
const SEEDED = { rows: rows(['u142', 'u149'], HOMES), accts: ACCTS }

describe('admins at home — today', () => {
  it('one of two admins at home switched off: no lock', () => {
    expect(lastAdminBreach(world(SEEDED, { accts: off(ACCTS, 'acad2') }))).toBeNull()
  })
  it("149's only admin at home switched off: 149 on today, Kestrel the one taken", () => {
    expect(lastAdminBreach(world(SEEDED, { accts: off(ACCTS, 'acad9') }))).toEqual({ unit: 'u149', date: TODAY, gone: 'acad9', cause: null })
  })
  it('demoted counts as taken (the role is no longer admin)', () => {
    const accts = ACCTS.map(x => (x.id === 'acad9' ? { ...x, role: 'main' } : x))
    expect(lastAdminBreach(world(SEEDED, { accts }))).toMatchObject({ unit: 'u149', gone: 'acad9' })
  })
  it('a master admin counts at home in his own squadron: Hunter switched off, Saber still keeps 142', () => {
    const accts = ACCTS.filter(x => x.id !== 'acad9' && x.id !== 'acus9')
    const r = rows(['u142'], HOMES.filter(x => x.unit === 'u142'))
    expect(lastAdminBreach(world({ rows: r, accts }, { accts: off(accts, 'acad2') }))).toBeNull()
  })
  it('an archived admin is no admin who can sign in: Kestrel off with Ghost (archived, his account on) at home in 149 — locked', () => {
    const before = { rows: rows(['u142', 'u149'], [...HOMES, h('arch', 'u149')]), accts: [...ACCTS, acct('acarch', 'arch')] }
    expect(lastAdminBreach(world(before, { accts: off(before.accts, 'acad9') }))).toMatchObject({ unit: 'u149', gone: 'acad9' })
  })
  it('the whole app: every admin switched off — "app"', () => {
    const accts = ACCTS.map(x => ({ ...x, on: false }))
    expect(lastAdminBreach(world(SEEDED, { accts }))).toBe('app')
  })
})

describe('the dates — every home row and right from today on, either side', () => {
  /* Osprey a second 149 admin, his move to 142 saved for Thu 16 Jul */
  const accts = ACCTS.map(x => (x.id === 'acus9' ? { ...x, role: 'admin' } : x))
  const before = { rows: rows(['u142', 'u149'], [...HOMES, h('osp9', 'u142', '2026-07-16')]), accts }
  it('Kestrel switched off: 149 has Osprey today, none from Thu 16 Jul — locked on the 16th, Osprey the one whose move makes it', () => {
    expect(lastAdminBreach(world(before, { accts: off(accts, 'acad9') })))
      .toEqual({ unit: 'u149', date: '2026-07-16', gone: 'acad9', cause: { pid: 'osp9', to: 'u142' } })
  })
  it('(control) with no move saved, Kestrel off leaves Osprey: no lock', () => {
    const b = { rows: rows(['u142', 'u149'], HOMES), accts }
    expect(lastAdminBreach(world(b, { accts: off(accts, 'acad9') }))).toBeNull()
  })
  it("Kestrel's own move away is the step: the date is the move's, the cause none (the plain words)", () => {
    const after = rows(['u142', 'u149'], [...HOMES, h('kes9', 'u142', '2026-07-16')])
    expect(lastAdminBreach(world(SEEDED, { rows: after }))).toEqual({ unit: 'u149', date: '2026-07-16', gone: 'acad9', cause: null })
  })
})

/* 150 HAS NO ADMIN OF ITS OWN (D4720 — his ruling — ask him before changing): nothing that ends or keeps Plan of it is
   judged, today or later. Each of these was refused until 28 Dec 26 (D2247, D2816: a Plan holder counted as its last
   admin). */
describe('a squadron with no admin of its own — 150, Hunter holds its Plan: never judged (D4720)', () => {
  const U3 = ['u142', 'u149', 'u150']
  const before = { rows: rows(U3, HOMES, [g('acad2', 'u150')]), accts: ACCTS }
  it('his Plan taken away: no lock', () => {
    expect(lastAdminBreach(world(before, { rows: rows(U3, HOMES) }))).toBeNull()
  })
  it('his Plan lowered to View: no lock', () => {
    expect(lastAdminBreach(world(before, { rows: rows(U3, HOMES, [g('acad2', 'u150', 'view')]) }))).toBeNull()
  })
  it('Hunter made a member, suspended, archived, made a master admin: no lock (142 keeps Saber)', () => {
    expect(lastAdminBreach(world(before, { accts: ACCTS.map(x => (x.id === 'acad2' ? { ...x, role: 'main' } : x)) })), 'a member').toBeNull()
    expect(lastAdminBreach(world(before, { accts: off(ACCTS, 'acad2') })), 'suspended').toBeNull()
    expect(lastAdminBreach(world(before, { person: pid => (pid === 'prowler' ? { cs: 'Hunter', archived: true } : people[pid]) })), 'archived').toBeNull()
    expect(lastAdminBreach(world(before, { accts: ACCTS.map(x => (x.id === 'acad2' ? { ...x, master: true } : x)) })), 'a master admin').toBeNull()
  })
  it('on a later date either: Hunter posted to 149 from Thu 16 Jul, his Plan ending that day — no lock', () => {
    expect(lastAdminBreach(world(before, { rows: rows(U3, [...HOMES, h('prowler', 'u149', '2026-07-16')], [g('acad2', 'u150')]) }))).toBeNull()
  })
  it("a first admin's move in, not yet begun, taken back: no lock — 150 has none of its own today", () => {
    const first: Grant = { ...g('acad2', 'u150'), first: true }
    const b = { rows: rows(U3, [...HOMES, h('prowler', 'u150', '2026-07-16')], [first]), accts: ACCTS }
    expect(lastAdminBreach(world(b, { rows: rows(U3, HOMES, [first]) })), 'taken back').toBeNull()
    expect(lastAdminBreach(world(b, { rows: rows(U3, [...HOMES, h('prowler', 'u149', '2026-07-16')], [first]) })), 'sent to 149 instead').toBeNull()
  })
  it('three squadrons, Hunter holding Plan of two of them (150, 151), neither with an admin of its own: both Plans taken — no lock', () => {
    const U4 = [...U3, 'u151']
    const b = { rows: rows(U4, HOMES, [g('acad2', 'u150'), g('acad2', 'u151')]), accts: ACCTS }
    expect(lastAdminBreach(world(b, { rows: rows(U4, HOMES) }))).toBeNull()
    /* …and 149, with Kestrel its own, is still judged in the same step */
    expect(lastAdminBreach(world(b, { rows: rows(U4, HOMES), accts: off(ACCTS, 'acad9') }))).toEqual({ unit: 'u149', date: TODAY, gone: 'acad9', cause: null })
  })
  it("its own admin suspended does not protect it: Osprey, an admin at home in 150, his sign-in off — made a member and Hunter's Plan taken, no lock", () => {
    const homes = [...HOMES.filter(x => x.pid !== 'osp9'), h('osp9', 'u150')]
    const accts = ACCTS.map(x => (x.id === 'acus9' ? { ...x, role: 'admin', on: false } : x))
    const b = { rows: rows(U3, homes, [g('acad2', 'u150')]), accts }
    expect(lastAdminBreach(world(b, { rows: rows(U3, homes), accts: accts.map(x => (x.id === 'acus9' ? { ...x, role: 'main' } : x)) }))).toBeNull()
  })
})

/* FROM ITS FIRST ADMIN OF ITS OWN ON (D4720 — his ruling — ask him before changing) */
describe('a squadron with one admin of its own — 150, Osprey at home, Hunter holding its Plan', () => {
  const U3 = ['u142', 'u149', 'u150']
  const homes = [...HOMES.filter(x => x.pid !== 'osp9'), h('osp9', 'u150')]
  const accts = ACCTS.map(x => (x.id === 'acus9' ? { ...x, role: 'admin' } : x))
  const before = { rows: rows(U3, homes, [g('acad2', 'u150')]), accts }
  it('Osprey suspended, or made a member: locked, though Hunter still holds Plan', () => {
    expect(lastAdminBreach(world(before, { accts: off(accts, 'acus9') })), 'suspended').toEqual({ unit: 'u150', date: TODAY, gone: 'acus9', cause: null })
    expect(lastAdminBreach(world(before, { accts: ACCTS })), 'a member').toEqual({ unit: 'u150', date: TODAY, gone: 'acus9', cause: null })
  })
  it("Osprey moved away from Thu 16 Jul: locked from that date, Hunter's Plan no help", () => {
    expect(lastAdminBreach(world(before, { rows: rows(U3, [...homes, h('osp9', 'u149', '2026-07-16')], [g('acad2', 'u150')]) }))).toEqual({ unit: 'u150', date: '2026-07-16', gone: 'acus9', cause: null })
  })
  it("Hunter's Plan taken away: no lock — it never counted", () => {
    expect(lastAdminBreach(world(before, { rows: rows(U3, homes) }))).toBeNull()
  })
  it("THE PLAN TAKEN BEFORE A MOVE IN: Osprey leaves on Thu 16 Jul as Hunter, 150's first Plan holder, moves in — his Plan taken or lowered today leaves 150 none on the 16th: locked", () => {
    const first: Grant = { ...g('acad2', 'u150'), first: true }
    const moves = [...homes, h('osp9', 'u149', '2026-07-16'), h('prowler', 'u150', '2026-07-16')]
    const b = { rows: rows(U3, moves, [first]), accts }
    const hit = { unit: 'u150', date: '2026-07-16', gone: 'acad2', cause: { pid: 'osp9', to: 'u149' } }
    expect(lastAdminBreach(world(b, { rows: rows(U3, moves) })), 'taken').toEqual(hit)
    expect(lastAdminBreach(world(b, { rows: rows(U3, moves, [g('acad2', 'u150', 'view')]) })), 'lowered').toEqual(hit)
  })
  it("an admin who moved squadron is not counted at home in the one he joined: Kestrel, 149's only admin, may not be switched off once Hunter has arrived", () => {
    const moved = [...HOMES, h('prowler', 'u149', '2026-07-10')]
    const b = { rows: rows(['u142', 'u149'], moved), accts: ACCTS }
    expect(lastAdminBreach(world(b, { accts: off(ACCTS, 'acad9') }))).toEqual({ unit: 'u149', date: TODAY, gone: 'acad9', cause: null })
    /* …and made an admin of 149 (the record written anew — `adminOf`, `adminFrom`), Hunter counts there */
    const made = ACCTS.map(x => (x.id === 'acad2' ? { ...x, adminOf: 'u149', adminFrom: '2026-07-12' } : x))
    expect(lastAdminBreach(world({ rows: b.rows, accts: made }, { accts: off(made, 'acad9') }))).toBeNull()
  })
})

/* WHO PLANS A SQUADRON, by this same rule's reading (the note after a save, the posting sheet's forecast, the reminder —
   D4720 — his ruling — ask him before changing) */
describe('plannersOn and hasOwnAdmin', () => {
  const U3 = ['u142', 'u149', 'u150']
  const ids = (l: readonly LockAccount[]) => l.map(x => x.id)
  const who = (r: UnitRows, accts: LockAccount[], unit: string, date = TODAY, p = person) => {
    const x = plannersOn(r, accts, p, unit, date, null)
    return { own: ids(x.own), plan: ids(x.plan) }
  }
  it('its own admins and its Plan holders apart; a View holder and a master admin from outside are neither', () => {
    const r = rows(U3, HOMES, [g('acad2', 'u150'), g('acad9', 'u150', 'view'), g('acad', 'u150')])
    expect(who(r, ACCTS, 'u142')).toEqual({ own: ['acad', 'acad2'], plan: [] })
    expect(who(r, ACCTS, 'u150')).toEqual({ own: [], plan: ['acad2'] })
  })
  it('only one who can sign in: suspended, archived or a member, he plans nothing', () => {
    const r = rows(U3, HOMES, [g('acad2', 'u150')])
    expect(who(r, off(ACCTS, 'acad2'), 'u150').plan, 'suspended').toEqual([])
    expect(who(r, ACCTS.map(x => (x.id === 'acad2' ? { ...x, role: 'main' } : x)), 'u150').plan, 'a member').toEqual([])
    expect(who(r, ACCTS, 'u150', TODAY, pid => (pid === 'prowler' ? { cs: 'Hunter', archived: true } : people[pid])).plan, 'archived').toEqual([])
  })
  it("a Plan sign-in that is a member at home there counts as the member he is: Osprey, at home in 150, his sign-in holding 150's Plan", () => {
    const homes = [...HOMES.filter(x => x.pid !== 'osp9'), h('osp9', 'u150')]
    expect(who(rows(U3, homes, [g('acus9', 'u150')]), ACCTS, 'u150')).toEqual({ own: [], plan: [] })
  })
  it('on the date asked: Hunter’s Plan of 150 ends on the day he moves to 149', () => {
    const r = rows(U3, [...HOMES, h('prowler', 'u149', '2026-07-16')], [g('acad2', 'u150')])
    expect(who(r, ACCTS, 'u150').plan).toEqual(['acad2'])
    expect(who(r, ACCTS, 'u150', '2026-07-16').plan).toEqual([])
  })
  it('moving in: the first Plan holder is 150’s own admin from his move day; a plain Plan holder arrives a member (K3 — D2160)', () => {
    const homes = [...HOMES, h('prowler', 'u150', '2026-07-16')]
    expect(who(rows(U3, homes, [{ ...g('acad2', 'u150'), first: true }]), ACCTS, 'u150', '2026-07-16')).toEqual({ own: ['acad2'], plan: [] })
    expect(who(rows(U3, homes, [g('acad2', 'u150')]), ACCTS, 'u150', '2026-07-16')).toEqual({ own: [], plan: [] })
  })
  it('an own admin counts for the reminder whether or not his sign-in is suspended, a master admin at home too; never a Plan holder, a member, or one archived', () => {
    const homes = [...HOMES.filter(x => x.pid !== 'osp9'), h('osp9', 'u150')]
    const r = rows(U3, homes, [g('acad2', 'u150')])
    const own = (accts: LockAccount[], unit: string, p = person) => hasOwnAdmin(r, accts, p, unit, TODAY, null)
    const osprey = ACCTS.map(x => (x.id === 'acus9' ? { ...x, role: 'admin' } : x))
    expect(own(ACCTS, 'u150'), 'Osprey a member, Hunter Plan').toBe(false)
    expect(own(osprey, 'u150')).toBe(true)
    expect(own(off(osprey, 'acus9'), 'u150'), 'suspended').toBe(true)
    expect(own(osprey, 'u150', pid => (pid === 'osp9' ? { cs: 'Osprey', archived: true } : people[pid])), 'archived').toBe(false)
    expect(own(without(ACCTS, 'acad2'), 'u142'), 'Saber, a master admin at home').toBe(true)
  })
})

describe('a squadron new in this step — needs one on every judged date', () => {
  it('"+ New squadron" with nobody given Plan: 150 locked today, nobody taken', () => {
    expect(lastAdminBreach(world(SEEDED, { rows: rows(['u142', 'u149', 'u150'], HOMES) }))).toEqual({ unit: 'u150', date: TODAY, gone: null, cause: null })
  })
  it('with Hunter given its Plan from today: no lock', () => {
    expect(lastAdminBreach(world(SEEDED, { rows: rows(['u142', 'u149', 'u150'], HOMES, [g('acad2', 'u150', 'admin', TODAY)]) }))).toBeNull()
  })
  it('with the master given its Plan: locked (a master counts only at home)', () => {
    expect(lastAdminBreach(world(SEEDED, { rows: rows(['u142', 'u149', 'u150'], HOMES, [g('acad', 'u150', 'admin', TODAY)]) }))).toMatchObject({ unit: 'u150', date: TODAY })
  })
  it('its Plan holder with a move to 149 saved for Mon 27 Jul: locked from that date', () => {
    const homes = [...HOMES, h('prowler', 'u149', '2026-07-27')]
    const b = { rows: rows(['u142', 'u149'], homes), accts: ACCTS }
    expect(lastAdminBreach(world(b, { rows: rows(['u142', 'u149', 'u150'], homes, [g('acad2', 'u150', 'admin', TODAY)]) }))).toMatchObject({ unit: 'u150', date: '2026-07-27' })
  })
  it('a squadron the step removes whole is not judged (the Undo of "+ New squadron")', () => {
    const b = { rows: rows(['u142', 'u149', 'u150'], HOMES, [g('acad2', 'u150', 'admin', TODAY)]), accts: ACCTS }
    expect(lastAdminBreach(world(b, { rows: rows(['u142', 'u149'], HOMES) }))).toBeNull()
  })
})
