// @vitest-environment jsdom
/* D4240, D4241. A drag press gets one answer, after both stores have been checked.
   Close as the grid does so a premature dismissal actually loses the box in these tests. */
import { readFileSync } from 'node:fs'
import { useState, type ComponentProps } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { tapClock } from './secondtap'
import { activeEnvelope, setConflictChecker } from '../../command'
import { storeBackend } from '../../engine/hooks'
import { holds, INPUTS, tillShown } from '../../engine/inputs'
import { indexCallsigns, PEOPLE } from '../../engine/people'
import { accountsLoad, sessionFor, signIn } from '../../state/accounts'
import { docGet, rowDocIds } from '../../state/docs'
import { closeWarAll, warSheetCounts, warSheetLostAtRestore } from '../../state/guard'
import { sheetCountAsks } from './sheetask'
import { NOTICES, noticesFor, noticeWords } from '../../state/notices'
import { hydrate, wireRows, writeSeedRows } from '../../state/persist'
import { initStore as initApp, notify, resetSession } from '../../state/store'
import { installGlobalUndo } from '../../state/undo-wire'
import { SCHEMA_VERSION } from '../../storage/reset'
import { makeSchema } from '../../storage/schema'
import { Whiteboard } from '../../storage/whiteboard'
import { boxValue, pickDate } from '../../ui/datecal-testkit'
import { discardStanding } from '../../ui/discard'
import { commitInput, spanFields } from '../../ui/inputedit'
import { globalRedo, globalUndo } from '../../undo'
import { _resetTimeline, _timelineEntries } from '../../undo/timeline'
import type { RequestRec } from '../engine'
import { setMemberTodayForTests } from '../engine/opendates'
import { projectPeople } from '../state/raptorRoster'
import { memoryBackend } from '../state/storage'
import {
  awardsOnDay, fileStraight, getState, hasAccount, initStore, lwHistInit, movableRecords, moveRecords, openDates,
  placeApproved, postedOutBy, recordsAt, setCell, setDayAward, setPeople, setPostIn,
} from '../state/store'
import { leaveInputsAt, postOut, wireLeaveWarSync } from '../sync'
import { fileAbsence } from '../testkit'
import { SelectSheet } from './SelectSheet'
import { useVersion } from './useStore'

const personId = 'bane'
const a = '2026-07-20', b = '2026-07-21'
const days = [a, b]
const cells = days.map(date => ({ personId, date }))
const bids = (d: string) => recordsAt(personId, d).filter((r): r is RequestRec => r.kind === 'request')
const bid = (d = a) => bids(d)[0]
const leaves = (d: string) => leaveInputsAt(personId, d).filter(r => r.lw)
const remarks = (d: string) => leaves(d).map(r => r.remarks)
const steps = () => _timelineEntries().length
const el = (id: string) => screen.getByTestId('sel-' + id)
const click = (id: string) => fireEvent.click(el(id))
const type = (id: string, value: string) => fireEvent.change(el(id), { target: { value } })
const tick = (on: boolean) => {
  if ((el('approve-tick').getAttribute('aria-checked') === 'true') !== on) click('approve-tick')
}
function edit(addFile = false) {
  type('remarks', 'Private')
  if (addFile) {
    const input = el('doc-row').querySelector('input[type=file]')!
    fireEvent.change(input, { target: { files: [new File(['pdf'], 'trip.pdf', { type: 'application/pdf' })] } })
  }
  click('till')
}

const originalInputs = JSON.stringify(INPUTS)
const originalPeople = JSON.stringify(PEOPLE)
const backend = storeBackend.impl
let db: ReturnType<typeof memoryBackend>
let wb: Whiteboard
function login(user: string, password: string) {
  resetSession(sessionFor(signIn(user, password)))
  notify()
}
function start() {
  initStore(db)
  initApp()
  accountsLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  login('ad', 'a')
}
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-07-15T12:00:00Z'))
  setMemberTodayForTests('2026-07-15')
  const mem: Record<string, string> = {}
  storeBackend.impl = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, keys: () => Object.keys(mem) }
  NOTICES.length = 0
  db = memoryBackend()
  start()
  _resetTimeline()
  lwHistInit()
  installGlobalUndo()
  wb = new Whiteboard()
  wb.set('settings', 'schema', JSON.stringify(makeSchema(SCHEMA_VERSION, true)))
  wireRows(wb)
  writeSeedRows(wb)
})
afterEach(() => {
  setConflictChecker(null)
  cleanup()
  resetSession(null)
  _resetTimeline()
  storeBackend.impl = backend
  setMemberTodayForTests(null)
  vi.useRealTimers()
  INPUTS.splice(0, INPUTS.length, ...JSON.parse(originalInputs))
  for (const id of Object.keys(PEOPLE)) Reflect.deleteProperty(PEOPLE, id)
  Object.assign(PEOPLE, JSON.parse(originalPeople))
  indexCallsigns()
})
function reload() {
  _resetTimeline()
  INPUTS.length = 0
  NOTICES.length = 0
  hydrate(wb)
  start()
}

