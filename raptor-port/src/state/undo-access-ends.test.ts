// @vitest-environment jsdom
/* D4590, rule 1: his changes to who may do what are undone on one squadron at a time.
   World: Saber, master admin of 142; Hunter, 142's admin with Plan of 149; Ranger, 142's member with View of 149; Kestrel, 149's admin; Osprey, 149's member. */
import { describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { ACCT, PID, accountById, addUnit, call, cs, done, file, give, has, isEnded, moveUnit, name, note, noteOn, ok, older, placeById, rawEnter, redo, right, role, same, saveAccess, setPlace, start, third, tick, undo, undoState, unitById, updateAccount } from '../test-support/undo-access-kit'
import { archivePerson, postOut, restoreArchivedPerson } from '../leavewar/sync'
import { deletePerson } from './person-delete'
import { todayIso } from './units'
withThird()

describe('his own case, as the ruling words it', () => {
  const his = (before: boolean) => {
    start(); give(ACCT.hunter, 'u149', 'none'); start()   // (the test world gives Hunter Plan of 149; taken off in a sign-in of its own, so his give is a true one and the first thing he does)
    if (before) note(0, 'Brief 0700')
    give(ACCT.hunter, 'u149', 'plan'); rawEnter('u149'); give(ACCT.hunter, 'u149', 'none'); rawEnter('u142')
  }
  it('older changes on 142: lit; the first press changes nothing and says so once, the next takes the older change', () => {
    his(true)
    expect(undoState().canUndo).toBe(true)
    const a = undo()
    expect([isEnded(a), older(a), right(ACCT.hunter, 'u149'), noteOn(0)], a).toEqual([true, 'a day note', null, 'Brief 0700'])
    expect([undo(), noteOn(0)]).toEqual(['goes', ''])
  })
  it('none: grey, and it says why, never "Pick 149…"', () => {
    his(false)
    const s = undoState()
    expect([s.canUndo, isEnded(s.undoWhy)], String(s.undoWhy)).toEqual([false, true])
    expect(String(s.undoWhy)).not.toMatch(/Pick /)
  })
  it('Undo on 149 gives Hunter the Plan back, and 142’s stays ended', () => {
    his(true); rawEnter('u149'); expect([undo(), right(ACCT.hunter, 'u149')]).toEqual(['goes', 'admin'])
    rawEnter('u142'); expect([isEnded(undo()), right(ACCT.hunter, 'u149')]).toEqual([true, 'admin'])
  })
})

describe('it ends for good, both arrows, and only at such a change', () => {
  it('looking at another squadron ends nothing', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); rawEnter('u149'); rawEnter(third.u150); rawEnter('u142'); same([undo(), right(ACCT.ranger, 'u149')], ['goes', 'view'])
  })
  it('a change of another kind on another squadron ends nothing', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); rawEnter('u149'); file(PID.osprey, 'Duty149'); tick(PID.osprey, 'sxo'); note(1, 'On 149'); rawEnter('u142'); same([undo(), right(ACCT.ranger, 'u149')], ['goes', 'view'])
  })
  it('the Redo ends with the Undo', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); same(undo(), 'goes'); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter('u142')
    expect(undoState().canRedo).toBe(false); expect(undoState().redoWhy).toMatch(/^Can’t redo that, because you’ve /); expect(redo()).not.toBe('goes'); expect(right(ACCT.ranger, 'u149')).toBe('view')
  })
  it('a Redo of another kind on 142 does not end with it: undone last, it comes back first; then the grey arrow says the note', () => {
    start(); note(0, 'N'); give(ACCT.ranger, 'u149', 'none'); same([undo(), undo()], ['goes', 'goes']); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter('u142')
    same([redo(), noteOn(0), right(ACCT.ranger, 'u149'), undoState().canRedo], ['goes', 'N', 'view', false]); expect(undoState().redoWhy).toMatch(/^Can’t redo that, because you’ve /)
  })
  it('a Quals tick made over a callsign now ended, both undone: its Redo ends too, or half the callsign would come back', () => {
    start(); call(PID.ranger, 'Rex'); tick(PID.ranger, 'sxo'); same([undo(), undo()], ['goes', 'goes']); const was = cs(PID.ranger); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter('u142')
    redo(); expect(cs(PID.ranger)).toBe(was)
  })
  it('for good: 149’s change undone, 142’s does not come back', () => {
    start(); note(0, 'N'); name(ACCT.ranger, 'r1'); rawEnter('u149'); name(ACCT.osprey, 'o1'); same(undo(), 'goes'); rawEnter('u142')
    expect(isEnded(undo())).toBe(true); same([undo(), noteOn(0), accountById(ACCT.ranger)!.name], ['goes', '', 'r1'])
  })
  it('three ended on 142: each says its own note, once; only the last names the next step, since only then does the next press take one', () => {
    start(); note(0, 'N'); name(ACCT.ranger, 'r1'); give(ACCT.ranger, 'u149', 'none'); role(ACCT.ranger, 'admin'); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter('u142')
    const seen = [undo(), undo(), undo()]; expect([seen.map(isEnded), seen.map(older)], seen.join(' | ')).toEqual([[true, true, true], [null, null, 'a day note']]); same([undo(), noteOn(0)], ['goes', ''])
  })
  it('three ended and nothing older: two said when pressed, the last by the grey arrow, so none is lost in silence', () => {
    start(); name(ACCT.ranger, 'r1'); give(ACCT.ranger, 'u149', 'none'); role(ACCT.ranger, 'admin'); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter('u142')
    const seen = [undo(), undo()]; expect([seen.map(isEnded), seen.map(older), undoState().canUndo, isEnded(undoState().undoWhy)], seen.join(' | ')).toEqual([[true, true], [null, null], false, true]); same([undo() === undoState().undoWhy, accountById(ACCT.ranger)!.name], [true, 'r1'])
  })
  it('a new change on 142 after it is undone there as usual, and ends 149’s', () => {
    start(); name(ACCT.ranger, 'r1'); rawEnter('u149'); file(PID.osprey, 'Older'); name(ACCT.osprey, 'o1'); rawEnter('u142'); name(ACCT.ranger, 'r2')
    same([undo(), accountById(ACCT.ranger)!.name], ['goes', 'r1']); rawEnter('u149')
    expect(isEnded(undo())).toBe(true); same([undo(), has('Older'), accountById(ACCT.osprey)!.name], ['goes', false, 'o1'])
  })
  it('the grey arrow on a third squadron never points at an ended change', () => {
    start(); name(ACCT.ranger, 'r1'); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter(third.u150); same(undoState().undoWhy, 'Pick 149 to undo your last change there.')
    rawEnter('u149'); same(undo(), 'goes'); rawEnter(third.u150); same(undoState().undoWhy, 'Nothing to undo.')
  })
  it('Hunter, with Plan of 149, the same', () => {
    start('hunter'); note(0, 'N'); role(ACCT.ranger, 'admin'); rawEnter('u149'); call(PID.osprey, 'Ozzy'); rawEnter('u142')
    const a = undo(); expect([isEnded(a), older(a)], a).toEqual([true, 'a day note']); same([undo(), accountById(ACCT.ranger)!.role], ['goes', 'admin'])
  })
})

