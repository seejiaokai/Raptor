// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { ACCT, PID, moveMan, on, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { idsOf, INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { levelIn, saveAccess } from '../state/accounts'
import { todayIso } from '../state/units'
import { enterSquadron } from '../state/store'
import { markAllNoticesRead } from '../state/noticeseen'
import { holidayAdd, setRole } from '../leavewar/state/store'
import { oilOpenOn, oilPendingFor, swapWarWorld } from '../leavewar/sync'
import { commitInput, draftOf } from '../ui/inputedit'
import { saveOilDay } from '../ui/oilday'
import { INPEDIT, OILASK, setBellList, setInpEdit, setOilAsk, setOilList } from '../ui/pops'
import { bellOn, bellTap } from '../ui/topstate'

useMsqWorld()

it('D2310, D2622, D2621 — losing Plan ends access to a shared 149 duty, while a moved person keeps his own question', () => {
  function file(day: number, people: string[]) {
    const title = 'Duty ' + day
    const draft = draftOf({ person: people[0], type: 'Duty', title, date: 'Jul ' + day, yr: 2026, allday: true, remarks: '' })
    expect(commitInput(null, draft, people)).toBe(true)
    return INPUTS.find(r => r.title === title)!
  }

  function afterLoss(level: 'none' | 'view', day: number) {
    signInAs('kestrel')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
    signInAs('hunter')
    enterSquadron('u149')
    expect(UNIT).toBe('u149')
    const duty = file(day, [PID.osprey, 'mer9'])
    expect(idsOf(duty)).toEqual([PID.osprey, 'mer9'])
    expect(duty.by).toBe(PID.hunter)
    expect(oilPendingFor(PID.hunter)).toEqual([])

    signInAs('kestrel')
    expect(saveAccess(ACCT.hunter, { grants: { u149: level } })).toBeNull()
    swapWarWorld('u149')
    setRole('admin')
    const date = '2026-07-' + day
    expect(holidayAdd({ kind: 'ph', name: 'Holiday ' + day, from: date, to: date }).ok).toBe(true)
    setOilList(null)
    expect(oilOpenOn(date, date, 'u149').map(x => x.iid)).toContain(duty.iid)

    signInAs('hunter')
    swapWarWorld('u142')
    expect(UNIT).toBe('u142')
    expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBe(level === 'none' ? null : 'view')
    markAllNoticesRead() // His own change-of-access notices must not be what lights the bell.
    const pending = oilPendingFor(PID.hunter).some(h => h.iid === duty.iid)
    const lit = bellOn()
    bellTap()
    const result = { lit, pending, question: OILASK === duty.iid, window: INPEDIT?.iid === duty.iid, page: UNIT }
    if (OILASK || INPEDIT) expect([OILASK, INPEDIT?.iid]).toEqual([duty.iid, duty.iid])
    setBellList(false)
    setInpEdit(null)
    setOilAsk(null)

    // Resolve this duty as 149's own admin so it cannot take the next tap.
    signInAs('kestrel')
    expect(saveOilDay(date, date, { [duty.iid]: 'n' }, 'u149')).toBe(1)
    return result
  }

  const withdrawn = afterLoss('none', 17)
  on(15, 11)
  const viewOnly = afterLoss('view', 20)

  signInAs('ranger')
  const own = file(18, [PID.ranger])
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()
  signInAs('ranger')
  expect(UNIT).toBe('u149')
  expect(levelIn(ACCT.ranger, 'u142', todayIso())).toBeNull()
  bellTap()
  expect([OILASK, INPEDIT?.iid]).toEqual([own.iid, own.iid])
  expect(commitInput(INPEDIT, draftOf(INPEDIT), [PID.ranger], { oil: { '2026-07-18': 0 } })).toBe(true)
  expect(oilPendingFor(PID.ranger)).toEqual([])

  const closed = { lit: false, pending: false, question: false, window: false, page: 'u142' }
  const opened = [withdrawn, viewOnly].filter(r => r.page === 'u142' && r.question && r.window).length
  expect({ withdrawn, viewOnly }, `149 duty opened on 142 after losing Plan in ${opened} of 2 cases`)
    .toEqual({ withdrawn: closed, viewOnly: closed })
})
