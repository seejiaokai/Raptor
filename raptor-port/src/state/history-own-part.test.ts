// @vitest-environment jsdom
/* A MAN TAKES HIMSELF OUT OF AN INPUT HE SHARES, ACROSS HIS MOVE (D4512, D4514; H6 of 23 Dec 26). Ranger, 142's member and 149's from Thu
   16 Jul, re-words his own part of a leave of two with Hunter, 142's: the part becomes his own, and the shared leave's one line, that he is
   out of it, is told in his squadron of each day and in Hunter's, whose leave it goes on being. A PERMISSION (state/perms.ts elogOwnOk):
   that one line is let into 149, where he holds no rights, and nothing beside it. Each thing refused is asked of both places that
   ask, the writer and the save's guard. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { activeEnvelope, setConflictChecker } from '../command'
import { elogClear, elogFlush, logAction, rowTouches } from '../engine/editlog'
import { HOOKS, store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { madeUpOnPurpose } from '../testing/history-rule'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalUndo } from '../undo'
import { elogOwnOk, elogWriteProblem, setAppsWords } from './perms'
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

/* (142 heard of the 15th alone until his D4514: it is Hunter's leave, or meeting, on the 16th and 17th too) */
it.each(['LL', 'Meeting'])('%s: 142, whose man stays in it, on all its days, 149 on its own, and so his Undo', type => {
  world(type); leaves()
  expect(kept(/taken out$/)).toEqual([['u142', [15, 16, 17]], ['u149', [16, 17]]])
  expect(globalUndo().ok).toBe(true)
  expect(kept(/^Undo/)).toEqual([['u142', [15, 16, 17]], ['u149', [16, 17]]])
})

/* A LINE SOMEBODY MADE UP, given in the middle of a change of his: the app's own line, spoiled by `more` in one way. The unspoiled line's
   words are taken for the app's (`VOUCHED`), so a line that says anything else is refused for its words, and the rest for what it is about */
const ROW = { sect: 'abs', sub: P, itype: 'LL', iid: 'own', one: 1, date: D(16), end: D(17) }
const words = (r: any) => ['lbl', 'from', 'to', 'itype', 'iname', 'part', 'grp', 'fld', 'sub', 'iid', 'one'].map(k => String(r[k] ?? '')).join('|')
let VOUCHED: object | null = {}, real: ReturnType<typeof setAppsWords> = null
beforeEach(() => { VOUCHED = {}; real = setAppsWords((env, row) => (VOUCHED && words(row) === words({ ...ROW, lbl: 'made up', ...VOUCHED })) || !!real?.(env, row)) })
afterEach(() => { setAppsWords(real) })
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
    asked = elogWriteProblem(env.actor, 'elog:made.up', { pid: as ?? P, who: 'Ranger', di: null, lbl: 'made up', ...row, u: 'u149' }, env)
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
  ])('refused: a line %s', (_what, more) => { world(); expect(slip(more, leaves)).toEqual(OUT) })
  /* (whose it is, which input and that it is his part are among the words held to the app's: each of them refused by itself too, said by the app or not) */
  it.each<[string, object]>([
    ['about the other man of it', { sub: H }], ['about the whole of it', { one: undefined, all: 1 }], ['not marked as his going', { one: undefined }],
    ['naming another input', { iid: 'someone-else' }], ['naming no input', { iid: undefined }],
  ])('refused, though its words were the app’s: a line %s', (_what, more) => { world(); VOUCHED = more; expect(slip(more, leaves)).toEqual(OUT) })
  it('about the whole of it, and marked as his going too: the guard refuses it; the writer keeps his going alone', () => {
    world(); expect(slip({ all: 1 }, leaves)).toEqual({ writer: true, guard: false })
    expect(store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl === 'made up').map(r => [r.one, r.all])).toEqual([[1, undefined]])
  })
  it('refused: given under another man’s name', () => { world(); expect(slip({}, leaves, H)).toEqual(OUT) })
  it('refused: a half-day leave’s line that does not say its half, which the app’s own line says', () => {
    world('LL', { allday: false, half: 'am', s: 0, e: 720 }); VOUCHED = null
    expect(slip({}, leaves)).toEqual(OUT); wipe()
  })
  it('a meeting he leaves: let in too (D4512)', () => { world('Meeting'); VOUCHED = { itype: 'Meeting' }; expect(slip({ itype: 'Meeting' }, leaves)).toEqual({ writer: true, guard: true }) })
  it('refused: in words the app did not say', () => { world(); VOUCHED = null; expect(slip({}, leaves)).toEqual(OUT) })
  it('refused: he changes another leave, of his own, and is still in this one', () => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'mine', type: 'LL', people: [{ p: P }], date: 'Jul 16', endDate: 'Jul 17', yr: 2026, allday: false, half: 'pm', s: 721, e: 1439, remarks: 'Mine' } as any) })).toBe(true)
    world('LL', { allday: false, half: 'am', s: 0, e: 720 })
    const mine = INPUTS.find(x => x.iid === 'mine') as any
    VOUCHED = { part: 'am' }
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
  const ask = (before: unknown, after: unknown, u = 'u149', more: object = {}, env: object = {}) => elogOwnOk({ origin: 'user', actor, changes: [{ collection: 'inputs', id: 'own', before, after }], ...env } as any, actor, u, { ...ROW, pid: P, who: 'Ranger', lbl: 'made up', di: null, ...more })
  it('he goes: yes; he comes, he stays, it is deleted or new: no', () => {
    world()
    expect(ask(leave(P, H), leave(H)), 'goes').toBe(true)
    expect([ask(leave(H), leave(P, H)), ask(leave(P, H), { ...leave(P, H), remarks: 'x' }), ask(leave(P, H), null), ask(null, leave(P, H))]).toEqual([false, false, false, false])
  })
  /* (no button lets one man change the whole of a leave of two across his move, so it is asked here) */
  it('a leave made a meeting a day longer: his alone, yes on all its days (D4512); of two, or shared by the same change, no', () => {
    world(); VOUCHED = { one: undefined }
    const turned = (was: string[], men: string[]) => [D(17), D(18)].map(end => ask(leave(...was), { ...leave(...men), type: 'Meeting', endDate: 'Jul 18' }, 'u149', { one: undefined, end }))
    expect([turned([P], [P]), turned([P, H], [P, H]), turned([P], [P, H])]).toEqual([[true, true], [false, false], [false, false]])
  })
  /* D4514: the squadron of those who stay */
  it('142, whose Hunter stays in it, today and to come; not a day past, nor where nobody of theirs stays, nor once it has no day of theirs', () => {
    world(); pastMidnight()                                     // (Ranger is 149's now, and holds no rights in 142)
    const go = (more: object, after: unknown = leave(H)) => ask(leave(P, H), after, 'u142', more)
    expect([go({}), go({ date: D(15) }), go({ date: D(15), end: undefined }), go({}, leave('osp9')), go({}, { ...leave(H), people: [{ p: 'osp9' }] })]).toEqual([true, false, false, false, false])
    expect(ask(leave(P, H, 'osp9'), leave('osp9'), 'u142'), 'Hunter went with him: nobody of 142’s stays').toBe(false)
    expect(ask(leave(P, H), leave(H), 'third'), 'a squadron with nobody of it').toBe(false)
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
