// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { ACCT, PID, moveMan, on, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { store, unitSettingKey } from '../engine/hooks'
import { idsOf, INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { levelIn, saveAccess } from '../state/accounts'
import { homeOn, todayIso } from '../state/units'
import { enterSquadron, switchRoleViewRaw } from '../state/store'
import { markAllNoticesRead } from '../state/noticeseen'
import { holidayAdd, holidaysImport, setRole } from '../leavewar/state/store'
import { oilOpenOn, oilPendingFor, swapWarWorld } from '../leavewar/sync'
import { commitInput, draftOf, oilGate } from '../ui/inputedit'
import { saveOilDay } from '../ui/oilday'
import { BELLLIST, OILLIST, INPEDIT, OILASK, setBellList, setInpEdit, setOilAsk, setOilList } from '../ui/pops'
import { bellOn, bellTap } from '../ui/topstate'

import { NOTICES, noticeHoliday, noticesFor, noticeLeft, noticeSpan } from '../state/notices'

useMsqWorld()
beforeEach(() => { NOTICES.splice(0) })
const FRI = '2026-07-17'
const file = (title: string, people: string[]) => {
  const d = draftOf({ person: people[0], type: 'Duty', title, date: 'Jul 17', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, people), `${title} filed`).toBe(true)
  return INPUTS.find(r => r.title === title)!
}
const holiday = (by: string, unit: string) => {
  signInAs(by)
  swapWarWorld(unit)
  setRole('admin')
  expect(holidayAdd({ kind: 'ph', name: `Off ${unit}`, from: FRI, to: FRI }).ok).toBe(true)
}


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

it.each(['plan', 'master'] as const)('D2310, D2253 — a shared filing rings only while %s still allows an answer', kind => {
  const right = (give: boolean) => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, kind === 'master' ? { master: give } : { grants: { u149: give ? 'plan' : 'none' } })).toBeNull()
    signInAs('hunter')
  }
  right(true)
  enterSquadron('u149')
  const duty = file('Other duty', [PID.osprey, 'mer9'])
  holiday('kestrel', 'u149')
  signInAs('hunter')
  const asked = () => oilPendingFor(PID.hunter).some(h => h.iid === duty.iid)
  expect(asked()).toBe(true)
  switchRoleViewRaw()
  expect.soft(asked()).toBe(false)
  switchRoleViewRaw()
  const old = noticesFor(PID.hunter).find(n => noticeSpan(n)?.u === 'u149')
  if (kind === 'plan') expect(old).toBeDefined()
  on(15, 11)
  right(false)
  expect.soft(asked()).toBe(false)
  on(15, 12)
  right(true)
  if (kind === 'plan') expect(noticesFor(PID.hunter).map(n => n.id)).not.toContain(old!.id)
  expect(asked()).toBe(true)
})

it('D2621 — his own Wednesday question still saves from 149 after leaving 142', () => {
  signInAs('ranger')
  const d = draftOf({ person: PID.ranger, type: 'Duty', title: 'Before move', date: 'Jul 15', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, [PID.ranger])).toBe(true)
  const iid = INPUTS.find(r => r.title === 'Before move')!.iid
  signInAs('saber')
  const wed = '2026-07-15'
  expect(holidayAdd({ kind: 'ph', name: 'Wednesday', from: wed, to: wed }).ok).toBe(true)
  setOilList(null)
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()
  signInAs('ranger')
  expect(levelIn(ACCT.ranger, 'u142', todayIso())).toBeNull()
  bellTap()
  expect([UNIT, OILASK, INPEDIT?.iid]).toEqual(['u149', iid, iid])
  expect(commitInput(INPEDIT, draftOf(INPEDIT), [PID.ranger], { oil: { [wed]: 0 } })).toBe(true)
  expect(INPUTS.find(r => r.iid === iid)?.oil?.[wed]).toBe(0)
  expect(oilPendingFor(PID.ranger)).toEqual([])
})

describe('finding 5: the holiday list holds the squadron’s fact, one row its reader may not answer among it', () => {
  /* (its first form hid the shared duty from him — nobody was then told of it: the fix design of 22 Dec 26, A1. "Yes to
     all" leaves that row out: ui/msq-oil-list-fact.test.tsx) */
  it('the 142 list holds the duty shared with a man now in 149 too; answered for his own alone, that answer saves', () => {
    // D782. Start with only the two duties under test, without the demo's Friday work.
    INPUTS.length = 0
    signInAs('hunter')
    enterSquadron('u142')
    const shared = file('Shared duty', ['rocky', PID.ranger])
    const ours = file('Our duty', ['ammo'])
    signInAs('saber')
    expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
    pastMidnight()
    holiday('hunter', 'u142')
    const listed = oilOpenOn(FRI, FRI, 'u142').map(o => o.iid)
    expect(listed.map(i => INPUTS.find(r => r.iid === i)?.title).sort()).toEqual(['Our duty', 'Shared duty'])
    expect(saveOilDay(FRI, FRI, Object.fromEntries(listed.map(i => [i, 'y' as const])), 'u142'), 'the gate refuses the row that is not his').toBe(-1)
    const n = saveOilDay(FRI, FRI, { [String(ours.iid)]: 'y' }, 'u142')
    const oil = (iid: any) => (INPUTS.find(r => r.iid === iid) as any).oil?.[FRI] ?? null
    expect({ sharedListed: listed.includes(shared.iid), saved: n, ours: oil(ours.iid), shared: oil(shared.iid) })
      .toEqual({ sharedListed: true, saved: 1, ours: 1, shared: null })
  })
})


