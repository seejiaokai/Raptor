// @vitest-environment jsdom
/* THE WINDOW SHOWS WHERE ITS SAVE WILL PUT THE INPUT (23 Dec 26, the sixth redesign of the open window — ui/inputedit.tsx
   placeAfter, inputAfter; his D1399, D1388, D1356). A scheduler gave a rejected duty another kind: "Goes to" went on saying
   "Rejected by a scheduler", neither button lit, while his Save put it on the Ground Programme. The window reads the save's own
   placement rules now; the save itself was right and is unchanged. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { PID, signInAs, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { unacceptInput } from '../engine/slots'
import { holidayAdd } from '../leavewar/state/store'
import { setInpView, setPage } from '../state/view'
import { commitInput, draftOf, goesOf, markMoved } from './inputedit'
import { INPEDIT, setInpEdit, setOilList } from './pops'

withThird()
const realToast = HOOKS.toast
beforeEach(() => { HOOKS.toast = (() => {}) as any })
afterEach(async () => { HOOKS.toast = realToast; await guardTeardown() })
const row = () => INPUTS[0] as any
const WED = '2026-07-15'
/* a scheduler's Reject of an input of Wed 15 Jul, then its window opened by `who` */
async function rejected(type: string, x: { holiday?: boolean; who?: 'saber' | 'ranger'; person?: string } = {}) {
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; setPage('inputs'); setInpView('table')
    const person = x.person ?? 'rocky'
    expect(commitInput(null, { ...draftOf({ type, person, allday: true }), start: WED, end: '' }, [person])).toBe(true)
    expect(unacceptInput(2, row())).toBe(true); markMoved(row())
    if (x.holiday) { expect(holidayAdd({ kind: 'ph', name: 'Trip day', from: WED, to: WED }).ok).toBe(true); setOilList(null) }
  })
  expect(goesOf(row()), 'premise').toBe('r')
  if (x.who) await doing(() => { signInAs(x.who!); setPage('inputs'); setInpView('table') })
  await doing(() => setInpEdit(row()))
}
const kind = (value: string) => act(async () => { fireEvent.change($('#inpEditType')!, { target: { value } }) })
const goes = () => [tid('inpEdit-goes-line')?.textContent, tid('inpEdit-goes-g')?.getAttribute('aria-pressed'), tid('inpEdit-goes-u')?.getAttribute('aria-pressed')]
const GROUND = ['Still counted in the Leave War’s manning', 'true', 'false']

it('a rejected duty a scheduler makes an Other: "Goes to" shows the Ground Programme, and Save puts it there', async () => {
  await rejected('Duty', { holiday: true })
  await kind('Other')
  expect(goes()).toEqual(GROUND)
  await press($('#inpEditSave')); await press(tid('oil-no')); await press(tid('oilconf-save'))
  expect([row().type, goesOf(row())]).toEqual(['Other', 'g'])
})
it('…and a rejected course', async () => {
  await rejected('CSE')
  await kind('Other')
  expect(goes()).toEqual(GROUND)
  await press($('#inpEditSave'))
  expect([INPEDIT, row().type, goesOf(row())]).toEqual([null, 'Other', 'g'])
})
it('(pin) the same retype by the member whose input it is: rejected it stays, on the form and after Save (D1388)', async () => {
  await rejected('Duty', { who: 'ranger', person: PID.ranger })
  await kind('Other')
  expect(goes()).toEqual(['Rejected by a scheduler', 'false', 'false'])
  await press($('#inpEditSave'))
  expect([INPEDIT, row().type, goesOf(row())]).toEqual([null, 'Other', 'r'])
})
it('(pin) a rejected Other opened and left as it is still says so; "Unavailable" pressed by a scheduler is what is shown and saved', async () => {
  await rejected('Other')
  expect(goes()).toEqual(['Rejected by a scheduler', 'false', 'false'])
  await press(tid('inpEdit-goes-u'))
  expect(goes()).toEqual(['Counted as away on the Leave War', 'false', 'true'])
  await press($('#inpEditSave'))
  expect(goesOf(row())).toBe('u')
})

/* …AND THE LINE AT THE FOOT OF THE BOARD'S "+ INPUTS" FORM (23 Dec 26, the fifth read; his D1356, D1372, D1374): opened from the
   Ground Programme it said "straight onto the Ground Programme" of an input its Save files under Unavailable */
const plus = async (type: string, person = 'rocky') => {
  await app('saber')
  await doing(() => { INPUTS.length = 0; setPage('sched'); setInpEdit({ _new: true, _ctx: 'g', person, type, date: 'Jul 15', yr: 2026, allday: true, s: 0, e: 1439 } as any) })
}
const foot = () => document.querySelector('.inped-hint')?.textContent
const onto = (where: string) => `Added on Jul 15, straight onto the ${where}. For a multi-day span, use the Inputs page.`
it('"+ Inputs": an Other sent to Unavailable is not said to go onto the Ground Programme; back on it, it is', async () => {
  await plus('Meeting'); await kind('Other'); await press(tid('inpEdit-goes-u'))
  expect([goes()[0], foot()]).toEqual(['Counted as away on the Leave War', 'Added on Jul 15.'])
  await press(tid('inpEdit-goes-g'))
  expect(foot()).toBe(onto('Ground Programme'))
  await press(tid('inpEdit-goes-u')); await press($('#inpEditSave'))
  expect([row().type, row().acc]).toEqual(['Other', 'u'])
})
it('…nor a course or an Attach, which land under Unavailable by themselves', async () => {
  await plus('Meeting')
  for (const type of ['Attach', 'CSE']) { await kind(type); expect([type, foot()]).toEqual([type, 'Added on Jul 15.']) }
  await press($('#inpEditSave'))
  expect([row().type, row().acc]).toEqual(['CSE', 'u'])
})
it.each([['rocky', 'Ground Programme'], ['allavail', 'Common Programme']])('(pin) a meeting for %s goes onto the %s, and the line says so as it did', async (who, where) => {
  await plus('Meeting', who)
  expect(foot()).toBe(onto(where))
})
