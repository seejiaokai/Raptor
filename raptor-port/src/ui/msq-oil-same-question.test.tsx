// @vitest-environment jsdom
/* AN OIL ANSWER IS WRITTEN ONLY TO THE QUESTION IT WAS GIVEN TO (23 Dec 26, the sixth redesign of the open window — ui/oilkey.ts;
   his D762, D783, D4356, D2262). A question stands on screen while the input behind it can change, and each door compared by
   hand: the people, then the answers, and never the days, the hours that price them, the kind, or a holiday taken away. So a
   Yes for Sunday went onto a duty back on Saturday, and a full day onto a duty of two hours. Every door asks its gate again
   now, and writes only where it would put this same question, and has at every paint since. The day's OIL list, whose
   answers are picks, keeps with each pick the amount it was made at.
   (Several of these change the input by hand behind the question: no press of his own was found that reaches it.) */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { on as clockOn, moveMan, PID, signInAs, third, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { unacceptInput } from '../engine/slots'
import { holidayAdd, holidayRemove } from '../leavewar/state/store'
import { holidaysIn } from '../leavewar/sync'
import { mayAnswerOil, setStoredRowProbe } from '../state/perms'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { notify, writeInputs } from '../state/store'
import { OILWAIT, setInpView, setPage } from '../state/view'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { globalRedo, globalUndo } from '../undo'
import { commitChipMove } from './caldrag'
import { accCtl } from './html'
import { commitInput, draftOf } from './inputedit'
import { routeClick } from './interactions'
import { answerOilWait } from './oilwait'
import { INPEDIT, setInpEdit, setOilList } from './pops'

withThird()
let wb: Whiteboard, said: string[] = []
const realToast = HOOKS.toast
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; setOilList(null); setStoredRowProbe(null); await guardTeardown() })
const HEX = 'rocky', WED = '2026-07-15', FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19'
const CHANGED = 'That input changed while the question was open — nothing was saved'
const row = () => INPUTS[0] as any
const file = (people: string[] = [HEX], x: any = {}, oil?: any) =>
  expect(commitInput(null, { ...draftOf({ person: people[0], type: 'Duty', title: 'Trip', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), ...x }, people, oil ? { oil } : undefined)).toBe(true)
const edit = (x: any = {}, people = idsOf(row()).map(String), oil?: any) =>
  expect(commitInput(row(), { ...draftOf(row()), ...x }, people, oil ? { oil } : undefined)).toBe(true)
async function world(make: () => void, who: 'saber' | 'hunter' = 'saber') {
  wb = new Whiteboard(); wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
  await app(who)
  await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); wireRows(wb); writeSeedRows(wb); make() })
}
const reload = () => doing(() => { INPUTS.length = 0; hydrate(wb) })
const step = (f = globalUndo) => doing(() => { expect(f().ok).toBe(true) })
const behind = (f: () => void) => act(async () => { writeInputs(f); notify() })
const HOURS = { allday: false, sTime: '09:00', eTime: '11:00' }
/* "Yes" picked: on the List's "OIL?" or "OIL", or by the open window's "Answer…" */
const askList = async (sel = '[data-oilask]') => { await press($(sel), 'the row’s OIL button'); await press(tid('oil-yes')) }
const askWindow = async () => { await doing(() => setInpEdit(row())); await press(tid('oil-answer'), 'Answer…'); await press(tid('oil-yes')) }
/* the question's Save, where it still stands; what was said by it alone */
const save = async () => { said = []; if (tid('oilconf-save')) await press(tid('oilconf-save')) }
const picked = () => tid('oil-yes')?.getAttribute('aria-pressed')

