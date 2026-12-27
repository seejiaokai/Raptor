// @vitest-environment jsdom
/* THE ONE CHECK BEFORE ANYTHING MOVES (the plan's section 16, point 1; Astra's blind read, 27 Dec 26, find 1): a step the save itself would refuse is refused while his
   page still stands, what he typed is still in its box and no question has been asked. His own case: 142's place moved to count from tomorrow, midnight passes (a day
   already begun is never changed, D2119, D2160), and Undo is pressed. */
import { afterEach, describe, expect, it } from 'vitest'
import { PID, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, note as toast, openAddPerson, openQualsNew, press } from '../test-support/msq-guard-testkit'
import { done, moveUnit, note, noteOn, redo, start, undo, undoState } from '../test-support/undo-access-kit'
import { closeDates, getState, setCell, setRole } from '../leavewar/state/store'
import { act } from '../test-support/by-whom'
import { kept, morning } from '../test-support/undo-leave-kit'
import { commandStream } from '../command'
import { setPage } from './store'
import { placeOfOn, todayIso } from './units'
import { CURPAGE, SECDEFOFFER, setSecDefOffer } from './view'
useMsqWorld()
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
afterEach(async () => { await guardTeardown() })
const move = () => done(moveUnit('u142', { name: 'Bravo', tz: 'Asia/Singapore' }))

describe('142’s place moved from tomorrow, and midnight has passed', () => {
  it.each(['undo', 'redo'] as const)('%s, pressed on Edit Schedule: refused, and he is still on Edit Schedule', dir => {
    start(); note(0, 'Old'); move(); if (dir === 'redo') expect(undo()).toBe('goes'); pastMidnight(); const place = placeOfOn('u142', todayIso())?.name; setPage('editsched')
    const answer = dir === 'undo' ? undo() : redo(); expect([answer === 'goes', placeOfOn('u142', todayIso())?.name, CURPAGE], answer).toEqual([false, place, 'editsched'])
  })
  it.each(['undo', 'redo'] as const)('%s, pressed on Quals with a new qual half typed: refused, the page and the words stay', async dir => {
    await app('saber'); await doing(() => { move() }); if (dir === 'redo') await doing(() => { expect(undo()).toBe('goes') }); await doing(() => { pastMidnight() }); await openQualsNew('LOW LEVEL')
    const read = () => [CURPAGE, ($('#qNewQual') as HTMLInputElement)?.value], place = placeOfOn('u142', todayIso())?.name; expect(read()).toEqual(['quals', 'LOW LEVEL'])
    await press($(`#${dir}Btn`), dir); expect([placeOfOn('u142', todayIso())?.name, ...read()], toast()).toEqual([place, 'quals', 'LOW LEVEL'])
  }, 30000)
  it('Undo, with "Add a person" half filled in: refused, the form stays', async () => {
    await app('saber'); await doing(() => { move() }); await doing(() => { pastMidnight() }); await openAddPerson()
    const read = () => ($('#accAddCs') as HTMLInputElement)?.value; expect(read()).toBe('Nova')
    await press($('#undoBtn'), 'Undo'); expect([placeOfOn('u142', todayIso())?.name, read()], toast()).toEqual(['Bravo', 'Nova'])
  }, 30000)
})

describe('a member, his bid on a day closed since', () => {
  it('his Redo of it: refused in the closed note’s words before his page moves, nothing written, and never offered again', () => {
    morning(''); signInAs('ranger'); expect(setCell(PID.ranger, '2026-07-20', 'LL')).toBe(true); expect(undo()).toBe('goes')
    act('by another admin', () => { const r = getState().role; setRole('admin'); expect(closeDates('2026-07-13', '2026-07-31')).toBe('set'); setRole(r) }); setPage('inputs'); const was = kept(), n = commandStream().length
    const answer = redo(); expect([/^Bidding is closed on that day/.test(answer), CURPAGE, kept() === was, commandStream().length - n, undoState().canRedo], answer).toEqual([true, 'inputs', true, 0, false])
  })
})

describe('asking leaves the screen and the records as they were', () => {
  it('a day note taken back: asked, then done, one Undo in the change list, one step', () => {
    start(); note(0, 'N'); const n = commandStream().length; expect(undo()).toBe('goes'); expect([noteOn(0), commandStream().length - n]).toEqual(['', 1])
  })
  it('refused, an offer standing on the schedule stays', () => {
    start(); move(); pastMidnight(); setSecDefOffer(2); expect(undo()).not.toBe('goes'); expect(SECDEFOFFER).toBe(2)
  })
})
