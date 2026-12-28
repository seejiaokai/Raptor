// @vitest-environment jsdom
/* AN UNDO OR REDO OF A CHANGE MADE ON ADMIN → USERS LANDS AT THE MAN IT CHANGED (his D672: the screen moves to the change when it is out of
   view; the walk of 28 Dec 26, lead 21: pressed on the Scheduler Board, it opened Users at its top, the changed man out of sight). From another
   page his row is brought on screen, wearing the ring a bell line's landing draws. Pressed on Admin nothing closes and nothing is let go of: the
   page only scrolls, and only where he is on the list as drawn and wholly out of view. jsdom draws no layout, so the scrolling test hands the
   rows their boxes; the real scroll is held in e2e/users-fit.spec.ts. */
import { act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, ACCT, PID, signInAs } from '../test-support/msq-world'
import { $, app, doing, goAdmin, guardTeardown, press, settle, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { ACCESS_REQS, accountById, accountOfPid, addAccount, approveRequest, declineRequest, requestAccess, saveAccess, updateAccount } from '../state/accounts'
import { CURPAGE, setBoardDay, setPage } from '../state/view'
import { clearToast } from './toast'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMsqWorld()
const real = HOOKS.toast
let scrolled: { pid: string; block: unknown }[] = []
const scroll0 = Element.prototype.scrollIntoView
beforeEach(() => {
  HOOKS.toast = (() => {}) as any
  scrolled = []
  Element.prototype.scrollIntoView = function (this: Element, o?: any) { const pid = (this as HTMLElement).dataset.person; if (pid) scrolled.push({ pid, block: o?.block }) }
})
afterEach(async () => { vi.restoreAllMocks(); Element.prototype.scrollIntoView = scroll0; clearToast(); HOOKS.toast = real; await guardTeardown() })

const RANGER = PID.ranger, HUNTER = PID.hunter, KESTREL = PID.kestrel
const U149 = 'u149'
const row = (pid: string) => $(`#page-admin .acc-row[data-person="${pid}"]`)
const ringed = () => [...document.querySelectorAll<HTMLElement>('#page-admin .acc-row.acc-ring')].map(r => r.dataset.person)
const openRow = () => $('#page-admin .acc-row.od-row-on')?.dataset.person ?? null
/* the pair in the top bar, or the board's own */
const pair = async (which: 'Undo' | 'Redo', where = '.topbar') => {
  await press([...document.querySelectorAll<HTMLButtonElement>(`${where} button`)].find(b => (b.getAttribute('aria-label') || b.title || '').startsWith(which)) ?? null, which)
  await act(async () => { await new Promise(r => setTimeout(r, 5)) }); await settle()
}
const ok = (r: unknown) => expect(r, 'SET-UP').toBeNull()
const elsewhere = async (page = 'editsched') => { await doing(() => setPage(page)); expect(CURPAGE).toBe(page) }

/* the rows' boxes, in place of a layout: a window 800 high, every row 40 high, the man `pid` at `top` */
const boxes = (pid: string, top: number, h = 40) => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const t = this.matches('.acc-row') ? ((this as HTMLElement).dataset.person === pid ? top : 300) : 0, hh = this.matches('.acc-row') ? h : 0
    return { top: t, bottom: t + hh, height: hh, width: 100, left: 0, right: 100, x: 0, y: t, toJSON: () => ({}) } as DOMRect
  })
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })
}
const STEPS: [string, () => string | null, string][] = [
  ['his role', () => saveAccess(ACCT.ranger, { role: 'admin' }), RANGER],
  ['his sign-in name', () => updateAccount(ACCT.ranger, { name: 'ranger.two@mail' }), RANGER],
  ['his account suspended', () => updateAccount(ACCT.ranger, { on: false }), RANGER],
  ['his View of 149', () => saveAccess(ACCT.ranger, { grants: { [U149]: 'view' } } as any), RANGER],
  ['a master admin made', () => saveAccess(ACCT.hunter, { role: 'admin', master: true }), HUNTER],
]
describe.each(STEPS)('%s, pressed on another page', (_n, change, pid) => {
  it('Undo, and Redo after it, open Users at his row, ringed', async () => {
    await app('saber')
    await doing(() => ok(change()))
    await elsewhere()
    boxes(pid, 900)
    await pair('Undo')
    expect([CURPAGE, ringed()]).toEqual(['admin', [pid]])
    expect(scrolled.at(-1)).toEqual({ pid, block: 'center' })
    await elsewhere('quals')
    scrolled = []
    await pair('Redo')
    expect([CURPAGE, ringed(), scrolled.at(-1)?.pid]).toEqual(['admin', [pid], pid])
  })
})
describe('from another page', () => {
  it('pressed on the Scheduler Board, as the walk met it', async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.ranger, { role: 'admin' })))
    await doing(() => { setPage('editsched'); setBoardDay(0) })
    await pair('Undo', '#schedBoard, .sb-top')
    expect([CURPAGE, ringed()]).toEqual(['admin', [RANGER]])
  })
  it('a sign-in given: its Undo lands at the man, who has none again', async () => {
    await app('saber'); await goAdmin()
    const pid = Object.keys(PEOPLE).find(id => !accountOfPid(id) && !!row(id))!
    await doing(() => ok(addAccount('new.man@mail', pid, 'main')))
    await elsewhere()
    await pair('Undo')
    expect([accountOfPid(pid) ?? null, ringed()]).toEqual([null, [pid]])
  })
  it('another squadron’s man (his View of 142 taken back): his squadron’s heading opens, his row ringed', async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.kestrel, { grants: { u142: 'view' } } as any)))
    await elsewhere()
    await pair('Undo')
    expect(ringed()).toEqual([KESTREL])
    expect($('[data-fold="u149"]')?.getAttribute('aria-expanded')).toBe('true')
  })
  it('a request declined, then back: it names nobody of the list, so Users opens at its top, where the request stands', async () => {
    signInAs('newface@mail'); ok(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' } as any, 'u142'))
    await app('saber')
    await doing(() => ok(declineRequest(ACCESS_REQS[0]!.id)))
    await elsewhere()
    await pair('Undo')
    expect([CURPAGE, ACCESS_REQS.length, ringed(), scrolled]).toEqual(['admin', 1, [], []])
    expect($('#accWaitHead')).not.toBeNull()
  })
  it('a request given access to a man on the roster: its Undo lands at him', async () => {
    signInAs('newface@mail'); ok(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' } as any, 'u142'))
    await app('saber'); await goAdmin()
    const pid = Object.keys(PEOPLE).find(id => !accountOfPid(id) && !!row(id))!
    await doing(() => ok(approveRequest(ACCESS_REQS[0]!.id, pid, 'main')))
    await elsewhere()
    await pair('Undo')
    expect([ACCESS_REQS.length, ringed()]).toEqual([1, [pid]])
  })
})

