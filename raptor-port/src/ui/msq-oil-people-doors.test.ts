// @vitest-environment jsdom
/* EVERY DOOR THAT CHANGES WHO IS IN AN INPUT SAYS WHOM IT LEAVES (chat 507's rows 12, 16 and 18; the redesigned fixes,
   docs/superpowers/plans/2026-12-22-msq-faults-486-fix-design-2.md, part B; D762, D783, D2195). A man put in another's place is asked
   for his own squadron's holiday first; a man taken off his row leaves the input's Yes with whoever stays, and asks
   nothing; and what is PAID is worked out from the hours, whatever amount was stored when the Yes was given. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { PID, moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { store, unitSettingKey } from '../engine/hooks'
import { DAYS } from '../engine/data'
import { idsOf, INPUTS } from '../engine/inputs'
import { requestOfBox } from '../engine/overlay'
import { resetSched, setDayApproved, signOf } from '../engine/publish'
import { VCONF } from '../engine/rules'
import { enterSquadron, notify } from '../state/store'
import { OILWAIT, setOilBar, setOilWait, setPage } from '../state/view'
import { getState, holidayAdd, setRole } from '../leavewar/state/store'
import { oilAskPlan, oilOpenOn, runOilPass, swapWarWorld } from '../leavewar/sync'
import { commitInput, draftOf, oilGate, reassignInput } from './inputedit'
import { answerOilWait } from './oilwait'
import { setOilList } from './pops'
import { placeOnRow, rowPut, rowTake } from './reqdoor'
import { globalRedo, globalUndo } from '../undo'

useMsqWorld()
const FRI = '2026-07-17', SAT = '2026-07-18', FULL = VCONF.oilFullMin
beforeEach(() => { resetSched(); INPUTS.length = 0;signInAs('saber'); enterSquadron('u142'); setPage('editsched') })
afterEach(() => { VCONF.oilFullMin = FULL; setOilWait(null); setOilBar(null) })
const live = (t = 'Long job') => INPUTS.find((r: any) => r.title === t) as any
const file = (day: number, people: string[], oil?: Record<string, number>, mins?: [number, number]) => {
  const d = draftOf({ person: people[0], type: 'Duty', title: 'Long job', date: 'Jul ' + day, yr: 2026, allday: !mins, ...(mins ? { s: mins[0], e: mins[1] } : {}), remarks: '' })
  expect(commitInput(null, d, people, oil ? { oil } : undefined)).toBe(true)
}
/** Ranger 149's from Thursday, and Friday a holiday of 149 alone */
function ranger149() {
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  signInAs('kestrel'); swapWarWorld('u149'); setRole('admin')
  expect(holidayAdd({ kind: 'ph', name: 'Away', from: FRI, to: FRI }).ok).toBe(true)
  setOilList(null)
  signInAs('saber'); swapWarWorld('u142'); enterSquadron('u142'); setPage('editsched'); notify()
}
const key = (di: number, pid: string) => {
  const ri = (DAYS[di].ground as any[]).findIndex(x => String(requestOfBox(DAYS[di], x)?.iid) === String(live().iid))
  expect(ri).toBeGreaterThanOrEqual(0)
  return placeOnRow(`g:${di}.${ri}`, pid)!
}

it('Ranger put in the place of the only man, and of one of two, waits on his own squadron\'s holiday', () => {
  file(17, ['rocky']); ranger149()
  expect(oilGate(draftOf(live()), live(), ['rocky']).kind, 'the premise: nothing to ask of 142\'s man').toBe('none')
  expect(reassignInput(live().iid, PID.ranger)).toBe(false)
  expect(OILWAIT?.gate.plan).toEqual([{ iso: FRI, amt: 1 }])
  expect(idsOf(live())).toEqual(['rocky'])
  setOilWait(null)
  expect(commitInput(live(), draftOf(live()), ['rocky', 'ammo'])).toBe(true)
  expect(reassignInput(live().iid + '~ammo', PID.ranger)).toBe(false)
  expect(OILWAIT?.gate.plan).toEqual([{ iso: FRI, amt: 1 }])
  expect(answerOilWait({ [FRI]: 1 })).toBe(true)
  expect([idsOf(live()), live().oil]).toEqual([['rocky', PID.ranger], { [FRI]: 1 }])
})
it('Ranger dropped on the row, beside the man there or in his place, waits on it too', () => {
  file(17, ['rocky']); ranger149()
  expect(rowPut(key(4, 'rocky'), PID.ranger)).toBe('asked')
  expect(OILWAIT?.kind).toBe('swap')
  setOilWait(null)
  expect(rowPut(key(4, 'rocky') + '.+', PID.ranger)).toBe('asked')
  expect(OILWAIT?.kind).toBe('add')
  expect(idsOf(live())).toEqual(['rocky'])
})

it('the first man taken off the row where the next one\'s squadron has another "Full day of OIL": the Yes stays, nothing is asked, one Undo', () => {
  store.set(unitSettingKey('u149', 'rules'), { v: { oilFullMin: 240 }, s: {} })
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true); pastMidnight()
  signInAs('saber'); enterSquadron('u142'); setPage('editsched')
  file(18, ['rocky', PID.ranger], { [SAT]: 0.5 }, [540, 840])
  expect(rowTake(key(5, 'rocky'))).toBe('done')
  const now = () => ({ who: idsOf(live()), yes: live().oil?.[SAT] > 0, priced: oilAskPlan(live()).map(p => p.amt), asked: oilGate(draftOf(live()), live(), idsOf(live()).map(String)).kind, open: oilOpenOn(SAT, SAT) })
  expect(now()).toEqual({ who: [PID.ranger], yes: true, priced: [1], asked: 'none', open: [] })
  expect(globalUndo().ok).toBe(true)
  expect(idsOf(live())).toEqual(['rocky', PID.ranger]); expect(live().oil).toEqual({ [SAT]: 0.5 })
  expect(globalRedo().ok).toBe(true)
  expect(now().yes).toBe(true)
})
it('ALL AVAIL left alone when the men beside it go is still the input that was answered (D755, D757)', () => {
  file(18, ['rocky', 'allavail'], { [SAT]: 0 })
  expect(oilGate(draftOf(live()), live(), ['allavail']).kind).toBe('none')
  expect(commitInput(live(), draftOf(live()), ['allavail'])).toBe(true)
  expect([idsOf(live()), live().oil]).toEqual([['allavail'], { [SAT]: 0 }])
})
it.each([[360, 'HO'], [240, 'FO']])('a Yes stored as half a day, the day published with "Full day of OIL" at %i minutes: his five hours earn %s', (line, cell) => {
  VCONF.oilFullMin = 360
  file(18, ['rocky'], { [SAT]: 0.5 }, [540, 840])
  VCONF.oilFullMin = line
  const g = signOf(5); g.cur = 'ignite'; g.sked = PID.ranger; g.plan = PID.saber; g.appr = 'pump'
  setDayApproved(5, true); runOilPass()
  expect(live().oil).toEqual({ [SAT]: 0.5 })
  expect((getState().wars[0] as any).grid.rocky?.[SAT]).toBe(cell)
})
