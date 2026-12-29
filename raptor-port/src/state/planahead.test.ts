/* WHO WILL STILL PLAN EACH SQUADRON ONCE THE POSTINGS HAVE RUN (state/planahead.ts — D4720, 28 Dec 26 — his ruling — ask him
   before changing): the forecast behind the posting sheet's line, over hand-built rows. The first day, from today on, on which
   nobody but a master admin can plan a squadron; a man the last-admin rule would hold on his date stays and still plans.
   Pure: no store, no session. The same cases through the sheets, and against the app's own posting pass, are
   leavewar/posting-plan-note.test.ts. Today is Wed 15 Jul 26. */
import { describe, expect, it } from 'vitest'
import type { LockAccount } from './lastadmin'
import type { Grant, Home, Unit, UnitRows } from './units-model'
import { plansEnd, plansEndedBy, type AheadPosting, type AheadWorld } from './planahead'

const D = (day: number) => `2026-07-${String(day).padStart(2, '0')}`
const U = (id: string): Unit => ({ id, num: id.slice(1), kind: 'sqn' })
const h = (pid: string, unit: string, from = '2000-01-01'): Home => ({ id: `h-${pid}-${from}`, pid, unit, from })
const g = (pid: string, unit: string): Grant => ({ id: `g-${pid}-${unit}`, account: `a-${pid}`, unit, level: 'admin', from: D(1) })
const a = (pid: string, more: Partial<LockAccount> = {}): LockAccount => ({ id: `a-${pid}`, pid, role: 'admin', on: true, ...more })
/* 142: Saber (master admin), Hunter, Viper; 149: Kestrel, Osprey; 150 has no admin of its own */
const HOMES = [h('saber', 'u142'), h('hunter', 'u142'), h('viper', 'u142'), h('kestrel', 'u149'), h('osprey', 'u149')]
const ACCTS = [a('saber', { master: true }), a('hunter'), a('viper'), a('kestrel'), a('osprey')]
const world = (grants: Grant[], more: Partial<AheadWorld> & { homes?: Home[] } = {}): AheadWorld => {
  const { homes = HOMES, ...rest } = more
  const rows: UnitRows = { units: ['u142', 'u149', 'u150', 'u151'].map(U), places: [], unitplaces: [], homes, grants }
  return { rows, accounts: ACCTS, person: pid => ({ cs: pid }), today: D(15), fallback: null, ...rest }
}
const p = (pid: string, day: number, unit: string | null = pid === 'kestrel' || pid === 'osprey' ? 'u149' : 'u142'): AheadPosting => ({ pid, date: D(day), unit })
const ends = (w: AheadWorld, ...l: AheadPosting[]) => Object.fromEntries([...plansEnd(w, l)].filter(([u]) => u !== 'u151'))

describe('the first day nobody but a master admin can plan it (D4720 — his ruling — ask him before changing)', () => {
  const both = world([g('hunter', 'u150'), g('viper', 'u150')])
  it('no posting: never; the only holder’s: its day; one with nobody already: today', () => {
    expect(ends(world([g('hunter', 'u150')]))).toEqual({})
    expect(ends(world([g('hunter', 'u150')]), p('hunter', 20))).toEqual({ u150: D(20) })
    expect(plansEnd(world([]), []).get('u150')).toBe(D(15))
  })
  it('a day gone by counts from today', () => {
    expect(ends(world([g('hunter', 'u150')]), p('hunter', 3))).toEqual({ u150: D(15) })
  })
  it('two holders: the later day, in either order of entry; one alone, never', () => {
    expect(ends(both, p('hunter', 20), p('viper', 17))).toEqual({ u150: D(20) })
    expect(ends(both, p('viper', 17), p('hunter', 20))).toEqual({ u150: D(20) })
    expect(ends(both, p('hunter', 20), p('viper', 20))).toEqual({ u150: D(20) })
    expect(ends(both, p('viper', 17))).toEqual({})
  })
  it('a holder who cannot sign in, or is off the roster, plans nothing', () => {
    const off = { accounts: ACCTS.map(x => (x.pid === 'viper' ? { ...x, on: false } : x)) }
    expect(ends({ ...both, ...off }, p('hunter', 20))).toEqual({ u150: D(20) })
    expect(ends({ ...both, person: pid => ({ cs: pid, archived: pid === 'viper' }) }, p('hunter', 20))).toEqual({ u150: D(20) })
  })
})

