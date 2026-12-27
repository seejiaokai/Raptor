// @vitest-environment jsdom
/* HIS UNDO OR REDO OF LEAVE, LOOKED FOR FROM ANOTHER SQUADRON FIRST (D148, D4093, D2593, D4248). A step belongs to the squadron picked when he made it: with
   the other one picked it is passed over, nothing is written, and the grey arrow says which to pick; back there the same press gives the table's answer
   (test-support/undo-leave-kit.ts), the war having been put away and loaded again between. Until chat 596 each case was pressed with the other squadron's war
   on screen and answered there (turned by his D2593). Ranger is 142's, and Saber, the master admin, picks 149; then the two squadrons changed round: Osprey is
   149's, and he picks 142. (What others do before he looks away is pressed at the same PC: a press from elsewhere is not saved by this device, and the war
   picked away is read as saved.) */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ACCT, signInAs, useMsqWorld } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { TUE, check, day, kept, morning, press, said, since, toldOf } from '../test-support/undo-leave-kit'
import { warUnit } from '../leavewar/sync'
import { globalRedo, globalUndo, undoState } from '../undo'
import { saveAccess } from './accounts'

useMsqWorld()
const pick = (unit: 'u142' | 'u149') => { rawEnter(unit); expect(warUnit(), 'the war on screen').toBe(unit) }
/** the other squadron picked, the press made there twice, and his own picked again: it waited, and every record is as it was */
function waits(dir: 'undo' | 'redo' = 'undo', his: 'u142' | 'u149' = 'u142') {
  const was = kept(), words = `Pick ${his.slice(1)} to ${dir === 'undo' ? 'undo your last change' : 'redo what you undid'} there.`
  pick(his === 'u142' ? 'u149' : 'u142')
  for (let i = 0; i < 2; i++) expect(said((dir === 'undo' ? globalUndo : globalRedo)())).toBe(words)
  const s = undoState(); expect(dir === 'undo' ? [s.canUndo, s.undoWhy] : [s.canRedo, s.redoWhy]).toEqual([false, words])
  pick(his); expect(kept(), 'nothing written').toBe(was)
}

describe('a step of leave made on 142, looked for from 149', () => {
  it('his own bid placed on the deleted leave’s day since: both go on 142, one after the other', () => {
    morning('Bank'); press('delete Bank'); press('bid New LL'); waits(); expect(day()).toBe('New pending LL')
    for (const left of ['', 'Bank 10:00-11:00']) { expect(said(globalUndo())).toBe('goes'); expect(day()).toBe(left) }
  })
  it('…and once he has refused it: the three go', () => {
    morning('Bank'); press('delete Bank'); press('bid New LL'); press('refuse New'); waits(); expect(day()).toBe('New refused LL')
    for (const left of ['New pending LL', '', 'Bank 10:00-11:00']) { expect(said(globalUndo())).toBe('goes'); expect(day()).toBe(left) }
  })
  it.each([
    ['Bank', 'Hunter here: bid New *LL', 'Hunter added'], ['Dentist Bank', 'Hunter here: refuse Dentist', 'Hunter refused'], ['Dentist? Bank', 'Hunter here: approve Dentist', 'Hunter approved'],
    ['Dentist- Bank', 'Hunter here: wait Dentist; refuse Dentist', 'Hunter refused'],
  ])('%s · Saber: delete Bank · %s · 149 picked, then 142, Undo → %s', (holds, then, answer) => {
    morning(holds); press('delete Bank'); since(then); waits(); check(globalUndo(), answer, kept())
  })
  it.each([['Bank', 'Bank 10:00-11:00'], ['Dentist- Bank', 'Bank 10:00-11:00, Dentist refused *LL'], ['Dentist? Bank', 'Bank 10:00-11:00, Dentist pending *LL']])('%s · Saber: delete Bank · nobody has changed anything: Undo, Redo and Undo each wait, and go', (holds, left) => {
    morning(holds); const was = kept(); press('delete Bank')
    for (const [dir, go] of [['undo', globalUndo], ['redo', globalRedo], ['undo', globalUndo]] as const) { waits(dir); expect(said(go())).toBe('goes') }
    expect([day(), kept()]).toEqual([left, was])
  })
  it('a bid on the next day is no matter: Hunter’s, which stays', () => {
    morning('Bank'); press('delete Bank'); since('Hunter here: bid New *LL@tue'); waits()
    expect(said(globalUndo())).toBe('goes'); expect([day(), day(TUE)]).toEqual(['Bank 10:00-11:00', 'New pending *LL'])
  })
  it('…or his own, his last step there, so taken back first', () => {
    morning('Bank'); press('delete Bank'); press('bid New *LL@tue'); waits()
    for (const left of ['', 'Bank 10:00-11:00']) { expect(said(globalUndo())).toBe('goes'); expect([day(), day(TUE)]).toEqual([left, '']) }
  })
  it('Redo: leave filed and undone, his own bid placed on its hours since: it has ended the Redo, and neither squadron offers one (D4590)', () => {
    morning(''); press('file Later 10:30-11:30'); expect(said(globalUndo())).toBe('goes'); press('bid New *LL')
    for (const u of ['u149', 'u142']) { rawEnter(u); expect([undoState().canRedo, undoState().redoWhy, said(globalRedo())]).toEqual([false, 'Nothing to redo.', 'Nothing to redo.']) }
    expect(day()).toBe('New pending *LL')
  })
  it('…by Hunter: refused by name', () => {
    morning(''); press('file Later 10:30-11:30'); expect(said(globalUndo())).toBe('goes'); since('Hunter here: bid New *LL'); waits('redo')
    check(globalRedo(), 'Hunter added', kept()); expect(day()).toBe('New pending *LL')
  })
})

describe('a step of leave made on 149, looked for from 142', () => {
  beforeEach(() => { signInAs('saber'); expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull(); toldOf('osprey') })
  afterEach(() => toldOf('ranger'))
  it.each([
    ['Dentist- Bank', '', 'goes: Bank 10:00-11:00, Dentist refused *LL'], ['Dentist? Bank', '', 'goes: Bank 10:00-11:00, Dentist pending *LL'],
    ['Dentist- Bank', 'Hunter: wait Dentist; refuse Dentist', 'Hunter refused'], ['Dentist? Bank', 'Hunter: refuse Dentist', 'Hunter refused'], ['Bank', 'Hunter: bid New *LL', 'Hunter added'],
  ])('%s · Saber on 149: delete Bank · 142 picked, then 149: %s → %s', (holds, then, answer) => {
    morning(holds); expect(warUnit()).toBe('u149'); press('delete Bank'); waits('undo', 'u149'); since(then); check(globalUndo(), answer, kept())
  })
  it('Osprey files leave on those hours since: said once by name, and the step before goes', () => {
    morning('Trip@'); press('bid Early LL*@tue'); press('delete Trip'); waits('undo', 'u149'); since('Osprey: file Later 08:30-09:30')
    check(globalUndo(), 'Osprey added', kept()); expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('')
  })
})
