// @vitest-environment jsdom
/* AN OIL ANSWER IS YES OR NO (the redesigned fixes, docs/superpowers/plans/2026-12-22-msq-faults-486-fix-design-2.md, part B; D762, D739, D740, and
   his 28 Aug 26 rule: "a positive answer the new hours no longer price" is dropped). The stored amount is only what was shown when it was given:
   the credit works the amount out from the hours. So a Yes goes stale when the HOURS change its price, never when a man leaves, the "Full day of
   OIL" line moves or a remark is typed; and where nobody of the old input remains, every answer goes. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { store, unitSettingKey } from '../engine/hooks'
import { idsOf, INPUTS, noneRemain } from '../engine/inputs'
import { voidedOil, yesStale } from '../engine/oil'
import { VCONF } from '../engine/rules'
import { oilOpenOn } from '../leavewar/sync'
import { notify } from '../state/store'
import { globalRedo, globalUndo } from '../undo'
import { commitInput, draftOf, oilGate } from './inputedit'
import { setInpEdit } from './pops'

useMsqWorld()
const SAT = '2026-07-18'
const FULL = VCONF.oilFullMin
beforeEach(() => { INPUTS.length = 0 })
afterEach(() => { VCONF.oilFullMin = FULL; guardTeardown() })
const live = (t = 'Five hours') => INPUTS.find((r: any) => r.title === t) as any
const file = (people: string[], oil?: Record<string, number>, mins: [number, number] = [540, 840]) => {
  const d = draftOf({ person: people[0], type: 'Duty', title: 'Five hours', date: 'Jul 18', yr: 2026, allday: false, s: mins[0], e: mins[1], remarks: '' })
  expect(commitInput(null, d, people, oil ? { oil } : undefined)).toBe(true)
}

it('the two rules, by themselves', () => {
  const five = { type: 'Duty', allday: false, s: 540, e: 840, people: [{ p: 'rocky' }, { p: 'ammo' }], oil: { [SAT]: 0.5 } }
  VCONF.oilFullMin = 360
  expect(noneRemain(null, ['rocky'])).toBe(false)
  expect(noneRemain(five, ['ammo', 'pump'])).toBe(false)
  expect(noneRemain(five, ['pump'])).toBe(true)
  expect(noneRemain({ people: [{ p: 'rocky' }, { p: 'allavail' }] }, ['allavail'])).toBe(false)   // the placeholder stays, so somebody does (D755, D757)
  expect(yesStale(five, { ...five, e: 860 })).toBe(false)
  expect(yesStale(five, { ...five, e: 900 })).toBe(true)
  VCONF.oilFullMin = 240
  expect(yesStale(five, { ...five }), 'the line moved, the hours did not').toBe(false)
  expect(voidedOil(five, { ...five, remarks: 'typed' })).toEqual({ [SAT]: 0.5 })
  expect(voidedOil({ ...five, oil: { [SAT]: 0 } }, { ...five, e: 1200 })).toEqual({ [SAT]: 0 })      // hours cannot change a No
  expect(voidedOil(five, { ...five, people: [{ p: 'pump' }] })).toBeUndefined()
})

it('a remark typed after "Full day of OIL" changed keeps the Yes and asks nothing', () => {
  signInAs('saber')
  VCONF.oilFullMin = 360
  file(['rocky', 'ammo'], { [SAT]: 0.5 })
  VCONF.oilFullMin = 240
  const r = live(), d = { ...draftOf(r), remarks: 'bring the keys' }
  expect(oilGate(d, r, idsOf(r).map(String)).kind).toBe('none')
  expect(commitInput(r, d, idsOf(r))).toBe(true)
  expect(live().remarks).toContain('bring the keys')
  expect(live().oil?.[SAT] > 0).toBe(true)
  expect(oilOpenOn(SAT, SAT, 'u142')).toEqual([])
})

it('the first man taken out keeps the Yes; hours that change its price drop it, in the same save as in a later one', () => {
  signInAs('saber')
  VCONF.oilFullMin = 360
  file(['rocky', 'ammo'], { [SAT]: 0.5 })
  let r = live()
  expect(oilGate(draftOf(r), r, ['ammo']).kind).toBe('none')
  expect(commitInput(r, draftOf(r), ['ammo'])).toBe(true)
  expect(live().oil).toEqual({ [SAT]: 0.5 })
  expect(globalUndo().ok).toBe(true); expect(idsOf(live())).toEqual(['rocky', 'ammo']); expect(live().oil).toEqual({ [SAT]: 0.5 })
  expect(globalRedo().ok).toBe(true); expect(idsOf(live())).toEqual(['ammo']); expect(live().oil).toEqual({ [SAT]: 0.5 })
  expect(globalUndo().ok).toBe(true)
  r = live()
  const longer = { ...draftOf(r), eTime: '1600' }
  expect(oilGate(longer, r, ['ammo']).kind).toBe('ask')
  expect(commitInput(r, longer, ['ammo'])).toBe(true)
  expect(live().oil?.[SAT]).toBeUndefined()
})

it('the first man out and longer hours in one save: priced for the man who stays, the Yes he keeps is not lost on the way', () => {
  signInAs('saber')
  VCONF.oilFullMin = 360                                                            // 142: five hours is half a day, seven a full one
  store.set(unitSettingKey('u149', 'rules'), { v: { oilFullMin: 480 }, s: {} })      // 149: both are half a day
  file(['rocky', 'ammo'], { [SAT]: 0.5 })
  const r = live()
  r.people.push({ p: PID.kestrel })                                                 // (a shared duty of two squadrons: no screen makes one yet)
  const longer = { ...draftOf(r), eTime: '1600' }
  expect(oilGate(longer, r, [PID.kestrel]).kind).toBe('none')
  expect(commitInput(r, longer, [PID.kestrel])).toBe(true)
  expect(idsOf(live())).toEqual([PID.kestrel])
  expect(live().oil).toEqual({ [SAT]: 0.5 })
})

it('on Edit Schedule, another man picked in the Person box of an answered duty is asked for himself', async () => {
  await app('saber')
  await doing(() => { file(['rocky'], { [SAT]: 0.5 }); notify() })
  await press($('#topnav a[data-page="editsched"]'))
  await doing(() => { setInpEdit(live()); notify() })
  const box = $('#inpEditPerson') as HTMLSelectElement | null
  expect(box, 'the Person box').toBeTruthy()
  await doing(() => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!.call(box, 'ammo')
    box!.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await press($('#inpEditSave'))
  expect(tid('oilconf')).toBeTruthy()
  expect(idsOf(live())).toEqual(['rocky'])
})
