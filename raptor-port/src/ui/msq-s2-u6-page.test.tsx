// @vitest-environment jsdom
/* S2 STEP U6, PASS B — A DESKTOP: ADMIN'S LEFT COLUMN AND ITS LIST OF JUMPS UNDER "USERS"; THE TOP ROW STAYING UNDER THE
   TOP BAR. The brief docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md §5 Pass B, §7 "Pass B — a desktop (V36)", its
   decisions 2–4 and §3 R2, R3, R5–R7, R10; his answers of 2 Dec 26 at its head — A (D3102: the top row stays under the top
   bar), C (D3104: the list stays under "Users" on every Admin page), B (D3103: as built in Pass A); Pass 0's report §8, the
   coordinator's answers, governing.
   jsdom draws no layout: where a test needs the page's places (the lit jump by place, the line R5 and R7 share) it stubs
   each heading's box by its id and the window's scroll (`layout`, below); whether anything truly stays put, leaks or runs
   smoothly is the browser's (the drawing check, the sweep, the walk — §7's last paragraph).
   The world (withThird): Kestrel, 149's admin, on 149 — Raven posting out (4 Jan) and Heron posting in (14 Dec), as Pass A
   sets them, so all four jumps stand: People, Outgoing 1, Incoming 1, "From other squadrons" 3. Each test seen failing
   first on the page as Pass A left it, except where named "pin:". */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import * as K from '../test-support/msq-guard-testkit'
import { AdminPage, CATS } from './AdminPage'
import { useVersion } from './useStore'
import { HOOKS } from '../engine/hooks'
import { accountsLoad, requestAccess, unseenRequests } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { archivePerson, restoreArchivedPerson, postOut, undoPostOut } from '../leavewar/sync'
import { clearAdminOpen, setPage } from '../state/view'
import { switchRoleView } from '../state/store'
import { workOn } from './guard'
import { changedWhileOpenWords } from './useraccess-model'
import { openAdminUsers } from './adminopen'
import { nameToId } from '../engine/people'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* THE ROWS' DRAWS, COUNTED (§7: "the page's rows are not drawn again by a change of the lit jump or the white"): every
   row of People, Outgoing and Incoming asks its posting note once a draw (UsersPanel's PersonRow → postingHeldNote) */
const draws = vi.hoisted(() => ({ n: 0 }))
vi.mock('../leavewar/sync', async orig => {
  const m: any = await orig()
  return { ...m, postingHeldNote: (...a: any[]) => { draws.n++; return m.postingHeldNote(...a) } }
})

withThird()
const realRect = Element.prototype.getBoundingClientRect
const realFocus = HTMLElement.prototype.focus
const phone0 = HOOKS.isPhone
afterEach(async () => {
  Element.prototype.getBoundingClientRect = realRect
  HTMLElement.prototype.focus = realFocus
  delete (HTMLElement.prototype as any).scrollIntoView
  delete (window as any).IntersectionObserver
  delete (window as any).matchMedia
  HOOKS.isPhone = phone0
  document.documentElement.style.removeProperty('--topbar-h')
  clearAdminOpen()
  await K.guardTeardown()
  cleanup()
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() })
})

const reload = () => { unitsLoad(); accountsLoad() }
/* Kestrel on 149 with all four jumps (Pass A's world) */
function kestrel149() {
  signInAs('kestrel')
  expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven posts out').toBe(true)
  expect(archivePerson('her9').bad, 'setup: Heron archived').toBeNull()
  expect(restoreArchivedPerson('her9', '2026-12-14'), 'setup: Heron back from 14 Dec').toBe(true)
  reload(); signInAs('kestrel'); notify()
}
/* the timers the jumps keep (rest, the white, the latest start) and a frame, faked — the world's clock kept as it stands */
const timers = () => vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'], now: Date.now() })
const tick = async (ms: number) => { await act(async () => { vi.advanceTimersByTime(ms) }) }

/* THE PAGE'S PLACES, STUBBED (jsdom draws none): each box by its element's id; the window's height, its scroll and the
   document's height; the top bar's height on the root as the app's wireTopbarVar writes it. #accTop 36 tall, so the
   pinned foot is the bar + 61 (decision 6 as Pass 0 §8 answer 1 shapes it) and R5's stopping line the bar + 69. */
