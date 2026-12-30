/* THE APPROVALS PAGE ITSELF (the overhaul's M4, 8.1–8.5) — the scenario designer's faults that live in the page's own rows
   (docs/handpass/parts/lw-m4/scenarios.md), each red before its fix:
   ★1 Approve → Undo → Redo: only the pending line returns. Its day window still reverses the decision.
   ★8 two lines that join while the list is drawn (a day placed between them): ONE line, no greyed "No longer there";
   16 the admin's own placement is no "new" — "New" counts what OTHERS placed since he last looked;
   17 the slim bar's count is the page's own (the period on view), as the header says it;
   14 "Pick dates…" closes on a press outside it and on Escape (a click-open popup closes on a click outside it, 4 Sep 26). */
import { useSyncExternalStore } from 'react'
import { act, cleanup, fireEvent, render as draw, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import * as quarantine from '../engine/quarantine'
import { INPUTS } from '../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, writeInputs } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { rowDocIds } from '../state/docs'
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
import { dayFacts, leaveInputAt, wireLeaveWarSync } from './sync'
import { ApprovalsPage, SlimBar } from './ui/ApprovalsPage'
import { PHONE_QUERY } from './ui/phone'
import { rangeWords } from './ui/approvaldates'
import { DayListSheet } from './ui/DayList'
import { Matrix } from './ui/Matrix'
import { SelectSheet } from './ui/SelectSheet'
import { apprMode, askApprRing, setApprMode, subscribeLwNav } from './ui/lwnav'

/* THE PAGE JUST DRAWN HAS STOOD ITS SPLIT SECOND BEFORE THE FIRST PRESS (chat 666, 30 Dec 26; D4796 as read: the lines wait as Approvals itself is opened,
   and since that day they do). So every drawing here moves the day's clock on by it: what these tests ask comes after */
/* (0.7 s: a press is asked when it BEGAN, by the page's own clock, which runs on a few ms here while the day's stands) */
const stood = () => { vi.setSystemTime(Date.now() + 2000) }
const render: typeof draw = ((...a: Parameters<typeof draw>) => { const r = draw(...a); stood(); return r }) as typeof draw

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

// Inspect the saved entry in its day window, including each half independently.
function checkDay(date: string, state: 'approved' | 'refused' | 'pending', action?: 'approve' | 'refuse' | 'clip' | 'no clip', index = 0) {
  const st = getState()
  const sheet = render(<DayListSheet personId="bane" callsign="Ranger" date={date}
    view={st.views.bane![date]!} role="admin" viewer="stiff" period={st.period} onClose={() => {}} />)
  try {
    const ap = sheet.container.querySelectorAll<HTMLButtonElement>('.dl-line .approve')[index]!
    const row = ap.closest('.dl-line')!
    const rf = row.querySelector<HTMLButtonElement>('.refuse')!
    expect([ap.textContent, rf.textContent]).toEqual([state === 'approved' ? 'Approved' : 'Approve', state === 'refused' ? 'Refused' : 'Refuse'])
    if (action === 'clip') fireEvent.click(row.querySelector('.docname')!)
    else if (action === 'no clip') expect(row.querySelector('.docchip')).toBeNull()
    else if (action) {
      const target = action === 'approve' ? ap : rf
      expect(target.disabled).toBe(false)
      fireEvent.click(target)
    }
  } finally { sheet.unmount() }
}


describe('the leave behind an Approvals line', () => {
  const tue = { personId: 'bane', date: TUE }
  const cells = [MON, TUE, WED].map(date => ({ ...tue, date }))
  const bid = (code: string, date = TUE) => expect(setCell('bane', date, code)).toBe(true)
  const lines = () => linesOf('bane')
  const first = () => lines()[0]!
  const feb = (n: number) => lines().find(l => l.querySelector('.appr-dates')!.textContent!.includes(n + ' Feb'))!
  const click = (l: HTMLElement, name: string) => fireEvent.click(within(l).getByTestId('appr-' + name))
  /* (the line an Undo or a Redo brings back has not stood, and decides nothing for its split second: ui/apprstood.test.tsx. What these tests ask comes after it) */
  const undo = () => { act(() => { expect(globalUndo().ok).toBe(true) }); stood() }
  const redo = () => { act(() => { expect(globalRedo().ok).toBe(true) }); stood() }
  const display = () => lines().map(l => ['dates', 'days', 'bal', 'avail .appr-n', 'ok', 'no'].map(s => l.querySelector('.appr-' + s)?.textContent))
  const approveAll = () => {
    fireEvent.click(screen.getByTestId('appr-approve-all'))
    vi.setSystemTime(Date.now() + 601)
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
  const otherDates = () => click(linesOf('slash')[0]!, 'dates')

  it('D4013 D1192 — AM to whole day, Redo shows and refuses the full day', () => {
    setTypedBalance('bane', 'LVE', 20, 0)
    bid('*LL')
    expect(placeApproved([tue], 'LL').approved).toBe(1)
    show()
    undo()
    expect(display()[0]![1]).toBe('0.5 day')
    redo()
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'refuse')
    expect(reqs('bane', TUE).map(r => [r.code, r.state])).toEqual([['LL', 'refused']])
    expect(getState().views.bane![TUE]!.main?.code).toBe('LL')
  })

  it('D4013 — two half bids become one whole approval with one decision', () => {
    bid('*LL')
    bid('LL*')
    expect(placeApproved([tue], 'LL').approved).toBe(1)
    show()
    undo()
    expect(lines()).toHaveLength(2)
    redo()
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'refuse')
    expect(reqs('bane', TUE).map(r => [r.code, r.state])).toEqual([['LL', 'refused']])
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
    expect(lines()).toHaveLength(0)
    for (const { date } of cells) checkDay(date, 'approved')
    checkDay(TUE, 'approved', 'refuse')
    expect(reqs('bane', TUE)[0].state).toBe('refused')
    expect(getState().views.bane![WED]!.main?.kind).toBe('absence')
    checkDay(MON, 'approved')
    checkDay(TUE, 'refused')
    checkDay(WED, 'approved', 'refuse')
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
    expect(lines()).toHaveLength(0)
    expect(INPUTS.some(r => r.docId === 'newDoc' || r.docIds?.includes('newDoc'))).toBe(true)
    checkDay(TUE, 'approved', 'clip')
    expect(DOCVIEW.row.docIds).toContain('newDoc')
    setDocView(null)
  })

  it.each([false, true])('D1421 D1428 — Back keeps the restored approval working, Redo %s', replay => {
    expect(setCell('slash', MON, 'LL')).toBe(true)
    bid('LL')
    show()
    click(first(), 'approve')
    if (!replay) checkDay(TUE, 'approved', 'refuse')
    otherDates()
    expect(apprMode()).toBe('bar')
    undo()
    if (replay) redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(apprMode()).toBe('page')
    expect(getState().views.bane![TUE]!.main?.kind).toBe('absence')
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'approve')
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
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'refuse')
    expect(reqs('bane', TUE).map(r => [r.code, r.state])).toEqual([['OL', 'refused']])
  })

  it.each([['LL*', 'LL', '1 day'], ['LL', 'LL*', '0.5 day'], ['LL', '*LL', '0.5 day']])(
    'D4013 D1192 — %s replaced by %s costs %s and returns that portion', (before, after, cost) => {
      bid(before)
      expect(placeApproved([tue], after).approved).toBe(1)
      show()
      undo()
      redo()
      expect(lines()).toHaveLength(0)
      checkDay(TUE, 'approved', 'approve')
      expect(display()[0]!.slice(1, 4)).toEqual([cost, '–', String(dayFacts(TUE).availP)])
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
    expect(display()[0]![1]).toBe('2 days')
    redo()
    expect(display()).toHaveLength(0)
    for (const date of dates) checkDay(date, 'approved', 'refuse')
    expect(dates.map(d => reqs('bane', d)[0]?.state)).toEqual(dates.map(() => 'refused'))
    expect(reqs('bane', '2026-03-12')[0].state).toBe('pending')
  })

  const orders = [[9, 11, 10], [11, 9, 10], [11, 10, 9]]
  it.each(orders)(
    'D1421 D1428 D1178 D1346 D4097 — approve in order %i %i %i, each day keeps only its own papers', (a, b, c) => {
      cells.forEach(({ date }, i) => expect(setCell('bane', date, 'LL', {
        docIds: i === 1 ? [] : [i === 0 ? 'left' : 'right'], remarks: 'family',
      })).toBe(true))
      show()
      for (const n of [a, b, c]) click(feb(n), 'approve')
      expect(lines()).toHaveLength(0)
      for (const date of [MON, WED]) {
        checkDay(date, 'approved', 'clip')
        expect(rowDocIds(DOCVIEW.row)).toEqual([date === MON ? 'left' : 'right'])
        expect(DOCVIEW.row.remarks).toBe('family')
        setDocView(null)
      }
      checkDay(TUE, 'approved', 'no clip')
      expect(rowDocIds(leaveInputAt('bane', TUE))).toEqual([])
    })

  it.each(orders)(
    'D1421 D1428 D1178 D1346 D4097 — matching papers join in order %i %i %i, split, rejoin and open both papers', (a, b, c) => {
      // Matching pending days would already be one line. Place each just before approving it.
      show()
      for (const n of [a, b, c]) {
        act(() => {
          expect(setCell('bane', cells[n - 9]!.date, 'LL', { docIds: ['left', 'right'], remarks: 'family' })).toBe(true)
        })
        stood()   // (a line just come)
        click(feb(n), 'approve')
        expect(lines()).toHaveLength(0)
      }
      const leaveIds = () => cells.map(({ date }) => leaveInputAt('bane', date)?.iid)
      const checkJoined = () => {
        const id = leaveInputAt('bane', MON)!.iid
        expect(leaveIds()).toEqual([id, id, id])
      }
      checkJoined()
      checkDay(TUE, 'approved', 'refuse')
      expect(leaveInputAt('bane', TUE)).toBeNull()
      expect(leaveInputAt('bane', MON)!.iid).not.toBe(leaveInputAt('bane', WED)!.iid)
      for (const date of [MON, WED]) {
        checkDay(date, 'approved', 'clip')
        expect(rowDocIds(DOCVIEW.row).sort()).toEqual(['left', 'right'])
        expect(DOCVIEW.row.remarks).toBe('family')
        setDocView(null)
      }
      checkDay(TUE, 'refused', 'approve')
      checkJoined()
      checkDay(WED, 'approved', 'approve')
      expect(reqs('bane', WED)[0]).toMatchObject({ state: 'pending', remarks: 'family', docIds: expect.arrayContaining(['left', 'right']) })
      expect(getState().views.bane![TUE]!.main?.kind).toBe('absence')
    })

  it('D4013 D1339 — different remarks keep neighbouring approvals and their papers separate', () => {
    for (const { date } of cells) expect(setCell('bane', date, 'LL', { docIds: [date], remarks: date })).toBe(true)
    show()
    approveAll()
    undo()
    redo()
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'refuse')
    for (const { date } of cells) {
      checkDay(date, date === TUE ? 'refused' : 'approved', 'clip')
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
    expect(lines()).toHaveLength(0)
    for (const { date } of cells) checkDay(date, 'refused', 'refuse')
    expect(cells.map(c => reqs('bane', c.date)[0].state)).toEqual(['pending', 'pending', 'pending'])
  })

  it('D4062 — grid and page approvals stay off the list through Undo and Redo', () => {
    bid('LL', MON)
    bid('OL', TUE)
    show()
    click(feb(9), 'approve')
    click(feb(10), 'dates')
    act(() => setBidState('bane', TUE, 'approved'))
    undo()
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved')
    checkDay(MON, 'approved', 'refuse')
    expect(reqs('bane', MON)[0].state).toBe('refused')
  })

  it.each(['refused', 'pending'] as const)('D1421 D1467 — Undo after the grid makes it %s restores the visit’s own approval on Back', state => {
    expect(setCell('slash', MON, 'LL')).toBe(true)
    bid('LL')
    show()
    click(first(), 'approve')
    otherDates()
    act(() => setBidState('bane', TUE, state))
    expect(reqs('bane', TUE)[0].state).toBe(state)
    undo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'approve')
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
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved')
    expect(reqs('bane', TUE)).toEqual([])
    expect(getState().views.bane![TUE]!.main?.code).toBe('OL')
  })

  it('D4013 D4006 — D4069 a whole bid clears both refusals, Undo of its decision outlines only that bid', () => {
    bid('*LL')
    bid('LL*')
    expect(setBidStates([tue], 'refused').decided).toBe(2)   // two leaves on the one day (D4410)
    expect(reqs('bane', TUE).map(r => r.state)).toEqual(['refused', 'refused'])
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
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'refused')
    expect(reqs('bane', TUE)[0].code).toBe('OL')
  })

  it('D1421 D4013 — Redo at the bar after Undo on the page keeps just the retyped approval', () => {
    bid('LL')
    expect(placeApproved([tue], 'OL').approved).toBe(1)
    show()
    undo()
    click(first(), 'dates')
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved')
    expect(getState().views.bane![TUE]!.main?.code).toBe('OL')
  })

  it('D1421 D4013 — two halves replayed at the bar leave no stale line in either direction', () => {
    expect(setCell('slash', MON, 'LL')).toBe(true)
    bid('*LL')
    bid('LL*')
    expect(placeApproved([tue], 'OL').approved).toBe(1)
    show()
    undo()
    click(first(), 'dates')
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved')
    vi.setSystemTime(Date.now() + 601)
    otherDates()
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
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'refuse', 1)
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
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'refuse')
    expect(cells.map(c => getState().views.bane![c.date]!.main?.kind)).toEqual(['absence', 'request', 'absence'])
    expect(reqs('bane', TUE)[0].state).toBe('refused')
  })

  it('D4062 — a grid split preserves the two neighbouring approvals in their windows', () => {
    bid('LL', MON)
    setCell('bane', TUE, 'LL', { docIds: ['middle'] })
    bid('LL', WED)
    show()
    approveAll()
    act(() => { expect(setCell('slash', MON, 'LL')).toBe(true) })
    stood()   // (a line just come)
    otherDates()
    act(() => setBidState('bane', TUE, 'refused'))
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(lines()).toHaveLength(0)
    checkDay(MON, 'approved')
    checkDay(TUE, 'refused')
    checkDay(WED, 'approved', 'refuse')
    expect(reqs('bane', WED)[0]?.state).toBe('refused')
  })

  it.each([true, false])('D4062 — a grid decision splits a run, previously approved %s', approved => {
    expect(setCell('slash', MON, 'LL')).toBe(true)
    for (const { date } of cells) bid('LL', date)
    show()
    expect(lines()).toHaveLength(1)
    if (approved) click(first(), 'approve')
    otherDates()
    act(() => setBidState('bane', TUE, approved ? 'refused' : 'approved'))
    fireEvent.click(screen.getByTestId('appr-back'))
    checkDay(TUE, approved ? 'refused' : 'approved')
    if (approved) {
      expect(lines()).toHaveLength(0)
      checkDay(WED, 'approved', 'refuse')
    } else {
      expect(display().map(l => l[0])).toEqual(['Mon 9 Feb ›', 'Wed 11 Feb ›'])
      vi.setSystemTime(Date.now() + 601)
      click(feb(11), 'refuse')
      expect(display().map(l => l[0])).toEqual(['Mon 9 Feb ›'])
    }
    expect(reqs('bane', WED)[0]?.state).toBe('refused')
    expect(getState().views.bane![MON]!.main?.kind).toBe(approved ? 'absence' : 'request')
  })

  it('D4013 D1421 — successive decisions replayed at the bar do not lose a neighbouring approval', () => {
    expect(setCell('slash', MON, 'LL')).toBe(true)
    bid('LL', MON)
    bid('OL', WED)
    show()
    click(feb(9), 'approve')
    click(feb(11), 'refuse')
    checkDay(WED, 'refused', 'approve')
    otherDates()
    undo()
    undo()
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(lines()).toHaveLength(0)
    checkDay(WED, 'refused')
    checkDay(MON, 'approved', 'approve')
    expect(reqs('bane', MON)[0]?.state).toBe('pending')
  })

  it('D1421 — changing dates ends the visit even for a decision replayed at the bar', () => {
    bid('LL', MON)
    bid('OL', WED)
    show()
    click(feb(9), 'approve')
    fireEvent.click(screen.getByTestId('appr-m-2026-02'))
    vi.setSystemTime(Date.now() + 601)   // (its list has stood its split second: D4798)
    click(feb(11), 'dates')
    undo()
    redo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(display().map(l => l[0])).toEqual(['Wed 11 Feb ›'])
  })

  it('D1421 — a round trip between periods at the bar ends the old visit', () => {
    expect(setCell('slash', MON, 'LL')).toBe(true)
    bid('LL')
    show()
    click(first(), 'approve')
    otherDates()
    const here = getState().period.id
    const other = getState().wars.find(w => w.period.id !== here)!.period.id
    act(() => selectWar(other))
    expect(getState().period.id).toBe(other)
    act(() => selectWar(here))
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved')
  })

  it.each(['refused', 'pending'] as const)('D1421 D1467 — Back before undoing grid %s still allows the original approval on return', state => {
    expect(setCell('slash', MON, 'LL')).toBe(true)
    bid('LL')
    show()
    click(first(), 'approve')
    otherDates()
    act(() => setBidState('bane', TUE, state))
    fireEvent.click(screen.getByTestId('appr-back'))
    if (state === 'refused') { expect(lines()).toHaveLength(0); checkDay(TUE, 'refused') }
    else expect(display().map(l => l.slice(-2))).toEqual([['Approve', 'Refuse']])
    vi.setSystemTime(Date.now() + 601)
    otherDates()
    undo()
    fireEvent.click(screen.getByTestId('appr-back'))
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'approve')
    expect(reqs('bane', TUE)[0]?.state).toBe('pending')
  })

  it('D4013 D4242 — once Delete has run, a blocked approval leaves the Undo outline until a decision succeeds', () => {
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
      expect(lines()).toHaveLength(0)
    } finally { setMemberTodayForTests(null) }
  })

  it('D1542 D4013 — a clash outline survives a decision on another request', () => {
    bid('OL', WED)
    bid('LL')
    show()
    act(() => askApprRing(tue))
    expect(first().classList.contains('lw-ring')).toBe(true)
    click(feb(11), 'approve')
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
    expect(first().textContent).toContain('Nova')
    redo()
    expect(lines()).toHaveLength(0)
    checkDay(TUE, 'approved', 'refuse')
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
    expect(lines()).toHaveLength(0)
    expect(document.querySelector('.appr-line.lw-ring')).toBeNull()
    checkDay(a, 'refused')
    redo()
    expect(getState().period.id).toBe(next)
    expect(display()[0]![0]).toContain('1 Jan')
    expect(first().classList.contains('lw-ring')).toBe(true)
  })
})

