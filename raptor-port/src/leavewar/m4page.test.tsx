/* THE APPROVALS PAGE ITSELF (the overhaul's M4, 8.1–8.5) — the scenario designer's faults that live in the page's own rows
   (docs/handpass/parts/lw-m4/scenarios.md), each red before its fix:
   ★1 Approve → Undo → Redo: the line lights again ("Approved", a second tap sends it back), never "Already approved";
   ★8 two lines that join while the list is drawn (a day placed between them): ONE line, no greyed "No longer there";
   16 the admin's own placement is no "new" — "New" counts what OTHERS placed since he last looked;
   17 the slim bar's count is the page's own (the period on view), as the header says it;
   14 "Pick dates…" closes on a press outside it and on Escape (a click-open popup closes on a click outside it, 4 Sep 26). */
import { useSyncExternalStore } from 'react'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import * as quarantine from '../engine/quarantine'
import { INPUTS } from '../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, writeInputs } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo, globalRedo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { NOTICES } from '../state/notices'
import { noticeSeenLoad } from '../state/noticeseen'
import { setPage } from '../state/view'
import { DOCVIEW, setDocView } from '../ui/pops'
import { clearCells, absenceDoor, getState, initStore as lwInitStore, lwHistInit, moveRecords, placeApproved, recordsAt, selectWar, setAbsenceDoor, setBidState, setBidStates, setCell, setPeople, setPostOut, setTypedBalance } from './state/store'
import { setMemberTodayForTests } from './engine'
import { memoryBackend } from './state/storage'
import { projectPeople } from './state/raptorRoster'
import { dayFacts, wireLeaveWarSync } from './sync'
import { ApprovalsPage, SlimBar } from './ui/ApprovalsPage'
import { PHONE_QUERY } from './ui/phone'
import { rangeWords } from './ui/approvaldates'
import { DayListSheet } from './ui/DayList'
import { Matrix } from './ui/Matrix'
import { SelectSheet } from './ui/SelectSheet'
import { apprMode, askApprRing, setApprMode, subscribeLwNav } from './ui/lwnav'

const mem: Record<string, string> = {}
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast
const reqs = (p: string, d: string) => recordsAt(p, d).filter((r: any) => r.kind === 'request') as any[]

const T = (h: number, day = 15): number => { const d = new Date(2026, 6, day, h, 0, 0); vi.setSystemTime(d); return d.getTime() }
const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const saber = () => signInAs('ad', 'a')
const ranger = () => signInAs('us', 'us')

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); PEOPLE0 = JSON.stringify(PEOPLE) })
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  T(8)
  Object.keys(mem).forEach(k => delete mem[k])
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v }, keys: () => Object.keys(mem) }
  const p0 = JSON.parse(PEOPLE0)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, p0); indexCallsigns()
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  NOTICES.length = 0
  lwInitStore(memoryBackend())
  raptorInitStore()
  accountsLoad()
  noticeSeenLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  HOOKS.toast = () => {}
  saber()
})
afterEach(() => { cleanup(); HOOKS.toast = toast; setApprMode('off'); _resetTimeline(); resetSession(null) })

const MON = '2026-02-09', TUE = '2026-02-10', WED = '2026-02-11'
const linesOf = (p: string) => screen.queryAllByTestId(`appr-line-${p}`)

