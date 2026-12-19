// @vitest-environment jsdom
/* Escape reached the input and the person window through the bell (chat 481, 19 Dec 26). */
import './escape'
import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { initStore, notify, setSession } from '../state/store'
import { ARM, armSlot, disarmSlot, setBoardDay, setChgWin, setPage, SBDAY } from '../state/view'
import { routeKeyDown } from './textedit'
import { txtGet } from '../engine/slots'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { ensureRowIds } from '../engine/rowids'
import { getState, initStore as initWar } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { PersonWindow } from '../leavewar/ui/PersonWindow'
import { BellButton, BellList } from './topbits'
import * as pops from './pops'
import { BELLLIST, setAvailWin, setBellList, setInpEdit, setOilList } from './pops'
import { InputEditor } from './InputWindow'
import { TypeLegend } from './TypeLegend'
import { SchedBoard } from './SchedBoard'
import { openScheduler } from './board'
import { AvailWindow } from './AvailWindow'
import { openAvailWinFrom } from './availopen'
import { ChangesWindow } from './ChangesWindow'
import { openChanges } from './changesopen'
import { OilDayList } from './OilDayList'
import { _resetFloatWins } from './winorder'

const find = (selector: string) => document.querySelector<HTMLElement>(selector)
const esc = (isComposing = false) => fireEvent.keyDown(document.activeElement!, { key: 'Escape', isComposing })
const list = () => screen.queryByTestId('bell-list')
function ring() {
  const bell = find(SBDAY == null ? '#notifyBell' : '#sbBell')!
  bell.focus()
  fireEvent.click(bell)
  expect(list()).toBeTruthy()
}

beforeEach(() => {
  document.addEventListener('keydown', routeKeyDown)
  initStore()
  setSession({ user: 'a', role: 'admin' })
  initWar(memoryBackend())
  setPage('editsched')
  render(<><BellButton id="notifyBell" /><BellList /></>)
})
afterEach(() => {
  document.removeEventListener('keydown', routeKeyDown)
  cleanup()
  setBellList(false); setInpEdit(null); setAvailWin(null); setChgWin(null); setOilList(null)
  setBoardDay(null); _resetFloatWins(); setSession(null)
})

it('moving on from the bell lets Escape restore take-off', () => {
  render(<SchedBoard />)
  act(() => openScheduler(2))
  ring()
  const box = find('#sbBoard input.tm[data-bfld$=".to"]') as HTMLInputElement
  const old = box.value, saved = txtGet(box.dataset.bfld!)
  act(() => box.focus())
  fireEvent.input(box, { target: { value: '23:59' } })
  esc()
  expect(box.value).toBe(old)
  expect(document.activeElement).not.toBe(box)
  expect(txtGet(box.dataset.bfld!)).toBe(saved)
  expect(list()).toBeNull()
})

it('only a new focus outside the bell and Timing closes the list', () => {
  render(<><TypeLegend /><button className="timing-pill" /><div className="floatwin" data-bystander=""><button /></div></>)
  fireEvent.click(find('#notifyBell')!)
  fireEvent.focusIn(document.body)
  find('.timing-pill')!.focus()
  find('[data-bystander] button')!.focus()
  expect(list()).toBeTruthy()
  const help = find('#inTypeHelp')!
  act(() => help.focus())
  expect(list()).toBeNull()
  fireEvent.click(help)
  expect(find('#inTypePop')).toBeTruthy()
  esc()
  expect(find('#inTypePop')).toBeNull()
})

it('composing in board remarks keeps the words and the caret', () => {
  render(<SchedBoard />)
  act(() => openScheduler(2))
  const box = find('#sbBoard [data-bfld^="fr:2."]') as HTMLTextAreaElement
  box.focus()
  fireEvent.input(box, { target: { value: 'Unfinished' } })
  expect(esc(true)).toBe(true)
  expect(fireEvent.keyDown(box, { key: 'Escape', isComposing: true, repeat: true })).toBe(true)
  expect(box.value).toBe('Unfinished')
  expect(document.activeElement).toBe(box)
})

function edit() {
  setPage('inputs')
  setInpEdit({ _new: true, _calendar: true, _ctx: 'i', person: 'bane', type: 'Meeting', date: 'Oct 14', allday: false, s: 600, e: 660 })
  render(<InputEditor />)
  const remarks = find('#inpEditRmk')!
  remarks.focus()
  fireEvent.input(remarks, { target: { value: 'Preserve these words' } })
  ring()
}

/* A held Escape reached the seat through the list or Changes (chat 481, 19 Dec 26). */
const repeat = () => fireEvent.keyDown(document.activeElement!, { key: 'Escape', repeat: true })
it.each(['Edit Schedule', 'board'])('%s keeps a picked seat under a held Escape', page => {
  render(<><SchedBoard /><ChangesWindow /></>)
  if (page === 'board') act(() => openScheduler(1))
  try {
    act(() => { armSlot('d:1.0.0'); notify() })
    for (const layer of ['Changes', 'bell', 'both']) {
      if (layer !== 'bell') act(() => openChanges('week', 'all'))
      if (layer !== 'Changes') ring()
      expect(ARM).toBeTruthy()
      esc()
      expect(list()).toBeNull()
      repeat(); repeat()
      expect(ARM, layer).toBeTruthy()
      if (layer === 'both') {
        expect(find('.chgwin:not([hidden])')).toBeTruthy()
        esc()
      }
      expect(find('.chgwin:not([hidden])')).toBeNull()
      expect(ARM).toBeTruthy()
    }
    esc()
    expect(ARM).toBeNull()
    expect(SBDAY).toBe(page === 'board' ? 1 : null)
  } finally {
    act(() => disarmSlot())
  }
})

