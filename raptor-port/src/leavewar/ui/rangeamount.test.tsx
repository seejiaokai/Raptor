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
const pointed = document.elementFromPoint
afterEach(() => { cleanup(); setLwOnScreen(false); setConflictChecker(null as any); document.elementFromPoint = pointed })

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

/* "ALL 3 DAYS" OF AN ENTRY FILED ON THE INPUTS PAGE GRANTS AS A DRAG DOES (D1565, D1394), SO IT OPENS AS ONE (a blind reader, 28 Dec 26) */
for (const [type, half] of [['OD', 'am'], ['OML', 'pm']] as const) it(`all days of an ${type}, Duration ${half}: "Give HO", and that on each; the day alone picked, the day's own amount`, () => {
  signInAs('saber')
  fileAbsence(PISTON, type, DAYS[1], DAYS[3])
  act(() => { notify() })
  opened(PISTON, 2)
  expect(el('scope-all').getAttribute('aria-pressed')).toBe('true')
  click('portion-' + half)
  click('bid-oil')
  expect(give()).toBe('Give HO')
  click('scope-day')
  expect(give(), 'one day: as it was, a day').toBe('Give FO')
  click('scope-all')
  expect(give()).toBe('Give HO')
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [0.5], [0.5], [0.5], []])
})

it('all days of an OD, Grant OIL opened on the day alone and the Duration pressed after: "All 3 days" takes the Duration lit then', () => {
  signInAs('saber')
  fileAbsence(PISTON, 'OD', DAYS[1], DAYS[3])
  act(() => { notify() })
  opened(PISTON, 2)
  click('scope-day')
  click('bid-oil')
  click('portion-am')
  expect(give(), 'a Duration pressed with the days unchanged moves nothing').toBe('Give FO')
  click('scope-all')
  expect(give()).toBe('Give HO')
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [0.5], [0.5], [0.5], []])
})

it('one range straight to another: the days are named by their last as by their first, so the Duration lit then counts', () => {
  signInAs('saber')
  opened(PISTON, 1)
  click('span-range')
  day(3)
  click('bid-oil')
  day(2)
  click('portion-am')
  expect(give(), 'the days unchanged').toBe('Give FO')
  day(4)
  expect(give()).toBe('Give HO')
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [], [0.5], [0.5], [0.5]])
})

it('several days open with no reason and no giver, whatever the day tapped holds: nobody chose them for the others (D1394); the one day keeps its own', () => {
  signInAs('saber')
  act(() => { expect(setDayAward(PISTON, DAYS[1], 1, { note: 'Sat sim', givenBy: 'Boss' })).toBeNull() })
  opened(PISTON, 1)
  const words = () => ['oil-why', 'oil-given-by'].map(id => (el(id) as HTMLInputElement).value)
  click('bid-oil')
  expect(words()).toEqual(['Sat sim', 'Boss'])
  click('span-range'); day(3)
  expect(words()).toEqual(['', ''])
  expect(warSheetCounts().map(c => c.boxes), 'the range alone is his').toEqual([1])
  act(() => { fireEvent.change(el('oil-why'), { target: { value: 'Recalled' } }) })
  day(1)
  click('span-range')
  expect(words(), 'what he typed stays, the giver is the day’s again').toEqual(['Recalled', 'Boss'])
  click('span-range'); day(3)
  click('oil-give')
  expect(DAYS.map(d => awardsOnDay(PISTON, d).map(a => [a.amount, a.reason, a.givenBy ?? '']))).toEqual(
    [[], [[1, 'Sat sim', 'Boss'], [1, 'Recalled', '']], [[1, 'Recalled', '']], [[1, 'Recalled', '']], []])
})

/* THE DRAG WINDOW, THE SAME DAYS DRAGGED AGAIN: the window starts afresh on Whole day and keeps what he typed (a blind reader, 28 Dec 26: AM had
   picked HO, the second drag kept HO beside "Whole day", and three days were given as three halves; the same on the live app) */
function dragged() {
  const from = el('cell-pump-' + DAYS[1]), to = el('cell-pump-' + DAYS[3])
  document.elementFromPoint = () => to
  const at = { pointerId: 1, pointerType: 'mouse', button: 0, isPrimary: true, clientX: 30, clientY: 40, bubbles: true }
  act(() => {
    fireEvent.pointerDown(from, at)
    fireEvent.pointerMove(window, { ...at, clientX: 100 })
    fireEvent.pointerUp(window, { ...at, clientX: 100 })
    fireEvent.click(to, { ...at, clientX: 100, detail: 1 })
  })
}
for (const own of [false, true]) it(`the same days dragged again: ${own ? 'an amount he picked himself stays' : 'the amount the app had picked for AM goes with the AM'}`, () => {
  signInAs('saber')
  setLwOnScreen(true)
  render(<Matrix />)
  dragged()
  click('sel-portion-am')
  click('sel-oil')
  expect(el('sel-oil-give').textContent).toBe('Give HO')
  act(() => { fireEvent.change(el('sel-oil-why'), { target: { value: 'Recalled' } }) })
  if (own) { click('sel-oil-pick-fo'); click('sel-oil-pick-ho') }
  dragged()
  expect(el('sel-portion-full').getAttribute('aria-pressed'), 'the Duration starts afresh').toBe('true')
  expect((el('sel-oil-why') as HTMLInputElement).value, 'the reason he typed stays').toBe('Recalled')
  expect(el('sel-oil-give').textContent).toBe(own ? 'Give HO' : 'Give FO')
  expect(warSheetCounts().map(c => c.boxes), 'the reason, and his own amount').toEqual([own ? 2 : 1])
  click('sel-oil-give')
  const each = own ? 0.5 : 1
  expect(awards(PISTON)).toEqual([[], [each], [each], [each], []])
})
