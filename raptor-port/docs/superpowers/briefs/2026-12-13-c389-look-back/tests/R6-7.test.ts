// @vitest-environment jsdom
import { createElement } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { acrossMove, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { PEOPLE, sansOn } from '../engine/people'
import { homeOn, unitsLoad } from '../state/units'
import { commitInput } from '../ui/inputedit'
import { dayFacts, flyAnswer, setFlyDays } from '../leavewar/sync'
import { worldUnit } from '../leavewar/state/store'
import { buildDays } from '../leavewar/engine/period'
import { FlyRows } from '../leavewar/ui/FlyRows'

useMsqWorld()
afterEach(cleanup)

it('D617 D2328 D2243 — each squadron explains its own SANS pilot and WSO commitments', () => {
  const iso = '2026-07-20'
  signInAs('saber')
  const crew = ['FCP', 'RCP'].map(seat => Object.keys(PEOPLE).find(id =>
    PEOPLE[id].seat === seat && !PEOPLE[id].archived && !PEOPLE[id].deleted &&
    sansOn(id, iso) && homeOn(id, iso) === 'u142')!)
  for (const person of crew) {
    expect(person).toBeTruthy()
    expect(commitInput(null, { _new: true, person, type: 'SANS Availability', start: iso, end: '',
      allday: true, sTime: '06:00', eTime: '18:00', remarks: '', sans: { f: true } }, [person])).toBe(true)
  }

  const check = (unit: string, phase: string, committed: number) => {
    signInAs(unit === 'u142' ? 'saber' : 'kestrel')
    expect(worldUnit()).toBe(unit)
    const { availP, availW } = dayFacts(iso)
    expect(availP).toBeGreaterThan(0)
    expect(availW).toBeGreaterThan(0)
    const avail = { p: availP!, w: availW! }
    const req = { p: avail.p + 2, w: avail.w + 2 }
    if (phase === 'before') expect(setFlyDays([{ iso, cls: 'day', ...req }]).ok).toBe(true)
    const answer = flyAnswer(iso)
    expect(answer.req).toEqual(req)
    render(createElement('table', null, createElement('tbody', null,
      createElement(FlyRows, { days: buildDays(iso, iso), admin: true }))))
    const figure = (line: string) => screen.getByTestId('fly-working-' + line).querySelector('b')!.textContent
    for (const seat of ['p', 'w'] as const) {
      const label = unit + ' ' + phase + ' move — ' + (seat === 'p' ? 'pilots' : 'WSOs')
      expect(answer.need[seat], label).toBe(2 - committed)
      fireEvent.click(screen.getByTestId('avail-' + seat + '-' + iso))
      expect(figure('req')).toBe(String(req[seat]))
      expect(figure('avail')).toBe(String(avail[seat]))
      expect(figure('need')).toBe(String(answer.need[seat]))
      expect.soft(figure('sans'), label + ' committed to fly').toBe(String(committed))
    }
    cleanup()
  }
  check('u142', 'before', 1)
  check('u149', 'before', 0)
  signInAs('saber')
  for (const id of crew) acrossMove(id, 'u142', 'u149')
  on(17)
  unitsLoad()
  check('u142', 'after', 0)
  check('u149', 'after', 1)
})
