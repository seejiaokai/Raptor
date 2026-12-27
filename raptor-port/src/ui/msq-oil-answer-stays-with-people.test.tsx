// @vitest-environment jsdom
/* AN OIL ANSWER BELONGS TO THE PEOPLE AND THE ANSWERS IT WAS ASKED OVER (22 Dec 26, the fifth redesign; D762, D782, D783, D4356). A
   Yes picked on the day's OIL list for Cinder's duty stayed lit when the duty went back to Hex, and Save gave Hex the
   OIL; and "Answer…", or the List's "OIL?", left open while an Undo or a Redo put an answer back, wrote its own over it. A pick
   goes with the people it was made for, a question with the people and the answers it was asked over, and a name held by a
   sign-off is not signed where no answer was written. Through the real lists, windows and buttons; where a test
   changes the input behind a question that covers the bar, it says so. */
import { act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { requestOfBox } from '../engine/overlay'
import { signShown } from '../engine/publish'
import { holidayAdd } from '../leavewar/state/store'
import { setStoredRowProbe } from '../state/perms'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { notify, writeInputs } from '../state/store'
import { setInpView, setPage } from '../state/view'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { globalRedo, globalUndo } from '../undo'
import { commitInput, draftOf } from './inputedit'
import { holdSave, signPick } from './oilsign'
import { INPEDIT, OILLIST, setInpEdit, setOilList } from './pops'
import { rowTake } from './reqdoor'

withThird()
let wb: Whiteboard, said: string[] = []
const realToast = HOOKS.toast
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; setStoredRowProbe(null); await guardTeardown() })
const HEX = 'rocky', CINDER = 'ammo', WED = '2026-07-15', FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19'
const CHANGED = 'That input changed while the question was open — nothing was saved'
const row = () => INPUTS[0] as any
const edit = (people: string[], d: any = {}, oil?: any) => expect(commitInput(row(), { ...draftOf(row()), ...d }, people, oil ? { oil } : undefined)).toBe(true)
const file = (people: string[], from: number, to = from, oil?: any) =>
  expect(commitInput(null, draftOf({ person: people[0], type: 'Duty', title: 'Trip', date: 'Jul ' + from, ...(to > from ? { endDate: 'Jul ' + to } : {}), yr: 2026, allday: true, remarks: 'old' }), people, oil ? { oil } : undefined)).toBe(true)
async function world(make: () => void, page = 'inputs') {
  wb = new Whiteboard(); wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
  await app('saber')
  await doing(() => { INPUTS.length = 0; setPage(page); setInpView('table'); wireRows(wb); writeSeedRows(wb); make() })
}
const reload = () => doing(() => { INPUTS.length = 0; hydrate(wb) })
const behind = (f: () => void) => act(async () => { writeInputs(f); notify() })
const step = (f = globalUndo) => doing(() => { expect(f().ok).toBe(true) })
const undo = () => press($('#undoBtn'), 'Undo')
const on = (id: string) => tid(id)?.getAttribute('aria-pressed') === 'true'
const saveOff = () => (tid('odl-save') as HTMLButtonElement | null)?.disabled

