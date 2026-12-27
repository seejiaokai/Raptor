// @vitest-environment jsdom
/* …and for a man just added: his own squadron's holiday is asked by "Answer…" as by Save (chat 507's row 4; D762, D2195). */
import { afterEach, expect, it } from 'vitest'
import { PID, moveMan, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { $, tid, app, doing, press, guardTeardown } from '../test-support/msq-guard-testkit'
import { idsOf, INPUTS } from '../engine/inputs'
import { notify, enterSquadron } from '../state/store'
import { setPage } from '../state/view'
import { swapWarWorld, oilPendingFor } from '../leavewar/sync'
import { holidayAdd, setRole } from '../leavewar/state/store'
import { commitInput, draftOf } from '../ui/inputedit'
import { setInpEdit, setOilList } from '../ui/pops'
import { NOTICES } from '../state/notices'

useMsqWorld()
afterEach(guardTeardown)
const live = () => INPUTS.find(r => r.title === 'Long duty')! as any

async function openWithRangerAdded() {
  INPUTS.length = 0
  signInAs('hunter')
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Long duty', date: 'Jul 15', endDate: 'Jul 18', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['rocky', 'ammo'])).toBe(true)
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  signInAs('kestrel'); swapWarWorld('u149'); setRole('admin')
  expect(holidayAdd({ kind: 'ph', name: 'Away', from: '2026-07-17', to: '2026-07-17' }).ok).toBe(true)
  setOilList(null); NOTICES.splice(0)
  on(15, 12)
  await app('saber')
  await doing(() => { swapWarWorld('u142'); enterSquadron('u142'); setPage('inputs'); notify() })
  await doing(() => { setInpEdit(live()); notify() })
  await press($('#inpEditPop [data-pp="' + PID.ranger + '"]'), 'Ranger in the picker')
}
const sheet = () => tid('oilconf')?.textContent || ''

it('control: Save asks about Friday (Ranger\'s holiday) and Saturday', async () => {
  await openWithRangerAdded()
  await press($('#inpEditSave'))
  expect(sheet()).toContain('covers 2 non-working days')
})
it('"Answer…" with Ranger just added asks about the same two days its Save will leave unanswered', async () => {
  await openWithRangerAdded()
  await press(tid('oil-answer'), 'Answer…')
  const asked = sheet()
  await press(tid('oil-all') || tid('oil-yes'))   // two days asked: "All days"
  await press(tid('oilconf-save'))
  const bells = [PID.saber, PID.hunter].map(p => { signInAs(p === PID.saber ? 'saber' : 'hunter'); return oilPendingFor(p).length })
  expect({ askedBoth: asked.includes('covers 2 non-working days'), people: idsOf(live()).map(String).sort(), oil: live().oil, bells })
    .toEqual({ askedBoth: true, people: [PID.ranger, 'ammo', 'rocky'].sort(), oil: { '2026-07-17': 1, '2026-07-18': 1 }, bells: [0, 0] })
})
