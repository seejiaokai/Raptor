// @vitest-environment jsdom
// D4240, D4271–3. Real commands and both stores. Like Matrix, redraw on a store change and close on success.
import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { activeEnvelope, CmdRefused, setConflictChecker } from '../../command'
import { HOOKS, storeBackend } from '../../engine/hooks'
import { UNREADABLE_WEEK_NOTE } from '../../engine/publish'
import { stashDrop, stashPut } from '../../engine/weekstash'
import { INPUTS } from '../../engine/inputs'
import { accountsLoad, sessionFor, signIn } from '../../state/accounts'
import { initStore as initApp, notify, resetSession } from '../../state/store'
import { _resetTimeline, _timelineEntries } from '../../undo/timeline'
import { setMemberTodayForTests } from '../engine/opendates'
import { projectPeople } from '../state/raptorRoster'
import { lwLeft, setLwOnScreen } from '../state/screen'
import { memoryBackend } from '../state/storage'
import { getState, initStore, lwHistInit, recordsAt, setBidStates, setCell, setPeople, setPostIn } from '../state/store'
import { postOut, wireLeaveWarSync } from '../sync'
import { SelectSheet } from './SelectSheet'
import { useVersion } from './useStore'
import { tapClock } from './secondtap'

const pid = 'bane', from = '2026-07-20', to = '2026-07-21'
const cells = [from, to].map(date => ({ personId: pid, date }))
const sel = { people: [pid], from, to, cells }
const el = (id: string) => screen.getByTestId('sel-' + id)
const click = (id: string) => fireEvent.click(el(id))
const type = (value: string) => fireEvent.change(el('remarks'), { target: { value } })
const bids = () => cells.map(c => recordsAt(pid, c.date))
const history = () => _timelineEntries().map(e => e.type)
const backend = storeBackend.impl
const inputs = structuredClone(INPUTS)
let now = 0

beforeEach(() => {
  now = 0
  vi.spyOn(tapClock, 'now').mockImplementation(() => now)
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-07-15T12:00:00Z'))
  setMemberTodayForTests('2026-07-15')
  const mem: Record<string, string> = {}
  storeBackend.impl = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, keys: () => Object.keys(mem) }
  initStore(memoryBackend())
  initApp()
  accountsLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  resetSession(sessionFor(signIn('ad', 'a')))
  notify()
  setLwOnScreen(true)
  _resetTimeline()
  lwHistInit()
})

afterEach(() => {
  setConflictChecker(null)
  cleanup()
  lwLeft()
  resetSession(null)
  _resetTimeline()
  setMemberTodayForTests(null)
  storeBackend.impl = backend
  INPUTS.splice(0, INPUTS.length, ...structuredClone(inputs))
  vi.restoreAllMocks()
  vi.useRealTimers()
})

function Window() {
  useVersion()
  const [closed, close] = useState(false)
  return closed ? null : <SelectSheet sel={sel} people={() => 'Hex'} role={getState().role} canDecide
    onClose={() => close(true)} onDone={(_, stay) => { if (!stay) close(true) }} onMove={() => close(true)}
    onPostOut={(id, date, outcome, refused) => postOut(id, date, outcome, refused) ? undefined : 'Posting rejected'}
    onPostIn={(id, date) => setPostIn(id, date) ? undefined : 'Posting rejected'} />
}

function open(mode: 'both' | 'one' | 'refused' = 'both') {
  for (const c of mode === 'one' ? cells.slice(0, 1) : cells) expect(setCell(pid, c.date, 'LL', { remarks: 'Trip' })).toBe(true)
  if (mode === 'refused') expect(setBidStates(cells, 'refused').decided).toBe(2)
  render(<Window />)
  type('Private')
}

function block(command: string) {
  setConflictChecker(() => activeEnvelope()?.type === command ? 'stale revision for a private key' : null)
}

function checkNote(row: string) {
  const note = screen.queryByTestId('sel-blocked')
  expect(note, row).toBeTruthy()
  expect(screen.getAllByTestId('sel-blocked')).toHaveLength(1)
  expect(note!.matches('.bp-err.bp-blocked.in-sheet')).toBe(true)
  expect(note!.querySelector('b')?.textContent).toBe('Blocked:')
  expect(note!.querySelector('.bk-sign')).toBeTruthy()
  const target = document.querySelector(row)!
  if (row === leave) expect(target.firstElementChild).toBe(note)
  else expect(target.previousElementSibling).toBe(note!.parentElement)
  expect(screen.queryByTestId('sel-note')).toBeNull()
  expect(screen.queryByTestId('sel-oil-err')).toBeNull()
  expect(note!.textContent).not.toContain('private key')
  return note!.textContent!
}

const leave = '[aria-label="Which leave"]'
const acts = '.bp-acts'
const presses = [
  ['file-OD', 'lw.file', leave], ['file-CSE', 'lw.file', leave], ['file-ATCH', 'lw.file', leave],
  ['file-OTH', 'lw.file', leave], ['oil', 'lw.award', '.oil-amount'], ['pending', 'lw.edit', leave],
  ['approved', 'lw.placeApproved', leave], ['approve', 'lw.decide', acts], ['refuse', 'lw.decide', acts],
  ['delete', 'lw.edit', acts], ['move', 'lw.reqmeta', acts],
] as const