describe('the day’s OIL list: a pick is for the people it was made for', () => {
  it.each([['one input picked', false], ['"Yes to all"', true]])('a Yes for Cinder, the duty handed back to Hex behind the list: nothing is written for Hex (%s)', async (_, bulk) => {
    const iso = bulk ? SAT : FRI
    await world(() => { file([HEX], bulk ? 18 : 17); edit([CINDER]) })
    await doing(() => {
      if (bulk) setOilList({ from: SAT, to: SAT, unit: 'u142', plain: true } as any)
      else expect(holidayAdd({ kind: 'ph', from: FRI, to: FRI, name: 'Holiday' }).ok).toBe(true)
    })
    await press(tid(bulk ? 'odl-yesall' : 'odl-yes-' + row().iid))
    if (bulk) await undo()
    else await doing(() => edit([HEX]))
    expect(idsOf(row())).toEqual([HEX])
    if (tid('odl-save')) await press(tid('odl-save'))
    await reload()
    expect(row().oil?.[iso]).toBeUndefined()
  })
  it('a Yes for Cinder alone, Undo, then Cinder taken off the programme: nothing is written for Hex', async () => {
    await world(() => { file([HEX, CINDER], 15); expect(holidayAdd({ kind: 'ph', name: 'Trip day', from: WED, to: WED }).ok).toBe(true) })
    await doing(() => setPage('editsched'))
    const take = (id: string) => doing(() => {
      const i = DAYS[2].ground.findIndex((r: any) => requestOfBox(DAYS[2], r)?.iid === row().iid)
      expect(i).toBeGreaterThanOrEqual(0)
      const r = DAYS[2].ground[i]
      expect(rowTake('g:2.' + i + (r.who === id ? '' : '.x' + r.more.indexOf(id)))).toBe('done')
    })
    await take(HEX)
    expect(idsOf(row())).toEqual([CINDER])
    await press(tid('odl-yes-' + row().iid))
    await undo()
    expect(idsOf(row())).toEqual([HEX, CINDER])
    await take(CINDER)
    expect(idsOf(row())).toEqual([HEX])
    await press(tid('odl-save'))
    expect(row().oil?.[WED]).toBeUndefined()
  })
  async function listed() {
    await world(() => file([HEX, CINDER], 18))
    await doing(() => setOilList({ from: SAT, to: SAT, unit: 'u142', plain: true } as any))
    await press(tid('odl-yes-' + row().iid))
    expect([on('odl-yes-' + row().iid), saveOff()], 'premise: picked').toEqual([true, false])
  }
  it('the pick goes out as the people change, Save with it, and does not come back with the people', async () => {
    await listed()
    await doing(() => edit([HEX]))
    expect([on('odl-yes-' + row().iid), saveOff()]).toEqual([false, true])
    await undo()
    expect([idsOf(row()), on('odl-yes-' + row().iid), saveOff()]).toEqual([[HEX, CINDER], false, true])
  })
  it('(pin) the same people in another order: the pick stays, and is written', async () => {
    await listed()
    await behind(() => { row().people = [...row().people].reverse() })
    expect([idsOf(row()), on('odl-yes-' + row().iid)]).toEqual([[CINDER, HEX], true])
    await press(tid('odl-save'))
    expect(row().oil).toEqual({ [SAT]: 1 })
  })
})

describe('a sign-off held by the list', () => {
  async function heldName() {
    await world(() => {
      const d: any = DAYS[5]; d.waves = []; d.sims = {}; d.dutywaves = []; d.ground = []; d.notes = []; d.allhands = []
      file([CINDER], 18)
    }, 'editsched')
    await doing(() => { expect(signPick(5, 'cur', 'ignite')).toBe('held') })
    await press(tid('odl-yes-' + row().iid))
  }
  it('the duty handed over behind it: its pick is gone, and the name is not signed without an answer', async () => {
    await heldName()
    await doing(() => edit([HEX]))
    expect(saveOff()).toBe(true)
    await press(tid('odl-save'))
    expect([signShown(5).cur || '', row().oil ?? null, !!OILLIST]).toEqual(['', null, true])
  })
  it('…nor by the Save itself, handed a pick made for somebody else', async () => {
    await heldName()
    const hold = OILLIST!.hold!
    const pick = { v: 'y' as const, days: [SAT], who: [HEX], amt: 1 as const, type: 'Duty' }
    await doing(() => { expect(holdSave(hold, SAT, 'u142', { [String(row().iid)]: pick })).toBe(false) })
    expect([signShown(5).cur || '', row().oil ?? null]).toEqual(['', null])
  })
  it('(pin) the answer written, the name is signed after it', async () => {
    await heldName()
    await press(tid('odl-save'))
    expect([signShown(5).cur, row().oil, OILLIST]).toEqual(['ignite', { [SAT]: 1 }, null])
  })
})