type Posting = Pick<ComponentProps<typeof SelectSheet>, 'onPostOut' | 'onPostIn' | 'hasAccount'>
function open(posting: Posting = {}, picked = cells) {
  const selection = { people: [personId], from: picked[0]!.date, to: picked[picked.length - 1]!.date, cells: picked }
  const done = vi.fn()
  const move = vi.fn()
  const flushRef: { current: (() => void) | null } = { current: null }
  function Window() {
    useVersion()
    const [closed, setClosed] = useState(false)
    const { role } = getState()
    return closed ? null : <SelectSheet sel={selection} people={() => 'Ranger'} role={role} canDecide={role === 'admin'}
      onDone={(...args) => { done(...args); if (!args[1]) setClosed(true) }} onClose={() => setClosed(true)}
      onMove={move} flushRef={flushRef} {...posting} />
  }
  render(<Window />)
  return { done, move, flushRef }
}
function seed(date = a, code = 'LL') {
  expect(setCell(personId, date, code, { remarks: 'Trip' })).toBe(true)
}
function press(button: string) {
  if (button === 'delete') {
    const clock = vi.spyOn(tapClock, 'now').mockReturnValueOnce(0).mockReturnValueOnce(600)
    try { click('delete'); click('delete') } finally { clock.mockRestore() }
    return
  }
  if (button === 'file-ATCH' || button === 'file-OTH') click('more')
  click(button === 'pending' || button === 'approved' ? 'OL' : button)
  if (button === 'oil') click('oil-give')
}
function waits(done: ReturnType<typeof vi.fn>, n: number) {
  expect([done.mock.calls, bid()?.remarks, bid()?.till, steps() - n]).toEqual([[], 'Trip', undefined, 0])
  expect(screen.getByTestId('select-sheet')).toBeTruthy()
  expect(el('remarks')).toHaveProperty('value', 'Private')
  expect(el('till')).toHaveProperty('checked', false)
}

it.each(['postin', 'postout'])('D4240 %s waits for success before saving a separate words step', route => {
  seed()
  const n = steps()
  const seen: unknown[] = []
  const attempt = () => {
    seen.push([bid()?.remarks, steps() - n])
    return seen.length === 1 ? 'That posting date was not taken.' : undefined
  }
  const { done } = open({ onPostOut: attempt, onPostIn: attempt })
  edit(true)
  click('more')
  click(route)
  const button = route === 'postout' ? 'po-confirm' : 'pi-confirm'
  click(button)
  expect(el('note').textContent).toBe('That posting date was not taken.')
  expect([done.mock.calls, bid()?.remarks, bid()?.till, rowDocIds(bid()!).length, steps() - n]).toEqual([[], 'Trip', undefined, 0, 0])
  click(button)
  expect(seen).toEqual([['Trip', 0], ['Trip', 0]])
  expect(done).toHaveBeenCalledWith(true)
  expect([bid()?.remarks, bid()?.till, rowDocIds(bid()!).length, steps() - n]).toEqual(['Private', false, 1, 1])
  expect(globalUndo().ok).toBe(true)
  expect(bid()?.remarks).toBe('Trip')
})

it.each(['in', 'overseas', 'delete'] as const)('D4240 a final conflict on a future posting (%s) saves neither the date nor the words', outcome => {
  seed()
  const n = steps()
  const profile = () => db.read('profile:' + personId)
  const before = profile()
  const { done } = open({
    onPostIn: (pid, from) => setPostIn(pid, from) ? undefined : 'That posting date was not taken.',
    onPostOut: (pid, from, choice, refused) => postOut(pid, from, choice, refused) ? undefined : 'That posting date was not taken.',
  })
  edit(true)
  click('more')
  click(outcome === 'in' ? 'postin' : 'postout')
  if (outcome === 'delete') click('po-delete')
  const confirm = () => {
    click(outcome === 'in' ? 'pi-confirm' : 'po-confirm')
    if (outcome === 'delete') click('po-delete-go')
  }
  let conflicts = 0
  setConflictChecker(changes => {
    if (!changes.some(c => c.collection === 'lw.postouts')) return null
    conflicts++
    return 'Posting changed elsewhere'
  })
  confirm()
  setConflictChecker(null)
  expect(conflicts).toBe(1)
  expect(profile()).toEqual(before)
  expect([done.mock.calls, bid()?.remarks, bid()?.till, rowDocIds(bid()!).length, steps() - n]).toEqual([[], 'Trip', undefined, 0, 0])
  expect(el('blocked').textContent).toContain('20–21 Jul')
  expect(el('blocked').textContent).toContain('changed')
  confirm()
  expect(done).toHaveBeenCalledWith(true)
  expect(profile()).not.toEqual(before)
  expect([bid()?.remarks, bid()?.till, rowDocIds(bid()!).length]).toEqual(['Private', false, 1])
  expect(_timelineEntries().slice(n).map(e => e.type)).toEqual([outcome === 'in' ? 'lw.edit' : 'lw.postout', 'lw.reqmeta'])
  const posted = profile()
  expect(globalUndo().ok).toBe(true)
  expect(bid()?.remarks).toBe('Trip')
  expect(profile()).toEqual(posted)
})