it('the bell stops repeats without closing or reaching the discard question', () => {
  edit()
  expect(repeat()).toBe(false)
  expect(list()).toBeTruthy()
  esc()
  expect(list()).toBeNull()
  repeat()
  expect(screen.queryByTestId('inped-escask')).toBeNull()
  esc()
  expect(screen.queryByTestId('inped-escask')).toBeTruthy()
})

it('typed input: first the list, then the discard question, keeping the words', () => {
  edit()
  esc()
  expect(screen.queryByTestId('inped-escask')).toBeNull()
  expect(list()).toBeNull()
  expect((find('#inpEditRmk') as HTMLInputElement).value).toBe('Preserve these words')
  esc()
  expect(screen.getByTestId('inped-escask').textContent).toContain('Close it and lose them?')
  expect((find('#inpEditRmk') as HTMLInputElement).value).toBe('Preserve these words')
})

it('composing text: neither the list nor the editor acts on Escape', () => {
  edit()
  expect(esc(true)).toBe(true)
  expect(list()).toBeTruthy()
  expect(screen.queryByTestId('inped-escask')).toBeNull()
})

function Person() {
  const [open, setOpen] = useState(true)
  return open ? <PersonWindow person={getState().people[0]!} since={null} hasRow
    onClose={() => setOpen(false)} onGo={() => {}} onOil={() => {}} /> : null
}

function checkOrder(selector: string) {
  expect(find(selector)).toBeTruthy()
  ring()
  esc()
  expect(find(selector), 'first Escape left the older window open').toBeTruthy()
  expect(list()).toBeNull()
  expect(BELLLIST).toBe(false)
  const allowed = repeat()
  expect(repeat()).toBe(false)
  expect(find(selector), 'holding Escape left the older window open').toBeTruthy()
  expect(allowed).toBe(false)
  esc()
  expect(find(selector), 'second Escape closed the older window').toBeNull()
}

it('first the list, then the Leave War person window', () => {
  setPage('leavewar')
  render(<Person />)
  checkOrder('[data-testid="person-window"]')
})

it('first the list, then the board', () => {
  render(<SchedBoard />)
  act(() => openScheduler(1))
  ring()
  /* Observe the board's own check on the way down, before the bell stops the key. */
  const check = vi.spyOn(pops, 'windowOverSchedule')
  try {
    esc()
    expect(check).toHaveBeenCalledOnce()
    expect(list()).toBeNull()
    expect(SBDAY).toBe(1)
    expect(find('#schedBoard:not([hidden])')).toBeTruthy()
  } finally { check.mockRestore() }
  esc()
  expect(SBDAY).toBeNull()
  expect(find('#schedBoard:not([hidden])')).toBeNull()
})

it('first the list, then ALL AVAIL, leaving the board open', () => {
  const old = DAYS[1].ground
  const { oilSentinel, oilDayISO } = HOOKS
  try {
    HOOKS.oilSentinel = () => ['bane', 'freak']
    HOOKS.oilDayISO = di => '2026-07-' + (13 + di)
    DAYS[1].ground = [{ prog: 'OPS BRIEF', str: '0900', end: '1000', who: 'allavail' }]
    ensureRowIds(DAYS)
    render(<><SchedBoard /><AvailWindow /></>)
    act(() => openScheduler(1))
    act(() => { openAvailWinFrom(find('#sbBoard [data-oilsent]')!); notify() })
    checkOrder('.availwin:not([hidden])')
    expect(SBDAY).toBe(1)
  } finally {
    DAYS[1].ground = old
    HOOKS.oilSentinel = oilSentinel; HOOKS.oilDayISO = oilDayISO
  }
})

it('first the list, then Changes', () => {
  render(<ChangesWindow />)
  act(() => openChanges('week', 'all'))
  checkOrder('.chgwin:not([hidden])')
})

it('first the list, then the movable OIL list', () => {
  render(<OilDayList />)
  act(() => { setOilList({ from: '2026-07-14', to: '2026-07-14', name: 'Test Day' }); notify() })
  checkOrder('[data-testid="win-oilday"]')
})

it.each(['before', 'after'])('the type legend starts listening %s the bell opens', order => {
  render(<TypeLegend />)
  if (order === 'after') ring()
  fireEvent.click(find('#inTypeHelp')!)
  if (order === 'before') ring()
  expect(find('#inTypePop')).toBeTruthy()
  esc()
  expect(list()).toBeNull()
  expect(find('#inTypePop')).toBeTruthy()
  esc()
  expect(find('#inTypePop')).toBeNull()
})
