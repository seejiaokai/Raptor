// @vitest-environment jsdom
/* Escape reached the input and the person window through the bell (chat 481, 19 Dec 26). */
import './escape'
import * as React from 'react'
import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getVersion, initStore, notify, setSession } from '../state/store'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { ARM, armSlot, disarmSlot, setBoardDay, setChgWin, setPage, SBDAY } from '../state/view'
import { routeKeyDown } from './textedit'
import { routeMenuKey } from './interactions'
import { INPUTS, inpById, inpId } from '../engine/inputs'
import { NOTICES } from '../state/notices'
import { txtGet } from '../engine/slots'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { ensureRowIds } from '../engine/rowids'
import { getState, initStore as initWar } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { PersonWindow } from '../leavewar/ui/PersonWindow'
import { BellButton, BellList } from './topbits'
import { closeBellList } from './topstate'
import { MonthJump } from './MonthJump'
import { QualsPage } from './QualsPage'
import { FloatWin } from './FloatWindow'
import { makeTimingReadout } from './TimingReadout'
import { BELLLIST, INPEDIT, setAvailWin, setBellList, setInpEdit, setInsights, setOilList } from './pops'
import { DownloadedPage } from './pageload'
import { pageDownload, RETRY_MIN_MS } from './pagedownload'
import { InsightsModal } from './Modals'
import { DocConfirm } from './DocConfirm'
import { InputEditor } from './InputWindow'
import { TypeLegend } from './TypeLegend'
import { SchedBoard, SortAllDialog } from './SchedBoard'
import { cancelSortAll, openScheduler, setSortAll } from './board'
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
it('closing either bell updates both buttons and the list without redrawing the page', () => {
  render(<BellButton id="sbBell" />)
  const bells = [find('#notifyBell')!, find('#sbBell')!]
  for (const bell of bells) {
    fireEvent.click(bell)
    expect(list()).toBeTruthy()
    expect(bell.getAttribute('aria-expanded')).toBe('true')
    const version = getVersion()
    act(closeBellList)
    expect(list()).toBeNull()
    expect(bells.map(b => b.getAttribute('aria-expanded'))).toEqual(['false', 'false'])
    expect(getVersion()).toBe(version)
  }
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('opening and closing either bell keeps the focused Quals initials and the unfinished edit', () => {
  setPage('quals')
  render(<><QualsPage /><BellButton id="sbBell" /></>)
  fireEvent.click(find('#qEdit')!)
  const initials = () => document.querySelector<HTMLInputElement>('#qtbl input[data-init]')!
  const cell = initials()
  cell.focus()
  fireEvent.input(cell, { target: { value: 'ZX' } })
  expect(document.activeElement).toBe(cell)
  expect(cell.value).toBe('ZX')
  const version = getVersion()
  const bells = [find('#notifyBell')!, find('#sbBell')!]
  for (const bell of bells) {
    for (const open of [true, false]) {
      fireEvent.click(bell)
      expect(!!list()).toBe(open)
      for (const b of bells) expect(b.getAttribute('aria-expanded')).toBe(String(open && b === bell))
      expect(initials().value).toBe('ZX')
      expect(initials()).toBe(cell)
      expect(document.activeElement).toBe(cell)
      expect(getVersion()).toBe(version)
    }
  }
})

function meeting() {
  setPage('inputs')
  const row = INPUTS.find(r => r.type === 'Meeting' && r.remarks === 'Desk / staff work')!
  setInpEdit(row)
  render(<InputEditor />)
  ring()
  return inpId(row)
}

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26).
   Give React time to repaint before the editor reads the browser's change. */
it('a Type pick survives the gap between input and change', async () => {
  meeting()
  const type = find('#inpEditType') as HTMLSelectElement
  fireEvent.input(type, { target: { value: 'Training' } })
  await Promise.resolve()
  fireEvent.change(type)
  expect(type.value).toBe('Training')
  expect(list()).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('a bare All day click keeps the tick until the editor reads it', async () => {
  meeting()
  const tick = find('#inpEditAllday') as HTMLInputElement
  tick.addEventListener('click', e => e.stopPropagation(), { once: true })
  fireEvent.click(tick)
  await Promise.resolve()
  fireEvent.change(tick)
  expect(tick.checked).toBe(true)
  expect(list()).toBeNull()
  // React reads ticks on click. Deliver it without toggling the box a second time.
  fireEvent(tick, new Event('click', { bubbles: true }))
  expect(find('#inpEditStart')!.parentElement!.hidden).toBe(true)
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('Remarks inserted without a key survive closing the list, Save and Undo', async () => {
  _resetTimeline()
  installGlobalUndo()
  try {
    const id = meeting()
    const remarks = find('#inpEditRmk') as HTMLInputElement
    remarks.focus()
    remarks.addEventListener('input', e => e.stopPropagation(), { once: true })
    fireEvent.input(remarks, { target: { value: 'Words from dictation' } })
    await Promise.resolve()
    fireEvent.change(remarks)
    expect(list()).toBeNull()
    expect(remarks.value).toBe('Words from dictation')
    fireEvent.click(find('#inpEditSave')!)
    expect(inpById(id)?.remarks).toBe('Words from dictation')
    act(() => { expect(globalUndo().ok).toBe(true) })
    expect(inpById(id)?.remarks).toBe('Desk / staff work')
  } finally { _resetTimeline() }
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('a box that stops input still closes the list', () => {
  render(<input id="stops" onInput={e => e.stopPropagation()} />)
  ring()
  fireEvent.input(find('#stops')!, { target: { value: 'paste' } })
  expect(list()).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it.each([
  ['.mjt', '.dcal-layer:not(.dcal-patch)'],
  ['#inTypeHelp', '#inTypePop'],
  ['#sbInsights', '#insightModal:not([hidden])'],
])('a bare click on %s closes the list before the control opens', (selector, popup) => {
  if (selector === '.mjt') render(<MonthJump className="ic-mon" y={2026} m={7} onMonth={() => {}} />)
  else if (selector === '#inTypeHelp') render(<TypeLegend />)
  else {
    render(<><SchedBoard /><InsightsModal /></>)
    act(() => openScheduler(2))
  }
  ring()
  const button = find(selector)!
  act(() => button.focus())
  expect(list()).toBeTruthy()
  const atTarget: boolean[] = []
  button.addEventListener('click', () => atTarget.push(BELLLIST), { once: true })
  fireEvent.click(button)
  expect(atTarget).toEqual([false])
  expect(list()).toBeNull()
  expect(find(popup)).toBeTruthy()
  esc()
  expect(find(popup)).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it.each(['cancelled', 'secondary button', 'second finger', 'released outside'])('a press (%s) cannot excuse a later click on the month title', how => {
  render(<MonthJump className="ic-mon" y={2026} m={7} onMonth={() => {}} />)
  ring()
  fireEvent.pointerDown(list()!, { button: how === 'secondary button' ? 2 : 0,
    isPrimary: how !== 'second finger', pointerType: how === 'second finger' ? 'touch' : 'mouse' })
  if (how === 'cancelled') fireEvent.pointerCancel(list()!)
  if (how === 'released outside') {
    fireEvent.pointerUp(document.body, { button: 0, isPrimary: true, pointerType: 'mouse' })
    fireEvent.click(document.body)
  }
  expect(list()).toBeTruthy()
  const title = find('.mjt')!
  const atTarget: boolean[] = []
  title.addEventListener('click', () => atTarget.push(BELLLIST), { once: true })
  fireEvent.click(title)
  expect(atTarget).toEqual([false])
  expect(list()).toBeNull()
  expect(find('.dcal-layer:not(.dcal-patch)')).toBeTruthy()
  esc()
  expect(find('.dcal-layer:not(.dcal-patch)')).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it.each(['.bell-list', '#notifyBell'])('a press from %s released outside excuses just that click', selector => {
  ring()
  fireEvent.pointerDown(find(selector)!, { isPrimary: true })   // a real main press always is; jsdom says no unless told
  fireEvent.pointerUp(document.body)
  fireEvent.click(document.body)
  expect(list()).toBeTruthy()
  fireEvent.click(document.body)
  expect(list()).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('download, file picker and folded Timing clicks leave the list open', () => {
  render(<><a download="chart" href="#" onClick={e => e.preventDefault()} /><input type="file" /><button className="timing-pill" /></>)
  ring()
  for (const selector of ['a[download]', 'input[type=file]', '.timing-pill']) {
    fireEvent.click(find(selector)!)
    expect(list(), selector).toBeTruthy()
  }
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('Enter on Copy all in Timing leaves the list open', async () => {
  const Timing = makeTimingReadout({ React, FloatWin })
  render(<Timing startOpen subscribe={() => () => {}} version={() => 0} copy={async () => true} now={() => new Date()}
    read={() => ({
      site: null, app: null, first: null, signin: null, pages: [],
      freezes: { supported: false, n: 0, total: 0, max: 0 },
      files: { supported: false, n: 0, bytes: 0, kept: 0, asked: 0 },
      env: { browser: { name: null, version: null }, cores: null, memGB: null, screen: '', window: '', scale: 1, openFor: 0 },
    })} />)
  ring()
  const copy = screen.getByText('Copy all')
  copy.focus()
  enter(copy, true)
  expect(await screen.findByText('Copied')).toBeTruthy()
  expect(list()).toBeTruthy()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('holding Enter on the bell opens once, a fresh Enter closes', () => {
  const bell = find('#notifyBell')!
  bell.focus()
  enter(bell, false)
  expect(list()).toBeTruthy()
  for (let i = 0; i < 2; i++) {
    expect(fireEvent.keyDown(bell, { key: 'Enter', repeat: true })).toBe(false)
    expect(list()).toBeTruthy()
  }
  fireEvent.keyUp(bell, { key: 'Enter' })
  enter(bell, true)
  expect(list()).toBeNull()
})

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
it('Escape closes the list before Insights opened underneath', () => {
  render(<InsightsModal />)
  act(() => { setInsights(true); notify() })
  checkOrder('#insightModal:not([hidden])')
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('removing the sheet just below the list leaves an older one below it', () => {
  render(<InsightsModal />)
  act(() => { setInsights(true); notify() })
  const question = render(<Question />)
  expect(screen.getByTestId('docconf')).toBeTruthy()
  ring()
  question.unmount()
  esc()
  expect(list()).toBeNull()
  expect(find('#insightModal:not([hidden])')).toBeTruthy()
  esc()
  expect(find('#insightModal:not([hidden])')).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('a kept-mounted Sort all dialog reopened above the list takes Escape first', () => {
  render(<SortAllDialog />)
  const open = () => act(() => { setSortAll(2); notify() })
  open()
  const box = find('#sortAllPop:not([hidden]) .airpop-box')!
  expect(box).toBeTruthy()
  ring()
  act(cancelSortAll)
  expect(box.isConnected).toBe(true)
  open()
  expect(find('#sortAllPop:not([hidden]) .airpop-box')).toBe(box)
  esc()
  expect(find('#sortAllPop')!.hidden).toBe(true)
  expect(list()).toBeTruthy()
  esc()
  expect(list()).toBeNull()
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
it('first the list, then the Leave War person window', () => {
  setPage('leavewar')
  render(<Person />)
  checkOrder('[data-testid="person-window"]')
})

/* D2112, D4258: "N inputs need an OIL answer" pressed in the bell opens the movable OIL list over a person's window. Escape
   closed the person's window behind it and left the OIL list up (chat 488's walk, 20 Dec 26). */
it.each(['the person window', 'neither'])('the OIL list opened from the bell closes before the person window, the keys in %s', where => {
  setPage('leavewar')
  render(<><Person /><OilDayList /></>)
  ring()
  act(() => { closeBellList(); setOilList({ from: '2026-07-14', to: '2026-07-14', name: 'Test Day' }); notify() })
  const up = () => [!!find('[data-testid="win-oilday"]'), !!find('[data-testid="person-window"]')]
  expect(up()).toEqual([true, true])
  act(() => {
    (document.activeElement as HTMLElement).blur()
    if (where !== 'neither') find('[data-testid="person-window"] button')!.focus()
  })
  esc()
  expect(up()).toEqual([false, true])
  esc()
  expect(up()).toEqual([false, false])
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26).
   The board never hears the list's Escape. Check the press stops before any later window listener. */
it('first the list, then the board', () => {
  render(<SchedBoard />)
  act(() => openScheduler(1))
  const heard = vi.fn(), page = vi.fn()
  window.addEventListener('keydown', heard, true)
  /* every other place a listener can stand: the document on the way down and up, and the window on the way up */
  document.addEventListener('keydown', page, true); document.addEventListener('keydown', page); window.addEventListener('keydown', page)
  try {
    ring()
    expect(esc()).toBe(false)
    expect(page, 'nothing of the page hears it').not.toHaveBeenCalled()
    /* one place still does, the window on the way down, and only as a press already answered: a double tap's two halves are told apart by the
       keys counted there (his design lesson 51, D2112: one press, one thing; ui/sheetfocus.ts take) */
    expect(heard.mock.calls.map(([e]) => (e as Event).defaultPrevented)).toEqual([true])
    expect(list()).toBeNull()
    expect(SBDAY).toBe(1)
    expect(find('#schedBoard:not([hidden])')).toBeTruthy()
  } finally {
    window.removeEventListener('keydown', heard, true)
    document.removeEventListener('keydown', page, true); document.removeEventListener('keydown', page); window.removeEventListener('keydown', page)
  }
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
