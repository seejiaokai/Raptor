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
import { accountsLoad, requestAccess, unseenRequests, addPersonAndAccount } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { archivePerson, restoreArchivedPerson, postOut, undoPostOut } from '../leavewar/sync'
import { clearAdminOpen, setPage } from '../state/view'
import { switchRoleView } from '../state/store'
import { workOn } from './guard'
import { changedWhileOpenWords } from './useraccess-model'
import { openAdminUsers } from './adminopen'
import { nameToId } from '../engine/people'
import { UsersJumps } from './UsersJumps'
import { UsersFilterBox } from './UsersFilter'
import { NO_FILTER, type Jump } from './usersfilter-model'
import { screenBox } from './kbscroll'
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
/* …and "Incoming"'s heading already on its stopping line (the bar 57 + the band 61 + G 8 = 126): a press of it moves
   nothing (U6 fix round 4) */
const IN_AT_STOP = { accPeopleHead: { top: -800 }, accOutHead: { top: -300 }, accInHead: { top: 126 }, accOtherHead: { top: 500 } }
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
  it('a list (no spoken name of its own — his D3161), one button a jump, the words and counts as §4, "People" lit at the top and marked current', async () => {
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
  /* U6 — D2652 way A (Pass C1 re-points the second half): Pass B wrote "no jump the keys can reach" once Users is drilled
     into, before the phone had its own row. Now the phone's row of jumps stands under the search there (R4) — still no
     list in the column, and no jump anywhere but that row; on Admin's first screen still none at all. */
  it('at a phone\'s width: no list on Admin\'s first screen and no jump the keys can reach; drilled into Users, still no list in the column — the only jumps the phone\'s row under the search', async () => {
    kestrel149()
    HOOKS.isPhone = () => true
    const a = admin()
    expect([a.list(), a.$$('[data-jump]').length]).toEqual([null, 0])
    await a.press(a.cat('Users'))
    expect(a.list()).toBeNull()
    expect(a.$$('[data-jump]').length, 'the phone\'s row: four jumps').toBe(4)
    expect(a.$$('[data-jump]').every(b => !!b.closest('#accTop .od-jumps'))).toBe(true)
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
  /* (re-pointed — "U6 fix round 1, F4": written in Pass B as "the keys where the press put them", the keys left on the jump.
     On his PC that was the fault: Space then pressed the jump again by the keys, and the next Space folded its group. The
     keys now leave for the page. Seen red on the fixed code — the jump against the page — before it was changed.) */
  it('a pointer press on "Outgoing": the keys on the page — never on the jump, never on the fold button', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    const a = admin()
    a.jump('outgoing')!.focus()
    await a.press(a.jump('outgoing'))
    expect(document.activeElement).toBe(document.body)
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
  /* — CHANGED IN U6 FIX ROUND 3 (Astra's read, finding 7; R7 point 2: "a turn of the wheel that moves nothing never ends
     it"): this test sent a wheel with no scroll after it and took the hold as ended; now his wheel ends the hold by the
     scroll it makes — a wheel that scrolls the page ends it at once, one that moves nothing does not (the second case). */
  it('a wheel turn on the page during the run that scrolls the page: the place decides at once', async () => {
    const a = await held()
    await a.scroll(); await tick(40)
    await a.wheel(a.$('#admUsers')); await a.scroll()
    expect(a.lit()).toEqual(['people'])
  })
  it('a wheel turn on the page during the run that moves nothing: still lit, and its white comes at rest', async () => {
    const a = await held()
    await a.scroll(); await tick(40)
    await a.wheel(a.$('#admUsers'))
    expect(a.lit()).toEqual(['incoming'])
    await tick(130)
    expect([a.lit(), a.white()]).toEqual([['incoming'], ['accInHead:on']])
  })
  /* (— changed in U6 fix round 3, F3: the run's own scroll comes first here, so the run has moved and comes to rest at
     120ms; a run that moves nothing is the run's until its first scroll or 1.5s — "a press that moves nothing", below) */
  it('a wheel turn inside the Filter panel, or in the left column, during the run: still lit; then a real scroll after rest: the place decides', async () => {
    const a = await held()
    await a.scroll()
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
  /* (— changed in U6 fix round 3, Astra's finding 7: his own scroll is his wheel AND the scroll it makes; a wheel alone,
     moving nothing, no longer ends the hold) */
  it('his own scroll ending the hold before the white began: no white', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(50); await a.wheel(a.$('#admUsers')); await a.scroll()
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
  /* (— changed in U6 fix round 4, R4-3: each run's own scroll now comes before its white — these headings have somewhere
     to go, and a run that is to move turns white at its rest, never at 120ms with nothing yet moved; before, the test
     sent no scroll and read the white at 120ms) */
  it('a second press inside the white second: the white on the new heading only', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await a.scroll(); await tick(130)
    expect(a.white()).toEqual(['accInHead:on'])
    await a.press(a.jump('outgoing'))
    expect(a.white(), 'the old white gone at the newer press').toEqual([])
    await a.scroll(); await tick(130)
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
    /* (— changed in U6 fix round 4, R4-3: the second run's own scroll sent, as above — its white comes at its rest) */
    await a.scroll(); await tick(140)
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
  /* (re-pointed — "U6 fix round 1, F1 F2 F5": written in Pass B as the root's pad "calc(var(--topbar-h, 0px) + 61px)". The
     pad is now two parts — the bar in the root's pad, the band as --pin-band the page's parts carry as their scroll margin
     — the same line; the walk found the whole band in the pad moved the page under the stuck row's own controls. Seen red
     on the fixed code — "var(--topbar-h, 0px)" against "calc(… + 61px)" — before it was changed.) */
  it('the root\'s pad — the bar, and the stuck band (#accTop + 25) as --pin-band — set only while Admin → Users is on screen', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const a = admin()
    const pad = () => { const r = document.documentElement.style; return [r.getPropertyValue('scroll-padding-top'), r.getPropertyValue('--pin-band')] }
    expect(pad()).toEqual(['var(--topbar-h, 0px)', '61px'])
    await a.press(a.cat('Squadrons'))
    expect(pad()).toEqual(['', ''])
    await a.press(a.cat('Users'))
    expect(pad()).toEqual(['var(--topbar-h, 0px)', '61px'])
    a.page.unmount()
    expect(pad()).toEqual(['', ''])
  })
  /* (re-pointed — "U6 — D2652 way A": written in Pass B as "at a phone's width no pad is set by Pass B (the phone's is
     C2's)", before the phone's rows were pinned. Pass C2 sets the phone's own pad (Pass 0 §8 answer 2); what still holds
     is that the desktop's band never stands in for it. Seen red on the C2 build — "+ 21px" against "" — before it was
     changed. Re-pointed again — "U6 fix round 1, F1 F2 F5": the band now --pin-band, the pad the bar; seen red on the
     fixed code first.) */
  it('at a phone\'s width the band set is the phone\'s own — the pinned rows + 21 — never the desktop\'s band (#accTop + 25)', async () => {
    kestrel149()
    HOOKS.isPhone = () => true
    const a = admin()
    await a.press(a.cat('Users'))
    /* (jsdom draws no box: the pinned rows and #accTop both measure 0, so the band's own part is all that shows) */
    expect(document.documentElement.style.getPropertyValue('scroll-padding-top')).toBe('var(--topbar-h, 0px)')
    expect(document.documentElement.style.getPropertyValue('--pin-band')).toBe('21px')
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
  /* (re-pointed — "U6 fix round 1, F1 F2 F5": written in Pass B as "G alone (8px)", the band then in the root's pad. The
     band is now --pin-band, carried by the page's parts and the headings with G added — the same stopping line. Seen red on
     the fixed code — "calc(var(--pin-band,0px) + 8px)" against "8px" — before it was changed.
     Re-pointed again — "U6 fix round 2, F-E1": written as "no scroll padding anywhere in the sheet". The column, the one
     part here that scrolls inside itself, now keeps 4px clear at its head and foot so a ring is never cut at its scroll
     edge; what still holds is that no part that does not scroll carries a pad. Seen red on the fixed code — the
     column's "scroll-padding:4px 0" found — before it was changed.) */
  it('the four headings\' margin the band + G (8px); no pad on any part that does not scroll — the root\'s is set by the page, held to Admin → Users', () => {
    expect(rule(css, '#page-admin #accPeopleHead,#page-admin #accOutHead,#page-admin #accInHead,#page-admin #accOtherHead')).toBe('scroll-margin-top:calc(var(--pin-band,0px) + 8px)')
    expect(css.match(/[^{}]*\{[^{}]*scroll-padding[^{}]*\}/g)?.map(r => r.trim().split('{')[0]), 'the column\'s own, and no other').toEqual(['#page-admin .adm-rail'])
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

/* ================================================================ PASS C1 — A PHONE: THE ROW OF JUMPS AND ITS LOOKS
   The brief §5 Pass C1, §7 "Pass C1 — a phone (V36)", decision 6 as Pass 0 §8 answer 1 confirmed it, §3 R4 with his D3302
   (card 70: two rows of two, then one to a row), D3162 (no spoken names or words — the brief's "the fourth with its full
   name for a screen reader" is void). Not yet pinned (C2's). jsdom draws no layout, so the widths the row measures are
   handed to it (`widths`, below): each measuring copy's width from its words, the row's width as given. */
const PHONE_ROW = '#accTop .od-jumps'
/* THE MEASURES HANDED TO THE ROW: a measuring copy of a jump `px` a letter of its words and count, plus its 4px of side
   padding and edge; its count `px` a letter; the row `row` wide. Every other box as `layout` (or jsdom's nothing). */
function widths(row: number, px = 10) {
  const prior = Element.prototype.getBoundingClientRect
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const el = this as HTMLElement
    const w = el.matches('.od-jumps') ? row
      : el.matches('[data-probe]') ? px * (el.textContent ?? '').length + 4
        : el.matches('[data-probe] .od-jump-n') ? px * (el.textContent ?? '').length : null
    if (w === null) return prior.call(this)
    return { top: 0, bottom: 28, height: 28, left: 0, right: w, width: w, x: 0, y: 0, toJSON() { return {} } } as DOMRect
  }
}
async function phoneUsers() {
  HOOKS.isPhone = () => true
  const a = admin()
  await a.press(a.cat('Users'))
  const row = () => a.$(PHONE_ROW)
  const btns = () => a.$$(`${PHONE_ROW} > [data-jump]`)
  return { ...a, row, btns, look: () => row()?.dataset.look, keys: () => btns().map(b => b.dataset.jump!) }
}

describe('Pass C1 — a phone: where the row stands (decision 6; R4; V36)', () => {
  it('the jumps\' row inside the wrapper that holds the search row and the jumps — "+ Add a person" after the wrapper, outside it; no list in the column', async () => {
    kestrel149()
    const a = await phoneUsers()
    const top = a.$('#accTop')!
    const wrap = top.firstElementChild as HTMLElement
    expect([...top.children].map(e => e.className || e.id)).toEqual(['od-topwrap', 'abtn od-addbtn'])
    expect([...wrap.children].map(e => e.className)).toEqual(['od-findrow', 'od-jumps'])
    expect(a.$('#accAddOpen')!.parentElement).toBe(top)
    expect(a.list(), 'no list in the column').toBeNull()
  })
  it('four buttons, the words §4 gives the phone — People, Outgoing, Incoming, Others — each count its heading\'s; the fourth carries no spoken name (his D3162)', async () => {
    kestrel149()
    const a = await phoneUsers()
    expect(a.btns().map(b => b.querySelector('.od-jump-w')!.textContent)).toEqual(['People', 'Outgoing', 'Incoming', 'Others'])
    const heads = ['#accPeopleHead', '#accOutHead', '#accInHead', '#accOtherHead']
    expect(a.btns().map(b => b.querySelector('.od-jump-n')!.textContent)).toEqual(heads.map(h => /· (\d+)$/.exec(a.$(h)!.textContent!)![1]))
    expect(a.btns().every(b => b.tagName === 'BUTTON' && b.classList.contains('fchip'))).toBe(true)
    expect(a.btns().some(b => b.hasAttribute('aria-label'))).toBe(false)
    expect(a.btns()[0]!.classList.contains('on'), '"People" lit at the top').toBe(true)
  })
  it('three when nobody is leaving — the rest close up', async () => {
    signInAs('kestrel')
    expect(archivePerson('her9').bad).toBeNull()
    expect(restoreArchivedPerson('her9', '2026-12-14')).toBe(true)
    reload(); signInAs('kestrel'); notify()
    const a = await phoneUsers()
    expect(a.keys()).toEqual(['people', 'incoming', 'others'])
  })
  it('two when nobody is leaving or arriving', async () => {
    signInAs('kestrel')
    const a = await phoneUsers()
    expect(a.keys()).toEqual(['people', 'others'])
  })
  it('the Add form open: "+ Add a person" gone, the jumps still there — the wrapper the top row\'s last part', async () => {
    kestrel149()
    const a = await phoneUsers()
    await a.press(a.$('#accAddOpen'))
    expect([a.$('#accAddOpen'), a.$('#accAddBlock') !== null]).toEqual([null, true])
    expect(a.keys()).toEqual(['people', 'outgoing', 'incoming', 'others'])
    expect(a.$('#accTop')!.lastElementChild!.className).toBe('od-topwrap')
  })
  it('a press on the phone\'s "Incoming": its heading asked into view, the jump lit — the same jumps part as the desktop\'s list', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const s = spies()
    const a = await phoneUsers()
    await a.press(a.$(`${PHONE_ROW} > [data-jump="incoming"]`))
    expect(s.runsTo()).toEqual([{ id: 'accInHead', o: { block: 'start', behavior: 'smooth' } }])
    expect(a.btns().filter(b => b.classList.contains('on')).map(b => b.dataset.jump)).toEqual(['incoming'])
  })
})

describe('Pass C1 — the looks, by the widths measured (R4; his D3302; decision 5)', () => {
  /* the world's words and counts: People 8, Outgoing 1, Incoming 1, Others 3 — at 10px a letter, the four with their
     counts 74 / 94 / 94 / 74 wide, without 64 / 84 / 84 / 64 */
  const cases: [string, number, string][] = [
    ['every one fits an equal share (share 94.5)', 396, 'equal'],
    ['one over its share, all with counts fit the row (354 of 360)', 360, 'words'],
    ['with counts they overrun, the bare words fit (314 of 320)', 320, 'bare'],
    ['the bare words overrun; each with its count fits a half (94 of 194)', 194, 'two'],
    ['a half holds each bare label, not with its count (84 of 180 − 6 / 2 = 87)', 180, 'two-bare'],
    ['half a row cannot hold "Outgoing" bare (84 of 160 → 77) — one to a row, counts back (94 of 160)', 160, 'one'],
    ['one to a row, a label with its count wider than the row (94 of 90)', 90, 'one-bare'],
  ]
  for (const [why, row, look] of cases) {
    it(`${why} → ${look}`, async () => {
      kestrel149()
      widths(row)
      const a = await phoneUsers()
      expect(a.look()).toBe(look)
    })
  }
  it('judged again when a count goes 9 → 10: People with its count one letter wider — by words becomes no counts', async () => {
    kestrel149()
    const np = (cs: string) => ({ cs, ini: cs.slice(0, 2).toUpperCase(), seat: 'FCP', cat: 'C' })
    signInAs('kestrel')
    expect(addPersonAndAccount('', np('Zeta'), 'main'), 'setup: a ninth man on People').toBeNull()
    reload(); signInAs('kestrel'); notify()
    widths(360)
    const a = await phoneUsers()
    expect([a.btns()[0]!.querySelector('.od-jump-n')!.textContent, a.look()], 'premise: People 9, by words (354 of 360)').toEqual(['9', 'words'])
    await act(async () => { expect(addPersonAndAccount('', np('Yank'), 'main')).toBeNull(); notify() })
    expect([a.btns()[0]!.querySelector('.od-jump-n')!.textContent, a.look()], 'People 10: 364 of 360').toEqual(['10', 'bare'])
  })
  it('judged again when the row\'s width changes (the phone turned, the page zoomed): a resize with a narrower row', async () => {
    kestrel149()
    widths(396)
    const a = await phoneUsers()
    expect(a.look()).toBe('equal')
    widths(194)
    await act(async () => { window.dispatchEvent(new Event('resize')) })
    expect(a.look()).toBe('two')
  })
  it('a search: the hidden groups\' buttons grey where they stand — none added or removed, the same order; their look unchanged', async () => {
    kestrel149()
    widths(396)
    const a = await phoneUsers()
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'Hun' } }) })
    expect(a.keys()).toEqual(['people', 'outgoing', 'incoming', 'others'])
    expect(a.btns().map(b => b.classList.contains('off'))).toEqual([true, true, true, false])
    expect(a.btns().map(b => b.querySelector('.od-jump-n')!.textContent), 'counts whole').toEqual(['8', '1', '1', '3'])
    expect(a.look()).toBe('equal')
  })
})

describe('Pass C1 — the stylesheet, read as text (decision 6 b; R4)', () => {
  /* (the file's name built, not written whole: Vite rewrites a literal `new URL('./postout.css', …)` into the bundled
     stylesheet's address, which is no file) */
  const name = ['postout', 'css'].join('.')
  const css = readFileSync(fileURLToPath(new URL('./' + name, import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const phone = [...css.matchAll(/@media \(max-width:820px\)\{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n')
  const rule = (src: string, sel: string) => {
    const i = src.indexOf(sel + '{')
    expect(i, `a rule for ${sel}`).toBeGreaterThan(-1)
    return src.slice(i + sel.length + 1, src.indexOf('}', i))
  }
  it('at a desktop\'s width the wrapper is no box — the search, Filter and "+ Add a person" one row as before', () => {
    const outside = css.replace(/@media[^{]*\{[\s\S]*?\n\}/g, '')
    expect(rule(outside, '#page-admin .od-topwrap')).toBe('display:contents')
  })
  it('at a phone\'s width the top row is no box and the wrapper is: the button full width, 8 above it, 12 under the last of them — so the Add form\'s −2 still means 10', () => {
    expect(rule(phone, '#page-admin #accTop')).toBe('display:contents')
    expect(rule(phone, '#page-admin .od-topwrap')).toBe('display:block')
    expect(rule(phone, '#page-admin .od-addbtn')).toMatch(/display:block;width:100%;margin:8px 0 12px/)
    expect(rule(phone, '#page-admin .od-topwrap:last-child')).toBe('margin-bottom:12px')
    expect(rule(css, '#page-admin .od-add')).toBe('margin-top:-2px')
  })
  it('the row: 8 under the search, the app\'s filter chip 28 high, 6 apart, 2px each side, the count paler; grey 38%', () => {
    expect(rule(css, '#page-admin .od-jumps')).toMatch(/display:flex;gap:6px;margin-top:8px/)
    expect(rule(css, '#page-admin .od-jump')).toMatch(/height:28px;padding:0 2px;.*gap:4px;white-space:nowrap/)
    expect(rule(css, '#page-admin .od-jump .od-jump-n')).toMatch(/opacity:\.6/)
    expect(rule(css, '#page-admin .od-jump.off')).toMatch(/opacity:\.38/)
  })
  it('the looks: equal shares; by words; no counts; two rows of two (D3302), the counts back or not; one to a row', () => {
    expect(rule(css, '#page-admin .od-jumps[data-look="equal"]>.od-jump')).toMatch(/flex:1 1 0/)
    expect(rule(css, '#page-admin .od-jumps:is([data-look="words"],[data-look="bare"])>.od-jump')).toMatch(/flex:0 0 auto/)
    expect(rule(css, '#page-admin .od-jumps[data-look^="two"]')).toMatch(/display:grid;grid-template-columns:1fr 1fr/)
    expect(rule(css, '#page-admin .od-jumps[data-look^="one"]')).toMatch(/display:grid;grid-template-columns:1fr/)
    expect(rule(css, '#page-admin .od-jumps:is([data-look="bare"],[data-look$="-bare"])>.od-jump>.od-jump-n')).toBe('display:none')
  })
  /* (found by the first browser run of Pass C1: the measuring copy stands inside the row, and a look's rule written for
     any jump inside the row — a space, not `>` — squeezed the copy to 6px under the equal look, so every width read was
     wrong; at 100% the look came out right by luck) */
  it('every look\'s rule reaches the row\'s own buttons alone, never the hidden measuring copy — which keeps each jump at its words\' width, its count shown', () => {
    const lookRules = [...css.matchAll(/([^{}]*\[data-look[^{]*)\{/g)].map(m => m[1]!.trim())
    expect(lookRules.length, 'premise: the looks\' rules').toBeGreaterThan(3)
    for (const sel of lookRules) expect(sel, sel).not.toMatch(/\]\)? \.od-jump/)
    expect(rule(css, '#page-admin .od-jumps>.od-jumps-probe>.od-jump')).toBe('flex:0 0 auto')
    expect(rule(css, '#page-admin .od-jumps>.od-jumps-probe')).toMatch(/position:absolute;.*width:0;height:0;overflow:hidden;visibility:hidden/)
  })
})

/* ================================================================ PASS C2 — A PHONE: THE PINNED ROWS
   The brief §5 Pass C2, §7 "Pass C2 — a phone", §3 R5 and R8; Pass 0's report §8, the coordinator's answers, governing —
   answer 1 (the part sticks a few pixels up under the bar, 6 on a phone; the hairline only while stuck, by the one
   watcher), answer 2 (the root's pad the bar plus the stuck part's measured height, only while Admin → Users is on his
   screen — now the phone's too). On a phone the pinned part is the wrapper (the search row and the row of jumps): its box
   sticks 10 under the bar, its fill reaching 16 above it (so 6 up under the bar) and 10 under it, then the hairline — the
   band under the bar the wrapper + 21 (93 at its 72, as j6-p-mid draws it). jsdom draws no layout: the wrapper's height
   is handed to it (`wrapH`). Whether it truly stays put and leaks nothing is the sweep's (§7's last paragraph). */
const WRAP = '#accTop > .od-topwrap'
function wrapH(h: number) {
  const prior = Element.prototype.getBoundingClientRect
  Element.prototype.getBoundingClientRect = function (this: Element) {
    if (!(this as HTMLElement).matches(WRAP)) return prior.call(this)
    return { top: 0, bottom: h, height: h, left: 0, right: 0, width: 0, x: 0, y: 0, toJSON() { return {} } } as DOMRect
  }
}
/* (re-pointed — "U6 fix round 1, F1 F2 F5": written in Pass C2 as the root's one pad, "calc(var(--topbar-h, 0px) + 93px)".
   The pad is now two parts — the bar in the root's pad, the band as --pin-band — joined into one string here, the bar
   then the band; the two tests below seen red on the fixed code before this helper and their figures were changed) */
const padNow = () => { const r = document.documentElement.style; return [r.getPropertyValue('scroll-padding-top'), r.getPropertyValue('--pin-band')].filter(Boolean).join(' + ') }

describe('Pass C2 — a phone: the pinned rows counted once, in the root\'s pad (R5; Pass 0 §8 answer 2)', () => {
  it('the root\'s pad on a phone: the bar plus the pinned part\'s measured height — the wrapper + 21 (10 above it under the bar, 10 under it, the hairline) — set only while Users is on his screen', async () => {
    kestrel149()
    layout(PEOPLE_PLACE); wrapH(72)
    HOOKS.isPhone = () => true
    const a = admin()
    expect(padNow(), 'Admin\'s first screen: Users not on his screen').toBe('')
    await a.press(a.cat('Users'))
    expect(padNow()).toBe('var(--topbar-h, 0px) + 93px')
    await a.press(a.$('.adm-back'))
    expect(padNow(), 'back on Admin\'s first screen').toBe('')
    await a.press(a.cat('Users'))
    expect(padNow()).toBe('var(--topbar-h, 0px) + 93px')
    a.page.unmount()
    expect(padNow()).toBe('')
  })
  it('measured again when the pinned part\'s height changes with no draw of the page — the row of jumps turned two rows of two: the pad follows (a watcher on the part itself)', async () => {
    kestrel149()
    layout(PEOPLE_PLACE); wrapH(72)
    const seen: { cb: () => void; on: Element[] }[] = []
    const RO0 = (window as any).ResizeObserver
    ;(window as any).ResizeObserver = class {
      on: Element[] = []
      constructor(cb: () => void) { seen.push({ cb, on: this.on }) }
      observe(el: Element) { this.on.push(el) }
      disconnect() {}
    }
    try {
      HOOKS.isPhone = () => true
      const a = admin()
      await a.press(a.cat('Users'))
      expect(padNow()).toBe('var(--topbar-h, 0px) + 93px')
      const part = a.$(WRAP)!
      const watchers = seen.filter(s => s.on.includes(part))
      expect(watchers.length, 'a watcher on the pinned part').toBe(1)
      wrapH(106)
      await act(async () => { watchers[0]!.cb() })
      expect(padNow()).toBe('var(--topbar-h, 0px) + 127px')
    } finally { (window as any).ResizeObserver = RO0 }
  })
})

describe('Pass C2 — a phone: the hairline only while stuck (R8; Pass 0 §8 answer 1)', () => {
  it('one watcher on the 1px mark above the part, its line the bar + 10 where the wrapper sticks; none on Admin\'s first screen', async () => {
    kestrel149()
    layout(PEOPLE_PLACE); wrapH(72)
    const made: { margin: string; seen: Element[]; cb: (es: any[]) => void }[] = []
    ;(window as any).IntersectionObserver = class {
      seen: Element[] = []
      constructor(cb: any, o: any) { made.push({ margin: o.rootMargin, seen: this.seen, cb }) }
      observe(el: Element) { this.seen.push(el) }
      disconnect() {}
    }
    HOOKS.isPhone = () => true
    const a = admin()
    expect(made.length, 'none while Users is not on his screen').toBe(0)
    await a.press(a.cat('Users'))
    expect(made.map(m => [m.margin, m.seen.map(e => e.id)])).toEqual([['-67px 0px 0px 0px', ['accStuckMark']]])
    const top = a.$('#accTop')!
    expect(top.hasAttribute('data-stuck')).toBe(false)
    await act(async () => { made[0]!.cb([{ isIntersecting: false, boundingClientRect: { top: 40 }, rootBounds: { top: 67 } }]) })
    expect(top.hasAttribute('data-stuck')).toBe(true)
    await act(async () => { made[0]!.cb([{ isIntersecting: true, boundingClientRect: { top: 80 }, rootBounds: { top: 67 } }]) })
    expect(top.hasAttribute('data-stuck')).toBe(false)
  })
})

describe('Pass C2 — a phone: the lit jump\'s line counts the pinned rows (R5, R7 — one line, never two)', () => {
  it('a heading just under the pinned rows — above the bar + the part + G, under the bar + G — lights its jump', async () => {
    kestrel149()
    /* the bar 57, the part 72 → the band's foot 150, the line 158: Outgoing at 140 is past it; under C1's bar-alone line
       (65) it was not */
    layout({ accPeopleHead: { top: -400 }, accOutHead: { top: 140 }, accInHead: { top: 500 }, accOtherHead: { top: 700 } })
    wrapH(72)
    const a = await phoneUsers()
    expect(a.btns().filter(b => b.classList.contains('on')).map(b => b.dataset.jump)).toEqual(['outgoing'])
  })
})

describe('Pass C2 — the Filter panel\'s room follows what he can see (R8; [MSQ-S2-FILTER-CLIPPED])', () => {
  it('the visible screen\'s foot handed to the page while Users is on his screen — the keys up shorten it, and it follows', async () => {
    kestrel149()
    layout(PEOPLE_PLACE); wrapH(72)
    const vv = Object.assign(new EventTarget(), { height: 874, offsetTop: 0, scale: 1 })
    Object.defineProperty(window, 'visualViewport', { value: vv, configurable: true })
    try {
      HOOKS.isPhone = () => true
      const a = admin()
      await a.press(a.cat('Users'))
      const vis = () => a.$('#accTop')!.style.getPropertyValue('--od-vis')
      expect(vis()).toBe('874px')
      vv.height = 538; vv.offsetTop = 20
      await act(async () => { vv.dispatchEvent(new Event('resize')) })
      expect(vis(), 'the keys up: the visible foot, in the layout\'s measure').toBe('558px')
      await a.press(a.$('.adm-back'))
      expect(vis(), 'gone with Users').toBe('')
    } finally { delete (window as any).visualViewport }
  })
})

/* (after the leak check — the coordinator's answer 1, 3 Dec 26: opened at the page's top at 200%, the panel ran 45–68px
   past the screen's foot until the rows stuck; "a panel's last tick and 'Clear all' must be reachable without scrolling the
   page under it": capped to the room under its own top to the visible foot, 8 clear, in every state, pinned or at rest,
   phone and desktop) */
describe('Pass C2 — the Filter panel no taller than the room under its own top, in every state (R8; the coordinator\'s answer 1)', () => {
  /* the panel's top `top` */
  function panelAt(top: number) {
    const prior = Element.prototype.getBoundingClientRect
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if ((this as HTMLElement).id !== 'accFilterPanel') return prior.call(this)
      return { top, bottom: top + 500, height: 500, left: 0, right: 300, width: 300, x: 0, y: top, toJSON() { return {} } } as DOMRect
    }
  }
  for (const [where, phone] of [['a phone', true], ['a desktop', false]] as const) {
    it(`on ${where}, at rest at the page's top: the panel's room is from its own top to the visible foot, 8 clear — and it follows the page and the keys`, async () => {
      kestrel149()
      layout(PEOPLE_PLACE); wrapH(72)
      const vv = Object.assign(new EventTarget(), { height: 437, offsetTop: 0, scale: 1 })
      Object.defineProperty(window, 'visualViewport', { value: vv, configurable: true })
      try {
        HOOKS.isPhone = () => phone
        const a = admin()
        if (phone) await a.press(a.cat('Users'))
        panelAt(177)
        await a.press(a.$('#accFilter'))
        const room = () => a.$('#accFilterPanel')!.style.maxHeight
        expect(room(), 'at rest: 437 − 177 − 8').toBe('252px')
        panelAt(111)
        await a.scroll()
        await act(async () => { await new Promise(r => setTimeout(r, 40)) })
        expect(room(), 'the page scrolled, the rows stuck: 437 − 111 − 8').toBe('318px')
        vv.height = 300
        await act(async () => { vv.dispatchEvent(new Event('resize')) })
        await act(async () => { await new Promise(r => setTimeout(r, 40)) })
        expect(room(), 'the keys up: 300 − 111 − 8').toBe('181px')
      } finally { delete (window as any).visualViewport }
    })
  }
})

describe('Pass C2 — the stylesheet, read as text (R8; Pass 0 §8 answer 1)', () => {
  const name = ['postout', 'css'].join('.')
  const css = readFileSync(fileURLToPath(new URL('./' + name, import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const adm = readFileSync(fileURLToPath(new URL('./scheduler/' + ['15-admin-help', 'css'].join('.'), import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const phone = [...css.matchAll(/@media \(max-width:820px\)\{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n')
  const desk = [...css.matchAll(/@media \(min-width:821px\)\{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n')
  const outside = css.replace(/@media[^{]*\{[\s\S]*?\n\}/g, '')
  const rule = (src: string, sel: string) => {
    const i = src.indexOf(sel + '{')
    expect(i, `a rule for ${sel}`).toBeGreaterThan(-1)
    return src.slice(i + sel.length + 1, src.indexOf('}', i))
  }
  it('the pinned part sticks under --topbar-h on the card\'s own colour: its box 10 under the bar, over the list', () => {
    expect(rule(phone, '#page-admin #accTop>.od-topwrap')).toBe('position:sticky;top:calc(var(--topbar-h,0px) + 10px);z-index:40;background:var(--panel)')
  })
  it('its fill reaches 16 above its box — 6 up under the bar while stuck — edge to edge, and 10 under it; at rest it stops at the card\'s head, never over it (the fill\'s 16 is the card body\'s own padding)', () => {
    expect(rule(phone, '#page-admin #accTop>.od-topwrap::before')).toBe("content:'';position:absolute;z-index:-1;left:-16px;right:-16px;top:-16px;bottom:-10px;background:var(--panel)")
    expect(rule(adm, '#page-admin .adm-pane-body')).toBe('padding:16px')
  })
  it('at rest, "+ Add a person" 8 under it: the fill stops at the button, covering none of it (10 while the Add form is open — the form\'s own 10)', () => {
    expect(rule(phone, '#page-admin #accTop:not([data-stuck])>.od-topwrap:not(:last-child)::before')).toBe('bottom:-8px')
  })
  it('the hairline only while stuck, under the fill', () => {
    expect(rule(phone, '#page-admin #accTop[data-stuck]>.od-topwrap::after')).toBe("content:'';position:absolute;left:-16px;right:-16px;bottom:-11px;height:1px;background:var(--edge)")
    expect(css.replace('#page-admin #accTop[data-stuck]>.od-topwrap::after', '')).not.toMatch(/\.od-topwrap::after/)
  })
  it('the Filter panel, hanging from the pinned search row, no taller than the room from its top to the foot of what he can see, scrolling inside itself — on a phone (the bar + 10 + 36 + 6, and 8 clear) and on a desktop, where the row is pinned too (his D3102: the bar + 12 + 36 + 6, and 8)', () => {
    expect(rule(phone, '#page-admin #accTop .od-fpanel')).toBe('max-height:calc(var(--od-vis,100dvh) - var(--topbar-h,0px) - 60px);overflow-y:auto')
    expect(rule(desk, '#page-admin #accTop .od-fpanel')).toBe('max-height:calc(var(--od-vis,100dvh) - var(--topbar-h,0px) - 62px);overflow-y:auto')
  })
  it('pin — changes at his question A (U6), as he answered it (D3102): at a desktop\'s width the wrapper is no box and nothing here makes it stick — the desktop\'s top row sticks as one (Pass B, 15-admin-help.css)', () => {
    expect(rule(outside, '#page-admin .od-topwrap')).toBe('display:contents')
    expect(outside + desk).not.toMatch(/od-topwrap[^{]*\{[^}]*sticky/)
  })
})

/* U6 PASS E — HIS D3100 AND D3128 ON THE TWO PAGES: Hunter (142's admin) with Pass A's world laid in by Kestrel — Raven
   leaving 149 on 4 Jan, Heron arriving in 149 on 14 Dec (card 72's example). Admin → Squadrons and 142's folded heading for
   149 count as of today — Raven until his date, Heron only from his — "9 people"; the fold opened still lists all ten, and
   Heron's row carries the app's own incoming tag, the very one 149's own page draws for him under Incoming (card 72's A,
   c72-a-open-d.png). Each seen failing first on the page as C2 left it (10, and no tag in the fold). */
describe('Pass E — a man arriving counted from his post-in date, on both pages (his D3100, D3128)', () => {
  it('Admin → Users, Hunter on 142: "▸ 149 · 9 people"; opened, all ten of 149\'s names, Heron\'s row tagged "posting in 14 Dec" — the incoming tag 149\'s own page draws for him, its look and words', async () => {
    kestrel149()
    const own = admin()
    const source = own.$('#accInList [data-person="her9"] .od-po')
    expect(source?.outerHTML, 'setup: 149\'s own page tags Heron under Incoming').toBe('<span class="od-po" data-testid="po-tag-her9">posting in 14 Dec</span>')
    const want = source!.outerHTML
    /* (…and Raven's under Outgoing: since his D3166, 3 Dec 26 — card 84's A — the fold opened is laid out as 149's own
       page, the man leaving wearing that page's tag too; this test's last line said "a man leaving carries none in the
       fold, as built" under D3128, which D3166 narrows: msq-s2-u6c-cards.test.tsx carries the new layout) */
    const wantOut = own.$('#accOutList [data-person="rav9"] .od-po')!.outerHTML
    cleanup()
    signInAs('hunter')
    const a = admin()
    const fold = a.$('[data-testid="acc-folds"] [data-fold="u149"]')
    expect(fold?.textContent).toBe('▸ 149 · 9 people')
    await a.press(fold)
    expect(a.$('[data-testid="acc-folds"] [data-fold="u149"]')!.textContent).toBe('▾ 149 · 9 people')
    const rows = a.$$('[data-testid="acc-folds"] .acc-list[data-unit="u149"] .acc-row')
    expect(rows.length, 'the fold still lists every name').toBe(10)
    const tags = a.$$('[data-testid="acc-folds"] .acc-list[data-unit="u149"] .od-po')
    expect(tags.map(t => [t.closest('[data-person]')!.getAttribute('data-person'), t.outerHTML]), 'Raven tagged under Outgoing, Heron under Incoming, each as 149\'s own page tags him (D3166)').toEqual([['rav9', wantOut], ['her9', want]])
  })
  it('Admin → Squadrons, Hunter: 149\'s row reads "9 people" while Heron\'s post-in is still to come', async () => {
    kestrel149()
    signInAs('hunter')
    const a = admin()
    await a.press(a.cat('Squadrons'))
    expect(a.$('#admSquadrons [data-unit="u149"] .acc-sub')?.textContent).toMatch(/· 9 people$/)
  })
  it('the tag stands 8px from the piece before it on the short row, as on his own squadron\'s row (the row\'s 8px gap — the short row\'s line has none, so it gives the tag its 8px back, as it does the "you" tag)', () => {
    const css = readFileSync(fileURLToPath(new URL('./' + ['postout', 'css'].join('.'), import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    const outside = css.replace(/@media[^{]*\{[\s\S]*?\n\}/g, '')
    const sel = '#page-admin .od-ssub .od-po'
    const i = outside.indexOf(sel + '{')
    expect(i, `a rule for ${sel}`).toBeGreaterThan(-1)
    expect(outside.slice(i + sel.length + 1, outside.indexOf('}', i))).toBe('margin-left:8px')
  })
})

/* U6 PASS E — HIS D3098 (2 Dec 26, card 62 as recommended): a search on Admin → Users cleared while a row is open brings
   that open row into view, so its unsaved pick stays in front of him — "nearest", after the draw that put it back, so it
   stops under the pinned rows (the root's pad, Pass C2) and moves nothing where the row is already in sight. Both devices
   (one page, one rule). The case Pass 0 measured: a row followed into "From other squadrons" while searching (his D3084)
   came back in its fold about 1,240px below. Each seen failing first on the page as Pass C2 left it (no scroll asked). */
describe('Pass E — a cleared search brings the open row into view (his D3098)', () => {
  /* every scroll asked of a man's row: which man, where his row stands, and how */
  function rowRuns() {
    const runs: { pid: string | null; on: boolean; at: string; o: any }[] = []
    ;(HTMLElement.prototype as any).scrollIntoView = function (this: HTMLElement, o: any) {
      const r = this.closest('[data-person]')
      if (!r) return
      runs.push({ pid: r.getAttribute('data-person'), on: r.classList.contains('od-row-on'),
        at: r.closest('[data-testid="acc-folds"]') ? 'fold' : r.closest('[data-testid="acc-others"]') ? 'block' : r.closest('[data-testid="acc-groups"]') ? 'people' : 'other', o })
    }
    return runs
  }
  /* the search changed, then a frame let pass — the row is asked into view on the frame after the draw (so it lands after
     the browser's own moves for the box being typed in — the browser run, build report §8) */
  const find = async (a: ReturnType<typeof admin>, v: string) => {
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: v } }) })
    await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) })
  }
  const pickView = async (a: ReturnType<typeof admin>) => { await a.press(a.$('.acc-edit [data-line="view"]')) }
  it('Osprey\'s row open with a change, a search typed that keeps him ("osp"), then cleared: his open row asked into view, nearest', async () => {
    kestrel149()
    const runs = rowRuns()
    const a = admin()
    await a.press(a.$(`[data-person="${PID.osprey}"] .acc-tap`))
    await act(async () => { fireEvent.change(a.$('#accEdName')!, { target: { value: 'typed@mail' } }) })
    await find(a, 'osp')
    expect(runs, 'typing a search asks no scroll of the row').toEqual([])
    await find(a, '')
    expect(runs).toEqual([{ pid: PID.osprey, on: true, at: 'people', o: { block: 'nearest' } }])
    expect((a.$('#accEdName') as HTMLInputElement).value, 'his change kept').toBe('typed@mail')
  })
  it('a search that hid his open row ("zzqq"), then cleared: the row, back, asked into view', async () => {
    kestrel149()
    const runs = rowRuns()
    const a = admin()
    await a.press(a.$(`[data-person="${PID.osprey}"] .acc-tap`))
    await find(a, 'zzqq')
    expect(a.$(`[data-person="${PID.osprey}"]`), 'premise: the search hides his row').toBeNull()
    await find(a, '')
    expect(runs).toEqual([{ pid: PID.osprey, on: true, at: 'people', o: { block: 'nearest' } }])
  })
  it('the case Pass 0 measured: Hunter\'s short row opened under "▾ 142", View picked; "hun" typed — the row follows him into "From other squadrons" (D3084); cleared — back in 142\'s fold, and asked into view there', async () => {
    kestrel149()
    const runs = rowRuns()
    const a = admin()
    await a.press(a.$('[data-testid="acc-folds"] [data-fold="u142"]'))
    await a.press(a.$(`[data-testid="acc-folds"] [data-person="${PID.hunter}"] .acc-tap`))
    await pickView(a)
    await find(a, 'hun')
    expect(a.$(`[data-testid="acc-others"] [data-person="${PID.hunter}"] .acc-edit`), 'premise: his open row in the block').not.toBeNull()
    await find(a, '')
    expect(a.$(`[data-testid="acc-folds"] [data-person="${PID.hunter}"] .acc-edit`), 'premise: back in his fold').not.toBeNull()
    expect(runs).toEqual([{ pid: PID.hunter, on: true, at: 'fold', o: { block: 'nearest' } }])
  })
  it('pin: no row open — a search cleared asks no scroll', async () => {
    kestrel149()
    const runs = rowRuns()
    const a = admin()
    await find(a, 'osp')
    await find(a, '')
    expect(runs).toEqual([])
  })
  it('pin: a search changed but not cleared ("osp" → "os"), or only spaces left of it, while a row is open — no scroll until it is cleared', async () => {
    kestrel149()
    const runs = rowRuns()
    const a = admin()
    await a.press(a.$(`[data-person="${PID.osprey}"] .acc-tap`))
    await find(a, 'osp')
    await find(a, 'os')
    expect(runs).toEqual([])
    await find(a, '   ')
    expect(runs.map(r => r.pid), 'spaces alone search nothing: the search is cleared').toEqual([PID.osprey])
  })
  it('on a phone the same (one page, one rule)', async () => {
    kestrel149()
    const runs = rowRuns()
    const a = await phoneUsers()
    await a.press(a.$(`[data-person="${PID.osprey}"] .acc-tap`))
    await find(a, 'osp')
    await find(a, '')
    expect(runs).toEqual([{ pid: PID.osprey, on: true, at: 'people', o: { block: 'nearest' } }])
  })
})

/* U6 FIX ROUND 1 — walker D's six on his PC (docs/superpowers/briefs/2026-12-03-msq-s2-u6-walk-d-report.md; the evidence
   sheet §15). Each seen failing first, for its stated reason, on the walked build's code, except where named "pin:". F1, F2
   and F5 are the browser's own scrolling — shown in a real browser (e2e/msq-s2-u6-band.spec.ts); here, what the page hands
   the browser: the root's pad the top bar only, the band under it carried by the Users page's own parts as their scroll
   margin, never by the stuck row's — so the browser never takes the stuck row for a thing hidden under the pad (its caret,
   its focus) and never anchors its scroll on a row below the one pressed. */
describe('U6 fix round 1 — the root\'s pad the top bar only; the band a scroll margin of the parts under it (F1, F2, F5)', () => {
  const both = () => { const r = document.documentElement.style; return [r.getPropertyValue('scroll-padding-top'), r.getPropertyValue('--pin-band')] }
  it('a desktop: the root\'s pad is the top bar\'s own variable, the stuck band (#accTop + 25) handed to the page as --pin-band — both only while Admin → Users is on screen', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const a = admin()
    expect(both()).toEqual(['var(--topbar-h, 0px)', '61px'])
    await a.press(a.cat('Squadrons'))
    expect(both()).toEqual(['', ''])
    await a.press(a.cat('Users'))
    expect(both()).toEqual(['var(--topbar-h, 0px)', '61px'])
    a.page.unmount()
    expect(both()).toEqual(['', ''])
  })
  it('a phone: the same split — the bar in the pad, the pinned rows (the wrapper + 21) as --pin-band', async () => {
    kestrel149()
    layout(PEOPLE_PLACE); wrapH(72)
    HOOKS.isPhone = () => true
    const a = admin()
    await a.press(a.cat('Users'))
    expect(both()).toEqual(['var(--topbar-h, 0px)', '93px'])
  })
  const sheet = (name: string) => readFileSync(fileURLToPath(new URL('./' + name, import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const adm = sheet(['scheduler/15-admin-help', 'css'].join('.'))
  const rule = (src: string, sel: string) => {
    const i = src.indexOf(sel + '{')
    expect(i, `a rule for ${sel}`).toBeGreaterThan(-1)
    return src.slice(i + sel.length + 1, src.indexOf('}', i))
  }
  it('the stylesheet: every part of the Users page carries the band as its scroll margin, the four headings the band + G (8px); the stuck row (a desktop) and the pinned rows (a phone) none — so the browser never counts them as under the pad', () => {
    expect(rule(adm, '#page-admin #admUsers *')).toBe('scroll-margin-top:var(--pin-band,0px)')
    expect(rule(adm, '#page-admin #accPeopleHead,#page-admin #accOutHead,#page-admin #accInHead,#page-admin #accOtherHead')).toBe('scroll-margin-top:calc(var(--pin-band,0px) + 8px)')
    expect(adm.indexOf('#page-admin #admUsers *{'), 'the headings\' rule after the parts\' (one weight, so the later wins)').toBeLessThan(adm.indexOf('#page-admin #accPeopleHead,'))
    const desk = [...adm.matchAll(/@media \(min-width:821px\)\{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n')
    const phone = [...adm.matchAll(/@media \(max-width:820px\)\{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n')
    expect(rule(desk, '#page-admin #admUsers #accTop,#page-admin #admUsers #accTop *')).toBe('scroll-margin-top:0')
    expect(rule(phone, '#page-admin #admUsers #accTop>.od-topwrap,#page-admin #admUsers #accTop>.od-topwrap *')).toBe('scroll-margin-top:0')
  })
})

describe('U6 fix round 1 — a pointer press never gives a jump the keys (F4; R10)', () => {
  it('a mouse press on a jump: its mousedown\'s default is prevented, so the browser leaves the keys where they were — Space then pages down, never presses the jump again', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const a = admin()
    for (const k of ['people', 'outgoing', 'incoming', 'others']) {
      expect(fireEvent.mouseDown(a.jump(k)!), `${k}: the press's default kept`).toBe(false)
    }
  })
  it('the phone\'s row the same', async () => {
    kestrel149()
    HOOKS.isPhone = () => true
    const a = admin()
    await a.press(a.cat('Users'))
    expect(fireEvent.mouseDown(a.$('.od-jumps > [data-jump="incoming"]')!)).toBe(false)
  })
  /* (found by this round's own browser test, on the first fixed build: the keys left on the Users entry by the mouse press
     that opened Users, then a jump pressed by the mouse — Space pressed the Users entry again and the page did not move) */
  it('the keys a pointer press finds elsewhere — on the Users entry the mouse pressed, in the search box — leave for the page, as a press on the page itself would: Space then pages down', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const a = admin()
    for (const at of [a.cat('Users')!, a.$('#accFind')!, a.jump('outgoing')!]) {
      at.focus()
      expect(document.activeElement, 'premise: the keys there').toBe(at)
      await a.press(a.jump('people'))
      expect(document.activeElement, `the keys left ${at.id || at.className}`).toBe(document.body)
    }
  })
})

describe('U6 fix round 1 — a key aimed at the page ends the hold, wherever the keys stand (F3; R7 point 2)', () => {
  async function heldWithKeysOnIt() {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    a.jump('incoming')!.focus()
    await a.press(a.jump('incoming'))
    expect(a.lit(), 'premise: lit by the press').toEqual(['incoming'])
    await a.scroll(); await tick(40)
    return a
  }
  /* (— changed in U6 fix round 3, Astra's finding 7: the key ends the hold by the scroll it makes — the page's scroll now
     follows the key before the place is read; a key that moves nothing leaves the hold, as a wheel does) */
  it('the keys on a jump in a column that does not scroll itself (his PC: it fits): Page Up during the run scrolls the page — the place decides at once, and no white comes later', async () => {
    const a = await heldWithKeysOnIt()
    await act(async () => { fireEvent.keyDown(a.jump('incoming')!, { key: 'PageUp' }) })
    await a.scroll()
    expect(a.lit()).toEqual(['people'])
    await tick(3000)
    expect(a.white()).toEqual([])
  })
  it('pin: the keys on a jump in a column that scrolls itself (taller than its room): Page Up scrolls the column, not the page — still lit', async () => {
    const a = await heldWithKeysOnIt()
    const rail = a.$('.adm-rail')!
    Object.defineProperty(rail, 'scrollHeight', { value: 900, configurable: true })
    Object.defineProperty(rail, 'clientHeight', { value: 400, configurable: true })
    await act(async () => { fireEvent.keyDown(a.jump('incoming')!, { key: 'PageUp' }) })
    expect(a.lit()).toEqual(['incoming'])
  })
})

describe('U6 fix round 1 — "+ Add a person" pressed halfway down brings the page to its top (F6; his D3102)', () => {
  it('a desktop: the page to y 0, the keys in Callsign asking no scroll of their own', async () => {
    kestrel149()
    layout(PEOPLE_PLACE, { y: 1500 })
    const s = spies()
    const to: unknown[][] = []
    const real = window.scrollTo
    window.scrollTo = ((...x: unknown[]) => { to.push(x) }) as typeof window.scrollTo
    try {
      const a = admin()
      await a.press(a.$('#accAddOpen'))
      expect(to).toEqual([[0, 0]])
      expect(document.activeElement).toBe(a.$('#accAddCs'))
      expect(s.focused.at(-1)).toEqual({ id: 'accAddCs', o: { preventScroll: true } })
      expect(s.runs.filter(r => r.id === 'accAddBlock'), 'no "nearest" scroll of the form on a desktop').toEqual([])
    } finally { window.scrollTo = real }
  })
  it('pin: a phone keeps its own — the form brought into sight "nearest"', async () => {
    kestrel149()
    layout(PEOPLE_PLACE, { y: 400 })
    const s = spies()
    HOOKS.isPhone = () => true
    const a = admin()
    await a.press(a.cat('Users'))
    await a.press(a.$('#accAddOpen'))
    expect(s.runs.filter(r => r.id === 'accAddBlock')).toEqual([{ id: 'accAddBlock', o: { block: 'nearest' } }])
  })
})

/* U6 FIX ROUND 2 — the walkers' five on the fixed build (walker P's F-P1 and F-P2, walker E's F-E1 and F-E2, walker Q's
   F-Q1; the evidence sheet docs/handpass/2026-12-03-msq-s2-u6.md §15 "Fix round 2"). F-P1 is the keys' lift's
   (kbscroll.test.ts); what only a browser's own scrolling shows is e2e/msq-s2-u6-fix2.spec.ts. Each test here seen
   failing on the code as fix round 1 left it, except where named "pin:". */
describe('U6 fix round 2 — a held jump stays through a page shortened under him (F-P2; R7 point 2)', () => {
  /* "Incoming" pressed at the page's foot (the page 3000 tall in a 730 window: its travel 2270), the run at rest */
  async function heldAtFoot() {
    kestrel149()
    layout(PEOPLE_PLACE, { y: 2270 })
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await a.scroll(); await tick(200)
    expect(a.lit(), 'premise: held at the foot, the run at rest').toEqual(['incoming'])
    return a
  }
  it('a Filter tick that shortens the page — the browser pulls the page up to its new end by itself, one scroll, no hand: "Incoming" stays lit', async () => {
    const a = await heldAtFoot()
    await a.press(a.$('#accFilter'))
    await a.press(a.$('[data-ftick^="seat:"]'))
    /* the page now 1830 tall: its travel 1100, so the place he stood (2270) is gone and the browser stands it at 1100 */
    layout(PEOPLE_PLACE, { y: 1100, doc: 1830 })
    await a.scroll(); await tick(16)
    expect(a.lit(), 'the page\'s own shrinking is not his scroll').toEqual(['incoming'])
  })
  it('… and his own scroll after it ends the hold as before: the place decides', async () => {
    const a = await heldAtFoot()
    layout(PEOPLE_PLACE, { y: 1100, doc: 1830 })
    await a.scroll(); await tick(16)
    layout(PEOPLE_PLACE, { y: 100, doc: 1830 })              // far from the end: the place gives "People"
    await a.scroll(); await tick(16)
    expect(a.lit()).toEqual(['people'])
  })
  it('pin: a scroll to the page\'s end that the page did not force — the place he stood still there — ends the hold', async () => {
    kestrel149()
    layout(PEOPLE_PLACE, { y: 1500 })
    spies()
    timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await a.scroll(); await tick(200)
    layout(PEOPLE_PLACE, { y: 2270 })
    await a.scroll(); await tick(16)
    expect(a.lit()).not.toEqual(['incoming'])
  })
  it('pin: the page shortened, and a scroll that does not stand it at its new end — his own: the place decides', async () => {
    const a = await heldAtFoot()
    layout(PEOPLE_PLACE, { y: 500, doc: 2900 })               // the new end is 2170; he stands at 500
    await a.scroll(); await tick(16)
    expect(a.lit()).toEqual(['people'])
  })
})

describe('U6 fix round 2 — Users drawn by a window made wider is Users on his screen (F-E2; R2, R5, R7 point 0)', () => {
  const both = () => { const r = document.documentElement.style; return [r.getPropertyValue('scroll-padding-top'), r.getPropertyValue('--pin-band')] }
  it('the phone\'s first Admin screen, the window then drawn to a desktop\'s width: the list of jumps with "People" lit, the root\'s pad and the band set — as by the Users entry', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    HOOKS.isPhone = () => true
    const a = admin()
    expect([a.jumps(), both()], 'premise: the first Admin screen — no jumps, no pad').toEqual([[], ['', '']])
    HOOKS.isPhone = () => false
    await act(async () => { window.dispatchEvent(new Event('resize')) })
    expect(a.jumps()).toEqual(['people', 'outgoing', 'incoming', 'others'])
    expect(a.lit(), 'one jump lit, by place').toEqual(['people'])
    expect(both()).toEqual(['var(--topbar-h, 0px)', '61px'])
  })
  it('… and drawn narrow again, Users never opened on the phone: the first Admin screen — nothing lit, the pad and the band gone', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    const a = admin()
    expect(both(), 'premise: a desktop, Users on screen').toEqual(['var(--topbar-h, 0px)', '61px'])
    HOOKS.isPhone = () => true
    await act(async () => { window.dispatchEvent(new Event('resize')) })
    expect([a.lit(), both()]).toEqual([[], ['', '']])
    expect(a.$$('.od-jumps').length, 'no row of jumps on the first Admin screen').toBe(0)
  })
})

describe('U6 fix round 2 — the list made again from the pinned row keeps the page where it stands (F-Q1)', () => {
  const anchor = () => document.documentElement.style.getPropertyValue('overflow-anchor')
  it('a Filter tick, its untick and "Clear all": the browser\'s own scroll anchoring off for that draw — it would hold a row hidden behind the pinned rows in place and throw the page — and back two frames on', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    timers()
    const a = admin()
    expect(anchor(), 'premise: the browser\'s own at rest').toBe('')
    await a.press(a.$('#accFilter'))
    expect(anchor(), 'the panel opened: the list is not made again').toBe('')
    for (const [what, sel] of [['a tick', '[data-ftick^="seat:"]'], ['its untick', '[data-ftick^="seat:"]'], ['a tick again', '[data-ftick^="seat:"]'], ['"Clear all"', '#accFilterClear']]) {
      await a.press(a.$(sel))
      expect(anchor(), what).toBe('none')
      await tick(40)
      expect(anchor(), `${what}, two frames on`).toBe('')
    }
  })
  it('the search typed and cleared the same', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    timers()
    const a = admin()
    for (const v of ['her', '']) {
      await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: v } }) })
      expect(anchor(), `the search "${v}"`).toBe('none')
      await tick(40)
      expect(anchor()).toBe('')
    }
  })
  it('pin: a row opened, a group folded, a jump pressed — the list not made again — leave the browser\'s anchoring on', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    spies()
    timers()
    const a = admin()
    await a.press(a.$(`[data-person="${PID.osprey}"] .acc-tap`))
    expect(anchor(), 'a row opened').toBe('')
    await a.press(a.$('#accInHead button.od-fold'))
    expect(anchor(), 'a group folded').toBe('')
    await a.press(a.jump('outgoing'))
    expect(anchor(), 'a jump pressed').toBe('')
  })
  it('Users left with the draw still to settle: nothing of it stays on the root', async () => {
    kestrel149()
    layout(PEOPLE_PLACE)
    timers()
    const a = admin()
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'her' } }) })
    expect(anchor()).toBe('none')
    a.page.unmount()
    expect(anchor()).toBe('')
  })
})

describe('U6 fix round 2 — the column\'s focus rings whole at its own scroll edge (F-E1; R3) — the stylesheet, read as text', () => {
  const css = readFileSync(fileURLToPath(new URL(['./scheduler/15-admin-help', 'css'].join('.'), import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const desk = [...css.matchAll(/@media \(min-width:821px\)\{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n')
  it('the column keeps its own 4px clear at its head and foot when the browser brings an entry into view (Tab): a ring 3.2px past the entry is never cut by the column\'s edge', () => {
    const i = desk.indexOf('#page-admin .adm-rail{')
    const r = desk.slice(i, desk.indexOf('}', i))
    expect(r).toMatch(/padding:4px;margin:-4px/)
    expect(r).toMatch(/scroll-padding:4px 0/)
  })
})

/* U6 FIX ROUND 3 — four of the reads of fix round 1's code (Astra's 6 and 7, the fresh Opus's 3, the fresh Fable's F3),
   each reproduced failing first in the repro file on 8640e2e08 and moved here with its fix */
describe('U6 fix round 3 — the Filter panel ends above the keys when the phone gives boxes from the visible top (Astra 6; R8)', () => {
  const vv0 = Object.getOwnPropertyDescriptor(window, 'visualViewport')
  afterEach(() => {
    document.querySelector('[data-kbprobe]')?.remove()
    if (vv0) Object.defineProperty(window, 'visualViewport', vv0)
    else delete (window as any).visualViewport
  })
  it('visible 393 tall, panned 184, the panel\'s top 70 (visible measure): its room is 393 − 70 − 8 = 315 — the app\'s own reading of the visible foot (screenBox), never the pan plus the height', () => {
    const vv = Object.assign(new EventTarget(), { height: 393, offsetTop: 184, offsetLeft: 0, scale: 1 })
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: vv })
    Element.prototype.getBoundingClientRect = function (this: Element) {
      const probe = this.hasAttribute('data-kbprobe')
      const top = probe ? -184 : this.id === 'accFilterPanel' ? 70 : null
      if (top === null) return realRect.call(this)
      const height = probe ? 684 : 500
      return { top, bottom: top + height, left: 0, right: 300, width: 300, height, x: 0, y: top, toJSON() {} } as DOMRect
    }
    render(<UsersFilterBox f={NO_FILTER} onChange={() => {}} unit="u149" cats={['IP', 'IW', 'IR', 'FI', 'A', 'B', 'C', 'D', 'OCU']} />)
    fireEvent.click(document.getElementById('accFilter')!)
    const panel = document.getElementById('accFilterPanel')!
    expect(screenBox(vv).bottom, 'the app\'s own reading of the visible foot').toBe(393)
    expect(panel.style.maxHeight).toBe('315px')
  })
  it('pin: where the boxes are given from the layout\'s top (a desktop, Chromium, the older iPhones — the mark at 0): the pan plus the height, as before — 184 + 393 − 254 − 8 = 315', () => {
    const vv = Object.assign(new EventTarget(), { height: 393, offsetTop: 184, offsetLeft: 0, scale: 1 })
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: vv })
    Element.prototype.getBoundingClientRect = function (this: Element) {
      const probe = this.hasAttribute('data-kbprobe')
      const top = probe ? 0 : this.id === 'accFilterPanel' ? 254 : null
      if (top === null) return realRect.call(this)
      const height = probe ? 684 : 500
      return { top, bottom: top + height, left: 0, right: 300, width: 300, height, x: 0, y: top, toJSON() {} } as DOMRect
    }
    render(<UsersFilterBox f={NO_FILTER} onChange={() => {}} unit="u149" cats={['IP', 'IW', 'IR', 'FI', 'A', 'B', 'C', 'D', 'OCU']} />)
    fireEvent.click(document.getElementById('accFilter')!)
    expect(document.getElementById('accFilterPanel')!.style.maxHeight).toBe('315px')
  })
})

describe('U6 fix round 3 — a wheel or a key that moves nothing, during the run, never ends the hold (Astra 7; R7: "the wheel turned at the page\'s end")', () => {
  const restore: Array<() => void> = []
  afterEach(() => { for (const undo of restore.splice(0).reverse()) undo() })
  function patch(target: object, key: string, value: unknown) {
    const original = Object.getOwnPropertyDescriptor(target, key)
    Object.defineProperty(target, key, { configurable: true, writable: true, value })
    restore.push(() => { if (original) Object.defineProperty(target, key, original); else Reflect.deleteProperty(target, key) })
  }
  const JUMPS: Jump[] = [
    { key: 'people', words: 'People', short: 'People', count: 1, onPage: true, shows: true },
    { key: 'outgoing', words: 'Outgoing', short: 'Outgoing', count: 1, onPage: true, shows: true },
    { key: 'incoming', words: 'Incoming', short: 'Incoming', count: 1, onPage: true, shows: true },
    { key: 'others', words: 'From other squadrons', short: 'Others', count: 1, onPage: true, shows: true },
  ]
  /* a page that cannot move (800 tall in an 800 window), "Incoming" pressed; `scrolls` — whether the input then scrolls */
  function pressed() {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'], now: Date.now() })
    patch(window, 'innerHeight', 800)
    patch(window, 'scrollY', 0)
    patch(document.documentElement, 'scrollHeight', 800)
    patch(window, 'matchMedia', () => ({ matches: false }))
    const into = vi.fn()
    ;(HTMLElement.prototype as any).scrollIntoView = into
    const boxes: Record<string, [number, number]> = { accTop: [70, 36], accPeopleHead: [150, 20], accOutHead: [260, 20], accInHead: [370, 20], accOtherHead: [480, 20] }
    Element.prototype.getBoundingClientRect = function (this: Element) {
      const b = boxes[(this as HTMLElement).id]
      return b ? new DOMRect(0, b[0], 300, b[1]) : realRect.call(this)
    }
    const view = render(
      <div id="page-admin">
        <div id="accTop" />
        <UsersJumps jumps={JUMPS} onUsers openFold={() => {}} landing={null} />
        <h4 id="accPeopleHead">People</h4><h4 id="accOutHead">Outgoing</h4><h4 id="accInHead">Incoming</h4><h4 id="accOtherHead">From other squadrons</h4>
      </div>,
    )
    const incoming = view.container.querySelector<HTMLButtonElement>('[data-jump="incoming"]')!
    act(() => { fireEvent.pointerDown(incoming); fireEvent.mouseDown(incoming); fireEvent.click(incoming, { detail: 1 }) })
    expect(incoming.getAttribute('aria-current'), 'the premise: lit at the press').toBe('location')
    expect(into, 'the premise: the run asked').toHaveBeenCalled()
    const state = () => ({ lit: view.container.querySelector('[data-jump][aria-current]')?.getAttribute('data-jump'), white: document.getElementById('accInHead')?.dataset.jumpwhite, y: window.scrollY })
    return { state }
  }
  const send = (input: 'wheel' | 'PageDown') => {
    if (input === 'wheel') fireEvent.wheel(document.body, { deltaY: 100 })
    else fireEvent.keyDown(document.body, { key: 'PageDown' })
  }
  it.each(['wheel', 'PageDown'] as const)('%s on a page that cannot move, 40ms into the run to Incoming: Incoming stays lit and turns white', input => {
    const p = pressed()
    act(() => { vi.advanceTimersByTime(40); send(input) })
    act(() => { vi.advanceTimersByTime(121) })
    expect(p.state()).toEqual({ lit: 'incoming', white: 'on', y: 0 })
  })
  it.each(['wheel', 'PageDown'] as const)('pin: %s 40ms into the run, and the page scrolls after it — his own scroll: the place decides at once, no white', input => {
    const p = pressed()
    act(() => { vi.advanceTimersByTime(40); send(input); window.dispatchEvent(new Event('scroll')) })
    act(() => { vi.advanceTimersByTime(2000) })
    expect(p.state()).toEqual({ lit: 'people', white: undefined, y: 0 })
  })
})

describe('U6 fix round 3 — a bell\'s landing is not held again by a fresh draw of the jumps after Users was left (the fresh Opus read\'s 3; R7 point 0)', () => {
  const phoneLit = () => [...document.querySelectorAll<HTMLElement>('#accTop .od-jumps [data-jump][aria-current]')].map(b => b.dataset.jump!)
  it('a phone: the bell lands on Raven (Outgoing); back to Admin\'s first screen; Users pressed again inside the ring\'s 6 seconds — the place decides (People)', async () => {
    kestrel149(); layout(PEOPLE_PLACE); spies()
    HOOKS.isPhone = () => true
    const a = admin()
    await act(async () => { openAdminUsers({ person: 'rav9' }) })
    expect(phoneLit(), 'the premise: the landing holds Outgoing').toEqual(['outgoing'])
    await a.press(a.$('.adm-back'))
    expect(a.$$('#accTop .od-jumps').length, 'the premise: Users left').toBe(0)
    await a.press(a.cat('Users'))
    expect(phoneLit()).toEqual(['people'])
  })
  it('pin: the same landing, Users never left — the hold stands (the row drawn again, the landing still its own)', async () => {
    kestrel149(); layout(PEOPLE_PLACE); spies()
    HOOKS.isPhone = () => true
    admin()
    await act(async () => { openAdminUsers({ person: 'rav9' }) })
    expect(phoneLit()).toEqual(['outgoing'])
    await act(async () => { notify() })
    expect(phoneLit()).toEqual(['outgoing'])
  })
})

describe('U6 fix round 3 — the run\'s own scroll never ends the hold (the fresh Fable read\'s F3; R7: "never ends because the run has finished"; only his own scroll)', () => {
  async function pressIncoming() {
    kestrel149(); layout(PEOPLE_PLACE); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    expect(a.lit(), 'the premise: lit by the press').toEqual(['incoming'])
    return a
  }
  it('the run\'s own scroll events every 50ms for 1.7s (a slow smooth run), nothing of his: Incoming still lit — the 1.5s clock turned it white and ended nothing', async () => {
    const a = await pressIncoming()
    for (let t = 0; t < 1700; t += 50) { await tick(50); await a.scroll() }
    await tick(16)
    expect([a.lit(), a.white()]).toEqual([['incoming'], ['accInHead:on']])
  })
  it('the run\'s first scroll event 130ms after the press (a slow draw of the fold): Incoming still lit', async () => {
    const a = await pressIncoming()
    await tick(130)
    for (let i = 0; i < 6; i++) { await a.scroll(); await tick(50) }
    expect(a.lit()).toEqual(['incoming'])
  })
  /* (— changed in U6 fix round 4, R4-3: this pin held round 3's "a press that moves nothing is the run's until 1.5s" —
     the very window in which his scrollbar drag was taken for the run's. It pressed a heading that, by the page's
     places, had somewhere to go and sent no scroll. Now a press that moves nothing is one whose heading stands on its
     line already (IN_AT_STOP): at rest and white at 120ms, a later scroll his — "R4-3", below, holds the scroll at
     200ms; the heading with somewhere to go and no scroll ever is pinned there too: white and rest at 1.5s.) */
  it('pin: a press that moves nothing (its heading on the line): white at 120ms, still lit; still lit at 1.5s; a scroll then, with no input before it, is his: the place decides', async () => {
    kestrel149(); layout(IN_AT_STOP, { y: 1000 }); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(125)
    expect([a.lit(), a.white()]).toEqual([['incoming'], ['accInHead:on']])
    await tick(1400)
    expect(a.lit()).toEqual(['incoming'])
    layout(PEOPLE_PLACE, { y: 100 }); await a.scroll(); await tick(16)
    expect(a.lit()).toEqual(['people'])
  })
})

/* U6 FIX ROUND 4 — THE NARROW READ OF FIX ROUNDS 2 AND 3 (Astra, a fresh Opus, a fresh Fable; each proof seen failing on
   round 3's code for its stated reason before the fix). R4-2: his input noted in one run was read by the next. R4-3: a
   press that moved nothing held every scroll for 1.5s as the run's own, and a run whose first scroll came late had its
   white spent before it moved. */

describe('U6 fix round 4, R4-2 — his input noted during one run is never read by the next (Astra 1, Opus 1; R7 point 2)', () => {
  it('a desktop: "Incoming" pressed, a wheel turn that moves nothing, "Outgoing" pressed 20ms later — Outgoing\'s own first scroll leaves it lit, and it turns white at rest', async () => {
    kestrel149(); layout(PEOPLE_PLACE); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(40)
    await a.wheel(a.$('#admUsers'))                 // moves nothing (R7: never ends the hold)
    await tick(20)
    await a.press(a.jump('outgoing'))
    expect(a.lit(), 'premise: Outgoing lit by its press').toEqual(['outgoing'])
    await tick(16); await a.scroll()                // Outgoing's OWN run, its first scroll
    expect(a.lit()).toEqual(['outgoing'])
    await tick(130)
    expect([a.lit(), a.white()]).toEqual([['outgoing'], ['accOutHead:on']])
  })
  it('a phone: Incoming tapped; then Outgoing tapped, the finger shifting a pixel (a finger move on the chip) — Outgoing\'s own first scroll leaves it lit', async () => {
    kestrel149(); layout(PEOPLE_PLACE); spies(); timers()
    HOOKS.isPhone = () => true
    const a = admin()
    await a.press(a.cat('Users'))
    const chip = (k: string) => a.$(`#accTop .od-jumps [data-jump="${k}"]`)
    const lit = () => a.$$('#accTop .od-jumps [data-jump][aria-current]').map(b => b.dataset.jump!)
    await a.press(chip('incoming'))
    await tick(300)                                 // Incoming's run, nothing yet moved: still the run's
    await act(async () => { fireEvent.touchMove(chip('outgoing')!) })   // the tap's own jitter on the next chip
    await tick(30)
    await a.press(chip('outgoing'))
    expect(lit(), 'premise: Outgoing lit by its tap').toEqual(['outgoing'])
    await tick(16); await a.scroll()                // Outgoing's OWN run, its first scroll
    expect(lit()).toEqual(['outgoing'])
  })
  it('pin: his wheel noted in the newer run itself, and the page scrolls after it — his own scroll: the place decides', async () => {
    kestrel149(); layout(PEOPLE_PLACE); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(40)
    await a.press(a.jump('outgoing'))
    await tick(16); await a.scroll()
    await tick(40); await a.wheel(a.$('#admUsers')); await a.scroll()
    expect(a.lit()).toEqual(['people'])
  })
})

describe('U6 fix round 4, R4-3 — a press that moves nothing is at rest at 120ms: his next scroll, however made, ends the hold (Astra 2, Fable 2, Opus 2; R7 point 2)', () => {
  it('"Incoming" pressed, its heading already on the line: white at 120ms; 200ms on he drags the scrollbar (scrolls, no wheel, key or finger) — the place decides', async () => {
    kestrel149(); layout(IN_AT_STOP, { y: 1000 }); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(200)
    expect([a.lit(), a.white()], 'premise: held, and white at rest as before round 3').toEqual([['incoming'], ['accInHead:on']])
    for (let i = 0; i < 5; i++) { layout(PEOPLE_PLACE, { y: 800 - 200 * i }); await a.scroll(); await tick(40) }
    await tick(300)
    expect(a.lit(), 'he has scrolled the page himself: the place decides (People here), never the old hold').toEqual(['people'])
  })
  it('its heading below the line with the page at its end (nothing left to travel): the same — a scroll 200ms on is his', async () => {
    kestrel149(); layout(PEOPLE_PLACE, { y: 2270 }); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(200)
    expect([a.lit(), a.white()]).toEqual([['incoming'], ['accInHead:on']])
    layout(PEOPLE_PLACE, { y: 1500 }); await a.scroll(); await tick(16)
    expect(a.lit()).toEqual(['people'])
  })
  it('pin: judged to have nowhere to go, the page moves after all — its scrolls, each inside 120ms of the last, are the run\'s: still lit, white at rest', async () => {
    kestrel149(); layout(IN_AT_STOP, { y: 1000 }); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    for (let i = 0; i < 4; i++) { await tick(60); await a.scroll() }
    expect([a.lit(), a.white()]).toEqual([['incoming'], []])
    await tick(130)
    expect([a.lit(), a.white()]).toEqual([['incoming'], ['accInHead:on']])
  })
})

describe('U6 fix round 4, R4-3 — a run with somewhere to go turns white at rest, never before it moves (Opus 2b; R5)', () => {
  it('"Incoming" pressed; its first scroll 150ms on, then scrolling 800ms; 200ms after it comes to rest the heading is still white (about a second once at rest)', async () => {
    kestrel149(); layout(PEOPLE_PLACE); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(150)
    const early = a.white()
    for (let t = 0; t < 800; t += 50) { await a.scroll(); await tick(50) }
    await tick(130)
    await tick(200)
    expect({ beforeItMoved: early, twoHundredMsAfterRest: a.white(), lit: a.lit() }).toEqual({ beforeItMoved: [], twoHundredMsAfterRest: ['accInHead:on'], lit: ['incoming'] })
  })
  it('pin: its heading above the line and the page able to go up: somewhere to go — a first scroll 150ms on is the run\'s', async () => {
    kestrel149(); layout({ accPeopleHead: { top: -900 }, accOutHead: { top: -600 }, accInHead: { top: -400 }, accOtherHead: { top: 300 } }, { y: 1000 }); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(150)
    layout(PEOPLE_PLACE, { y: 400 }); await a.scroll(); await tick(16)
    expect(a.lit()).toEqual(['incoming'])
  })
  it('somewhere to go by the measure, and no scroll ever comes: no white at 120ms; white at the 1.5s clock, the run at rest then — a scroll after it is his', async () => {
    kestrel149(); layout(PEOPLE_PLACE); spies(); timers()
    const a = admin()
    await a.press(a.jump('incoming'))
    await tick(1490)
    expect([a.lit(), a.white()]).toEqual([['incoming'], []])
    await tick(20)
    expect([a.lit(), a.white()]).toEqual([['incoming'], ['accInHead:on']])
    await a.scroll(); await tick(16)
    expect(a.lit()).toEqual(['people'])
  })
})

/* the jumps part alone, on a page of its own (the readers' own fixtures: Fable's proof 3, Astra's proof 1) */
describe('U6 fix round 4 — the jumps part alone: a scrollbar drag after a press that moved nothing; a key that moved nothing before a newer jump', () => {
  const restore: Array<() => void> = []
  afterEach(() => { for (const undo of restore.splice(0).reverse()) undo() })
  function patch(target: object, key: string, value: unknown) {
    const original = Object.getOwnPropertyDescriptor(target, key)
    Object.defineProperty(target, key, { configurable: true, writable: true, value })
    restore.push(() => { if (original) Object.defineProperty(target, key, original); else Reflect.deleteProperty(target, key) })
  }
  const JUMPS: Jump[] = [
    { key: 'people', words: 'People', short: 'People', count: 1, onPage: true, shows: true },
    { key: 'outgoing', words: 'Outgoing', short: 'Outgoing', count: 1, onPage: true, shows: true },
    { key: 'incoming', words: 'Incoming', short: 'Incoming', count: 1, onPage: true, shows: true },
    { key: 'others', words: 'From other squadrons', short: 'Others', count: 1, onPage: true, shows: true },
  ]
  /* the page `doc` tall in an 800 window, standing `y` down; each heading's top on the screen; the pinned row 36 tall with
     no top bar, so R5's stopping line is 69. The browser's scroll to a heading is a stub: no scroll event of its own. */
  function alone(s: { y: number; doc: number; tops: Record<string, number> }) {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'], now: Date.now() })
    patch(window, 'innerHeight', 800)
    patch(window, 'scrollY', s.y)
    patch(document.documentElement, 'scrollHeight', s.doc)
    patch(window, 'matchMedia', () => ({ matches: false }))
    ;(HTMLElement.prototype as any).scrollIntoView = vi.fn()
    const tops = { ...s.tops }
    Element.prototype.getBoundingClientRect = function (this: Element) {
      const id = (this as HTMLElement).id
      if (id === 'accTop') return new DOMRect(0, 12, 300, 36)
      return id in tops ? new DOMRect(0, tops[id]!, 300, 20) : realRect.call(this)
    }
    const view = render(
      <div id="page-admin">
        <div id="accTop" />
        <UsersJumps jumps={JUMPS} onUsers openFold={() => {}} landing={null} />
        <h4 id="accPeopleHead">People</h4><h4 id="accOutHead">Outgoing</h4><h4 id="accInHead">Incoming</h4><h4 id="accOtherHead">From other squadrons</h4>
      </div>,
    )
    const lit = () => view.container.querySelector('[data-jump][aria-current]')?.getAttribute('data-jump')
    const press = (k: string) => {
      const b = view.container.querySelector<HTMLButtonElement>(`[data-jump="${k}"]`)!
      act(() => { fireEvent.pointerDown(b); fireEvent.mouseDown(b); fireEvent.click(b, { detail: 1 }) })
      expect(lit(), `the premise: ${k} lit at the press`).toBe(k)
    }
    /* the page moved to `y` (every heading with it), one scroll event */
    const moveTo = (y: number) => act(() => {
      for (const k of Object.keys(tops)) tops[k] = tops[k]! + (window.scrollY - y)
      ;(window as any).scrollY = y
      window.dispatchEvent(new Event('scroll'))
    })
    const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
    return { lit, press, moveTo, wait }
  }
  /* a long page standing 1000 down, "Incoming"'s heading already on the line: the press moves nothing */
  const AT_STOP = { y: 1000, doc: 3000, tops: { accPeopleHead: -800, accOutHead: -300, accInHead: 69, accOtherHead: 500 } }
  it.each([400, 1000, 1400])('the scrollbar dragged %ims after a press that moved nothing (no wheel, no key): the place decides — People, not the pressed Incoming', ms => {
    const p = alone(AT_STOP)
    p.press('incoming')
    p.wait(ms)
    p.moveTo(130)
    p.wait(3000)
    expect(p.lit()).toBe('people')
  })
  it('pin: the same drag 1600ms after the press — People', () => {
    const p = alone(AT_STOP)
    p.press('incoming')
    p.wait(1600)
    p.moveTo(130)
    p.wait(3000)
    expect(p.lit()).toBe('people')
  })
  it('at the page\'s end: "Incoming" pressed (nothing to move), Page Down 40ms on (nothing moves), "People" pressed 20ms later — People\'s own first scroll leaves it lit, and its heading turns white at rest', () => {
    const p = alone({ y: 400, doc: 1200, tops: { accPeopleHead: -200, accOutHead: 260, accInHead: 370, accOtherHead: 480 } })
    p.press('incoming')
    p.wait(40)
    act(() => { fireEvent.keyDown(document.body, { key: 'PageDown' }) })
    p.wait(20)
    p.press('people')
    p.wait(16)
    p.moveTo(350)                                   // the newer jump's own first scroll
    p.wait(200)
    expect({ lit: p.lit(), white: document.getElementById('accPeopleHead')?.dataset.jumpwhite }).toEqual({ lit: 'people', white: 'on' })
  })
})
