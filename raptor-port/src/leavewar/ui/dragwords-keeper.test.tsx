// @vitest-environment jsdom
/* D4240, D4433, D4279. Close on success as the grid does. Reload the war and Inputs
   from their own saved rows, so a rollback in memory alone cannot pass. */
import { readFileSync } from 'node:fs'
import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { tapClock } from './secondtap'
import { activeEnvelope, setConflictChecker } from '../../command'
import { storeBackend } from '../../engine/hooks'
import { INPUTS, holds } from '../../engine/inputs'
import { indexCallsigns, PEOPLE } from '../../engine/people'
import { accountsLoad, sessionFor, signIn, updateAccount } from '../../state/accounts'
import { rowDocIds } from '../../state/docs'
import { warSheetCounts } from '../../state/guard'
import { stashDrop, stashPut } from '../../engine/weekstash'
import { ELOG, elogClear, elogFlush, elogLoad } from '../../engine/editlog'
import { lwLeft, setLwOnScreen } from '../state/screen'
import { join } from 'node:path'
import { NOTICES, noticesFor, noticeWords } from '../../state/notices'
import { hydrate, wireRows, writeSeedRows } from '../../state/persist'
import { initStore as initApp, notify, resetSession } from '../../state/store'
import { installGlobalUndo } from '../../state/undo-wire'
import { SCHEMA_VERSION } from '../../storage/reset'
import { makeSchema } from '../../storage/schema'
import { Whiteboard } from '../../storage/whiteboard'
import { pickDate } from '../../ui/datecal-testkit'
import { discardStanding } from '../../ui/discard'
import '../../ui/guard'
import { globalRedo, globalUndo } from '../../undo'
import { _resetTimeline, _timelineEntries } from '../../undo/timeline'
import type { RequestRec } from '../engine'
import { setMemberTodayForTests } from '../engine/opendates'
import { projectPeople } from '../state/raptorRoster'
import { memoryBackend } from '../state/storage'
import {
  awardsOnDay, fileStraight, getState, initStore, lwHistInit, movableRecords, moveRecords, openDates,
  placeApproved, postingSame, recordsAt, setCell, setBidStates, closeDates, setPeople, setPostIn,
} from '../state/store'
import { leaveInputsAt, postOut, undoPostOut, wireLeaveWarSync } from '../sync'
import { SelectSheet } from './SelectSheet'
import { useVersion } from './useStore'
import { saveWordsAlone, wordsHaveHome } from './wordskeeper'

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
  setLwOnScreen(true)
  elogClear()
})
afterEach(() => {
  setConflictChecker(null)
  cleanup()
  stashDrop(week)
  lwLeft()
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
  elogFlush()
  _resetTimeline()
  INPUTS.length = 0
  NOTICES.length = 0
  hydrate(wb)
  start()
  elogLoad()
}

const week = '20/07/2026'
const damage = () => stashPut(week, '{"unreadable":true}')
function open(pid = personId) {
  const selection = { people: [pid], from: a, to: b, cells: days.map(date => ({ personId: pid, date })) }
  const done = vi.fn()
  const move = vi.fn()
  function Window() {
    useVersion()
    const [closed, setClosed] = useState(false)
    const { role } = getState()
    return closed ? null : <SelectSheet sel={selection} people={() => 'Ranger'} role={role} canDecide={role === 'admin'}
      onDone={(...args) => { done(...args); if (!args[1]) setClosed(true) }} onClose={() => setClosed(true)}
      onMove={move}
      onPostOut={(id, date, outcome, refused) => postOut(id, date, outcome, refused) ? undefined : 'Posting rejected'}
      onPostIn={(id, date) => setPostIn(id, date) ? undefined : 'Posting rejected'} />
  }
  render(<Window />)
  return { done, move }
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

function mixed() {
  expect(placeApproved(cells.slice(0, 1), 'LL', { remarks: 'Trip' }).approved).toBe(1)
  seed(b)
}
function read() {
  return structuredClone({
    records: days.map(d => recordsAt(personId, d)),
    inputs: INPUTS.filter(r => holds(r, personId)),
    awards: days.map(d => awardsOnDay(personId, d)),
    bell: noticesFor(personId).map(n => noticeWords(n).what),
    lines: ELOG.rows.filter(r => r.sect === 'abs').map(r => r.lbl),
    posting: getState().postOuts[personId],
  })
}
function unchanged(before: ReturnType<typeof read>, n: number) {
  expect(steps()).toBe(n)
  expect(read()).toEqual(before)
  cleanup()
  setConflictChecker(null)
  reload()
  expect(read()).toEqual(before)
}
const leave = '[aria-label="Which leave"]', acts = '.bp-acts', post = '.po-foot'
function blocked(row: string) {
  const note = el('blocked')
  expect(screen.getAllByTestId('sel-blocked')).toHaveLength(1)
  expect(note.querySelector('b')?.textContent).toBe('Blocked:')
  const target = document.querySelector(row)!
  expect(row === leave ? target.firstElementChild : target.previousElementSibling?.firstElementChild).toBe(note)
  return note.textContent!
}
function draft() {
  expect(el('remarks')).toHaveProperty('value', 'Private')
  expect(el('till')).toHaveProperty('checked', false)
  expect(el('doc-row').textContent).toContain('trip.pdf')
}
function showPosting(button: string) {
  click('more')
  click(button)
  return button === 'postout' ? 'po-confirm' : 'pi-confirm'
}

// Each distinct button, including both leave writers. Move and Post out save the words
// alone. Post in owns a command too. Shared handlers get one call site per group.
const routes = [
  ['pending', 'fill', 'lw.edit', leave],
  ['approved', 'fill', 'lw.placeApproved', leave],
  ['file-CSE', 'file', 'lw.file', leave],
  ['file-OD', 'file', 'lw.file', leave],
  ['file-ATCH', 'file', 'lw.file', leave],
  ['file-OTH', 'file', 'lw.file', leave],
  ['approve', 'decide', 'lw.decide', acts],
  ['refuse', 'decide', 'lw.decide', acts],
  ['delete', 'delete', 'lw.edit', acts],
  ['oil', 'give', 'lw.award', '.oil-amount'],
  ['move', 'alone', 'lw.reqmeta', acts],
  ['postout', 'alone', 'lw.postout', post],
  ['postin', 'direct', 'lw.edit', post],
] as const

it('every press has a row, including each button that shares a command', () => {
  const source = readFileSync(join(__dirname, 'SelectSheet.tsx'), 'utf8')
  expect(new Set(routes.map(([id]) => id)).size).toBe(13)
  const shared = routes.filter(([, group]) => group !== 'direct' && group !== 'alone')
  expect([...source.matchAll(/\bpress\(/g)]).toHaveLength(new Set(shared.map(([, group]) => group)).size)
  expect([...source.matchAll(/\bpressWithWords\(/g)]).toHaveLength(1 + routes.filter(([, g]) => g === 'direct').length)
  expect([...source.matchAll(/\bsaveWords\(/g)]).toHaveLength(2 + routes.filter(([, g]) => g === 'alone').length)
})

it.each(routes)('D4240 %s does nothing — no step, draft kept and both stores unchanged on reload', (button, group, _command, row) => {
  if (group === 'file') expect(fileStraight(cells, button.slice(5)).done).toBe(2)
  if (button === 'approve' || button === 'delete') {
    expect(placeApproved(cells, 'LL', { remarks: 'Trip' }).approved).toBe(2)
    if (button === 'delete') damage()
  } else if (button !== 'move') {
    seed()
    if (group === 'fill' || button === 'refuse') seed(b)
    if (button === 'approved') damage()
    if (button === 'refuse') expect(setBidStates(cells, 'refused').decided).toBe(2)
    if (button === 'postout') expect(postOut(personId, a, 'overseas')).toBe(true)
    if (button === 'postin') expect(setPostIn(personId, a)).toBe(true)
  }
  const { done, move } = open()
  if (group === 'fill') tick(button === 'approved')
  edit(true)
  const before = read(), n = steps()
  if (row === post) {
    const confirm = showPosting(button)
    click(confirm)
    expect(steps()).toBe(n)
    expect(el(confirm)).toHaveProperty('disabled', true)
    expect(screen.queryByTestId('sel-note')).toBeNull()
    expect(screen.queryByTestId('sel-blocked')).toBeNull()
  } else {
    if (button === 'move') expect(screen.queryByTestId('sel-move')).toBeNull()
    else if (button === 'oil') {
      click('oil')
      type('oil-days', '0.3')
      click('oil-give')
      expect(el('oil-err').textContent).toContain('halves')
    } else {
      if (group === 'fill') click('LL')
      else press(button)
      const why = group === 'file' ? /already holds/ : button === 'approved' ? /2 days kept pending.*locked/
        : button === 'pending' ? /Nothing could be written/ : button === 'approve' ? /already approved/
          /* (D4565: a bid already refused is said to be so, by whom; it read "None of those could be decided") */
          : button === 'refuse' ? /^2 not changed: Already refused by Saber\.$/ : /^Blocked: the saved copy of the week of .* could not be read/
      // a Delete a damaged week stopped says so in the grey note, not "already decided, or filed on the Inputs page" (D4273)
      expect(el(button === 'delete' ? 'blocked' : 'note').textContent).toMatch(why)
    }
    draft()
  }
  expect(done).not.toHaveBeenCalled()
  expect(move).not.toHaveBeenCalled()
  unchanged(before, n)
})

for (const failure of ['Inputs', 'last step'] as const) {
  it.each(routes)('D4240 D4271 %s — ' + failure + ' refuses, the draft stays at its row', (button, group, command, row) => {
    if (failure === 'Inputs') {
      // Leave needs an empty day to write. A member's Delete takes the bid but leaves the approved day.
      if (group === 'fill') expect(placeApproved(cells.slice(0, 1), 'LL', { remarks: 'Trip' }).approved).toBe(1)
      else mixed()
      if (button === 'delete') { openDates(a, b); login('us', 'us') }
      damage()
    } else seed()
    const { done, move } = open()
    if (group === 'fill') tick(button === 'approved')
    edit(true)
    const before = read(), n = steps()
    if (failure === 'last step') setConflictChecker(() => activeEnvelope()?.type === command ? 'Changed' : null)
    if (row === post) click(showPosting(button))
    else press(button)
    const text = blocked(row)
    expect(done).not.toHaveBeenCalled()
    expect(move).not.toHaveBeenCalled()
    if (row !== post) draft()
    if (button === 'delete') {
      expect(el('delete').classList.contains('armed')).toBe(false)
      expect(el('delete').lastElementChild?.textContent).toBe('Delete')
    }
    if (failure === 'Inputs' && row === post) {
      // D350: the posting went through before the separate words command was refused.
      const direction = button === 'postin' ? 'in' : 'out'
      expect(text).toContain('was posted ' + direction)
      expect(text).toContain('Tap ✕ to try saving')
      expect(postingSame(personId, direction, a, 'overseas')).toBe(true)
      expect([remarks(a), bid(b)?.remarks, bid(b)?.docIds]).toEqual([['Trip'], 'Trip', undefined])
      const saved = read()
      cleanup()
      reload()
      expect(read()).toEqual(saved)
    } else {
      if (failure === 'Inputs') expect(text).toContain('week of 20 Jul')
      unchanged(before, n)
    }
  })
}

it('D4279 Monday approved, Tuesday pending — Refuse changes neither if Monday cannot save, clearing the box lets Tuesday go', () => {
  mixed()
  damage()
  open()
  type('remarks', 'Private')
  const before = read(), n = steps()
  click('refuse')
  expect(blocked(acts)).toContain('week of 20 Jul')
  expect(el('remarks')).toHaveProperty('value', 'Private')
  expect(steps()).toBe(n)
  expect(read()).toEqual(before)
  type('remarks', '')
  click('refuse')
  expect(steps()).toBe(n + 1)
  expect(remarks(a)).toEqual(['Trip'])
  expect(bid(b)).toMatchObject({ state: 'refused', remarks: 'Trip' })
  const saved = read()
  cleanup()
  reload()
  expect(read()).toEqual(saved)
})

it('D4276 ✕ keeps the draft and names the damaged week, without a partial save on the bid', () => {
  mixed()
  damage()
  open()
  edit(true)
  const before = read(), n = steps()
  click('cancel')
  expect(blocked('.bidsheet-hd')).toContain('week of 20 Jul')
  draft()
  unchanged(before, n)
})

it('D4273 Move names a damaged week beyond the drag when the approved leave crosses into it', () => {
  seed()
  const throughMonday = Array.from({ length: 7 }, (_, i) => ({ personId, date: '2026-07-' + (21 + i) }))
  expect(placeApproved(throughMonday, 'LL', { remarks: 'Trip' }).approved).toBe(7)
  expect(leaves(b)[0]!.iid).toBe(leaves('2026-07-27')[0]!.iid)
  stashPut('27/07/2026', '{"unreadable":true}')
  try {
    const { move } = open()
    type('remarks', 'Private')
    click('move')
    expect(blocked(acts)).toContain('week of 27 Jul')
    expect(move).not.toHaveBeenCalled()
    expect(el('remarks')).toHaveProperty('value', 'Private')
    expect([remarks('2026-07-27'), remarks(b), bid()?.remarks]).toEqual([['Trip'], ['Trip'], 'Trip'])
  } finally {
    stashDrop('27/07/2026')
  }
})

it('D3349 D3613 a member’s closed refused bids cannot take a remark, till or file', async () => {
  seed()
  seed(b)
  expect(setBidStates(cells, 'refused').decided).toBe(2)
  closeDates(a, b)
  login('us', 'us')
  open()
  edit(true)
  const before = read(), n = steps()
  expect(warSheetCounts().map(c => c.boxes)).toContain(3)
  click('cancel')
  expect(discardStanding()).toBeTruthy()
  await act(async () => { discardStanding()?.answer(false) })
  draft()
  unchanged(before, n)
})

it.each(['postout', 'postin'])('D4433 %s lights for a new posting or changed date, dims on return and saves the waiting remark only at ✕', button => {
  seed()
  open()
  const confirm = showPosting(button)
  expect(el(confirm)).toHaveProperty('disabled', false)
  click(confirm)
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  open()
  type('remarks', 'Family trip')
  const before = read(), n = steps()
  const date = button === 'postout' ? 'po-date' : 'pi-date'
  showPosting(button)
  expect(el(confirm)).toHaveProperty('disabled', true)
  pickDate(el(date), b)
  expect(el(confirm)).toHaveProperty('disabled', false)
  pickDate(el(date), a)
  expect(el(confirm)).toHaveProperty('disabled', true)
  if (button === 'postout') {
    click('po-delete')
    expect(el(confirm)).toHaveProperty('disabled', false)
    click('po-overseas')
    expect(el(confirm)).toHaveProperty('disabled', true)
  }
  click(confirm)
  expect(steps()).toBe(n)
  expect(read()).toEqual(before)
  expect(el(confirm)).toHaveProperty('disabled', true)
  click('cancel')
  expect(bid()?.remarks).toBe('Family trip')
  expect(steps()).toBe(n + 1)
  cleanup()
  reload()
  expect(bid()?.remarks).toBe('Family trip')
})

it('D4433 saved Delete dims without asking, Undo post out lights the same choice', () => {
  expect(postOut(personId, a, 'delete')).toBe(true)
  open()
  showPosting('postout')
  /* it opens on the saved Delete, so it is dim at once (the walk of 23 Dec 26, P-05): it opened on Overseas Sqn, lit, and one
     press archived him. Another choice lights it, the saved one again dims it (D4433) */
  expect(el('po-delete').getAttribute('aria-pressed')).toBe('true')
  expect(el('po-confirm')).toHaveProperty('disabled', true)
  click('po-overseas')
  expect(el('po-confirm')).toHaveProperty('disabled', false)
  click('po-delete')
  expect(el('po-confirm')).toHaveProperty('disabled', true)
  click('po-confirm')
  expect(screen.queryByTestId('sel-po-delete-ask')).toBeNull()
  act(() => { expect(undoPostOut(personId)).toBe(true) })
  expect(el('po-confirm')).toHaveProperty('disabled', false)
  click('po-confirm')
  expect(el('po-delete-ask')).toBeTruthy()
})

it('D4433 Post in taken back lights the same date', () => {
  expect(setPostIn(personId, a)).toBe(true)
  open()
  showPosting('postin')
  expect(el('pi-confirm')).toHaveProperty('disabled', true)
  act(() => { expect(setPostIn(personId, null)).toBe(true) })
  expect(el('pi-confirm')).toHaveProperty('disabled', false)
})

it.each([personId, 'stiff'])('D4433 a posting due for %s runs on press unless held for the last admin', pid => {
  const held = pid === 'stiff'
  if (held) expect(updateAccount('acad2', { role: 'main' })).toBeNull()
  expect(postOut(pid, a, 'overseas')).toBe(true)
  vi.setSystemTime(new Date('2026-07-20T12:00:00Z'))
  setMemberTodayForTests(a)
  open(pid)
  showPosting('postout')
  expect(PEOPLE[pid].archived).toBeFalsy()
  expect(getState().postOuts[pid]?.poDone).toBeUndefined()
  if (held) expect(el('po-blocked').textContent).toContain('last admin')
  expect(el('po-confirm')).toHaveProperty('disabled', held)
  click('po-confirm')
  if (held) {
    expect(PEOPLE[pid].archived).toBeFalsy()
    expect(getState().postOuts[pid]?.poDone).toBeUndefined()
  } else {
    expect(PEOPLE[pid].archived).toBe(true)
    expect(getState().postOuts[pid]?.poDone).toBe(a)
  }
})

it('Move saves the edited bid before the move, with separate Undo and Redo steps and both changes after reload', () => {
  seed()
  seed(b)
  const original = read()
  const { move } = open()
  edit(true)
  click('move')
  expect(move).toHaveBeenCalledOnce()
  cleanup()
  expect(bid()?.remarks).toBe('Private')
  expect(rowDocIds(bid()!)).toHaveLength(1)
  const edited = read()
  expect(moveRecords(movableRecords(cells), 1)).toBe('moved')
  const moved = read()
  const records = () => read().records
  expect(globalUndo().ok).toBe(true)
  expect(records()).toEqual(edited.records)
  expect(globalUndo().ok).toBe(true)
  expect(records()).toEqual(original.records)
  expect(globalRedo().ok).toBe(true)
  expect(records()).toEqual(edited.records)
  expect(globalRedo().ok).toBe(true)
  expect(records()).toEqual(moved.records)
  reload()
  expect(records()).toEqual(moved.records)
})

it.each(['none', 'nowhere', 'unchanged', 'saved', 'refused'] as const)('saveWordsAlone answers %s', expected => {
  if (expected === 'nowhere') {
    seed()
    expect(setBidStates(cells, 'refused').decided).toBe(1)
    closeDates(a, b)
    login('us', 'us')
    expect(wordsHaveHome(cells)).toBe(false)
  } else mixed()
  if (expected === 'refused') damage()
  const t = expected === 'none' ? '' : expected === 'unchanged' ? 'Trip' : 'Private'
  const before = read(), n = steps()
  const answer = saveWordsAlone(cells, { t, till: undefined, docs: [] })
  expect(answer.kept).toBe(expected)
  if (expected === 'saved') {
    expect(steps()).toBe(n + 1)
    expect([remarks(a), bid(b)?.remarks]).toEqual([['Private'], 'Private'])
    const saved = read()
    reload()
    expect(read()).toEqual(saved)
  } else unchanged(before, n)
})

/* ---- round 15's redesign, stage R2: the refusal's own days and reason; the tick he chose ---- */

it('D953 D1226 Auto-approve with the date turned back on leaves the hidden date of the leave beside it, with its Undo, Redo and reload', () => {
  const prev = '2026-07-19'
  const ticks = () => [prev, a, b].map(d => leaves(d).map(r => r.till ?? true))
  expect(placeApproved([{ personId, date: prev }], 'LL', { remarks: 'Trip', till: false }).approved).toBe(1)
  seed()
  open()
  tick(false)
  click('till')
  click('LL')
  expect(bid()?.till).toBe(false)
  click('till')
  tick(true)
  click('LL')
  cleanup()
  const want = [[false], [true], [true]]
  expect(ticks()).toEqual(want)
  expect(globalUndo().ok).toBe(true)
  expect(ticks()).toEqual([[false], [], []])
  expect(globalRedo().ok).toBe(true)
  expect(ticks()).toEqual(want)
  reload()
  expect(ticks()).toEqual(want)
})

const from = (date: string, n: number) => Array.from({ length: n }, (_, i) => {
  const d = new Date(date + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + i)
  return { personId, date: d.toISOString().slice(0, 10) }
})
function withDamaged(weeks: string[], run: () => void) {
  for (const w of weeks) stashPut(w, '{"unreadable":true}')
  try { run() } finally { for (const w of weeks) stashDrop(w) }
}
it('D4273 an approval that would join a leave running on into a damaged week names that week', () => {
  expect(placeApproved(from('2026-07-22', 6), 'LL', { remarks: 'Trip' }).approved).toBe(6)
  seed()
  seed(b)
  withDamaged(['27/07/2026'], () => {
    open()
    click('approve')
    expect(bid()?.state).toBe('pending')
    expect(blocked(acts)).toContain('week of 27 Jul')
  })
})
it('D4273 a leave running through two damaged weeks names the first', () => {
  expect(placeApproved(from('2026-07-22', 13), 'LL', { remarks: 'Trip' }).approved).toBe(13)
  seed()
  seed(b)
  withDamaged(['27/07/2026', '03/08/2026'], () => {
    open()
    click('approve')
    expect(blocked(acts)).toContain('week of 27 Jul')
  })
})
it('D4273 two leaves, each running into a damaged week of its own: the one that refused names its week', () => {
  /* (never the week of 13 Jul: it is the one loaded, which is not read from its saved copy) */
  expect(placeApproved(from('2026-07-06', 15), 'LL', { remarks: 'Trip' }).approved).toBe(15)
  expect(placeApproved(from(b, 7), 'OL', { remarks: 'Visa' }).approved).toBe(7)
  withDamaged(['06/07/2026', '27/07/2026'], () => {
    open()
    type('remarks', 'Private')
    click('cancel')
    expect(blocked('.bidsheet-hd')).toContain('week of 6 Jul')
  })
})
it('D4338 Refuse with one more file over a full approved leave: said at the row he pressed, his file still in the box, nothing changed', () => {
  expect(placeApproved(cells.slice(0, 1), 'LL', { remarks: 'Trip', docIds: Array.from({ length: 20 }, (_, i) => 'old' + i) }).approved).toBe(1)
  seed(b)
  const { done } = open()
  edit(true)
  const before = read(), n = steps()
  click('refuse')
  expect(blocked(acts)).toContain('would have 21 files, and it can hold only 20')
  draft()
  expect(done).not.toHaveBeenCalled()
  unchanged(before, n)
})

/* D4338: every decision keeps every file. Sending an approved leave back to a bid (Refuse, back to waiting) is chat 515's file
   and waits for it: those cases are written and kept out of the suite until then. */
const many = Array.from({ length: 25 }, (_, i) => 'f' + i)
/** one bid of 25 files on each of these days: two half-day bids replaced by a whole day */
function bidOf25(...on: string[]) {
  for (const d of on) {
    expect(setCell(personId, d, '*LL', { docIds: many.slice(0, 13) })).toBe(true)
    expect(setCell(personId, d, 'LL*', { docIds: many.slice(13) })).toBe(true)
    expect(setCell(personId, d, 'LL')).toBe(true)
  }
}
const held25 = (d = a) => [...bids(d).map(r => [r.state, [...r.docIds ?? []].sort()]), ...leaves(d).map(r => ['approved', rowDocIds(r).sort()])]
const as = (state: string) => [[state, [...many].sort()]]
it('D4338 a bid of 25 files approved: the leave has all 25, through Undo, Redo and a reload', () => {
  bidOf25(a)
  expect(held25()).toEqual(as('pending'))
  expect(setBidStates(cells.slice(0, 1), 'approved').decided).toBe(1)
  expect(held25()).toEqual(as('approved'))
  globalUndo()
  expect(held25()).toEqual(as('pending'))
  globalRedo()
  expect(held25()).toEqual(as('approved'))
  reload()
  expect(held25()).toEqual(as('approved'))
})
it('D4338 a waiting bid of 25 files refused, sent back to waiting, refused and approved: all 25 each time, and after a reload', () => {
  bidOf25(a)
  for (const [to, state] of [['refused', 'refused'], ['pending', 'pending'], ['refused', 'refused'], ['approved', 'approved']] as const) {
    expect(setBidStates(cells.slice(0, 1), to).decided).toBe(1)
    expect(held25()).toEqual(as(state))
    globalUndo()
    globalRedo()
    expect(held25()).toEqual(as(state))
    reload()
    expect(held25()).toEqual(as(state))
  }
})
it('D4338 two days of 25 files approved one after the other join as one leave with all 25; Undo gives the second back whole', () => {
  bidOf25(a, b)
  expect(setBidStates(cells.slice(0, 1), 'approved').decided).toBe(1)
  expect(setBidStates(cells.slice(1), 'approved').decided).toBe(1)
  expect(leaves(a)[0]!.iid).toBe(leaves(b)[0]!.iid)
  expect(held25()).toEqual(as('approved'))
  globalUndo()
  expect([held25(a), held25(b)]).toEqual([as('approved'), as('pending')])
  globalRedo()
  reload()
  expect(leaves(a)[0]!.iid).toBe(leaves(b)[0]!.iid)
  expect(held25(b)).toEqual(as('approved'))
})
