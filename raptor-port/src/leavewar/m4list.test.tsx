/* D4036, D4062, D4092, D4094. A real visit, with a clock we can advance between presses. */
import { useSyncExternalStore } from 'react'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, writeInputs } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo, globalRedo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { NOTICES } from '../state/notices'
import { noticeSeenLoad } from '../state/noticeseen'
import { setPage } from '../state/view'
import { ME, SESSION, setMe, setSession } from '../state/auth'
import { absenceDoor, clearCells, getState, initStore as lwInitStore, loadWars, lwHistInit, moveRecords, placeApproved, recordsAt, selectWar, setAbsenceDoor, setBidState, setCell, setPeople } from './state/store'
import { pendingCount } from './approvals'
import { makeWar } from './engine'
import { memoryBackend } from './state/storage'
import { projectPeople } from './state/raptorRoster'
import { leaveInputAt, wireLeaveWarSync } from './sync'
import { ApprovalsPage, SlimBar } from './ui/ApprovalsPage'
import { apprMode, setApprMode, subscribeLwNav } from './ui/lwnav'

const mem: Record<string, string> = {}
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast
const reqs = (p: string, d: string) => recordsAt(p, d).filter((r: any) => r.kind === 'request') as any[]

const T = (h: number, day = 15): number => { const d = new Date(2026, 6, day, h, 0, 0); vi.setSystemTime(d); return d.getTime() }
const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const saber = () => signInAs('ad', 'a')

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
  expect(loadWars([makeWar('y2026', 'JAN – DEC 26', '2026-01-01', '2026-12-31'),
    makeWar('y2027', 'JAN – DEC 27', '2027-01-01', '2027-12-31')], 'y2027')).toBe(true)
  selectWar('y2026')
})
afterEach(() => { cleanup(); HOOKS.toast = toast; setApprMode('off'); _resetTimeline(); resetSession(null) })

const MON = '2026-02-09', TUE = '2026-02-10', WED = '2026-02-11'
const linesOf = (p: string) => screen.queryAllByTestId(`appr-line-${p}`)

