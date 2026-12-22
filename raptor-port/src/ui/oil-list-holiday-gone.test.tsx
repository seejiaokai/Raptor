// @vitest-environment jsdom
/* A LIST A NEW HOLIDAY OPENED CLOSES ITSELF ONCE THAT HOLIDAY IS GONE (row 26 of the first read; the fix design of
   22 Dec 26, part F, correction 19). The list stays up while the page behind it works (D641), so the holiday can be undone
   under it: it went on saying "Trip is now a public holiday", with the unsaved picks kept for a Redo to bring back. */
import { afterEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, tid, app, doing, press, guardTeardown, topPick, escape, typeIn } from '../test-support/msq-guard-testkit'
import { INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { noticeSpan, noticesFor } from '../state/notices'
import { holidayAdd } from '../leavewar/state/store'
import { oilOpenOn, holidaysIn } from '../leavewar/sync'
import { commitInput, draftOf } from './inputedit'
import { OILLIST, setInpEdit } from './pops'
import { globalUndoEngine, openNotice } from './topstate'

withThird()
afterEach(guardTeardown)
const FRI = '2026-07-24', SAT = '2026-07-25', SUN = '2026-07-26', MON = '2026-07-27'
const duty = () => INPUTS.find(x => x.title === 'Check')!
const lines = () => noticesFor(PID.saber).filter(n => noticeSpan(n)?.a === FRI)
async function start(endDate?: string, to = FRI) {
  await app('saber')
  await press($('#topnav a[data-page="inputs"]'))
  const d = draftOf({ person: PID.saber, type: 'Duty', title: 'Check', date: 'Jul 24', ...(endDate ? { endDate } : {}), yr: 2026, allday: true, remarks: '' })
  await doing(() => { expect(commitInput(null, d, [PID.saber])).toBe(true) })
  await doing(() => { expect(holidayAdd({ kind: 'ph', name: 'Trip', from: FRI, to }).ok).toBe(true) })
  expect(OILLIST).toMatchObject({ unit: 'u142', from: FRI, to, fresh: true })
  expect(tid('odl-yes-' + duty().iid)).toBeTruthy()
}

describe('the holiday undone behind its own list', () => {
  it('the list closes with its lead, its heading and its picks, and a Redo brings no pick back', async () => {
    await start()
    expect(lines()).toHaveLength(1)
    await press(tid('odl-yes-' + duty().iid))
    await doing(() => globalUndoEngine().undo())
    expect(holidaysIn(2026).some(x => x.from === FRI)).toBe(false)
    expect(lines()).toEqual([])
    expect(oilOpenOn(FRI, FRI, 'u142')).toEqual([])
    expect.soft(!!tid('win-oilday')).toBe(false)
    expect.soft(!!OILLIST).toBe(false)
    await doing(() => globalUndoEngine().redo())
    expect(lines()).toHaveLength(1)
    expect(duty().oil?.[FRI]).toBeUndefined()
    expect(tid('odl-yes-' + duty().iid)?.getAttribute('aria-pressed')).not.toBe('true')
  })
  it('a run with a weekend in it stays for the weekend still to answer (D782), and announces no holiday', async () => {
    await start('Jul 27', MON)
    await press(tid('odl-yes-' + duty().iid))
    await doing(() => globalUndoEngine().undo())
    expect(oilOpenOn(FRI, MON, 'u142').find(o => o.iid === duty().iid)?.days, 'the premise: the weekend is still asked').toEqual([SAT, SUN])
    expect(tid('win-oilday')).toBeTruthy()
    expect.soft(tid('odl-lead')).toBeNull()
    expect.soft(tid('win-oilday')!.textContent).not.toContain('Public holiday')
    await press(tid('odl-save'))
    expect(duty().oil).toEqual({ [SAT]: 1, [SUN]: 1 })
  })
})

describe('what stays as it was', () => {
  it('typed remarks survive Escape over the holiday line', async () => {
    await start()
    await press(tid('odl-later'))
    await doing(() => setInpEdit(duty()))
    await typeIn('#inpEditRmk', 'Keep these words')
    await doing(() => openNotice(lines()[0]!))
    expect(tid('odl-yes-' + duty().iid)).toBeTruthy()
    await escape()
    expect(($('#inpEditRmk') as HTMLInputElement)?.value).toBe('Keep these words')
    expect(duty().oil?.[FRI]).toBeUndefined()
  })
  it('a picked Yes cannot travel to another squadron', async () => {
    await start()
    await press(tid('odl-yes-' + duty().iid))
    expect((tid('odl-save') as HTMLButtonElement).disabled).toBe(false)
    await topPick('u149')
    expect(UNIT).toBe('u149')
    expect(OILLIST).toBeNull()
    expect(duty().oil?.[FRI]).toBeUndefined()
    await topPick('u142')
    await doing(() => openNotice(lines()[0]!))
    expect((tid('odl-save') as HTMLButtonElement).disabled).toBe(true)
  })
  it('a holiday added to a weekend already answered asks its own day alone, and Undo of the answer brings the line back', async () => {
    await app('saber')
    await press($('#topnav a[data-page="inputs"]'))
    const d = draftOf({ person: PID.saber, type: 'Duty', title: 'Check', date: 'Jul 24', endDate: 'Jul 26', yr: 2026, allday: true, remarks: '' })
    await doing(() => { expect(commitInput(null, d, [PID.saber])).toBe(true) })
    await doing(() => setInpEdit(duty()))
    await press(tid('oil-answer'))
    await press(tid('oil-some'))
    await press(tid('oilcal-day-' + SAT))
    await press(tid('oilconf-save'))
    expect(duty().oil).toEqual({ [SAT]: 1, [SUN]: 0 })
    await doing(() => { expect(holidayAdd({ kind: 'ph', name: 'Trip', from: FRI, to: FRI }).ok).toBe(true) })
    expect(oilOpenOn(FRI, SUN, 'u142').find(x => x.iid === duty().iid)?.days).toEqual([FRI])
    await press(tid('odl-yes-' + duty().iid))
    await press(tid('odl-save'))
    expect(duty().oil).toEqual({ [SAT]: 1, [SUN]: 0, [FRI]: 1 })
    await doing(() => globalUndoEngine().undo())
    expect(duty().oil).toEqual({ [SAT]: 1, [SUN]: 0 })
    expect(lines()).toHaveLength(1)
  })
})