type Box = { top: number; height?: number }
let BOX: Record<string, Box> = {}
function layout(b: Record<string, Box>, s: { y?: number; doc?: number; vh?: number; bar?: number } = {}) {
  BOX = { accTop: { top: 0, height: 36 }, ...b }
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const x = BOX[(this as HTMLElement).id]
    const top = x?.top ?? 0, height = x ? x.height ?? 20 : 0
    return { top, bottom: top + height, height, left: 0, right: 0, width: 0, x: 0, y: top, toJSON() { return {} } } as DOMRect
  }
  Object.defineProperty(window, 'innerHeight', { value: s.vh ?? 730, configurable: true })
  Object.defineProperty(window, 'scrollY', { value: s.y ?? 0, configurable: true, writable: true })
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: s.doc ?? 3000, configurable: true })
  document.documentElement.style.setProperty('--topbar-h', `${s.bar ?? 57}px`)
}
/* the place rule gives "People" (its heading above the line, the others below it) */
const PEOPLE_PLACE = { accPeopleHead: { top: 60 }, accOutHead: { top: 300 }, accInHead: { top: 500 }, accOtherHead: { top: 700 } }
/* …and "Outgoing" (its heading past the line, Incoming's not) */
const OUT_PLACE = { accPeopleHead: { top: -900 }, accOutHead: { top: 100 }, accInHead: { top: 400 }, accOtherHead: { top: 600 } }

/* the scroll calls asked of the page, and where the keys were moved */
function spies() {
  const runs: { id: string; o: any }[] = []
  ;(HTMLElement.prototype as any).scrollIntoView = function (this: HTMLElement, o: any) { runs.push({ id: this.id, o }) }
  const focused: { id: string; o: any }[] = []
  HTMLElement.prototype.focus = function (this: HTMLElement, o?: any) {
    focused.push({ id: this.id || this.closest('[id]')?.id || '', o }); realFocus.call(this, o)
  }
  return { runs, focused, runsTo: () => runs.filter(r => /^acc(People|Out|In|Other)Head$/.test(r.id)) }
}

function Admin() { useVersion(); return <div id="page-admin"><AdminPage /></div> }
function admin() {
  const page = render(<Admin />)
  const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)]
  const press = async (el: Element | null) => {
    expect(el, 'the control is drawn').not.toBeNull()
    await act(async () => { fireEvent.pointerDown(el!); fireEvent.mouseDown(el!); fireEvent.mouseUp(el!); fireEvent.click(el!) })
  }
  /* a press by the keys: Enter (or Space) on it, then the click the browser sends for it */
  const keyPress = async (el: Element | null, key = 'Enter') => {
    expect(el, 'the control is drawn').not.toBeNull()
    await act(async () => { fireEvent.keyDown(el!, { key }); fireEvent.click(el!, { detail: 0 }) })
  }
  const cat = (label: string) => $$('.adm-cat').find(b => b.querySelector('.adm-cat-l')?.firstChild?.textContent === label) ?? null
  const list = () => $('.adm-jumps')
  const jump = (k: string) => $(`.adm-jumps [data-jump="${k}"]`)
  const jumps = () => $$('.adm-jumps [data-jump]').map(b => b.dataset.jump!)
  const lit = () => $$('.adm-jumps [data-jump][aria-current]').map(b => b.dataset.jump!)
  const white = () => $$('[data-jumpwhite]').map(e => `${e.id}:${e.dataset.jumpwhite}`)
  const scroll = async () => { await act(async () => { window.dispatchEvent(new Event('scroll')) }) }
  const wheel = async (on: Element | null = document.body) => { await act(async () => { on!.dispatchEvent(new Event('wheel', { bubbles: true })) }) }
  return { page, $, $$, press, keyPress, cat, list, jump, jumps, lit, white, scroll, wheel }
}