describe('pending requests only', () => {
  const tue = { personId: 'bane', date: TUE }
  const cells = [MON, TUE, WED].map(date => ({ ...tue, date }))
  const bid = (code: string, date = TUE) => expect(setCell('bane', date, code)).toBe(true)
  const lines = () => linesOf('bane')
  const first = () => lines()[0]!
  const click = (l: HTMLElement, name: string) => fireEvent.click(within(l).getByTestId('appr-' + name))
  const undo = () => act(() => { expect(globalUndo().ok).toBe(true) })
  const redo = () => act(() => { expect(globalRedo().ok).toBe(true) })
  function Visit() {
    const mode = useSyncExternalStore(subscribeLwNav, apprMode, apprMode)
    return <><ApprovalsPage shown={mode === 'page'} />{mode === 'bar' && <SlimBar />}</>
  }
  function show() {
    setPage('leavewar')
    setApprMode('page')
    return render(<Visit />)
  }
  const press = (id: string) => fireEvent.click(screen.getByTestId('appr-' + id))
  const bulk = () => screen.getByTestId('appr-approve-all')
  const count = (n: number) => {
    expect(screen.getByTestId('appr-sub').textContent).toContain(n + ' pending')
    expect(pendingCount()).toBe(n)
    expect(bulk().textContent).toBe('Approve all ' + n)
  }
  const ringed = () => [...document.querySelectorAll('.appr-line.lw-ring')]
  const feb = () => press('m-2026-02')
  const picked = (id: string) => expect(screen.getByTestId('appr-' + id).getAttribute('aria-pressed')).toBe('true')
  const back = () => press('back')
  const grid = () => click(linesOf('splice')[0]!, 'dates')
  const other = () => expect(setCell('splice', MON, 'LL')).toBe(true)
  const tick = () => vi.setSystemTime(Date.now() + 700)
  const move = (date: string, delta: number) => expect(moveRecords([{ personId: 'bane', date, kind: 'request', id: reqs('bane', date)[0].id }], delta)).toBe('moved')
  function asOtherAdmin(body: () => void) {
    const session = SESSION, person = ME
    const other = sessionFor(signIn('ad2', 'a2'))
    setSession(other); setMe(other.pid)
    try { body() } finally { setSession(session); setMe(person) }
  }

  it.each(['approve', 'refuse'])('%s leaves immediately and only Undo brings it back', choice => {
    bid('LL')
    show()
    count(1)
    click(first(), choice)
    expect(lines()).toHaveLength(0)
    count(0)
    undo()
    count(1)
    expect(ringed()).toEqual([first()])
    redo()
    expect(lines()).toHaveLength(0)
    count(0)
    expect(ringed()).toEqual([])
  })

  it.each([true, false])('Approve all, blocked line %s', blocked => {
    other(); bid('LL')
    const door = absenceDoor()!
    if (blocked) setAbsenceDoor({ ...door, approveWhy: q => q.personId === 'bane' ? 'Held' : null })
    try {
      show()
      press('approve-all'); tick(); press('approve-all')
      expect(linesOf('splice')).toHaveLength(0)
      count(blocked ? 1 : 0)
      if (blocked) {
        expect(within(first()).getByTestId('appr-why').textContent).toBe('Held')
        expect(reqs('bane', TUE)[0].state).toBe('pending')
      }
      undo()
      count(2)
    } finally { setAbsenceDoor(door) }
  })

  it('a blocked press keeps its reason through a success, rechecks on Back and loses it on a move', () => {
    other(); bid('LL'); bid('OL', WED)
    const door = absenceDoor()!
    let why = 'Held'
    setAbsenceDoor({ ...door, approveWhy: q => q.date === TUE ? why : null })
    try {
      show()
      click(first(), 'approve')
      expect(within(first()).getByTestId('appr-why').textContent).toBe('Held')
      click(lines()[1]!, 'approve')
      expect(lines()).toHaveLength(1)
      expect(within(first()).getByTestId('appr-why').textContent).toBe('Held')
      grid()
      why = 'Still held'
      act(() => { bid('OL', '2026-03-03') })
      back()
      expect(screen.getByTestId('appr-why').textContent).toBe(why)
      act(() => move(TUE, -2))
      expect(screen.queryByTestId('appr-why')).toBeNull()
    } finally { setAbsenceDoor(door) }
  })

  it('look only keeps place, dates and lines, clears the outline and disarms Approve all', () => {
    other(); bid('LL'); show(); feb()
    click(first(), 'refuse'); undo()
    expect(ringed()).toEqual([first()])
    const sc = screen.getByTestId('appr-scroll')
    sc.scrollTop = 93; fireEvent.scroll(sc)
    press('approve-all')
    grid()
    sc.scrollTop = 0
    back()
    picked('m-2026-02')
    expect(sc.scrollTop).toBe(93)
    expect(ringed()).toEqual([])
    count(2)
    expect(lines()).toHaveLength(1)
  })

  it.each(['added', 'kind', 'half', 'moved'])('Back shows All and scrolls to the %s request', what => {
    other(); bid('LL'); show(); feb()
    press('approve-all'); grid()
    const scrolled: HTMLElement[] = []
    const old = HTMLElement.prototype.scrollIntoView
    HTMLElement.prototype.scrollIntoView = function () { scrolled.push(this) }
    try {
      act(() => {
        if (what === 'added') expect(setCell('slash', '2026-03-03', 'LL')).toBe(true)
        else if (what === 'moved') move(TUE, 1)
        else bid(what === 'kind' ? 'OL' : '*LL')
      })
      back()
      const target = linesOf(what === 'added' ? 'slash' : 'bane')[0]!
      picked('all')
      expect(ringed()).toEqual([target])
      expect(scrolled).toContain(target)
      count(what === 'added' ? 3 : 2)
    } finally { HTMLElement.prototype.scrollIntoView = old }
  })

  it('Back after a move into January keeps February and links to 2027', () => {
    other(); bid('LL'); show(); feb(); grid()
    act(() => move(TUE, 325))
    back()
    picked('m-2026-02')
    expect(lines()).toHaveLength(0)
    expect(ringed()).toEqual([])
    expect(screen.getByTestId('appr-elsewhere').textContent).toMatch(/\+1.*27/)
  })

  it('another admin’s arrival during the trip leaves the filter alone', () => {
    other(); show(); feb(); grid()
    act(() => asOtherAdmin(() => bid('LL', '2026-03-03')))
    back()
    picked('m-2026-02')
    expect(ringed()).toEqual([])
    expect(lines()).toHaveLength(0)
  })

  it.each(['arrival and withdrawal', 'move', 'move and return', 'kind', 'half'])('Approve all forgets its first tap after another admin’s %s', what => {
    bid('LL'); show()
    press('approve-all')
    act(() => asOtherAdmin(() => {
      if (what === 'arrival and withdrawal') {
        other()
        expect(setCell('splice', MON, '')).toBe(true)
      } else if (what.startsWith('move')) {
        move(TUE, 1)
        if (what === 'move and return') move(WED, -1)
      } else bid(what === 'kind' ? 'OL' : '*LL')
    }))
    tick()
    expect.soft(bulk().textContent).toBe('Approve all 1')
    press('approve-all')
    expect(pendingCount()).toBe(1)
    expect(lines()).toHaveLength(1)
  })

  it('a grid decision undone before Back still disarms Approve all', () => {
    other(); bid('LL'); show(); press('approve-all'); grid()
    act(() => setBidState('bane', TUE, 'approved'))
    undo(); back()
    count(2)
  })

  it('round 14.3 cross-year Undo then grid Redo leaves the decision off the list', () => {
    other(); bid('LL'); show(); click(first(), 'approve')
    act(() => selectWar('y2027'))
    undo(); grid(); redo(); back()
    expect(getState().views.bane![TUE]!.main?.kind).toBe('absence')
    expect(lines()).toHaveLength(0)
  })

  it.each(['delete', 'refuse'])('round 14.4/7 %s just the middle of approved leave', op => {
    other(); cells.forEach(c => bid('LL', c.date)); show(); click(first(), 'approve'); grid()
    act(() => {
      if (op === 'delete') expect(clearCells([tue]).written).toBe(1)
      else setBidState('bane', TUE, 'refused')
    })
    back()
    expect(lines()).toHaveLength(0)
    for (const d of [MON, WED]) expect(getState().views.bane![d]!.main?.kind).toBe('absence')
    expect(reqs('bane', TUE).map(r => r.state)).toEqual(op === 'delete' ? [] : ['refused'])
  })

  it.each(['approve', 'refuse'])('round 14.5 undo grid change to %s after Back and another trip', choice => {
    other(); bid('LL'); show(); click(first(), choice); grid()
    act(() => {
      if (choice === 'approve') expect(clearCells([tue]).written).toBe(1)
      else move(TUE, 1)
    })
    back()
    expect(lines()).toHaveLength(choice === 'approve' ? 0 : 1)
    grid(); undo(); back()
    expect(lines()).toHaveLength(0)
    if (choice === 'refuse') expect(reqs('bane', TUE)[0].state).toBe('refused')
    else expect(getState().views.bane![TUE]!.main?.kind).toBe('absence')
  })

  it('round 14.6 both halves replaced together, first placed request outlined on Undo', () => {
    other(); show(); grid()
    const earliest = Date.now()
    act(() => {
      bid('*LL'); T(9); bid('LL', WED); T(10); bid('LL*'); T(11); bid('*OL')
      expect(placeApproved(cells.slice(1), 'LL').approved).toBe(2)
    })
    back()
    undo()
    expect(lines()).toHaveLength(3)
    expect(first().textContent).toContain('OL')
    expect(first().querySelector('.appr-placed')!.textContent).toContain('08:00')
    expect(ringed()).toEqual([first()])
    redo()
    expect(lines()).toHaveLength(0)
    for (const d of [TUE, WED]) expect(getState().views.bane![d]!.main?.kind).toBe('absence')
    expect(leaveInputAt('bane', TUE)?.lwAt).toBe(earliest)
  })

  it('round 14.8 a grid approval removes the restored outline', () => {
    other(); bid('LL'); show(); click(first(), 'approve'); undo()
    expect(ringed()).toEqual([first()])
    grid(); act(() => setBidState('bane', TUE, 'approved')); back()
    expect(ringed()).toEqual([])
    expect(lines()).toHaveLength(0)
  })
})
