// @vitest-environment jsdom
/* NOBODY OF THE OLD INPUT REMAINS: his answer goes with him, one man replaced or all of them (chat 507's row 16; D762, D783). */
import { beforeEach, expect, it } from 'vitest'
import { PID, moveMan, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { idsOf, INPUTS } from '../engine/inputs'
import { swapWarWorld, oilOpenOn, oilPendingFor } from '../leavewar/sync'
import { holidayAdd, setRole } from '../leavewar/state/store'
import { commitInput, commitInputEdit, draftOf, oilGate } from '../ui/inputedit'
import { saveOilDay } from '../ui/oilday'
import { setOilList } from '../ui/pops'
import { NOTICES, noticeLeft, noticeLive, noticeSpan } from '../state/notices'

useMsqWorld()
beforeEach(() => { NOTICES.splice(0); INPUTS.length = 0; setOilList(null) })
const FRI = '2026-07-17', MON = '2026-07-20'
const live = (t: string) => INPUTS.find(r => r.title === t)! as any
const duty = (title: string, people: string[], a: number, b: number, oil?: Record<string, number>) => {
  const d = draftOf({ person: people[0], type: 'Duty', title, date: 'Jul ' + a, ...(b > a ? { endDate: 'Jul ' + b } : {}), yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, people, oil ? { oil } : undefined)).toBe(true)
}
const ph = (name: string, from: string, to = from) => { expect(holidayAdd({ kind: 'ph', name, from, to }).ok).toBe(true); setOilList(null) }
const lines = (pid: string) => NOTICES.filter(n => n.to === pid && noticeLive(n)).map(n => [noticeSpan(n)!.a, noticeSpan(n)!.b, noticeLeft(n)]).sort()

it('A4, A5 - a second holiday on a duty partly answered: its new day is asked, each line lists its own day only', () => {
  signInAs('hunter')
  duty('Long', ['rocky', 'ammo'], 17, 20)
  ph('One', FRI)
  expect(saveOilDay(FRI, FRI, { [live('Long').iid]: 'n' }, 'u142')).toBe(1)
  expect(lines(PID.hunter)).toEqual([])
  on(15, 10)
  ph('Two', MON)
  expect(lines(PID.hunter)).toEqual([[MON, MON, 1]])
  expect(oilOpenOn(MON, MON, 'u142')[0]!.days).toEqual([MON])
  expect(oilOpenOn(FRI, FRI, 'u142')).toEqual([])
  expect(oilPendingFor(PID.hunter)).toHaveLength(1)
})

const later149 = (title: string) => {
  signInAs('kestrel'); swapWarWorld('u149'); setRole('admin')
  ph('Away', FRI)
  signInAs('ranger')
  return { people: idsOf(live(title)).map(String), oil: live(title).oil?.[FRI] ?? 'unanswered', rangerAsked: oilPendingFor(PID.ranger).some(h => h.iid === live(title).iid) }
}
const handOver = (title: string) => {
  signInAs('saber'); swapWarWorld('u142')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  const r = live(title), draft = { ...draftOf(r), person: PID.ranger }
  expect(oilGate(draft, r, [PID.ranger]).kind, 'nothing to ask yet: 149 works that Friday').toBe('none')
  expect(idsOf(r).length > 1 ? commitInput(r, draft, [PID.ranger]) : commitInputEdit(r, draft)).toBe(true)   // as InputWindow saveNow does
}
const want = { people: [PID.ranger], oil: 'unanswered', rangerAsked: true }
it('A3 control - one man replaced by Ranger: he has not answered, so he is asked when 149 makes the day a holiday', () => {
  signInAs('hunter'); ph('Home', FRI)
  duty('Solo', ['rocky'], 15, 17, { [FRI]: 1 })
  handOver('Solo')
  expect(later149('Solo')).toEqual(want)
})
it('A3 - two men replaced by Ranger alone: he has not answered either', () => {
  signInAs('hunter'); ph('Home', FRI)
  duty('Pair', ['rocky', 'ammo'], 15, 17, { [FRI]: 1 })
  handOver('Pair')
  expect(later149('Pair')).toEqual(want)
})