it.each(['delete', 'overseas', 'in'] as const)('today’s posting (%s) checks the destination before the window closes', outcome => {
  vi.setSystemTime(new Date('2026-07-20T12:00:00Z'))
  setMemberTodayForTests(a)
  expect(placeApproved(cells, 'LL*', { remarks: 'Trip' }).approved).toBe(2)
  seed(a, '*OL')
  const n = steps()
  const seen: unknown[] = []
  function run() {
    const saved = outcome === 'in' ? setPostIn(personId, a) : postOut(personId, a, outcome)
    seen.push([saved, !!screen.queryByTestId('select-sheet'), bid()?.remarks, remarks(a)])
    return saved ? undefined : 'That posting date was not taken.'
  }
  const { done } = open({ onPostOut: run, onPostIn: run })
  edit()
  click('more')
  click(outcome === 'in' ? 'postin' : 'postout')
  if (outcome === 'delete') click('po-delete')
  click(outcome === 'in' ? 'pi-confirm' : 'po-confirm')
  if (outcome === 'delete') click('po-delete-go')
  // The timeline includes the posting itself, even though Undo passes it over (D321).
  if (outcome === 'delete') {
    // The actual deletion runs inside the posting. Both targets are gone before the caller gets control.
    expect(seen).toEqual([[true, true, undefined, []]])
    expect(days.map(remarks)).toEqual([[], []])
    return
  }
  expect(seen).toEqual([[true, true, 'Trip', ['Trip']]])
  expect(done).toHaveBeenCalledWith(true)
  expect([bid()?.remarks, remarks(a), steps() - n]).toEqual(['Private', ['Private'], 2])
  expect(_timelineEntries().at(-1)?.type).toBe('lw.reqmeta')
  expect(globalUndo().ok).toBe(true)
  expect([bid()?.remarks, remarks(a)]).toEqual(['Trip', ['Trip']])
})

// D4240. A posting owns its own step even when it runs the Delete before returning.
const since = (n: number) => _timelineEntries().slice(n).map(e => e.type)
function postingDraft(today: string, outcome: 'delete' | 'overseas' | 'sans' | 'in' = 'delete', from = today) {
  vi.setSystemTime(new Date(today + 'T12:00:00Z'))
  setMemberTodayForTests(today)
  expect(placeApproved(cells, 'LL*', { remarks: 'Trip' }).approved).toBe(2)
  for (const day of days) seed(day, '*OL')
  const before = readRows()
  const n = steps()
  const { done } = open({
    hasAccount,
    onPostIn: (pid, date) => setPostIn(pid, date) ? undefined : 'That posting date was not taken.',
    onPostOut: (pid, from, choice, refused) => postOut(pid, from, choice, refused) ? undefined : 'That posting date was not taken.',
  })
  edit(true)
  expect(el('doc-row').textContent).toContain('trip.pdf')
  click('more')
  const form = outcome === 'in' ? 'pi' : 'po'
  click(outcome === 'in' ? 'postin' : 'postout')
  if (outcome === 'delete' || outcome === 'sans') click('po-' + outcome)
  if (from !== a) pickDate(el(form + '-date'), from)
  expect(boxValue(el(form + '-date'))).toBe(from)
  const confirm = () => {
    click(form + '-confirm')
    if (outcome === 'delete') click('po-delete-go')
  }
  return { before, n, done, confirm }
}

function pickedLeave() {
  const files = (r: unknown) => rowDocIds(r).map(id => docGet(id)?.name)
  return days.map(day => ({
    bids: bids(day).map(r => [r.code, r.state, r.remarks, r.till ?? true, files(r)]),
    leaves: leaves(day).map(r => [r.type, r.half, r.remarks, tillShown(r), files(r)]),
  }))
}
const revised = {
  bids: [['*OL', 'pending', 'Private', false, ['trip.pdf']]],
  leaves: [['LL', 'pm', 'Private', false, ['trip.pdf']]],
}
const removed = { bids: [], leaves: [] }

// D304. A backdated Delete also keeps yesterday. The cutoff is the calendar day it runs.
it.each([b, a])('D4240 Delete dated %s on 21 July keeps the earlier day’s words and Undo and Redo never restore today', from => {
  const { n, done, confirm } = postingDraft(b, 'delete', from)
  const original = pickedLeave()
  const past = structuredClone(leaves(a)[0])
  confirm()
  expect(done.mock.calls).toEqual([[true]])
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(postedOutBy(personId)).toBe('gone')
  expect(pickedLeave()).toEqual([revised, removed])
  expect(leaves(a)[0]).toMatchObject({ iid: past.iid, ord: past.ord })
  expect(rowDocIds(bid(a))).toEqual(rowDocIds(leaves(a)[0]))
  expect(since(n)).toEqual(['lw.postout', 'lw.reqmeta'])
  const saved = readRows()
  expect(globalUndo().ok).toBe(true)
  expect(postedOutBy(personId)).toBe('gone')
  expect(pickedLeave()).toEqual([original[0], removed])
  expect(readRows().raw).toHaveLength(1)
  expect(globalRedo().ok).toBe(true)
  expect(postedOutBy(personId)).toBe('gone')
  expect(since(n)).toEqual(['lw.postout', 'lw.reqmeta'])
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(readRows()).toEqual(saved)
  reload()
  expect(readRows()).toEqual(saved)
})

it('D4240 refused Delete due today keeps the draft until close and changes no records or steps', () => {
  const { before, n, done, confirm } = postingDraft(a)
  const profile = db.read('profile:' + personId)
  setConflictChecker(() => activeEnvelope()?.type === 'lw.postout' ? 'Posting changed elsewhere' : null)
  confirm()
  setConflictChecker(null)
  expect(done).not.toHaveBeenCalled()
  expect(screen.getByTestId('select-sheet')).toBeTruthy()
  expect(el('blocked').textContent).toContain('changed')
  expect(db.read('profile:' + personId)).toEqual(profile)
  expect(postedOutBy(personId)).toBeNull()
  expect(since(n)).toEqual([])
  expect(readRows()).toEqual(before)
  // The posting form hides the boxes. Closing it proves all three draft values survived.
  click('cancel')
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(since(n)).toEqual(['lw.reqmeta'])
  expect(pickedLeave()).toEqual([revised, revised])
  const saved = readRows()
  reload()
  expect(readRows()).toEqual(saved)
})