describe('Pass B — the column (decisions 3, 4; R3; V36)', () => {
  it('its entries are the list CATS, in order, each a button with its name; `.adm-cat` matches those buttons and nothing else', async () => {
    kestrel149()
    const a = admin()
    const cats = a.$$('.adm-rail .adm-cat')
    expect(cats.map(b => b.tagName)).toEqual(CATS.map(() => 'BUTTON'))
    expect(cats.map(b => b.querySelector('.adm-cat-l')!.firstChild!.textContent)).toEqual(CATS.map(c => c.label))
    expect(a.$$('.adm-cat').length, '.adm-cat is the entries\' buttons alone — never a jump, never the card').toBe(CATS.length)
    expect(a.$$('.adm-jumps .adm-cat, .adm-cat .adm-jumps').length).toBe(0)
  })
  it('the Users entry: its button keeps the class, `.on`, `aria-current` and its words; it stands in a card with the list after it — no button inside a button (decision 3)', async () => {
    kestrel149()
    const a = admin()
    const btn = a.cat('Users')!
    expect([btn.classList.contains('on'), btn.getAttribute('aria-current'), btn.querySelector('.adm-cat-s')!.textContent]).toEqual([true, 'page', 'Sign-in and roster'])
    const card = btn.parentElement!
    expect(card.classList.contains('adm-catcard')).toBe(true)
    expect(card.classList.contains('on'), 'the card draws the lit look while Users is open').toBe(true)
    expect([...card.children].indexOf(btn)).toBe(0)
    expect(btn.querySelector('.adm-jumps'), 'the list is not inside the button').toBeNull()
    expect(card.querySelector('.adm-jumps')).not.toBeNull()
  })
  it('a press on the Users entry\'s button from Squadrons opens Users (every reader that presses the entry still presses the entry, never a jump)', async () => {
    kestrel149()
    const a = admin()
    await a.press(a.cat('Squadrons'))
    expect(a.$('#admSquadrons')!.classList.contains('on')).toBe(true)
    await a.press(a.cat('Users'))
    expect([a.$('#admUsers')!.classList.contains('on'), a.$('.adm-pane-head h3')!.textContent]).toEqual([true, 'Users'])
  })
  it('pin: the waiting badge and "n waiting for access" on the Users entry, as today', async () => {
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u149'), 'setup: Newface asks to join 149').toBeNull()
    signInAs('kestrel')
    const a = admin()
    const btn = a.cat('Users')!
    expect([btn.querySelector('.navbadge')?.textContent, btn.querySelector('.adm-cat-s')!.textContent]).toEqual(['1', '1 waiting for access'])
  })
})

describe('Pass B — the list under "Users" (R2; §4; answer C, D3104)', () => {
  it('a list (no spoken name of its own — his D3124), one button a jump, the words and counts as §4, "People" lit at the top and marked current', async () => {
    kestrel149()
    const a = admin()
    const l = a.list()!
    expect(l.tagName).toBe('UL')
    expect(a.$$('.adm-jumps > li > button').map(b => b.textContent)).toEqual([
      `People ${a.$('#accPeopleHead')!.textContent!.replace('People · ', '')}`, 'Outgoing 1', 'Incoming 1', 'From other squadrons 3'])
    expect(a.lit()).toEqual(['people'])
    expect(a.jump('people')!.getAttribute('aria-current')).toBe('location')
  })
  it('— changes at his question C (U6): with Squadrons open the list stands, the same list, none lit; back on Users, People lit again', async () => {
    kestrel149()
    const a = admin()
    const l = a.list()
    await a.press(a.cat('Squadrons'))
    expect([a.list(), a.jumps(), a.lit()]).toEqual([l, ['people', 'outgoing', 'incoming', 'others'], []])
    await a.press(a.cat('Squadron config'))
    expect([a.list(), a.lit()]).toEqual([l, []])
    await a.press(a.cat('Data'))
    expect([a.list(), a.lit()]).toEqual([l, []])
    await a.press(a.cat('Users'))
    expect([a.list(), a.lit()]).toEqual([l, ['people']])
  })
  it('the list standing on Squadrons does not make Users "on his screen": a waiting request stays new for him (D216, D227)', async () => {
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u149')).toBeNull()
    signInAs('kestrel')
    const a = admin()
    await a.press(a.cat('Squadrons'))
    expect(a.list(), 'premise: the list stands').not.toBeNull()
    /* (the page opened on Users, so it was marked seen there first: a second request, made while Squadrons is open) */
    signInAs('second@mail', 'x')
    expect(requestAccess({ cs: 'Second', ini: 'SE', seat: 'FCP', cat: 'C' }, 'u149')).toBeNull()
    signInAs('kestrel')
    await act(async () => { notify() })
    expect(unseenRequests().map(r => r.cs)).toEqual(['Second'])
  })
})