describe('the last-admin rule asked first, on each day (D4720 — his ruling — ask him before changing)', () => {
  const w = world([g('kestrel', 'u150'), g('osprey', 'u150')])
  it('149’s two admins on two days, both orders of entry: the later is held, so 150 keeps him', () => {
    for (const [one, two] of [['kestrel', 'osprey'], ['osprey', 'kestrel']] as const) {
      expect(ends(w, p(one, 17), p(two, 20))).toEqual({})
      expect(ends(w, p(two, 20), p(one, 17))).toEqual({})
    }
  })
  it('…and on one day: the first asked goes, the other stays', () => {
    expect(ends(world([g('kestrel', 'u150')]), p('kestrel', 20), p('osprey', 20))).toEqual({ u150: D(20) })
    expect(ends(world([g('kestrel', 'u150')]), p('osprey', 20), p('kestrel', 20))).toEqual({})
  })
  it('one held is asked again on every later day: he goes once 149 has another admin', () => {
    /* Hunter's move to 149 is saved for the 22nd as its admin; Kestrel, its only one, is due on the 17th */
    const accounts = [a('saber', { master: true }), a('kestrel'), a('hunter', { adminOf: 'u149', adminFrom: D(1) })]
    const homes = [h('saber', 'u142'), h('kestrel', 'u149'), h('hunter', 'u149', '2000-01-01'), h('hunter', 'u142', D(2)), h('hunter', 'u149', D(22))]
    const first = { ...g('hunter', 'u149'), first: true as const, from: D(3) }
    const m = world([g('kestrel', 'u150'), first], { accounts, homes })
    expect(ends(m, p('kestrel', 17))).toEqual({ u150: D(22) })
  })
  it('the app’s last admin who can sign in is held too', () => {
    const w1 = world([g('hunter', 'u150')], { accounts: [a('hunter')] })
    expect(ends(w1, p('hunter', 17))).not.toHaveProperty('u150')
  })
})

describe('a man no longer in the posting’s own squadron that day is passed over, as by the app’s pass', () => {
  it('Hunter moves to 149 on the 18th: 142’s posting of him for the 20th never runs', () => {
    const homes = [...HOMES, h('hunter', 'u149', D(18))]
    /* (his Plan of 150 ends with the move, D2203: the 18th, not the 20th) */
    expect(ends(world([g('hunter', 'u150')], { homes }), p('hunter', 20))).toEqual({ u150: D(18) })
    /* 149 asked for its own admins: with him gone from 142 the posting takes nobody */
    expect(plansEnd(world([g('hunter', 'u150')], { homes }), [p('hunter', 20)]).get('u142')).toBeUndefined()
  })
  it('…so the Plan he is given after his move holds, and 150 keeps him when its other holder goes', () => {
    const homes = [...HOMES, h('hunter', 'u149', D(18))]
    const accounts = ACCTS.map(x => (x.pid === 'hunter' ? { ...x, adminOf: 'u149', adminFrom: D(18) } : x))
    const w = world([g('viper', 'u150'), { ...g('hunter', 'u150'), from: D(19) }], { homes, accounts })
    expect(ends(w, p('hunter', 20), p('viper', 22))).toEqual({})
    expect(ends(w, p('hunter', 20, 'u149'), p('viper', 22)), '(control) his new squadron’s own posting of him runs').toEqual({ u150: D(22) })
  })
  it('a page with one war knows no squadron: the posting stands', () => {
    expect(ends(world([g('hunter', 'u150')]), p('hunter', 20, null))).toEqual({ u150: D(20) })
  })
})

describe('what this man’s posting ends, against his having none at all (D4720 — his ruling — ask him before changing)', () => {
  const both = world([g('hunter', 'u150'), g('viper', 'u150')])
  it('Hunter’s saved for the 20th, Viper’s being set for the 17th: 150, on the 20th — his alone, or with the other’s', () => {
    expect(plansEndedBy(both, [p('hunter', 20)], p('viper', 17))).toEqual([{ unit: 'u150', date: D(20) }])
    expect(plansEndedBy(both, [p('hunter', 20)], p('viper', 22))).toEqual([{ unit: 'u150', date: D(22) }])
    expect(plansEndedBy(both, [], p('viper', 17))).toEqual([])
  })
  it('it stands in place of the one he has saved', () => {
    expect(plansEndedBy(both, [p('viper', 16), p('hunter', 20)], p('viper', 24))).toEqual([{ unit: 'u150', date: D(24) }])
    expect(plansEndedBy(both, [p('viper', 17), p('hunter', 20)], p('viper', 17)), 'the saved sheet untouched').toEqual([{ unit: 'u150', date: D(20) }])
  })
  it('a squadron somebody else’s posting ends anyway is not his doing, nor one with nobody today', () => {
    expect(plansEndedBy(world([g('hunter', 'u150')]), [p('hunter', 17)], p('viper', 20))).toEqual([])
    expect(plansEndedBy(world([]), [], p('hunter', 20))).toEqual([])
  })
  it('…but one he ends sooner is', () => {
    const homes = [...HOMES, h('hunter', 'u149', D(24))]
    expect(plansEndedBy(world([g('hunter', 'u150')], { homes }), [], p('hunter', 20)), 'his move ends it on the 24th').toEqual([{ unit: 'u150', date: D(20) }])
  })
  it('on another’s day he keeps his place in the order where one is saved, and comes last where none is', () => {
    const w = world([g('kestrel', 'u150')])
    expect(plansEndedBy(w, [p('kestrel', 20), p('osprey', 20)], p('kestrel', 20)), 'first saved, first to go').toEqual([{ unit: 'u150', date: D(20) }])
    expect(plansEndedBy(w, [p('osprey', 20)], p('kestrel', 20)), 'last: he is 149’s last admin by then, and stays').toEqual([])
  })
  it('two squadrons, by day', () => {
    const w = world([g('hunter', 'u151'), g('viper', 'u151'), g('hunter', 'u150')])
    expect(plansEndedBy(w, [p('viper', 22)], p('hunter', 20))).toEqual([{ unit: 'u150', date: D(20) }, { unit: 'u151', date: D(22) }])
  })
})