describe('the List’s question', () => {
  it('"OIL?" for Sunday, the duty back on Saturday: nothing is written, and Saturday is asked with nothing picked', async () => {
    await world(() => { file(); edit({ start: SUN }) })
    await askList()
    await step()
    expect(row().date).toBe('Jul 18')
    await save(); await reload()
    expect([row().oil ?? null, said]).toEqual([null, []])
    expect([tid('oilconf')?.textContent?.includes('18 Jul'), picked()]).toEqual([true, 'false'])
  })
  it('"OIL?" for a full day, the duty back to two hours: no full day is written', async () => {
    await world(() => { file([HEX], HOURS); edit({ allday: true }) })
    await askList()
    await step()
    await save(); await reload()
    expect([row().allday, row().oil ?? null]).toEqual([false, null])
  })
  it('"OIL", its hours cut behind it: the No that stands is kept', async () => {
    await world(() => { file([HEX], HOURS, { [SAT]: 0 }); edit({ allday: true }) })
    await askList('[data-oilrev]')
    await step()
    await save(); await reload()
    expect(row().oil).toEqual({ [SAT]: 0 })
  })
  it('"OIL" for two days, one of them taken off the duty: both answers are kept', async () => {
    await world(() => { file([HEX], { end: SUN }, { [SAT]: 0, [SUN]: 0 }); edit({ end: '' }) })
    await step()
    await press($('[data-oilrev]')); await press(tid('oil-all'))
    await step(globalRedo)
    await save(); await reload()
    expect([row().endDate, row().oil]).toEqual([undefined, { [SAT]: 0, [SUN]: 0 }])
  })
  it('the duty a leave again behind it: no answer goes on a leave, and he is told', async () => {
    await world(() => { file([HEX], { type: 'LL' }); edit({ type: 'Duty' }) })
    await askList()
    await step()
    await save(); await reload()
    expect([row().type, row().oil ?? null, said]).toEqual(['LL', null, [CHANGED]])
  })
  it('handed over, undone and redone behind it: the same question, but not the one he picked in', async () => {
    await world(() => { file([HEX], {}, { [SAT]: 0 }); edit({}, ['ammo'], { [SAT]: 0 }) })
    await askList('[data-oilrev]')
    await step(); await step(globalRedo)
    expect(idsOf(row())).toEqual(['ammo'])
    await save(); await reload()
    expect(row().oil).toEqual({ [SAT]: 0 })
  })
  it('…and it is put again with nothing picked, so a second press of Save writes nothing either', async () => {
    await world(() => { file([HEX], {}, { [SAT]: 0 }); edit({}, ['ammo'], { [SAT]: 0 }) })
    await askList('[data-oilrev]')
    await step(); await step(globalRedo)
    await save()
    expect([!!tid('oilconf'), picked(), (tid('oilconf-save') as HTMLButtonElement | null)?.disabled]).toEqual([true, 'false', true])
    await save(); await reload()
    expect(row().oil).toEqual({ [SAT]: 0 })
  })
  it('the duty made another kind behind it: nothing is written under the old heading', async () => {
    await world(() => file())
    await askList()
    await behind(() => { row().type = 'Appointment'; delete row().title })
    await save()
    expect([row().type, row().oil ?? null, picked()]).toEqual(['Appointment', null, 'false'])
  })
  it('its holiday taken away behind it: nothing is written, and he is told', async () => {
    await world(() => { file([HEX], { start: WED }); expect(holidayAdd({ kind: 'ph', name: 'Off', from: WED, to: WED }).ok).toBe(true); setOilList(null) })
    await askList()
    await doing(() => { expect(holidayRemove(holidaysIn('2026').find(x => x.from === WED)! as any).ok).toBe(true) })
    await save(); await reload()
    expect([row().oil ?? null, said]).toEqual([null, [CHANGED]])
  })
  it('(pin) a new title or remark behind it is no new question: the answer is written', async () => {
    await world(() => file())
    await askList()
    await behind(() => { row().title = 'Range'; row().remarks = 'kit' })
    await save()
    expect([row().oil, said]).toEqual([{ [SAT]: 1 }, ['OIL decision updated']])
  })
})

describe('the List puts it again only where every day of it is his to answer (D2262)', () => {
  it('for a man of a squadron this admin may only view: he is told, and not asked', async () => {
    await world(() => file(), 'hunter')
    await askList()
    await act(async () => { row().people = [{ p: PID.mako }]; notify() })
    await save()
    expect([tid('oilconf'), row().oil ?? null, said]).toEqual([null, null, [CHANGED]])
  })
  it('stretched across a man’s move, one day off on each side of it: the same', async () => {
    await world(() => {
      clockOn(18); signInAs('saber'); moveMan(HEX, third.u150); clockOn(15)       // 150's from Sun 19 Jul, which this admin may only view
      signInAs('hunter'); setPage('inputs'); file()
    }, 'hunter')
    await askList()
    await act(async () => { row().endDate = 'Jul 19'; notify() })
    const may = mayAnswerOil()
    /* (Sunday is 150's. Saturday stays 142's admin's alone once the Transfer step builds D2262's day-by-day answer; until then
       an input that spans the move is judged whole, and neither day is his) */
    expect([may(row(), SAT), may(row(), SUN)].every(Boolean), 'premise: not every day of it is his').toBe(false)
    await save()
    expect([tid('oilconf'), row().oil ?? null, said]).toEqual([null, null, [CHANGED]])
  })
})

describe('the open window’s question', () => {
  it('the day moved by somebody else: Save writes nothing and says so; the window stays, with the new day to answer', async () => {
    await world(() => file())
    await askWindow()
    await doing(() => edit({ start: SUN }))
    await save()
    expect([row().oil ?? null, said, INPEDIT === row(), tid('oilconf'), tid('oil-unanswered')?.textContent]).toEqual([null, [CHANGED], true, null, expect.stringContaining('19 Jul')])
  })
  it('its hours cut by somebody else: the same', async () => {
    await world(() => file())
    await askWindow()
    await doing(() => edit(HOURS))
    await save()
    expect([row().oil ?? null, said]).toEqual([null, [CHANGED]])
  })
  it('made another kind by somebody else: the same', async () => {
    await world(() => file())
    await askWindow()
    await behind(() => { row().type = 'Appointment'; delete row().title })
    await save()
    expect([row().type, row().oil ?? null, said]).toEqual(['Appointment', null, [CHANGED]])
  })
  it('its holiday taken away: the same', async () => {
    await world(() => { file([HEX], { start: WED }); expect(holidayAdd({ kind: 'ph', name: 'Off', from: WED, to: WED }).ok).toBe(true); setOilList(null) })
    await askWindow()
    await doing(() => { expect(holidayRemove(holidaysIn('2026').find(x => x.from === WED)! as any).ok).toBe(true) })
    await save(); await reload()
    expect([row().oil ?? null, said]).toEqual([null, [CHANGED]])
  })
  it('(pin) a remark changed behind it, and one of his own typed before: the answer and the remark are both saved', async () => {
    await world(() => file())
    await doing(() => setInpEdit(row()))
    await act(async () => { fireEvent.change($('#inpEditOwnTitle')!, { target: { value: 'Range' } }) })
    await press(tid('oil-answer')); await press(tid('oil-yes'))
    await behind(() => { row().remarks = 'kit' })
    await save()
    expect([row().oil, row().title, row().remarks, INPEDIT]).toEqual([{ [SAT]: 1 }, 'Range', 'kit', null])
  })
})