describe('Pass B — where the list is never drawn (R2, R7 point 0; the security reader\'s cases, D1411)', () => {
  it('at a phone\'s width: no list on Admin\'s first screen, none once Users is drilled into, and no jump the keys can reach', async () => {
    kestrel149()
    HOOKS.isPhone = () => true
    const a = admin()
    expect([a.list(), a.$$('[data-jump]').length]).toEqual([null, 0])
    await a.press(a.cat('Users'))
    expect([a.list(), a.$$('[data-jump]').length]).toEqual([null, 0])
  })
  it('the window drawn under 821px while the list stands: the list goes, and back over 821 it is drawn again, nothing held', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const s = spies()
    const a = admin()
    await a.press(a.jump('incoming'))
    expect(a.lit()).toEqual(['incoming'])
    HOOKS.isPhone = () => true
    await act(async () => { window.dispatchEvent(new Event('resize')) })
    expect(a.list()).toBeNull()
    HOOKS.isPhone = () => false
    await act(async () => { window.dispatchEvent(new Event('resize')) })
    expect(a.lit(), 'the hold dropped with the list').toEqual(['people'])
    expect(s.runsTo().length).toBe(1)
  })
  it('the member view switched on: the Admin page and the list are gone; switched back and Admin entered again: the list afresh, People lit, nothing held', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    await K.app('hunter')
    signInAs('kestrel'); await K.doing(() => {})
    await K.goAdmin()
    await act(async () => { fireEvent.click(document.querySelector('.adm-jumps [data-jump="incoming"]')!) })
    expect(document.querySelector('.adm-jumps [aria-current]')?.getAttribute('data-jump')).toBe('incoming')
    await act(async () => { await switchRoleView() })
    expect([document.querySelector('#admUsers'), document.querySelector('.adm-jumps')], 'the member view: no Admin page, no list').toEqual([null, null])
    await act(async () => { await switchRoleView() })
    await K.doing(() => setPage('admin'))
    expect([...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.getAttribute('data-jump'))).toEqual(['people'])
  })
  it('Admin left and entered again: the list afresh, People lit, nothing held', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    await K.app('hunter')
    signInAs('kestrel'); await K.doing(() => {})
    await K.goAdmin()
    await act(async () => { fireEvent.click(document.querySelector('.adm-jumps [data-jump="incoming"]')!) })
    await K.doing(() => setPage('quals'))
    expect(document.querySelector('.adm-jumps')).toBeNull()
    await K.doing(() => setPage('admin'))
    expect([...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.getAttribute('data-jump'))).toEqual(['people'])
  })
  for (const who of ['kestrel', 'hunter', 'saber', 'mako'] as const) {
    it(`${who} on his own page: every jump's count equals the heading he is shown`, async () => {
      signInAs(who)
      const a = admin()
      const heads: Record<string, string> = { people: '#accPeopleHead', outgoing: '#accOutHead', incoming: '#accInHead', others: '#accOtherHead' }
      for (const k of a.jumps()) {
        const words = a.$(heads[k]!)!.textContent!
        const n = /· (\d+)$/.exec(words)?.[1] ?? '0'
        expect(a.jump(k)!.querySelector('.adm-jump-n')!.textContent, `${who}: ${k} — "${words}"`).toBe(n)
      }
      expect(a.jumps()[0]).toBe('people')
    })
  }
})

describe('Pass B — a press (R5, R6; the hold, R7 point 2)', () => {
  it('its heading asked into view, smooth, to its start; the jump lit at the press', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const s = spies()
    const a = admin()
    await a.press(a.jump('incoming'))
    expect(s.runsTo()).toEqual([{ id: 'accInHead', o: { block: 'start', behavior: 'smooth' } }])
    expect(a.lit()).toEqual(['incoming'])
  })
  it('with less motion: there at once (no smooth run)', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    ;(window as any).matchMedia = (q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} })
    const s = spies()
    const a = admin()
    await a.press(a.jump('outgoing'))
    expect(s.runsTo()).toEqual([{ id: 'accOutHead', o: { block: 'start', behavior: 'auto' } }])
  })
  it('a folded group: opened first, as his own press of its heading would, then run to', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const s = spies()
    const a = admin()
    await a.press(a.$('[data-group="outgoing"]'))
    expect(a.$('[data-group="outgoing"]')!.getAttribute('aria-expanded'), 'premise: Outgoing folded').toBe('false')
    await a.press(a.jump('outgoing'))
    expect(a.$('[data-group="outgoing"]')!.getAttribute('aria-expanded')).toBe('true')
    expect(s.runsTo().map(r => r.id)).toEqual(['accOutHead'])
  })
  it('an open row with a change: untouched — still open, his typing kept, nothing counted anew, no note', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    const a = admin()
    await a.press(a.$(`[data-person="${PID.osprey}"] .acc-tap`))
    await act(async () => { fireEvent.change(a.$('#accEdName')!, { target: { value: 'typed@mail' } }) })
    expect(workOn('userrow'), 'premise: the row holds a change').toBe(true)
    await a.press(a.jump('others'))
    await a.press(a.jump('people'))
    expect([(a.$('#accEdName') as HTMLInputElement | null)?.value, workOn('userrow')]).toEqual(['typed@mail', true])
    expect(vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords('Osprey')).length).toBe(0)
  })
  it('a grey jump (its group hidden by the search) pressed: nothing — no run, not lit', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const s = spies()
    const a = admin()
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'rav' } }) })
    const inc = a.jump('incoming')!
    expect([inc.getAttribute('aria-disabled'), a.jumps()], 'premise: grey, where it stood').toEqual(['true', ['people', 'outgoing', 'incoming', 'others']])
    await a.press(inc)
    expect([s.runsTo().length, a.lit()]).toEqual([0, ['outgoing']])
  })
})