describe('pressed on Users itself', () => {
  /* Hunter's row stands open with something typed, a search and a Filter tick on; the step is Ranger's */
  const world = async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.ranger, { role: 'admin' })))
    await goAdmin()
    await press($(`#page-admin .acc-row[data-person="${HUNTER}"] .acc-tap`), 'Hunter’s row')
    await typeIn('#accEdName', 'typed@mail')
  }
  it('another man’s open row, what is typed in it, the search and the ticks all stay, and no ring is drawn', async () => {
    await world()
    await press($('#accFilter'), 'Filter'); await press($('#accFilterPanel [data-ftick="seat:Pilots"]'), 'Pilots')
    await typeIn('#accFind', 'n')
    const before = [openRow(), ($('#accEdName') as HTMLInputElement)?.value, $('#accFilter')?.textContent]
    await pair('Undo')
    expect(accountById(ACCT.ranger)!.role).toBe('main')
    expect([openRow(), ($('#accEdName') as HTMLInputElement)?.value, $('#accFilter')?.textContent]).toEqual(before)
    expect([($('#accFind') as HTMLInputElement).value, ringed()]).toEqual(['n', []])
  })
  it.each([['above the screen', -200, 40, true], ['below its foot', 900, 40, true], ['in view', 300, 40, false], ['partly in view', 780, 40, false]] as const)(
    'the changed man %s', async (_w, top, h, moves) => {
      await world()
      scrolled = []
      boxes(RANGER, top, h)
      await pair('Undo')
      expect(scrolled).toEqual(moves ? [{ pid: RANGER, block: 'nearest' }] : [])
      expect([openRow(), ringed()]).toEqual([HUNTER, []])
    })
  it('behind the page’s pinned rows is out of view too', async () => {
    await world()
    scrolled = []
    boxes(RANGER, 20)
    document.documentElement.style.setProperty('--pin-band', '64px')
    const set = vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty').mockImplementation(() => {})
    await pair('Undo')
    set.mockRestore()
    document.documentElement.style.removeProperty('--pin-band')
    expect(scrolled).toEqual([{ pid: RANGER, block: 'nearest' }])
  })
  it('a man the search hides moves nothing, and the search stays', async () => {
    await world()
    await typeIn('#accFind', 'hunter')
    scrolled = []
    boxes(RANGER, 900)
    await pair('Undo')
    expect([scrolled, ($('#accFind') as HTMLInputElement).value, openRow()]).toEqual([[], 'hunter', HUNTER])
  })
})
describe('pressed on another part of Admin', () => {
  it('opens Users with a row held open there still open, and no ring', async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.ranger, { role: 'admin' })))
    await goAdmin()
    await press($(`#page-admin .acc-row[data-person="${HUNTER}"] .acc-tap`), 'Hunter’s row')
    await press([...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith('Data')) ?? null, 'Data')
    await pair('Undo')
    expect([$('#admUsers')?.classList.contains('on'), openRow(), ringed()]).toEqual([true, HUNTER, []])
  })
})
