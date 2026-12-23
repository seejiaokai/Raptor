/* THE BALANCES TAB AND PAGE, THE GRADES WINDOW AND THE LOCK (the overhaul's M5a, job 3 — D1482–D1488, D1486, D1242, D1255,
   D1254; the build spec §2.2, §2.3; the scenario designer's ★17 and ★20). Saber (`stiff`) is the admin, Ranger (`bane`) a
   member. */
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../../engine/hooks'
import { PEOPLE, indexCallsigns } from '../../engine/people'
import { INPUTS } from '../../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession } from '../../state/store'
import { accountsLoad, signIn, sessionFor } from '../../state/accounts'
import { installGlobalUndo } from '../../state/undo-wire'
import { globalUndo, globalRedo } from '../../undo'
import { _resetTimeline } from '../../undo/timeline'
import { NOTICES } from '../../state/notices'
import { noticeSeenLoad } from '../../state/noticeseen'
import {
  balancesLocked, getState, gradeOf, gradeDaysNow, gradeHolders, initStore as lwInitStore, leaveFiguresOf, liveGrades,
  lwHistInit, setBalanceLock, setPeople, setPersonGrade, setTypedBalance,
} from '../state/store'
import { BAL_KINDS } from '../engine/leaveyear'
import { memoryBackend } from '../state/storage'
import { setMemberTodayForTests } from '../engine'
import { projectPeople } from '../state/raptorRoster'
import { wireLeaveWarSync } from '../sync'
import { BalancesPage, FigBox } from './BalancesPage'
import { BLOCKED, figWords, saveTypedFigure } from './balancefigs'
import { deleteAsk } from './gradeswords'
import { Topbar } from './Chrome'
import { forgetBal, lwPage, setApprMode, setBalancesUp, takeLwAsk } from './lwnav'
import { readFileSync } from 'node:fs'
import { GEAR_INNER, TICKET_INNER } from '../../ui/glyphs'
import { drawnAs } from '../../testing/drawn'

/* the pinch's set-up, read by the heading tests (D1504): the real helper otherwise */
let lastPinch: any = null
vi.mock('../../ui/pinchzoom', async orig => {
  const real: any = await orig()
  return { ...real, wirePinch: (o: any) => { lastPinch = o; return real.wirePinch(o) } }
})

const mem: Record<string, string> = {}
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast
const today = (day = 15) => `2026-07-${String(day).padStart(2, '0')}`
const T = (h: number, day = 15) => { vi.setSystemTime(new Date(2026, 6, day, h, 0, 0)); setMemberTodayForTests(today(day)) }
const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const saber = () => signInAs('ad', 'a')
const ranger = () => signInAs('us', 'us')
const lve = (pid: string) => leaveFiguresOf(pid).kinds.LVE
const box = (id: string) => screen.getByTestId(id) as HTMLInputElement
/* type into a box the way a person does: a change, then leaving it (or Enter) */
const typeIn = (id: string, v: string) => { const b = box(id); fireEvent.focus(b); fireEvent.change(b, { target: { value: v } }); return b }

/* TAB, AS A BROWSER TAKES THE STEP: the key goes down; nobody kept it, so the next stop is found and the keys move to it, the box left behind
   saving on the way (its blur) */
const tabFrom = (b: HTMLElement): HTMLElement => {
  expect(fireEvent.keyDown(b, { key: 'Tab' }), 'the page leaves Tab to the browser').toBe(true)
  const stops = [...document.querySelectorAll<HTMLElement>('button, input')].filter(n => !(n as HTMLButtonElement).disabled && n.tabIndex >= 0)
  const next = stops[stops.indexOf(b) + 1]!
  act(() => { next.focus() })
  return next
}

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
  setApprMode('off'); setBalancesUp(false); takeLwAsk()
  saber()
  /* Ranger's figures typed as 0, every kind, before each test, so the boxes these tests type in show the 0 they were written
     against — a balance never typed stands empty and reads "Not typed" (D2746), tested on Saber's row, never typed, in
     '[LW-POSTIN-BALANCE]' below. Typed outside the test's own Undo list. */
  for (const k of BAL_KINDS) setTypedBalance('bane', k, 0, k === 'LVE' ? 0 : undefined)
  _resetTimeline(); lwHistInit(); installGlobalUndo()
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); resetSession(null); setMemberTodayForTests('2000-01-01'); setBalancesUp(false); setApprMode('off'); forgetBal() })

