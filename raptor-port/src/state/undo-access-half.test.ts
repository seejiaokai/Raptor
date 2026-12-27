// @vitest-environment jsdom
/* A step half done, and the edges of the rule: pressed twice fast, a refused press moves nothing, a store that refuses, a sign-out, the member view, one Save over two
   squadrons, a place two squadrons share, a request for access refused. */
import { describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { ACCT, PID, accountById, addUnit, done, file, give, has, isEnded, moveUnit, name, note, noteOn, ok, older, placeById, places, rawEnter, redo, right, role, same, saveAccess, setPlace, signInAs, start, steps, third, tick, undo, undoState, unitById } from '../test-support/undo-access-kit'
import { restoreMark, _timelineEntries } from '../undo/timeline'
import { signOut } from '../test-support/msq-world'
import { ACCESS_REQS, declineRequest, requestAccess } from '../state/accounts'
import { placeOfOn } from '../state/units'
import { switchRoleInForce } from '../state/perms'
import { notify } from '../state/store'
import { UNIT } from '../engine/unitview'
import { CURPAGE } from '../state/view'
withThird()
const placeOf = (u: string) => placeOfOn(u, '2026-07-20')?.name
/* the member view: the admin’s own switch */
const view = (r: string) => { expect(switchRoleInForce(r)).toBe(true); notify() }
const ended = () => { start(); note(0, 'N'); name(ACCT.ranger, 'r1'); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter('u142') }

describe('pressed twice fast', () => {
  it('the first press is the note, the second the older change; no third thing happens', () => {
    ended(); const seen = [undo(), undo()]; same([isEnded(seen[0]!), seen[1], noteOn(0), accountById(ACCT.ranger)!.name, undoState().canUndo], [true, 'goes', '', 'r1', false])
  })
  it('an ordinary change: two presses, two changes, no more', () => { start(); note(0, 'A'); note(1, 'B'); note(2, 'C'); undo(); undo(); same([noteOn(0), noteOn(1), noteOn(2)], ['A', '', '']) })
})

describe('the note’s press moves and writes nothing', () => {
  it('page, squadron, the restore count, the steps and the data stand', () => {
    ended(); const was = [UNIT, CURPAGE, restoreMark(), steps(), accountById(ACCT.ranger)!.name, noteOn(0)]; expect(isEnded(undo())).toBe(true); same([UNIT, CURPAGE, restoreMark(), steps(), accountById(ACCT.ranger)!.name, noteOn(0)], was)
  })
})

describe('sign-out', () => {
  it('empties the list, ended changes and what was told with it', () => {
    ended(); undo(); signOut(); signInAs('saber'); rawEnter('u142'); same([_timelineEntries().length, undoState().canUndo, undoState().undoWhy], [0, false, 'Nothing to undo.'])
    name(ACCT.ranger, 'r2'); same([undo(), accountById(ACCT.ranger)!.name], ['goes', 'r1'])
  })
})

describe('the member view', () => {
  it('switching to it and back ends nothing; an access change waits there for the admin view, and the words say so', () => {
    start('hunter'); role(ACCT.ranger, 'admin'); view('main'); const s = undo(); same(s, 'Switch back to the admin view to undo that.'); same(undo(), s); view('admin'); same([undo(), accountById(ACCT.ranger)!.role], ['goes', 'main'])
  })
  it('an ended change: its note is not spent there, it comes in the admin view', () => {
    start('hunter'); note(0, 'N'); role(ACCT.ranger, 'admin'); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter('u142'); view('main'); same([undo(), undo()], ['Switch back to the admin view to undo that.', 'Switch back to the admin view to undo that.'])
    view('admin'); const a = undo(); expect([isEnded(a), older(a)], a).toEqual([true, 'a day note']); same(undo(), 'goes')
  })
})

describe('which squadron a change counts as made on: the one he has picked, whatever its records name', () => {
  it('one Save on 142 over 149 and 150 is one change made on 142: undone there in one press', () => {
    start(); same([right(ACCT.ranger, 'u149'), right(ACCT.ranger, third.u150)], ['view', 'view']); ok(saveAccess(ACCT.ranger, { grants: { u149: 'none', [third.u150]: 'none' } })); rawEnter('u149'); same(undoState().undoWhy, 'Pick 142 to undo your last change there.'); rawEnter('u142')
    same([undo(), right(ACCT.ranger, 'u149'), right(ACCT.ranger, third.u150)], ['goes', 'view', 'view'])
  })
  it('rights to several squadrons, all given on 142, end nothing of each other: every one is undone there', () => {
    start(); const all = () => [right(ACCT.ranger, 'u149'), right(ACCT.osprey, 'u142'), right(ACCT.kestrel, 'u142'), right(ACCT.ranger, third.u150)], was = all(); give(ACCT.ranger, 'u149', 'none'); give(ACCT.osprey, 'u142', 'view'); give(ACCT.kestrel, 'u142', 'plan'); give(ACCT.ranger, third.u150, 'none'); same([undo(), undo(), undo(), undo()], ['goes', 'goes', 'goes', 'goes'])
    same(all(), was)
  })
  it('149’s place moved with 142 picked is made on 142', () => {
    start(); const was = placeOf('u149'); done(moveUnit('u149', { name: 'Bravo', tz: 'Asia/Singapore' })); rawEnter('u149'); expect(undoState().canUndo).toBe(false); rawEnter('u142'); same([undo(), placeOf('u149')], ['goes', was])
  })
  it('a place two squadrons share, renamed on 142 and then on 149: 142’s ends; the name of 149 is never put back over', () => {
    start(); note(0, 'N'); const tz = (placeById('p1') as any).tz, nm = () => (placeById('p1') as any).name; done(setPlace({ id: 'p1', name: 'Alpha', tz })); rawEnter('u149'); done(setPlace({ id: 'p1', name: 'Echo', tz })); rawEnter('u142')
    const a = undo(); expect([isEnded(a), older(a), nm()], a).toEqual([true, 'a day note', 'Echo']); same([undo(), nm()], ['goes', 'Echo']); rawEnter('u149'); same([undo(), nm()], ['goes', 'Alpha'])
  })
  it('"+ New squadron" is made on 142, and "another squadron" is then 151 too: a role changed there ends it', () => {
    start(); const u = String(done(addUnit('151', 'p1', ACCT.kestrel)).id); rawEnter(u); same(undoState().undoWhy, 'Pick 142 to undo your last change there.'); name(ACCT.kestrel, 'k1'); same([undo(), !!unitById(u)], ['goes', true]); rawEnter('u142'); expect(undoState().canUndo).toBe(false)
  })
})

describe('what looks like an access change and is none', () => {
  it('a request for access refused on 149 ends nothing on 142, and is not ended by a role changed there', () => {
    signInAs('stranger'); ok(requestAccess({ cs: 'Kite', ini: 'KT', seat: 'FCP', cat: 'C' } as any, 'u149')); const n = () => ACCESS_REQS.filter(r => r.name === 'stranger').length
    start(); name(ACCT.ranger, 'r1'); rawEnter('u149'); ok(declineRequest(ACCESS_REQS.find(r => r.name === 'stranger')!.id)); same(n(), 0); rawEnter('u142'); same([undo(), accountById(ACCT.ranger)!.name], ['goes', 'us'])
    role(ACCT.ranger, 'admin'); rawEnter('u149'); same([undo(), n()], ['goes', 1])
  })
  it('a Quals tick and a man’s input on 149 end nothing on 142 (one record with the callsign)', () => {
    start(); name(ACCT.ranger, 'r1'); rawEnter('u149'); tick(PID.osprey, 'sxo'); file(PID.osprey, 'D'); rawEnter('u142'); same(undo(), 'goes'); rawEnter('u149'); same([undo(), undo(), has('D')], ['goes', 'goes', false])
  })
  it('a Redo of the same access change is no new change: 149’s stands', () => {
    start(); name(ACCT.ranger, 'r1'); undo(); redo(); rawEnter('u149'); file(PID.osprey, 'D'); undo(); rawEnter('u142'); undo(); redo(); rawEnter('u149'); same([redo(), has('D'), places().length > 0], ['goes', true, true])
  })
})
