// @vitest-environment jsdom
/* MAY THIS STEP GO NOW, AND IF NOT WHAT DOES HE DO (his D2593, D4248, D4249, D4590): one question, asked of the save gate itself (undo/timeline.ts refusalOf) */
import { describe, expect, it } from 'vitest'
import { ACCT, PID, mem, signInAs, third, withThird } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { commandStream } from '../command'
import { globalRedo, globalUndo, undoState } from '../undo'
import { _timelineEntries } from '../undo/timeline'
import { accountById, saveAccess, updateAccount } from './accounts'
import { addUnit, grantOfOn, moveUnit, placeById, places, setPlace, unitRows, units } from './units'
import { updatePersonField } from './quals-write'
import { commitNewInput } from '../ui/inputedit'
import { WHOM, act, redoOver } from '../test-support/by-whom'
import { seen } from '../test-support/undo-access-kit'

withThird()
const said = (r: any) => (r.ok ? 'goes' : String(r.reason))
const undo = () => said(globalUndo()), redo = () => said(globalRedo())
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const ok = (x: any) => expect(x).toBeNull()
const done = (r: any) => { expect(r.ok, JSON.stringify(r)).toBe(true); return r }
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const file = (person: string, remarks: string) => expect(commitNewInput({ person, type: 'Duty', allday: true, half: '', start: '2026-07-20', end: '2026-07-20', sTime: '', eTime: '', remarks, sans: null, docIds: [] } as any)).toBeTruthy()
const has = (r: string) => INPUTS.some((x: any) => x.remarks === r)
const saber = () => { signInAs('saber'); rawEnter('u142') }
const same = (a: unknown, b: unknown) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`SEEN ${x} EXPECTED ${y}`) }
const TZ = 'Asia/Singapore'
const idOf = (name: string) => places().find(p => p.name === name)!.id

describe('a row never stored yet is its seed (the sign-ins: msq-undo-first-write.test.ts)', () => {
  it('the demo’s own place renamed for the first time: Undo and Redo go', () => {
    saber(); file(PID.ranger, 'Old'); const p: any = placeById('p1'); done(setPlace({ id: 'p1', name: 'Alpha', tz: p.tz }))
    same([undo(), (placeById('p1') as any).name, redo(), (placeById('p1') as any).name, undo(), undo(), has('Old')], ['goes', p.name, 'goes', 'Alpha', 'goes', 'goes', false])
  })
})

describe('rules only the save gate knows, across two squadrons: the later squadron’s change has ended the earlier’s (D4590), so none is ever met there', () => {
  it('a new place made on 149 for 149, then 142 moved to it on 142: Undo on 149', () => {
    signInAs('hunter'); rawEnter('u149'); done(moveUnit('u149', { name: 'Bravo', tz: TZ })); const p = idOf('Bravo')
    rawEnter('u142'); done(moveUnit('u142', p)); rawEnter('u149')
    const a = [undo(), undo()]; rawEnter('u142'); const b = undo(); rawEnter('u149')
    same([...a.map(seen), b, seen(undo()), !!placeById(p)], ['ENDED', 'ENDED', 'goes', 'ENDED', true])
  })
  it('the same right taken off on 142 and given again on 149', () => {
    saber(); give(ACCT.ranger, 'u149', 'none'); rawEnter('u149'); give(ACCT.ranger, 'u149', 'view'); rawEnter('u142')
    const a = [undo(), undo()]; rawEnter('u149'); const b = undo(); rawEnter('u142')
    same([...a.map(seen), b, seen(undo()), right(ACCT.ranger, 'u149')], ['ENDED', 'ENDED', 'goes', 'ENDED', null])
  })
  it('151 added on 142, a right to it given on 149 and undone: 151 stays, and the right’s Redo goes', () => {
    saber(); const u = String(done(addUnit('151', 'p1', ACCT.kestrel)).id); rawEnter('u149'); give(ACCT.osprey, u, 'view'); same(undo(), 'goes')
    rawEnter('u142'); same(seen(undo()), 'ENDED'); rawEnter('u149'); const a = [redo(), redo()]; rawEnter('u142'); const b = redo(); rawEnter('u149')
    same([...a, b, redo(), right(ACCT.osprey, u)], ['goes', 'Nothing to redo.', 'Nothing to redo.', 'Nothing to redo.', 'view'])
  })
  it.each(WHOM)('one only the gate knows with no way on (all on 149, by Hunter), 149 moved on %s: said once, the older Redo behind it is reached; or both have ended (his D4590)', who => {
    signInAs('hunter'); rawEnter('u149'); file(PID.osprey, 'Old'); done(moveUnit('u149', { name: 'Bravo', tz: TZ })); const p = idOf('Bravo'); done(setPlace({ id: p, name: 'Charlie', tz: TZ }))
    file(PID.osprey, 'Late'); same([undo(), undo()], ['goes', 'goes']); act(who, () => done(moveUnit('u149', { name: 'Delta', tz: TZ })), 'kestrel')
    if (redoOver(who)) return expect(has('Late')).toBe(false)
    const a = redo(), b = redo()
    same([a.replace(/for your newer change: .*/, ''), b, has('Late')], ['That couldn’t be completed just now. Press Redo again ', 'goes', true])
  })
})

