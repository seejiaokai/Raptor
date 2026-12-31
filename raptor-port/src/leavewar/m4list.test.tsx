/* D4036, D4062, D4092, D4094. A real visit, with a clock we can advance between presses. */
import { Profiler, useLayoutEffect, useSyncExternalStore } from 'react'
import { act, cleanup, fireEvent, render as draw, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, writeInputs } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo, globalRedo, setUndoHooks, undoMark } from '../undo'
import { CmdRefused } from '../command'
import { globalUndoEngine, undoDecision } from '../ui/topstate'
import { commitInput, commitNewInput } from '../ui/inputedit'
import { toggleOilMode, oilModeOn } from '../ui/oilmode'
import { clearToast, toast as toastMessage, toastShowing } from '../ui/toast'
import { setOilUp } from './ui/lwnav'
import { openDates, setRequestWords, type ReqWordsPatch } from './state/store'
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
import { LeaveWarPage } from './LeaveWarPage'
import { isLwOnScreen } from './state/screen'
import { apprMode, setApprMode, subscribeLwNav } from './ui/lwnav'

/* THE PAGE JUST DRAWN HAS STOOD ITS SPLIT SECOND BEFORE THE FIRST PRESS (chat 666, 30 Dec 26; D4796 as read: the lines wait as Approvals itself is opened,
   and since that day they do). So every drawing here moves the day's clock on by it: what these tests ask comes after */