describe('the tab row (D1254, D1483)', () => {
  const tabs = () => [...document.querySelectorAll('[role="tab"]')].map(t => t.querySelector('.intab-t')!.textContent)
  it('an admin: Grid · Approvals · Balances · OIL, ⚙ at the right end', () => {
    const { container } = render(<Topbar />)
    expect(tabs()).toEqual(['Grid', 'Approvals', 'Balances', 'OIL'])
    const row = container.querySelector('.topbar')!
    expect(row.lastElementChild!.getAttribute('data-testid')).toBe('settings-open')
    /* the OIL tab wears OIL's own mark, the ticket, so a clock means History only (owner D1700, D1704, 5 Nov 26); the gear
       is the app's one gear, the same drawing as everywhere (D1509) */
    expect(drawnAs(screen.getByTestId('oil-tracker').querySelector('svg'), TICKET_INNER), 'OIL’s ticket').toBe(true)
    expect(drawnAs(screen.getByTestId('settings-open').querySelector('svg'), GEAR_INNER), 'the one gear').toBe(true)
  })
  it('a member: Grid · Balances · OIL — Balances stays for him (D1242)', () => {
    ranger()
    render(<Topbar />)
    expect(tabs()).toEqual(['Grid', 'Balances', 'OIL'])
    expect(screen.queryByTestId('settings-open')).toBeNull()
  })
  it('Balances takes the grid card\'s place and reads as chosen; Approvals and Grid take it down again', () => {
    render(<Topbar />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    expect(lwPage()).toBe('balances')
    expect(screen.getByTestId('lw-tab-balances').getAttribute('aria-selected')).toBe('true')
    expect(screen.getByTestId('lw-tab-grid').getAttribute('aria-selected')).toBe('false')
    fireEvent.click(screen.getByTestId('lw-tab-approvals'))
    expect(lwPage()).toBe('approvals')
    expect(screen.getByTestId('lw-tab-balances').getAttribute('aria-selected')).toBe('false')
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    fireEvent.click(screen.getByTestId('lw-tab-grid'))
    expect(lwPage()).toBe('grid')
  })
  it('a member keeps Balances: the guard that takes Approvals off him leaves it up', () => {
    ranger()
    render(<Topbar />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    expect(lwPage()).toBe('balances')
  })
  it('the Balances tab wears round 19\'s bars, which a narrow iPhone drops (the stylesheet — not measurable in jsdom)', () => {
    render(<Topbar />)
    expect(screen.getByTestId('lw-tab-balances').querySelector('svg.btnglyph')).toBeTruthy()
  })
})

describe('the page for an admin (D1482)', () => {
  it('lists the grid\'s people with every box; figures from the one engine, halves .5', () => {
    render(<BalancesPage />)
    const L = lve('bane')
    expect(box('bal-LVE-bane').value).toBe(figWords(L.app))
    expect(box('bal-cf-bane').value).toBe(figWords(L.cf))
    expect(screen.getByTestId('bal-war-bane').textContent).toBe(figWords(L.war))
    expect(box('bal-LVE-stiff')).toBeTruthy()
    for (const k of ['CCL', 'FCL', 'PL', 'EL', 'CL']) expect(box(`bal-${k}-bane`)).toBeTruthy()
    expect(screen.getByTestId('bal-grades')).toBeTruthy()
    expect(screen.getByTestId('bal-lock').getAttribute('aria-checked')).toBe('false')
  })
  it('a typed App bal saves on leaving the box, never on each key; War bal follows', () => {
    render(<BalancesPage />)
    const b = typeIn('bal-LVE-bane', '20')
    expect(lve('bane').app).not.toBe(20)
    fireEvent.blur(b)
    expect(lve('bane').app).toBe(20)
    expect(screen.getByTestId('bal-war-bane').textContent).toBe(figWords(lve('bane').war))
  })
  it('Enter saves; Escape puts the old figure back and saves nothing', () => {
    render(<BalancesPage />)
    const was = lve('bane').app
    const b = typeIn('bal-CCL-bane', '4')
    fireEvent.keyDown(b, { key: 'Enter' })
    expect(leaveFiguresOf('bane').kinds.CCL.app).toBe(4)
    typeIn('bal-LVE-bane', '33')
    fireEvent.keyDown(box('bal-LVE-bane'), { key: 'Escape' })
    expect(box('bal-LVE-bane').value).toBe(figWords(was))
    fireEvent.blur(box('bal-LVE-bane'))
    expect(lve('bane').app).toBe(was)
  })
  /* [LW-BAL-TAB-NEXT] (the re-walk of 17 Nov 26 read the keys on the Balances tab button after a figure and Tab): the save draws the row
     again, and the box the keys go to is still the same box */
  it('a figure typed, then Tab: it saves, and the keys are in the next box, ready to type in; and so along the row', () => {
    render(<BalancesPage />)
    for (const [from, to, n] of [['LVE', 'cf', '20'], ['CCL', 'FCL', '7'], ['FCL', 'PL', '3'], ['PL', 'EL', '2']]) {
      const b = box(`bal-${from}-bane`)
      act(() => { b.focus() })
      fireEvent.change(b, { target: { value: n } })
      const next = tabFrom(b)
      expect(next.dataset.testid, 'the next stop').toBe(`bal-${to}-bane`)
      expect([document.activeElement === next, next.isConnected, box(`bal-${to}-bane`) === next], 'the keys are in it, and it is the box on the page').toEqual([true, true, true])
      expect(box(`bal-${from}-bane`).value, 'the figure is saved').toBe(n)
      fireEvent.change(next, { target: { value: '1' } })
      expect(box(`bal-${to}-bane`).value, 'and it takes what he types').toBe('1')
      fireEvent.keyDown(next, { key: 'Escape' })
    }
  })
  it('a correction of only "incl. carried fwd" writes the whole row afresh, App bal as it shows (narrow read 2)', () => {
    render(<BalancesPage />)
    fireEvent.blur(typeIn('bal-LVE-bane', '17'))
    fireEvent.blur(typeIn('bal-cf-bane', '3'))
    expect(lve('bane')).toMatchObject({ app: 17, cf: 3 })
    /* WAS refused "Carried forward is from 0 to 17", the 3 kept. The spec §1.1 CLAMPS it to 0 … the figure (walker D's
       FAIL 7, 29 Oct 26): 30 beside an App bal of 17 saves 17, no refusal, and the box shows it */
    fireEvent.blur(typeIn('bal-cf-bane', '30'))
    expect(screen.queryByTestId('bal-cf-bane-err')).toBeNull()
    expect(lve('bane')).toMatchObject({ app: 17, cf: 17 })
    expect(box('bal-cf-bane').value).toBe('17')
  })
  it('below zero is typed with either minus; a half saves; anything else is refused in the store\'s words (★20, reading 10)', () => {
    render(<BalancesPage />)
    fireEvent.blur(typeIn('bal-LVE-bane', '-2'))
    expect(lve('bane').app).toBe(-2)
    expect(box('bal-LVE-bane').value).toBe('−2')
    fireEvent.blur(typeIn('bal-LVE-bane', '−3'))
    expect(lve('bane').app).toBe(-3)
    fireEvent.blur(typeIn('bal-LVE-bane', '2.5'))
    expect(lve('bane').app).toBe(2.5)
    fireEvent.blur(typeIn('bal-LVE-bane', '17.3'))
    expect(screen.getByTestId('bal-LVE-bane-err').textContent).toBe('Type a whole number or a half, like 17 or 17.5')
    fireEvent.blur(typeIn('bal-LVE-bane', 'ten'))
    expect(screen.getByTestId('bal-LVE-bane-err').textContent).toBe('Type a whole number or a half, like 17 or 17.5')
    expect(lve('bane').app).toBe(2.5)
    expect(box('bal-LVE-bane').getAttribute('inputmode')).toBe('text')
  })
  it('one Undo takes a typed figure back, Redo brings it again', () => {
    render(<BalancesPage />)
    const was = lve('bane').app
    fireEvent.blur(typeIn('bal-LVE-bane', '21'))
    act(() => { globalUndo() })
    expect(lve('bane').app).toBe(was)
    expect(box('bal-LVE-bane').value).toBe(figWords(was))
    act(() => { globalRedo() })
    expect(lve('bane').app).toBe(21)
  })
})

describe('a figure typed in one man\'s box saves to that man (★17)', () => {
  it('leaving by a tap on another name: his figure saved, the other man\'s window asked for', () => {
    render(<BalancesPage />)
    const b = typeIn('bal-LVE-bane', '16')
    fireEvent.blur(b)
    fireEvent.click(screen.getByTestId('bal-name-stiff'))
    expect(lve('bane').app).toBe(16)
    expect(lve('stiff').app).not.toBe(16)
    expect(takeLwAsk()).toEqual({ kind: 'person', id: 'stiff' })
  })
  it('leaving by Days taken, with no blur the browser would raise: the box taken off the screen still saves his', () => {
    render(<BalancesPage />)
    typeIn('bal-LVE-bane', '14')
    fireEvent.click(screen.getByTestId('bal-view-taken'))
    expect(lve('bane').app).toBe(14)
    expect(screen.queryByTestId('bal-LVE-bane')).toBeNull()
  })
  it('leaving by Lock and by Grades…: his figure saved first', () => {
    render(<BalancesPage />)
    fireEvent.blur(typeIn('bal-LVE-bane', '13'))
    fireEvent.click(screen.getByTestId('bal-lock'))
    expect(lve('bane').app).toBe(13)
    fireEvent.blur(typeIn('bal-CCL-bane', '2'))
    fireEvent.click(screen.getByTestId('bal-grades'))
    expect(leaveFiguresOf('bane').kinds.CCL.app).toBe(2)
  })
})

describe('the page for a member (D1242, D1487)', () => {
  it('unlocked: his own row in boxes, everyone else\'s read only; no Grades, no lock; his grade as words', () => {
    act(() => { setPersonGrade('bane', 'sp') })
    ranger()
    render(<BalancesPage />)
    expect(box('bal-LVE-bane')).toBeTruthy()
    expect(screen.queryByTestId('bal-LVE-stiff')).toBeNull()
    expect(within(screen.getByTestId('bal-row-stiff')).queryAllByRole('textbox')).toHaveLength(0)
    expect(screen.queryByTestId('bal-grades')).toBeNull()
    expect(screen.queryByTestId('bal-lock')).toBeNull()
    expect(screen.queryByTestId('bal-grade-bane')).toBeNull()
    expect(screen.getByTestId('bal-row-bane').textContent).toContain('Senior pilot+36')
    fireEvent.blur(typeIn('bal-LVE-bane', '19'))
    expect(lve('bane').app).toBe(19)
  })
  it('locked: everything read only, "Locked by admin" with the padlock', () => {
    act(() => { setBalanceLock(true) })
    ranger()
    render(<BalancesPage />)
    expect(screen.queryByTestId('bal-LVE-bane')).toBeNull()
    expect(screen.getByTestId('bal-locked').textContent).toBe('Locked by admin')
    expect(screen.getByTestId('bal-locked').querySelector('svg')).toBeTruthy()
  })
  it('the lock landing while his box holds a figure: not saved, and he is told why (B6) — "Blocked:", the grey note (D1667, D1668)', () => {
    const said: string[] = []
    const kinds: unknown[] = []
    HOOKS.toast = (m: string, k?: unknown) => { said.push(m); kinds.push(k) }
    ranger()
    render(<BalancesPage />)
    const was = lve('bane').app
    typeIn('bal-LVE-bane', '30')
    act(() => { saber(); setBalanceLock(true); ranger() })
    expect(lve('bane').app).toBe(was)
    expect(said.join(' ')).toMatch(/^Blocked: .+\. Locked by admin\.$/)
    expect(kinds, 'the grey refusal note, not an amber one').toEqual(['blocked'])
  })
})

describe('a change the store refused reads "Blocked" in the grey note; every other refusal keeps the red tag (D1668)', () => {
  it('the store said no: "Blocked", the red "no entry" sign before it, the grey face', () => {
    render(<FigBox value={5} label="a figure" testid="fb" save={() => BLOCKED} />)
    fireEvent.blur(typeIn('fb', '6'))
    const tag = screen.getByTestId('fb-err')
    expect(tag.className).toBe('bp-err bp-blocked')
    expect(tag.querySelector('.bk-sign')?.getAttribute('aria-hidden')).toBe('true')
    expect(tag.querySelector('b')?.textContent).toBe('Blocked')
    expect(tag.textContent, "never 'Not saved', the failed-save band's words alone (D1667)").toBe('Blocked')
    expect(tag.getAttribute('role')).toBe('alert')
  })
  it('a figure it cannot take: the red tag, its words, no sign', () => {
    render(<FigBox value={5} label="a figure" testid="fb" save={() => 'Type a whole number or a half, like 17 or 17.5'} />)
    fireEvent.blur(typeIn('fb', '6'))
    const tag = screen.getByTestId('fb-err')
    expect(tag.className).toBe('bp-err')
    expect(tag.querySelector('.bk-sign')).toBeNull()
    expect(tag.textContent).toBe('Type a whole number or a half, like 17 or 17.5')
  })
  it("the stylesheet: the blocked tag is the grey note, hung from the box's left edge, never the red box", () => {
    const css = readFileSync('src/leavewar/ui/balances.css', 'utf8')
    const rule = /\.bp-err\.bp-blocked \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(rule).toContain('background: var(--panel-2')
    expect(rule).toContain('border-color: var(--edge-2')
    expect(rule).toContain('left: 0; right: auto')
    expect(rule).not.toMatch(/#2a1215|#FF7A84/i)
  })
})

describe('Days taken (D1484, reading 20)', () => {
  it('heads with the View period\'s own name, a column a kind, a dash for none', () => {
    render(<BalancesPage />)
    fireEvent.click(screen.getByTestId('bal-view-taken'))
    expect(screen.getByTestId('bal-taken-head').textContent).toBe(`DAYS TAKEN IN ${getState().period.name}`)
    for (const k of ['LL', 'OL', 'OIL', 'CCL', 'FCL', 'PL', 'EL', 'CL', 'MED', 'CSE', 'OD']) expect(screen.getByTestId(`bal-taken-${k}-bane`)).toBeTruthy()
    expect(screen.getByTestId('bal-taken-CL-bane').textContent).toBe('–')
    /* the bar stays the same in both views (D1484) */
    expect(screen.getByTestId('bal-grades')).toBeTruthy()
  })
})

describe('OIL is read only; a name opens his window (D1255, reading 23)', () => {
  /* since D1503 (his look at M5b, 29 Oct 26) the page stays up under the tracker, so its ✕ comes back to it */
  it('"0 ›" asks for his OIL tracker over the page, which stays up; a name asks for his person window', () => {
    setBalancesUp(true)
    render(<BalancesPage />)
    fireEvent.click(screen.getByTestId('bal-oil-bane'))
    expect(lwPage()).toBe('balances')
    expect(takeLwAsk()).toEqual({ kind: 'oil', id: 'bane' })
    expect(screen.queryByTestId('bal-OIL-bane')).toBeNull()
  })
})

describe('a row\'s grade box and its list (D1486, D1233, D1249)', () => {
  it('lists the grades with their "+ days" and "No grade"; a pick sets it; "No grade" shows in amber in his row', () => {
    render(<BalancesPage />)
    fireEvent.click(screen.getByTestId('bal-grade-bane'))
    const list = screen.getByTestId('bal-grade-list')
    expect(within(list).getAllByRole('menuitemradio').map(b => b.textContent)).toEqual(
      [...liveGrades().map(g => `${g.name}+${gradeDaysNow(g)}`), 'No grade–'])
    fireEvent.click(screen.getByTestId('bal-grade-opt-jw'))
    expect(gradeOf('bane')!.id).toBe('jw')
    expect(screen.queryByTestId('bal-grade-list')).toBeNull()
    expect(screen.getByTestId('bal-grade-bane').textContent).toBe('Junior WSO+18')
    fireEvent.click(screen.getByTestId('bal-grade-bane'))
    fireEvent.click(screen.getByTestId('bal-grade-opt-none'))
    expect(gradeOf('bane')).toBeNull()
    expect(screen.getByTestId('bal-grade-bane').classList.contains('none')).toBe(true)
    expect(screen.getByTestId('bal-grade-bane').textContent).toContain('No grade')
  })
  it('Escape closes the list and the keyboard goes back to the box', () => {
    render(<BalancesPage />)
    const b = screen.getByTestId('bal-grade-bane')
    fireEvent.click(b)
    fireEvent.keyDown(screen.getByTestId('bal-grade-list'), { key: 'Escape' })
    expect(screen.queryByTestId('bal-grade-list')).toBeNull()
    expect(document.activeElement).toBe(b)
  })
})

describe('the Grades window (D1486, D1234, D890)', () => {
  const open = () => { render(<BalancesPage />); fireEvent.click(screen.getByTestId('bal-grades')); return screen.getByTestId('grades-sheet') }
  it('lists each grade: its name in a box, how many hold it, its "+36" box, a ✕; "+ Grade" at the foot', () => {
    act(() => { setPersonGrade('bane', 'sp'); setPersonGrade('stiff', 'sp') })
    open()
    expect((screen.getByTestId('grade-name-sp') as HTMLInputElement).value).toBe('Senior pilot')
    expect(screen.getByTestId('grade-holds-sp').textContent).toBe('2 people')
    expect((screen.getByTestId('grade-days-sp') as HTMLInputElement).value).toBe('+36')
    expect(screen.getByTestId('grade-del-sp')).toBeTruthy()
    expect(screen.getByTestId('grade-add').textContent).toBe('+ Grade')
  })
  it('a rename saves; two grades cannot share a name, said at the box', () => {
    open()
    const n = screen.getByTestId('grade-name-opsa') as HTMLInputElement
    fireEvent.change(n, { target: { value: 'Ops B' } })
    fireEvent.keyDown(n, { key: 'Enter' })
    expect(liveGrades().find(g => g.id === 'opsa')!.name).toBe('Ops B')
    fireEvent.change(n, { target: { value: 'senior pilot' } })
    fireEvent.keyDown(n, { key: 'Enter' })
    expect(screen.getByTestId('grade-name-opsa-err').textContent).toBe('Another grade has that name')
    expect(liveGrades().find(g => g.id === 'opsa')!.name).toBe('Ops B')
  })
  it('its "+ days" box sets the days the next 1 Jan adds (D1490)', () => {
    open()
    const d = screen.getByTestId('grade-days-jp') as HTMLInputElement
    fireEvent.focus(d)
    fireEvent.change(d, { target: { value: '30' } })
    fireEvent.keyDown(d, { key: 'Enter' })
    expect(gradeDaysNow(liveGrades().find(g => g.id === 'jp')!)).toBe(30)
  })
  it('"+ Grade" adds one once it has a name', () => {
    open()
    fireEvent.click(screen.getByTestId('grade-add'))
    fireEvent.change(screen.getByTestId('grade-draft-name'), { target: { value: 'Ops B' } })
    fireEvent.change(screen.getByTestId('grade-draft-days'), { target: { value: '12' } })
    fireEvent.keyDown(screen.getByTestId('grade-draft-name'), { key: 'Enter' })
    const g = liveGrades().find(x => x.name === 'Ops B')!
    expect(g).toBeTruthy()
    expect(gradeDaysNow(g)).toBe(12)
    expect(screen.queryByTestId('grade-draft')).toBeNull()
  })
  it('deleting a grade people hold asks first, naming how many; they become "No grade"; Undo brings it back', () => {
    act(() => { setPersonGrade('bane', 'jw'); setPersonGrade('stiff', 'jw'); setPersonGrade('stiff', 'jw') })
    open()
    fireEvent.click(screen.getByTestId('grade-del-jw'))
    expect(screen.getByTestId('grade-ask').textContent).toContain(deleteAsk(gradeHolders('jw'), 'Junior WSO'))
    expect(deleteAsk(3, 'Junior WSO')).toBe('3 people hold Junior WSO: they become No grade')
    expect(liveGrades().some(g => g.id === 'jw')).toBe(true)
    fireEvent.click(screen.getByTestId('grade-del-sure'))
    expect(liveGrades().some(g => g.id === 'jw')).toBe(false)
    expect(gradeOf('bane')).toBeNull()
    act(() => { globalUndo() })
    expect(liveGrades().some(g => g.id === 'jw')).toBe(true)
    expect(gradeOf('bane')!.id).toBe('jw')
  })
  it('a grade nobody holds goes at once', () => {
    open()
    expect(gradeHolders('opsa')).toBe(0)
    fireEvent.click(screen.getByTestId('grade-del-opsa'))
    expect(screen.queryByTestId('grade-ask')).toBeNull()
    expect(liveGrades().some(g => g.id === 'opsa')).toBe(false)
  })
  it('the grip\'s arrow keys move a grade one place, the keyboard staying on it', () => {
    open()
    const before = liveGrades().map(g => g.id)
    fireEvent.keyDown(screen.getByTestId(`grade-grip-${before[0]}`), { key: 'ArrowDown' })
    expect(liveGrades().map(g => g.id)).toEqual([before[1], before[0], ...before.slice(2)])
    expect(document.activeElement).toBe(screen.getByTestId(`grade-grip-${before[0]}`))
  })
  it('Escape in a box puts its old value back first; the next Escape closes the window, the keyboard back on "Grades…"', () => {
    open()
    const n = screen.getByTestId('grade-name-sp') as HTMLInputElement
    n.focus()
    fireEvent.change(n, { target: { value: 'Senior' } })
    fireEvent.keyDown(n, { key: 'Escape' })
    expect(n.value).toBe('Senior pilot')
    expect(screen.getByTestId('grades-sheet')).toBeTruthy()
    fireEvent.keyDown(n, { key: 'Escape' })
    expect(screen.queryByTestId('grades-sheet')).toBeNull()
    expect(document.activeElement).toBe(screen.getByTestId('bal-grades'))
  })
})

describe('the lock (D1220, D1247, D1488)', () => {
  it('an admin\'s switch: on, he keeps his boxes; off again', () => {
    render(<BalancesPage />)
    const sw = screen.getByTestId('bal-lock')
    fireEvent.click(sw)
    expect(balancesLocked()).toBe(true)
    expect(sw.getAttribute('aria-checked')).toBe('true')
    expect(sw.textContent).toBe('Lock for members')
    expect(box('bal-LVE-bane')).toBeTruthy()
    fireEvent.click(sw)
    expect(balancesLocked()).toBe(false)
  })
})

/* THE PAGE IN THE GRID CARD'S PLACE (LeaveWarPage.tsx Body, as Approvals' — M4): the grid stays mounted and hidden, flagged
   off screen so it fills nothing in the background. Since his D3606 (11 Dec 26) leaving the Leave War from Balances no
   longer ends it: the page stays up, the grid kept off screen, and the return lands on Balances (the test after this). */
describe('the page takes the grid card\'s place', () => {
  it('the grid hidden but mounted, off screen; back to the grid on Grid; leaving the Leave War keeps it (D3606)', async () => {
    const { LeaveWarPage } = await import('../LeaveWarPage')
    const { isLwOnScreen } = await import('../state/screen')
    const { container, rerender } = render(<LeaveWarPage active={true} />)
    expect(screen.queryByTestId('balances-page')).toBeNull()
    act(() => setBalancesUp(true))
    expect(screen.getByTestId('balances-page')).toBeTruthy()
    const host = container.querySelector<HTMLElement>('.lw-gridhost')!
    expect(host.hidden).toBe(true)
    expect(host.querySelector('.mx')).toBeTruthy()
    expect(isLwOnScreen()).toBe(false)
    act(() => setBalancesUp(false))
    expect(screen.queryByTestId('balances-page')).toBeNull()
    expect(host.hidden).toBe(false)
    expect(isLwOnScreen()).toBe(true)
    act(() => setBalancesUp(true))
    const calls: number[][] = []
    const was = window.scrollTo
    window.scrollTo = ((x: number, y: number) => { calls.push([x, y]) }) as any
    try {
      act(() => rerender(<LeaveWarPage active={false} />))
      expect(lwPage()).toBe('balances')
      expect(isLwOnScreen()).toBe(false)
      expect(calls).toEqual([])
    } finally { window.scrollTo = was }
  })
})

/* HIS D3605 AND D3606 (11 Dec 26 — [LW-RETURN-KEEPS-SEARCH]): within one squadron, a man who leaves the Leave War from
   Balances and comes back finds it as he left it — on Balances, in its Balances / Days taken view, his words still in
   "Find a person" — the grid still hidden and off screen, the window at its top (Balances scrolls inside itself). Leaving
   from the grid still comes back to the grid, as before this change. A change of squadron still empties the
   box (D3318) — held by the squadron-switch tests. */
describe('coming back to the Leave War keeps Balances as he left it (D3605, D3606)', () => {
  it('left from Balances with "Reaper" typed in Days taken: back on Balances, Days taken, "Reaper" in the box', async () => {
    const { LeaveWarPage } = await import('../LeaveWarPage')
    const { isLwOnScreen } = await import('../state/screen')
    const { container, rerender } = render(<LeaveWarPage active={true} />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    fireEvent.click(screen.getByTestId('bal-view-taken'))
    fireEvent.change(screen.getByTestId('bal-search'), { target: { value: 'Reaper' } })
    act(() => rerender(<LeaveWarPage active={false} />))
    const calls: number[][] = []
    const was = window.scrollTo
    window.scrollTo = ((x: number, y: number) => { calls.push([x, y]) }) as any
    try {
      act(() => rerender(<LeaveWarPage active={true} />))
      expect(lwPage()).toBe('balances')
      expect(screen.getByTestId('balances-page')).toBeTruthy()
      expect(screen.getByTestId('bal-view-taken').getAttribute('aria-pressed')).toBe('true')
      expect((screen.getByTestId('bal-search') as HTMLInputElement).value).toBe('Reaper')
      expect(container.querySelector<HTMLElement>('.lw-gridhost')!.hidden).toBe(true)
      expect(isLwOnScreen(), 'the hidden grid fills nothing in the background').toBe(false)
      expect(calls.at(-1), 'the window at its top: Balances scrolls inside itself').toEqual([0, 0])
    } finally { window.scrollTo = was }
  })
  /* THE WINDOW'S BOTTOM PAD GOES WITH THE PAGE ON SCREEN, NOT WITH THE PAGE MOUNTED (the fresh Opus read, F1, 11 Dec 26):
     `body.lw-bal-on` drops Raptor's 120px bottom pad while Balances is up (balances.css). It was set and taken off by the
     page's mounting — and the page now stays mounted while he is away, so every other page ended flush against the screen's
     foot, the week's pinned scroll bar over its last line. */
  it('left from Balances, the window keeps its bottom pad on the other page; back on Balances, the pad goes again', async () => {
    const { LeaveWarPage } = await import('../LeaveWarPage')
    const { rerender } = render(<LeaveWarPage active={true} />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    expect(document.body.classList.contains('lw-bal-on')).toBe(true)
    act(() => rerender(<LeaveWarPage active={false} />))
    expect(document.body.classList.contains('lw-bal-on'), 'away: the other page keeps its 120px pad').toBe(false)
    act(() => rerender(<LeaveWarPage active={true} />))
    expect(document.body.classList.contains('lw-bal-on'), 'back on Balances: no pad under it').toBe(true)
  })
  /* A SIGN-OUT THAT CANNOT RELOAD (a save still waiting — state/logout.ts) takes the page away without a reload, and the
     flag that Balances is up lived on: the next person signed in at that browser opened the Leave War on Balances (the fresh
     Opus read, Q5). His D3606 is a return for the man who left it; the page going away ends it. */
  it('the Leave War taken away (a sign-out that cannot reload): the next opening lands on the grid', async () => {
    const { LeaveWarPage } = await import('../LeaveWarPage')
    const { unmount } = render(<LeaveWarPage active={true} />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    expect(lwPage()).toBe('balances')
    unmount()
    expect(lwPage()).toBe('grid')
    expect(document.body.classList.contains('lw-bal-on')).toBe(false)
  })
  /* HIS D3610 (11 Dec 26, his Q9 A): his words and his view are kept until he picks another squadron or signs out,
     whichever way he goes — the war's own tabs too. Balances, then Grid, then Balances again emptied the box: the
     page's words lived in the page, and the Grid tab takes the page away. Red first. */
  it('Balances, then the Grid tab, then Balances again: Days taken and "Reaper" kept (D3610)', async () => {
    const { LeaveWarPage } = await import('../LeaveWarPage')
    render(<LeaveWarPage active={true} />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    fireEvent.click(screen.getByTestId('bal-view-taken'))
    fireEvent.change(screen.getByTestId('bal-search'), { target: { value: 'Reaper' } })
    fireEvent.click(screen.getByTestId('lw-tab-grid'))
    expect(screen.queryByTestId('balances-page'), 'setup: the grid in its place').toBeNull()
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    expect((screen.getByTestId('bal-search') as HTMLInputElement).value).toBe('Reaper')
    expect(screen.getByTestId('bal-view-taken').getAttribute('aria-pressed')).toBe('true')
  })
  /* THE FRESH OPUS READ OF THE Q9 BUILD, F1 (11 Dec 26): on a phone the box is drawn only once opened, and it took the
     keys whenever it was first drawn — so the kept words, drawing it at once on the Balances tab, put the cursor in it and
     could open the phone's keys over the list he came back to read. It takes them only when the magnifier opens it. */
  it('on a phone, Balances → Grid → Balances: "Reaper" kept, the keys not in the box (D3610)', async () => {
    const back = asPhone()
    let v: ReturnType<typeof render> | null = null
    try {
      const { LeaveWarPage } = await import('../LeaveWarPage')
      v = render(<LeaveWarPage active={true} />)
      fireEvent.click(screen.getByTestId('lw-tab-balances'))
      fireEvent.click(screen.getByTestId('bal-search-open'))
      expect(document.activeElement, 'the magnifier gives the box the keys').toBe(screen.getByTestId('bal-search'))
      fireEvent.change(screen.getByTestId('bal-search'), { target: { value: 'Reaper' } })
      fireEvent.click(screen.getByTestId('lw-tab-grid'))
      fireEvent.click(screen.getByTestId('lw-tab-balances'))
      expect((screen.getByTestId('bal-search') as HTMLInputElement).value).toBe('Reaper')
      expect(document.activeElement, 'no keys on the way back').not.toBe(screen.getByTestId('bal-search'))
    } finally { v?.unmount(); back() }
  }, 120_000) /* the whole war drawn at a phone's width in jsdom: about 45 s on his PC */
  it('the Leave War taken away (a sign-out that cannot reload): the next Balances opens on Balances view, the box empty (D3610)', async () => {
    const { LeaveWarPage } = await import('../LeaveWarPage')
    const first = render(<LeaveWarPage active={true} />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    fireEvent.click(screen.getByTestId('bal-view-taken'))
    fireEvent.change(screen.getByTestId('bal-search'), { target: { value: 'Reaper' } })
    first.unmount()
    render(<LeaveWarPage active={true} />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    expect((screen.getByTestId('bal-search') as HTMLInputElement | null)?.value ?? '').toBe('')
    expect(screen.getByTestId('bal-view-bal').getAttribute('aria-pressed')).toBe('true')
  })
  it('left from the grid: back on the grid, as today', async () => {
    const { LeaveWarPage } = await import('../LeaveWarPage')
    const { isLwOnScreen } = await import('../state/screen')
    const { rerender } = render(<LeaveWarPage active={true} />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    fireEvent.click(screen.getByTestId('lw-tab-grid'))
    act(() => rerender(<LeaveWarPage active={false} />))
    act(() => rerender(<LeaveWarPage active={true} />))
    expect(lwPage()).toBe('grid')
    expect(screen.queryByTestId('balances-page')).toBeNull()
    expect(isLwOnScreen()).toBe(true)
  })
})

/* THE M5a WALK'S FAULTS (29 Oct 26 — the host's triage, `docs/handpass/parts/lw-m5a/walk-triage.md` "To fix, red-first").
   jsdom has no layout, so where a fault is one of measure the test stands in the browser's measures (a rect, a width) and
   pins what the page does with them; the browser tests (e2e/leavewar.spec.ts "M5a walk") prove the same on the built app. */
const R = (left: number, top: number, right: number, bottom: number) =>
  ({ left, top, right, bottom, width: right - left, height: bottom - top, x: left, y: top, toJSON: () => ({}) }) as DOMRect
const asPhone = () => {
  const was = window.matchMedia
  window.matchMedia = ((q: string) => ({ matches: /max-width:\s*(700|620|430)px/.test(q), media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as any
  return () => { window.matchMedia = was }
}
describe('the M5a walk\'s faults', () => {
  it('A-F1: an emptied box + Enter, or left, says "Type a figure" and keeps the old figure; Escape still puts it back silently', () => {
    render(<BalancesPage />)
    const was = lve('bane').app
    fireEvent.keyDown(typeIn('bal-LVE-bane', ''), { key: 'Enter' })
    expect(screen.getByTestId('bal-LVE-bane-err').textContent).toBe('Type a figure')
    expect(box('bal-LVE-bane').value).toBe(figWords(was))
    expect(lve('bane').app).toBe(was)
    fireEvent.blur(typeIn('bal-CCL-bane', '  '))
    expect(screen.getByTestId('bal-CCL-bane-err').textContent).toBe('Type a figure')
    fireEvent.keyDown(typeIn('bal-PL-bane', ''), { key: 'Escape' })
    fireEvent.blur(box('bal-PL-bane'))
    expect(screen.queryByTestId('bal-PL-bane-err')).toBeNull()
  })

  it('his iPhone, 29 Oct 26: after "Type a figure", the same figure typed again over it (0 over 0) clears the words', () => {
    /* a box showing 0 emptied and Entered says "Type a figure"; one tap selects the 0 and typing 0 over it leaves the
       box's text as it was, so the browser's input event reaches the box with no change of value — React raises no
       onChange for that, and the words stayed with 0 typed (his picture: Echo's CCL) */
    render(<BalancesPage />)
    fireEvent.keyDown(typeIn('bal-CCL-bane', ''), { key: 'Enter' })
    expect(screen.getByTestId('bal-CCL-bane-err').textContent).toBe('Type a figure')
    const b = box('bal-CCL-bane')
    expect(b.value).toBe('0')
    fireEvent.input(b, { target: { value: '0' } })
    expect(screen.queryByTestId('bal-CCL-bane-err')).toBeNull()
    fireEvent.keyDown(b, { key: 'Enter' }); fireEvent.blur(b)
    expect(screen.queryByTestId('bal-CCL-bane-err')).toBeNull()
    expect(box('bal-CCL-bane').value).toBe('0')
  })

  it('A-F3: a figure longer than its box has room for is drawn smaller to fit whole; one that fits keeps the box\'s letters', () => {
    /* the browser's measure stood in: 8px a letter plus 18 of padding, in a box 34 wide inside its padding */
    const sw = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollWidth')
    const cw = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth')
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, get(this: HTMLElement) { return this instanceof HTMLInputElement ? Math.max(52, this.value.length * 8 + 18) : 0 } })
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get(this: HTMLElement) { return this instanceof HTMLInputElement ? 52 : 0 } })
    try {
      render(<BalancesPage />)
      fireEvent.blur(typeIn('bal-LVE-bane', '-12.5'))
      expect(box('bal-LVE-bane').value).toBe('−12.5')
      const fs = parseFloat(box('bal-LVE-bane').style.fontSize)
      expect(fs).toBeGreaterThan(0)
      expect(fs).toBeLessThan(13.5)
      fireEvent.blur(typeIn('bal-LVE-bane', '15'))
      expect(box('bal-LVE-bane').style.fontSize).toBe('')
    } finally {
      if (sw) Object.defineProperty(HTMLElement.prototype, 'scrollWidth', sw)
      if (cw) Object.defineProperty(HTMLElement.prototype, 'clientWidth', cw)
    }
  })

  it('A-F4: the second heading line pins where the first one ends, so no strip of rows shows between them', () => {
    const oh = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight')
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get(this: HTMLElement) { return this.matches?.('tr.h1') ? 22 : 0 } })
    try {
      const { container } = render(<BalancesPage />)
      const h2 = [...container.querySelectorAll<HTMLElement>('tr.h2 th')]
      expect(h2.length).toBeGreaterThan(0)
      for (const th of h2) expect(th.style.top).toBe('22px')
      fireEvent.click(screen.getByTestId('bal-view-taken'))
      for (const th of container.querySelectorAll<HTMLElement>('tr.h2 th')) expect(th.style.top).toBe('22px')
    } finally { if (oh) Object.defineProperty(HTMLElement.prototype, 'offsetHeight', oh) }
  })

  it('A-F2: the desktop OIL figure is a plain table cell (the phone\'s flex box on the cell set its figures left of the heading)', () => {
    render(<BalancesPage />)
    const td = screen.getByTestId('bal-oil-bane').closest('td')!
    expect(td.className.split(/\s+/)).not.toContain('bp-oilc')
  })

  it('B-F2: a refusal\'s words are moved inside the sliding area when they would run off its left or right edge', () => {
    const back = asPhone()
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (this.classList.contains('bp-err')) return R(-49, 300, 191, 340)
      if (this.classList.contains('bp-hs')) return R(0, 200, 402, 874)
      return R(0, 0, 0, 0)
    })
    try {
      render(<BalancesPage />)
      fireEvent.keyDown(typeIn('bal-LVE-bane', '17.3'), { key: 'Enter' })
      const err = screen.getByTestId('bal-LVE-bane-err')
      expect(err.textContent).toBe('Type a whole number or a half, like 17 or 17.5')
      expect(err.style.transform).toBe('translateX(53px)')
    } finally { spy.mockRestore(); back() }
  })

  it('B-F5: the page fills the screen under the tab row, measured from the page\'s top — a window scrolled when it opens does not make it taller', () => {
    const sy = Object.getOwnPropertyDescriptor(window, 'scrollY')
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => 120 })
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return this.matches('[data-testid="balances-page"]') ? R(0, 80, 1024, 80 + 2000) : R(0, 0, 0, 0)
    })
    try {
      render(<BalancesPage />)
      expect(screen.getByTestId('balances-page').style.height).toBe(`${window.innerHeight - 200}px`)
    } finally {
      spy.mockRestore()
      if (sy) Object.defineProperty(window, 'scrollY', sy); else delete (window as any).scrollY
    }
  })

  /* HIS FAULT OF 11 Nov 26 (Chrome, his PC's 125% display): a real window is a whole number of SCREEN pixels tall, so at
     125% the page's own height is often a fraction — 733.6 — while the browser's rounded figure says 734. The page fitted
     to 734 stood 0.4 taller than the screen, the window behind it could scroll by one screen pixel ("the whole page shifts
     a bit up"), and a wheel turned at the list's foot was handed to that window: rolled up at once, the list stayed stuck
     until the wheel had rested. Measured in real Chrome windows 733 and 901 tall at 125%: the window scrolled by 0.8. */
  describe('the page is fitted to the screen\'s true height, not the browser\'s rounded one', () => {
    const fitted = (inner: number, vv: { height: number; scale: number } | undefined) => {
      const ih = Object.getOwnPropertyDescriptor(window, 'innerHeight')
      const v = Object.getOwnPropertyDescriptor(window, 'visualViewport')
      Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => inner })
      Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => vv })
      const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        return this.matches('[data-testid="balances-page"]') ? R(0, 80, 1024, 80 + 2000) : R(0, 0, 0, 0)
      })
      try {
        render(<BalancesPage />)
        return screen.getByTestId('balances-page').style.height
      } finally {
        spy.mockRestore()
        if (ih) Object.defineProperty(window, 'innerHeight', ih); else delete (window as any).innerHeight
        if (v) Object.defineProperty(window, 'visualViewport', v); else delete (window as any).visualViewport
      }
    }
    it('a screen 733.6 tall that the browser calls 734: the page ends at 733, so the window behind it has nothing to scroll', () => {
      expect(fitted(734, { height: 733.6, scale: 1 })).toBe(`${733 - 80}px`)
    })
    it('a screen 734.4 tall that the browser calls 734 keeps 734 — the page is never made taller than the rounded figure', () => {
      expect(fitted(734, { height: 734.4, scale: 1 })).toBe(`${734 - 80}px`)
    })
    it('a whole-number screen is unchanged', () => {
      expect(fitted(900, { height: 900, scale: 1 })).toBe(`${900 - 80}px`)
    })
    it('the page zoomed by a trackpad pinch: the true height is what is in view times the zoom', () => {
      expect(fitted(734, { height: 366.8, scale: 2 })).toBe(`${733 - 80}px`)
    })
    it('what is in view made much shorter by something else (a keyboard) does not shrink the page', () => {
      expect(fitted(734, { height: 400, scale: 1 })).toBe(`${734 - 80}px`)
    })
    it('a browser that reports no such figure keeps the rounded one', () => {
      expect(fitted(734, undefined)).toBe(`${734 - 80}px`)
    })
  })

  it('B-F5: while the page is up the window keeps no bottom pad to scroll by — the app\'s 120px pad under every page goes, and comes back when it closes', () => {
    /* the M5a browser tests, 29 Oct 26: the page fitted the screen to the pixel and the document was still 120 taller — the
       body's own bottom pad (scheduler.css), which the Tracker drops the same way (body.tr-on) */
    const { unmount } = render(<BalancesPage />)
    expect(document.body.classList.contains('lw-bal-on')).toBe(true)
    unmount()
    expect(document.body.classList.contains('lw-bal-on')).toBe(false)
  })

  it('B-F4: a tapped box is brought into sight with its pending figure, clear of the names', async () => {
    const back = asPhone()
    let left = 0
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (this.classList.contains('bp-hs')) return R(0, 200, 402, 874)
      if (this.classList.contains('bp-who')) return R(0, 400, 132, 450)
      if (this.classList.contains('bp-oc') && this.querySelector('[data-testid="bal-PL-bane"]')) return R(330 - left, 400, 420 - left, 450)
      return R(0, 0, 0, 0)
    })
    try {
      render(<BalancesPage />)
      const hs = screen.getByTestId('bal-scroll')
      Object.defineProperty(hs, 'scrollLeft', { configurable: true, get: () => left, set: (v: number) => { left = v } })
      act(() => { box('bal-PL-bane').focus() })
      await act(async () => { await new Promise(r => setTimeout(r, 40)) })
      expect(left).toBe(22)                     // its right edge, the pending figure's, 4 inside the screen's
    } finally { spy.mockRestore(); back() }
  })
})

