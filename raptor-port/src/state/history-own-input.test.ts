// @vitest-environment jsdom
/* A MEMBER'S OWN CHANGE TO ANYTHING OF THEIR OWN, NOT ONLY LEAVE, PAST THE DAY THEY MOVE SQUADRON (D4512). Ranger is 142's member and 149's from
   Thu 16 Jul; it is Wed the 15th. Each squadron's "Changes" tells his meeting, his medical, his appointment or his SANS availability on
   its own days, and an Undo and a Redo on the same. Every press here is one the app has, and the lines are the app's own; made-up lines are
   history-own-leave.test.ts's. */
import { describe, expect, it } from 'vitest'
import { moveMan, on, pastMidnight, signInAs, third, useMsqWorld, withThird } from '../test-support/msq-world'
import { onCommit } from '../command'
import type { CommitEnvelope } from '../command/types'
import { elogClear, elogFlush, rowTouches } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { elogWriteProblem } from './perms'
import { writeInputs } from './store'

const RANGER = 'bane', HUNTER = 'prowler'
const D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const all = (): any[] => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl) }
const num = (u: string) => (u === third.u150 ? '150' : u.slice(1))
/* every line kept, whichever squadron's: its squadron, what it says happened, its days of 13 to 24 Jul */
const kept = (want = /./) => all().filter(r => want.test(r.lbl)).map(r => [num(r.u), r.rv ?? r.lbl.split(' · ').pop(), Array.from({ length: 12 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))])
  .sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1))
const own = () => INPUTS.find(x => x.iid === 'own') as any
const file = (x: object, men = [RANGER]) => { signInAs('saber'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', people: men.map(p => ({ p })), remarks: 'Trip', date: 'Jul 15', endDate: 'Jul 17', ...x } as any) })).toBe(true) }
const save = (change: object, men = [RANGER]) => expect(commitInput(own(), { ...draftOf(own()), ...change } as any, men)).toBe(true)
const goes = (who: 'ranger' | 'hunter' = 'ranger') => { signInAs('saber'); expect(moveMan(who === 'ranger' ? RANGER : HUNTER, 'u149')).toMatchObject({ ok: true }); signInAs(who); wipe() }
/* each squadron told on its own days, and the Undo and the Redo of the press on the same */
const both = () => {
  const units = (want: RegExp) => ['142', '149'].map(u => [...new Set(kept(want).filter(r => r[0] === u).flatMap(r => r[2] as number[]))].sort((a, b) => a - b))
  const told = units(/./)
  expect(globalUndo().ok).toBe(true); expect(units(/^Undo/), 'its Undo').toEqual(told)
  expect(globalRedo().ok).toBe(true); expect(units(/^Redo/), 'its Redo').toEqual(told)
}

describe('an input of his own of 15 to 17 Jul: 142 on the 15th, 149 on the 16th and 17th', () => {
  useMsqWorld()
  const KINDS: Array<[string, object]> = [['a meeting', { type: 'Meeting', title: 'Sync' }], ['a medical', { type: 'ATT C' }], ['an appointment', { type: 'Appointment', title: 'Physio' }], ['a duty', { type: 'Duty', title: 'Guard' }],
    ['his SANS availability', { type: 'SANS Availability', fly: true }]]
  const kind = (x: object) => { if ((x as any).type === 'SANS Availability') (PEOPLE as any)[RANGER].san = true; file(x) }
  it.each(KINDS)('%s: its remark', (_what, x) => {
    kind(x); goes(); expect(writeInputs(() => { own().remarks = 'Private' })).toBe(true)
    expect(kept()).toEqual([['142', 'remarks', [15]], ['149', 'remarks', [16, 17]]])
    both()
  })
  it.each(KINDS)('%s: deleted', (_what, x) => {
    kind(x); goes(); expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(own()), 1) })).toBe(true)
    expect(all().map(r => [num(r.u), [15, 16, 17].filter(n => rowTouches(r, D(n)))]).sort()).toEqual([['142', [15]], ['149', [16, 17]]])
    both()
  })
  it('made by him: told as added in each, and one wholly on 149’s days in 149 alone', () => {
    goes()
    for (const [a, b] of [[15, 17], [16, 17]]) expect(commitInput(null, draftOf({ person: RANGER, type: 'Meeting', title: 'Sync', date: `Jul ${a}`, endDate: `Jul ${b}`, yr: 2026, allday: true } as any), [RANGER])).toBe(true)
    expect(all().map(r => [num(r.u), / added /.test(r.lbl), [15, 16, 17].filter(n => rowTouches(r, D(n)))]).sort()).toEqual([['142', true, [15]], ['149', true, [16, 17]], ['149', true, [16, 17]]])
  })
  it.each<[string, object, string]>([
    ['its title', { title: 'Board' }, 'title'], ['its hours', { allday: false, sTime: '10:00', eTime: '11:00' }, 'times'], ['a file', { docIds: ['a'] }, 'documents'],
  ])('a meeting: %s', (_what, change, word) => {
    file({ type: 'Meeting', title: 'Sync' }); goes()
    if (word === 'documents') expect(writeInputs(() => { own().docIds = ['a'] })).toBe(true); else save(change)
    expect(kept()).toEqual([['142', word, [15]], ['149', word, [16, 17]]])
    both()
  })
  /* his own case: the page's question 2 */
  it('"Physio" of 14 to 17 Jul cut to the 16th and 17th with a new remark: 142 its dates alone (D4432), 149 the dates and the remark', () => {
    file({ type: 'Appointment', title: 'Physio', date: 'Jul 14', remarks: 'Room 2' }); goes(); save({ start: D(16), remarks: 'Room 5' })
    expect(kept()).toEqual([['142', 'dates', [14, 15]], ['149', 'dates', [16, 17]], ['149', 'remarks', [16, 17]]])
    both()
  })
  it('Hunter, 142’s admin, 149’s from the 16th: the same', () => {
    file({ type: 'Meeting', title: 'Sync' }, [HUNTER]); goes('hunter'); save({ remarks: 'Private' }, [HUNTER])
    expect(kept()).toEqual([['142', 'remarks', [15]], ['149', 'remarks', [16, 17]]])
    both()
  })
  it('once he is 149’s, a meeting of 14 to 18 Jul: all of it in 149, which stands in for the days past', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 14', endDate: 'Jul 18' }); goes(); pastMidnight(); save({ remarks: 'Private' })
    expect(kept()).toEqual([['149', 'remarks', [14, 15, 16, 17, 18]]])
  })
  it('a meeting he shares with Hunter: he may change nothing of it across the move but his own part, and nobody is told', () => {
    file({ type: 'Meeting', title: 'Sync' }, [RANGER, HUNTER]); goes()
    expect(commitInput(own(), { ...draftOf(own()), allday: false, sTime: '10:00', eTime: '11:00' } as any, [RANGER, HUNTER])).toBe(false)
    expect(kept()).toEqual([])
  })
  /* (D2262: that day's question is 149's admin's to answer. Today he may still answer it himself, and 142 alone hears of it) */
  it('his own answer to the OIL question of a day of 149’s: told where it always was, in 142, never in 149', () => {
    file({ type: 'Duty', title: 'Guard', date: 'Jul 18', endDate: undefined, s: 0, e: 1439 }); goes()
    expect(writeInputs(() => { own().oil = { [D(18)]: 1 } })).toBe(true)
    expect(kept()).toEqual([['142', 'OIL', [18]]])
  })
})

