// @vitest-environment jsdom
/* TAB INSIDE A WINDOW THAT TAKES THE PAGE AWAY, WHILE SOMETHING STANDS OPEN IN IT ("Open for bidding", its calendar for exact days): the
   shade is the window's, so Tab goes round the window, days and all, never round the calendar's own buttons (ui/sheetfocus.ts holding; the
   read of 23 Dec 26). */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import '../../ui/sheetfocus'
import { initStore, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { elevenCounters } from '../testkit'
import { OpenDatesSheet } from './OpenDatesSheet'

beforeEach(() => { initStore(memoryBackend()); elevenCounters(); setRole('admin') })
afterEach(cleanup)

const tab = async (from: HTMLElement, shiftKey = false) => {
  let left = true
  await act(async () => { from.focus(); left = fireEvent.keyDown(from, { key: 'Tab', shiftKey }) })
  return left   // true: nobody took the step, it is the browser's own
}
const foot = () => document.querySelector<HTMLElement>('.od-apply')!

it('the control: with no calendar open, Tab from a middle button of the window is the browser’s own step', async () => {
  render(<OpenDatesSheet onClose={() => {}} />)
  const more = screen.getByTestId('od-more')
  expect(await tab(more, true)).toBe(true)
  expect(document.activeElement).toBe(more)
})

it('the calendar for exact days open: Tab on one of its days is not thrown into the foot', async () => {
  render(<OpenDatesSheet onClose={() => {}} />)
  fireEvent.click(screen.getByTestId('od-more'))
  const day = screen.getByTestId('od-new-day-2026-03-10')
  const own = await tab(day)
  expect([own, foot().contains(document.activeElement)], 'the step is the browser’s, and the keys are not in the foot').toEqual([true, false])
})

it('…and from the foot’s Cancel, Shift+Tab goes back up into the window, not round the foot', async () => {
  render(<OpenDatesSheet onClose={() => {}} />)
  fireEvent.click(screen.getByTestId('od-more'))
  const cancel = screen.getByTestId('od-cancel')
  const own = await tab(cancel, true)
  expect([own, document.activeElement === cancel && !own ? 'held on Cancel' : 'free']).toEqual([true, 'free'])
})
