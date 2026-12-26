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
import { indexCallsigns, PEOPLE } from '../../engine/people'
import { installGlobalUndo } from '../../state/undo-wire'
import { accountsLoad, sessionFor, signIn } from '../../state/accounts'
import { initStore as initApp, notify, resetSession, writeInputs } from '../../state/store'
import { _resetTimeline, _timelineEntries } from '../../undo/timeline'
import { setMemberTodayForTests } from '../engine/opendates'
import { projectPeople } from '../state/raptorRoster'
import { lwLeft, setLwOnScreen } from '../state/screen'
import { memoryBackend } from '../state/storage'
import { getState, initStore, lwHistInit, recordsAt, setBidStates, setCell, setPeople, setPostIn } from '../state/store'
import { postOut, wireLeaveWarSync } from '../sync'
import { SelectSheet } from './SelectSheet'
import { PostInSheet, PostOutSheet } from './BidPicker'
import { useVersion } from './useStore'
import { openDayPanel, closeDayPanel } from './daypanelopen'
import { releaseCellRoom } from './cellinsight'
import { PHONE_QUERY } from './phone'
import { blockedWords, hearing } from './blockedwords'
import { cs } from '../inputgate'
import { tapClock } from './secondtap'
import { closeOpen, warSheetCounts } from '../../state/guard'
import { discardStanding } from '../../ui/discard'
import '../../ui/guard'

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
const people = structuredClone(PEOPLE)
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
  installGlobalUndo()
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
  for (const id of Object.keys(PEOPLE)) Reflect.deleteProperty(PEOPLE, id)
  Object.assign(PEOPLE, structuredClone(people))
  indexCallsigns()
  vi.unstubAllGlobals()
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
  expect(text).toContain('Hex was posted ' + direction + ' from 20 Jul.')
  expect(text).toContain('Your remark wasn’t saved. Tap ✕ to try saving it.')
  expect(text).not.toContain('Press Post')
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

const cross = () => click('cancel')
const headRow = '.bidsheet-hd'
const windowUp = () => !!screen.queryByTestId('select-sheet')

it.each(['in', 'out'])('D4276 an ordinary Post %s sheet closes on one ✕ without changing the posting', direction => {
  const onClose = vi.fn(), onChange = vi.fn(), onUndo = vi.fn()
  const props = { callsign: 'Hex', date: from, onClose, onChange, onUndo }
  render(direction === 'in' ? <PostInSheet {...props} piFrom={from} /> : <PostOutSheet {...props} poFrom={from} outcome="overseas" />)
  fireEvent.click(screen.getByTestId('post' + direction + '-cancel'))
  expect(onClose).toHaveBeenCalledTimes(1)
  expect(onChange).not.toHaveBeenCalled()
  expect(onUndo).not.toHaveBeenCalled()
  expect(discardStanding()).toBeNull()
})

it('N15 D4276 ✕ waits, ignores a double tap and held Enter, then loses only the unsaved words', () => {
  open()
  const before = structuredClone([bids(), history()])
  const toast = vi.spyOn(HOOKS, 'toast').mockImplementation(() => {})
  block('lw.reqmeta')
  cross()
  expect(windowUp()).toBe(true)
  expect(checkNote(headRow)).toContain('Your remark wasn’t saved. Tap ✕ again to close without saving it.')
  expect(el('remarks')).toHaveProperty('value', 'Private')
  setConflictChecker(null)
  now += 100
  cross()
  expect(windowUp()).toBe(true)
  now += 500
  if (fireEvent.keyDown(el('cancel'), { key: 'Enter', repeat: true })) cross()
  expect(windowUp()).toBe(true)
  cross()
  expect(windowUp()).toBe(false)
  expect(toast).not.toHaveBeenCalled()
  expect([bids(), history()]).toEqual(before)
})

it.each(['edit', 'edit back', 'leave page'])('N16 D4276 %s cancels the previous ✕', change => {
  open()
  block('lw.reqmeta')
  cross()
  expect(windowUp()).toBe(true)
  setConflictChecker(null)
  if (change.startsWith('edit')) type('Revised')
  if (change === 'edit back') type('Private')
  if (change === 'leave page') act(() => { lwLeft(); setLwOnScreen(true) })
  now += 600
  cross()
  expect(windowUp()).toBe(false)
  expect(bids().map(rows => rows.find(r => r.kind === 'request')?.remarks))
    .toEqual(Array(2).fill(change === 'edit' ? 'Revised' : 'Private'))
  expect(history().at(-1)).toBe('lw.reqmeta')
})

/* D4276, D4339: ONE TABLE of what he may do between the two presses of a way out. The note says the next press closes
   without saving. Whatever leaves his words unchanged and that note standing costs no extra press; edited words, a press of
   its own and leaving the page make the app try the save again. */