describe('word for word (state/perms.ts elogOwnOk, 5)', () => {
  useMsqWorld()
  it('the line the app worded in this very command is let in; altered by a letter in any one of its words, or asked with another command, it is not', () => {
    file({ type: 'Appointment', title: 'Physio' }); goes()
    let env: CommitEnvelope | null = null
    const off = onCommit(e => { if (e.changes.some(c => c.collection === 'inputs')) env = e })
    save({ remarks: 'Room 5' }); off()
    const line = all().find(r => r.u === 'u149'), ask = (more: object, e: any = env) => elogWriteProblem(env!.actor, 'elog:again.1', { ...line, ...more }, e)
    expect(line.lbl, 'the premise').toBe('Ranger · Physio 16 Jul–17 Jul · remarks')
    expect(ask({})).toBeNull()
    for (const k of ['lbl', 'from', 'to', 'itype', 'iname', 'part', 'grp', 'who', 'pid', 'sub']) expect(ask({ [k]: `${line[k] ?? ''}x` }), k).toMatch(/another squadron/)
    expect(ask({ fld: 'kind' }), 'fld').toMatch(/another squadron/)
    expect(ask({ note: 'x' }), 'a field no such line has').toMatch(/another squadron/)
    expect(ask({}, { ...env! }), 'a command the app worded nothing in').toMatch(/another squadron/)
  })
})

describe('three squadrons', () => {
  withThird()
  it('Osprey, 149’s, was 150’s for the 16th alone: their own meeting of 14 to 21 Jul re-worded that day: 149 on the days ahead, 150 on its own, the two days past told nowhere (D2194)', () => {
    signInAs('saber'); expect(moveMan('osp9', third.u150)).toMatchObject({ ok: true })
    on(16); signInAs('saber'); expect(moveMan('osp9', 'u149')).toMatchObject({ ok: true })
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 14', endDate: 'Jul 21' }, ['osp9']); signInAs('osprey'); wipe(); save({ remarks: 'Private' }, ['osp9'])
    expect(kept()).toEqual([['149', 'remarks', [17, 18, 19, 20, 21]], ['150', 'remarks', [16]]])
  })
})