describe('never a circle', () => {
  it('152 added on 149, a right to it given and ended on 142: 149’s has ended, 142’s both go, and neither names the other', () => {
    saber(); rawEnter('u149'); const u = String(done(addUnit('152', 'p1', ACCT.mako)).id); rawEnter('u142'); give(ACCT.ranger, u, 'view'); give(ACCT.ranger, u, 'none')
    rawEnter('u149'); same([seen(undo()), units().some(x => x.id === u)], ['ENDED', true])
    rawEnter('u142'); same([undo(), right(ACCT.ranger, u)], ['goes', 'view']); rawEnter('u149'); same(redo(), 'Pick 142 to redo what you undid there.'); rawEnter('u142'); same([undo(), right(ACCT.ranger, u)], ['goes', null])
    rawEnter('u149'); same(seen(undo()), 'ENDED'); rawEnter('u142'); same(undo(), 'Nothing to undo.'); rawEnter('u149'); same([seen(undo()), seen(undo()), units().some(x => x.id === u)], ['ENDED', 'ENDED', true])
  })
})

describe('asking the gate writes nothing', () => {
  const photo = () => JSON.stringify([mem, PEOPLE, INPUTS, unitRows(), commandStream().length, _timelineEntries().map(e => [e.seq, e.undone, e.abandoned, e.undoneAt, e.forward, e.inverse])])
  it('refused presses of changes that have ended, the arrows read between them: everything as it was, the squadron picked too', () => {
    signInAs('hunter'); rawEnter('u142'); done(moveUnit('u149', { name: 'Bravo', tz: TZ })); const p = idOf('Bravo'); done(setPlace({ id: p, name: 'Charlie', tz: TZ }))
    ok(updatePersonField(PID.ranger, { callsign: 'Quokka' } as any)); same(undo(), 'goes')
    rawEnter('u149'); done(moveUnit('u149', { name: 'Delta', tz: TZ })); rawEnter('u142')
    const was = photo(), got: string[] = []
    for (let i = 0; i < 4; i++) { got.push(undo()); undoState() }
    expect(got.map(seen)).toEqual(Array(4).fill('ENDED')); expect(photo()).toBe(was)
  })
  it('how long a refusal takes, with 101 later steps on one squadron and 60 more on another', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' }))
    for (let i = 0; i < 100; i++) give(ACCT.osprey, 'u142', i % 2 ? 'none' : 'view')
    rawEnter(third.u150); for (let i = 0; i < 60; i++) give(ACCT.osprey, third.u150, i % 2 ? 'none' : 'view')
    rawEnter('u142'); const t = performance.now(), s = undo(), ms = performance.now() - t
    expect([seen(s), ms < 3000 ? 'quick' : `${ms} ms`]).toEqual(['ENDED', 'quick'])
  })
  it('how long a refusal takes, with 60 steps each on two other squadrons', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' }))
    for (let i = 0; i < 60; i++) ok(saveAccess(ACCT.osprey, { name: i % 2 ? 'us' : 'usx' }))
    rawEnter(third.u150); for (let i = 0; i < 60; i++) give(ACCT.osprey, third.u150, i % 2 ? 'none' : 'view')
    rawEnter('u142'); const t = performance.now(), s = undo(), ms = performance.now() - t, t2 = performance.now(); undoState(); const ms2 = performance.now() - t2
    console.log(`TIMES refusal ${Math.round(ms)} ms, arrows ${Math.round(ms2)} ms: ${s}`)
    expect([seen(s), ms < 3000 ? 'quick' : `${ms} ms`]).toEqual(['ENDED', 'quick'])
  })
  it('how long a step that goes takes, and one refused with no way on', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); const t = performance.now(); same(undo(), 'goes'); const ms = performance.now() - t
    for (let i = 0; i < 12; i++) { rawEnter(i % 2 ? 'u149' : third.u150); give(ACCT.osprey, i % 2 ? 'u142' : third.u150, i % 4 < 2 ? 'view' : 'none') }
    rawEnter('u142'); give(ACCT.hunter, 'u149', 'none'); give(ACCT.hunter, 'u149', 'plan'); same(undo(), 'goes'); ok(updateAccount(ACCT.hunter, { role: 'main' }))
    const t2 = performance.now(), s = redo(), ms2 = performance.now() - t2
    console.log(`TIMES goes ${Math.round(ms)} ms, refused with no way ${Math.round(ms2)} ms: ${s}`)
    expect(ms2 < 3000).toBe(true)
  })
})