it.each(presses)('N5 D4271 final refusal of %s keeps the draft and puts one grey note at its row', (button, command, row) => {
  open()
  if ((el('approve-tick').getAttribute('aria-checked') === 'true') !== (button === 'approved')) click('approve-tick')
  const before = structuredClone([bids(), history(), INPUTS])
  block(command)
  if (button === 'file-ATCH' || button === 'file-OTH') click('more')
  click(button === 'pending' || button === 'approved' ? 'OL' : button)
  if (button === 'oil') click('oil-give')
  if (button === 'delete') { now += 600; click('delete') }
  expect(checkNote(row)).toContain('20–21 Jul')
  expect(el('remarks')).toHaveProperty('value', 'Private')
  expect([bids(), history(), INPUTS]).toEqual(before)
})

it.each(['blocked', 'warn'])('N6 D4273 the door’s %s note is said once inside the window', kind => {
  open()
  const toast = vi.spyOn(HOOKS, 'toast').mockImplementation(() => {})
  const clash = 'OL already there'
  if (kind === 'blocked') stashPut('20/07/2026', '{"unreadable":true}')
  setConflictChecker(() => {
    HOOKS.toast(kind === 'blocked' ? UNREADABLE_WEEK_NOTE : clash, kind)
    throw new CmdRefused(clash)
  })
  try { click('refuse') } finally { if (kind === 'blocked') stashDrop('20/07/2026') }
  expect(toast).not.toHaveBeenCalled()
  const text = checkNote(acts)
  expect(text.split(kind === 'blocked' ? 'saved copy' : clash)).toHaveLength(2)
  if (kind === 'blocked') expect(text).toContain('week of 20 Jul could')
})

it('N7 D4185 FCL keeps the amber replacement warning but replaces the last refusal', () => {
  open('refused')
  const amber = el('refused-note').textContent
  setConflictChecker(() => 'conflict')
  click('delete')
  now += 600
  click('delete')
  click('FCL')
  expect(el('refused-note').textContent).toBe(amber)
  expect(el('refused-note').parentElement?.nextElementSibling?.matches('.bp-dur')).toBe(true)
  checkNote(leave)
})

it('N8 D4272 the question precedes Actions, 100 ms does nothing and 600 ms deletes', () => {
  open()
  const before = structuredClone(bids())
  click('delete')
  expect.soft(el('note').parentElement?.nextElementSibling?.matches(acts)).toBe(true)
  now += 100
  click('delete')
  expect(bids()).toEqual(before)
  now += 500
  click('delete')
  expect(bids()).toEqual([[], []])
  expect(screen.queryByTestId('select-sheet')).toBeNull()
})

it('N9 D4272 a refused Delete keeps its height and asks again before another try', () => {
  open()
  const before = structuredClone(bids())
  block('lw.edit')
  click('delete')
  now += 500
  click('delete')
  setConflictChecker(null)
  checkNote(acts)
  expect(el('delete').classList.contains('held')).toBe(true)
  expect(el('delete').classList.contains('armed')).toBe(false)
  expect(el('delete').lastElementChild?.textContent).toBe('Delete')
  now += 600
  click('delete')
  expect(el('note').textContent).toContain('Tap Delete again')
  expect(bids()).toEqual(before)
})

it('N10 D4272 partial Approve cancels Delete even while the window stays up', () => {
  open('one')
  click('delete')
  click('approve')
  expect(el('note').textContent).toContain('skipped')
  expect(el('delete').textContent).toBe('Delete')
  now += 600
  click('delete')
  expect(el('note').textContent).toContain('Tap Delete again')
})

it.each(['out', 'in'])('N11 D4271 final refusal of Post %s reaches the posting row', direction => {
  open()
  click('more')
  click('post' + direction)
  block(direction === 'out' ? 'lw.postout' : 'lw.edit')
  click(direction === 'out' ? 'po-confirm' : 'pi-confirm')
  expect(checkNote('.po-foot')).toContain('changed')
})

it.each(['out', 'in'])('N12 D4240 Post %s went through before a refused edit', direction => {
  open()
  click('more')
  click('post' + direction)
  block('lw.reqmeta')
  click(direction === 'out' ? 'po-confirm' : 'pi-confirm')
  const text = checkNote('.po-foot')
  expect(text).toContain('posting ' + direction)
  expect(text).toContain('20 Jul went through')
  expect(text).not.toContain('Nothing was saved')
  expect(text).toContain('remark')
})

it('N13 D4272 a held Enter cannot confirm a Delete even after 600 ms', () => {
  open()
  const before = structuredClone(bids())
  click('delete')
  now += 600
  const key = { key: 'Enter', repeat: true }
  // jsdom does not perform the browser's default button activation.
  if (fireEvent.keyDown(el('delete'), key)) click('delete')
  expect(bids()).toEqual(before)
  expect(el('delete').classList.contains('armed')).toBe(true)
})

it('N14 D4271 typing and Duration keep the note, a new press and leaving the page clear it', () => {
  open()
  block('lw.decide')
  click('approve')
  const text = checkNote(acts)
  type('Other')
  click('portion-am')
  expect(checkNote(acts)).toBe(text)
  click('delete')
  expect(screen.queryByTestId('sel-blocked')).toBeNull()
  click('refuse')
  checkNote(acts)
  act(() => lwLeft())
  expect(screen.queryByTestId('sel-blocked')).toBeNull()
})