describe('the leave behind an Approvals line', () => {
  const tue = { personId: 'bane', date: TUE }
  const cells = [MON, TUE, WED].map(date => ({ ...tue, date }))
  const bid = (code: string, date = TUE) => expect(setCell('bane', date, code)).toBe(true)
  const lines = () => linesOf('bane')
  const first = () => lines()[0]!
  const feb = (n: number) => lines().find(l => l.querySelector('.appr-dates')!.textContent!.includes(n + ' Feb'))!
  const click = (l: HTMLElement, name: string) => fireEvent.click(within(l).getByTestId('appr-' + name))
  const undo = () => act(() => { expect(globalUndo().ok).toBe(true) })
  const redo = () => act(() => { expect(globalRedo().ok).toBe(true) })
  const display = () => lines().map(l => ['dates', 'days', 'bal', 'avail .appr-n', 'ok', 'no'].map(s => l.querySelector('.appr-' + s)?.textContent))
  const approveAll = () => {
    fireEvent.click(screen.getByTestId('appr-approve-all'))
    fireEvent.click(screen.getByTestId('appr-approve-all'))
  }
  function Visit() {
    const mode = useSyncExternalStore(subscribeLwNav, apprMode, apprMode)
    return <><ApprovalsPage shown={mode === 'page'} />{mode === 'bar' && <SlimBar />}</>
  }
  function show() {
    setPage('leavewar')
    setApprMode('page')
    return render(<Visit />)
  }

  it('D4013 D1192 — AM to whole day, Redo shows and refuses the full day', () => {
    setTypedBalance('bane', 'LVE', 20, 0)
    bid('*LL')
    expect(placeApproved([tue], 'LL').approved).toBe(1)
    show()
    undo()
    expect(display()[0]![1]).toBe('0.5 day')
    redo()
    const shown = display()
    const actual = dayFacts(TUE).availP
    click(first(), 'refuse')
    expect(reqs('bane', TUE).map(r => [r.code, r.state])).toEqual([['LL', 'refused']])
    expect(shown).toEqual([[expect.not.stringContaining('AM'), '1 day', '19', String(actual), 'Approved', 'Refuse']])
  })

  it('D4013 — two half bids become one whole approval with one decision', () => {
    bid('*LL')
    bid('LL*')
    expect(placeApproved([tue], 'LL').approved).toBe(1)
    show()
    undo()
    expect(lines()).toHaveLength(2)
    redo()
    const shown = display()
    click(first(), 'refuse')
    expect(reqs('bane', TUE).map(r => [r.code, r.state])).toEqual([['LL', 'refused']])
    expect(shown).toHaveLength(1)
  })

  it('D4013 — the next decision clears the Undo outline', () => {
    bid('LL')
    show()
    click(first(), 'refuse')
    undo()
    expect(document.querySelectorAll('.appr-line.lw-ring')).toHaveLength(1)
    click(first(), 'approve')
    expect(document.querySelectorAll('.appr-line.lw-ring')).toHaveLength(0)
  })

  function refuseMiddleThenLast() {
    expect(display().map(l => l[4])).toEqual(['Approved', 'Approved', 'Approved'])
    click(feb(10), 'refuse')
    expect(reqs('bane', TUE)[0].state).toBe('refused')
    expect(getState().views.bane![WED]!.main?.kind).toBe('absence')
    expect.soft(display().map(l => [l[0], l[4], l[5]])).toEqual([
      ['Mon 9 Feb ›', 'Approved', 'Refuse'], ['Tue 10 Feb ›', 'Approve', 'Refused'], ['Wed 11 Feb ›', 'Approved', 'Refuse'],
    ])
    click(feb(11), 'refuse')
    expect(reqs('bane', WED).map(r => r.state)).toEqual(['refused'])
  }
  it('D4013 D1428 — grid approval replayed, refusing Tuesday keeps Wednesday working', () => {
    for (const { date } of cells) bid('LL', date)
    setBidState('bane', TUE, 'refused')
    expect(setBidStates(cells, 'approved').decided).toBe(3)
    show()
    undo()
    redo()
    refuseMiddleThenLast()
  })

  it.each([false, true])('D1428 — Approve all with a middle attachment, split after replay %s', replay => {
    bid('LL', MON)
    expect(setCell('bane', TUE, 'LL', { docIds: ['paper'] })).toBe(true)
    bid('LL', WED)
    show()
    expect(lines()).toHaveLength(3)
    approveAll()
    if (replay) { undo(); redo() }
    refuseMiddleThenLast()
  })

  it('D4013 D1178 — Redo shows the new document on the approved leave', () => {
    bid('LL')
    bid('LL', MON)
    expect(placeApproved(cells.slice(0, 2), 'LL', { docIds: ['newDoc'] }).approved).toBe(2)
    show()
    undo()
    redo()
    expect(display()[0]![4]).toBe('Approved')
    expect(INPUTS.some(r => r.docId === 'newDoc' || r.docIds?.includes('newDoc'))).toBe(true)
    expect(within(first()).queryByTestId('appr-clip')).not.toBeNull()
  })

  it.each([false, true])('D1421 D1428 — Back keeps the restored approval working, Redo %s', replay => {
    bid('LL')
    show()
    click(first(), 'approve')
    if (!replay) click(first(), 'refuse')
    click(first(), 'dates')
    expect(apprMode()).toBe('bar')
    undo()
    if (replay) redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(apprMode()).toBe('page')
    expect(getState().views.bane![TUE]!.main?.kind).toBe('absence')
    expect.soft(lines().map(l => l.textContent)).toEqual([expect.stringContaining('ApprovedRefuse')])
    expect.soft(within(first()).getByTestId('appr-approve').hasAttribute('disabled')).toBe(false)
    click(first(), 'approve')
    expect(reqs('bane', TUE).map(r => r.state)).toEqual(['pending'])
  })

  it('D4013 D1428 — LL retyped OL, Redo shows and refuses OL', () => {
    bid('LL')
    expect(placeApproved([tue], 'OL').approved).toBe(1)
    show()
    undo()
    expect(first().textContent).toContain('LL')
    redo()
    expect(getState().views.bane![TUE]!.main?.code).toBe('OL')
    expect(lines().map(l => l.textContent)).toEqual([expect.stringContaining('OL')])
    expect(display()[0]![4]).toBe('Approved')
    click(first(), 'refuse')
    expect(reqs('bane', TUE).map(r => [r.code, r.state])).toEqual([['OL', 'refused']])
  })

  it.each([['LL*', 'LL', '1 day'], ['LL', 'LL*', '0.5 day'], ['LL', '*LL', '0.5 day']])(
    'D4013 D1192 — %s replaced by %s costs %s and returns that portion', (before, after, cost) => {
      bid(before)
      expect(placeApproved([tue], after).approved).toBe(1)
      show()
      undo()
      redo()
      expect(display()[0]!.slice(1, 4)).toEqual([cost, '–', String(dayFacts(TUE).availP)])
      click(first(), 'approve')
      expect(reqs('bane', TUE).map(r => [r.code, r.state])).toEqual([[after, 'pending']])
    })

  it('D4013 D1192 — February filter keeps the weekend and Monday in one request', () => {
    const dates = ['2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02']
    for (const date of dates) bid('LL', date)
    bid('OL', '2026-03-12')
    show()
    fireEvent.click(screen.getByTestId('appr-m-2026-02'))
    approveAll()
    undo()
    redo()
    expect(display()).toHaveLength(1)
    expect(display()[0]![1]).toBe('2 days')
    click(first(), 'refuse')
    expect(dates.map(d => reqs('bane', d)[0]?.state)).toEqual(dates.map(() => 'refused'))
    expect(reqs('bane', '2026-03-12')[0].state).toBe('pending')
  })

  it.each([[9, 11, 10], [11, 9, 10], [11, 10, 9]])(
    'D1421 D1428 D1178 — join in order %i %i %i, split, rejoin and open both papers', (a, b, c) => {
      cells.forEach(({ date }, i) => expect(setCell('bane', date, 'LL', {
        docIds: i === 1 ? [] : [i === 0 ? 'left' : 'right'], remarks: 'family',
      })).toBe(true))
      show()
      for (const n of [a, b, c]) click(feb(n), 'approve')
      expect(display().map(l => l[4])).toEqual(['Approved', 'Approved', 'Approved'])
      click(feb(10), 'refuse')
      for (const n of [9, 11]) {
        click(feb(n), 'clip')
        expect(DOCVIEW.row.docIds.sort()).toEqual(['left', 'right'])
        expect(DOCVIEW.row.remarks).toBe('family')
        setDocView(null)
      }
      click(feb(10), 'approve')
      click(feb(11), 'approve')
      expect(reqs('bane', WED)[0]).toMatchObject({ state: 'pending', remarks: 'family', docIds: expect.arrayContaining(['left', 'right']) })
      expect(getState().views.bane![TUE]!.main?.kind).toBe('absence')
    })

  it('D4013 D1339 — different remarks keep neighbouring approvals and their papers separate', () => {
    for (const { date } of cells) expect(setCell('bane', date, 'LL', { docIds: [date], remarks: date })).toBe(true)
    show()
    approveAll()
    undo()
    redo()
    click(feb(10), 'refuse')
    for (const [i, { date }] of cells.entries()) {
      click(feb(9 + i), 'clip')
      expect(DOCVIEW.row).toMatchObject({ docIds: [date], remarks: date })
      setDocView(null)
    }
  })

  it('D4013 D1428 — refuse all selected days on the grid, replay and reopen them', () => {
    for (const { date } of cells) bid('LL', date)
    expect(setBidStates(cells, 'refused').decided).toBe(3)
    show()
    undo()
    redo()
    expect(display().map(l => l[5])).toEqual(['Refused'])
    click(first(), 'refuse')
    expect(cells.map(c => reqs('bane', c.date)[0].state)).toEqual(['pending', 'pending', 'pending'])
  })

  it('D1467 D1421 — grid decision stays grey beside a visit approval through Undo and Redo', () => {
    bid('LL', MON)
    bid('OL', TUE)
    show()
    click(feb(9), 'approve')
    click(feb(10), 'dates')
    act(() => setBidState('bane', TUE, 'approved'))
    undo()
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(feb(10).textContent).toContain('Already approved by Saber')
    expect(within(feb(10)).getByTestId('appr-refuse').hasAttribute('disabled')).toBe(true)
    click(feb(9), 'refuse')
    expect(reqs('bane', MON)[0].state).toBe('refused')
  })

  it.each(['refused', 'pending'] as const)('D1421 D1467 — Undo after the grid makes it %s restores the visit’s own approval on Back', state => {
    bid('LL')
    show()
    click(first(), 'approve')
    click(first(), 'dates')
    act(() => setBidState('bane', TUE, state))
    expect(reqs('bane', TUE)[0].state).toBe(state)
    undo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(display().map(l => l[4])).toEqual(['Approved'])
    click(first(), 'approve')
    expect(reqs('bane', TUE)[0]?.state).toBe('pending')
  })

  it('D4013 D1422 — D4069 Auto-approve replaces a refusal, Undo restores it and Redo clears it', () => {
    bid('LL')
    setBidState('bane', TUE, 'refused')
    const old = reqs('bane', TUE)[0]
    expect(placeApproved([tue], 'OL').approved).toBe(1)
    expect(reqs('bane', TUE)).toEqual([])
    show()
    undo()
    expect(reqs('bane', TUE)).toEqual([old])
    expect(lines()).toHaveLength(0)
    redo()
    // Until step 2 removes decided lines, replay shows the OL that replaced the LL.
    expect(display().map(l => l[4])).toEqual(['Approved'])
    expect(first().textContent).toContain('OL')
    expect(reqs('bane', TUE)).toEqual([])
    expect(getState().views.bane![TUE]!.main?.code).toBe('OL')
  })

  it('D4013 D4006 — D4069 a whole bid clears both refusals, Undo of its decision outlines only that bid', () => {
    bid('*LL')
    bid('LL*')
    expect(setBidStates([tue], 'refused').decided).toBe(2)
    bid('OL')
    expect(reqs('bane', TUE).map(r => r.code)).toEqual(['OL'])
    setBidState('bane', TUE, 'refused')
    show()
    undo()
    expect(reqs('bane', TUE).map(r => r.state)).toEqual(['pending'])
    expect(display().map(l => l[5])).toEqual(['Refuse'])
    expect(first().textContent).toContain('OL')
    expect(first().classList.contains('lw-ring')).toBe(true)
    redo()
    expect(display().map(l => l[5])).toEqual(['Refused'])
    expect(first().textContent).toContain('OL')
  })

  it('D1421 D4013 — Redo at the bar after Undo on the page keeps just the retyped approval', () => {
    bid('LL')
    expect(placeApproved([tue], 'OL').approved).toBe(1)
    show()
    undo()
    click(first(), 'dates')
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(display().map(l => l[4])).toEqual(['Approved'])
    expect(first().textContent).toContain('OL')
  })

  it('D1421 D4013 — two halves replayed at the bar leave no stale line in either direction', () => {
    bid('*LL')
    bid('LL*')
    expect(placeApproved([tue], 'OL').approved).toBe(1)
    show()
    undo()
    click(first(), 'dates')
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect.soft(display().map(l => l[4])).toEqual(['Approved'])
    click(first(), 'dates')
    undo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(display().map(l => l[4])).toEqual(['Approve', 'Approve'])
    expect(screen.queryByTestId('appr-why')).toBeNull()
  })

  it('D4013 D1428 — a retyped PM leaves the other approved half alone', () => {
    bid('*LL')
    setBidState('bane', TUE, 'approved')
    bid('LL*')
    expect(placeApproved([tue], 'OL*').approved).toBe(1)
    show()
    undo()
    redo()
    expect(lines()).toHaveLength(1)
    expect(first().textContent).toContain('PM')
    click(first(), 'refuse')
    expect(reqs('bane', TUE).map(r => r.code)).toEqual(['OL*'])
    expect(getState().views.bane![TUE]!.main?.code).toBe('LL')
  })

  it('D4013 D1428 — replay of a bridge decides only its date, keeping the two old leave days', () => {
    for (const date of [MON, WED]) expect(placeApproved([{ ...tue, date }], 'LL').approved).toBe(1)
    bid('LL')
    setBidState('bane', TUE, 'approved')
    show()
    undo()
    redo()
    expect(display().map(l => l[0])).toEqual(['Tue 10 Feb ›'])
    click(first(), 'refuse')
    expect(cells.map(c => getState().views.bane![c.date]!.main?.kind)).toEqual(['absence', 'request', 'absence'])
    expect(reqs('bane', TUE)[0].state).toBe('refused')
  })

  it('D1421 D1467 — a grid split keeps the visit’s two surviving approvals live', () => {
    bid('LL', MON)
    setCell('bane', TUE, 'LL', { docIds: ['middle'] })
    bid('LL', WED)
    show()
    approveAll()
    click(feb(10), 'dates')
    act(() => setBidState('bane', TUE, 'refused'))
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(feb(10).textContent).toContain('Already refused')
    expect(display().map(l => l[4])).toEqual(['Approved', 'Approve', 'Approved'])
    click(feb(11), 'refuse')
    expect(reqs('bane', WED)[0]?.state).toBe('refused')
  })

  it.each([true, false])('D1421 D1467 — a grid decision inside one run greys only its day, previously approved %s', approved => {
    for (const { date } of cells) bid('LL', date)
    show()
    expect(lines()).toHaveLength(1)
    if (approved) click(first(), 'approve')
    click(first(), 'dates')
    act(() => setBidState('bane', TUE, approved ? 'refused' : 'approved'))
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(display().map(l => l[0]?.slice(0, 6))).toEqual(['Mon 9 ', 'Tue 10', 'Wed 11'])
    expect(feb(10).textContent).toContain(approved ? 'Already refused' : 'Already approved')
    expect(within(feb(10)).getByTestId('appr-refuse').hasAttribute('disabled')).toBe(true)
    click(feb(11), 'refuse')
    expect(reqs('bane', WED)[0]?.state).toBe('refused')
    expect(getState().views.bane![MON]!.main?.kind).toBe(approved ? 'absence' : 'request')
  })

  it('D4013 D1421 — successive decisions replayed at the bar do not lose a neighbouring approval', () => {
    bid('LL', MON)
    bid('OL', WED)
    show()
    click(feb(9), 'approve')
    click(feb(11), 'refuse')
    click(feb(11), 'approve')
    click(feb(11), 'dates')
    undo()
    undo()
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(display().map(l => l.slice(-2))).toEqual([['Approved', 'Refuse'], ['Approve', 'Refused']])
    click(feb(9), 'approve')
    expect(reqs('bane', MON)[0]?.state).toBe('pending')
  })

  it('D1421 — changing dates ends the visit even for a decision replayed at the bar', () => {
    bid('LL', MON)
    bid('OL', WED)
    show()
    click(feb(9), 'approve')
    fireEvent.click(screen.getByTestId('appr-m-2026-02'))
    click(feb(11), 'dates')
    undo()
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(display().map(l => l[0])).toEqual(['Wed 11 Feb ›'])
  })

  it('D1421 — a round trip between periods at the bar ends the old visit', () => {
    bid('LL')
    show()
    click(first(), 'approve')
    click(first(), 'dates')
    const here = getState().period.id
    const other = getState().wars.find(w => w.period.id !== here)!.period.id
    act(() => selectWar(other))
    expect(getState().period.id).toBe(other)
    act(() => selectWar(here))
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(lines()).toHaveLength(0)
  })

  it.each(['refused', 'pending'] as const)('D1421 D1467 — Back before undoing grid %s still allows the original approval on return', state => {
    bid('LL')
    show()
    click(first(), 'approve')
    click(first(), 'dates')
    act(() => setBidState('bane', TUE, state))
    fireEvent.click(screen.getByTestId('appr-back'))
    if (state === 'refused') expect(first().textContent).toContain('Already refused')
    else expect(display().map(l => l.slice(-2))).toEqual([['Approve', 'Refuse']])
    click(first(), 'dates')
    undo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(display().map(l => l[4])).toEqual(['Approved'])
    click(first(), 'approve')
    expect(reqs('bane', TUE)[0]?.state).toBe('pending')
  })

  it('D4013 D1545 — a blocked approval leaves the Undo outline until a decision succeeds', () => {
    bid('LL')
    setMemberTodayForTests('2026-01-20')
    try {
      expect(setPostOut('bane', MON, 'delete')).toBe(true)
      setBidState('bane', TUE, 'refused')
      show()
      undo()
      click(first(), 'approve')
      expect(reqs('bane', TUE)[0].state).toBe('pending')
      expect(first().classList.contains('lw-ring')).toBe(true)
      click(first(), 'refuse')
      expect(first().classList.contains('lw-ring')).toBe(false)
    } finally { setMemberTodayForTests(null) }
  })

  it('D1542 D4013 — a clash outline survives a successful decision', () => {
    bid('LL')
    show()
    act(() => askApprRing(tue))
    expect(first().classList.contains('lw-ring')).toBe(true)
    click(first(), 'approve')
    expect(first().classList.contains('lw-ring')).toBe(true)
  })

  it.each([false, true])('D4013 D1542 — a renamed person keeps the request, archived %s', archived => {
    bid('LL')
    setBidState('bane', TUE, 'approved')
    Object.assign(PEOPLE.bane!, { cs: 'Nova', archived })
    indexCallsigns()
    raptorNotify()
    show()
    undo()
    redo()
    expect(first().textContent).toContain('Nova')
    click(first(), 'refuse')
    expect(reqs('bane', TUE)[0]?.state).toBe('refused')
  })

  it('D4006 D4013 — a refused bid moved across New Year follows its period in both directions', () => {
    const a = '2026-12-31', b = '2027-01-01'
    bid('LL', a)
    setBidState('bane', a, 'refused')
    const orig = getState().period.id
    expect(moveRecords([{ personId: 'bane', date: a, kind: 'request', id: reqs('bane', a)[0].id }], 1)).toBe('moved')
    const next = getState().wars.find(w => w.period.start <= b && w.period.end >= b)!.period.id
    selectWar(next)
    show()
    undo()
    expect(getState().period.id).toBe(orig)
    expect(display()[0]![5]).toBe('Refused')
    expect(first().classList.contains('lw-ring')).toBe(true)
    redo()
    expect(getState().period.id).toBe(next)
    expect(display()[0]![0]).toContain('1 Jan')
    expect(first().classList.contains('lw-ring')).toBe(true)
  })
})

