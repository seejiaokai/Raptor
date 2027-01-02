// @vitest-environment jsdom
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { idsOf, INPUTS } from '../engine/inputs'
import { settleWorld } from '../test-support/world'
import { OilDayList } from '../ui/OilDayList'
import { oilOpenOn, setWarWorldDoor } from '../leavewar/sync'
import { ACCT, PID, acrossMove, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { fileStraight, holidayAdd, worldUnit } from '../leavewar/state/store'
import { enterSquadron, notify } from '../state/store'
import { setGrant } from '../state/units'
import { NOTICES, noticeLive, noticeSpan } from '../state/notices'
import { commitInput, draftOf } from '../ui/inputedit'
import { OILLIST, OILASK, INPEDIT, setOilAsk, setOilList } from '../ui/pops'
import { globalUndo, globalRedo } from '../undo'

useMsqWorld()

it('D2195 — every production list opener supplies a squadron and no notice guesses it', () => {
  const files = Object.fromEntries(readdirSync('src', { recursive: true, encoding: 'utf8' })
    .map(path => path.replaceAll('\\', '/'))
    .filter(path => /\.tsx?$/.test(path) && !path.includes('.test.') && !path.startsWith('test-support/'))
    .map(path => ['/src/' + path, readFileSync('src/' + path, 'utf8')]))
  const opens = Object.values(files).flatMap(source => [...String(source).matchAll(/\bsetOilList\(\{(.+?)\}\)/g)])
  expect(opens).toHaveLength(4)   // (five until 1 Jan 27: a version loaded opened it too)
  for (const open of opens) expect(open[1]).toMatch(/\bunit\b/)
  expect(files['/src/ui/OilDayList.tsx']).not.toContain('NOTICES')
  expect(files['/src/ui/topstate.ts']).toContain('u: hol.u || n.u')
})

it('D782 — with one shared war a group filing names the page, a member gets his own question', () => {
  signInAs('saber')
  setWarWorldDoor(null)
  setOilList(null)
  INPUTS.length = 0
  settleWorld()
  const date = '2026-07-18'
  expect(fileStraight([PID.hunter, PID.saber].map(personId => ({ personId, date })), 'CSE').done).toBe(2)
  expect(OILLIST?.unit).toBe('u142')
  setOilList(null)
  signInAs('ranger')
  expect(fileStraight([{ personId: PID.ranger, date }], 'CSE').done).toBe(1)
  expect(OILASK).toBe(INPUTS.find(r => idsOf(r).includes(PID.ranger))?.iid)
  expect(OILASK).toBeTruthy()
  expect(OILLIST).toBeNull()
})

it('D804, D2195 — a course filed across a move asks about the new squadron’s Saturday', () => {
  on(17)
  signInAs('saber')
  // D2243. Separate wars split a filing at the move. A shared war files the whole course.
  setWarWorldDoor(null)
  INPUTS.length = 0
  settleWorld()
  const personId = PID.ranger
  const { before, moveDay } = acrossMove(personId, 'u142', 'u149')
  setOilList(null)
  setOilAsk(null)
  expect(fileStraight([before, moveDay].map(date => ({ personId, date })), 'CSE').done).toBe(2)
  expect(INPUTS).toHaveLength(1)
  const iid = INPUTS[0]!.iid
  expect(oilOpenOn(before, moveDay, 'u142')).toEqual([])
  expect(oilOpenOn(before, moveDay, 'u149')).toMatchObject([{ iid, days: [moveDay] }])
  expect(OILLIST).toBeNull()
  expect.soft(OILASK).toBe(iid)
  expect(INPEDIT).toMatchObject({ iid })
})

async function press(id: string) {
  const button = document.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)
  expect(button, id).toBeTruthy()
  await act(async () => { button!.click() })
}

it('D2201, D2197, D782, D804 — a 149 filing stays with 149 despite a live 142 holiday notice', async () => {
  signInAs('saber')
  expect(setGrant(ACCT.hunter, 'u149', 'admin', PID.hunter).ok).toBe(true)
  INPUTS.length = 0
  settleWorld()
  /* (the list answered with 142 on screen is reached by no press: a pick closes it. The third road is the one a person has: 149 on screen) */
  for (const [admin, day, seen] of [['hunter', 17, 'u142'], ['saber', 16, 'u142'], ['saber', 20, 'u149']] as const) {
    signInAs(admin)
    enterSquadron('u142')
    notify()
    const date = `2026-07-${day}`
    const holiday = (name: string) => {
      expect(holidayAdd({ kind: 'ph', name, from: date, to: date }).ok).toBe(true)
      setOilList(null)
    }
    const draft = draftOf({ person: PID.ranger, type: 'Duty', date: `Jul ${day}`, yr: 2026, allday: true, remarks: '' })
    expect(commitInput(null, draft, [PID.ranger])).toBe(true)
    holiday(`142 holiday ${day}`)
    enterSquadron('u149')
    notify()
    expect(worldUnit()).toBe('u149')
    holiday(`149 holiday ${day}`)
    if (admin === 'saber') NOTICES.reverse()
    expect(NOTICES.some(n => n.to === PID[admin] && noticeSpan(n)?.u === 'u142' && n.name === `142 holiday ${day}` && noticeLive(n))).toBe(true)
    const people = [PID.kestrel, PID.osprey]
    expect(fileStraight(people.map(personId => ({ personId, date })), 'CSE').done).toBe(2)
    expect(OILLIST).toMatchObject({ from: date, to: date, unit: 'u149' })
    enterSquadron(seen)
    notify()
    expect(worldUnit()).toBe(seen)
    const ids = ['u142', 'u149'].map(unit => oilOpenOn(date, date, unit).map(o => o.iid))
    expect(ids.map(group => group.length)).toEqual([1, 2])
    const yes = () => ids.map(group => group.filter(id => Number(INPUTS.find(r => r.iid === id)?.oil?.[date]) > 0).length)
    expect(yes()).toEqual([0, 0])
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    const host = document.body.appendChild(document.createElement('div'))
    const root = createRoot(host)
    try {
      await act(async () => { root.render(createElement(OilDayList)) })
      await press('odl-yesall')
      await press('odl-save')
    } finally {
      await act(async () => root.unmount())
      host.remove()
      vi.unstubAllGlobals()
    }
    expect.soft(yes(), 'Yes answers saved in [142, 149]').toEqual([0, 2])
    /* (his D2593: the answers are taken back on the squadron they were given on; pressed on 149 whichever it was, until chat 596) */
    expect(globalUndo().ok).toBe(true)
    expect(yes()).toEqual([0, 0])
    expect(globalRedo().ok).toBe(true)
    expect.soft(yes(), 'Yes answers restored in [142, 149]').toEqual([0, 2])
  }
})
