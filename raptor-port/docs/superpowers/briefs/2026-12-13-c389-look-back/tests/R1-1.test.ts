// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { ensureRowIds } from '../engine/rowids'
import { dayApproved, dayPendingItems, publishALDay, setDayApproved, signOf } from '../engine/publish'
import { getState, setDayEvent } from '../leavewar/state/store'
import { runOilPass } from '../leavewar/sync'
import { oilDayFigures } from '../ui/oilmode'
import { loadWeek } from '../state/store'
import { globalUndo, globalRedo } from '../undo'

useMsqWorld()

it('D2, D43, D142 — changing a holiday under an unchanged crowd waits for amendment both ways', () => {
  signInAs('saber')
  const people = ['bane', 'plasma']
  vi.spyOn(HOOKS, 'oilSentinel').mockReturnValue(people)
  INPUTS.length = 0
  // Issue the two starting states independently. A failed amendment must not mask the reverse case.
  const cases = [
    { di: 2, who: 'allavail', holiday: false }, { di: 3, who: 'allavail', holiday: true },
    { di: 0, who: 'all', holiday: false }, { di: 1, who: 'all', holiday: true },
  ]
  const iso = (di: number) => `2026-07-${13 + di}`
  for (const { di, who } of cases) {
    Object.assign(DAYS[di], { waves: [], dutywaves: [], sims: {}, allhands: [], notes: [],
      ground: [{ prog: 'Duty', str: '0900', end: '1300', who }] })
  }
  ensureRowIds(DAYS)
  settleWorld()
  for (const { di, who, holiday } of cases) {
    const date = iso(di)
    const label = `${who} holiday ${holiday ? 'revoked' : 'declared'}`
    const sign = () => Object.assign(signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
    const issued = () => {
      runOilPass()
      return people.map(id => getState().wars[0]!.grid[id]?.[date] ?? '-')
    }
    const pending = () => dayPendingItems(di).map(item => item.kind)
    const before = holiday ? ['HO', 'HO'] : ['-', '-']
    const after = holiday ? ['-', '-'] : ['HO', 'HO']
    if (holiday) setDayEvent(date, 0, 'PH')
    sign()
    setDayApproved(di, true)
    expect(dayApproved(di)).toBe(true)
    expect(pending()).toEqual([])
    expect(issued()).toEqual(before)
    setDayEvent(date, 0, holiday ? '' : 'PH')
    const working = oilDayFigures(di)
    expect(people.map(id => working[id] ?? '-')).toEqual(after)
    expect(issued()).toEqual(before)
    expect.soft(pending(), label + ' — pending changes').toEqual(['oil'])
    expect(globalUndo().ok).toBe(true)
    expect(pending()).toEqual([])
    expect(globalRedo().ok).toBe(true)
    expect.soft(pending(), label + ' after Redo').toEqual(['oil'])
    loadWeek('20/07/2026')
    loadWeek('13/07/2026')
    expect(dayApproved(di)).toBe(true)
    expect(issued()).toEqual(before)
    expect.soft(pending(), label + ' after reloading the week').toEqual(['oil'])
    sign()
    publishALDay(di)
    expect.soft(issued(), label + ' after amendment').toEqual(after)
  }
})