it('D4240 Delete due today removes every picked day, closes without an error and makes no words step', () => {
  const { n, done, confirm } = postingDraft(a)
  confirm()
  expect(done.mock.calls).toEqual([[true]])
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(screen.queryByTestId('sel-note')).toBeNull()
  expect(postedOutBy(personId)).toBe('gone')
  expect(pickedLeave()).toEqual([removed, removed])
  expect(since(n)).toEqual(['lw.postout'])
  const saved = readRows()
  reload()
  expect(readRows()).toEqual(saved)
})

it.each([a, b])('D4240 a Delete from %s offers retry only while a selected entry survives', async from => {
  const { n, done, confirm } = postingDraft(from)
  const original = pickedLeave()
  setConflictChecker(() => activeEnvelope()?.type === 'lw.reqmeta' ? 'conflict' : null)
  confirm()
  setConflictChecker(null)
  expect(done).not.toHaveBeenCalled()
  expect(since(n)).toEqual(['lw.postout'])
  expect(pickedLeave()[1]).toEqual(removed)
  expect(pickedLeave()[0]).toEqual(from === a ? removed : original[0])
  expect(el('blocked').textContent).toContain(from === a ? 'Copy it before closing.' : 'Tap ✕ to try saving them.')
  if (from === a) expect(el('remarks')).toHaveProperty('value', 'Private')
  click('cancel')
  if (from === a) {
    // With nowhere to put the draft, the file and edited boxes still need his answer.
    expect(discardStanding()?.at).toBe(el('cancel'))
    await act(async () => { discardStanding()!.answer(true) })
  }
  expect(discardStanding()).toBeNull()
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(since(n)).toEqual(from === a ? ['lw.postout'] : ['lw.postout', 'lw.reqmeta'])
  expect(pickedLeave()).toEqual([from === a ? removed : revised, removed])
  const saved = readRows()
  reload()
  expect(readRows()).toEqual(saved)
})

/* the posting just saved here ran at once and made him SANS: the choice he saved stays lit, so a second press is that same
   posting again and never Overseas Sqn, which would archive him (the ninth read, 23 Dec 26) */
it('a SANS posting run at once, its words refused: SANS stays lit, and a second press never archives him (D2163, D3164, D4240)', () => {
  const { confirm } = postingDraft(a, 'sans')
  setConflictChecker(() => activeEnvelope()?.type === 'lw.reqmeta' ? 'Words changed elsewhere' : null)
  confirm()
  setConflictChecker(null)
  expect(PEOPLE[personId]!.san, 'the posting has run').toBe(true)
  expect.soft(screen.queryByTestId('sel-po-sans')?.getAttribute('aria-pressed')).toBe('true')
  expect.soft(el('po-line').textContent).toBe('On 20 Jul: becomes SANS.')
  click('po-confirm')
  expect(getState().postOuts[personId]).toMatchObject({ poOutcome: 'sans' })
  expect(!!PEOPLE[personId]!.archived).toBe(false)
})

it.each(['overseas', 'sans', 'in'] as const)('D4240 a successful posting (%s) followed by refused words leaves the posting form open', outcome => {
  const { n, done, confirm } = postingDraft(a, outcome)
  const profile = () => db.read('profile:' + personId)
  const before = profile()
  const old = pickedLeave()
  setConflictChecker(() => activeEnvelope()?.type === 'lw.reqmeta' ? 'Words changed elsewhere' : null)
  confirm()
  setConflictChecker(null)
  expect(done).not.toHaveBeenCalled()
  const posted = profile()
  expect(posted).not.toEqual(before)
  const command = outcome === 'in' ? 'lw.edit' : 'lw.postout'
  expect(since(n)).toEqual([command])
  expect(pickedLeave()).toEqual(old)
  expect(screen.getByTestId('select-sheet')).toBeTruthy()
  const form = outcome === 'in' ? 'pi' : 'po'
  const title = outcome === 'in' ? 'Post in' : 'Post out'
  expect(el('po-title').textContent).toContain(title)
  expect(boxValue(el(form + '-date'))).toBe(a)
  expect(el(form + '-confirm').textContent).toBe(title)
  expect(el('blocked').textContent).toContain('was posted ' + (outcome === 'in' ? 'in' : 'out') + ' from 20 Jul.')
  expect(el('blocked').textContent).toContain('Tap ✕ to try saving them.')
  expect(el('blocked').textContent).toContain('changes here')
  expect(screen.queryByTestId('sel-remarks')).toBeNull()
  click('cancel')
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(since(n)).toEqual([command, 'lw.reqmeta'])
  expect(profile()).toEqual(posted)
  expect(pickedLeave()).toEqual([revised, revised])
  const saved = readRows()
  reload()
  expect(readRows()).toEqual(saved)
  expect(profile()).toEqual(posted)
})

it('D4240 a partial fill with a file saves once even when closed', () => {
  expect(placeApproved(cells.slice(0, 1), 'LL', { remarks: 'Trip' }).approved).toBe(1)
  const { done } = open()
  edit(true)
  tick(false)
  const n = steps()
  click('OL')
  expect(done.mock.calls).toEqual([[true, true]])
  expect(el('note').textContent).toContain('skipped')
  expect(since(n)).toEqual(['lw.edit'])
  expect(pickedLeave()).toEqual([
    { bids: [], leaves: [['LL', undefined, 'Private', false, ['trip.pdf']]] },
    { bids: [['OL', 'pending', 'Private', false, ['trip.pdf']]], leaves: [] },
  ])
  const saved = readRows()
  click('cancel')
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(since(n)).toEqual(['lw.edit'])
  expect(readRows()).toEqual(saved)
  reload()
  expect(readRows()).toEqual(saved)
})