describe('Pass B — the keys after a press (R10)', () => {
  it('Enter on "Incoming": the keys on its heading\'s fold button, the move asking no scroll of its own', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const s = spies()
    const a = admin()
    await a.keyPress(a.jump('incoming'))
    expect(document.activeElement).toBe(a.$('[data-group="incoming"]'))
    expect(s.focused.at(-1)!.o).toEqual({ preventScroll: true })
  })
  it('Space on "People": the keys on "People · n" itself', async () => {
    kestrel149()
    layout(OUT_PLACE)
    const s = spies()
    const a = admin()
    await a.keyPress(a.jump('people'), ' ')
    expect(document.activeElement).toBe(a.$('#accPeopleHead'))
    expect(s.focused.at(-1)!.o).toEqual({ preventScroll: true })
  })
  it('a pointer press on "Outgoing": the keys where the press put them — never on the fold button', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    const a = admin()
    a.jump('outgoing')!.focus()
    await a.press(a.jump('outgoing'))
    expect(document.activeElement).toBe(a.jump('outgoing'))
    expect(document.activeElement).not.toBe(a.$('[data-group="outgoing"]'))
  })
})

describe('Pass B — the hold\'s end (R7 point 2; fake timers, each from a press of "Incoming", the place giving "People")', () => {
  async function held() {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    expect(a.lit(), 'premise: lit by the press').toEqual(['incoming'])
    return a
  }
  it('scroll events from the run (each inside 120ms of the last): still lit', async () => {
    const a = await held()
    for (let i = 0; i < 5; i++) { await tick(60); await a.scroll() }
    await tick(16)
    expect(a.lit()).toEqual(['incoming'])
  })
  it('the run at rest, then a scroll event with no input before it: the place decides', async () => {
    const a = await held()
    await a.scroll(); await tick(130)
    await a.scroll(); await tick(16)
    expect(a.lit()).toEqual(['people'])
  })
  it('a wheel turn on the page during the run: the place decides at once', async () => {
    const a = await held()
    await a.scroll(); await tick(40)
    await a.wheel(a.$('#admUsers'))
    expect(a.lit()).toEqual(['people'])
  })
  it('a wheel turn inside the Filter panel, or in the left column, during the run: still lit; then a real scroll after rest: the place decides', async () => {
    const a = await held()
    await a.wheel(a.$('.adm-rail'))
    await a.press(a.$('#accFilter'))
    await a.wheel(a.$('#accFilterPanel'))
    expect(a.lit()).toEqual(['incoming'])
    await tick(200)
    await a.scroll(); await tick(16)
    expect(a.lit()).toEqual(['people'])
  })
  it('after rest: a tap on an empty part of the page, a row opened, Filter pressed, the search typed in (Incoming still showing), a wheel turn moving nothing — each leaves "Incoming" lit', async () => {
    const a = await held()
    await tick(200)
    await a.press(a.$('.adm-pane-body'))
    expect(a.lit(), 'a tap on an empty part').toEqual(['incoming'])
    await a.press(a.$(`[data-person="${PID.osprey}"] .acc-tap`))
    expect(a.lit(), 'a row opened').toEqual(['incoming'])
    await a.press(a.$('#accFilter'))
    expect(a.lit(), 'Filter pressed').toEqual(['incoming'])
    await a.press(a.$('#accFilter'))
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'her' } }) })
    expect(a.lit(), 'the search typed in, Heron still showing under Incoming').toEqual(['incoming'])
    await a.wheel(a.$('#admUsers')); await tick(16)
    expect(a.lit(), 'a wheel turn with no scroll after it').toEqual(['incoming'])
  })
  it('a search that hides its group ends the hold for good: cleared, the place decides', async () => {
    const a = await held()
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'rav' } }) })
    expect(a.lit(), 'Incoming grey, the place among the live: Outgoing alone').toEqual(['outgoing'])
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: '' } }) })
    expect(a.lit()).toEqual(['people'])
  })
})