describe('the fresh read of the M5a fixes', () => {
  /* finding 4: the carried-forward clamp ran before the store's half check, so any figure past a bound became a valid
     half — "25.3" beside an App bal of 20 saved 20 with nothing said, "−0.3" saved 0 — where "17.3" is refused */
  it('4: carried forward past its bounds is clamped only when it is a half; any other figure meets the store’s refusal', () => {
    expect(saveTypedFigure('bane', 'LVE', 20)).toBeNull()
    expect(saveTypedFigure('bane', 'LVE', 5, 'cf')).toBeNull()
    expect(lve('bane')).toMatchObject({ app: 20, cf: 5 })
    expect(saveTypedFigure('bane', 'LVE', 25.3, 'cf')).toBe('Carried forward is from 0 to 20')   // the store's own words for any carried forward it does not take
    expect(lve('bane').cf).toBe(5)
    expect(saveTypedFigure('bane', 'LVE', -0.3, 'cf')).toBe('Carried forward is from 0 to 20')
    expect(lve('bane').cf).toBe(5)
    expect(saveTypedFigure('bane', 'LVE', 25, 'cf')).toBeNull()
    expect(lve('bane').cf).toBe(20)
    expect(saveTypedFigure('bane', 'LVE', -1.5, 'cf')).toBeNull()
    expect(lve('bane').cf).toBe(0)
  })

  /* finding 7: leaving a box after Enter ran the save again with nothing typed, whose "nothing to say" cleared the words
     Enter had just put up — "Type a figure" and every refusal gone at a tap away, the old figure standing, nothing said */
  it('7: a refusal’s words stand when he leaves the box after Enter, until he types in it again', () => {
    render(<BalancesPage />)
    const b = typeIn('bal-LVE-bane', '')
    fireEvent.keyDown(b, { key: 'Enter' })
    expect(screen.getByTestId('bal-LVE-bane-err').textContent).toBe('Type a figure')
    fireEvent.blur(b)
    expect(screen.getByTestId('bal-LVE-bane-err').textContent).toBe('Type a figure')
    fireEvent.keyDown(typeIn('bal-CCL-bane', '17.3'), { key: 'Enter' })
    fireEvent.blur(box('bal-CCL-bane'))
    expect(screen.getByTestId('bal-CCL-bane-err').textContent).toBe('Type a whole number or a half, like 17 or 17.5')
    fireEvent.change(box('bal-CCL-bane'), { target: { value: '4' } })
    expect(screen.queryByTestId('bal-CCL-bane-err')).toBeNull()
  })

  /* the re-walk's r1d (29 Oct 26): Escape put the old figure back and marked the box "leave without saving" — a mark that
     only a blur cleared, so typing again after it and leaving the box by anything but Enter (another box, a tap away) was
     thrown away with nothing said: 22, Escape (21 back), 23, another box → 21 stood; an emptied box said nothing either */
  it('re-walk r1d: after an Escape, a figure typed again and left by another box is saved — or refused in its words', () => {
    render(<BalancesPage />)
    const was = lve('bane').app
    const b = typeIn('bal-LVE-bane', String(was + 1))
    fireEvent.keyDown(b, { key: 'Escape' })
    expect(b.value).toBe(figWords(was))
    fireEvent.change(b, { target: { value: String(was + 2) } })
    fireEvent.blur(b)
    expect(lve('bane').app).toBe(was + 2)
    const c = typeIn('bal-CCL-bane', '3')
    fireEvent.keyDown(c, { key: 'Escape' })
    fireEvent.change(c, { target: { value: '' } })
    fireEvent.blur(c)
    expect(screen.getByTestId('bal-CCL-bane-err').textContent).toBe('Type a figure')
  })

  /* finding 6: the words were kept inside the Balances page's scrollers or the screen, but the person window (and Grades)
     is neither — under a box in its right-hand tiles they ran past the window's edge and were cut there */
  it('6: a refusal under a box in a war window is kept inside that window', () => {
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (this.classList.contains('bp-err')) return R(700, 300, 920, 340)
      if (this.classList.contains('bidsheet')) return R(300, 100, 860, 800)
      return R(0, 0, 0, 0)
    })
    try {
      render(<div className="bidsheet" data-stand-in=""><FigBox value={3} label="CCL" testid="w-box" save={() => 'Type a whole number or a half, like 17 or 17.5'} /></div>)
      fireEvent.keyDown(typeIn('w-box', '17.3'), { key: 'Enter' })
      expect(screen.getByTestId('w-box-err').style.transform).toBe('translateX(-64px)')   // its right 4 inside the window's 860
    } finally { spy.mockRestore() }
  })
})