const finalPresses = [
  ['file-OD', 'lw.file'], ['file-CSE', 'lw.file'], ['file-ATCH', 'lw.file'], ['file-OTH', 'lw.file'],
  ['oil', 'lw.award'], ['pending', 'lw.edit'], ['approved', 'lw.placeApproved'], ['approve', 'lw.decide'],
  ['refuse', 'lw.decide'], ['delete', 'lw.edit'], ['move', 'lw.reqmeta'],
] as const

it.each(finalPresses)('D4241 final gate refuses %s, the next press works', (button, command) => {
  seed()
  seed(b)
  const { done, move } = open()
  tick(button === 'approved')
  edit()
  const n = steps()
  const before = structuredClone(days.map(bids))
  const inputs = JSON.stringify(INPUTS)
  const rejected: string[] = []
  setConflictChecker(() => {
    if (activeEnvelope()?.type !== command) return null
    rejected.push(command)
    return 'Someone changed this first'
  })
  press(button)
  setConflictChecker(null)
  expect(rejected).toEqual([command])
  waits(done, n)
  expect(move).not.toHaveBeenCalled()
  expect(days.map(bids)).toEqual(before)
  expect(JSON.stringify(INPUTS)).toBe(inputs)
  expect(awardsOnDay(personId, a)).toHaveLength(0)
  expect(el('blocked').textContent).toContain('changed')
  if (button === 'oil') click('oil-give')
  else press(button)
  if (button === 'move') expect(move).toHaveBeenCalledOnce()
  else expect(done).toHaveBeenCalledWith(true)
  expect(steps() - n).toBe(1)
  if (button === 'oil') {
    expect(awardsOnDay(personId, a)).toHaveLength(1)
    expect(bid()?.remarks).toBe('Private')
  }
  cleanup()
  expect(globalUndo().ok).toBe(true)
  expect(days.map(bids)).toEqual(before)
  expect(awardsOnDay(personId, a)).toHaveLength(0)
})

it('D4271 the conflict replaces the temporary sentence throughout the drag window', () => {
  seed()
  const { done } = open()
  edit()
  const n = steps()
  setConflictChecker(() => 'Someone changed this first')
  click('approve')
  waits(done, n)
  expect(el('blocked').textContent).toContain('20–21 Jul')
  expect(el('blocked').textContent).toContain('changed')
  expect(readFileSync('src/leavewar/ui/SelectSheet.tsx', 'utf8')).not.toContain('This change could not be saved.')
})

function refuseCourse() {
  setConflictChecker(changes => changes.some(c => c.collection === 'inputs' && (c.after as { type?: string } | null)?.type === 'CSE')
    ? 'Someone changed this first' : null)
}
const courses = () => INPUTS.filter(r => r.type === 'CSE' && holds(r, personId))
it('a refused course by itself reports zero filed', () => {
  refuseCourse()
  expect(fileStraight(cells, 'CSE').done).toBe(0)
  expect(courses()).toHaveLength(0)
})
it('a refused course with no draft leaves the window open', () => {
  const { done } = open()
  refuseCourse()
  click('file-CSE')
  expect(courses()).toHaveLength(0)
  expect(done).not.toHaveBeenCalled()
  expect(screen.getByTestId('select-sheet')).toBeTruthy()
})

const filings = ['CSE', 'OD', 'ATCH', 'OTH'] as const
it.each([...filings, 'oil', 'pending', 'approved', 'half-day course'])('refusal by the records changed keeps the draft and survives reload for %s', action => {
  const half = action === 'half-day course'
  seed(a, half ? 'LL*' : 'LL')
  const { done } = open({}, half ? cells.slice(0, 1) : cells)
  tick(action === 'approved')
  edit(true)
  const before = structuredClone(recordsAt(personId, a))
  const inputs = JSON.stringify(INPUTS)
  const n = steps()
  let refused = 0
  setConflictChecker(changes => {
    const match = changes.some(c => {
      if (action === 'oil') return c.collection === 'lw.ledger'
      if (action === 'pending') return c.collection === 'lw.cell' && (c.after as RequestRec[] | undefined)?.some(r => r.code === 'OL')
      if (half) return c.collection === 'inputs' && (c.after as { type?: string } | null)?.type === 'CSE'
      return c.collection === 'inputs' && c.id !== '__order' && !!c.after && !c.before
    })
    if (!match || refused) return null
    refused++
    return 'The record changed before this save'
  })
  press(half ? 'file-CSE' : action === 'oil' || action === 'pending' || action === 'approved' ? action : 'file-' + action)
  setConflictChecker(null)
  expect(refused).toBe(1)
  waits(done, n)
  expect(JSON.stringify(INPUTS)).toBe(inputs)
  expect(awardsOnDay(personId, a)).toHaveLength(0)
  expect(recordsAt(personId, a)).toEqual(before)
  cleanup()
  reload()
  expect(recordsAt(personId, a)).toEqual(before)
})

it.each(filings)('refused %s leaves the bid alone until close', code => {
  expect(fileStraight(cells, code).done).toBe(2)
  seed()
  const { done } = open()
  edit(true)
  const n = steps()
  press('file-' + code)
  expect(el('note').textContent).toContain('already holds')
  waits(done, n)
  expect(rowDocIds(bid()!)).toHaveLength(0)
  click('cancel')
  expect([bid()?.remarks, bid()?.till, rowDocIds(bid()!).length, steps() - n]).toEqual(['Private', false, 1, 1])
})
it('filing the same course twice over an afternoon bid saves no words the second time', () => {
  seed(a, 'LL*')
  const one = cells.slice(0, 1)
  open({}, one)
  click('file-CSE')
  cleanup()
  const { done } = open({}, one)
  edit()
  const n = steps()
  click('file-CSE')
  expect(el('note').textContent).toContain('already holds')
  waits(done, n)
  expect(courses()).toHaveLength(1)
})