describe('Pass B — the white (R5; fake timers)', () => {
  it('only once the run has been at rest 120ms — each scroll starts the clock again; it stands a second, then fades and goes', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(100); await a.scroll()
    await tick(100)
    expect(a.white(), 'not yet: a scroll 100ms ago').toEqual([])
    await tick(25)
    expect(a.white()).toEqual(['accInHead:on'])
    await tick(990)
    expect(a.white()).toEqual(['accInHead:on'])
    await tick(20)
    expect(a.white()).toEqual(['accInHead:fade'])
    await tick(310)
    expect(a.white()).toEqual([])
  })
  it('never later than 1.5s after the press, the page still scrolling', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    for (let t = 0; t < 1450; t += 50) { await tick(50); await a.scroll() }
    expect(a.white()).toEqual([])
    await tick(60)
    expect(a.white()).toEqual(['accInHead:on'])
  })
  it('his own scroll ending the hold before the white began: no white', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(50); await a.wheel(a.$('#admUsers'))
    await tick(2000)
    expect(a.white()).toEqual([])
  })
  it('with less motion: the white at the press, a second, then gone with no fade', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    ;(window as any).matchMedia = (q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} })
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    expect(a.white()).toEqual(['accInHead:on'])
    await tick(1010)
    expect(a.white()).toEqual([])
  })
})

describe('Pass B — the newest supersedes (R5; every old timer run out after the newer one)', () => {
  it('a second press inside the white second: the white on the new heading only', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(130)
    expect(a.white()).toEqual(['accInHead:on'])
    await a.press(a.jump('outgoing'))
    expect(a.white(), 'the old white gone at the newer press').toEqual([])
    await tick(130)
    expect(a.white()).toEqual(['accOutHead:on'])
    await tick(3000)
    expect([a.white(), a.lit()]).toEqual([[], ['outgoing']])
  })
  it('two quick presses by the keys: the second\'s jump, heading and keys only', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const s = spies()
    timers()
    const a = admin()
    await a.keyPress(a.jump('incoming'))
    await tick(30)
    await a.keyPress(a.jump('others'))
    await tick(140)
    expect([a.lit(), a.white(), document.activeElement === a.$('[data-group="others"]')]).toEqual([['others'], ['accOtherHead:on'], true])
    await tick(3000)
    expect(a.white()).toEqual([])
    expect(s.focused.filter(f => f.o?.preventScroll).map(f => f.id).at(-1)).toBe('accOtherHead')
  })
  it('a landing on a man in People during a run to "Incoming": People held, Incoming never white, the keys never moved to it', async () => {
    kestrel149()
    layout(OUT_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(40)
    await act(async () => { openAdminUsers({ person: PID.osprey }) })
    expect(a.$(`.acc-row.acc-ring[data-person="${PID.osprey}"]`), 'premise: Osprey ringed on People').not.toBeNull()
    for (let i = 0; i < 40; i++) await tick(100)
    expect([...document.querySelectorAll('[data-jumpwhite]')].length).toBe(0)
    expect([...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.getAttribute('data-jump'))).toEqual(['people'])
    expect(document.activeElement).not.toBe(document.querySelector('[data-group="incoming"]'))
  })
  it('a landing under a squadron\'s fold during a run: nothing held — the place decides — and the older white never shown', async () => {
    kestrel149()
    layout(OUT_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(40)
    /* Bolt — a man of 142 who holds nothing of 149: under "▸ 142" */
    const bolt = nameToId('Bolt')
    expect(bolt, 'premise: Bolt on the roster').toBeTruthy()
    await act(async () => { openAdminUsers({ person: bolt! }) })
    expect(document.querySelector('[data-testid="acc-folds"] .acc-row.acc-ring'), 'premise: ringed under his squadron\'s fold').not.toBeNull()
    for (let i = 0; i < 40; i++) await tick(100)
    expect([...document.querySelectorAll('[data-jumpwhite]')].length).toBe(0)
    expect([...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.getAttribute('data-jump'))).toEqual(['outgoing'])
  })
  it('Users left mid-run: no white, nothing lit, nothing judged until Users is on screen again', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(40)
    await a.press(a.cat('Squadrons'))
    for (let i = 0; i < 30; i++) await tick(100)
    expect([a.white(), a.lit()]).toEqual([[], []])
    await a.press(a.cat('Users'))
    expect(a.lit(), 'the place, the hold gone').toEqual(['people'])
  })
})