describe('a change that waits on its answer', () => {
  it('a drag on the calendar waiting, and a Yes put back behind it: not moved, and the Yes stands', async () => {
    await world(() => { file([HEX], { start: FRI, end: SAT }); edit({}, [HEX], { [SAT]: 1 }) })
    await step()
    expect(row().oil?.[SAT]).toBeUndefined()
    await doing(() => { expect(commitChipMove({ kind: 'input', iid: row().iid } as any, FRI, SAT)).toBe(false) })
    expect(OILWAIT?.gate.plan.map(p => p.iso), 'premise: it waits').toEqual([SAT, SUN])
    await step(globalRedo)
    said = []
    await doing(() => { answerOilWait({ [SAT]: 0, [SUN]: 0 }) })
    expect([row().date, row().oil, said]).toEqual(['Jul 17', { [SAT]: 1 }, ['That has changed — not moved']])
  })
  it('(pin) nothing changed behind it: moved, with its answer', async () => {
    await world(() => file([HEX], { start: FRI, end: SAT }))
    await doing(() => { expect(commitChipMove({ kind: 'input', iid: row().iid } as any, FRI, SAT)).toBe(false) })
    await press(tid('oil-all')); await press(tid('oilconf-save'))
    expect([row().date, row().oil]).toEqual(['Jul 18', { [SAT]: 1, [SUN]: 1 }])
  })
  /* (whether a remark saved on an input that STAYS rejected should ask is an open question for the owner; Accept and → Unavail
     ask while it is still rejected, by his D793 and D804, and must go on asking whatever he answers) */
  it.each(['g', 'u'])('(pin) a rejected, unanswered Saturday Other put back or filed by a scheduler: still asked first (→ %s)', async dest => {
    await world(() => { file([HEX], { type: 'Other', title: null }); expect(unacceptInput(5, row())).toBe(true) })
    expect(row().acc, 'premise').toBe('r')
    await doing(() => {
      const host = document.createElement('div'); host.innerHTML = accCtl(5, row())
      const b = host.querySelector(`[data-acc="${dest}"]`)!
      document.body.appendChild(b)
      try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() }
    })
    expect([row().acc, OILWAIT?.gate.plan.map(p => p.iso)]).toEqual(['r', [SAT]])
  })
})

describe('the day’s OIL list', () => {
  it('a "Yes · FO" picked, then his Undo makes the duty two hours: the pick goes out, and Save has nothing to write', async () => {
    await world(() => { file([HEX], HOURS); edit({ allday: true }) })
    await doing(() => setOilList({ from: SAT, to: SUN, plain: true } as any))
    const yes = () => tid('odl-yes-' + row().iid), was = yes()?.textContent
    await press(yes())
    await press($('#undoBtn'), 'Undo')
    expect([was, yes()?.textContent, yes()?.getAttribute('aria-pressed'), (tid('odl-save') as HTMLButtonElement).disabled])
      .toEqual(['Yes · FO', 'Yes · HO', 'false', true])
    await press(tid('odl-save'))
    expect(row().oil ?? null).toBeNull()
    /* …and it does not come back with the hours */
    await press($('#redoBtn'), 'Redo')
    expect([yes()?.textContent, yes()?.getAttribute('aria-pressed')]).toEqual(['Yes · FO', 'false'])
  })
  it('a "Yes" picked for a duty his Undo makes a meeting again: the pick goes out, and does not come back at the Redo', async () => {
    await world(() => { file([HEX], { type: 'Meeting', title: null }); edit({ type: 'Duty' }) })
    await doing(() => setOilList({ from: SAT, to: SUN, plain: true } as any))
    const lit = () => [row().type, tid('odl-yes-' + row().iid)?.getAttribute('aria-pressed'), (tid('odl-save') as HTMLButtonElement).disabled]
    await press(tid('odl-yes-' + row().iid))
    expect(lit(), 'premise').toEqual(['Duty', 'true', false])
    await press($('#undoBtn'), 'Undo')
    expect(lit()).toEqual(['Meeting', 'false', true])
    await press($('#redoBtn'), 'Redo')
    expect(lit()).toEqual(['Duty', 'false', true])
  })
})
