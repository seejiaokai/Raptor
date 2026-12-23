// @vitest-environment jsdom
/* AN INPUT A SCHEDULER HAS REJECTED ASKS NOTHING ABOUT OIL WHILE IT STAYS REJECTED (his D4441, 23 Dec 26 — ui/inputedit.tsx
   staysRejected). It earns nothing there, and the list, the bell and the window's own lines say nothing of it; a remark saved on
   it still put "Does it deserve OIL?" once its day had become a day off, and a drag onto one waited for the answer. The question
   comes when a scheduler accepts it back or files it under Unavailable (D793, D804), and that is untouched. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { unacceptInput } from '../engine/slots'
import { OILWAIT, setInpView, setPage } from '../state/view'
import { commitChipMove } from './caldrag'
import { accCtl } from './html'
import { commitInput, draftOf, goesOf } from './inputedit'
import { routeClick } from './interactions'
import { INPEDIT, setInpEdit, setOilList } from './pops'

withThird()
const HEX = 'rocky', CINDER = 'ammo', RANGER = 'bane'
const WED = '2026-07-15', FRI = '2026-07-17', SAT = '2026-07-18'
const real = HOOKS.toast
beforeEach(() => { HOOKS.toast = (() => {}) as any })
afterEach(async () => { HOOKS.toast = real; setOilList(null); await guardTeardown() })
const row = () => INPUTS[0] as any
/* filed by a scheduler on Jul <day>, then rejected by his own button's step */
async function rejected(day: number, type = 'Other', people = [HEX]) {
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; setPage('inputs'); setInpView('table')
    expect(commitInput(null, draftOf({ person: people[0], type, date: 'Jul ' + day, yr: 2026, allday: true, remarks: '' }), people)).toBe(true)
    expect(unacceptInput(day - 13, row())).toBe(true)
  })
  expect(goesOf(row()), 'premise: rejected').toBe('r')
}
const card = (di: number, dest: string) => doing(() => {
  const host = document.createElement('div'); host.innerHTML = accCtl(di, row())
  const b = host.querySelector(`[data-acc="${dest}"]`)!
  document.body.appendChild(b)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() }
})
const kind = (value: string) => act(async () => { fireEvent.change($('#inpEditType')!, { target: { value } }) })

it.each([['one man', [HEX]], ['two men', [HEX, CINDER]]])('%s: a remark saved on a rejected Saturday input asks nothing, and it stays rejected and unanswered', async (_n, people) => {
  await rejected(18, 'Other', people)
  await doing(() => setInpEdit(row())); await typeIn('#inpEditRmk', 'Range')
  await press($('#inpEditSave'))
  expect([!!tid('oilconf'), INPEDIT, row().remarks, goesOf(row()), row().oil ?? null, idsOf(row()).length]).toEqual([false, null, 'Range', 'r', null, people.length])
})
it('as the member whose input it is: the same', async () => {
  await rejected(18, 'Other', [RANGER])
  await app('ranger')
  await doing(() => { setPage('inputs'); setInpView('table'); setInpEdit(row()) })
  await typeIn('#inpEditRmk', 'Range'); await press($('#inpEditSave'))
  expect([!!tid('oilconf'), INPEDIT, row().remarks, goesOf(row())]).toEqual([false, null, 'Range', 'r'])
})
it.each([['one man', [HEX]], ['two men', [HEX, CINDER]]])('%s: a rejected input dragged onto Saturday moves at once, asking nothing', async (_n, people) => {
  await rejected(15, 'Other', people)
  await doing(() => { expect(commitChipMove({ kind: 'input', iid: row().iid } as any, WED, SAT)).toBe(true) })
  expect([OILWAIT, row().date, goesOf(row()), row().oil ?? null]).toEqual([null, 'Jul 18', 'r', null])
})
it.each(['g', 'u'])('and a scheduler’s Accept or → Unavail after that remark asks first, as ever (→ %s)', async dest => {
  await rejected(18)
  await doing(() => setInpEdit(row())); await typeIn('#inpEditRmk', 'Range'); await press($('#inpEditSave'))
  expect(row().remarks, 'premise: saved').toBe('Range')
  await card(5, dest)
  expect([goesOf(row()), OILWAIT?.gate.plan.map(p => p.iso)]).toEqual(['r', [SAT]])
})
it('(pin) a scheduler giving it another kind in its window brings it back to the Ground Programme (D1399), so it is asked', async () => {
  await rejected(18, 'Meeting')
  await doing(() => setInpEdit(row())); await kind('Other'); await press($('#inpEditSave'))
  expect([!!tid('oilconf'), goesOf(row())]).toEqual([true, 'r'])
})
it('(pin) an input that is not rejected is asked by its Save and by a drag', async () => {
  await rejected(17)
  await doing(() => { INPUTS.length = 0; expect(commitInput(null, draftOf({ person: HEX, type: 'Other', date: 'Jul 17', yr: 2026, allday: true, remarks: '' }), [HEX])).toBe(true) })
  await doing(() => { expect(commitChipMove({ kind: 'input', iid: row().iid } as any, FRI, SAT)).toBe(false) })
  expect(OILWAIT?.gate.plan.map(p => p.iso)).toEqual([SAT])
})
