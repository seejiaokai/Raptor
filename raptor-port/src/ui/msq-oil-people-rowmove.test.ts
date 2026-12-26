// @vitest-environment jsdom
/* A MAN DRAGGED FROM ONE INPUT'S ROW ONTO ANOTHER WAITS ON THE QUESTION HIS JOINING BRINGS (chat 507's row 6; D762, D783). */
import { beforeEach, expect, it } from 'vitest'
import { PID, moveMan, signInAs, useMsqWorld } from '../test-support/msq-world'
import { idsOf, INPUTS } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { requestOfBox } from '../engine/overlay'
import { UNIT } from '../engine/unitview'
import { enterSquadron, notify } from '../state/store'
import { swapWarWorld, oilPendingFor } from '../leavewar/sync'
import { holidayAdd, setRole } from '../leavewar/state/store'
import { commitInput, draftOf } from '../ui/inputedit'
import { setOilList } from '../ui/pops'
import { rowMove, rowPut } from '../ui/reqdoor'
import * as view from '../state/view'
import { NOTICES } from '../state/notices'

useMsqWorld()
beforeEach(() => { NOTICES.splice(0) })
const FRI = '2026-07-17'
const rowOf = (iid: any) => DAYS[2].ground.findIndex((r: any) => String(requestOfBox(DAYS[2], r)?.iid) === String(iid))
const live = (t: string) => INPUTS.find(r => r.title === t)! as any
function world(filer: 'saber' | 'hunter' = 'saber') {
  INPUTS.length = 0
  signInAs(filer)
  expect(UNIT).toBe('u142')
  const mk = (title: string, people: string[], end?: string) => {
    const first = title === 'First'
    const d = draftOf({ person: people[0], type: 'Duty', title, date: 'Jul 15', ...(end ? { endDate: end } : {}), yr: 2026, allday: false, s: first ? 480 : 840, e: first ? 540 : 900, remarks: '' })
    expect(commitInput(null, d, people)).toBe(true)
  }
  mk('First', ['ammo', PID.ranger])
  mk('Second', ['rocky'], 'Jul 17')
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)      // 149's from Thu 16 Jul
  signInAs('kestrel'); swapWarWorld('u149'); setRole('admin')
  expect(holidayAdd({ kind: 'ph', name: 'Away', from: FRI, to: FRI }).ok).toBe(true)
  setOilList(null)
  signInAs('saber'); swapWarWorld('u142'); enterSquadron('u142'); notify()
  view.setOilWait(null)
}
const key = (t: string, pid?: string) => {
  const ri = rowOf(live(t).iid), r: any = DAYS[2].ground[ri]
  expect(ri, t).toBeGreaterThanOrEqual(0)
  if (!pid) return 'g:2.' + ri + '.+'
  return 'g:2.' + ri + (r.who === pid ? '' : '.x' + (r.more || []).indexOf(pid))
}
it('control: Ranger ADDED to the second input from the crew list waits on the OIL question', () => {
  world()
  expect(rowPut(key('Second'), PID.ranger)).toBe('asked')
  expect(idsOf(live('Second'))).toEqual(['rocky'])
})
it('Ranger MOVED from the first row to the second waits on the same question', () => {
  world()
  const a = rowMove(key('First', PID.ranger), key('Second'))
  expect({ a, second: idsOf(live('Second')) }).toEqual({ a: 'asked', second: ['rocky'] })
})
it('and where the second input was filed by an admin with no right in 149, no bell rings for the unasked question', () => {
  world('hunter')
  const a = rowMove(key('First', PID.ranger), key('Second'))
  const iid = live('Second').iid
  const rings = (['saber', 'hunter', 'kestrel', 'ranger'] as const).filter(w => { signInAs(w); return oilPendingFor(PID[w]).some(h => h.iid === iid) })
  expect({ a, people: idsOf(live('Second')), friday: live('Second').oil?.[FRI] ?? 'unanswered', rings })
    .toEqual({ a: 'asked', people: ['rocky'], friday: 'unanswered', rings: [] })
})