const waysOut = {
  '✕': () => cross(),
  Escape: () => { fireEvent.keyDown(document, { key: 'Escape' }) },
}
const leaveBox = () => act(() => { el('remarks').focus(); el('cancel').focus() })
const between: [string, 'closes unsaved' | 'saves and closes', () => void, string?][] = [
  ['nothing', 'closes unsaved', () => {}],
  // N16's old "press" case pinned the opposite, a fresh try at the save. His D4339 turned it over.
  ['AM tapped by habit', 'closes unsaved', () => click('portion-am')],
  ['the Remarks box clicked', 'closes unsaved', () => click('remarks')],
  ['the Remarks box entered and left', 'closes unsaved', leaveBox],
  ['his words selected and copied', 'closes unsaved', () => { fireEvent.select(el('remarks')); fireEvent.copy(el('remarks')); leaveBox() }],
  ['Enter pressed in the Remarks box', 'closes unsaved', () => { fireEvent.keyDown(el('remarks'), { key: 'Enter' }) }],
  ['Auto-approve switched', 'closes unsaved', () => click('approve-tick')],
  ['Grant OIL opened', 'closes unsaved', () => click('oil')],
  ['the ⋯ menu opened and shut', 'closes unsaved', () => { click('more'); click('more') }],
  ['Post out opened', 'closes unsaved', () => { click('more'); click('postout') }],
  ['Post in opened', 'closes unsaved', () => { click('more'); click('postin') }],
  ['other words typed', 'saves and closes', () => type('Revised'), 'Revised'],
  ['other words typed, then his own back', 'saves and closes', () => { type('Revised'); type('Private') }],
  ['the till date turned off', 'saves and closes', () => click('till')],
  ['Delete tapped once', 'saves and closes', () => click('delete')],
  ['the page left and opened again', 'saves and closes', () => act(() => { lwLeft(); setLwOnScreen(true) })],
]
const table = (Object.keys(waysOut) as (keyof typeof waysOut)[]).flatMap(way => between.map(([what, result, doIt, words = 'Private']) => [way, what, result, doIt, words] as const))
it.each(table)('D4339 %s waits; then %s: the next one %s', (way, _what, result, doIt, words) => {
  open()
  const before = structuredClone([bids(), history()])
  block('lw.reqmeta')
  waysOut[way]()
  expect(checkNote(headRow)).toContain('again to close without saving it.')
  // From here the save would go through, so only the window's own memory decides.
  setConflictChecker(null)
  now += 600
  doIt()
  if (result === 'closes unsaved') expect(el('blocked').textContent).toContain('again to close without saving it.')
  now += 600
  waysOut[way]()
  expect(windowUp()).toBe(false)
  if (result === 'closes unsaved') return expect([bids(), history()]).toEqual(before)
  expect(bids().map(rows => rows.find(r => r.kind === 'request')?.remarks)).toEqual([words, words])
  expect(history().at(-1)).toBe('lw.reqmeta')
})

/* D4339, one rule for every button: ✕ closes without saving only while the note is on screen. Each press below takes it away,
   so the next ✕ tries again and, still refused, the note comes back and that ✕ waits once more. */
const pressOil = () => { click('oil'); click('oil-give') }
it.each<[string, () => void]>([
  ['Delete tapped once', () => click('delete')],
  ['Approve', () => click('approve')],
  ['Refuse', () => click('refuse')],
  ['Move', () => click('move')],
  ['Grant OIL', pressOil],
  ['a leave', () => click('OL')],
  ['OD', () => click('file-OD')],
])('D4339 ✕ refused, then %s: the next ✕ tries again and the note comes back, and only the one after closes', (_what, press) => {
  open()
  const before = structuredClone([bids(), history(), INPUTS])
  let tries = 0
  setConflictChecker(() => { if (activeEnvelope()?.type === 'lw.reqmeta') tries++; return 'conflict' })
  cross()
  checkNote(headRow)
  now += 600
  press()
  expect(screen.queryByTestId('sel-blocked')?.textContent ?? '').not.toContain('Tap ✕ again')
  now += 600
  tries = 0
  cross()
  expect(tries).toBe(1)
  expect(windowUp()).toBe(true)
  expect(checkNote(headRow)).toContain('Tap ✕ again to close without saving it.')
  now += 600
  cross()
  expect(tries).toBe(1)
  expect(windowUp()).toBe(false)
  expect([bids(), history(), INPUTS]).toEqual(before)
})
it.each<[string, () => void]>([
  ['AM', () => click('portion-am')],
  ['PM', () => click('portion-pm')],
  ['Whole day', () => { click('portion-pm'); click('portion-full') }],
  ['a click in Remarks', () => { click('remarks'); leaveBox() }],
])('D4339 ✕ refused, then %s: the note stays and the next ✕ closes without another try', (_what, tap) => {
  open()
  const before = structuredClone([bids(), history(), INPUTS])
  let tries = 0
  setConflictChecker(() => { if (activeEnvelope()?.type === 'lw.reqmeta') tries++; return 'conflict' })
  cross()
  now += 600
  tap()
  expect(checkNote(headRow)).toContain('Tap ✕ again to close without saving it.')
  now += 600
  cross()
  expect(tries).toBe(1)
  expect(windowUp()).toBe(false)
  expect([bids(), history(), INPUTS]).toEqual(before)
})

