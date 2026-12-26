// @vitest-environment jsdom
/* THE WORKING BEHIND AN AVAILABLE FIGURE COUNTS ITS OWN SQUADRON'S SANS MEN (D617, D637, D2622; the look-back's R6-7).
   A tap on an Available figure on the Leave War shows Required, Available, SANS committed to fly and Still needed. Still
   needed was worked from the war's own squadron's SANS men; the line above it counted every squadron's — so with the demo
   as it opens, 149's box for Tue 14 Jul said 1 SANS pilot and 1 SANS WSO were committed, both of them 142's, and the
   lines did not add up to the answer under them. */
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { signInAs, useMsqWorld, type Who } from '../test-support/msq-world'
import { PEOPLE, sansOn } from '../engine/people'
import { homeOn } from '../state/units'
import { commitInput } from '../ui/inputedit'
import { switchUnit } from '../state/store'
import { dayFacts, setFlyDays } from './sync'
import { worldUnit } from './state/store'
import { buildDays } from './engine/period'
import { FlyRows } from './ui/FlyRows'

useMsqWorld()
afterEach(cleanup)

/* the box one signed-in person opens by tapping each Available figure of a day, both seats */
function workings(iso: string) {
  render(<table><tbody><FlyRows days={buildDays(iso, iso)} admin /></tbody></table>)
  const out = (['p', 'w'] as const).map(seat => {
    fireEvent.click(screen.getByTestId(`avail-${seat}-${iso}`))
    const n = (line: string) => Number(screen.getByTestId(`fly-working-${line}`).querySelector('b')!.textContent)
    return { req: n('req'), avail: n('avail'), sans: n('sans'), need: n('need') }
  })
  cleanup()
  return out
}
const askFor = (iso: string) => {
  const f = dayFacts(iso)
  expect(setFlyDays([{ iso, cls: 'day', p: f.availP! + 2, w: f.availW! + 2 }]).ok).toBe(true)
}

it('D617, D2622: on the demo as it opens, 149’s box for Tue 14 Jul counts none of 142’s SANS men; 142’s counts its own', () => {
  const iso = '2026-07-14'
  const read = (who: Who, unit: string) => {
    signInAs(who)
    expect(worldUnit()).toBe(unit)
    askFor(iso)
    return workings(iso)
  }
  const at142 = read('saber', 'u142')
  expect(at142.map(w => w.sans)).toEqual([1, 1])          // Rebel and Zulu, 142's, offered to fly that day
  const at149 = read('kestrel', 'u149')
  expect(at149.map(w => w.sans)).toEqual([0, 0])
  /* and the box adds up, in both squadrons */
  for (const w of [...at142, ...at149]) expect(w.need).toBe(Math.max(0, w.req - w.avail - w.sans))
})

it('D617, D2622: an offer filed on 142 for a later day stays out of 149’s box, for 149’s member and for the master admin who picks 149', () => {
  const iso = '2026-07-20'
  signInAs('saber')
  const crew = ['FCP', 'RCP'].map(seat => Object.keys(PEOPLE).find(id =>
    PEOPLE[id].seat === seat && !PEOPLE[id].archived && !PEOPLE[id].deleted && sansOn(id, iso) && homeOn(id, iso) === 'u142')!)
  for (const person of crew) {
    expect(commitInput(null, { _new: true, person, type: 'SANS Availability', start: iso, end: '',
      allday: true, sTime: '06:00', eTime: '18:00', remarks: '', sans: { f: true } }, [person])).toBe(true)
  }
  expect(workings(iso).map(w => w.sans)).toEqual([1, 1])
  switchUnit('u149')
  expect(worldUnit(), '149’s war loads with the pick').toBe('u149')
  expect(workings(iso).map(w => w.sans)).toEqual([0, 0])
  signInAs('osprey')
  expect(worldUnit()).toBe('u149')
  expect(workings(iso).map(w => w.sans)).toEqual([0, 0])
})
