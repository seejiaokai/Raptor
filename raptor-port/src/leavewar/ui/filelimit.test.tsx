// @vitest-environment jsdom
/* NO NEW FILE GOES ON PAST 20, AND NONE IS LOST IN SILENCE (D4338), at the windows a tap on a day opens: a bid's, an approved
   leave's, a new bid's, the day's list and a closed day's. The drag window's cases are in dragwords-keeper.test.tsx, the
   store's in ../savedback.test.ts. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { INPUTS } from '../../engine/inputs'
import { accountsLoad, sessionFor, signIn } from '../../state/accounts'
import { docGet } from '../../state/docs'
import { initStore as raptorInitStore, notify, resetSession } from '../../state/store'
import { discardStanding } from '../../ui/discard'
import '../../ui/guard'
import type { RequestRec } from '../engine'
import { projectPeople } from '../state/raptorRoster'
import { memoryBackend } from '../state/storage'
import { closeDates, initStore as lwInitStore, openDates, placeApproved, recordsAt, setBidStates, setCell, setPeople } from '../state/store'
import { leaveInputsAt, rowDocIds, wireLeaveWarSync } from '../sync'
import { Matrix } from './Matrix'

const P = 'bane'                                         // Ranger
const D = '2026-02-10', E = '2026-02-11'
const id = (t: string) => screen.getByTestId(t)
const click = (t: string) => fireEvent.click(id(t))
const up = () => !!screen.queryByTestId('bid-picker')
const ids = (n: number, k = 'old') => Array.from({ length: n }, (_, i) => k + i)
const bids = (d = D) => recordsAt(P, d).filter((r): r is RequestRec => r.kind === 'request')
const held = (d = D) => bids(d).map(r => [r.state, r.docIds?.length ?? 0, r.remarks ?? ''])
const leaveNow = (d = D) => leaveInputsAt(P, d).map(r => [r.type, rowDocIds(r).length, r.remarks ?? ''])
const type = (box: string, value: string) => fireEvent.change(id(box), { target: { value } })
function pick(row: string, n = 1) {
  const files = Array.from({ length: n }, (_, i) => new File(['pdf'], `new${i}.pdf`, { type: 'application/pdf' }))
  fireEvent.change(id(row).querySelector('input[type=file]')!, { target: { files } })
}
function open(d = D, auto = false) {
  render(<Matrix />)
  click(`cell-${P}-${d}`)
  const tick = screen.queryByTestId('bid-approve-tick')
  if (tick && (tick.getAttribute('aria-checked') === 'true') !== auto) fireEvent.click(tick)
}
const note = (would: number, day = '10 Feb') =>
  `Blocked: Ranger’s leave on ${day} would have ${would} files, and it can hold only 20. Nothing was saved. Take a file off or add fewer.`
const said = () => screen.queryByTestId('span-note')?.textContent ?? ''
function login(user: string, password: string) {
  resetSession(sessionFor(signIn(user, password)))
  notify()
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 0, 5, 9))
  INPUTS.length = 0
  lwInitStore(memoryBackend())
  raptorInitStore()
  accountsLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  login('ad', 'a')
})
afterEach(() => {
  cleanup()
  resetSession(null)
  vi.useRealTimers()
})

it('D4338 a new file on a full bid: nothing saved, the note says why, the file stays in the box; taken off, the note goes', () => {
  expect(setCell(P, D, 'LL', { remarks: 'Trip', docIds: ids(20) })).toBe(true)
  open()
  pick('bid-doc-row')
  expect(said()).toBe(note(21))
  expect(id('bid-doc-row').textContent).toContain('new0.pdf')
  expect(held()).toEqual([['pending', 20, 'Trip']])
  fireEvent.click(screen.getByLabelText('Remove new0.pdf'))
  expect(said()).toBe('')
  expect(held()).toEqual([['pending', 20, 'Trip']])
})
it('D4338 the 20th file goes on; two files on a bid of 19 do not, and neither is dropped alone', () => {
  expect(setCell(P, D, 'LL', { docIds: ids(19) })).toBe(true)
  open()
  pick('bid-doc-row', 2)
  expect(said()).toBe(note(21))
  expect(held()).toEqual([['pending', 19, '']])
  fireEvent.click(screen.getByLabelText('Remove new1.pdf'))
  expect(said()).toBe('')
  expect(held()).toEqual([['pending', 20, '']])
})
it.each<[string, () => void]>([
  ['Approve', () => click('decide-approve')],
  ['Refuse', () => click('decide-refuse')],
  ['Move', () => click('decide-shift')],
  ['another leave', () => click('bid-OL')],
  ['Pick a range', () => click('span-range')],
  ['CSE', () => click('bid-file-CSE')],
  ['Grant OIL', () => { click('bid-oil'); click('oil-give') }],
  ['Post out', () => { click('bid-more'); click('bid-postout'); click('po-confirm') }],
  ['Post in', () => { click('bid-more'); click('bid-postin'); click('pi-confirm') }],
])('D4338 %s with that file still in the box: stopped, the reason said again, the file and the bid as they were', (_what, press) => {
  expect(setCell(P, D, 'LL', { remarks: 'Trip', docIds: ids(20) })).toBe(true)
  open()
  pick('bid-doc-row')
  const inputs = INPUTS.length
  press()
  expect(up()).toBe(true)
  expect(said()).toBe(note(21))
  expect(id('bid-doc-row').textContent).toContain('new0.pdf')
  expect(held()).toEqual([['pending', 20, 'Trip']])
  expect(INPUTS).toHaveLength(inputs)
})
it('D4338 PM pressed on a morning bid with that file still in the box: the box stays the morning bid’s', () => {
  expect(setCell(P, D, '*LL', { docIds: ids(20) })).toBe(true)
  open()
  pick('bid-doc-row')
  click('portion-pm')
  expect(said()).toBe(note(21))
  expect(id('portion-am').getAttribute('aria-pressed')).toBe('true')
  expect(id('bid-doc-row').textContent).toContain('new0.pdf')
})
it('D4338 Delete still takes the bid, that file in the box or not', () => {
  expect(setCell(P, D, 'LL', { docIds: ids(20) })).toBe(true)
  open()
  pick('bid-doc-row')
  click('bid-clear')
  expect(bids()).toEqual([])
})
it('D4338 ✕ with that file still in the box asks before it is lost', async () => {
  expect(setCell(P, D, 'LL', { docIds: ids(20) })).toBe(true)
  open()
  pick('bid-doc-row')
  click('bid-cancel')
  expect(up()).toBe(true)
  await act(async () => { discardStanding()!.answer(false) })
  expect(id('bid-doc-row').textContent).toContain('new0.pdf')
  click('bid-cancel')
  await act(async () => { discardStanding()!.answer(true) })
  expect(up()).toBe(false)
  expect(held()).toEqual([['pending', 20, '']])
})

it.each([false, true])('D4338 a new bid with 21 files, Auto-approve %s: not placed, the files stay in the box; one off and it goes', auto => {
  open(D, auto)
  pick('bid-doc-row', 21)
  click('bid-LL')
  expect(up()).toBe(true)
  expect(said()).toBe(note(21))
  expect([bids(), leaveNow()]).toEqual([[], []])
  fireEvent.click(screen.getByLabelText('Remove new20.pdf'))
  click('bid-LL')
  expect([...held(), ...leaveNow()]).toEqual([auto ? ['LL', 20, ''] : ['pending', 20, '']])
})
it.each([false, true])('D4338 a range over a full bid with one new file, Auto-approve %s: no day is written', auto => {
  expect(setCell(P, E, 'LL', { docIds: ids(20) })).toBe(true)
  open(D, auto)
  click('span-range')
  click(`span-day-${E}`)
  pick('bid-doc-row')
  click('bid-LL')
  expect(said()).toBe(note(21, '11 Feb'))
  expect([bids(D), held(E), leaveNow(D), leaveNow(E)]).toEqual([[], [['pending', 20, '']], [], []])
})

it('D4338 a new file on a full approved leave: nothing saved, the note says why, his typed remark stays and still saves', () => {
  expect(placeApproved([{ personId: P, date: D }], 'LL', { remarks: 'Trip', docIds: ids(20) }).approved).toBe(1)
  open()
  type('bid-remarks', 'Private')
  pick('bid-doc-row')
  expect(said()).toBe(note(21))
  expect(leaveNow()).toEqual([['LL', 20, 'Trip']])
  expect(id('bid-remarks')).toHaveProperty('value', 'Private')
  click('bid-cancel')
  expect(up()).toBe(false)
  expect(leaveNow()).toEqual([['LL', 20, 'Private']])
})
it('D4338 an approved leave holding 25 files keeps them all when its remark is changed', () => {
  expect(setCell(P, D, '*LL', { docIds: ids(13, 'a') })).toBe(true)
  expect(setCell(P, D, 'LL*', { docIds: ids(12, 'b') })).toBe(true)
  expect(placeApproved([{ personId: P, date: D }], 'LL').approved).toBe(1)
  expect(leaveNow()).toEqual([['LL', 25, '']])
  open()
  type('bid-remarks', 'Private')
  fireEvent.blur(id('bid-remarks'))
  expect(said()).toBe('')
  expect(leaveNow()).toEqual([['LL', 25, 'Private']])
})

it('D4338 a course filed beside a refused bid keeps every file picked for it, past 20 too', () => {
  expect(setCell(P, D, 'LL')).toBe(true)
  expect(setBidStates([{ personId: P, date: D }], 'refused').decided).toBe(1)
  open()
  pick('bid-doc-row', 21)
  click('bid-file-CSE')
  expect(up()).toBe(false)
  const docs = rowDocIds(INPUTS.find(r => r.type === 'Course' || r.type === 'CSE')!)
  expect(docs).toHaveLength(21)
  expect(docs.filter(d => !docGet(d))).toEqual([])
})

/* the day's list and the closed day's window have no grey note of their own (its drawing is D4243's), so these hold only that
   nothing is saved and nothing already there, or typed, is dropped */