/* (2 s: a press is asked when it BEGAN, by the page's own clock, which runs on a few ms here while the day's stands) */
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

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] }); PEOPLE0 = JSON.stringify(PEOPLE) })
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
  /* (its list has stood its split second: D4798) */
  const feb = () => { press('m-2026-02'); tick() }
  const picked = (id: string) => expect(screen.getByTestId('appr-' + id).getAttribute('aria-pressed')).toBe('true')
  const back = () => press('back')
  const grid = () => click(linesOf('splice')[0]!, 'dates')
  const other = () => expect(setCell('splice', MON, 'LL')).toBe(true)
  const tick = () => vi.setSystemTime(Date.now() + 2000)
  const move = (date: string, delta: number) => expect(moveRecords([{ personId: 'bane', date, kind: 'request', id: reqs('bane', date)[0].id }], delta)).toBe('moved')
  function asOtherAdmin(body: () => void) {
    const session = SESSION, person = ME
    const other = sessionFor(signIn('ad2', 'a2'))
    setSession(other); setMe(other.pid)
    try { body() } finally { setSession(session); setMe(person) }
  }

  it('a period picked on Approvals does not force another layout pass over the hidden grid', () => {
    const phases: string[] = []
    render(<Profiler id="list" onRender={(_, phase) => phases.push(phase)}><ApprovalsPage shown /></Profiler>)
    phases.length = 0
    act(() => selectWar('y2027'))
    expect(phases).not.toContain('nested-update')
  })

  it('Grid wakes in the first visible layout after a period change on Approvals, without a scroll', () => {
    const frames: boolean[] = []
    function Observe() {
      const mode = useSyncExternalStore(subscribeLwNav, apprMode, apprMode)
      useLayoutEffect(() => {
        if (mode === 'off') frames.push(isLwOnScreen())
      }, [mode])
      return null
    }
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    try {
      setPage('leavewar')
      render(<><LeaveWarPage /><Observe /></>)
      act(() => setApprMode('page'))
      act(() => selectWar('y2027'))
      act(() => selectWar('y2026'))
      expect(isLwOnScreen()).toBe(false)
      frames.length = 0
      act(() => setApprMode('off'))
      expect(frames).toEqual([true])
    } finally { scroll.mockRestore() }
  })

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

  it.each([['of two sentences', 'Delete the refused LL (AM) first. Then this LL can be approved', '.'], ['of one', 'Mon 9 Feb is on a locked week — not changed', '']])('a reason %s ends as the day list and the bid windows end it (D4510)', (_what, why, stop) => {
    bid('LL')
    const door = absenceDoor()!
    setAbsenceDoor({ ...door, approveWhy: () => why })
    try { show(); click(first(), 'approve'); expect(within(first()).getByTestId('appr-why').textContent).toBe(why + stop) } finally { setAbsenceDoor(door) }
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
    undo(); tick(); grid(); redo(); back()   // (the other period's list has just come: its lines wait out the split second first, D4036)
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
    tick(); grid(); undo(); back()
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

  it.each(['one Save', 'group Save', 'Move', 'Inputs writer'])(
    'D4006 D4013 D4036: Undo across New Year opens the period of the request that now waits, outlined (%s)', via => {
      const start = '2026-12-31', end = '2027-01-01'
      bid('LL', start)
      setBidState('bane', start, 'refused')
      bid('OL', end)
      if (via === 'Move') move(end, -1)
      else if (via === 'Inputs writer') {
        expect(writeInputs(() => INPUTS.push({
          iid: 'over', person: 'bane', type: 'OL', date: 'Dec 31', endDate: 'Jan 1 2027', yr: 2026,
          allday: true, remarks: '', mod: '2026-07-15',
        }))).toBe(true)
      } else {
        const draft = { person: 'bane', type: 'OL', allday: true, half: '', start, end, sTime: '', eTime: '', remarks: '', sans: null, docIds: [] }
        expect(via === 'one Save' ? commitNewInput(draft) : commitInput(null, draft, ['bane', 'ammo'])).toBe(true)
      }
      expect(reqs('bane', start).some(r => r.state === 'refused')).toBe(false)
      expect(reqs('bane', end)).toHaveLength(0)
      show()
      expect(getState().period.id).toBe('y2026')
      undo()
      expect(reqs('bane', start)[0].state).toBe('refused')
      expect(reqs('bane', end)[0].state).toBe('pending')
      expect(apprMode()).toBe('page')
      expect(getState().period.id).toBe('y2027')
      expect(first().textContent).toContain('1 Jan')
      expect(ringed()).toEqual([first()])
    })

  it.each(['Delete', 'Inputs writer'])('D4006 D4013: Redo across New Year stays in the period of the request that waited (%s)', via => {
    const start = '2026-12-31', end = '2027-01-01'
    bid('LL', start)
    setBidState('bane', start, 'refused')
    bid('OL', end)
    if (via === 'Delete') {
      expect(clearCells([{ personId: 'bane', date: start }, { personId: 'bane', date: end }]).written).toBe(2)
    } else {
      expect(writeInputs(() => INPUTS.push({
        iid: 'over', person: 'bane', type: 'OL', date: 'Dec 31', endDate: 'Jan 1 2027', yr: 2026,
        allday: true, remarks: '', mod: '2026-07-15',
      }))).toBe(true)
    }
    show()
    undo()
    expect(getState().period.id).toBe('y2027')
    expect(reqs('bane', start)[0].state).toBe('refused')
    expect(reqs('bane', end)[0].state).toBe('pending')
    expect(lines()).toHaveLength(1)
    expect(ringed()).toEqual([first()])
    redo()
    expect(reqs('bane', end)).toHaveLength(0)
    expect(apprMode()).toBe('page')
    expect(getState().period.id).toBe('y2027')
    expect(lines()).toHaveLength(0)
    expect(ringed()).toHaveLength(0)
  })

  it('D4006 D4013: Redo removing only a refusal returns to its period without an outline', () => {
    bid('LL')
    setBidState('bane', TUE, 'refused')
    expect(clearCells([tue]).written).toBe(1)
    show()
    undo()
    expect(reqs('bane', TUE)[0].state).toBe('refused')
    act(() => selectWar('y2027'))
    expect(getState().period.id).toBe('y2027')
    redo()
    expect(getState().period.id).toBe('y2026')
    expect(apprMode()).toBe('page')
    expect(reqs('bane', TUE)).toHaveLength(0)
    expect(pendingCount()).toBe(0)
    expect(ringed()).toHaveLength(0)
  })

  it('D4013 D4036: Undo restoring only a refusal stays on Approvals without an outline', () => {
    bid('LL')
    setBidState('bane', TUE, 'refused')
    expect(clearCells([tue]).written).toBe(1)
    show()
    undo()
    expect(reqs('bane', TUE)[0].state).toBe('refused')
    expect(apprMode()).toBe('page')
    expect(pendingCount()).toBe(0)
    expect(ringed()).toHaveLength(0)
  })

  it('D4013 D4036: Undo restoring a refusal and a pending bid here stays and outlines the pending bid', () => {
    other()
    bid('LL')
    setBidState('bane', TUE, 'refused')
    bid('OL', WED)
    move(WED, -1)
    show()
    undo()
    expect(reqs('bane', TUE)[0].state).toBe('refused')
    expect(reqs('bane', WED)[0].state).toBe('pending')
    expect(apprMode()).toBe('page')
    expect(getState().period.id).toBe('y2026')
    expect(first().textContent).toContain('11 Feb')
    expect(ringed()).toEqual([first()])
  })

  describe('D4062 decisions on a stepped clock', () => {
    const by = (id: string) => screen.getByTestId('appr-' + id)
    const note = () => screen.queryByTestId('appr-note')
    const words = () => by('note-words').textContent
    const rewind = () => by('note-undo')
    const button = (i = 0, name = 'approve') => within(lines()[i]!).getByTestId('appr-' + name)
    const step = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
    const phone = (less = false) => vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('700px') || less && q.includes('reduced-motion'), addEventListener() {}, removeEventListener() {},
    }))
    const slides = vi.fn(() => ({ cancel: vi.fn() }))
    let original: typeof HTMLElement.prototype.animate
    beforeEach(() => {
      original = HTMLElement.prototype.animate
      slides.mockClear()
      HTMLElement.prototype.animate = function (this: HTMLElement, ...args) {
        if (this.matches('.appr-line, .appr-aline')) return Reflect.apply(slides, this, args)
        return { cancel: vi.fn() }
      } as typeof original
    })
    afterEach(() => {
      HTMLElement.prototype.animate = original
      vi.restoreAllMocks()
      vi.unstubAllGlobals()
      setOilUp(false)
      clearToast()
    })
    // Real lines, with the layout jsdom lacks. At the foot the browser clamps
    // the scroll, so the earlier lines move DOWN when the last one goes.
    function layout(foot = false) {
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        const rows = [...document.querySelectorAll('.appr-line, .appr-aline')]
        /* (a line's two buttons stand in it, and go with it) */
        const index = rows.indexOf(this.matches('.appr-ok, .appr-no') ? this.closest('.appr-line, .appr-aline')! : this)
        if (index < 0) return new DOMRect(0, 0, 400, this.matches('.appr-scroll') ? 800 : 0)
        const higher = rows.slice(0, index).filter(l => l.querySelector('.appr-why')).length
        return new DOMRect(0, (foot ? 700 - rows.length * 60 : 120) + index * 60 + higher * 20, 400, 60)
      })
    }
    function pair() {
      bid('LL'); T(9); bid('OL', WED); show()
    }
    const decide = () => { bid('LL'); show(); click(first(), 'approve') }

    /* 1 to 3: THE WAIT AFTER ONE LINE'S APPROVE OR REFUSE IS 0.35 s, FROM TAP TO TAP, SINCE D4891 (31 Dec 26: he wants to go one by one, fast). They asked 0.6 s, and of a
       mouse's double click a second: tapped at 599 ms, from 400 ms and at 999 ms, nothing was decided. The same is asked now inside the shorter wait. (0.19 s, for here the time of
       day alone is the test's and the page's own clock is real, so what the page took over the first tap counts too; to the millisecond: ui/apprstood.test.tsx, "one by one") */
    it.each(['approve', 'refuse', 'dates', 'clip'])('1 a second tap on the moved %s does nothing and leaves the original six seconds', name => {
      layout()
      bid('LL'); T(9); expect(setCell('bane', WED, 'OL', { docIds: ['d'] })).toBe(true)
      show()
      click(first(), 'approve')
      step(190)
      expect(fireEvent.click(button(0, name))).toBe(false)
      expect(apprMode()).toBe('page')
      expect(lines()).toHaveLength(1)
      step(5809)
      expect(words()).toBe("Approved Ranger's LL · Tue 10 Feb")
      step(1)
      expect(note()).toBeNull()
    })

    it('2 a finger held from 190 to 690 ms still cannot decide', () => {
      layout(); pair(); click(first(), 'approve'); step(190)
      fireEvent.pointerDown(button(), { pointerType: 'touch' })
      step(500)
      fireEvent.pointerUp(button())
      fireEvent.click(button(), { detail: 1 })
      expect(lines()).toHaveLength(1)
      fireEvent.pointerDown(button())
      fireEvent.click(button(), { detail: 1 })
      expect(lines()).toHaveLength(0)
    })

    it.each([[31, 190, 1], [31, 360, 0], [33, 700, 0], [0, 1001, 0]])('3 mouse double click %i px away at %i ms leaves %i', (dx, ms, n) => {
      layout(); pair()
      fireEvent.click(button(), { detail: 1, clientX: 101, clientY: 72 })
      step(ms)
      fireEvent.click(button(), { detail: 2, clientX: 101 + dx, clientY: 72 })
      expect(lines()).toHaveLength(n)
    })

    it.each(['approve', 'refuse'])('4 keyboard %s follows its column without scrolling, then All. Repeat never acts', name => {
      pair()
      const next = button(1, name)
      const focus = vi.spyOn(next, 'focus')
      button(0, name).focus()
      fireEvent.keyDown(button(0, name), { key: 'Enter' })
      fireEvent.click(button(0, name))
      expect(focus).toHaveBeenCalledWith({ preventScroll: true })
      expect(document.activeElement).toBe(next)
      expect(fireEvent.keyDown(next, { key: 'Enter' })).toBe(false)
      fireEvent.click(next)
      step(700)
      expect(fireEvent.keyDown(next, { key: 'Enter', repeat: true })).toBe(false)
      fireEvent.keyDown(next, { key: 'Enter' })
      fireEvent.click(next)
      expect(document.activeElement).toBe(by('all'))
    })

    it('4 keyboard on the last row goes back one. Only its focused button is guarded if still', () => {
      pair()
      button(1).focus()
      fireEvent.click(button(1))
      expect(document.activeElement).toBe(button())
      expect(fireEvent.click(button())).toBe(false)
      click(first(), 'refuse')
      expect(lines()).toHaveLength(0)
    })

    it('5 the previous line moving down at the foot is protected, no pointer focus transfer', () => {
      layout(true); pair()
      fireEvent.click(button(1), { detail: 1 })
      expect(document.activeElement).not.toBe(button())
      click(first(), 'refuse')
      expect(lines()).toHaveLength(1)
      expect(slides).toHaveBeenCalledWith([{ transform: 'translateY(-60px)' }, { transform: 'none' }], expect.objectContaining({ duration: 200 }))
    })

    it.each([true, false])('6 AM and PM twins, reduced motion %s', reduced => {
      phone(reduced); layout()
      bid('*LL'); T(9); bid('LL*'); show()
      click(first(), 'approve')
      expect(words()).toBe("Approved Ranger's LL (AM) · Tue 10 Feb")
      expect(slides).toHaveBeenCalledTimes(reduced ? 0 : 1)
      click(first(), 'refuse')
      expect(lines()).toHaveLength(1)
      step(600)
      click(first(), 'refuse')
      expect(words()).toBe("Refused Ranger's LL (PM) · Tue 10 Feb")
    })

    it('also since you last looked protects a withdrawn request’s moving dates', () => {
      openDates(MON, WED)
      show().unmount()
      T(9); signInAs('us', 'us'); bid('LL'); bid('OL', WED)
      T(10); expect(clearCells([tue]).written).toBe(1)
      T(11); saber(); layout(); show(); press('new')
      const dates = by('also-dates')
      click(first(), 'approve')
      fireEvent.click(dates)
      expect(apprMode()).toBe('page')
      step(600); fireEvent.click(dates)
      expect(apprMode()).toBe('bar')
    })

    it('7 a taller red reason protects lower lines', () => {
      layout(); pair()
      const door = absenceDoor()!
      setAbsenceDoor({ ...door, approveWhy: q => q.date === TUE ? 'Held' : null })
      try {
        click(first(), 'approve')
        expect(by('why').textContent).toBe('Held')
        click(lines()[1]!, 'refuse')
        expect(lines()).toHaveLength(2)
        expect(slides).toHaveBeenCalledTimes(1)
      } finally { setAbsenceDoor(door) }
    })

    it('7 an Approve that is refused takes the note of the decision before away (Q3 A; since D4891 the decision itself does)', () => {
      layout(); pair()
      const door = absenceDoor()!
      setAbsenceDoor({ ...door, approveWhy: q => q.date === WED ? 'Held' : null })
      try {
        click(first(), 'approve')
        expect(note()).toBeTruthy()
        step(700); click(first(), 'approve')
        expect([by('why').textContent, note(), lines().length]).toEqual(['Held', null, 1])
      } finally { setAbsenceDoor(door) }
    })

    it('8 Undo is protected both at the click and at the start of a long press', () => {
      decide()
      fireEvent.click(rewind())
      expect(lines()).toHaveLength(0)
      step(500); fireEvent.pointerDown(rewind()); step(400); fireEvent.click(rewind(), { detail: 1 })
      expect(lines()).toHaveLength(0)
      fireEvent.pointerDown(rewind()); fireEvent.click(rewind(), { detail: 1 })
      expect(lines()).toHaveLength(1)
    })
    /* THE OPPOSITE OF WHAT ITS FIRST HALF HELD (chat 666, 30 Dec 26; it read "9 the second tap after note Undo cannot decide even a stationary row", and a click
       on the line above, which had not moved, decided nothing). The lines' guard is no longer armed by what happened (here: "the note's Undo, so every line") but asked
       of each line: has it stood where it stands? The line the Undo brought back has not, and still decides nothing; the one above it did not move, and what did not
       move is his at once (D262; D4036: "a tap on a line that has just moved up is ignored"). The double tap on the note's Undo itself, whose second half falls on
       whatever line lies under the note, is refused at that spot: ui/apprstood.test.tsx, and "9 a browser double at the note Undo spot", below */
    it('9 after the note\'s Undo the line it brought back decides nothing at once; a stationary row is his', () => {
      pair(); click(lines()[1]!, 'refuse'); step(600); fireEvent.click(rewind())
      expect(note()).toBeNull()
      expect(ringed()).toEqual([lines()[1]])
      click(lines()[1]!, 'approve')
      expect(lines(), 'the line come back').toHaveLength(2)
      click(first(), 'approve')
      expect(lines(), 'the line above it, which did not move').toHaveLength(1)
    })

    it('9 a browser double at the note Undo spot is still refused just beyond the row guard', () => {
      decide(); step(700)
      const spot = { clientX: 220, clientY: 550 }
      fireEvent.click(rewind(), { detail: 1, ...spot })
      step(720)
      fireEvent.click(button(), { detail: 2, ...spot })
      expect(lines()).toHaveLength(1)
      step(300)
      fireEvent.click(button(), { detail: 2, ...spot })
      expect(lines()).toHaveLength(0)
    })

    it.each(['mouse', 'touch', 'Space'])('10 a %s press on the old Undo cannot take the replacement', kind => {
      pair(); click(lines()[1]!, 'refuse'); step(700)
      const old = rewind()
      if (kind === 'Space') { old.focus(); fireEvent.keyDown(old, { key: ' ' }) }
      else fireEvent.pointerDown(old, { pointerType: kind })
      // A separate press makes the replacement while the first remains down.
      if (kind !== 'Space') fireEvent.keyDown(button(), { key: 'Enter' })
      fireEvent.click(button(), { detail: kind === 'Space' ? 1 : 0 })
      expect(rewind()).not.toBe(old)
      step(700)
      if (kind === 'Space') fireEvent.keyUp(old, { key: ' ' })
      else {
        fireEvent.pointerUp(rewind(), { pointerType: kind })
        fireEvent.click(rewind(), { detail: 1 })
      }
      fireEvent.click(old)
      expect(lines()).toHaveLength(0)
      expect(words()).toContain('Approved')
    })

    /* (the read of 29 Dec 26: the press on Undo found the note gone, and refused the bid it lifted over) */
    it.each(['mouse', 'touch', 'Space'])('10 a %s press begun on Undo as the note goes decides nothing where it ends', kind => {
      pair(); click(lines()[1]!, 'refuse'); step(5900)
      const old = rewind(), under = button(0, 'refuse')
      if (kind === 'Space') { old.focus(); fireEvent.keyDown(old, { key: ' ' }) } else fireEvent.pointerDown(old, { pointerType: kind })
      step(200); expect(note()).toBeNull()
      if (kind !== 'Space') fireEvent.pointerUp(under, { pointerType: kind })
      fireEvent.click(under, { detail: kind === 'Space' ? 0 : 1 })
      expect([lines().length, note()]).toEqual([1, null])
      if (kind !== 'Space') fireEvent.pointerDown(under, { pointerType: kind })
      fireEvent.click(under, { detail: 1 })
      expect(lines(), 'a press of its own').toHaveLength(0)
    })

    it('11 two quick decisions on unmoved lines replace the note and restart both clocks', () => {
      layout(); pair(); click(lines()[1]!, 'refuse'); step(350); click(first(), 'approve')
      expect(words()).toBe("Approved Ranger's LL · Tue 10 Feb")
      step(300); fireEvent.click(rewind())
      expect(lines()).toHaveLength(0)
      step(5400); expect(note()).toBeTruthy()
      step(300); expect(note()).toBeNull()
    })

    it('12 even an intervening change reversed in the same turn retires the note for good', () => {
      decide(); expect(note()).toBeTruthy()
      act(() => { other(); expect(globalUndo().ok).toBe(true) })
      expect(note()).toBeNull()
      expect(lines()).toHaveLength(0)
    })

    it.each(['match', 'stale', 'ordinary'])('12 OIL Earn armed at the boundary, %s Undo', mode => {
      bid('LL'); show(); click(first(), 'approve')
      const seq = undoMark()
      if (mode === 'stale') act(other)
      expect(toggleOilMode(1)).toBe(true)
      try {
        if (mode === 'ordinary') act(() => globalUndoEngine().undo())
        else act(() => undoDecision(seq))
        expect(oilModeOn(1)).toBe(mode !== 'ordinary')
        expect(lines()).toHaveLength(mode === 'match' ? 1 : 0)
        expect(linesOf('splice')).toHaveLength(mode === 'stale' ? 1 : 0)
      } finally { if (oilModeOn(1)) toggleOilMode(1) }
    })

    it.each(['top', 'note'])('13 overlapping Undo presses, %s finishes first', which => {
      pair(); click(lines()[1]!, 'refuse'); click(first(), 'approve'); step(700)
      const down = rewind()
      const top = globalUndoEngine().undo
      fireEvent.pointerDown(down)
      if (which === 'top') act(top)
      fireEvent.click(down)
      if (which === 'note') act(top)
      expect(lines()).toHaveLength(which === 'top' ? 1 : 2)
      expect(first().textContent).toContain('10 Feb')
    })

    it('14 refusal is said once and retires the note before another try', () => {
      decide(); step(700)
      const say = vi.fn()
      HOOKS.toast = say
      setUndoHooks({ stuck: () => 'Cannot undo this change.' })
      try {
        fireEvent.click(rewind())
        expect(note()).toBeNull()
        expect(say).toHaveBeenCalledTimes(1)
        expect(say.mock.calls[0]![0]).toContain('Cannot undo this change.')
        expect(lines()).toHaveLength(0)
      } finally { installGlobalUndo() }
    })
    it('15 a passing note and a decision take each other down', () => {
      toastMessage('Before', '')
      const previous = document.getElementById('toastEl')!
      decide()
      expect(words()).toContain('Approved')
      expect(toastShowing()).toBeNull()
      // A fading box over the new Undo still shows for another 220 ms.
      expect(previous.isConnected && previous.style.transition.includes('opacity')).toBe(false)
      act(() => toastMessage('After', ''))
      expect(note()).toBeNull()
      expect(toastShowing()?.msg).toBe('After')
    })

    it('16 the restored line just under the Undid note is brought clear', () => {
      decide(); step(700)
      const scroll = vi.fn()
      vi.stubGlobal('innerHeight', 800)
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        if (this.matches('.appr-line')) { this.scrollIntoView = scroll; return new DOMRect(0, 712, 400, 60) }
        if (this.id === 'toastEl') return new DOMRect(0, 730, 400, 44)
        return new DOMRect(0, 0, 400, this.matches('.appr-scroll') ? 800 : 0)
      })
      fireEvent.click(rewind())
      expect(toastShowing()?.msg).toContain('Undid')
      expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ block: 'center' }))
    })

    it('17 a blocked press on the only row leaves the reason, no note or slide (guard)', () => {
      layout(); bid('LL'); show()
      const door = absenceDoor()!
      setAbsenceDoor({ ...door, approveWhy: () => 'Held' })
      try {
        click(first(), 'approve')
        expect(by('why').textContent).toBe('Held')
        expect(note()).toBeNull()
        expect(slides).not.toHaveBeenCalled()
      } finally { setAbsenceDoor(door) }
    })
    it('18 a command rolled back leaves no note and no bell line (guard)', () => {
      bid('LL'); show()
      const before = NOTICES.slice()
      const door = absenceDoor()!
      let ran = false
      setAbsenceDoor({ ...door, approve: q => {
        door.approve(q)
        ran = true
        throw new CmdRefused('Stop after the write')
      } })
      try {
        click(first(), 'approve')
        expect(ran).toBe(true)
        expect(lines()).toHaveLength(1)
        expect(NOTICES).toEqual(before)
        expect(note()).toBeNull()
      } finally { setAbsenceDoor(door) }
    })

    it.each([false, true])('19 bulk note from outcomes, partial %s. Undo restores just the successes', partial => {
      other(); bid('LL'); bid('OL', WED)
      const door = absenceDoor()!
      if (partial) setAbsenceDoor({ ...door, approveWhy: q => q.date === TUE ? 'Held' : null })
      try {
        show(); press('approve-all'); step(600); press('approve-all')
        expect(words()).toBe(partial ? 'Approved 2 of 3 bids' : 'Approved 3 bids')
        if (partial) expect(by('why').textContent).toBe('Held')
        step(600); fireEvent.click(rewind())
        count(3)
        if (partial) expect(by('why').textContent).toBe('Held')
      } finally { setAbsenceDoor(door) }
    })

    it('20 a double tap and a hold begun inside 600 ms only arm Approve all', () => {
      pair(); press('approve-all'); press('approve-all')
      expect(bulk().textContent).toContain('tap again')
      step(450); fireEvent.pointerDown(bulk()); step(400); fireEvent.click(bulk(), { detail: 1 })
      expect(lines()).toHaveLength(2)
      fireEvent.pointerDown(bulk()); fireEvent.click(bulk(), { detail: 1 })
      expect(lines()).toHaveLength(0)
    })

    it.each([
      ['a remark changes', { remarks: 'Different reason' }],
      ['a document changes', { docIds: ['new-paper'] }],
      ['a remark and document change', { remarks: 'Different reason', docIds: ['new-paper'] }],
      ['the till choice changes', { till: false }],
      ['a remark changes and changes back', { remarks: 'Different reason' }],
    ] satisfies [string, ReqWordsPatch][])('D1420 D4062: after %s, Approve all asks for both presses again', (change, patch) => {
      pair()
      press('approve-all')
      expect(bulk().textContent).toContain('tap again')
      const id = reqs('bane', TUE)[0].id
      act(() => asOtherAdmin(() => {
        expect(setRequestWords('bane', TUE, id, patch)).toBe(true)
        expect(reqs('bane', TUE)[0]).toMatchObject(patch)
        if (change === 'a remark changes and changes back') {
          expect(setRequestWords('bane', TUE, id, { remarks: '' })).toBe(true)
          expect(reqs('bane', TUE)[0].remarks).toBeUndefined()
        }
      }))
      if ('docIds' in patch) expect(within(first()).getByTestId('appr-clip')).toBeTruthy()
      step(1500)
      press('approve-all')
      expect(pendingCount()).toBe(2)
      expect(bulk().textContent).toContain('tap again')
      step(650)
      press('approve-all')
      expect(pendingCount()).toBe(0)
    })

    /* (a press and its click at one place, as a browser's are) */
    function bulkClick(detail: number, dx = 0, hold = 0) {
      const spot = { clientX: 220 + dx, clientY: 110 }
      fireEvent.pointerDown(bulk(), { pointerId: 1, ...spot })
      if (hold) step(hold)
      fireEvent.pointerUp(bulk(), { pointerId: 1, ...spot })
      fireEvent.click(bulk(), { detail, ...spot })
    }

    it('D4062: a click the browser counts as a double never confirms Approve all', () => {
      pair(); bulkClick(1); step(650); bulkClick(2)
      expect(pendingCount()).toBe(2)
      expect(bulk().textContent).toContain('tap again')
    })

    it('D4062: four clicks 450 ms apart only arm Approve all', () => {
      pair(); bulkClick(1)
      for (const detail of [2, 3, 4]) {
        step(450); bulkClick(detail)
        expect(pendingCount()).toBe(2)
      }
    })

    it('D4062: a fresh click at 650 ms confirms Approve all', () => {
      pair(); bulkClick(1); step(650); bulkClick(1)
      expect(pendingCount()).toBe(0)
    })

    it('D4062: a press from 400 to 900 ms cannot confirm Approve all', () => {
      pair(); bulkClick(1); step(400); bulkClick(1, 0, 500)
      expect(pendingCount()).toBe(2)
    })

    it('D4062: a second click 33 px away after the guard confirms Approve all', () => {
      pair(); bulkClick(1); step(650); bulkClick(2, 33)
      expect(pendingCount()).toBe(0)
    })

    it('21 Back protects every line without a slide', () => {
      layout(); other(); bid('LL'); show(); grid(); back()
      click(first(), 'refuse')
      expect(lines()).toHaveLength(1)
      expect(apprMode()).toBe('page')
      expect(slides).not.toHaveBeenCalled()
      step(600); click(first(), 'refuse')
      expect(lines()).toHaveLength(0)
    })
    it.each(['another control', 'period', 'person', 'grid', 'leave', 'OIL', 'window'])('the note survives a scroll, goes on %s', async why => {
      other(); bid('LL'); show(); click(first(), 'approve')
      fireEvent.scroll(window)
      expect(words()).toContain('Approved')
      if (why === 'another control') press('all')
      if (why === 'period') act(() => selectWar('y2027'))
      if (why === 'person') act(() => signInAs('ad2', 'a2'))
      if (why === 'grid') grid()
      if (why === 'leave') act(() => setApprMode('off'))
      if (why === 'OIL') act(() => setOilUp(true))
      if (why === 'window') {
        const win = document.createElement('div')
        win.setAttribute('role', 'dialog')
        await act(async () => { document.body.append(win) })
        win.remove()
      }
      expect(note()).toBeNull()
    })

    it('an outside deletion, Undo and Redo measure before redraw. A filter and a hidden page do not slide', () => {
      layout(); pair()
      act(() => setBidState('bane', TUE, 'refused'))
      expect(slides).toHaveBeenCalledTimes(1)
      undo()
      expect(slides).toHaveBeenCalledTimes(2)
      redo()
      expect(slides).toHaveBeenCalledTimes(3)
      feb(); press('all'); step(700)
      click(first(), 'dates')
      act(other)
      back()
      expect(slides).toHaveBeenCalledTimes(3)
    })

    const june = '2026-06-10'
    const chip = () => screen.queryByTestId('appr-m-2026-06')
    const dim = () => expect(chip()?.classList.contains('dim')).toBe(true)
    function juneVisit() {
      phone(); other(); bid('LL', june); show(); picked('all')
      expect(chip()?.classList.contains('dim')).toBe(false)
    }
    it.each(['decision', 'withdrawal', 'another admin', 'Undo', 'grid decision'])('D4091 All, June emptied by %s keeps its chip', via => {
      juneVisit()
      const withdraw = () => expect(setCell('bane', june, '')).toBe(true)
      if (via === 'decision') click(first(), 'refuse')
      if (via === 'withdrawal') act(withdraw)
      if (via === 'another admin') act(() => asOtherAdmin(withdraw))
      if (via === 'Undo') undo()
      if (via === 'grid decision') { grid(); act(() => setBidState('bane', june, 'approved')); back() }
      picked('all'); dim()
      if (via === 'Undo') redo()
      else if (via !== 'another admin') undo()
      else act(() => bid('LL', june))
      expect(chip()?.classList.contains('dim')).toBe(false)
    })
    /* THE OPPOSITE OF WHAT ITS FIRST CASE HELD (chat 666, 30 Dec 26; the list began with 'All': "keep June until All", All being lit already, and pressing it let
       June's dimmed button go). His D4091: the button stays "until a request returns, he changes the filter, dates or period, or he leaves Approvals". The lit chip
       pressed again changes no filter, and now leaves the list as it is (the plan's check and three readers) */
    it('D4091 look-only Back and cancelled dates keep June; and so does All, lit already, pressed again', () => {
      juneVisit(); click(first(), 'approve'); dim()
      grid(); back(); dim(); step(600)
      press('pick'); fireEvent.keyDown(document, { key: 'Escape' }); dim()
      press('all'); dim()
    })
    it.each(['New', 'February', 'completed dates', 'automatic All', 'period', 'leave'])('D4091 look-only Back and cancelled dates keep June until %s', via => {
      juneVisit(); click(first(), 'approve'); dim()
      grid(); back(); dim(); step(600)
      press('pick'); fireEvent.keyDown(document, { key: 'Escape' }); dim()
      if (via === 'New') press('new')
      if (via === 'February') feb()
      if (via === 'completed dates') {
        press('pick')
        const days = () => by('range-grid').querySelectorAll('button:not([disabled])')
        fireEvent.click(days()[0]!); dim(); fireEvent.click(days()[2]!)
      }
      /* (chat 666, 30 Dec 26: the calendar has just gone, by Escape, and every line moved by its height; a line's dates pressed in that split second is
         ignored, as after anything that moves the lines (D4036; apprmotion.ts). This pressed them in the same instant: it waits the split second first) */
      if (via === 'automatic All') { step(600); grid(); act(() => bid('OL', WED)); back(); picked('all') }
      if (via === 'period') { act(() => selectWar('y2027')); act(() => selectWar('y2026')) }
      if (via === 'leave') { cleanup(); show() }
      expect(chip()).toBeNull()
    })

    it.each([false, true])('D4096 empty period with two other links, after last decision %s', last => {
      expect(loadWars([26, 27, 28].map(y => makeWar('y' + y, 'JAN - DEC ' + y, '20' + y + '-01-01', '20' + y + '-12-31')), 'y28')).toBe(true)
      bid('LL', '2028-02-10'); bid('OL', '2028-02-13')
      selectWar('y27'); bid('LL', '2027-02-10')
      selectWar('y26')
      if (last) bid('LL')
      show()
      if (last) click(first(), 'approve')
      expect(by('empty').textContent).toBe('Nothing pending in JAN - DEC 26.')
      expect(screen.getAllByTestId('appr-elsewhere').map(e => e.textContent)).toEqual(['+1 pending in JAN - DEC 27 ›', '+2 pending in JAN - DEC 28 ›'])
    })
    it('D4096 nothing anywhere and empty filter keep their own words (guard)', () => {
      show()
      expect(by('empty').textContent).toBe('Nothing waiting for a decision.')
      act(other); press('m-2026-01')
      expect(screen.getByText('Nothing here for these dates.')).toBeTruthy()
    })
  })

  it('round 14.8 a grid approval removes the restored outline', () => {
    other(); bid('LL'); show(); click(first(), 'approve'); undo()
    expect(ringed()).toEqual([first()])
    grid(); act(() => setBidState('bane', TUE, 'approved')); back()
    expect(ringed()).toEqual([])
    expect(lines()).toHaveLength(0)
  })
})
