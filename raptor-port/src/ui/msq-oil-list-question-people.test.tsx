// @vitest-environment jsdom
/* THE DESKTOP LIST'S OIL QUESTION IS ABOUT THE PEOPLE IT NAMES (three readers of 22 Dec 26; the plan
   docs/superpowers/plans/2026-12-22-msq-faults-486-fix-design-4.md, its correction C7; D762, D783). It found its input again
   by the id alone, so with a hand-over undone behind it the answer given for Cinder was written over Hex's own. Now
   nothing is written, and the question is put again for the people it is now for: a new question, with no choice made in it
   and the days it ticks read off the record. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { globalUndo } from '../undo'
import { setInpView, setPage } from '../state/view'
import { commitInput, draftOf } from './inputedit'

withThird()
const HEX = 'rocky', CINDER = 'ammo', SAT = '2026-07-18', SUN = '2026-07-19'
let said: string[] = []
const realToast = HOOKS.toast
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; await guardTeardown() })
const row = () => INPUTS[0] as any
const file = (people: string[], oil?: Record<string, number>, to = 18) =>
  expect(commitInput(null, draftOf({ person: people[0], type: 'Duty', title: 'Trip', date: 'Jul 18', ...(to > 18 ? { endDate: 'Jul ' + to } : {}), yr: 2026, allday: true, remarks: '' }), people, oil ? { oil } : undefined)).toBe(true)
const hand = (people: string[], oil?: Record<string, number>) => expect(commitInput(row(), draftOf(row()), people, oil ? { oil } : undefined)).toBe(true)
async function list(make: () => void, who: 'saber' | 'ranger' = 'saber') {
  await app(who)
  await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); make() })
}
const undone = () => doing(() => { expect(globalUndo().ok).toBe(true) })
const asked = () => tid('oilconf')?.textContent ?? null
const live = (id: string) => (tid(id) as HTMLButtonElement | null)?.disabled === false

it('handed back to Hex behind it: his No is kept, and the question comes again for him, nothing picked in it', async () => {
  await list(() => { file([HEX], { [SAT]: 0 }); hand([CINDER], { [SAT]: 0 }) })
  await press($('[data-oilrev]'))
  expect(asked()).toContain('OIL: Cinder, Trip')
  await press(tid('oil-yes'))
  await undone()
  await press(tid('oilconf-save'))
  expect([idsOf(row()), row().oil, said.includes('OIL decision updated')]).toEqual([[HEX], { [SAT]: 0 }, false])
  expect(asked()).toContain('OIL: Hex, Trip')
  expect([live('oilconf-save'), tid('oil-yes')?.getAttribute('aria-pressed')]).toEqual([false, 'false'])
  /* a second press of Save, with nothing picked for Hex, still writes nothing */
  await press(tid('oilconf-save'))
  expect(row().oil).toEqual({ [SAT]: 0 })
  await press(tid('oil-yes')); await press(tid('oilconf-save'))
  expect([row().oil, asked()], 'his own answer, given for him, is written').toEqual([{ [SAT]: 1 }, null])
})
it('the days ticked under "Only some days…" are the new man’s own, never those picked for the last', async () => {
  await list(() => { file([HEX], { [SAT]: 1, [SUN]: 0 }, 19); hand([CINDER], { [SAT]: 0, [SUN]: 1 }) })
  await press($('[data-oilrev]'))
  await press(tid('oil-some'))
  expect(tid('oil-count')?.textContent).toContain('1 of 2 days selected')
  await undone()
  await press(tid('oilconf-save'))
  expect([asked()?.includes('Hex'), tid('oil-count')]).toEqual([true, null])
  await press(tid('oil-some')); await press(tid('oilconf-save'))
  expect(row().oil).toEqual({ [SAT]: 1, [SUN]: 0 })
})
it('"OIL?" for one man, two in it by the time he saves: asked again for both', async () => {
  await list(() => file([HEX]))
  await press($('[data-oilask]')); await press(tid('oil-yes'))
  await doing(() => hand([HEX, CINDER]))
  await press(tid('oilconf-save'))
  expect([row().oil ?? null, asked()?.includes('OIL: Cinder +1')]).toEqual([null, true])
})
it('nothing left to ask of the people it is now for: it closes, and nothing is written', async () => {
  await list(() => { file([HEX], { [SAT]: 0 }); hand([CINDER]) })
  await press($('[data-oilask]')); await press(tid('oil-yes'))
  await undone()
  await press(tid('oilconf-save'))
  expect([asked(), idsOf(row()), row().oil]).toEqual([null, [HEX], { [SAT]: 0 }])
})
it('a member whose duty is another man’s by then is asked nothing more, and nothing is written', async () => {
  await list(() => file([PID.ranger]), 'ranger')
  await press($('[data-oilask]')); await press(tid('oil-yes'))
  await doing(() => { row().people = [{ p: HEX, by: HEX }]; row().by = HEX })
  await press(tid('oilconf-save'))
  expect([asked(), row().oil ?? null]).toEqual([null, null])
  expect(said.filter(m => m.includes('Blocked')), 'it never tries a save he may not make').toEqual([])
})
it('(pin) the same people under a new object: the answer is written, as before', async () => {
  await list(() => { file([HEX], { [SAT]: 0 }); expect(commitInput(row(), { ...draftOf(row()), remarks: 'x' }, [HEX])).toBe(true) })
  await press($('[data-oilrev]')); await press(tid('oil-yes'))
  await undone()
  await press(tid('oilconf-save'))
  expect([row().remarks, row().oil, asked()]).toEqual(['', { [SAT]: 1 }, null])
})