/* THE DRAWING DIFFERENCES HE PICKED BACK TO THE DRAWING (29 Oct 26, D1493) that live in the stylesheet — jsdom lays nothing
   out, so these read the rules; the browser tests measure them (e2e/leavewar.spec.ts "M5a drawing D / E"). */
describe('the M5a drawing differences (D1493)', () => {
  const css = readFileSync('src/leavewar/ui/balances.css', 'utf8').replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '')
  const rule = (sel: string) => {
    const at = css.indexOf(`${sel} {`)
    return at < 0 ? '' : css.slice(at, css.indexOf('}', at))
  }
  it('D: a name\'s callsign is set left in its puck, as on the grid (the page\'s button would centre it)', () => {
    expect(rule('.bp-name')).toMatch(/text-align:\s*left/)
  })
  /* E (D1493) said the amber pending figure after a read-only figure stands on its line; option B (D2156, 17 Nov 26) moved
     every kind's pending figure off the line, into a dashed tag on its figure's corner — the rule changed, so the test did */
  it('E (D2156): a kind\'s pending figure is a dashed amber tag on its box\'s or figure\'s corner, never in line after it', () => {
    const tag = rule('.bp-opd')
    expect(tag).toMatch(/position:\s*absolute/)
    expect(tag).toMatch(/border:\s*1px dashed/)
    expect(tag).toMatch(/pointer-events:\s*none/)
    expect(rule('.bp-kb')).toMatch(/position:\s*relative/)
  })
  /* [LW-BAL-PHONE-LOCKED-FIT] (D1497): on a phone a read-only figure keeps the drawing's 10px at its right, so it ends where a
     box's figure ends; the browser test "M5a drawing F" measures it */
  it('F: on a phone a read-only figure keeps 10px at its right, as a box\'s figure does', () => {
    expect(rule('.bp-row .bp-ro')).toMatch(/padding-right:\s*10px/)
    expect(rule('.bp-row .bp-ro')).not.toMatch(/padding-right:\s*0/)
  })
})