describe('Undo takes back the last thing he did there, a Redo too', () => {
  it('two squadrons never each send him to the other (the mark’s Redo ended by the View given since on 149, and that View’s Undo by 142’s, D4590)', () => {
    saber(); rawEnter('u149'); ok(saveAccess(ACCT.kestrel, { master: true })); same(undo(), 'goes'); give(ACCT.kestrel, third.u150, 'view'); rawEnter('u142'); give(ACCT.kestrel, third.u150, 'none')
    rawEnter('u149'); const first = redo()
    const seen: string[] = [first], went = () => seen.filter(x => x === 'goes').length
    for (let i = 0; i < 14; i++) { const s = undo(); seen.push(s); if (s === 'goes') continue; const m = /^(?:(?:Undo|Redo) your changes on|Pick) (142|149)/.exec(s); if (!m) break; rawEnter('u' + m[1]) }
    same([went(), seen.filter(x => /first/.test(x)).length < 3, !!accountById(ACCT.kestrel)!.master, right(ACCT.kestrel, third.u150), first, seen.slice(1)], [0, true, false, null, 'Nothing to redo.', ['Already undone. Kestrel no longer has View of 150.']])
  })
  it.each(WHOM)('an input undone, then a newer role given %s: brought back by its Redo it is what Undo takes, the other man’s role left; his own role has ended the Redo (D4590), and is what Undo takes', who => {
    saber(); file(PID.ranger, 'Back'); same(undo(), 'goes'); act(who, () => ok(updateAccount(ACCT.ranger, { role: 'admin' })))
    if (redoOver(who)) return same([has('Back'), undo(), accountById(ACCT.ranger)!.role, undo()], [false, 'goes', 'main', 'Nothing to undo.'])
    same([redo(), has('Back')], ['goes', true]); same([undo(), has('Back'), accountById(ACCT.ranger)!.role, undo()], ['goes', false, 'admin', 'Nothing to undo.'])
  })
})