const postings = (['out', 'in'] as const).flatMap(dir => (Object.keys(waysOut) as (keyof typeof waysOut)[]).flatMap(way => [[dir, way, 'pressed'], [dir, way, 'only opened']] as const))
it.each(postings)('D4276 Post %s, then a refused %s with the posting %s: the words stand in sight to copy', (dir, way, how) => {
  open()
  click('more')
  click('post' + dir)
  block('lw.reqmeta')
  if (how === 'pressed') click(dir === 'out' ? 'po-confirm' : 'pi-confirm')
  expect(screen.queryByTestId('sel-remarks')).toBeNull()
  const before = structuredClone([bids(), history()])
  waysOut[way]()
  expect(checkNote(headRow)).toContain('again to close without saving it.')
  expect(el('remarks')).toHaveProperty('value', 'Private')
  expect(screen.queryByTestId('sel-po-title')).toBeNull()
  now += 600
  leaveBox()
  waysOut[way]()
  expect(windowUp()).toBe(false)
  expect([bids(), history()]).toEqual(before)
})

it('N17 D4276 Escape is a new way out, holding it never counts twice', () => {
  open()
  const before = structuredClone([bids(), history()])
  block('lw.reqmeta')
  cross()
  now += 600
  const escape = (repeat = false) => fireEvent.keyDown(document, { key: 'Escape', repeat })
  escape()
  expect(windowUp()).toBe(true)
  expect(checkNote(headRow)).toContain('Press Escape again to close without saving it.')
  now += 600
  escape(true)
  expect(windowUp()).toBe(true)
  escape()
  expect(windowUp()).toBe(false)
  expect([bids(), history()]).toEqual(before)
})

it('D4276 a squadron door never waits and gives one passing warning', () => {
  open()
  block('lw.reqmeta')
  const before = structuredClone([bids(), history()])
  const toast = vi.spyOn(HOOKS, 'toast').mockImplementation(() => {})
  act(() => { expect(closeOpen()).toBe(true) })
  expect(windowUp()).toBe(false)
  expect(toast.mock.calls).toEqual([[expect.stringMatching(/^Blocked: .*Your remark wasn’t saved\.$/), 'blocked']])
  expect([bids(), history()]).toEqual(before)
})

it('D4276 ✕ retries after a saved posting, waits on refusal and never repeats the posting', () => {
  open()
  click('more')
  click('postout')
  let attempts = 0
  setConflictChecker(() => {
    if (activeEnvelope()?.type !== 'lw.reqmeta') return null
    attempts++
    return 'conflict'
  })
  click('po-confirm')
  expect(checkNote('.po-foot')).toContain('Tap ✕ to try saving it.')
  const before = structuredClone([bids(), history()])
  cross()
  expect(windowUp()).toBe(true)
  expect(checkNote(headRow)).toContain('Tap ✕ again')
  expect(discardStanding()).toBeNull()
  now += 600
  cross()
  expect(windowUp()).toBe(false)
  expect(attempts).toBe(2)
  expect([bids(), history()]).toEqual(before)
})

it('D4276 Delete left nothing to edit, the draft is shown to copy before ✕ closes', () => {
  vi.setSystemTime(new Date(from + 'T12:00:00Z'))
  setMemberTodayForTests(from)
  open()
  click('more')
  click('postout')
  click('po-delete')
  block('lw.reqmeta')
  click('po-confirm')
  click('po-delete-go')
  expect(bids()).toEqual([[], []])
  expect(el('blocked').textContent).toContain('Copy it before closing.')
  expect(el('remarks')).toHaveProperty('value', 'Private')
  expect(warSheetCounts().map(c => c.boxes)).toEqual([1])
  const before = history()
  cross()
  expect(discardStanding()).toBeNull()
  expect(checkNote(headRow)).toContain('Tap ✕ again')
  now += 600
  cross()
  expect(windowUp()).toBe(false)
  expect(history()).toEqual(before)
})