describe('Pass B — a jump pressed on another Admin page (answer C, D3104)', () => {
  it('on Squadrons, "Outgoing" pressed: Users opens, and only once it is shown is the run asked; Outgoing lit', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const runs: { id: string; usersOn: boolean }[] = []
    ;(HTMLElement.prototype as any).scrollIntoView = function (this: HTMLElement) {
      runs.push({ id: this.id, usersOn: !!document.querySelector('#admUsers.on') })
    }
    const a = admin()
    await a.press(a.cat('Squadrons'))
    await a.press(a.jump('outgoing'))
    expect([a.$('#admUsers')!.classList.contains('on'), a.cat('Users')!.getAttribute('aria-current')]).toEqual([true, 'page'])
    expect(runs.filter(r => r.id === 'accOutHead')).toEqual([{ id: 'accOutHead', usersOn: true }])
    expect(a.lit()).toEqual(['outgoing'])
  })
})

describe('Pass B — judged with no scroll (R7)', () => {
  it('a draw that brings the next heading past the line lights it (a fold pressed)', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const a = admin()
    expect(a.lit()).toEqual(['people'])
    BOX = { ...BOX, ...OUT_PLACE }
    await a.press(a.$('[data-group="others"]'))
    expect(a.lit()).toEqual(['outgoing'])
  })
  it('a group gone after an Undo (Raven\'s posting out undone): its jump gone, the rule judged again', async () => {
    kestrel149()
    layout(OUT_PLACE)
    const a = admin()
    expect(a.lit()).toEqual(['outgoing'])
    signInAs('kestrel')
    await act(async () => { expect(undoPostOut('rav9'), 'setup: the posting out undone').toBe(true); notify() })
    expect(a.jumps()).toEqual(['people', 'incoming', 'others'])
    expect(a.lit()).toEqual(['people'])
  })
  it('the page\'s rows are not drawn again by a scroll, a change of the lit jump, or the white', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('people'))
    await tick(3000)
    const before = draws.n
    BOX = { ...BOX, ...OUT_PLACE }
    await a.scroll(); await tick(16)
    expect(a.lit(), 'premise: the lit jump changed by the scroll').toEqual(['outgoing'])
    await a.press(a.jump('incoming'))
    await tick(3000)
    expect(draws.n - before).toBe(0)
  })
})

describe('Pass B — answer A on a desktop: the top row stays under the top bar (D3102)', () => {
  it('the root\'s pad — the bar plus the stuck band (#accTop + 25) — set only while Admin → Users is on screen', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const a = admin()
    const pad = () => document.documentElement.style.getPropertyValue('scroll-padding-top')
    expect(pad()).toBe('calc(var(--topbar-h, 0px) + 61px)')
    await a.press(a.cat('Squadrons'))
    expect(pad()).toBe('')
    await a.press(a.cat('Users'))
    expect(pad()).toBe('calc(var(--topbar-h, 0px) + 61px)')
    a.page.unmount()
    expect(pad()).toBe('')
  })
  it('at a phone\'s width no pad is set by Pass B (the phone\'s is C2\'s)', async () => {
    kestrel149()
    HOOKS.isPhone = () => true
    const a = admin()
    await a.press(a.cat('Users'))
    expect(document.documentElement.style.getPropertyValue('scroll-padding-top')).toBe('')
  })
  it('the hairline only while stuck: one watcher on the 1px mark above the row, the bar\'s height + 12 its line', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const made: { margin: string; seen: Element[]; cb: (es: any[]) => void }[] = []
    ;(window as any).IntersectionObserver = class {
      seen: Element[] = []
      constructor(cb: any, o: any) { made.push({ margin: o.rootMargin, seen: this.seen, cb }) }
      observe(el: Element) { this.seen.push(el) }
      disconnect() {}
    }
    const a = admin()
    expect(made.map(m => [m.margin, m.seen.map(e => e.id)])).toEqual([['-69px 0px 0px 0px', ['accStuckMark']]])
    const top = a.$('#accTop')!
    expect(top.hasAttribute('data-stuck')).toBe(false)
    await act(async () => { made[0]!.cb([{ isIntersecting: false, boundingClientRect: { top: 40 }, rootBounds: { top: 69 } }]) })
    expect(top.hasAttribute('data-stuck')).toBe(true)
    await act(async () => { made[0]!.cb([{ isIntersecting: true, boundingClientRect: { top: 80 }, rootBounds: { top: 69 } }]) })
    expect(top.hasAttribute('data-stuck')).toBe(false)
  })
})