it('D2195, D2310 — a moved participant leaves only the master able to answer the shared duty', () => {
  signInAs('hunter')
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Moved', date: 'Jul 21', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['rocky', PID.ranger])).toBe(true)
  const shared = INPUTS.find(r => r.title === 'Moved')!
  const tue = '2026-07-21'
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()
  setOilList(null)
  signInAs('hunter')
  expect(holidayAdd({ kind: 'ph', name: 'Tuesday', from: tue, to: tue }).ok).toBe(true)
  expect(oilPendingFor(PID.hunter)).toEqual([])
  expect.soft(OILLIST, 'its maker is told at once (D781), though only the master may answer').toMatchObject({ from: tue, to: tue, unit: 'u142' })
  const line = (pid: string) => NOTICES.find(n => n.to === pid && noticeSpan(n)?.a === tue)!
  const mine = line(PID.hunter)
  const his = line(PID.saber)
  expect(noticeLeft(his)).toBe(1)
  /* (chat 515: the line says what the squadron's list asks, whoever reads it — D2294, D783 (6); it counted 0 here) */
  expect.soft(noticeLeft(mine)).toBe(1)
  expect(noticeLeft(his)).toBe(1)
  signInAs('saber')
  expect(oilOpenOn(tue, tue, 'u142').map(o => o.iid)).toContain(shared.iid)
  for (const grant of ['plan', 'none', 'plan'] as const) {
    expect(saveAccess(ACCT.hunter, { grants: { u149: grant } })).toBeNull()
    signInAs('hunter')
    expect.soft(noticeLeft(mine)).toBe(1)
    expect(oilPendingFor(PID.hunter).length).toBe(grant === 'plan' ? 1 : 0)
    signInAs('saber')
  }
})

it('D783 — importing two holidays opens the first run with anything open', () => {
  INPUTS.length = 0
  signInAs('hunter')
  file('Shared', ['rocky', PID.ranger])
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()
  signInAs('hunter')
  const mon = '2026-07-20'
  const d = draftOf({ person: 'ammo', type: 'Duty', title: 'Monday', date: 'Jul 20', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['ammo'])).toBe(true)
  expect(holidaysImport([FRI, mon].map(from => ({ kind: 'ph', name: from, from, to: from }))).ok).toBe(true)
  expect(oilOpenOn(FRI, FRI, 'u142').map(o => INPUTS.find(r => r.iid === o.iid)?.title)).toEqual(['Shared'])
  expect(OILLIST?.from).toBe(FRI)
})

it('D2621 — a sole owner can answer Wednesday on his list before moving on Thursday', () => {
  signInAs('saber')
  const d = draftOf({ person: PID.hunter, type: 'Duty', title: 'Across', date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, [PID.hunter])).toBe(true)
  const iid = INPUTS.find(r => r.title === 'Across')!.iid
  expect(moveMan(PID.hunter, 'u149').ok).toBe(true)
  signInAs('hunter')
  const wed = '2026-07-15'
  expect(holidayAdd({ kind: 'ph', name: 'Wednesday', from: wed, to: wed }).ok).toBe(true)
  expect(oilOpenOn(wed, wed, 'u142').map(o => o.iid)).toContain(iid)
  expect(saveOilDay(wed, wed, { [iid]: 'y' }, 'u142')).toBe(1)
  expect(INPUTS.find(r => r.iid === iid)?.oil).toEqual({ [wed]: 1 })
})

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
  expect(oilPendingFor(PID.ranger)).toEqual([{ iid: own, iso: day, days: [day] }])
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