/* (the question covers the top bar, so no press of his was found that reaches these: the Undo and the Redo are the test's) */
describe('"Answer…" and the List’s "OIL?" never write over an answer that came back behind them', () => {
  it.each(['window', 'list', 'partial'])('No picked over an answer put back meanwhile: the Yes stands (%s)', async mode => {
    const partial = mode === 'partial', iso = partial ? SUN : SAT
    await world(() => {
      file([HEX], 18, partial ? 19 : 18)
      edit([HEX], {}, partial ? { [SAT]: 0, [SUN]: 1 } : { [SAT]: 1 })
      if (partial) edit([HEX], { allday: false, sTime: '09:00', eTime: '10:00' })
    })
    if (mode === 'window') await doing(() => setInpEdit(row()))
    if (!partial) await undo()
    expect(row().oil?.[iso]).toBeUndefined()
    await press(mode === 'window' ? tid('oil-answer') : $('[data-oilask]'))
    await press(tid('oil-no'))
    await press($(partial ? '#undoBtn' : '#redoBtn'))
    expect(row().oil[iso]).toBe(1)
    if (tid('oilconf-save')) await press(tid('oilconf-save'))
    await reload()
    expect(row().oil[iso]).toBe(1)
  })
  it.each(['list', 'window'])('the answer first given on the day’s own list, undone and redone: the same (%s)', async door => {
    await world(() => { file([HEX], 15); expect(holidayAdd({ kind: 'ph', name: 'Trip day', from: WED, to: WED }).ok).toBe(true) })
    await press(tid('odl-yesall')); await press(tid('odl-save'))
    expect(row().oil[WED]).toBe(1)
    await step()
    expect(row().oil?.[WED]).toBeUndefined()
    if (door === 'window') await doing(() => setInpEdit(row()))
    await press(door === 'window' ? tid('oil-answer') : $('[data-oilask]'))
    await press(tid('oil-no'))
    await step(globalRedo)
    expect(row().oil[WED]).toBe(1)
    if (tid('oilconf-save')) await press(tid('oilconf-save'))
    expect(row().oil[WED]).toBe(1)
  })
  it('the List says that nothing was saved, where there is nothing left to ask', async () => {
    await world(() => { file([HEX], 18); edit([HEX], {}, { [SAT]: 1 }) })
    await undo()
    await press($('[data-oilask]')); await press(tid('oil-no'))
    await step(globalRedo)
    said = []
    await press(tid('oilconf-save'))
    expect([tid('oilconf'), row().oil, said]).toEqual([null, { [SAT]: 1 }, [CHANGED]])
  })
  it('…and where the duty went back to a man already answered for', async () => {
    await world(() => { file([HEX], 18, 18, { [SAT]: 0 }); edit([CINDER]) })
    await press($('[data-oilask]')); await press(tid('oil-yes'))
    await step()
    said = []
    await press(tid('oilconf-save'))
    expect([tid('oilconf'), row().oil, said]).toEqual([null, { [SAT]: 0 }, [CHANGED]])
  })
  it('the List’s "OIL", its answer changed behind it: it asks again, with nothing picked in it', async () => {
    await world(() => { file([HEX], 18, 18, { [SAT]: 0 }); edit([HEX], {}, { [SAT]: 1 }) })
    await press($('[data-oilrev]')); await press(tid('oil-yes'))
    await step()
    said = []
    await press(tid('oilconf-save'))
    expect([row().oil, said, !!tid('oilconf'), on('oil-yes'), (tid('oilconf-save') as HTMLButtonElement | null)?.disabled]).toEqual([{ [SAT]: 0 }, [], true, false, true])
  })
  it('an answer undone behind the window’s question takes the question with it; the window stays, and says the day is open', async () => {
    await world(() => { file([HEX], 18, 19); edit([HEX], {}, { [SAT]: 1 }) })
    await doing(() => setInpEdit(row()))
    await press(tid('oil-answer'))
    expect(tid('oilconf'), 'premise: it is asked').not.toBeNull()
    await step()
    expect([tid('oilconf'), INPEDIT === row(), tid('oil-unanswered')?.querySelector('.inped-oilsum')?.textContent]).toEqual([null, true, 'Not answered yet: 18 and 19 Jul'])
  })
})
