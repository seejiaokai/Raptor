// @vitest-environment jsdom
/* HIS UNDO OR REDO OF LEAVE, PRESSED WITH ANOTHER SQUADRON'S LEAVE WAR ON SCREEN (D148, D4093, D2593). An input names no squadron, so Undo offers a
   change to it wherever he looks; a bid stands in its own squadron's war, which is then not loaded. The question is the table's
   (test-support/undo-leave-kit.ts), asked of the war of the squadron the man is in that day: his day never ends with both. Ranger is 142's; Saber,
   the master admin, picks 149. A bid of 142's placed since is his own step there: "undo that first", and it can be once 142 is on screen again. (What
   others do is pressed here at the same PC: a press from elsewhere is not saved by this device, and the war picked away is read as saved.) */
import { describe, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { TUE, check, day, kept, morning, press, said, since } from '../test-support/undo-leave-kit'
import { warUnit } from '../leavewar/sync'
import { globalRedo, globalUndo } from '../undo'

useMsqWorld()
const pick = (unit: 'u142' | 'u149') => { rawEnter(unit); expect(warUnit(), 'the war on screen').toBe(unit) }
const FIRST = /^A later change touches the same thing — undo that first[.]/, ELSEWHERE = /^You changed this somewhere else after this action/

describe('149’s war on screen, a step of leave in 142', () => {
  it('his own bid placed on the deleted leave’s day since: undo that first, each press; back in 142 both go, one after the other', () => {
    morning('Bank'); press('delete Bank'); press('bid New LL'); pick('u149')
    for (let i = 0; i < 2; i++) expect(said(globalUndo())).toMatch(FIRST)
    pick('u142'); expect(day()).toBe('New pending LL')
    expect(said(globalUndo())).toBe('goes'); expect(day()).toBe(''); expect(said(globalUndo())).toBe('goes'); expect(day()).toBe('Bank 10:00-11:00')
  })
  it('…and once he has refused it: the same', () => {
    morning('Bank'); press('delete Bank'); press('bid New LL'); press('refuse New'); pick('u149')
    expect(said(globalUndo())).toMatch(FIRST); pick('u142'); expect(day()).toBe('New refused LL')
  })
  it.each([
    ['Bank', 'Hunter here: bid New *LL', 'Hunter added'], ['Dentist Bank', 'Hunter here: refuse Dentist', 'Hunter refused'], ['Dentist? Bank', 'Hunter here: approve Dentist', 'Hunter approved'],
    ['Dentist- Bank', 'Hunter here: wait Dentist; refuse Dentist', 'Hunter refused'],
  ])('%s · Saber: delete Bank · %s · 149 picked, Undo → %s', (holds, then, answer) => {
    morning(holds); press('delete Bank'); since(then); const left = day(); pick('u149')
    check(globalUndo(), answer, kept()); pick('u142'); expect(day()).toBe(left)
  })
  it.each([['Bank', 'Bank 10:00-11:00'], ['Dentist- Bank', 'Bank 10:00-11:00, Dentist refused *LL'], ['Dentist? Bank', 'Bank 10:00-11:00, Dentist pending *LL']])('%s · Saber: delete Bank · 149 picked: nobody has changed anything, so Undo, Redo and Undo go', (holds, left) => {
    morning(holds); const was = kept(); press('delete Bank'); pick('u149')
    for (const go of [globalUndo, globalRedo, globalUndo]) expect(said(go())).toBe('goes')
    pick('u142'); expect([day(), kept()]).toEqual([left, was])
  })
  it('his bid on the next day is no matter', () => {
    morning('Bank'); press('delete Bank'); press('bid New *LL@tue'); pick('u149')
    expect(said(globalUndo())).toBe('goes'); pick('u142'); expect([day(), day(TUE)]).toEqual(['Bank 10:00-11:00', 'New pending *LL'])
  })
  it('Redo the same: leave filed and undone, a bid of 142’s placed on its hours since', () => {
    morning(''); press('file Later 10:30-11:30'); expect(said(globalUndo())).toBe('goes'); press('bid New *LL'); pick('u149')
    for (let i = 0; i < 2; i++) expect(said(globalRedo())).toMatch(ELSEWHERE)
    pick('u142'); expect(day()).toBe('New pending *LL')
  })
  it('…by Hunter: refused by name', () => {
    morning(''); press('file Later 10:30-11:30'); expect(said(globalUndo())).toBe('goes'); since('Hunter here: bid New *LL'); pick('u149')
    check(globalRedo(), 'Hunter added', kept()); pick('u142'); expect(day()).toBe('New pending *LL')
  })
})

describe('the step made with 149’s war on screen', () => {
  it.each([
    ['Dentist- Bank', '', 'goes: Bank 10:00-11:00, Dentist refused *LL'], ['Dentist? Bank', '', 'goes: Bank 10:00-11:00, Dentist pending *LL'],
    ['Dentist- Bank', 'Hunter: wait Dentist; refuse Dentist', 'Hunter refused'], ['Dentist? Bank', 'Hunter: refuse Dentist', 'Hunter refused'], ['Bank', 'Hunter: bid New *LL', 'Hunter added'],
  ])('%s · 149 picked, Saber: delete Bank · back in 142: %s → %s', (holds, then, answer) => {
    morning(holds); pick('u149'); press('delete Bank'); pick('u142'); since(then); check(globalUndo(), answer, kept())
  })
  it('Ranger files leave on those hours since: said once by name, and the step before goes', () => {
    morning('Trip@'); press('bid Early LL*@tue'); pick('u149'); press('delete Trip'); pick('u142'); since('Ranger: file Later 08:30-09:30')
    check(globalUndo(), 'Ranger added', kept()); expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('')
  })
})