/* HIS LOOK AT M5b (29 Oct 26 — D1503, D1506, and his ⚙ question): the windows the grid owns (the OIL tracker, ⚙ Settings,
   the Events list and an event's window) were drawn inside the grid card, which is hidden while the Balances or Approvals
   page stands in its place — so OIL from those pages first took the page down (and its ✕ landed on the grid), and ⚙ there
   opened a window nobody could see. They are drawn over whatever page is up now; closing one shows that page as it was. */
describe('the windows the grid owns open over the page that is up (D1503, D1506)', () => {
  const seen = (el: Element | null) => { for (let n = el; n; n = n.parentElement) if ((n as HTMLElement).hidden) return false; return !!el }
  const mountPage = async () => {
    const { LeaveWarPage } = await import('../LeaveWarPage')
    return render(<LeaveWarPage active={true} />)
  }
  it('Balances: a man\'s OIL figure opens the tracker over the page; its ✕ shows the same page, never the grid', async () => {
    await mountPage()
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    const page = screen.getByTestId('balances-page')
    fireEvent.click(document.querySelector('[data-testid^="bal-oil-"]')!)
    expect(seen(screen.getByTestId('oil-sheet'))).toBe(true)
    expect(screen.getByTestId('oil-tracker').getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByTestId('oil-close'))
    expect(screen.queryByTestId('oil-sheet')).toBeNull()
    expect(lwPage()).toBe('balances')
    expect(screen.getByTestId('balances-page')).toBe(page)            // the same page, not drawn afresh: its view, place and zoom kept
  })
  it('Balances: the OIL tab, and My leave\'s OIL line, the same', async () => {
    await mountPage()
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    fireEvent.click(screen.getByTestId('oil-tracker'))
    expect(seen(screen.getByTestId('oil-sheet'))).toBe(true)
    fireEvent.click(screen.getByTestId('oil-close'))
    expect(lwPage()).toBe('balances')
    fireEvent.click(screen.getByTestId('my-leave'))
    fireEvent.click(screen.getByTestId('pw-oil'))
    expect(seen(screen.getByTestId('oil-sheet'))).toBe(true)
    fireEvent.click(screen.getByTestId('oil-close'))
    expect(lwPage()).toBe('balances')
  })
  it('Approvals: My leave → OIL → ✕ comes back to Approvals, the visit kept', async () => {
    await mountPage()
    fireEvent.click(screen.getByTestId('lw-tab-approvals'))
    const page = screen.getByTestId('approvals-page')
    fireEvent.click(screen.getByTestId('my-leave'))
    fireEvent.click(screen.getByTestId('pw-oil'))
    expect(seen(screen.getByTestId('oil-sheet'))).toBe(true)
    fireEvent.click(screen.getByTestId('oil-close'))
    expect(lwPage()).toBe('approvals')
    expect(screen.getByTestId('approvals-page')).toBe(page)
    fireEvent.click(screen.getByTestId('oil-tracker'))
    fireEvent.click(screen.getByTestId('oil-close'))
    expect(lwPage()).toBe('approvals')
  })
  it('another tab pressed while the tracker is up goes to that tab, the tracker shut', async () => {
    await mountPage()
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    fireEvent.click(screen.getByTestId('oil-tracker'))
    fireEvent.click(screen.getByTestId('lw-tab-grid'))
    expect(screen.queryByTestId('oil-sheet')).toBeNull()
    expect(lwPage()).toBe('grid')
  })
  it('⚙ on the Balances and Approvals pages opens Settings where he can see it; Events… opens over the page too', async () => {
    await mountPage()
    for (const tab of ['lw-tab-balances', 'lw-tab-approvals']) {
      fireEvent.click(screen.getByTestId(tab))
      fireEvent.click(screen.getByTestId('settings-open'))
      expect(seen(screen.getByTestId('settings-sheet'))).toBe(true)
      fireEvent.click(screen.getByTestId('settings-events'))
      expect(seen(screen.getByTestId('events-sheet'))).toBe(true)
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(screen.queryByTestId('events-sheet')).toBeNull()
      expect(lwPage()).toBe(tab === 'lw-tab-balances' ? 'balances' : 'approvals')
    }
  })
  /* the fresh read's finding 1 (29 Oct 26): a window armed over the Balances page ("Really reset?") must be disarmed when he
     leaves the Leave War — the grid was already off screen there, so the leave changed no signal and nothing heard it */
  it('an armed "Really reset?" over the Balances page is taken back when he leaves the Leave War', async () => {
    const { setRosterOrder, getState } = await import('../state/store')
    const ids = getState().people.slice(0, 2).map(p => p.id)
    setRosterOrder([ids[1]!, ids[0]!])
    const { LeaveWarPage } = await import('../LeaveWarPage')
    const { rerender } = render(<LeaveWarPage active={true} />)
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    fireEvent.click(screen.getByTestId('settings-open'))
    fireEvent.click(screen.getByTestId('roster-reset-order'))
    expect(screen.getByTestId('roster-reset-order').textContent).toBe('Really reset?')
    act(() => rerender(<LeaveWarPage active={false} />))
    act(() => rerender(<LeaveWarPage active={true} />))
    const b = screen.queryByTestId('roster-reset-order')
    expect(b?.textContent ?? '', 'one tap on coming back must never reset').not.toBe('Really reset?')
  })
  /* the fresh read's finding 2: from Approvals' slim bar (the grid already up) Rearrange keeps the visit */
  it('Rearrange from the grid with Approvals’ slim bar up keeps the Approvals visit', async () => {
    const { apprMode } = await import('./lwnav')
    const { LeaveWarPage } = await import('../LeaveWarPage')
    render(<LeaveWarPage active={true} />)
    fireEvent.click(screen.getByTestId('lw-tab-approvals'))
    act(() => setApprMode('bar'))
    fireEvent.click(screen.getByTestId('settings-open'))
    fireEvent.click(screen.getByTestId('settings-rearrange'))
    expect(apprMode()).toBe('bar')
  })
  it('Rearrange the grid, pressed from Settings over a page, brings the grid up — it is done on the grid', async () => {
    await mountPage()
    fireEvent.click(screen.getByTestId('lw-tab-balances'))
    fireEvent.click(screen.getByTestId('settings-open'))
    fireEvent.click(screen.getByTestId('settings-rearrange'))
    expect(lwPage()).toBe('grid')
  })
})