it.each(filings)('one duplicate and one new %s save together with the words', code => {
  expect(fileStraight(cells.slice(0, 1), code).done).toBe(1)
  seed()
  const { done } = open()
  edit()
  const n = steps()
  press('file-' + code)
  expect(done).toHaveBeenCalledWith(true, true)
  expect([bid()?.remarks, bid()?.till, steps() - n]).toEqual(['Private', false, 1])
  click('cancel')
  expect(steps() - n).toBe(1)
  expect(globalUndo().ok).toBe(true)
  expect(bid()?.remarks).toBe('Trip')
})

it.each([
  ['0', 'Type how many days'], ['366', 'more than 365'], ['bad', 'Type how many days'],
  ['0.3', 'halves'], ['0.25', 'halves'],
])('invalid Grant OIL %s then correction, one Undo restores the original bid after reload', (value, why) => {
  seed()
  const { done } = open()
  edit(true)
  const n = steps()
  const read = () => [bid()?.remarks, rowDocIds(bid()!).length, bid()?.till ?? true, awardsOnDay(personId, a).length]
  const old = ['Trip', 0, true, 0]
  click('oil')
  type('oil-days', value)
  click('oil-give')
  expect(el('oil-err').textContent).toContain(why)
  waits(done, n)
  expect(read()).toEqual(old)
  type('oil-days', '1')
  type('oil-why', 'Duty')
  click('oil-give')
  expect(done).toHaveBeenCalledWith(true)
  expect(read()).toEqual(['Private', 1, false, 1])
  expect(steps() - n).toBe(1)
  expect(globalUndo().ok).toBe(true)
  expect(read()).toEqual(old)
  cleanup()
  reload()
  expect(read()).toEqual(old)
})
it.each(['0.5', '365'])('valid Grant OIL %s takes the words in one step', amount => {
  seed()
  const { done } = open()
  edit()
  const n = steps()
  click('oil')
  type('oil-days', amount)
  click('oil-give')
  expect(done).toHaveBeenCalledWith(true)
  expect([bid()?.remarks, bid()?.till, awardsOnDay(personId, a).length, steps() - n]).toEqual(['Private', false, 1, 1])
  expect(globalUndo().ok).toBe(true)
  expect(bid()?.remarks).toBe('Trip')
})

it('an invalid grant rolls back the approved leave’s words on Inputs too', () => {
  expect(placeApproved(cells, 'LL', { remarks: 'Trip' }).approved).toBe(2)
  const { done } = open()
  edit()
  const n = steps()
  const read = () => [remarks(a), tillShown(leaves(a)[0]), awardsOnDay(personId, a).length]
  click('oil')
  type('oil-days', '0.3')
  click('oil-give')
  expect(el('oil-err').textContent).toContain('halves')
  expect(done).not.toHaveBeenCalled()
  expect(read()).toEqual([['Trip'], true, 0])
  expect(steps()).toBe(n)
  type('oil-days', '1')
  click('oil-give')
  expect(done).toHaveBeenCalledWith(true)
  expect(read()).toEqual([['Private'], false, 1])
  expect(steps() - n).toBe(1)
  expect(globalUndo().ok).toBe(true)
  expect(read()).toEqual([['Trip'], true, 0])
})

it('T-B7 D4240 a partial fill keeps its words and file until another edit differs', () => {
  expect(placeApproved(cells.slice(0, 1), 'LL', { remarks: 'Trip' }).approved).toBe(1)
  open()
  const door = () => warSheetCounts()[0]!
  const lost = () => warSheetLostAtRestore(door())
  edit(true)
  expect(door()).toEqual({ boxes: 0 })
  expect(lost()).toEqual({ boxes: 3, always: true })
  tick(false)
  const n = steps()
  click('OL')
  expect(screen.queryByTestId('select-sheet')).not.toBeNull()
  expect(since(n)).toEqual(['lw.edit'])
  const saved = [
    { bids: [], leaves: [['LL', undefined, 'Private', false, ['trip.pdf']]] },
    { bids: [['OL', 'pending', 'Private', false, ['trip.pdf']]], leaves: [] },
  ]
  expect(pickedLeave()).toEqual(saved)
  expect(lost()).toBe(door())
  type('remarks', 'Trip')
  click('till')
  expect(lost()).toEqual({ boxes: door().boxes + 2 })
  type('remarks', 'Private')
  click('till')
  expect(lost()).toBe(door())
  expect(sheetCountAsks(lost())).toBe(false)
  click('cancel')
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(since(n)).toEqual(['lw.edit'])
  expect(globalUndo().ok).toBe(true)
  expect(pickedLeave()).toEqual([
    { bids: [], leaves: [['LL', undefined, 'Trip', true, []]] },
    { bids: [], leaves: [] },
  ])
  expect(globalRedo().ok).toBe(true)
  expect(pickedLeave()).toEqual(saved)
})