describe('the Approvals page’s rows', () => {
  it('D4013 — Undo of clearing bids restores both records but lists only February', () => {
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
    expect(linesOf('bane').map(l => within(l).getByTestId('appr-refuse').textContent)).toEqual(['Refuse'])
    expect(screen.getByTestId('appr-m-2026-02').getAttribute('aria-pressed')).toBe('true')
    expect([...document.querySelectorAll('.appr-line.lw-ring')]).toEqual([linesOf('bane')[0]])
    checkDay(march, 'refused', 'refuse')
    expect(reqs('bane', march)[0]?.state).toBe('pending')
    page.unmount()
  })

  it('★1 Approve → Undo → Redo leaves an approval reversible in its window', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    T(9)
    render(<ApprovalsPage shown={true} />)
    const line = () => linesOf('bane')[0]!
    fireEvent.click(within(line()).getByTestId('appr-approve'))
    expect(linesOf('bane')).toHaveLength(0)
    act(() => { expect(globalUndo().ok).toBe(true) })
    expect(within(line()).getByTestId('appr-approve').textContent, 'pending again after the Undo').toBe('Approve')
    act(() => { expect(globalRedo().ok).toBe(true) })
    expect(linesOf('bane')).toHaveLength(0)
    checkDay(TUE, 'approved', 'approve')
    expect(within(line()).getByTestId('appr-approve').textContent, 'the second tap sends it back').toBe('Approve')
  })

  it('D1428 one tap changes the decision either way in its window', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    const line = () => linesOf('bane')[0]!
    fireEvent.click(within(line()).getByTestId('appr-approve'))
    expect(linesOf('bane')).toHaveLength(0)
    checkDay(TUE, 'approved', 'refuse')
    expect(reqs('bane', TUE).map(r => r.state)).toEqual(['refused'])
    checkDay(TUE, 'refused', 'approve')
    checkDay(TUE, 'approved')
    expect(reqs('bane', TUE)).toEqual([])
  })
  it('D2881 pending buttons have drawn marks on desktop', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    const line = () => linesOf('bane')[0]!
    const ap = () => within(line()).getByTestId('appr-approve'), rf = () => within(line()).getByTestId('appr-refuse')
    const mark = (b: HTMLElement) => b.querySelector('svg.dec-ic')?.getAttribute('data-mark')
    expect([mark(ap()), mark(rf())], 'a drawn tick and cross, never a typed glyph').toEqual(['approve', 'refuse'])
    for (const b of [ap(), rf()]) { expect(b.className).not.toMatch(/dec-ring|dec-off/); expect(b.textContent).not.toMatch(/[✓✔✕✗×]/) }
    fireEvent.click(ap())
    expect(linesOf('bane')).toHaveLength(0)
  })
  it('D2921 pending buttons have no tick or cross on a phone', () => {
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
      expect(linesOf('bane')).toHaveLength(0)
    } finally { (window as any).matchMedia = was }
  })
  it('D1430 D1435 pending box, divider and both longer widths', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    const line = () => linesOf('bane')[0]!
    const box = () => within(line()).getByTestId('appr-box').className
    expect(box()).toMatch(/\bs-w\b/)
    const row = screen.getByRole('group', { name: 'Which requests to show' })
    const kids = [...row.children]
    const vs = row.querySelector('.appr-vs')
    expect(vs, 'the divider is drawn').not.toBeNull()
    expect(kids.indexOf(vs!), 'between New and DATES').toBe(kids.indexOf(screen.getByTestId('appr-new')) + 1)
    expect(within(line()).getByTestId('appr-approve').querySelector('[data-long="Approved"]'), 'Approve holds "Approved"\'s room').not.toBeNull()
    expect(within(line()).getByTestId('appr-refuse').querySelector('[data-long="Refused"]'), 'Refuse holds "Refused"\'s room').not.toBeNull()
    fireEvent.click(within(line()).getByTestId('appr-refuse'))
    expect(linesOf('bane')).toHaveLength(0)
  })
  // M3: the day window now owns every change of mind (D1428, D4036).
  it.each(['ARU', 'ARUUDD', 'RAUD', 'ARAUUDD', 'AAUD'])('M3 decisions and replay %s', path => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    T(9)
    render(<ApprovalsPage shown />)
    const history: ('approved' | 'refused' | 'pending')[] = ['pending']
    let i = 0
    for (const step of path) {
      if (step === 'U' || step === 'D') {
        act(() => { expect((step === 'U' ? globalUndo() : globalRedo()).ok).toBe(true) })
        i += step === 'U' ? -1 : 1
      } else {
        const choice = step === 'A' ? 'approve' : 'refuse'
        const state = step === 'A' ? 'approved' : 'refused'
        if (!i) fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-' + choice))
        else checkDay(TUE, history[i]!, choice)
        history.push(history[i++] === state ? 'pending' : state)
      }
      const now = history[i]!
      checkDay(TUE, now)
      expect(reqs('bane', TUE).map(r => r.state)).toEqual(now === 'approved' ? [] : [now])
      expect(linesOf('bane')).toHaveLength(now === 'pending' ? 1 : 0)
      expect(screen.queryByTestId('appr-why')).toBeNull()
    }
  })

  describe('a decision changed elsewhere (M7)', () => {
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
    it('refused here then deleted on the grid leaves no row or record', () => {
      ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
      T(9)
      render(<ApprovalsPage shown={true} />)
      fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-refuse'))
      checkDay(TUE, 'refused')
      act(() => { expect(setCell('bane', TUE, '')).toBe(true) })
      expect(reqs('bane', TUE)).toEqual([])
      expect(linesOf('bane')).toHaveLength(0)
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
    vi.setSystemTime(Date.now() + 601)
    fireEvent.click(all())
    expect(reqs('bane', MON).concat(reqs('bane', WED)), 'both approved').toEqual([])
  })
  it('D4036 a decision leaves immediately and stays off after a dates change', () => {
    ranger(); expect(setCell('bane', TUE, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'))
    expect(linesOf('bane')).toHaveLength(0)
    checkDay(TUE, 'approved')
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

  /* AT THE PRESS'S CLICK, NOT AS IT LANDS (chat 666, 30 Dec 26 — the opposite of what this held: it read the calendar gone at the pointer's down). Closed as
     the press landed, the list moved under a finger still down and its click fell on a line that had not been there (M4 and every mend since); at the click
     nothing has moved until the press is over. A pointer's click counts one or more (`detail`); a click that counts none is a key's, and closes nothing. */
  it('14 "Pick dates…" closes on a click outside it and on Escape', () => {
    render(<ApprovalsPage shown={true} />)
    fireEvent.click(screen.getByTestId('appr-pick'))
    expect(screen.queryByTestId('appr-range')).not.toBeNull()
    fireEvent.pointerDown(document.body); fireEvent.pointerUp(document.body)
    expect(screen.queryByTestId('appr-range'), 'the press has landed and lifted: it stands').not.toBeNull()
    fireEvent.click(document.body, { detail: 1 })
    expect(screen.queryByTestId('appr-range'), 'its click outside').toBeNull()
    fireEvent.click(screen.getByTestId('appr-pick'))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByTestId('appr-range'), 'Escape').toBeNull()
  })

  /* THE FIXES' ROUND 2, R2-1 (the fix read's 1): the click a press outside the open calendar makes was taken only within
     0.8 s of the PRESS — so a press held about a second on a line's Approve on a phone (an iPhone fires the click at the
     lift) closed the calendar, moved the list, and at the lift approved the line then under the finger. Taken from the
     press's own lift then. SINCE CHAT 666 (30 Dec 26) the calendar stands until that click, however long the press is held, so the
     list has not moved when it comes; a click on a line with the calendar up only closes it. (The click is still fired on another
     line than the one pressed: whatever line it falls on, none is decided.) */
  it('R2-1 a press held a second outside the open calendar still decides no line at its lift', async () => {
    ranger(); expect(setCell('bane', MON, 'LL')).toBe(true); expect(setCell('bane', WED, 'OL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    expect(linesOf('bane')).toHaveLength(2)
    const before = [...NOTICES]
    fireEvent.click(screen.getByTestId('appr-pick'))
    const [first, second] = linesOf('bane')
    fireEvent.pointerDown(within(first!).getByTestId('appr-approve'))
    expect(screen.queryByTestId('appr-range'), 'the press has landed: the calendar stands (the opposite of before, which closed it here)').not.toBeNull()
    await act(async () => { await new Promise(r => setTimeout(r, 1000)) })
    vi.setSystemTime(Date.now() + 1000)   // (the day's clock with the page's: a line is asked when the press began)
    fireEvent.pointerUp(within(first!).getByTestId('appr-approve'))
    expect(screen.queryByTestId('appr-range'), 'lifted: it stands').not.toBeNull()
    fireEvent.click(within(second!).getByTestId('appr-approve'), { detail: 1 })
    expect(screen.queryByTestId('appr-range'), 'the click closes the calendar').toBeNull()
    expect(linesOf('bane')).toHaveLength(2)
    expect(NOTICES).toEqual(before)
    expect(reqs('bane', MON).concat(reqs('bane', WED)).map(r => r.state)).toEqual(['pending', 'pending'])
  })

  /* THE FIXES' ROUND 3, R3-1 (the round-2 read's 1): by touch, a tap on the EMPTY CARD beside or under the open calendar
     closed it, the list moved up, and the lift's click landed on a line's Approve — which the card contains and the card
     never moves — so round 2 let it act: M4 again. The press and the click are compared by the control each is on. */
  it('R3-1 a tap on the empty card beside the open calendar, its click landing on a line’s Approve, decides nothing', () => {
    ranger(); expect(setCell('bane', MON, 'LL')).toBe(true); saber()
    render(<ApprovalsPage shown={true} />)
    const before = [...NOTICES]
    fireEvent.click(screen.getByTestId('appr-pick'))
    const card = document.querySelector('.appr-card')!
    fireEvent.pointerDown(card); fireEvent.pointerUp(card)
    fireEvent.click(within(linesOf('bane')[0]!).getByTestId('appr-approve'), { detail: 1 })
    expect(screen.queryByTestId('appr-range'), 'the calendar closed').toBeNull()
    expect(linesOf('bane')).toHaveLength(1)
    expect(NOTICES).toEqual(before)
    expect(reqs('bane', MON).map(r => r.state)).toEqual(['pending'])
  })
  /* R3-2: a press begun on a button's icon and lifted on the button's edge was swallowed (the bell, Undo) */
  it('R3-2 a press begun on an outside button’s icon and ending on the button does the button’s job, once', () => {
    let pressed = 0
    render(<><button type="button" data-testid="bellish" onClick={() => { pressed++ }}><span data-testid="bellicon">🔔</span></button><ApprovalsPage shown={true} /></>)
    fireEvent.click(screen.getByTestId('appr-pick'))
    fireEvent.pointerDown(screen.getByTestId('bellicon')); fireEvent.pointerUp(screen.getByTestId('bellish'))
    fireEvent.click(screen.getByTestId('bellish'), { detail: 1 })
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
    fireEvent.pointerDown(b); fireEvent.pointerUp(b); fireEvent.click(b, { detail: 1 })
    expect(screen.queryByTestId('appr-range'), 'the calendar closed').toBeNull()
    expect(pressed, 'the press did its job').toBe(1)
  })
})

describe('the day’s list (a day with two entries) says who placed each (the scenario designer’s 18; D1315)', () => {
  /* THE FIXES' M5 (the re-walk's A-F3 = B-F2): the day's window refused Approve on a posted-out man's leave saying
     "Couldn’t approve — something else is on that time" — untrue; Approvals said the posting. One reason in every door. */
  it('M5 the day’s window gives Approvals’ posting-out reason once Delete has run', () => {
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
      expect(screen.getByTestId('daylist-msg').textContent).toBe('He posted out on 9 Feb: refuse or delete it')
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
      const why = 'He posted out on 11 Feb: refuse or delete it'
      setAbsenceDoor({ ...door, approve: items => ({ done: 0, skipped: items.length, why: items.map(() => why) }) })
      try {
        render(<Matrix />)
        fireEvent.click(screen.getByTestId(`cell-bane-${THU}`))
        expect(screen.getByTestId('bid-approve-tick').getAttribute('aria-checked')).toBe('true')
        fireEvent.click(screen.getByTestId('bid-LL'))
        fireEvent.click(screen.getByTestId('bid-LL'))          // his balance goes below zero: the same leave again goes ahead
        expect(reqs('bane', THU).map(r => r.state)).toEqual(['pending'])
        expect(screen.getByTestId('span-note').textContent).toMatch(/kept pending — He posted out on 11 Feb: refuse or delete it/)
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
    it('D4090 R2-4 the drag window, "Approve what I enter" once Delete has run: kept pending with the door’s reason', () => {
      const checkUndoRedo = refuseOL()
      expect(setPostOut('bane', WED, 'delete')).toBe(true)
      render(<SelectSheet sel={sel([THU, FRI])} people={() => 'Ranger'} role="admin" canDecide onDone={noop} onMove={noop} onClose={noop} />)
      expect(screen.getByTestId('sel-approve-tick').getAttribute('aria-checked')).toBe('true')
      fireEvent.click(screen.getByTestId('sel-LL'))
      expect(screen.getByTestId('sel-note').textContent).toMatch(/kept pending — He posted out on 11 Feb: refuse or delete it/)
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
    it('R3-4 once both Deletes have run, a two-man drag names each man before his reason, the reasons apart', () => {
      for (const p of ['bane', 'rocky']) expect(setCell(p, THU, 'LL')).toBe(true)
      expect(setPostOut('bane', WED, 'delete')).toBe(true)
      expect(setPostOut('rocky', THU, 'delete')).toBe(true)
      const two = { people: ['bane', 'rocky'], from: THU, to: FRI, cells: ['bane', 'rocky'].flatMap(p => [THU, FRI].map(date => ({ personId: p, date }))) } as any
      render(<SelectSheet sel={two} people={id => (id === 'bane' ? 'Ranger' : 'Rocky')} role="admin" canDecide onDone={noop} onMove={noop} onClose={noop} />)
      fireEvent.click(screen.getByTestId('sel-approve'))
      const note = screen.getByTestId('sel-note').textContent!
      expect(note).toMatch(/Ranger: He posted out on 11 Feb: refuse or delete it\. Rocky: He posted out on 12 Feb: refuse or delete it\./)
    })
    it('R2-5 once Delete has run the drag window counts the days the rules refused apart from a day with nothing to decide', () => {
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