/* HIS LOOK AT M5b (29 Oct 26 — D1504, D1505, three iPhone recordings and a picture): mid-pinch the headings' words were
   held on their line but their dark strip went with the list, so the rows showed through the words and the strip, carried
   down, cut a row in two. The whole strip is held now, the name heading on its column; and at rest the strip reaches up
   past its own top, so nothing of a row shows above it at the top of the list. The browser walk measures it
   (scripts/handpass/lw-bal-head-probe.mjs). */
describe('the phone’s heading row stays solid (D1504, D1505)', () => {
  it('a pinch holds the whole heading strip on its line, the name heading on its column, the names on theirs', () => {
    const back = asPhone()
    try {
      lastPinch = null
      render(<BalancesPage />)
      expect(lastPinch, 'the pinch is wired on a phone').toBeTruthy()
      const pins = lastPinch.pin() as { el: HTMLElement; x: boolean; y: boolean }[]
      const strip = pins.find(c => c.el.classList.contains('bp-cols'))
      expect(strip, 'the strip itself, with its dark fill, is held — not only its words').toBeTruthy()
      expect(strip!.y).toBe(true)
      expect(strip!.x).toBe(false)
      const words = pins.filter(c => c.el.parentElement?.classList.contains('bp-cols'))
      expect(words.length, 'one heading: the name’s, held on its column inside the held strip').toBe(1)
      expect(words[0]!.el.textContent).toBe('NAME · GRADE')
      expect(words[0]).toMatchObject({ x: true, y: false })
    } finally { back() }
  })
  it('at rest the strip’s dark fill reaches up past its top, so no row shows above it', () => {
    const css = readFileSync('src/leavewar/ui/balances.css', 'utf8').replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '')
    const at = css.indexOf('.bp-cols::before {')
    const rule = at < 0 ? '' : css.slice(at, css.indexOf('}', at))
    expect(rule).toMatch(/position:\s*absolute/)
    expect(rule).toMatch(/bottom:\s*100%/)
    expect(rule).toMatch(/background:\s*#0b0d10/)
  })
  it('the bar and the lines under it are solid and stand above the list, which keeps what it draws in its box (D1518, D1519)', () => {
    /* his iPhone picture, 29 Oct 26: the bar had no fill, so the boxes of a row drawn past the list's top showed in its foot */
    const css = readFileSync('src/leavewar/ui/balances.css', 'utf8').replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '')
    const ruleOf = (sel: string) => { const at = css.indexOf(sel); return at < 0 ? '' : css.slice(at, css.indexOf('}', at)) }
    const bars = ruleOf('.bp-bar, .bp-lk2, .bp-srchline {')
    expect(bars).toMatch(/position:\s*relative/)
    expect(bars).toMatch(/z-index:\s*6/)
    expect(bars).toMatch(/background-color:\s*inherit/)
    expect(ruleOf('.bp-hs, .bp-scroll {')).toMatch(/contain:\s*paint/)
  })
})

