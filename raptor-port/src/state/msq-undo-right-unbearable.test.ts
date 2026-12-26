// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { ACCT, PID, signInAs, third, withThird, mem } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { globalRedo, globalUndo, undoState } from '../undo'
import { _timelineEntries, setUndoHooks } from '../undo/timeline'
import { commandStream } from '../command'
import { accountById, saveAccess, updateAccount } from './accounts'
import { addUnit, grantOfOn, units } from './units'
import { notify, switchRoleView } from './store'
import { installGlobalUndo } from './undo-wire'
import { commitNewInput } from '../ui/inputedit'
import { WHOM, act, redoOver } from '../test-support/by-whom'
import { seen as ended } from '../test-support/undo-access-kit'

withThird()
const said = (r: any) => (r.ok ? 'goes' : String(r.reason))
const undo = () => said(globalUndo()), redo = () => said(globalRedo())
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const ok = (x: any) => expect(x).toBeNull()
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const saber = () => { signInAs('saber'); rawEnter('u142') }
const file = (person: string, remarks: string) => expect(commitNewInput({ person, type: 'Duty', allday: true, half: '', start: '2026-07-20', end: '2026-07-20', sTime: '', eTime: '', remarks, sans: null, docIds: [] } as any)).toBeTruthy()
const has = (r: string) => INPUTS.some((x: any) => x.remarks === r)
const master = (a: string) => ok(saveAccess(a, { role: 'admin', master: true }))
const ONCE = expect.stringMatching(/Press Redo again for/)
const short = (x: string) => (/Press Redo again for/.test(x) ? 'ONCE' : x)
const same = (got: string, want: string) => { if (got !== want) throw new Error(`SEEN ${got}`) }
const seen = (a: string[], late: boolean, want: string) => same(`${a.map(short).join(' | ')} | Late ${late ? 'back' : 'NOT back'}`, want)

/* (his own change to the sign-in has ended both Redos since his D4590; made by another master admin the Redo is judged as before) */
describe.each(WHOM)('one squadron: a right undone, then its sign-in made one that cannot bear it %s: said once, the older Redo behind it is reached', who => {
  const two = () => { signInAs('saber'); ok(saveAccess(ACCT.kestrel, { role: 'admin', master: true })); signInAs('saber'); rawEnter('u142') }
  const over = () => { if (!redoOver(who)) return false; expect(has('Late')).toBe(false); return true }
  it('View of 142 given to Osprey, a later input; both undone; then he is made a master admin', () => {
    two(); give(ACCT.osprey, 'u142', 'view'); file(PID.ranger, 'Late')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); act(who, () => master(ACCT.osprey), 'kestrel'); if (over()) return
    const a = [redo(), redo(), redo()]
    seen(a.slice(0, 2), has('Late'), 'ONCE | goes | Late back')
  })
  it('the same with Plan of 149 and Hunter', () => {
    two(); give(ACCT.hunter, 'u149', 'none'); give(ACCT.hunter, 'u149', 'plan'); file(PID.ranger, 'Late')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); act(who, () => master(ACCT.hunter), 'kestrel'); if (over()) return
    const a = [redo(), redo()]
    seen(a, has('Late'), 'ONCE | goes | Late back')
  })
  it('CONTROL: the same, he is made a member', () => {
    two(); give(ACCT.hunter, 'u149', 'none'); give(ACCT.hunter, 'u149', 'plan'); file(PID.ranger, 'Late')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); act(who, () => ok(updateAccount(ACCT.hunter, { role: 'main' })), 'kestrel'); if (over()) return
    expect([redo(), redo(), has('Late')]).toEqual([ONCE, 'goes', true])
  })
  it('from two picks: the master mark set on 149, the View undone on 142: its Redo has ended (D4590), said once, and the older Redo behind it is reached', () => {
    saber(); give(ACCT.osprey, 'u142', 'view'); file(PID.ranger, 'Late'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    rawEnter('u149'); master(ACCT.osprey); rawEnter('u142')
    expect([ended(redo()), redo(), has('Late')]).toEqual(['ENDED THEN', 'goes', true])
    rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([ended(redo()), right(ACCT.osprey, 'u142')]).toEqual(['ENDED', null])
  })
  it.each([['a member', false], ['a master admin', true]] as const)('151 added with Hunter its first admin, a later input; both undone; then Hunter is made %s', (_n, m) => {
    two(); const r: any = addUnit('151', 'p1', ACCT.hunter); expect(r.ok, JSON.stringify(r)).toBe(true); file(PID.ranger, 'Late')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); act(who, () => { if (m) master(ACCT.hunter); else ok(updateAccount(ACCT.hunter, { role: 'main' })) }, 'kestrel'); if (over()) return
    const a = [redo(), redo(), redo()]
    expect(units().some(u => u.num === '151')).toBe(false); seen(a.slice(0, 2), has('Late'), 'ONCE | goes | Late back')
  })
  it('it comes back once that is put right, and so does the step built on it', () => {
    two(); give(ACCT.hunter, 'u149', 'none'); give(ACCT.hunter, 'u149', 'plan'); give(ACCT.hunter, 'u149', 'view'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    act(who, () => ok(updateAccount(ACCT.hunter, { role: 'main' })), 'kestrel'); if (redoOver(who)) return
    const a = [redo(), redo()]; act(who, () => ok(updateAccount(ACCT.hunter, { role: 'admin' })), 'kestrel'); const b = [redo(), right(ACCT.hunter, 'u149'), redo(), right(ACCT.hunter, 'u149')]
    same(b.join(' / '), 'goes / admin / goes / view')
  })
})

