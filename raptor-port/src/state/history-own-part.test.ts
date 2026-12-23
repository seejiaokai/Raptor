// @vitest-environment jsdom
/* A MAN TAKES HIMSELF OUT OF A LEAVE HE SHARES, ACROSS HIS MOVE (D4418; H6 of 23 Dec 26). Ranger, 142's member and 149's from Thu 16
   Jul, re-words his own part of a leave of two: the part becomes his own, and the shared leave's one line, that he is out of it,
   is told in each squadron on its own days. A PERMISSION (state/perms.ts elogOwnLeaveOk): that one line is let into 149, where he
   holds no rights, and nothing beside it. Each thing refused is asked of both places that ask, the writer and the save's guard. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { activeEnvelope, setConflictChecker } from '../command'
import { elogClear, elogFlush, logAction, rowTouches } from '../engine/editlog'
import { HOOKS, store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { madeUpOnPurpose } from '../testing/history-rule'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalUndo } from '../undo'
import { elogOwnLeaveOk, elogWriteProblem } from './perms'
import { writeInputs } from './store'

useMsqWorld()
const P = 'bane', H = 'prowler'
const D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const kept = (want: RegExp) => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl && want.test(r.lbl)).map(r => [r.u, [15, 16, 17].filter(n => rowTouches(r, D(n)))]).sort() }
const own = () => INPUTS.find(x => x.iid === 'own') as any
const world = (type = 'LL', more: object = {}) => {
  signInAs('saber')
  expect(writeInputs(() => { INPUTS.push({ iid: 'own', type, people: [{ p: P }, { p: H }], date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip', ...more } as any) })).toBe(true)
  expect(moveMan(P, 'u149')).toMatchObject({ ok: true }); signInAs('ranger'); wipe()
}
const leaves = () => expect(commitInput(own(), draftOf(own()), [H])).toBe(true)
afterEach(() => setConflictChecker(null))

it('each squadron on its own days, and so his Undo', () => {
  world(); leaves()
  expect(kept(/taken out$/)).toEqual([['u142', [15]], ['u149', [16, 17]]])
  expect(globalUndo().ok).toBe(true)
  expect(kept(/^Undo/)).toEqual([['u142', [15]], ['u149', [16, 17]]])
})
it('a shared meeting he leaves is no leave: all of it in 142', () => { world('Meeting'); leaves(); expect(kept(/taken out$/)).toEqual([['u142', [15, 16, 17]]]) })

/* A LINE SOMEBODY MADE UP, given in the middle of a change of his: the app's own line, spoiled by `more` in one way */
const ROW = { sect: 'abs', sub: P, itype: 'LL', iid: 'own', one: 1, date: D(16), end: D(17) }
const OUT = { writer: false, guard: false }
const slip = (more: object, press: () => void, as?: string) => {
  let asked: string | null | undefined, done = false
  setConflictChecker(() => {
    const env = activeEnvelope()
    if (done || !env || String(env.type).startsWith('elog')) return null
    done = true
    const row = { ...ROW, ...more } as any, me = HOOKS.whoamiId
    if (as) HOOKS.whoamiId = () => as
    try { logAction(null, 'made up', { ...row, unit: 'u149' }) } finally { HOOKS.whoamiId = me }
    asked = elogWriteProblem(env.actor, 'elog:made.up', { pid: as ?? P, di: null, lbl: 'made up', ...row, u: 'u149' }, env)
    return null
  })
  press(); setConflictChecker(null); expect(done, 'his change ran').toBe(true)
  return { writer: kept(/made up/).some(r => r[0] === 'u149'), guard: asked === null }
}
describe('what is let in beside his leaving', () => {
  beforeEach(() => madeUpOnPurpose(/made up/))
  it('spoiled in nothing: let in, by both', () => { world(); expect(slip({}, leaves)).toEqual({ writer: true, guard: true }) })
  it.each<[string, object]>([
    ['about the other man of it', { sub: H }],
    ['about the whole of it', { one: undefined, all: 1 }],
    ['not marked as his going', { one: undefined }],
    ['on a day that is 142’s', { date: D(15) }],
    ['on a day past the leave', { end: D(18) }],
    ['naming another input', { iid: 'someone-else' }],
    ['naming a second input', { iids: ['own', 'another'] }],
    ['naming no input', { iid: undefined }],
    /* (what the app's line never holds: the reads of 24 Dec 26 got "deleted, ATT C, Board of inquiry" in) */
    ['with a mark of what happened', { fld: 'deleted' }],
    ['with an old value', { from: 'Trip' }],
    ['with a new value', { to: 'Private' }],
    ['of another kind than the leave', { itype: 'ATT C' }],
    ['with a title the leave has not', { iname: 'Board of inquiry' }],
    ['with a part of the day the leave has not', { part: 'am' }],
    ['with a group the leave has not', { grp: 'g' }],
    ['said to stand in for another squadron', { stand: 1 }],
  ])('refused: a line %s', (_what, more) => { world(); expect(slip(more, leaves)).toEqual(OUT) })
  it('about the whole of it, and marked as his going too: the guard refuses it; the writer keeps his going alone', () => {
    world(); expect(slip({ all: 1 }, leaves)).toEqual({ writer: true, guard: false })
    expect(store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl === 'made up').map(r => [r.one, r.all])).toEqual([[1, undefined]])
  })
  it('refused: given under another man’s name', () => { world(); expect(slip({}, leaves, H)).toEqual(OUT) })
  it('refused: a half-day leave’s line that does not say its half', () => {
    world('LL', { allday: false, half: 'am', s: 0, e: 720 })
    expect(slip({}, leaves)).toEqual(OUT); wipe()
  })
  it('refused: a meeting he leaves', () => { world('Meeting'); expect(slip({ itype: 'Meeting', iname: undefined }, leaves)).toEqual(OUT) })
  it('refused: he changes another leave, of his own, and is still in this one', () => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'mine', type: 'LL', people: [{ p: P }], date: 'Jul 16', endDate: 'Jul 17', yr: 2026, allday: false, half: 'pm', s: 721, e: 1439, remarks: 'Mine' } as any) })).toBe(true)
    world('LL', { allday: false, half: 'am', s: 0, e: 720 })
    const mine = INPUTS.find(x => x.iid === 'mine') as any
    expect(slip({ part: 'am' }, () => expect(writeInputs(() => { mine.remarks = 'New' })).toBe(true))).toEqual(OUT)
    expect(own().people).toHaveLength(2)
  })
  it('outside any change of his: not let in', () => {
    world(); logAction(null, 'made up', { ...ROW, unit: 'u149' } as any)
    expect(kept(/made up/).map(r => r[0])).toEqual(['u142'])
    expect(elogWriteProblem({ role: 'member', personId: P, id: 'acus' } as any, 'elog:made.up', { ...ROW, pid: P, di: null, u: 'u149' }, null)).toMatch(/another squadron/)
  })
})
/* (asked of the one contract both places ask, with a command made up: no button of the app makes these) */
describe('the command it rides on', () => {
  const actor = { role: 'member', personId: P, id: 'acus' } as any, leave = (...men: string[]) => ({ iid: 'own', type: 'LL', people: men.map(p => ({ p })), date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true })
  const ask = (before: unknown, after: unknown, u = 'u149', more: object = {}, env: object = {}) => elogOwnLeaveOk({ origin: 'user', actor, changes: [{ collection: 'inputs', id: 'own', before, after }], ...env } as any, actor, u, { ...ROW, pid: P, di: null, ...more })
  it('he goes: yes; he comes, he stays, it is deleted or new: no', () => {
    world()
    expect(ask(leave(P, H), leave(H)), 'goes').toBe(true)
    expect([ask(leave(H), leave(P, H)), ask(leave(P, H), { ...leave(P, H), remarks: 'x' }), ask(leave(P, H), null), ask(null, leave(P, H))]).toEqual([false, false, false, false])
  })
  /* (the teller asks a refused copy again, cut to the days that are or were leave: state/changelines.ts tellDays. No button lets one man
     change the whole of a leave of two across his move, so it is asked here) */
  it('a leave made a meeting a day longer: his alone, yes on the leave days and no on the whole; of two, no to both', () => {
    world()
    const turned = (...men: string[]) => [D(17), D(18)].map(end => ask(leave(...men), { ...leave(...men), type: 'Meeting', endDate: 'Jul 18' }, 'u149', { one: undefined, end }))
    expect([turned(P), turned(P, H)]).toEqual([[true, false], [false, false]])
  })
  it('a command of the app’s own, or an Undo: no', () => {
    world(); expect([ask(leave(P, H), leave(H), 'u149', {}, { origin: 'projection' }), ask(leave(P, H), leave(H), 'u149', {}, { origin: 'restore' })]).toEqual([false, false])
  })
  it('the days are past, and he is 149’s now: no line for 142', () => {
    world(); pastMidnight()
    expect(ask(leave(P, H), leave(H), 'u142', { date: D(15), end: undefined })).toBe(false)
  })
  it('a change of his bids carries no such line', () => {
    world()
    const bid = { collection: 'lw.cell', id: `${P}:${D(16)}`, before: [], after: [{ id: 'r', kind: 'request', state: 'pending', code: 'LL' }] }
    expect(ask(leave(P, H), leave(P, H), 'u149', { date: D(16), end: undefined }, { changes: [bid] })).toBe(false)
  })
})
