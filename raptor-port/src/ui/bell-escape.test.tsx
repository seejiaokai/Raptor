// @vitest-environment jsdom
/* Escape reached the input and the person window through the bell (chat 481, 19 Dec 26). */
import './escape'
import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { initStore, notify, setSession } from '../state/store'
import { ARM, armSlot, disarmSlot, setBoardDay, setChgWin, setPage, SBDAY } from '../state/view'
import { routeKeyDown } from './textedit'
import { routeMenuKey } from './interactions'
import { INPUTS, inpId } from '../engine/inputs'
import { NOTICES } from '../state/notices'
import { txtGet } from '../engine/slots'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { ensureRowIds } from '../engine/rowids'
import { getState, initStore as initWar } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { PersonWindow } from '../leavewar/ui/PersonWindow'
import { BellButton, BellList } from './topbits'
import { BELLLIST, INPEDIT, setAvailWin, setBellList, setInpEdit, setInsights, setOilList } from './pops'
import { DownloadedPage } from './pageload'
import { pageDownload, RETRY_MIN_MS } from './pagedownload'
import { InsightsModal } from './Modals'
import { DocConfirm } from './DocConfirm'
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
  document.addEventListener('keydown', routeMenuKey)
  initStore()
  setSession({ user: 'a', role: 'admin' })
  initWar(memoryBackend())
  setPage('editsched')
  render(<><BellButton id="notifyBell" /><BellList /></>)
})
afterEach(() => {
  document.removeEventListener('keydown', routeKeyDown)
  document.removeEventListener('keydown', routeMenuKey)
  cleanup()
  setInsights(false)
  setBellList(false); setInpEdit(null); setAvailWin(null); setChgWin(null); setOilList(null)
  setBoardDay(null); _resetFloatWins(); setSession(null)
})

