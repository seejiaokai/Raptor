// @vitest-environment jsdom
/* THE AMOUNT GRANT OIL OPENS ON, OVER A RANGE PICKED IN THE ONE-DAY WINDOW, IS WHAT A DRAG OVER THOSE DAYS OPENS ON (D1394: an FO for a
   whole-day Duration, an HO for a morning or afternoon; D335: a range picked there acts as a drag). Two blind readers of the look-back's OIL
   check, 28 Dec 26: AM over three days opened on "Give FO" and saved three whole days. And what an earlier press said of other days goes once
   the days are changed, and a save that is refused never closes a window as if it had given. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify } from '../../state/store'
import { deletePerson } from '../../state/person-delete'
import { setConflictChecker } from '../../command'
import { warSheetCounts } from '../../state/guard'
import { fileAbsence } from '../testkit'
import { awardsOnDay, grantOilDays, setDayAward } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { Matrix } from './Matrix'

useMsqWorld()
afterEach(() => { cleanup(); setLwOnScreen(false); setConflictChecker(null as any) })

const RANGER = 'bane', PISTON = 'pump'
const DAYS = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17'] as const
const el = (id: string) => screen.getByTestId(id)
const click = (id: string) => act(() => { fireEvent.click(el(id)) })
const day = (i: number) => click('span-day-' + DAYS[i])
const give = () => el('oil-give').textContent
const awards = (pid: string) => DAYS.map(d => awardsOnDay(pid, d).map(a => a.amount))
function opened(pid: string, i: number) {
  setLwOnScreen(true)
  render(<Matrix />)
  click(`cell-${pid}-${DAYS[i]}`)
}

for (const [half, said, each] of [['am', 'Give HO', 0.5], ['pm', 'Give HO', 0.5], ['full', 'Give FO', 1]] as const) it(`Duration ${half} over three days: "${said}", and that on each`, () => {
  signInAs('saber')
  opened(PISTON, 1)
  click('span-range'); day(3)
  click('portion-' + half)
  click('bid-oil')
  expect(give()).toBe(said)
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [each], [each], [each], []])
})

it('the range picked, or dropped, with Grant OIL already open picks the amount again; one he chose himself stays', () => {
  signInAs('saber')
  act(() => { expect(setDayAward(PISTON, DAYS[1], 2, { note: 'earlier' })).toBeNull() })
  opened(PISTON, 2)
  click('portion-am')
  click('bid-oil')
  expect(give(), 'one day: as it was, a day').toBe('Give FO')
  click('span-range'); day(4)
  expect(give(), 'a range: what a drag opens on').toBe('Give HO')
  click('oil-pick-fo')
  day(2); day(3)
  expect(give(), 'his own pick outlasts another range').toBe('Give FO')
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [2], [1], [1], []])
})

it('…and back to the one day alone, the amount is the one day’s again', () => {
  signInAs('saber')
  opened(PISTON, 1)
  click('portion-pm')
  click('span-range'); day(3)
  click('bid-oil')
  expect(give()).toBe('Give HO')
  day(1)
  click('span-range')
  expect(give()).toBe('Give FO')
})

it('"Blocked: …" said of days he may not have goes once the days are changed', () => {
  signInAs('saber')
  fileAbsence(RANGER, 'OD', DAYS[1], DAYS[1])
  expect(deletePerson(RANGER)).toBeNull()
  act(() => { notify() })
  opened(RANGER, 1)
  click('span-range'); day(3)
  day(2); day(3)
  click('bid-oil')
  click('oil-give')
  expect(awards(RANGER)).toEqual([[], [], [], [], []])
  expect(el('oil-err').textContent).toMatch(/Blocked:.*Ranger.*15 Jul/)
  expect(el('oil-err').compareDocumentPosition(el('oil-pick-ho')) & Node.DOCUMENT_POSITION_FOLLOWING, 'above Days, as in the drag window: Give does not move').toBeTruthy()
  day(0); day(1)
  expect(screen.queryByTestId('oil-err')?.textContent ?? '', 'he has picked earlier days: the line is spent').toBe('')
  click('oil-give')
  expect(awards(RANGER)).toEqual([[1], [1], [], [], []])
})

it('a save refused with nobody left out: the window stays and says so, over a range and by the door itself', () => {
  signInAs('saber')
  opened(PISTON, 1)
  click('span-range'); day(3)
  click('bid-oil')
  setConflictChecker(() => 'someone else changed it first')
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [], [], [], []])
  expect(screen.queryByTestId('bid-picker'), 'a window that closes says it was given').toBeTruthy()
  expect(el('oil-err').textContent).not.toBe('')
  expect(typeof grantOilDays([{ personId: PISTON, date: DAYS[1] }], 1, {}), 'the drag window reads the same answer').toBe('string')
})

it('the amount the app picked is nothing he typed: only the boxes he changed are counted for "Discard what you typed?" (D3413, D3613)', () => {
  signInAs('saber')
  opened(PISTON, 1)
  const boxes = () => warSheetCounts().map(c => c.boxes)
  click('portion-am')
  click('span-range'); day(3)
  expect(boxes(), 'the Duration and the range').toEqual([2])
  click('bid-oil')
  expect(give()).toBe('Give HO')
  expect(boxes(), 'HO is the app’s').toEqual([2])
  click('oil-pick-fo')
  expect(boxes(), 'FO is his').toEqual([3])
  click('oil-pick-ho')
  expect(boxes(), 'back as it opened').toEqual([2])
})
