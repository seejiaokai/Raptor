// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { ACCT, PID, signInAs, useMsqWorld, on } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { saveAccess } from '../state/accounts'
import { noticeHoliday, noticesFor, noticeSpan } from '../state/notices'
import { holidayAdd, setRole } from '../leavewar/state/store'
import { oilOpenOn, oilPendingFor, swapWarWorld } from '../leavewar/sync'
import { commitInput, draftOf } from '../ui/inputedit'
import { BELLLIST, INPEDIT, OILASK, setBellList, setInpEdit, setOilAsk, setOilList } from '../ui/pops'
import { bellTap } from '../ui/topstate'

useMsqWorld()

it('D2195, D769 — only a holiday notice covering the actual duty may divert the bell to the list', () => {
  const day = '2026-07-17'
  function duty(person: string, title: string) {
    const draft = draftOf({ person, type: 'Duty', title, date: 'Jul 17', yr: 2026, allday: true, remarks: '' })
    expect(commitInput(null, draft, [person])).toBe(true)
    return String(INPUTS.find(r => r.title === title)!.iid)
  }
  function holiday(unit: string) {
    swapWarWorld(unit)
    setRole('admin')
    expect(holidayAdd({ kind: 'ph', name: unit, from: day, to: day }).ok).toBe(true)
    setOilList(null) // Later
  }
  const liveHolidays = () => noticesFor(PID.ranger)
    .map(n => noticeSpan(n)?.u).filter(Boolean).sort()
  function tap() {
    setBellList(false)
    setOilAsk(null)
    setInpEdit(null)
    bellTap()
    return { list: BELLLIST, question: OILASK, window: INPEDIT?.iid ?? null }
  }

  signInAs('ranger')
  const own = duty(PID.ranger, 'Home duty')
  signInAs('saber')
  holiday('u142')
  on(15, 10)
  expect(saveAccess(ACCT.ranger, { role: 'admin' })).toBeNull()
  signInAs('kestrel')
  expect(saveAccess(ACCT.ranger, { grants: { u149: 'plan' } })).toBeNull()
  on(15, 11)
  const other = duty(PID.osprey, 'Away duty')
  holiday('u149')

  signInAs('ranger')
  swapWarWorld('u142')
  expect(UNIT).toBe('u142')
  expect(oilPendingFor(PID.ranger)).toEqual([{ iid: own, iso: day }])
  expect(oilOpenOn(day, day, 'u149').map(x => x.iid)).toEqual([other])
  expect(liveHolidays()).toEqual(['u149'])
  const foreignOnly = tap()

  // Give the same reader a notice for the list that really can answer this duty.
  expect(noticeHoliday([PID.ranger], PID.saber, 'u142', day, day, 'u142')).toBe(1)
  expect(liveHolidays()).toEqual(['u142', 'u149'])
  expect(oilOpenOn(day, day, 'u142').map(x => x.iid)).toContain(own)
  expect(tap()).toEqual({ list: true, question: null, window: null })
  const summary = `149 notice only, bell list open = ${foreignOnly.list}, 142 question open = ${foreignOnly.question === own}`
  expect(foreignOnly, summary).toEqual({ list: false, question: own, window: own })
})
