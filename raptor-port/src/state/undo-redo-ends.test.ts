// @vitest-environment jsdom
/* A REAL NEW CHANGE ON A SQUADRON ENDS REDO THERE, for every kind of change, and each squadron counts by itself (his D4590). So nothing older is ever put back over
   newer work ([REDO-OVER-NEWER-WORK]), and Undo is never left stuck behind a step brought back late. */
import { describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { createWar, getState } from '../leavewar/state/store'
import { getFlyPlan, setFlyRule } from './flyplan'
import { ACCT, DAYS, INPUTS, PID, commitUnpublish, dayApproved, done, file, has, note, noteOn, ok, publish, rawEnter, redo, same, sign, start, tick, undo, undoState, updateAccount } from '../test-support/undo-access-kit'
withThird()
const war = (n: string, a: string, b: string) => expect(createWar(n, a, b)).toBe('created')
const wars = () => getState().wars.map((w: any) => w.period.name)

describe('any new change ends Redo there', () => {
  const NEW: [string, () => void][] = [
    ['a day note on another day', () => note(1, 'Tue')], ['an input', () => file(PID.ranger, 'New')], ['a Quals tick', () => tick(PID.ranger, 'sxo')],
    ['a leave period', () => war('New', '2029-01-01', '2029-06-30')], ['a role', () => ok(updateAccount(ACCT.ranger, { role: 'admin' }))], ['a sign-off', () => sign(2)],
  ]
  it.each(NEW)('undo Monday’s note, then %s: Redo is over, "Nothing to redo."', (_n, act) => {
    start(); note(0, 'Mon'); same(undo(), 'goes'); act(); same([undoState().canRedo, undoState().redoWhy, noteOn(0)], [false, 'Nothing to redo.', ''])
  })
  it.each(NEW)('%s undone, then Monday’s note: Redo is over', (_n, act) => {
    start(); act(); same(undo(), 'goes'); note(0, 'Mon'); same(undoState().canRedo, false)
  })
  it('each squadron counts by itself: a day note and an input on 149 leave 142’s Redo', () => {
    start(); note(0, 'Mon'); same(undo(), 'goes'); rawEnter('u149'); note(0, 'On 149'); file(PID.osprey, 'D'); rawEnter('u142'); same([redo(), noteOn(0)], ['goes', 'Mon'])
    rawEnter('u149'); same([noteOn(0), has('D')], ['On 149', true])
  })
  it('…and a day note undone on 149 is redone there after a change on 142', () => {
    start(); rawEnter('u149'); note(0, 'Two'); same(undo(), 'goes'); rawEnter('u142'); note(0, 'Mon'); rawEnter('u149'); same([redo(), noteOn(0)], ['goes', 'Two'])
    rawEnter('u142'); same(noteOn(0), 'Mon')
  })
  it('an Undo is no new change: three undone, three redone', () => {
    start(); note(0, 'A'); note(0, 'B'); note(1, 'C'); same([undo(), undo(), undo(), redo(), redo(), redo(), noteOn(0), noteOn(1)], ['goes', 'goes', 'goes', 'goes', 'goes', 'goes', 'B', 'C'])
  })
  it('after a Redo, Undo takes that step back', () => { start(); note(0, 'A'); note(1, 'C'); undo(); undo(); redo(); same([undo(), noteOn(0)], ['goes', '']) })
})

describe('publishing', () => {
  it('ends the Redo of that day’s changes (and of the squadron’s others)', () => {
    start(); note(0, 'ONE'); note(0, 'TWO'); note(2, 'WED'); undo(); undo(); publish(0); same([undoState().canRedo, noteOn(0)], [false, 'ONE'])
  })
  it('edit twice, Undo, publish, Redo: Undo is never stuck after it, every step is taken back', () => {
    start(); note(2, 'WED'); note(0, 'ONE'); note(0, 'TWO'); same(undo(), 'goes'); publish(0); redo()
    const seen: string[] = []; for (let i = 0; i < 12 && undoState().canUndo; i++) seen.push(undo())
    expect([noteOn(2), noteOn(0), dayApproved(0), undoState().canUndo], seen.join(' | ')).toEqual(['', '', false, false]); expect(new Set(seen)).toEqual(new Set(['goes']))
  })
  it('…and by the Unpublish button', () => {
    start(); note(0, 'ONE'); note(0, 'TWO'); undo(); publish(0); redo(); commitUnpublish(0); expect(dayApproved(0)).toBe(false)
    const seen: string[] = []; for (let i = 0; i < 12 && undoState().canUndo; i++) seen.push(undo())
    expect([noteOn(0), undoState().canUndo], seen.join(' | ')).toEqual(['', false]); expect(new Set(seen)).toEqual(new Set(['goes']))
  })
})

describe('nothing older over newer work ([REDO-OVER-NEWER-WORK])', () => {
  it('1: a Leave War period made last is never lost under an older one brought back', () => {
    start(); war('One', '2028-01-01', '2028-06-30'); same(undo(), 'goes'); war('Two', '2028-04-01', '2028-09-30'); redo(); expect(wars().filter(n => n === 'One' || n === 'Two')).toEqual(['Two'])
  })
  it('2: a man’s Duty stays on the published day', () => {
    start(); note(0, 'Brief 0700'); note(0, 'Brief 0730'); undo(); file(PID.ranger, 'Landed', '2026-07-13')
    const on = () => [((DAYS as any)[0].ground || []).some((g: any) => g.rmks === 'Landed'), (INPUTS.find((i: any) => i.remarks === 'Landed') as any)?.acc]
    expect(on()).toEqual([true, 'g']); publish(0); redo(); expect(on()).toEqual([true, 'g'])
  })
  it('3: never two rules for one weekday from one date', () => {
    start(); done(setFlyRule({ wd: 1, cls: 'none', from: '2026-07-20' } as any)); same(undo(), 'goes'); done(setFlyRule({ wd: 1, cls: 'night', from: '2026-07-20' } as any)); redo()
    expect(getFlyPlan().rules.filter(x => x.wd === 1).length).toBe(1)
  })
})
