// @vitest-environment jsdom
/* The ways note of 26 Dec 26 (chat 599), its faults 1b to 5 pressed again. The refusals that stand at every press on one squadron stay as they were: his 25 Dec 26
   word, the small cures only for now ([UNDO-LIST-MOVES-ON]; the plan's section 16, point 7). */
import { describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { addPersonAndAccount } from '../state/accounts'
import { archivePerson } from '../leavewar/sync'
import { ACCT, PID, addUnit, call, done, file, give, has, isEnded, moveUnit, name, note, noteOn, ok, places, rawEnter, redo, right, role, same, saveAccess, start, third, undo, undoState, updateAccount } from '../test-support/undo-access-kit'
withThird()
const calls = (pid: string, n: number) => { for (let i = 0; i < n; i++) call(pid, pid.slice(-3) + 'Q' + i) }

describe('1b, 2: a right ended on 142 and given again on 149, with and without much work there since', () => {
  it.each([0, 45])('%i callsigns changed on 149 besides', n => {
    start(); note(0, 'N'); give(ACCT.hunter, 'u149', 'none'); rawEnter('u149'); give(ACCT.hunter, 'u149', 'plan'); calls(PID.osprey, n); rawEnter('u142')
    const a = undo(); expect(isEnded(a), a).toBe(true); same([undo(), noteOn(0), right(ACCT.hunter, 'u149')], ['goes', '', 'admin'])
  })
  it('sign-in names passed on over 149 and 150, 30 changes on each', () => {
    start(); note(0, 'N'); name(ACCT.ranger, 'ranger'); rawEnter('u149'); name(ACCT.osprey, 'us'); calls(PID.osprey, 30); rawEnter(third.u150); name(ACCT.mako, 'us9'); calls(PID.mako, 30); rawEnter('u142')
    const t = performance.now(), a = undo(), took = performance.now() - t; expect(isEnded(a), a).toBe(true); expect(took, 'a refused press is quick').toBeLessThan(300); same([undo(), noteOn(0)], ['goes', ''])
  })
  it('149, 142 and 150 moved to one new place in turn, 6 callsigns on each since', () => {
    start(); rawEnter('u149'); file(PID.osprey, 'Older'); done(moveUnit('u149', { name: 'Bravo', tz: 'Asia/Singapore' })); const p = places().find(x => x.name === 'Bravo')!.id
    rawEnter('u142'); done(moveUnit('u142', p)); calls(PID.ranger, 6); rawEnter(third.u150); done(moveUnit(third.u150, p)); calls(PID.mako, 6); rawEnter('u149')
    expect(isEnded(undo())).toBe(true); same([undo(), has('Older')], ['goes', false])
  })
})

describe('3: a way that led through a third squadron and back (F7)', () => {
  it('nothing is refused at every press; the older Redo is reached or gone', () => {
    start(); const u = String(done(addUnit('151', 'p1', ACCT.kestrel)).id); rawEnter('u149'); ok(updateAccount(ACCT.osprey, { role: 'admin' })); rawEnter(u); give(ACCT.osprey, u, 'plan')
    rawEnter('u149'); give(ACCT.kestrel, u, 'view'); file(PID.osprey, 'Behind'); undo(); undo(); rawEnter(u); undo(); rawEnter('u149'); role(ACCT.osprey, 'main')
    same([undoState().canRedo, undoState().redoWhy], [false, 'Nothing to redo.'])
  })
})

describe('4: the page is never held', () => {
  it('a refused press, and a look at the arrows after each change, with 6 changes on each of 4 other squadrons', () => {
    start(); const a = String(done(addUnit('151', 'p1', ACCT.kestrel)).id), b = String(done(addUnit('152', 'p1', ACCT.kestrel)).id)
    for (const u of ['u149', third.u150, a, b]) { rawEnter(u); for (let i = 0; i < 6; i++) give(ACCT.ranger, u, right(ACCT.ranger, u) ? 'none' : 'view') }
    rawEnter('u142'); give(ACCT.hunter, 'u149', 'none'); give(ACCT.hunter, 'u149', 'plan'); undo(); ok(updateAccount(ACCT.hunter, { role: 'main' }))
    const t = performance.now(); redo(); undoState(); expect(performance.now() - t).toBeLessThan(300)
  })
})

describe('5: an answer never changes with what he was told before', () => {
  const setUp = () => {
    start(); const u = String(done(addUnit('151', 'p1', ACCT.kestrel)).id); give(ACCT.hunter, u, 'plan'); rawEnter(u); give(ACCT.kestrel, u, 'view'); rawEnter('u149'); give(ACCT.kestrel, u, 'none'); file(PID.osprey, 'D1'); file(PID.osprey, 'D2')
    undo(); undo(); undo(); rawEnter(u); undo(); rawEnter('u142'); saveAccess(ACCT.hunter, { grants: { [u]: 'none' } }); return u   // (refused as the last admin of 151 once the change on 151 can no longer be undone)
  }
  const all: string[][] = [], presses = () => { const seen: string[] = []; for (let i = 0; i < 6 && undoState().canRedo; i++) seen.push(redo()); return seen }
  it('with a press on 151 first: both duties come back in a row', () => { const u = setUp(); rawEnter(u); redo(); rawEnter('u149'); const seen = presses(); all.push(seen); expect([seen.filter(t => t !== 'goes'), has('D1'), has('D2')], seen.join(' | ')).toEqual([[], true, true]) })
  it('without it, the same', () => { setUp(); rawEnter('u149'); const seen = presses(); all.push(seen); expect([seen.filter(t => t !== 'goes'), has('D1'), has('D2')], seen.join(' | ')).toEqual([[], true, true]); expect(all[1]).toEqual(all[0]) })
})

describe('one squadron, held back as it was: the same words at each press, nothing changed', () => {
  it('a callsign taken since by a new person', () => {
    start(); note(0, 'N'); call(PID.ranger, 'Rex'); ok(addPersonAndAccount('newman', { cs: 'Ranger', ini: 'BB', seat: 'FCP', cat: 'A' } as any, 'main'))
    same([undo(), undo(), noteOn(0)], ['Ranger is taken on the roster now — rename one of them first.', 'Ranger is taken on the roster now — rename one of them first.', 'N'])
  })
  it('a right of a man archived since (walk I3)', () => {
    start(); note(0, 'N'); give(ACCT.ranger, 'u149', 'none'); give(ACCT.ranger, 'u149', 'view'); same(archivePerson(PID.ranger).bad, null)
    const a = undo(); expect(a).toMatch(/^A later change to a person \(added, archived, restored or posted\) touches the same thing/); same([undo(), noteOn(0)], [a, 'N'])
  })
})
