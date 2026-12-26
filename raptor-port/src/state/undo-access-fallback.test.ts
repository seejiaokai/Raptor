// @vitest-environment jsdom
/* HIS D4613's FALLBACK, OFF IN THE APP (undo/timeline.ts newChange): should Undo of who may do what, one squadron at a time, fail its one try, no such change is undone at
   all. Kept ready and tested at every step: every other Undo and Redo works, the grey arrow says why. (Its words wait for him: "…".) */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { ACCT, PID, accountById, addAccount, addUnit, call, cs, done, file, give, has, linkablePeople, moveUnit, name, note, noteOn, ok, rawEnter, redo, right, role, same, saveAccess, setPlace, start, undo, undoState, places } from '../test-support/undo-access-kit'
import { ACCESS, N, S, T, run } from '../test-support/undo-access-walk'
import { _accessFallback } from '../undo/timeline'
import { units } from './units'
withThird()
const SAID = 'Access, callsigns, squadrons and places can’t be undone here. Check them on Admin or Quals.'

it('the switch is off: an access change is undone and redone', () => {
  start(); give(ACCT.ranger, 'u149', 'none'); same([undo(), right(ACCT.ranger, 'u149'), redo(), right(ACCT.ranger, 'u149')], ['goes', 'view', 'goes', null])
})

describe('switched on', () => {
  beforeEach(() => { _accessFallback(true) })
  afterEach(() => { _accessFallback(false) })
  const KINDS: Array<[string, () => void, () => unknown]> = [
    ['a sign-in name', () => name(ACCT.ranger, 'r1'), () => accountById(ACCT.ranger)!.name],
    ['a role', () => role(ACCT.ranger, 'admin'), () => accountById(ACCT.ranger)!.role],
    ['View taken off', () => give(ACCT.ranger, 'u149', 'none'), () => right(ACCT.ranger, 'u149')],
    ['the master admin switch', () => ok(saveAccess(ACCT.ranger, { role: 'admin', master: true })), () => !!accountById(ACCT.ranger)!.master],
    ['a sign-in given', () => ok(addAccount('newman', linkablePeople()[0]!, 'main')), () => linkablePeople().length],
    ['a callsign', () => call(PID.ranger, 'Rex'), () => cs(PID.ranger)],
    ['a squadron added', () => { done(addUnit('151', 'p1', ACCT.kestrel)) }, () => units().map(u => u.num)],
    ['a squadron’s place', () => { done(moveUnit('u149', { name: 'Bravo', tz: 'Asia/Singapore' })) }, () => places().length],
    ['a place’s name', () => { const p: any = places()[0]; done(setPlace({ id: p.id, name: 'Alpha', tz: p.tz })) }, () => (places()[0] as any).name],
  ]
  it.each(KINDS)('%s: never undone; the arrow is grey and says why', (_n, change, now) => {
    start(); change(); const left = now()
    same([undoState().canUndo, undoState().undoWhy, undo(), undoState().canRedo], [false, SAID, SAID, false]); expect(now()).toEqual(left)
  })
  it('an older day note behind it: the first press says why, once, the next takes the note back; its Redo brings it again', () => {
    start(); note(0, 'N'); role(ACCT.ranger, 'admin')
    same([undo(), noteOn(0), undo(), noteOn(0), redo(), noteOn(0)], [SAID + ' Press Undo again for your older change: a day note.', 'N', 'goes', '', 'goes', 'N']); expect(accountById(ACCT.ranger)!.role).toBe('admin')
  })
  it('it is a new change like any other: it ends Redo on its squadron, and nothing on another', () => {
    start(); file(PID.ranger, 'A'); rawEnter('u149'); file(PID.osprey, 'B'); same(undo(), 'goes'); rawEnter('u142'); same(undo(), 'goes'); role(ACCT.ranger, 'admin')
    same([redo(), has('A')], ['Pick 149 to redo what you undid there.', false]); rawEnter('u149'); same([redo(), has('B')], ['goes', true])
  })
  it('two squadrons: neither’s is undone, and no words send him from one to the other', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); rawEnter('u149'); give(ACCT.osprey, 'u142', 'view')
    for (const u of ['u142', 'u149', 'u142']) { rawEnter(u); same([undoState().canUndo, undo()], [false, SAID]) }
    same([right(ACCT.ranger, 'u149'), right(ACCT.osprey, 'u142')], [null, 'view'])
  })
  /* (the same walk as undo-access-walk.test.ts, which says what must hold; and no access change ever taken) */
  it('the walk: Saber, everything', () => run('fallback, saber all', 'saber', S + 21001, N, 40, undefined, true), T)
  it('the walk: Saber, access changes mostly', () => run('fallback, saber access', 'saber', S + 23001, N, 45, ACCESS, true), T)
  it('the walk: Hunter, everything', () => run('fallback, hunter all', 'hunter', S + 25001, N, 40, undefined, true), T)
})