describe('each kind of the ruling counts, whichever side it stands on', () => {
  const p1 = (n: string) => { const p: any = placeById('p1'); done(setPlace({ id: 'p1', name: n, tz: p.tz })) }
  const KINDS: [string, () => void, () => void][] = [
    ['a sign-in name', () => name(ACCT.ranger, 'r1'), () => name(ACCT.osprey, 'o1')],
    ['a role', () => role(ACCT.ranger, 'admin'), () => role(ACCT.osprey, 'admin')],
    ['View', () => give(ACCT.osprey, 'u142', 'view'), () => give(ACCT.ranger, 'u149', 'none')],
    ['the master mark', () => ok(saveAccess(ACCT.hunter, { role: 'admin', master: true })), () => ok(saveAccess(ACCT.osprey, { role: 'admin', master: true }))],
    ['a callsign', () => call(PID.ranger, 'Rex'), () => call(PID.osprey, 'Ozzy')],
    ['a squadron’s place', () => { done(moveUnit('u142', { name: 'Bravo', tz: 'Asia/Singapore' })) }, () => { done(moveUnit('u149', { name: 'Delta', tz: 'Asia/Singapore' })) }],
    ['a place’s name', () => p1('Alpha'), () => p1('Echo')],
    ['a squadron added', () => { done(addUnit('151', 'p1', ACCT.kestrel)) }, () => { done(addUnit('152', 'p1', ACCT.kestrel)) }],
  ]
  it.each(KINDS)('%s on 142, ended by a sign-in name on 149', (_n, on142) => {
    start(); note(0, 'N'); on142(); rawEnter('u149'); name(ACCT.osprey, 'o9'); rawEnter('u142'); const a = undo(); expect([isEnded(a), older(a)], a).toEqual([true, 'a day note'])
  })
  it.each(KINDS)('a sign-in name on 142, ended by %s on 149', (_n, _a, on149) => {
    start(); note(0, 'N'); name(ACCT.ranger, 'r1'); rawEnter('u149'); on149(); rawEnter('u142'); const a = undo(); expect([isEnded(a), older(a)], a).toEqual([true, 'a day note'])
  })
})