it.each(['ATT C', 'OL'])('D4271 takes %s facts from the real clash while the ordinary warning stays intact', type => {
  const add = (kind: string, times: object) => writeInputs(() => {
    INPUTS.unshift({ iid: 'clash-' + kind, person: pid, type: kind, date: 'Jul 20', yr: 2026, remarks: '', mod: '2026-07-15', ...times })
  })
  expect(add(type, { s: 480, e: 600 })).toBe(true)
  const toast = vi.spyOn(HOOKS, 'toast').mockImplementation(() => {})
  const h = hearing(() => add('LL', { allday: true }))
  expect(h.out).toBe(false)
  const who = cs(pid)
  const msg = type === 'OL'
    ? who + " already has OL on 20 Jul (08:00–10:00) — LL can't overlap it"
    : who + " is on ATT C on 20 Jul (08:00–10:00) — leave can't go over a medical"
  h.say()
  expect(toast.mock.calls.map(args => args.slice(0, 2))).toEqual([[msg, 'warn']])
  const reason = type === 'OL'
    ? who + '’s LL overlaps OL on 20 Jul (08:00–10:00).'
    : who + ' is on ATT C on 20 Jul (08:00–10:00). Leave can’t overlap it.'
  const r = { reason: 'refused', message: msg, heard: h.heard }
  const f = { span: '20 Jul', several: false }
  expect.soft(blockedWords(r, { ...f, canPickDay: true })).toBe('Blocked: ' + reason + ' Nothing was saved. Pick another day.')
  expect.soft(blockedWords(r, f)).toBe('Blocked: ' + reason + ' Nothing was saved. Check the entries for that day.')
})

it.each(['approve', 'delete', 'FCL', 'file-CSE', 'oil-give', 'po-confirm'])('D2030 at full height compensates the movement of %s', id => {
  open()
  if (id === 'oil-give') click('oil')
  if (id === 'po-confirm') { click('more'); click('postout') }
  const sheet = screen.getByTestId('select-sheet')
  const row = el(id).closest<HTMLElement>('.bp-acts, .oil-amount, .po-foot, [aria-label="Which leave"], .bp-extra')!
  const measure = () => new DOMRect(0, 250 - sheet.scrollTop + (screen.queryByTestId('sel-blocked') ? 64 : screen.queryByTestId('sel-note') ? 32 : 0), 200, 40)
  vi.spyOn(row, 'getBoundingClientRect').mockImplementation(measure)
  sheet.scrollTop = 14
  const before = measure().bottom
  setConflictChecker(() => 'conflict')
  click(id)
  if (id === 'delete') {
    expect.soft(measure().bottom).toBe(before)
    now += 600
    click(id)
  }
  expect(el('blocked')).toBeTruthy()
  expect(measure().bottom).toBe(before)
})

it.each(['none', 'day', 'required', 'beside', 'phone'])('D1290 D672 keeps the picked row in sight and shares room with %s', other => {
  const outer = document.createElement('div')
  outer.id = 'page-leavewar'
  outer.innerHTML = '<div class="mx-outer"><div data-testid="cell-bane-2026-07-20"></div></div>'
  document.body.appendChild(outer)
  const grid = outer.firstElementChild as HTMLElement
  const scroll = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(window.innerHeight + 10)
  try {
    open()
    const sheet = screen.getByTestId('select-sheet')
    vi.spyOn(sheet, 'getBoundingClientRect').mockReturnValue(new DOMRect(200, 370, 300, 300))
    vi.spyOn(grid.firstElementChild!, 'getBoundingClientRect').mockReturnValue(new DOMRect(other === 'beside' ? 170 : 230, 380, 30, 30))
    if (other === 'phone') vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q === PHONE_QUERY, addEventListener() {}, removeEventListener() {},
    }))
    if (other === 'phone') click('delete')
    else { block('lw.decide'); click('approve') }
    if (other === 'beside') { expect(scroll).not.toHaveBeenCalled(); expect(grid.style.paddingBottom).toBe(''); return }
    expect(scroll).toHaveBeenCalledWith(0, 48)
    expect(grid.style.paddingBottom).toBe('38px')
    // A different panel leaving first cannot take this space away.
    releaseCellRoom()
    expect(grid.style.paddingBottom).toBe('38px')
    if (other === 'day') openDayPanel(from)
    if (other === 'required') grid.dataset.testid = 'req-panel'
    click('cancel')
    expect(screen.queryByTestId('select-sheet')).toBeNull()
    expect(grid.style.paddingBottom).toBe(other === 'day' || other === 'required' ? '38px' : '')
    closeDayPanel()
    delete grid.dataset.testid
    releaseCellRoom()
    expect(grid.style.paddingBottom).toBe('')
  } finally { closeDayPanel(); outer.remove() }
})