/* jsdom leaves Enter's click to us (chat 481, 20 Dec 26). */
function enter(button: HTMLElement, stillOpen: boolean) {
  expect(document.activeElement).toBe(button)
  expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(true)
  expect(BELLLIST, 'before the click').toBe(stillOpen)
  fireEvent.click(button)
}

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('focus can pass an outside button and reach a notice with Enter', () => {
  render(<><button id="outside" /><InputEditor /></>)
  const row = INPUTS[0]
  NOTICES.push({ id: 'bell-focus', to: 'bane', by: 'stiff', at: Date.now(), iid: inpId(row),
    name: row.type, day: '2026-07-14', what: [{ k: 'rmk' }] })
  try {
    ring()
    const line = screen.getByTestId('bell-line-bell-focus')
    act(() => find('#outside')!.focus())
    expect(list()).toBeTruthy()
    line.focus()
    expect(list()).toBeTruthy()
    enter(line, true)
    expect(list()).toBeNull()
    expect(INPEDIT).toBe(row)
    expect(find('#inpEditRmk')).toBeTruthy()
  } finally { NOTICES.pop() }
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('a failed Retry puts the keys back on Retry without closing the list', async () => {
  setPage('tracker')
  const download = pageDownload(async () => { throw new Error('Failed to fetch dynamically imported module') }, 'src/tracker/TrackerPage.tsx')
  vi.stubGlobal('fetch', async () => ({ ok: false }))
  try {
    render(<DownloadedPage page="tracker" name="the Tracker" download={download} active />, { onCaughtError: () => {} })
    const retry = await screen.findByTestId('page-load-retry')
    vi.useFakeTimers()
    fireEvent.click(retry)
    expect(screen.queryByTestId('page-load-retry')).toBeNull()
    ring()
    await act(async () => { await vi.advanceTimersByTimeAsync(RETRY_MIN_MS) })
    expect(document.activeElement).toBe(screen.getByTestId('page-load-retry'))
    expect(list()).toBeTruthy()
  } finally { vi.useRealTimers(); vi.unstubAllGlobals() }
})

function takeoff() {
  render(<SchedBoard />)
  act(() => openScheduler(2))
  return find('#sbBoard input.tm[data-bfld$=".to"]') as HTMLInputElement
}

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it.each(['digit', 'input alone'])('%s closes the list and Escape restores take-off without saving', how => {
  const box = takeoff()
  ring()
  const old = box.value, saved = txtGet(box.dataset.bfld!)
  act(() => box.focus())
  expect(list()).toBeTruthy()
  if (how === 'digit') {
    expect(fireEvent.keyDown(box, { key: '2' })).toBe(true)
    expect(list()).toBeNull()
  }
  fireEvent.input(box, { target: { value: '23:59' } })
  expect(list()).toBeNull()
  expect(box.value).toBe('23:59')
  expect(document.activeElement).toBe(box)
  esc()
  expect(box.value).toBe(old)
  expect(document.activeElement).not.toBe(box)
  expect(txtGet(box.dataset.bfld!)).toBe(saved)
  expect(list()).toBeNull()
  expect(SBDAY).toBe(2)
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('without typing, Escape closes only the list, then leaves take-off', () => {
  const box = takeoff()
  ring()
  act(() => box.focus())
  expect(list()).toBeTruthy()
  expect(esc()).toBe(false)
  expect(list()).toBeNull()
  expect(document.activeElement).toBe(box)
  esc()
  expect(document.activeElement).not.toBe(box)
  expect(SBDAY).toBe(2)
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('a mouse press on the bell can leave the caret and the unsaved time behind', () => {
  const box = takeoff()
  const old = box.value, saved = txtGet(box.dataset.bfld!)
  box.focus()
  fireEvent.input(box, { target: { value: '23:59' } })
  const bell = find('#sbBell')!
  fireEvent.pointerDown(bell)
  fireEvent.click(bell)
  expect(list()).toBeTruthy()
  expect(document.activeElement).toBe(box)
  esc()
  expect(list()).toBeNull()
  expect(document.activeElement).toBe(box)
  expect(box.value).toBe('23:59')
  expect(txtGet(box.dataset.bfld!)).toBe(saved)
  esc()
  expect(box.value).toBe(old)
  expect(SBDAY).toBe(2)
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('keys on the page or in Timing leave the list, Escape on folded Timing takes it', () => {
  render(<><button className="timing-pill" /><div className="floatwin" data-bystander=""><input /></div></>)
  ring()
  fireEvent.focusIn(document.body)
  fireEvent.keyDown(document.body, { key: 'a' })
  fireEvent.keyDown(document.documentElement, { key: 'Enter' })
  find('.timing-pill')!.focus()
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' })
  const inside = find('[data-bystander] input')!
  inside.focus()
  fireEvent.keyDown(inside, { key: 'c', ctrlKey: true })
  fireEvent.input(inside, { target: { value: 'words' } })
  expect(esc()).toBe(true)
  expect(list()).toBeTruthy()
  find('.timing-pill')!.focus()
  esc()
  expect(list()).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26).
   Focus alone used to close the list. Enter on Help now closes it before the click. */
it('moving to Help keeps the list until Enter', () => {
  render(<TypeLegend />)
  ring()
  const help = find('#inTypeHelp')!
  act(() => help.focus())
  expect(list()).toBeTruthy()
  enter(help, false)
  expect(list()).toBeNull()
  expect(find('#inTypePop')).toBeTruthy()
  esc()
  expect(find('#inTypePop')).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it.each(['keydown', 'input'])('%s outside closes the list even without a focus move and reaches its target', type => {
  const box = takeoff()
  box.focus()
  fireEvent.click(find('#sbBell')!)
  expect(list()).toBeTruthy()
  expect(document.activeElement).toBe(box)
  const seen: boolean[] = []
  box.addEventListener(type, () => seen.push(BELLLIST), { once: true })
  if (type === 'keydown') expect(fireEvent.keyDown(box, { key: '1' })).toBe(true)
  else expect(fireEvent.input(box, { target: { value: '12:34' } })).toBe(true)
  expect(seen).toEqual([false])
  expect(list()).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('Enter opens Insights after closing the list, then Escape closes Insights alone', () => {
  render(<><SchedBoard /><InsightsModal /></>)
  act(() => openScheduler(2))
  ring()
  const button = find('#sbInsights')!
  act(() => button.focus())
  expect(list()).toBeTruthy()
  enter(button, false)
  expect(list()).toBeNull()
  expect(find('#insightModal:not([hidden])')).toBeTruthy()
  esc()
  expect(find('#insightModal:not([hidden])')).toBeNull()
  expect(SBDAY).toBe(2)
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('Down on + Block closes the list and opens the menu, Escape closes the menu alone', () => {
  render(<SchedBoard />)
  act(() => openScheduler(2))
  ring()
  const block = find('#sbBoard [data-dwadd]')!
  act(() => block.focus())
  expect(list()).toBeTruthy()
  fireEvent.keyDown(block, { key: 'ArrowDown' })
  expect(list()).toBeNull()
  expect(find('.wavemenu')).toBeTruthy()
  expect(find('.wavemenu')!.contains(document.activeElement)).toBe(true)
  esc()
  expect(find('.wavemenu')).toBeNull()
  expect(document.activeElement).toBe(block)
  expect(SBDAY).toBe(2)
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('Tab and bare modifiers outside leave the list up, copying closes it', () => {
  render(<TypeLegend />)
  ring()
  const button = find('#inTypeHelp')!
  act(() => button.focus())
  for (const key of ['Tab', 'Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'OS', 'CapsLock', 'NumLock', 'ScrollLock', 'Fn']) {
    expect(fireEvent.keyDown(button, { key })).toBe(true)
    expect(list(), key).toBeTruthy()
  }
  expect(fireEvent.keyDown(button, { key: 'c', ctrlKey: true })).toBe(true)
  expect(list()).toBeNull()
})

function Question() {
  const [up, setUp] = useState(true)
  return up ? <DocConfirm who="Saber" typeLabel="Medical" onUpload={() => setUp(false)} onNoDoc={() => {}} /> : null
}

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('a question the app raises over the list gets the first Escape', () => {
  ring()
  render(<Question />)
  expect(screen.getByTestId('docconf').contains(document.activeElement)).toBe(true)
  expect(list()).toBeTruthy()
  esc()
  expect(screen.queryByTestId('docconf')).toBeNull()
  expect(list()).toBeTruthy()
  esc()
  expect(list()).toBeNull()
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
/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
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

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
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

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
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

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('composing text: neither the list nor the editor acts on Escape', () => {
  edit()
  expect(esc(true)).toBe(true)
  expect(fireEvent.keyDown(document.activeElement!, { key: 'Escape', keyCode: 229 })).toBe(true)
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

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('first the list, then the Leave War person window', () => {
  setPage('leavewar')
  render(<Person />)
  checkOrder('[data-testid="person-window"]')
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26).
   The board never hears the list's Escape. Check the press stops before any later window listener. */
it('first the list, then the board', () => {
  render(<SchedBoard />)
  act(() => openScheduler(1))
  const heard = vi.fn()
  window.addEventListener('keydown', heard, true)
  try {
    ring()
    expect(esc()).toBe(false)
    expect(heard).not.toHaveBeenCalled()
    expect(list()).toBeNull()
    expect(SBDAY).toBe(1)
    expect(find('#schedBoard:not([hidden])')).toBeTruthy()
  } finally { window.removeEventListener('keydown', heard, true) }
  esc()
  expect(SBDAY).toBeNull()
  expect(find('#schedBoard:not([hidden])')).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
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

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('first the list, then Changes', () => {
  render(<ChangesWindow />)
  act(() => openChanges('week', 'all'))
  checkOrder('.chgwin:not([hidden])')
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('first the list, then the movable OIL list', () => {
  render(<OilDayList />)
  act(() => { setOilList({ from: '2026-07-14', to: '2026-07-14', name: 'Test Day' }); notify() })
  checkOrder('[data-testid="win-oilday"]')
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26).
   A bare click skipped the outside press. Opening Help second by Enter is covered above. */
it('the list opens over the legend and closes first', () => {
  render(<TypeLegend />)
  fireEvent.click(find('#inTypeHelp')!)
  ring()
  expect(find('#inTypePop')).toBeTruthy()
  esc()
  expect(list()).toBeNull()
  expect(find('#inTypePop')).toBeTruthy()
  esc()
  expect(find('#inTypePop')).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('pressing Help after the bell closes the list before the legend opens', () => {
  render(<TypeLegend />)
  ring()
  const help = find('#inTypeHelp')!
  fireEvent.pointerDown(help)
  expect(list()).toBeNull()
  fireEvent.click(help)
  expect(find('#inTypePop')).toBeTruthy()
  esc()
  expect(find('#inTypePop')).toBeNull()
})