const wed = '2026-07-15', thu = '2026-07-16'
function moveDuty(monday: boolean) {
  signInAs('ranger')
  const d = draftOf({ person: PID.ranger, type: 'Duty', title: 'Both homes', date: monday ? 'Jul 17' : 'Jul 15', endDate: monday ? 'Jul 20' : 'Jul 16', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, [PID.ranger])).toBe(true)
  const row = INPUTS.find(r => r.title === 'Both homes')!
  signInAs('saber')
  if (!monday) expect(holidayAdd({ kind: 'ph', name: 'Home', from: wed, to: wed }).ok).toBe(true)
  expect(saveAccess(ACCT.ranger, { role: 'admin', grants: { u149: 'plan' } })).toBeNull()
  if (monday) on(19)
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  signInAs('kestrel')
  swapWarWorld('u149')
  setRole('admin')
  expect(holidayAdd({ kind: 'ph', name: 'Away', from: monday ? FRI : wed, to: monday ? '2026-07-20' : thu }).ok).toBe(true)
  setOilList(null)
  signInAs('ranger')
  swapWarWorld('u142')
  return row.iid
}
function tapOil() {
  setBellList(false)
  setOilAsk(null)
  setInpEdit(null)
  bellTap()
  return [BELLLIST, OILASK, INPEDIT?.iid ?? null]
}
it('D769 — a Monday list cannot answer Saturday on the same duty', () => {
  const iid = moveDuty(true)
  expect(oilPendingFor(PID.ranger)).toContainEqual({ iid, iso: '2026-07-18', days: ['2026-07-18', '2026-07-19', '2026-07-20'] })
  expect(oilOpenOn(FRI, '2026-07-20', 'u149').find(o => o.iid === iid)?.days).toEqual(['2026-07-20'])
  expect(tapOil()).toEqual([false, iid, iid])
})
it.each([wed, thu])('D769 — both orders of the notices with %s answered first', first => {
  const iid = moveDuty(false)
  expect(oilOpenOn(wed, thu, 'u149').find(o => o.iid === iid)?.days).toEqual([thu])
  expect(tapOil()).toEqual([false, iid, iid])
  expect(noticeHoliday([PID.ranger], PID.saber, 'Home', wed, wed, 'u142')).toBe(1)
  expect(tapOil()).toEqual([true, null, null])
  NOTICES.reverse()
  expect(tapOil()).toEqual([true, null, null])
  expect(saveOilDay(first, first, { [iid]: 'y' }, first === wed ? 'u142' : 'u149')).toBe(1)
  expect(oilPendingFor(PID.ranger)).toContainEqual({ iid, iso: first === wed ? thu : wed, days: [first === wed ? thu : wed] })
  expect(tapOil()).toEqual([true, null, null])
})

describe('finding 4: the bell holds a question the input window can ask', () => {
  for (const first of ['the man staying in 142', 'the man moving to 149'])
    it(`a shared Friday duty, ${first} named first`, () => {
      signInAs('kestrel')
      expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
      signInAs('hunter')
      enterSquadron('u142')
      const people = first.includes('142') ? ['rocky', PID.ranger] : [PID.ranger, 'rocky']
      const duty = file('Shared duty', people)
      signInAs('saber')
      expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
      pastMidnight()
      expect([homeOn(PID.ranger, FRI), homeOn('rocky', FRI)]).toEqual(['u149', 'u142'])
      holiday('kestrel', 'u149')
      signInAs('hunter')
      swapWarWorld('u142')
      const live = INPUTS.find(r => r.iid === duty.iid)!
      expect(oilPendingFor(PID.hunter).map(h => h.iid), 'the bell holds it').toContain(duty.iid)
      expect(oilGate(draftOf(live), live, idsOf(live).map(String)).kind, 'the window asks it').toBe('ask')
    })
})



it('D2195, D762 — adding and removing the only man with a holiday changes the question', () => {
  signInAs('saber')
  const duty = file('Group', [PID.ranger, 'rocky'])
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()
  holiday('kestrel', 'u149')
  signInAs('saber')
  const live = INPUTS.find(r => r.iid === duty.iid)!
  const gate = (people: string[]) => oilGate(draftOf(live), live, people)
  expect(gate(['rocky']).kind).toBe('none')
  expect(commitInput(live, draftOf(live), ['rocky'])).toBe(true)
  const solo = INPUTS.find(r => r.iid === duty.iid)!
  expect(oilGate(draftOf(solo), solo, ['rocky', PID.ranger])).toMatchObject({ kind: 'ask', plan: [{ iso: FRI, amt: 1 }] })
})

it('D2195 — an ALL AVAIL filing keeps its own squadron when the page changes', () => {
  signInAs('kestrel')
  const row = file('Whole group', ['allavail'])
  holiday('kestrel', 'u149')
  signInAs('saber')
  expect(oilGate(draftOf(row), row, ['allavail'])).toMatchObject({ kind: 'ask', plan: [{ iso: FRI, amt: 1 }] })
})

it('D762, D2195 — the first remaining person sets the threshold, keeping the first answer', () => {
  signInAs('saber')
  store.set(unitSettingKey('u149', 'rules'), { v: { oilFullMin: 240 }, s: {} })
  const sat = '2026-07-18', sun = '2026-07-19'
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Five hours', date: 'Jul 18', endDate: 'Jul 19', yr: 2026, allday: false, s: 540, e: 840, remarks: '' })
  expect(commitInput(null, d, ['rocky', PID.ranger], { oil: { [sat]: 0 } })).toBe(true)
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()
  signInAs('saber')
  const live = INPUTS.find(r => r.title === 'Five hours')!
  const priced = (people: string[]) => oilGate(draftOf(live), live, people)
  expect(priced([PID.ranger, 'rocky'])).toMatchObject({ kind: 'ask', plan: [{ iso: sat, amt: 0.5 }, { iso: sun, amt: 0.5 }], prev: { [sat]: 0 } })
  expect(priced([PID.ranger])).toMatchObject({ kind: 'ask', plan: [{ iso: sat, amt: 1 }, { iso: sun, amt: 1 }], prev: { [sat]: 0 } })
  expect(oilGate({ ...draftOf(live), person: PID.osprey }, live, [PID.osprey])).toMatchObject({ kind: 'ask', prev: {} })
})