describe('"+ New squadron"', () => {
  it('ended by an access change on 149: 151 stays, said once', () => {
    start(); note(0, 'N'); const u = String(done(addUnit('151', 'p1', ACCT.kestrel)).id); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter('u142')
    expect(isEnded(undo())).toBe(true); expect(unitById(u)).toBeTruthy(); same([undo(), noteOn(0)], ['goes', ''])
  })
  it('ended by a right given on 151 itself; picking 151 ends nothing', () => {
    start(); const u = String(done(addUnit('151', 'p1', ACCT.kestrel)).id); rawEnter(u); rawEnter('u142'); expect(undoState().undoLabel).toBe('adding 151')
    rawEnter(u); give(ACCT.ranger, u, 'view'); rawEnter('u142'); expect([undoState().canUndo, isEnded(undoState().undoWhy)]).toEqual([false, true])
  })
  it('work that is no access change on 151: the words lead there, and then it goes', () => {
    start(); const u = String(done(addUnit('151', 'p1', ACCT.kestrel)).id); rawEnter(u); file(PID.ranger, 'On 151'); rawEnter('u142')
    same([undo(), undo()], ['Undo your changes on 151 first.', 'Undo your changes on 151 first.']); rawEnter(u); same(undo(), 'goes'); rawEnter('u142'); same([undo(), !!unitById(u)], ['goes', false])
    same([redo(), !!unitById(u)], ['goes', true]); rawEnter(u); same([redo(), has('On 151')], ['goes', true])
  })
})

describe('an ended change stays in the list as a wall', () => {
  it('an older Quals tick on the same man rests on his callsign: said once, the list goes on, his old callsign never comes back by it', () => {
    start(); note(0, 'N'); tick(PID.ranger, 'sxo'); call(PID.ranger, 'Rex'); rawEnter('u149'); call(PID.osprey, 'Ozzy'); rawEnter('u142')
    const seen = [undo(), undo(), undo()]
    expect([isEnded(seen[0]!), seen[2], cs(PID.ranger), noteOn(0)], seen.join(' | ')).toEqual([true, 'goes', 'Rex', ''])
    expect(older(seen[0]!), 'a tail never names a step the next press does not take').toBe(null)
    expect(older(seen[1]!)).toBe('a day note')
  })
  it('a Quals tick on another man does not', () => {
    start(); tick(PID.hunter, 'sxo'); call(PID.ranger, 'Rex'); rawEnter('u149'); call(PID.osprey, 'Ozzy'); rawEnter('u142'); expect(isEnded(undo())).toBe(true); same(undo(), 'goes')
  })
})

/* his D4614: what the page told him counts too */
describe('an act on 149 on a man with a sign-in ends 142’s: Undo there says so, once, and the changed roster', () => {
  it.each<[string, () => unknown, (() => unknown)?]>([
    ['archived', () => expect(archivePerson(PID.osprey).bad).toBeNull()],
    ['archived, his sign-in suspended before', () => expect(archivePerson(PID.osprey).bad).toBeNull(), () => ok(updateAccount(ACCT.osprey, { on: false }))],
    ['restored', () => expect(restoreArchivedPerson(PID.osprey, todayIso())).toBe(true), () => expect(archivePerson(PID.osprey).bad).toBeNull()],
    ['posted out from a later day', () => expect(postOut(PID.osprey, '2026-08-20', 'overseas')).toBe(true)],
    ['deleted', () => expect(deletePerson(PID.osprey)).toBeNull()],
  ])('%s', (_n, act, before) => {
    if (before) { start(); rawEnter('u149'); before() }
    start(); name(ACCT.ranger, 'r1'); rawEnter('u149'); act(); rawEnter('u142')
    const t = undo(); expect([isEnded(t), undoState().canUndo, accountById(ACCT.ranger)!.name], t).toEqual([true, false, 'r1'])
  })
})

describe('putting it right by hand after the note', () => {
  it('the repair is a new change on 142: the next Undo takes it, and 149’s Undo has ended', () => {
    start(); note(0, 'N'); give(ACCT.ranger, 'u149', 'none'); rawEnter('u149'); file(PID.osprey, 'Older'); name(ACCT.osprey, 'o1'); rawEnter('u142'); expect(isEnded(undo())).toBe(true)
    give(ACCT.ranger, 'u149', 'view'); same([undo(), right(ACCT.ranger, 'u149')], ['goes', null]); same([undo(), noteOn(0)], ['goes', ''])
    rawEnter('u149'); expect(isEnded(undo())).toBe(true); same([undo(), has('Older')], ['goes', false])
  })
})