it.each([false, true])('D3613 only the ordinary count asks on empty days or a group (group %s)', group => {
  if (group) seed()
  const people = group ? [personId, 'hunter'] : [personId]
  const sel = { people, from: a, to: b, cells: people.flatMap(id => days.map(date => ({ personId: id, date }))) }
  const n = steps()
  render(<SelectSheet sel={sel} people={id => id} role="admin" canDecide onDone={vi.fn()} onClose={vi.fn()} onMove={vi.fn()} />)
  if (group) {
    click('oil')
    type('oil-why', 'Extra shift')
    type('oil-given-by', 'Duty lead')
  } else edit()
  const count = warSheetCounts()[0]!
  expect(count.boxes).toBe(2)
  expect(warSheetLostAtRestore(count)).toBe(count)
  expect(sheetCountAsks(count)).toBe(true)
  expect(steps()).toBe(n)
  expect(bid()?.remarks).toBe(group ? 'Trip' : undefined)
})

it('a partial fill carries the words onto the skipped leave in the same step', () => {
  expect(placeApproved(cells.slice(0, 1), 'LL', { remarks: 'Trip' }).approved).toBe(1)
  const { done } = open()
  type('remarks', 'Private')
  tick(false)
  const n = steps()
  click('OL')
  expect(done).toHaveBeenCalledWith(true, true)
  expect(el('note').textContent).toContain('skipped')
  expect([bid(b)?.remarks, remarks(a), steps() - n]).toEqual(['Private', ['Private'], 1])
  click('cancel')
  expect(steps() - n).toBe(1)
  expect(globalUndo().ok).toBe(true)
  expect([bid(b), remarks(a)]).toEqual([undefined, ['Trip']])
})

it.each(['Inputs AM', 'CSE', '*LL', 'OD'])('Delete with %s, approved PM and an award takes one step', kind => {
  if (kind === 'Inputs AM') {
    expect(commitInput(null, { type: 'LL', ...spanFields('am'), start: a, end: b, remarks: '', sans: null, docIds: [] }, [personId])).toBe(true)
  } else {
    for (const d of days) fileAbsence(personId, kind, d)
  }
  expect(placeApproved(cells, 'OL*', { remarks: 'Trip' }).approved).toBe(2)
  for (const d of days) expect(setDayAward(personId, d, 1, { note: 'Duty' })).toBeNull()
  const { done } = open()
  edit()
  const n = steps()
  press('delete')
  // D260 (round 15, R5): the approved afternoon goes whatever stands beside it. What was filed on the Inputs page stays, and is
  // no skipped day. Beside a course or an overseas duty the approved leave used to stay, and was the "skipped" one.
  expect(done).toHaveBeenCalledWith(true)
  expect(days.map(remarks)).toEqual([[], []])
  expect(awardsOnDay(personId, a)).toHaveLength(0)
  expect(_timelineEntries().slice(n).map(e => e.type)).toEqual(['lw.clear'])
  expect(globalUndo().ok).toBe(true)
  expect(days.map(remarks)).toEqual([['Trip'], ['Trip']])
  expect(awardsOnDay(personId, a)).toHaveLength(1)
})

it('a refused filing does not make a reverted till tick or opening remark an edit', () => {
  expect(fileStraight(cells, 'CSE').done).toBe(2)
  expect(setCell(personId, a, 'LL', { remarks: 'Trip', till: false })).toBe(true)
  open()
  const n = steps()
  edit()
  click('file-CSE')
  type('remarks', 'Trip')
  click('till')
  click('cancel')
  expect([bid()?.remarks, bid()?.till, steps() - n]).toEqual(['Trip', false, 0])
})

it('a refused Delete including an award takes neither the leave nor the award', () => {
  seed()
  expect(setDayAward(personId, a, 1)).toBeNull()
  const { done } = open()
  edit()
  const n = steps()
  setConflictChecker(() => activeEnvelope()?.type === 'lw.clear' ? 'Changed' : null)
  press('delete')
  setConflictChecker(null)
  waits(done, n)
  expect(awardsOnDay(personId, a)).toHaveLength(1)
  expect(el('blocked').textContent).toContain('changed')
  press('delete')
  expect(steps() - n).toBe(1)
  expect(awardsOnDay(personId, a)).toHaveLength(0)
})

it.each(['delete', 'fill'])('a member’s %s beside approved afternoons takes one Undo', route => {
  openDates('2026-07-01', '2026-07-31')
  expect(placeApproved(cells, 'LL*', { remarks: 'Trip' }).approved).toBe(2)
  login('us', 'us')
  expect(getState().role).toBe('member')
  if (route === 'delete') for (const day of days) seed(day, '*OL')
  const { done } = open()
  if (route === 'fill') click('portion-am')
  type('remarks', 'Private')
  const n = steps()
  press(route === 'delete' ? 'delete' : 'OL')
  if (route === 'delete') {
    expect(el('note').textContent).toContain('skipped')
    expect(done).toHaveBeenCalledWith(true, true)
  } else expect(done).toHaveBeenCalledWith(true)
  const read = () => days.map(d => bids(d).map(r => r.remarks))
  const empty = [[], []]
  const trip = [['Trip'], ['Trip']]
  const changed = [['Private'], ['Private']]
  expect([read(), days.map(remarks), steps() - n]).toEqual([route === 'delete' ? empty : changed, changed, 1])
  cleanup()
  expect(globalUndo().ok).toBe(true)
  expect([read(), days.map(remarks)]).toEqual([route === 'delete' ? trip : empty, trip])
})

it.each(['LL', 'OL', 'OIL', 'CCL', 'EL', 'CL', 'FCL', 'PL'])('one Undo after a full %s press', code => {
  seed()
  open()
  edit()
  click('portion-pm')
  const n = steps()
  click(code)
  expect(steps() - n).toBe(1)
  expect(globalUndo().ok).toBe(true)
  expect(bid()?.remarks).toBe('Trip')
})