/* the keyboard read's finding 2 (29 Oct 26): the grade list is fixed to the screen and placed under its box — with the keys
   up (a figure being typed) his iPhone measures from the visible top, so the list went up by the whole slide */
describe('the grade list stays under its box when the keys have slid the page (his keyboard readout)', () => {
  it('placed in the screen’s own measure: 167 points of slide do not lift it', () => {
    const r = (top: number, bottom: number, left = 0, right = 0) =>
      ({ top, bottom, left, right, width: right - left, height: bottom - top, x: left, y: top, toJSON: () => ({}) }) as DOMRect
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const s = (this as HTMLElement).style
      if (s && s.position === 'fixed' && s.top === '0px' && s.left === '0px') return r(-167, -167)
      if ((this as HTMLElement).dataset?.testid === 'bal-grade-bane') return r(300 - 167, 330 - 167, 140, 230)
      return r(0, 0)
    })
    try {
      render(<BalancesPage />)
      fireEvent.click(screen.getByTestId('bal-grade-bane'))
      expect(parseFloat(screen.getByTestId('bal-grade-list').style.top)).toBe(334)
    } finally { spy.mockRestore() }
  })
})

/* THE POSTED-IN MAN'S BALANCE ([LW-POSTIN-BALANCE]) on the Balances page: "OFFICIAL BAL" (D2810); the one line once above
   the rows where a balance can be typed (D2749, D2812); "Not typed" until a figure is (D2746) — Saber (`stiff`) is never
   typed here. Drawn: docs/img/handpass/2026-11-26-lw-postin-balance/marked/q16-final-*.png, q11-balances.png. */
