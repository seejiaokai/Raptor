// @vitest-environment jsdom
/* GRANT OIL OVER A RANGE PICKED IN THE ONE-DAY WINDOW GIVES IT ON EVERY DAY OF THE RANGE (D335: a range picked there widens
   what the sheet acts on, "as a drag across those days does"; D1394: one grant on each day picked, one reason for all;
   the look-back's OIL walk, 28 Dec 26, find B5). The window showed "14 Jul 26 – 16 Jul 26", gave the day tapped alone and
   closed without a word: somebody owed three days got one. The same on the live app. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify } from '../../state/store'
import { deletePerson } from '../../state/person-delete'
import { globalUndo } from '../../undo'
import { fileAbsence } from '../testkit'
import { awardsOnDay, setDayAward } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { Matrix } from './Matrix'

useMsqWorld()
afterEach(() => { cleanup(); setLwOnScreen(false) })

const RANGER = 'bane', PISTON = 'pump'
const DAYS = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17'] as const
const el = (id: string) => screen.getByTestId(id)
const click = (id: string) => act(() => { fireEvent.click(el(id)) })
const awards = (pid: string) => DAYS.map(d => awardsOnDay(pid, d).map(a => a.amount))
function opened(pid: string, day: string) {
  setLwOnScreen(true)
  render(<Matrix />)
  click(`cell-${pid}-${day}`)
}
const range = (to: string) => { click('span-range'); click(`span-day-${to}`) }

it('every day of the range gets its own award, one reason for all, and one Undo takes them all back', () => {
  signInAs('saber')
  opened(PISTON, DAYS[1])
  range(DAYS[3])
  click('bid-oil')
  act(() => { fireEvent.change(el('oil-why'), { target: { value: 'Recalled' } }) })
  click('oil-pick-ho')
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [0.5], [0.5], [0.5], []])
  expect(DAYS.slice(1, 4).map(d => awardsOnDay(PISTON, d)[0]!.reason)).toEqual(['Recalled', 'Recalled', 'Recalled'])
  expect(screen.queryByTestId('bid-picker'), 'the window closes on it').toBeNull()
  act(() => { globalUndo() })
  expect(awards(PISTON)).toEqual([[], [], [], [], []])
})

it('no range picked: the day tapped alone, as before', () => {
  signInAs('saber')
  opened(PISTON, DAYS[1])
  click('bid-oil')
  click('oil-pick-fo')
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [1], [], [], []])
})

it('a day in the range that holds OIL already keeps it and gets the new one beside it, as a drag does (D82)', () => {
  signInAs('saber')
  act(() => { expect(setDayAward(PISTON, DAYS[2], 1, { note: 'earlier' })).toBeNull() })
  opened(PISTON, DAYS[1])
  range(DAYS[3])
  click('bid-oil')
  click('oil-pick-ho')
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [0.5], [1, 0.5], [0.5], []])
})

it('an amount the app refuses gives nothing on any day, and the window stays with its reason', () => {
  signInAs('saber')
  opened(PISTON, DAYS[1])
  range(DAYS[3])
  click('bid-oil')
  act(() => { fireEvent.change(el('oil-days'), { target: { value: '0.3' } }) })
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [], [], [], []])
  expect(el('oil-err').textContent).toMatch(/Days come in halves/)
  act(() => { fireEvent.change(el('oil-days'), { target: { value: '1.5' } }) })
  click('oil-give')
  expect(awards(PISTON)).toEqual([[], [1.5], [1.5], [1.5], []])
})

it('D4491 — a range over the day of his delete gives the days before it, and the note says which', () => {
  signInAs('saber')
  fileAbsence(RANGER, 'OD', DAYS[1], DAYS[1])
  expect(deletePerson(RANGER)).toBeNull()       // today is Wed 15 Jul
  act(() => { notify() })
  opened(RANGER, DAYS[1])
  range(DAYS[3])
  click('bid-oil')
  click('oil-pick-ho')
  click('oil-give')
  expect(awards(RANGER)).toEqual([[], [0.5], [], [], []])
  expect(el('oil-left-words').textContent).toBe('OIL granted for 14 Jul only. Ranger was deleted from 15 Jul.')
})