describe('the Approvals page’s rows', () => {
  it('D4013 — Undo of clearing bids reveals both the pending and the refused request', () => {
    setPage('leavewar')
    setApprMode('page')
    const march = '2026-03-10'
    for (const date of [TUE, march]) expect(setCell('bane', date, 'LL')).toBe(true)
    setBidState('bane', march, 'refused')
    expect(clearCells([TUE, march].map(date => ({ personId: 'bane', date }))).written).toBe(2)
    const page = render(<ApprovalsPage shown={true} />)
    fireEvent.click(screen.getByTestId('appr-m-2026-02'))
    act(() => { expect(globalUndo().ok).toBe(true) })
    expect(reqs('bane', march)[0]?.state).toBe('refused')
    expect(linesOf('bane').map(l => within(l).getByTestId('appr-refuse').textContent)).toEqual(['Refuse', 'Refused'])
    expect(screen.getByTestId('appr-all').getAttribute('aria-pressed')).toBe('true')
    expect([...document.querySelectorAll('.appr-line.lw-ring')]).toEqual([linesOf('bane')[0]])
    fireEvent.click(within(linesOf('bane')[1]!).getByTestId('appr-refuse'))
    expect(reqs('bane', march)[0]?.state).toBe('pending')
    page.unmount()
  })

  it('★1 Approve → Undo → Redo: lit again, and a second tap still sends it back', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    T(9)
    render(<ApprovalsPage shown={true} />)
    const line = () => linesOf('bane')[0]!
    fireEvent.click(within(line()).getByTestId('appr-approve'))
    expect(within(line()).getByTestId('appr-approve').textContent).toBe('Approved')
    act(() => { expect(globalUndo().ok).toBe(true) })
    expect(within(line()).getByTestId('appr-approve').textContent, 'pending again after the Undo').toBe('Approve')
    act(() => { expect(globalRedo().ok).toBe(true) })
    expect(linesOf('bane')).toHaveLength(1)
    expect(within(line()).queryByTestId('appr-why'), 'no "Already approved"').toBeNull()
    expect(within(line()).getByTestId('appr-approve').textContent).toBe('Approved')
    fireEvent.click(within(line()).getByTestId('appr-approve'))
    expect(within(line()).getByTestId('appr-approve').textContent, 'the second tap sends it back').toBe('Approve')
  })

  /* his D1428 (27 Oct 26 — "why cant i just tap an initial approved to refused if i change my mind"): a decided line keeps
     its other button pressable, as drawn (r22-3) — one tap changes his mind, either way */
  it('D1428 one tap on Refuse turns an approval into a refusal, and one on Approve turns it back', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    const line = () => linesOf('bane')[0]!
    fireEvent.click(within(line()).getByTestId('appr-approve'))
    expect(within(line()).getByTestId('appr-approve').textContent).toBe('Approved')
    expect((within(line()).getByTestId('appr-refuse') as HTMLButtonElement).disabled, 'Refuse still pressable').toBe(false)
    fireEvent.click(within(line()).getByTestId('appr-refuse'))
    expect(within(line()).getByTestId('appr-refuse').textContent).toBe('Refused')
    expect(within(line()).getByTestId('appr-approve').textContent).toBe('Approve')
    expect(reqs('bane', TUE).map(r => r.state)).toEqual(['refused'])
    fireEvent.click(within(line()).getByTestId('appr-approve'))
    expect(within(line()).getByTestId('appr-approve').textContent).toBe('Approved')
    expect(reqs('bane', TUE)).toEqual([])
  })
  /* his D2881 (28 Nov 26, "A, solid + cyan ring"): the war's one decided look on Approvals too — waiting, each its drawn
     tick or cross; decided, the lit one ringed and the other grey, still pressable; the line stays put (D1421) */
  it('D2881 the decided one wears the ring and the other turns grey; waiting, each its drawn mark', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    const line = () => linesOf('bane')[0]!
    const ap = () => within(line()).getByTestId('appr-approve'), rf = () => within(line()).getByTestId('appr-refuse')
    const mark = (b: HTMLElement) => b.querySelector('svg.dec-ic')?.getAttribute('data-mark')
    expect([mark(ap()), mark(rf())], 'a drawn tick and cross, never a typed glyph').toEqual(['approve', 'refuse'])
    for (const b of [ap(), rf()]) { expect(b.className).not.toMatch(/dec-ring|dec-off/); expect(b.textContent).not.toMatch(/[✓✔✕✗×]/) }
    fireEvent.click(ap())
    expect(ap().className).toContain('dec-ring'); expect(ap().className).not.toContain('dec-off')
    expect(rf().className).toContain('dec-off'); expect((rf() as HTMLButtonElement).disabled, 'grey, still pressable').toBe(false)
    fireEvent.click(rf())
    expect(linesOf('bane'), 'the line stays put (D1421)').toHaveLength(1)
    expect(rf().className).toContain('dec-ring'); expect(ap().className).toContain('dec-off')
    expect([mark(ap()), mark(rf())], 'the marks stay through every state').toEqual(['approve', 'refuse'])
    fireEvent.click(rf())
    expect(rf().textContent, 'a second tap on the lit one sends it back to pending').toBe('Refuse')
    for (const b of [ap(), rf()]) expect(b.className).not.toMatch(/dec-ring|dec-off/)
  })
  /* his D2921 (28 Nov 26, "4:1"): on a PHONE the Approvals line's Approve and Refuse carry no drawn tick or cross — with
     them a half-day date ("23 Jan AM ›") broke onto a second line at 390 wide and a third at 360, the row growing — while
     the rest of the decided look stays: the lit one ringed, the other grey and still pressable. The desktop keeps the
     marks (the test above). "A phone" is the Leave War's own (max-width: 700px), stood up here — jsdom has none. */
  it('D2921 on a phone the line\'s buttons carry no tick or cross; the ring and the grey stay', () => {
    const was = window.matchMedia
    ;(window as any).matchMedia = (q: string) => ({ matches: q === PHONE_QUERY, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false } })
    try {
      ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
      render(<ApprovalsPage shown={true} />)
      const line = () => linesOf('bane')[0]!
      const ap = () => within(line()).getByTestId('appr-approve'), rf = () => within(line()).getByTestId('appr-refuse')
      for (const b of [ap(), rf()]) expect(b.querySelector('svg.dec-ic'), 'no drawn mark on a phone').toBeNull()
      expect([ap().textContent, rf().textContent]).toEqual(['Approve', 'Refuse'])
      fireEvent.click(ap())
      expect(ap().className).toContain('dec-ring'); expect(rf().className).toContain('dec-off')
      expect((rf() as HTMLButtonElement).disabled, 'grey, still pressable').toBe(false)
      for (const b of [ap(), rf()]) expect(b.querySelector('svg.dec-ic'), 'none once decided either').toBeNull()
    } finally { (window as any).matchMedia = was }
  })
  /* his D1430 (27 Oct 26, "all as recommended"): back to the drawing — a decided line's kind box shows the decision as the
     grid draws it, and a thin line stands between New and the dates; D1435: a decide button holds its longer word's room */
  it('D1430 a decided line\'s box is the grid\'s approved or refused box; a thin line stands between New and DATES', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    const line = () => linesOf('bane')[0]!
    const box = () => within(line()).getByTestId('appr-box').className
    expect(box()).toMatch(/\bs-w\b/)
    fireEvent.click(within(line()).getByTestId('appr-approve'))
    expect(box()).toMatch(/\bs-a\b/)
    fireEvent.click(within(line()).getByTestId('appr-refuse'))
    expect(box()).toMatch(/\bs-r\b/)
    const row = screen.getByRole('group', { name: 'Which requests to show' })
    const kids = [...row.children]
    const vs = row.querySelector('.appr-vs')
    expect(vs, 'the divider is drawn').not.toBeNull()
    expect(kids.indexOf(vs!), 'between New and DATES').toBe(kids.indexOf(screen.getByTestId('appr-new')) + 1)
    expect(within(line()).getByTestId('appr-approve').querySelector('[data-long="Approved"]'), 'Approve holds "Approved"\'s room').not.toBeNull()
    expect(within(line()).getByTestId('appr-refuse').querySelector('[data-long="Refused"]'), 'Refuse holds "Refused"\'s room').not.toBeNull()
  })
  /* THE FIXES' M3 (the re-walk, walker A's F1 and F2): after Approve then one tap on Refuse (D1428), an Undo left the line
     lit "Refused" while the leave stood approved again, and two Undos then a Redo greyed it "Already approved by Saber" with
     both buttons off. A line shows what the record shows after every Undo and Redo (D1421's light follows the decision). */
  describe('Undo and Redo after a one-tap change of mind (M3)', () => {
    const lit = (line: HTMLElement) => {
      const ok = within(line).getByTestId('appr-approve'), no = within(line).getByTestId('appr-refuse')
      return { approve: ok.textContent, refuse: no.textContent, why: within(line).queryByTestId('appr-why')?.textContent ?? null,
        off: (ok as HTMLButtonElement).disabled || (no as HTMLButtonElement).disabled }
    }
    const approvedThenRefused = () => {
      ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
      T(9)
      render(<ApprovalsPage shown={true} />)
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-refuse'))
      expect(lit(linesOf('bane')[0]!)).toMatchObject({ approve: 'Approve', refuse: 'Refused' })
    }
    const APPROVED = { approve: 'Approved', refuse: 'Refuse', why: null, off: false }
    const REFUSED = { approve: 'Approve', refuse: 'Refused', why: null, off: false }
    const PENDING = { approve: 'Approve', refuse: 'Refuse', why: null, off: false }

    it('Undo of the switch: lit "Approved", as the record now is', () => {
      approvedThenRefused()
      act(() => { expect(globalUndo().ok).toBe(true) })
      expect(reqs('bane', TUE), 'the leave stands approved again').toEqual([])
      expect(linesOf('bane')).toHaveLength(1)
      expect(lit(linesOf('bane')[0]!)).toEqual(APPROVED)
    })

    it('Undo, Undo, then Redo and Redo: pending, then lit "Approved", then lit "Refused" — never "Already approved"', () => {
      approvedThenRefused()
      act(() => { expect(globalUndo().ok).toBe(true) })
      act(() => { expect(globalUndo().ok).toBe(true) })
      expect(lit(linesOf('bane')[0]!)).toEqual(PENDING)
      act(() => { expect(globalRedo().ok).toBe(true) })
      expect(linesOf('bane')).toHaveLength(1)
      expect(lit(linesOf('bane')[0]!)).toEqual(APPROVED)
      act(() => { expect(globalRedo().ok).toBe(true) })
      expect(lit(linesOf('bane')[0]!)).toEqual(REFUSED)
    })

    it('the twin: Refuse then one tap on Approve, Undo — lit "Refused" again; Redo — lit "Approved"', () => {
      ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
      T(9)
      render(<ApprovalsPage shown={true} />)
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-refuse'))
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
      expect(lit(linesOf('bane')[0]!)).toEqual(APPROVED)
      act(() => { expect(globalUndo().ok).toBe(true) })
      expect(lit(linesOf('bane')[0]!)).toEqual(REFUSED)
      act(() => { expect(globalRedo().ok).toBe(true) })
      expect(lit(linesOf('bane')[0]!)).toEqual(APPROVED)
    })

    /* THE FIXES' ROUND 2, R2-3 (the fix read's 3): one remembered decision a LIGHT dropped the first approval at the third tap
       — each approval is a new leave of its own — so two Undos left the line greyed "Already approved by Saber" while the
       record held that first approval */
    it('R2-3 Approve, Refuse, Approve, then Undo, Undo: lit "Approved"; Redo, Redo: "Refused" then "Approved"', () => {
      ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
      T(9)
      render(<ApprovalsPage shown={true} />)
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-refuse'))
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
      expect(lit(linesOf('bane')[0]!)).toEqual(APPROVED)
      act(() => { expect(globalUndo().ok).toBe(true) })
      expect(lit(linesOf('bane')[0]!)).toEqual(REFUSED)
      act(() => { expect(globalUndo().ok).toBe(true) })
      expect(linesOf('bane')).toHaveLength(1)
      expect(lit(linesOf('bane')[0]!), 'the first approval stands again').toEqual(APPROVED)
      act(() => { expect(globalRedo().ok).toBe(true) })
      expect(lit(linesOf('bane')[0]!)).toEqual(REFUSED)
      act(() => { expect(globalRedo().ok).toBe(true) })
      expect(lit(linesOf('bane')[0]!)).toEqual(APPROVED)
    })

    it('the second tap undone: lit "Approved" again, and its Redo pending again', () => {
      ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
      T(9)
      render(<ApprovalsPage shown={true} />)
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
      expect(lit(linesOf('bane')[0]!)).toEqual(PENDING)
      act(() => { expect(globalUndo().ok).toBe(true) })
      expect(lit(linesOf('bane')[0]!)).toEqual(APPROVED)
      act(() => { expect(globalRedo().ok).toBe(true) })
      expect(linesOf('bane')).toHaveLength(1)
      expect(lit(linesOf('bane')[0]!)).toEqual(PENDING)
    })
  })

  /* THE FIXES' M7 (the Opus read's 4): a lit line was never asked again whether it still stood — approved here, then put
     back to a bid on the grid, it stayed lit "Approved" beside a second, pending copy of the same request. */
  describe('a lit line changed elsewhere (M7)', () => {
    it('approved here, put back to a bid on the grid: ONE line, pending again, in its place', () => {
      ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
      T(9)
      render(<ApprovalsPage shown={true} />)
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
      act(() => { setBidState('bane', TUE, 'pending') })      // the grid's lit Approve pressed again (D1330)
      expect(reqs('bane', TUE).map(r => r.state)).toEqual(['pending'])
      expect(linesOf('bane'), 'the request is shown once').toHaveLength(1)
      const l = linesOf('bane')[0]!
      expect(within(l).getByTestId('appr-approve').textContent).toBe('Approve')
      expect(within(l).queryByTestId('appr-why')).toBeNull()
    })
    it('refused here, its bid then deleted on the grid: the light goes and the line says so', () => {
      ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
      T(9)
      render(<ApprovalsPage shown={true} />)
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-refuse'))
      act(() => { expect(setCell('bane', TUE, '')).toBe(true) })
      const l = linesOf('bane')[0]!
      expect(within(l).getByTestId('appr-refuse').textContent, 'no longer lit').toBe('Refuse')
      expect(within(l).getByTestId('appr-why').textContent).toBe('No longer there')
    })
  })

  it('★8 two lines that join while drawn are ONE line — no greyed "No longer there"', () => {
    ranger(); expect(setCell('bane', MON, 'LL')).toBe(true); expect(setCell('bane', WED, 'LL')).toBe(true); saber()
    T(9)
    render(<ApprovalsPage shown={true} />)
    expect(linesOf('bane')).toHaveLength(2)
    act(() => { ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber() })
    expect(linesOf('bane')).toHaveLength(1)
    expect(screen.queryAllByTestId('appr-why')).toEqual([])
  })

  it('16 what he placed himself is no "new"; what the member placed since he last looked is', () => {
    T(9)
    render(<ApprovalsPage shown={true} />)          // he opens it: "last looked" is now
    T(10)
    act(() => { expect(setCell('bane', TUE, 'LL')).toBe(true) })            // he places a pending bid on Ranger's row
    act(() => { ranger(); expect(setCell('bane', WED, 'OL')).toBe(true); saber() })
    expect(screen.getByTestId('appr-new').textContent).toContain('New 1')
  })

  /* his D1430 (the header, as drawn r22-2: "15 pending · 3 new since you last looked, Wed 7 Jan 16:40"): the "since" words
     follow the count of new ones — with nothing new they would have said the pending ones came since he last looked */
  it('D1430 the header names when he last looked beside the new count, and only there', () => {
    T(9); render(<ApprovalsPage shown={true} />).unmount()                     // his first look, 09:00
    T(10); act(() => { ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber() })
    T(11); const second = render(<ApprovalsPage shown={true} />)
    expect(screen.getByTestId('appr-sub').textContent).toMatch(/^\d+ pending · 1 new since you last looked, Wed 15 Jul 09:00$/)
    second.unmount()
    T(12); render(<ApprovalsPage shown={true} />)                              // nothing new since 11:00
    expect(screen.getByTestId('appr-sub').textContent).toMatch(/^\d+ pending$/)
  })

  /* the walk's small finds (27 Oct 26): "New 0" kept its cyan dot — a dot that says something new with nothing new; and one
     picked day read "13 Jan – 13 Jan" */
  it('"New 0" wears no dot; one picked day reads as one day', () => {
    render(<ApprovalsPage shown={true} />)
    expect(screen.getByTestId('appr-new').textContent).toContain('New 0')
    expect(screen.getByTestId('appr-new').querySelector('.appr-dot')!.classList.contains('none')).toBe(true)
    expect(rangeWords('2026-01-13', '2026-01-13')).toBe('13 Jan')
    expect(rangeWords('2026-01-13', '2026-01-15')).toBe('13 Jan – 15 Jan')
  })
  it('17 the slim bar says the page’s count — the period on view', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    render(<><ApprovalsPage shown={false} /><SlimBar /></>)
    const sub = screen.getByTestId('appr-sub').textContent!
    const n = sub.match(/(\d+) pending/)![1]
    expect(screen.getByTestId('appr-slim').textContent).toContain(`${n} pending`)
  })

  /* THE BREAK TESTS (28 Oct 26, list lw-m4 #7, #8 — the red team's A4, his D1431): Approve all approves exactly what the list
     showed when it was pressed — the first tap only arms it, and a request coming in while it is armed disarms it, so the
     second tap never approves a line he did not read */
  it('A4 Approve all: the first tap only arms it; a request coming in disarms it; armed again, the second tap approves', () => {
    ranger(); expect(setCell('bane', MON, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    const all = () => screen.getByTestId('appr-approve-all')
    const n0 = +all().textContent!.match(/^Approve all (\d+)$/)![1]!
    fireEvent.click(all())
    expect(all().textContent, 'armed').toBe(`Approve ${n0} — tap again`)
    expect(reqs('bane', MON).map(r => r.state), 'the first tap decides nothing').toEqual(['pending'])
    act(() => { ranger(); expect(setCell('bane', WED, 'OL')).toBe(true); saber() })
    expect(all().textContent, 'a new request disarms it').toBe(`Approve all ${n0 + 1}`)
    fireEvent.click(all())
    expect(reqs('bane', MON).concat(reqs('bane', WED)).map(r => r.state), 'that tap only armed it again').toEqual(['pending', 'pending'])
    fireEvent.click(all())
    expect(reqs('bane', MON).concat(reqs('bane', WED)), 'both approved').toEqual([])
  })
  /* list lw-m4 #52 (D1421): a decided line stays lit where it is "until he leaves Approvals or changes the dates" — a change of
     the dates starts the rows afresh */
  it('D1421 a lit line stays where it is until the dates change; then it leaves the list', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
    expect(linesOf('bane'), 'lit, in its place').toHaveLength(1)
    fireEvent.click(screen.getByTestId('appr-m-2026-02'))
    expect(linesOf('bane'), 'another choice of dates: the decided line leaves').toHaveLength(0)
    fireEvent.click(screen.getByTestId('appr-all'))
    expect(linesOf('bane'), 'and does not come back').toHaveLength(0)
  })
  /* list lw-m4 #62 (D1178): a request that carries a document shows the paperclip on its line; one with none shows none */
  it('D1178 a request with a document wears the paperclip; one without wears none', () => {
    ranger(); expect(setCell('bane', MON, 'LL', { docIds: ['doc-a'] })).toBe(true); expect(setCell('bane', WED, 'OL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    const [mon, wed] = linesOf('bane')
    expect(within(mon!).getByTestId('appr-clip').getAttribute('aria-label')).toBe('View the document')
    expect(within(wed!).queryByTestId('appr-clip')).toBeNull()
  })

  /* (with D1444, 28 Oct 26) React warned that the month chips had no key — each chip is keyed by its month now */
  it('the month chips are keyed: React gives no missing-key warning', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      render(<ApprovalsPage shown={true} />)
      expect(err.mock.calls.map(c => String(c[0])).filter(m => /unique "key"/.test(m))).toEqual([])
    } finally { err.mockRestore() }
  })

  it('14 "Pick dates…" closes on a press outside it and on Escape', () => {
    render(<ApprovalsPage shown={true} />)
    fireEvent.click(screen.getByTestId('appr-pick'))
    expect(screen.queryByTestId('appr-range')).not.toBeNull()
    fireEvent.pointerDown(document.body)
    expect(screen.queryByTestId('appr-range'), 'a press outside').toBeNull()
    fireEvent.click(screen.getByTestId('appr-pick'))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByTestId('appr-range'), 'Escape').toBeNull()
  })

  /* THE FIXES' ROUND 2, R2-1 (the fix read's 1): the click a press outside the open calendar makes was taken only within
     0.8 s of the PRESS — so a press held about a second on a line's Approve on a phone (an iPhone fires the click at the
     lift) closed the calendar, moved the list, and at the lift approved the line then under the finger. Taken from the
     press's own lift now. (The click is fired where the moved list put another line — what the phone does.) */
  it('R2-1 a press held a second outside the open calendar still decides no line at its lift', async () => {
    ranger(); expect(setCell('bane', MON, 'LL')).toBe(true); expect(setCell('bane', WED, 'OL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    expect(linesOf('bane')).toHaveLength(2)
    fireEvent.click(screen.getByTestId('appr-pick'))
    const [first, second] = linesOf('bane')
    fireEvent.pointerDown(within(first!).getByTestId('appr-approve'))
    expect(screen.queryByTestId('appr-range'), 'the press closes the calendar').toBeNull()
    await act(async () => { await new Promise(r => setTimeout(r, 1000)) })
    fireEvent.pointerUp(within(first!).getByTestId('appr-approve'))
    fireEvent.click(within(second!).getByTestId('appr-approve'))
    expect(document.querySelectorAll('.appr-ok.lit, .appr-no.lit'), 'no line decided').toHaveLength(0)
    expect(reqs('bane', MON).concat(reqs('bane', WED)).map(r => r.state)).toEqual(['pending', 'pending'])
  })

  /* THE FIXES' ROUND 3, R3-1 (the round-2 read's 1): by touch, a tap on the EMPTY CARD beside or under the open calendar
     closed it, the list moved up, and the lift's click landed on a line's Approve — which the card contains and the card
     never moves — so round 2 let it act: M4 again. The press and the click are compared by the control each is on. */
  it('R3-1 a tap on the empty card beside the open calendar, its click landing on a line’s Approve, decides nothing', () => {
    ranger(); expect(setCell('bane', MON, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    fireEvent.click(screen.getByTestId('appr-pick'))
    const card = document.querySelector('.appr-card')!
    fireEvent.pointerDown(card); fireEvent.pointerUp(card)
    fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
    expect(document.querySelectorAll('.appr-ok.lit, .appr-no.lit'), 'no line decided').toHaveLength(0)
    expect(reqs('bane', MON).map(r => r.state)).toEqual(['pending'])
  })
  /* R3-2: a press begun on a button's icon and lifted on the button's edge was swallowed (the bell, Undo) */
  it('R3-2 a press begun on an outside button’s icon and ending on the button does the button’s job, once', () => {
    let pressed = 0
    render(<><button type="button" data-testid="bellish" onClick={() => { pressed++ }}><span data-testid="bellicon">🔔</span></button><ApprovalsPage shown={true} /></>)
    fireEvent.click(screen.getByTestId('appr-pick'))
    fireEvent.pointerDown(screen.getByTestId('bellicon')); fireEvent.pointerUp(screen.getByTestId('bellish'))
    fireEvent.click(screen.getByTestId('bellish'))
    expect(screen.queryByTestId('appr-range'), 'the calendar closed').toBeNull()
    expect(pressed).toBe(1)
  })

  /* R2-2 (the fix read's 2): every first press outside the open calendar was swallowed, also where nothing moved — the top
     bar's Undo, the bell, the Grid tab needed a second press. Only a click that lands somewhere other than what was
     pressed, or on a thing that moved, is taken. */
  it('R2-2 a press outside the open calendar on something that did not move closes it AND does its job', () => {
    let pressed = 0
    render(<><button type="button" data-testid="elsewhere" onClick={() => { pressed++ }}>Undo</button><ApprovalsPage shown={true} /></>)
    fireEvent.click(screen.getByTestId('appr-pick'))
    const b = screen.getByTestId('elsewhere')
    fireEvent.pointerDown(b); fireEvent.pointerUp(b); fireEvent.click(b)
    expect(screen.queryByTestId('appr-range'), 'the calendar closed').toBeNull()
    expect(pressed, 'the press did its job').toBe(1)
  })
})

describe('the day’s list (a day with two entries) says who placed each (the scenario designer’s 18; D1315)', () => {
  /* THE FIXES' M5 (the re-walk's A-F3 = B-F2): the day's window refused Approve on a posted-out man's leave saying
     "Couldn’t approve — something else is on that time" — untrue; Approvals said the posting. One reason in every door. */
  it('M5 the day’s window gives Approvals’ posting-out reason', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    setMemberTodayForTests('2026-01-20')
    try {
      expect(setPostOut('bane', MON, 'delete')).toBe(true)
      const st = getState()
      const id = reqs('bane', TUE)[0]!.id
      render(<DayListSheet personId="bane" callsign="Ranger" date={TUE} view={st.views['bane']![TUE]!} role="admin" viewer="stiff" period={st.period} onClose={() => {}} />)
      fireEvent.click(screen.getByTestId(`dl-approve-${id}`))
      /* the tense follows the app's clock, fixed by T() at 15 Jul 26 08:00: the 9 Feb posting has run, so the past tense,
         exactly (the second fix read, 18 Nov 26 — a pattern taking either tense checked neither) */
      expect(screen.getByText('He posted out on 9 Feb: refuse or delete it')).toBeTruthy()
      expect(screen.queryByText(/something else is on that time/)).toBeNull()
      expect(reqs('bane', TUE)[0]!.state).toBe('pending')
    } finally { setMemberTodayForTests(null) }
  })

  /* THE FIXES' ROUND 2, R2-4: "Approve what I enter" — the admin's default in both bid windows — kept a day after a man's
     posting-out date pending with a guessed reason ("a locked week, or leave or a medical already there"); R2-5: the drag
     window's note put the rules' reason against every skipped day, an empty one too. */
  describe('the bid windows name the posting-out reason (R2-4, R2-5)', () => {
    const THU = '2026-02-12', FRI = '2026-02-13'
    const sel = (dates: string[]) => ({ people: ['bane'], from: dates[0]!, to: dates[dates.length - 1]!, cells: dates.map(date => ({ personId: 'bane', date })) }) as any
    const noop = () => {}
    beforeEach(() => { try { localStorage.clear() } catch { /* none */ } setMemberTodayForTests('2026-01-20') })
    afterEach(() => { setMemberTodayForTests(null) })
    /* (the grid draws his days from the posting-out date posted out, and a tap there opens the day's list, not the window with
       the leave buttons — so the one-day window meets the door's refusal by a range across the date; here the door is asked
       for that refusal on a day the window can open, to pin that the window prints whatever reason the door gives) */
    it('R2-4 the one-day window, "Approve what I enter" refused by the door: kept pending with the door’s reason', () => {
      const door = absenceDoor()!
      const why = 'He posts out on 11 Feb: refuse or delete it'
      setAbsenceDoor({ ...door, approve: items => ({ done: 0, skipped: items.length, why: items.map(() => why) }) })
      try {
        render(<Matrix />)
        fireEvent.click(screen.getByTestId(`cell-bane-${THU}`))
        expect(screen.getByTestId('bid-approve-tick').getAttribute('aria-checked')).toBe('true')
        fireEvent.click(screen.getByTestId('bid-LL'))
        fireEvent.click(screen.getByTestId('bid-LL'))          // his balance goes below zero: the same leave again goes ahead
        expect(reqs('bane', THU).map(r => r.state)).toEqual(['pending'])
        expect(screen.getByText(/kept pending — He posts out on 11 Feb: refuse or delete it/)).toBeTruthy()
        expect(screen.queryByText(/a locked week, or leave or a medical already there/)).toBeNull()
      } finally { setAbsenceDoor(door) }
    })
    it.each(['one-day', 'whole-leave', 'drag'])('D4069 Approve in the %s window carries the refused LL’s own words and file', door => {
      const dates = door === 'whole-leave' ? [THU, FRI] : [THU]
      ranger()
      for (const date of dates) expect(setCell('bane', date, 'LL', { remarks: 'Wedding', docIds: ['paper'] })).toBe(true)
      saber()
      expect(setBidStates(sel(dates).cells, 'refused').decided).toBe(dates.length)
      const old = dates.map(d => reqs('bane', d))
      if (door === 'drag') {
        render(<SelectSheet sel={sel(dates)} people={() => 'Ranger'} role="admin" canDecide onDone={noop} onMove={noop} onClose={noop} />)
        fireEvent.click(screen.getByTestId('sel-approve'))
      } else {
        render(<Matrix />)
        fireEvent.click(screen.getByTestId(`cell-bane-${THU}`))
        fireEvent.click(screen.getByTestId('decide-approve'))
      }
      const leave = INPUTS.find(r => r.lw && r.date === 'Feb 12' && r.lwBy === 'bane')
      expect(leave).toMatchObject({ type: 'LL', remarks: 'Wedding' })
      expect(leave.docIds ?? [leave.docId]).toEqual(['paper'])
      for (const date of dates) expect(reqs('bane', date)).toEqual([])
      act(() => { expect(globalUndo().ok).toBe(true) })
      expect(dates.map(d => reqs('bane', d))).toEqual(old)
    })
    it('D1544 — a medical keeps the refusal and disables its Approve button in the day list', () => {
      expect(setCell('bane', THU, 'LL')).toBe(true)
      setBidState('bane', THU, 'refused')
      const old = reqs('bane', THU)[0]
      expect(writeInputs(() => {
        INPUTS.push({ iid: 'med', person: 'bane', type: 'OML', date: 'Feb 12', yr: 2026, allday: true, remarks: '', mod: '2026-02-01' })
      })).toBe(true)
      expect(reqs('bane', THU)).toEqual([old])
      const st = getState()
      render(<DayListSheet personId="bane" callsign="Ranger" date={THU} view={st.views.bane![THU]!} role="admin" viewer="stiff" period={st.period} onClose={noop} />)
      const approve = screen.getByTestId(`dl-approve-${old.id}`)
      expect(approve).toBeInstanceOf(HTMLButtonElement)
      expect((approve as HTMLButtonElement).disabled).toBe(true)
      expect(approve.title).toBe('OML holds 12 Feb, so the bid can’t be approved')
    })
    function refuseOL() {
      expect(setCell('bane', THU, 'OL', { remarks: 'Wedding', docIds: ['paper'] })).toBe(true)
      setBidState('bane', THU, 'refused')
      const old = structuredClone(reqs('bane', THU))
      expect(old).toMatchObject([{ state: 'refused', remarks: 'Wedding', docIds: ['paper'] }])
      return () => {
        const pending = structuredClone(reqs('bane', THU))
        act(() => { expect(globalUndo().ok).toBe(true) })
        expect(reqs('bane', THU)).toEqual(old)
        act(() => { expect(globalRedo().ok).toBe(true) })
        expect(reqs('bane', THU)).toEqual(pending)
      }
    }
    it('D4090 Auto-approve on a locked week replaces the refusal and explains why the bid waits', () => {
      const checkUndoRedo = refuseOL()
      const lock = vi.spyOn(quarantine, 'protectedDates').mockReturnValue(['Feb 12 2026'])
      try {
        render(<Matrix />)
        fireEvent.click(screen.getByTestId(`cell-bane-${THU}`))
        fireEvent.click(screen.getByTestId('bid-LL'))
        if (screen.queryByTestId('bid-LL') && !reqs('bane', THU).some(r => r.state === 'pending')) fireEvent.click(screen.getByTestId('bid-LL'))
        expect(screen.getByText(/kept pending .*locked week/)).toBeTruthy()
        expect(reqs('bane', THU).map(r => [r.code, r.state])).toEqual([['LL', 'pending']])
        checkUndoRedo()
      } finally { lock.mockRestore() }
    })
    it('D4090 R2-4 the drag window, "Approve what I enter" over his days after the date: kept pending with the door’s reason', () => {
      const checkUndoRedo = refuseOL()
      expect(setPostOut('bane', WED, 'delete')).toBe(true)
      render(<SelectSheet sel={sel([THU, FRI])} people={() => 'Ranger'} role="admin" canDecide onDone={noop} onMove={noop} onClose={noop} />)
      expect(screen.getByTestId('sel-approve-tick').getAttribute('aria-checked')).toBe('true')
      fireEvent.click(screen.getByTestId('sel-LL'))
      expect(screen.getByTestId('sel-note').textContent).toMatch(/kept pending — He post(s|ed) out on 11 Feb: refuse or delete it/)   // a Delete posting since D1541; the tense follows the app's clock
      expect(screen.getByTestId('sel-note').textContent).not.toContain('a locked week')
      expect(reqs('bane', THU).map(r => [r.code, r.state])).toEqual([['LL', 'pending']])
      checkUndoRedo()
    })
    /* ROUND 3, R3-3: a Refuse the rules stopped was counted "not approved" — he asked for no approval */
    it('R3-3 a Refuse the rules stop is counted "not changed"', () => {
      ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
      expect(setBidStates([{ personId: 'bane', date: TUE }], 'approved').decided).toBe(1)
      const door = absenceDoor()!
      setAbsenceDoor({ ...door, decideApproved: items => ({ done: 0, skipped: items.length, why: items.map(() => 'Tue 10 Feb is on a locked week — not changed') }) })
      try {
        render(<SelectSheet sel={sel([TUE])} people={() => 'Ranger'} role="admin" canDecide onDone={noop} onMove={noop} onClose={noop} />)
        fireEvent.click(screen.getByTestId('sel-refuse'))
        expect(screen.getByTestId('sel-note').textContent).toBe('1 not changed: Tue 10 Feb is on a locked week — not changed.')
      } finally { setAbsenceDoor(door) }
    })
    /* ROUND 3, R3-4: several reasons ran together, and over several men "He" named nobody */
    it('R3-4 a two-man drag names each man before his reason, the reasons apart', () => {
      for (const p of ['bane', 'rocky']) expect(setCell(p, THU, 'LL')).toBe(true)
      expect(setPostOut('bane', WED, 'delete')).toBe(true)
      expect(setPostOut('rocky', THU, 'delete')).toBe(true)
      const two = { people: ['bane', 'rocky'], from: THU, to: FRI, cells: ['bane', 'rocky'].flatMap(p => [THU, FRI].map(date => ({ personId: p, date }))) } as any
      render(<SelectSheet sel={two} people={id => (id === 'bane' ? 'Ranger' : 'Rocky')} role="admin" canDecide onDone={noop} onMove={noop} onClose={noop} />)
      fireEvent.click(screen.getByTestId('sel-approve'))
      const note = screen.getByTestId('sel-note').textContent!
      expect(note).toMatch(/Ranger: He post(s|ed) out on 11 Feb: refuse or delete it\. Rocky: He post(s|ed) out on 12 Feb: refuse or delete it\./)
    })
    it('R2-5 the drag window counts the days the rules refused apart from a day with nothing to decide', () => {
      expect(setCell('bane', TUE, 'LL')).toBe(true); expect(setCell('bane', THU, 'LL')).toBe(true)
      expect(setPostOut('bane', WED, 'delete')).toBe(true)
      render(<SelectSheet sel={sel([TUE, WED, THU, FRI].filter(d => d !== WED))} people={() => 'Ranger'} role="admin" canDecide onDone={noop} onMove={noop} onClose={noop} />)
      fireEvent.click(screen.getByTestId('sel-approve'))
      /* the tense follows the app's clock (July here): the Delete posting has run since the pass stores the accounts on its
         first try — before, it was refused on a store that never wrote them and never ran (the fix read, 18 Nov 26) */
      expect(screen.getByTestId('sel-note').textContent).toBe('1 decided. 1 not approved: He posted out on 11 Feb: refuse or delete it. 1 skipped (no bid, or filed on the Inputs page).')
    })
  })

  it('one "Placed" line under each entry', () => {
    ranger(); expect(setCell('bane', TUE, 'LL*')).toBe(true); saber()
    T(9); expect(setCell('bane', TUE, '*OL')).toBe(true)
    const st = getState()
    render(<DayListSheet personId="bane" callsign="Ranger" date={TUE} view={st.views['bane']![TUE]!} role="admin" viewer="stiff" period={st.period} onClose={() => {}} />)
    const placed = screen.getAllByTestId(/^dl-placed-/).map(x => x.textContent)
    expect(placed).toHaveLength(2)
    expect(placed.some(t => /Placed Ranger/.test(t!))).toBe(true)
    expect(placed.some(t => /Placed Saber/.test(t!))).toBe(true)
  })
})