describe('[LW-POSTIN-BALANCE] the Balances page', () => {
  const POSTIN = 'Only leave after post-in is deducted.'
  it('D2810: the heading reads OFFICIAL BAL, never APP BAL; the box is named so for a screen reader', () => {
    const { container } = render(<BalancesPage />)
    expect(container.textContent).toContain('OFFICIAL BAL')
    expect(container.textContent).not.toMatch(/APP BAL/i)
    expect(box('bal-LVE-bane').getAttribute('aria-label')).toMatch(/LVE Official bal$/)
  })
  it('D2810: on a phone the heading stands on two lines, OFFICIAL over BAL (the drawing: one line runs into CARRIED)', () => {
    const undo = asPhone()
    try {
      const { container } = render(<BalancesPage />)
      const h = [...container.querySelectorAll('.bp-cols span')].find(s => s.textContent === 'OFFICIALBAL')
      expect(h, 'the heading, its two lines').toBeTruthy()
      expect(h!.querySelector('br')).toBeTruthy()
    } finally { undo() }
  })
  /* D2822 (27 Nov 26): on a desktop the line sits close above the headings with the phone's small gap — in the heading
     block's empty top-left corner, over NAME and GRADE, so it stays with the headings and leaves no tall gap; a phone keeps
     it above its one heading row */
  it('D2749, D2822: an admin sees the one line once, in the Balances view only — on a desktop in the headings\' top-left corner', () => {
    render(<BalancesPage />)
    const lines = screen.getAllByTestId('bal-postin')
    expect(lines).toHaveLength(1)
    expect(lines[0]!.textContent).toBe(POSTIN)
    const corner = lines[0]!.closest('th')
    expect(corner, 'inside the heading block').toBeTruthy()
    expect(corner!.closest('tr')!.className).toBe('h1')
    expect(corner!.getAttribute('colspan')).toBe('2')
    expect(corner!.closest('tr')!.firstElementChild).toBe(corner)
    act(() => { setBalanceLock(true) })
    expect(screen.getByTestId('bal-postin').textContent).toBe(POSTIN)
    fireEvent.click(screen.getByTestId('bal-view-taken'))
    expect(screen.queryByTestId('bal-postin')).toBeNull()
  })
  it('D2749, D2822: on a phone the one line stands above the heading row, outside the list', () => {
    const undo = asPhone()
    try {
      render(<BalancesPage />)
      const lines = screen.getAllByTestId('bal-postin')
      expect(lines).toHaveLength(1)
      const scroll = screen.getByTestId('bal-scroll')
      expect(lines[0]!.compareDocumentPosition(scroll) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect(scroll.contains(lines[0]!)).toBe(false)
    } finally { undo() }
  })
  it('D2749: a member sees it while unlocked (his own row takes a figure), never once locked', () => {
    ranger()
    render(<BalancesPage />)
    expect(screen.getByTestId('bal-postin').textContent).toBe(POSTIN)
    act(() => { saber(); setBalanceLock(true); ranger() })
    expect(screen.queryByTestId('bal-postin')).toBeNull()
  })
  /* D2820 (27 Nov 26, his answer "a" to question 28 — narrows D2746 for this page only): no words here — the empty boxes keep
     the amber dashed edge, War bal's place an empty amber dashed outline, named "Not typed" on hover and to a screen reader;
     his person window, My leave and Approvals keep the words (personwindow.test.tsx) */
  it('D2746, D2820: a row never typed — its boxes empty with the amber dashed edge, War bal an empty amber outline, never 0 and no words', () => {
    render(<BalancesPage />)
    expect(lve('stiff').notTyped).toBe(true)
    expect(box('bal-LVE-stiff').value).toBe('')
    expect(box('bal-LVE-stiff').className).toContain('nt')
    expect(box('bal-cf-stiff').value).toBe('')
    expect(screen.getByTestId('bal-war-stiff').textContent).toBe('')
    expect(screen.getByTestId('bal-war-stiff').querySelector('.bp-nto')?.getAttribute('aria-label')).toBe('Not typed')
    expect(screen.getByTestId('bal-war-stiff').querySelector('.bp-nto')?.getAttribute('title')).toBeNull()   // D2823: no pointing hint
    expect(screen.getByTestId('bal-row-stiff').textContent).not.toContain('Not typed')
    expect(screen.getByTestId('bal-war-stiff').className).not.toContain('neg')
    for (const k of ['CCL', 'FCL', 'PL', 'EL', 'CL']) expect(box(`bal-${k}-stiff`).value).toBe('')
    /* a row typed is untouched */
    expect(box('bal-LVE-bane').value).toBe('0')
    expect(box('bal-LVE-bane').className).not.toContain('nt')
  })
  it('D2746: a figure typed in the empty box saves and the row reads it', () => {
    render(<BalancesPage />)
    fireEvent.keyDown(typeIn('bal-LVE-stiff', '24'), { key: 'Enter' })
    expect([lve('stiff').notTyped, lve('stiff').app]).toEqual([false, 24])
    expect(box('bal-LVE-stiff').value).toBe('24')
    expect(screen.getByTestId('bal-war-stiff').textContent).toBe('24')
  })
  it('D2746, D2820: a member reads another man’s figure never typed as an empty amber outline, his War bal the same, no words', () => {
    ranger()
    render(<BalancesPage />)
    const row = screen.getByTestId('bal-row-stiff')
    expect(row.querySelector('.bp-ro.nt')?.textContent).toBe('')
    expect(row.querySelector('.bp-ro.nt')?.getAttribute('aria-label')).toBe('Not typed')   // the words review, D2441
    expect(row.querySelector('.bp-ro.nt')?.getAttribute('title')).toBeNull()   // D2823: no pointing hint
    expect(screen.getByTestId('bal-war-stiff').textContent).toBe('')
    expect(screen.getByTestId('bal-war-stiff').querySelector('.bp-nto')?.getAttribute('aria-label')).toBe('Not typed')
    expect(row.textContent).not.toContain('Not typed')
  })
})