it('D4338 the day’s list: two files on a bid of 19 save nothing, and the remark typed with them stays', () => {
  expect(setCell(P, D, '*LL', { docIds: ids(19) })).toBe(true)
  expect(setCell(P, D, 'OL*')).toBe(true)
  open()
  const am = bids().find(r => r.docIds)!
  type(`dl-${am.id}-remarks`, 'Private')
  pick(`dl-${am.id}-doc-row`, 2)
  expect(id('daylist-msg').textContent).toBe('Couldn’t change that')
  expect(bids().find(r => r.id === am.id)?.docIds).toEqual(ids(19))
  expect(id(`dl-${am.id}-remarks`)).toHaveProperty('value', 'Private')
  click('daylist-close')
  expect(bids().find(r => r.id === am.id)).toMatchObject({ remarks: 'Private', docIds: ids(19) })
})
it('D4338 a closed day: two files on his own bid of 19 save nothing, and the remark typed with them stays', () => {
  openDates('2026-02-01', '2026-02-28')
  expect(setCell(P, D, 'LL', { docIds: ids(19) })).toBe(true)
  closeDates('2026-01-01', '2026-12-31')
  login('us', 'us')
  open()
  type('closed-remarks', 'Private')
  pick('closed-doc-row', 2)
  expect(held()).toEqual([['pending', 19, '']])
  expect(id('closed-remarks')).toHaveProperty('value', 'Private')
  click('closed-note-close')
  expect(held()).toEqual([['pending', 19, 'Private']])
})