describe('Pass B — the stylesheet, read as text', () => {
  const sheet = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const css = sheet('./scheduler/15-admin-help.css')
  /* the rules inside the desktop's @media block (min-width:821px), every one */
  const desk = [...css.matchAll(/@media \(min-width:821px\)\{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n')
  const phone = [...css.matchAll(/@media \(max-width:820px\)\{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n')
  const rule = (src: string, sel: string) => {
    const i = src.indexOf(sel + '{')
    expect(i, `a rule for ${sel}`).toBeGreaterThan(-1)
    return src.slice(i + sel.length + 1, src.indexOf('}', i))
  }
  it('— changes at his question A (U6): at a desktop\'s width the top row is sticky, a few pixels up under the bar — the box at the bar + 12, its fill reaching 16 above it — and the card clips rather than hides', () => {
    expect(rule(desk, '#page-admin #accTop')).toMatch(/position:sticky;top:calc\(var\(--topbar-h,0px\) \+ 12px\)/)
    expect(rule(desk, '#page-admin #accTop::before')).toMatch(/top:-16px;bottom:-12px;background:var\(--panel\)/)
    expect(rule(css, '#page-admin .adm-pane')).toMatch(/overflow:clip/)
    expect(rule(css, '#page-admin .adm-pane')).not.toMatch(/overflow:hidden/)
  })
  it('the hairline under the band only while stuck', () => {
    expect(desk).toMatch(/#page-admin #accTop\[data-stuck\]::after\{[^}]*height:1px;background:var\(--edge\)/)
    expect(desk).not.toMatch(/#page-admin #accTop::after/)
  })
  it('the column sticky under --topbar-h at the gap it has (18 to its title), its own scroll only where taller than the room to the card\'s foot at the page\'s end (the window less the bar, 18 and 138), room for the focus rings', () => {
    const r = rule(desk, '#page-admin .adm-rail')
    expect(r).toMatch(/position:sticky;top:calc\(var\(--topbar-h,0px\) \+ 14px\)/)
    expect(r).toMatch(/padding:4px;margin:-4px/)
    expect(r).toMatch(/max-height:calc\(100dvh - var\(--topbar-h,0px\) - 148px\)/)
    expect(r).toMatch(/overflow-y:auto/)
  })
  it('the Users entry\'s lit look drawn once: inside the card the button\'s own fill and edge are off, the card draws them', () => {
    expect(rule(desk, '#page-admin .adm-catcard>.adm-cat,#page-admin .adm-catcard>.adm-cat.on')).toMatch(/background:transparent;border:0;margin:0/)
    expect(rule(desk, '#page-admin .adm-catcard.on')).toMatch(/background:var\(--raised\);border-color:var\(--edge-2\);border-left-color:var\(--accent\)/)
    expect(rule(css, '#page-admin .adm-catcard')).toMatch(/display:contents/)
    expect(phone).not.toMatch(/adm-jump/)
  })
  it('the four headings\' margin G alone (8px); no pad on any part that does not scroll — the root\'s is set by the page, held to Admin → Users', () => {
    expect(rule(css, '#page-admin #accPeopleHead,#page-admin #accOutHead,#page-admin #accInHead,#page-admin #accOtherHead')).toBe('scroll-margin-top:8px')
    expect(css).not.toMatch(/scroll-padding/)
  })
  it('the white mark: the words in --ink, no glow, no ring; less motion keeps the white and drops the fade', () => {
    const on = rule(css, '#page-admin h4[data-jumpwhite="on"]')
    expect(on).toBe('color:var(--ink)')
    expect(css).toMatch(/#page-admin h4\[data-jumpwhite="fade"\]\{transition:color \.3s ease\}/)
    expect(css).toMatch(/@media \(prefers-reduced-motion:reduce\)\{#page-admin h4\[data-jumpwhite="fade"\]\{transition:none\}\}/)
    expect(css.match(/data-jumpwhite[^{]*\{[^}]*\}/g)!.join('')).not.toMatch(/shadow|outline/)
  })
  it('a lit jump wears the filter chip\'s "on" colours; a grey one 38%', () => {
    expect(rule(css, '#page-admin .adm-jump.on')).toBe('background:rgba(59,198,232,.16);color:var(--accent);border-color:rgba(59,198,232,.6)')
    expect(rule(css, '#page-admin .adm-jump.off')).toMatch(/opacity:\.38/)
  })
})
