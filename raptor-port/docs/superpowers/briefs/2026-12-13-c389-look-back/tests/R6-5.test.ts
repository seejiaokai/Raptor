// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { ACCT, PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accountByName, addPersonAndAccount, saveAccess } from '../state/accounts'
import { enterSquadron } from '../state/store'
import { worldUnit } from '../leavewar/state/store'
import { DAYS } from '../engine/data'
import { UNIT } from '../engine/unitview'
import { CURWEEK } from '../engine/waves'
import { dayIso } from '../engine/verid'
import { ensureRowIds } from '../engine/rowids'
import { rowItemKey } from '../engine/oil'
import { dayCurVer, setDayApproved, signOf } from '../engine/publish'
import { withDaySnap } from '../ui/html'
import { oilSentinelPeople, oilSentinelSummary } from '../ui/oilmode'

useMsqWorld()

it('D308 D2328 — 149 and a 142 View holder see the same draft and issued ALL AVAIL crowds', () => {
  signInAs('kestrel')
  expect(worldUnit()).toBe('u149')
  expect(addPersonAndAccount('lark', { cs: 'Lark', ini: 'LK', seat: 'FCP', cat: 'C' }, 'main', '2026-07-17')).toBeNull()
  const id = accountByName('lark')!.pid!
  expect(saveAccess(ACCT.ranger, { grants: { u149: 'view' } })).toBeNull()
  const view = () => {
    signInAs('ranger')
    enterSquadron('u149')
    expect(UNIT).toBe('u149')
    expect(worldUnit()).toBe('u142')
  }
  const days = [3, 4]
  for (const di of days) {
    expect(dayIso(String(CURWEEK), di)).toBe('2026-07-' + (13 + di))
    DAYS[di].ground = [{ prog: 'BRIEFING', str: '1000', end: '1100', who: 'allavail' }]
  }
  ensureRowIds(DAYS)
  const items = days.map(di => rowItemKey(DAYS[di].ground[0].rid))
  const read = (di: number, i: number) => {
    const item = items[i]!
    expect(rowItemKey(DAYS[di].ground[0].rid)).toBe(item)
    const people = oilSentinelPeople(di, item).slice().sort()
    const count = oilSentinelSummary(di, item)?.n
    expect(count).toBe(people.length)
    return { count, people }
  }
  const draft = days.map(read)
  expect(draft[0]!.count).toBeGreaterThan(0)
  expect(draft[0]!.people).not.toContain(id)
  expect(draft[1]!.people).toContain(id)
  view()
  days.forEach((di, i) => {
    const seen = read(di, i)
    expect.soft(seen.count, (13 + di) + ' July draft — View vs admin').toBe(draft[i]!.count)
    expect.soft(seen.people.includes(id), (13 + di) + ' July draft — View includes the new pilot').toBe(di === 4)
    expect.soft(seen.people, (13 + di) + ' July draft — same people').toEqual(draft[i]!.people)
  })

  signInAs('kestrel')
  for (const di of days) {
    Object.assign(signOf(di), { cur: PID.osprey, sked: PID.kestrel, plan: PID.kestrel, appr: PID.kestrel })
    setDayApproved(di, true)
    expect(dayCurVer(di)).toBeTruthy()
  }
  const issued = (di: number, i: number) => withDaySnap(di, dayCurVer(di), (installed: boolean) => {
    expect(installed).toBe(true)
    return read(di, i)
  })
  expect(days.map(issued)).toEqual(draft)
  view()
  expect(days.map(issued)).toEqual(draft)
})