describe('LATENT, a man who has moved squadron (no door for it today): his retired right counts for nothing', () => {
  it('Mako of 150 made a master admin, undone: its Redo goes', () => {
    saber(); rawEnter(third.u150); master(ACCT.mako); expect(undo()).toBe('goes'); expect(redo()).toBe('goes')
  })
})

describe('asking writes nothing', () => {
  const photo = () => JSON.stringify([mem, PEOPLE, INPUTS, commandStream().length, _timelineEntries().map(e => [e.seq, e.undone, e.abandoned, e.undoneAt, e.forward, e.inverse])])
  it('refused presses, the grey arrows read many times: store, roster, list and stream as they were', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' })); give(ACCT.hunter, 'u149', 'none'); rawEnter('u142')
    const was = photo(); const got: string[] = []
    for (let i = 0; i < 5; i++) { got.push(undo()); undoState() }
    expect(got.map(ended)).toEqual(Array(5).fill('ENDED')); expect(photo()).toBe(was)
  })
  it('a Redo passed over: only the answer kept', () => {
    saber(); give(ACCT.hunter, 'u149', 'none'); give(ACCT.hunter, 'u149', 'plan'); expect(undo()).toBe('goes'); ok(updateAccount(ACCT.hunter, { role: 'main' }))
    const was = photo(); redo(); undoState(); redo(); undoState(); expect(photo()).toBe(was)
  })
  it('a big list: 150 steps on 149 behind a refusal on 142 answer within 3 seconds', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' }))
    for (let i = 0; i < 150; i++) ok(saveAccess(ACCT.osprey, { name: i % 2 ? 'us' : 'usx' }))
    rawEnter('u142'); const t = performance.now(); const s = undo(); const ms = performance.now() - t
    expect([ended(s), ms < 3000 ? 'quick' : `${ms} ms`]).toEqual(['ENDED', 'quick'])
  })
})

describe('what is let through is what a door of today allows', () => {
  it('member view: nothing goes, and no squadron is named', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' })); rawEnter('u142')
    switchRoleView(); notify(); const s = undo(); expect(s).not.toBe('goes'); expect(s).not.toMatch(/149/)
  })
  it.each([['Undo: Plan taken off, then a member', 'undo'], ['Redo: Plan given, undone, then a member', 'redo'], ['Redo: View, then a master admin', 'master']] as const)('the save gate alone, the timeline’s own questions taken away: %s is still refused, nothing written', (_n, k) => {
    saber(); const who = k === 'master' ? ACCT.osprey : ACCT.hunter, u = k === 'master' ? 'u142' : 'u149'
    if (k === 'undo') { rawEnter('u149'); give(who, u, 'none'); rawEnter('u142'); ok(updateAccount(who, { role: 'main' })); rawEnter('u149') }
    else { if (k === 'redo') give(who, u, 'none'); give(who, u, k === 'redo' ? 'plan' : 'view'); expect(undo()).toBe('goes'); if (k === 'master') master(who); else ok(updateAccount(who, { role: 'main' })) }
    setUndoHooks({}); let s = ''
    try { const was = JSON.stringify(mem); s = k === 'undo' ? undo() : redo(); expect([s === 'goes', right(who, u), JSON.stringify(mem) === was], s).toEqual([false, null, true]) } finally { installGlobalUndo() }
  })
  it('Hunter (Plan of 149, View of 150): told his own step on 142 has ended; on 150 told nothing', () => {
    signInAs('hunter'); rawEnter('u142'); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' })); rawEnter('u142')
    expect(ended(undo())).toBe('ENDED'); rawEnter(third.u150); expect(`${undo()} ${undoState().undoWhy}`).not.toMatch(/150/)
  })
})