it.each(['cancel', 'esc', 'move', 'tap', 'guard', 'flush'])('untouched exit %s makes no step', route => {
  seed()
  const { flushRef } = open()
  const n = steps()
  if (route === 'flush') act(() => flushRef.current!())
  else if (route === 'esc') fireEvent.keyDown(document, { key: 'Escape' })
  else if (route === 'guard') act(() => { closeWarAll() })
  else if (route === 'tap') {
    const table = document.createElement('table')
    table.className = 'mx'
    const cell = table.insertRow().insertCell()
    cell.dataset.testid = 'cell-bane'
    document.body.append(table)
    fireEvent.click(cell)
    table.remove()
  } else click(route)
  if (route !== 'flush') expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(steps()).toBe(n)
  expect(bid()?.remarks).toBe('Trip')
})

it('Undo a bid beside an unchanged approval after an Overseas posting', () => {
  expect(placeApproved(cells, 'LL*', { remarks: 'Trip' }).approved).toBe(2)
  expect(postOut(personId, '2026-07-18', 'overseas')).toBe(true)
  notify()
  const { done } = open()
  tick(false)
  click('portion-am')
  type('remarks', 'Private')
  const n = steps()
  click('OL')
  cleanup()
  expect(done).toHaveBeenCalledWith(true)
  expect(steps() - n).toBe(1)
  const read = () => days.map(d => [bids(d).map(r => r.code), remarks(d)])
  const saved = read()
  expect(saved).toEqual(days.map(() => [['*OL'], ['Private']]))
  expect(globalUndo().ok).toBe(true)
  expect(read()).toEqual(days.map(() => [[], ['Trip']]))
  expect(globalRedo().ok).toBe(true)
  reload()
  expect(read()).toEqual(saved)
})

/* Check the actual saved rows as well as the grid. A restored object in memory can hide a missed write. */
function readRows() {
  const byId = (x: { id: string }, y: { id: string }) => x.id.localeCompare(y.id)
  const raw = db.keys().filter(k => k.startsWith('rec:')).map(k => JSON.parse(db.read(k)!))
    .filter(r => r.pid === personId && r.kind === 'request' && days.includes(r.date)).sort(byId)
  expect(raw).toEqual(days.flatMap(date => bids(date).map(r => ({ ...r, pid: personId, date }))).sort(byId))
  return structuredClone({
    raw,
    leaves: days.map(d => leaveInputsAt(personId, d).map(r => [r.iid, r.type, r.remarks, r.till, rowDocIds(r)])),
    awards: days.map(d => awardsOnDay(personId, d).map(x => x.id)),
    bell: noticesFor(personId).map(n => noticeWords(n).what),
  })
}
it.each(['approve', 'refuse', 'cancel', 'delete', 'file-CSE', 'file-OD', 'file-ATCH', 'file-OTH', 'oil', 'move', 'LL', 'auto', 'newDrag'])(
  'saved rows, Undo, Redo and reload for %s', route => {
    for (const d of days) seed(d, 'OL')
    const before = readRows()
    const { flushRef } = open()
    tick(route === 'auto')
    edit(true)
    const n = steps()
    if (route === 'newDrag') act(() => flushRef.current!())
    else press(route === 'auto' ? 'LL' : route)
    cleanup()
    const saved = readRows()
    expect(steps() - n).toBe(1)
    expect(globalUndo().ok).toBe(true)
    expect(readRows()).toEqual(before)
    expect(globalRedo().ok).toBe(true)
    expect(readRows()).toEqual(saved)
    reload()
    expect(readRows()).toEqual(saved)
  },
)
it.each(['forward', 'back', 'part', 'past', 'gap', 'halves', 'two', 'multi'])('Move, Undo, Redo and reload for %s', which => {
  function place(dates: string[], code = 'LL', pid = personId) {
    const pick = dates.map(date => ({ personId: pid, date }))
    expect(placeApproved(pick, code, { remarks: 'Trip', till: false }).approved).toBe(dates.length)
  }
  if (which === 'two' || which === 'past' || which === 'gap') {
    place([a])
    place([which === 'gap' ? '2026-07-22' : b])
  } else if (which === 'halves') {
    place(days, '*LL')
    place(days, 'OL*')
  } else place(days)
  if (which === 'multi') place(days, 'LL', 'ammo')
  const pick = ['part', 'past', 'gap'].includes(which) ? cells.slice(0, 1)
    : which === 'multi' ? [...cells, ...days.map(date => ({ date, personId: 'ammo' }))] : cells
  const read = () => structuredClone({
    data: readRows(),
    inputs: INPUTS.filter(r => r.lw && (holds(r, personId) || holds(r, 'ammo')))
      .map(r => [r.iid, r.date, r.end, r.remarks, r.till, r.lwMoved]).sort(),
    others: noticesFor('ammo').map(n => noticeWords(n).what),
  })
  const move = movableRecords(pick)
  if (which === 'multi') expect(move).toHaveLength(4)
  const before = read(), n = steps()
  expect(moveRecords(move, which === 'back' ? -1 : which === 'gap' ? 4 : pick.length === 1 ? 2 : 1)).toBe('moved')
  expect(steps() - n).toBe(1)
  const saved = read()
  expect(saved.data.bell.join(' ')).toContain('moved')
  if (which === 'multi') expect(saved.others.join(' ')).toContain('moved')
  expect(globalUndo().ok).toBe(true)
  expect(read()).toEqual(before)
  expect(globalRedo().ok).toBe(true)
  expect(read()).toEqual(saved)
  reload()
  expect(read()).toEqual(saved)
})
