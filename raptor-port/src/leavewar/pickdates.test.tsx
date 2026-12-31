// @vitest-environment jsdom
/* "PICK DATES…" GOES AT A CLICK OUTSIDE IT, NEVER AS A PRESS LANDS (chat 666, 30 Dec 26; D1421, D4036, D4062, D262; the popup rule of 4 Sep 26).
   The calendar stands above the list, so its going moves every line. It went as a press outside it LANDED: the list came up under a finger still down, and
   what the browser sent afterwards for that press was heard against lines that had not been there. Its click had to be found and taken, and each way of
   finding it left an order of events in which it was missed (1 to 4 below). Here it goes at the press's own click: until then nothing has moved, so the click
   falls on what he pressed, and nothing of that press is left to find. Once it has gone, by whatever closed it, the lines are the list's own to guard for the
   split second (D4036).
   THE PAGE HAS A PLACE FOR EVERYTHING HERE (jsdom lays nothing out): the calendar one line tall, a strip of the card under it, the lines 60 apart. A finger
   is at a point of the screen, and each of its events goes to whatever stands at that point as it comes: its click is hit by the browser when it is made,
   which is the whole fault. Each event carries the moment it was MADE, on a clock of the test's own. */
import { useSyncExternalStore } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { resetAnswerTwin } from '../ui/AskCard'
import { setPage } from '../state/view'
import { _timelineEntries } from '../undo/timeline'
import { deletePerson } from '../state/person-delete'
import { notify } from '../state/store'
import { recordsAt, setCell } from './state/store'
import { setLwOnScreen } from './state/screen'
import { ApprovalsPage, SlimBar } from './ui/ApprovalsPage'
import { Matrix } from './ui/Matrix'
import { apprMode, setApprMode, subscribeLwNav } from './ui/lwnav'

vi.setConfig({ testTimeout: 30000 })
useMsqWorld()
const HIM = 'bane', TUE = '2026-07-21', THU = '2026-07-23'
const id = (t: string) => screen.getByTestId(t)
const maybe = (t: string) => screen.queryByTestId(t)

/* THE CLOCK: `t`, on the time of day and the page's clock alike */
let t = 0, day0 = 0, clamp = 0, sag = 0
const go = (ms: number) => { t += ms; vi.setSystemTime(day0 + t) }
let undos = 0, scrolled: { mock: { calls: unknown[][] } }
beforeEach(() => {
  t = 0; day0 = Date.now(); undos = 0; clamp = 0; sag = 0
  document.elementFromPoint = (x, y) => stands(x, y)
  scrolled = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
  vi.spyOn(performance, 'now').mockImplementation(() => 100_000 + t)
  signInAs('saber'); setLwOnScreen(true)
})
/* (A PRESS LEFT UNFINISHED IS TAKEN AWAY WITH ITS TEST, as a browser says it: a cancel. The page as it was before 30 Dec 26 kept a taker listening for half a second
   past the page itself, waiting for a click the right button never makes: it took the next test's click, and "a third, heard late" failed for that alone) */
afterEach(() => { document.dispatchEvent(new Event('pointercancel')); resetAnswerTwin(); cleanup(); setApprMode('off'); setLwOnScreen(false); (window as { matchMedia?: unknown }).matchMedia = undefined; Reflect.deleteProperty(document, 'elementFromPoint') })
const beats = (ms: number) => act(async () => { await new Promise(r => setTimeout(r, ms)) })

/* ------------------------------------------------------------ where everything stands ------------------------------------------------------------ */
const calUp = () => !!document.querySelector('.appr-pickpop')
const rowsNow = () => [...document.querySelectorAll('.appr-line')]
/* `clamp`: how far the whole page comes DOWN the screen as the calendar goes, where he had scrolled further than the shorter page can (a phone); `sag`: how far
   it comes down with the calendar still up, as a first day with no request leaves no line under it */
const shift = () => (!calUp() ? clamp : rowsNow().length ? 0 : sag)
/* two days with a place of their own on the calendar, a fortnight apart and one over the other. Neither holds a request */
const DAYS_AT: Record<string, number> = { '2026-07-14': 106, '2026-07-28': 136 }
const placedDays = () => Object.keys(DAYS_AT).map(d => maybe(`appr-range-day-${d}`))
/* the top bar's Undo 0–40; the chips 60–96; the calendar 106–166 while it is up, its box running 10 px past its right side as the page's does, a strip of the card to 176; the lines from 176 with it, from 116 without */
function rectOf(el: Element): DOMRect {
  const row = el.closest('.appr-line'), i = row ? rowsNow().indexOf(row) : -1
  if (row && i >= 0) {
    const y = 116 + (calUp() ? 60 : 0) + 60 * i + shift()
    if (el.closest('.appr-ok')) return new DOMRect(250, y, 70, 60)
    if (el.closest('.appr-no')) return new DOMRect(330, y, 70, 60)
    return new DOMRect(0, y, 402, 60)
  }
  if (el.matches('.appr-pickpop')) return new DOMRect(12, 106 + shift(), 360, 60)
  const day = DAYS_AT[el.getAttribute('data-iso') ?? '']
  if (day) return new DOMRect(100, day + shift(), 50, 30)
  if (el.matches('[data-testid="undoish"]')) return new DOMRect(300, 0, 60, 40)
  if (el.matches('[data-testid="appr-m-2026-07"]')) return new DOMRect(80, 60 + shift(), 60, 36)
  if (el.matches('[data-testid="appr-new"]')) return new DOMRect(80, 18 + shift(), 60, 36)   // over "Jul", as whatever stands over a chip
  if (el.matches('[data-testid="appr-pick"]')) return new DOMRect(150, 60 + shift(), 110, 36)
  if (el.matches('[data-testid="appr-approve-all"]')) return new DOMRect(280, 60 + shift(), 120, 36)
  return new DOMRect(0, 0, 0, 0)
}
const deep = (el: Element): Element => { let n = el; while (n.firstElementChild) n = n.firstElementChild; return n }
/* what stands at a point of the screen now, the innermost thing: a tap on "Approve" is a tap on its word */
function stands(x: number, y: number): Element {
  const hit = (el: Element | null): el is Element => { if (!el) return false; const r = rectOf(el); return r.width > 0 && x >= r.left && x < r.right && y >= r.top && y < r.bottom }
  for (const el of [maybe('undoish'), maybe('appr-approve-all'), maybe('appr-pick'), maybe('appr-m-2026-07'), maybe('appr-new'), ...placedDays()]) if (hit(el)) return deep(el)
  const pop = document.querySelector('.appr-pickpop')
  if (hit(pop)) return x < 362 ? pop.firstElementChild! : pop
  for (const row of rowsNow()) {
    for (const b of [row.querySelector('.appr-ok'), row.querySelector('.appr-no')]) if (hit(b)) return deep(b)
    if (hit(row)) return row
  }
  return document.querySelector('.appr-card')!
}
/* the points: the first line's Approve while the calendar is up, where the SECOND line's stands once it has gone; the strip under the calendar, where the
   first line's Approve comes; the gap under the chips, 4 px under "Approve all", where nothing ever stands */
const LINE = [285, 206] as const, STRIP = [285, 170] as const, GAP = [290, 100] as const, ALL = [290, 90] as const, CHIP = [200, 78] as const, UNDO = [330, 20] as const
const OTHER_LINE = [365, 206] as const   // the second line's Refuse once the calendar has gone: 88 px from the strip

/* ------------------------------------------------------------ a finger, a mouse, a key ------------------------------------------------------------ */
const at = <E extends Event>(e: E, made: number): E => Object.defineProperty(e, 'timeStamp', { value: 100_000 + made })
const send = (el: Element, e: Event) => { let went = true; act(() => { went = el.dispatchEvent(e) }); return went }
let fingers = 10
/* its down and its lift go to what it went down on, as a browser sends a touch's; its click to whatever stands at its point when the click is made.
   (A pen, as a mouse, sends no touch events.) `on`: a thing with no place in the page above (a day of the calendar). `calls`: the kind its click calls itself: an iPhone calls a finger's the mouse's */
function finger(x: number, y: number, kind: 'touch' | 'mouse' | 'pen' = 'touch', on?: () => Element) {
  const n = ++fingers, mouse = kind === 'mouse', bare = kind !== 'touch', touch = [{ identifier: n, clientX: x, clientY: y }]
  const init = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: x, clientY: y, pointerId: mouse ? 1 : n, pointerType: kind }
  const touched = (type: string, touches: unknown[], made: number) => at(Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches, changedTouches: touch }), made)
  const now = () => (on ? on() : stands(x, y))
  let began: Element | null = null
  const held = () => (began?.isConnected && !mouse ? began : now())
  return {
    down: (made = t) => { began = now(); send(began, at(new PointerEvent('pointerdown', init), made)); if (!bare) send(began, touched('touchstart', touch, made)) },
    lift: (made = t) => { const el = held(); send(el, at(new PointerEvent('pointerup', init), made)); return bare || send(el, touched('touchend', [], made)) },
    cancel: (made = t) => { send(held(), at(new PointerEvent('pointercancel', init), made)) },
    click: (made = t, detail = 1, el: Element = now(), calls: string = kind) => { send(el, at(new PointerEvent('click', { ...init, detail, pointerType: calls }), made)) },
  }
}
const tap = (p: readonly [number, number], made = t, kind: 'touch' | 'mouse' | 'pen' = 'touch') => { const f = finger(p[0], p[1], kind); f.down(made); if (f.lift(made)) f.click(made) }
const tapOn = (el: () => Element, x: number, y: number) => { const f = finger(x, y, 'touch', el); f.down(); if (f.lift()) f.click() }
/* Enter: the click the browser makes of it, stamped as the key is, unless the key was refused */
const enter = (el: Element) => {
  if (send(el, at(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }), t))) send(el, at(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }), t))
}

/* ------------------------------------------------------------ the page ------------------------------------------------------------ */
function Visit() {
  const mode = useSyncExternalStore(subscribeLwNav, apprMode, apprMode)
  return <><button type="button" data-testid="undoish" onClick={() => { undos++ }}>Undo</button>{mode !== 'off' && <ApprovalsPage shown={mode === 'page'} />}{mode === 'bar' && <SlimBar />}</>
}
const lines = () => screen.queryAllByTestId(`appr-line-${HIM}`)
const cal = () => maybe('appr-range')
const all = () => id('appr-approve-all')
const states = () => [TUE, THU].map(d => recordsAt(HIM, d).map((r: any) => `${r.code} ${r.state}`))
const steps = () => _timelineEntries().length
/* everything a press could have decided: his two bids, the Undo list, the lines */
const now = () => [states(), steps(), lines().length]
const asPhone = () => { (window as any).matchMedia = (q: string) => ({ matches: /max-width: ?700px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) }
/* two bids of his, Tuesday's above Thursday's, the page up on July, a phone unless `pc` */
function page({ pc = false } = {}) {
  if (!pc) asPhone()
  expect(setCell(HIM, TUE, 'LL')).toBe(true); go(1000)
  expect(setCell(HIM, THU, 'OL')).toBe(true); go(1000)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) { return rectOf(this) })
  setPage('leavewar'); setApprMode('page')
  render(<Visit />)
  fireEvent.click(id('appr-m-2026-07'))
  expect(lines()).toHaveLength(2)
  go(5000)
}
/* "Pick dates…" opened a second ago; what stands now */
function open() {
  tap(CHIP); go(1000)
  expect(cal(), 'the calendar is up').toBeTruthy()
  return now()
}

/* ============================================================ THE FOUR ORDERS OF EVENTS ============================================================ */
describe('the four orders of events that decided a line he never pressed', () => {
  it('1. Enter on another control before the press\'s click is heard: that click, late, decides nothing', () => {
    page(); const was = open(), f = finger(...LINE)
    f.down(); f.lift()
    enter(id('appr-m-2026-07'))
    go(300); f.click(t - 300)
    expect(now()).toEqual(was); expect(cal()).toBeNull()
  })
  it('1b. …nor where that Enter was on "Pick dates…" itself, the calendar gone by a key with the click still to come', () => {
    page(); const was = open(), f = finger(...LINE)
    f.down(); f.lift()
    enter(id('appr-pick')); expect(cal()).toBeNull()
    go(300); f.click(t - 300); expect(now()).toEqual(was)
    go(700); tap(LINE); expect(lines(), 'a tap after the split second is his own').toHaveLength(1)
  })
  it('1c. …nor where it went by Escape', () => {
    page(); const was = open(), f = finger(...LINE)
    f.down(); f.lift()
    fireEvent.keyDown(document, { key: 'Escape' }); expect(cal()).toBeNull()
    go(300); f.click(t - 300); expect(now()).toEqual(was)
  })
  it('2. a press outside that makes no click at all, then a tap 0.2 s later at the same place', () => {
    page(); const was = open(), f = finger(...STRIP)
    f.down(); f.lift()
    go(200); tap(STRIP); expect(now()).toEqual(was); expect(cal()).toBeNull()
    go(200); tap(STRIP); expect(now(), 'and one more, on the line come up').toEqual(was)
    go(700); tap(STRIP); expect(lines(), 'after the split second it is his own').toHaveLength(1)
  })
  it('3. the click heard a second after the lift, the page busy all that time', async () => {
    page(); const was = open(), f = finger(...LINE)
    f.down(); f.lift(); await beats(700)
    go(1000); f.click(t - 1000)
    expect(now()).toEqual(was); expect(cal()).toBeNull()
  })
  it('3b. …or after another finger took the page for a scroll', () => {
    page(); const was = open(), f = finger(...LINE), other = finger(100, 300)
    f.down(); f.lift()
    other.down(); other.cancel()
    go(100); f.click(t - 100)
    expect(now()).toEqual(was); expect(cal()).toBeNull()
  })
  it('4. "Approve all" stood there all along, 10 px from the press: its first tap counts', () => {
    page(); open()
    tap(GAP); expect(cal()).toBeNull()
    go(200); tap(ALL)
    expect(all().classList.contains('armed'), 'it asks for the second tap').toBe(true)
  })
})

/* ============================================================ THE RULE THAT ENDS THEM ============================================================ */
describe('the calendar goes at the press\'s click, never as it lands', () => {
  it('it stands at the landing and at the lift, however long the press is held, and goes at the click; a line pressed is not decided (M4)', () => {
    page(); const was = open(), f = finger(...LINE)
    f.down(); expect(cal(), 'landed').toBeTruthy()
    go(1000); f.lift(); expect(cal(), 'lifted').toBeTruthy()
    f.click(); expect(cal(), 'clicked').toBeNull()
    expect(now()).toEqual(was)
  })
  it('a scroll begun outside it closes nothing and takes nothing from the next tap', () => {
    page(); const was = open(), f = finger(...LINE)
    f.down(); f.cancel()
    expect(cal()).toBeTruthy(); expect(now()).toEqual(was)
    tap(ALL); expect(all().classList.contains('armed')).toBe(true); expect(cal()).toBeNull()
  })
  it('a press with the right button, which makes no click, closes nothing', () => {
    page(); open()
    const init = { bubbles: true, cancelable: true, isPrimary: true, button: 2, clientX: STRIP[0], clientY: STRIP[1], pointerId: 1, pointerType: 'mouse' }
    send(stands(...STRIP), at(new PointerEvent('pointerdown', init), t)); send(stands(...STRIP), at(new PointerEvent('pointerup', init), t))
    send(stands(...STRIP), at(new MouseEvent('contextmenu', init), t))
    expect(cal()).toBeTruthy()
  })
  it('a press that went down on the calendar is inside it, wherever its click falls', () => {
    page(); open()
    const f = finger(100, 130); f.down(); f.lift(); f.click(t, 1, document.querySelector('.appr-card')!)
    expect(cal()).toBeTruthy()
  })
  it('THE BARE STRIP BESIDE THE CALENDAR, 10 px of its box to its right, is outside it (D1421): a tap there closes it; one the browser gives to the day beside it picks that day', () => {
    page(); const was = open(), SIDE = [367, 130] as const
    expect(stands(...SIDE).matches('.appr-pickpop'), 'the strip').toBe(true)
    for (let i = 0; i < 6; i++) fireEvent.click(id('appr-range-next'))
    const near = finger(...SIDE); near.down(); near.lift(); near.click(t, 1, id(`appr-range-day-${TUE}`))
    expect(cal()).toBeTruthy(); expect(id('appr-pick').textContent).toBe('21 Jul'); go(1000)
    tap(SIDE); expect(cal()).toBeNull(); expect(now().slice(0, 2)).toEqual(was.slice(0, 2))
  })
  it('…and one that went down outside is outside: its click on a day picks no day', () => {
    page(); const was = open()
    for (let i = 0; i < 6; i++) fireEvent.click(id('appr-range-next'))
    const day = id(`appr-range-day-${TUE}`), f = finger(...LINE)
    f.down(); f.lift(); f.click(t, 1, day)
    expect(cal()).toBeNull(); expect(id('appr-pick').textContent).toBe('Pick dates…'); expect(now()).toEqual(was)
  })
  it('a key\'s click is no press outside: Enter on "Approve all" does its job and the calendar stays', () => {
    page(); open()
    enter(all())
    expect(all().classList.contains('armed')).toBe(true); expect(cal()).toBeTruthy()
  })
  it('what did not move does its job with the one press, the calendar going too; pressed twice, both count', () => {
    page(); open()
    tap(UNDO); expect([undos, cal()]).toEqual([1, null])
    go(150); tap(UNDO); expect(undos).toBe(2)
  })
  it('"Approve all" tapped twice with the calendar up: the first closes it and asks, the second approves nothing (D4062); a later one approves', () => {
    page(); const was = open()
    tap(ALL); expect(cal()).toBeNull(); expect(all().classList.contains('armed')).toBe(true)
    go(200); tap(ALL); expect(now()).toEqual(was)
    go(700); tap(ALL); expect(lines()).toHaveLength(0)
  })
  it('a mouse: beside the calendar it closes at the click, and its double click decides nothing on the line come up', () => {
    page(); const was = open(), one = finger(STRIP[0], STRIP[1], 'mouse'), two = finger(STRIP[0], STRIP[1], 'mouse')
    one.down(); expect(cal(), 'pressed').toBeTruthy(); one.lift(); one.click(); expect(cal()).toBeNull()
    go(180); two.down(); two.lift(); two.click(t, 2); expect(now()).toEqual(was)
    go(700); tap(STRIP, t, 'mouse'); expect(lines()).toHaveLength(1)
  })
  it('on a PC a press on the list box\'s own scroll bar is not a press outside; one in the box is', () => {
    page({ pc: true }); open()
    const sc = id('appr-scroll')
    Object.defineProperty(sc, 'clientWidth', { configurable: true, value: 380 }); Object.defineProperty(sc, 'clientHeight', { configurable: true, value: 500 })
    const press = (x: number) => {
      const init = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: x, clientY: 300, pointerId: 1, pointerType: 'mouse' }
      for (const [type, detail] of [['pointerdown', 0], ['pointerup', 0], ['click', 1]] as const)
        send(sc, at(Object.defineProperties(new PointerEvent(type, { ...init, detail }), { offsetX: { value: x }, offsetY: { value: 300 } }), t))
    }
    press(390); expect(cal(), 'its scroll bar').toBeTruthy()
    press(100); expect(cal(), 'the box').toBeNull()
  })
})

/* ============================================================ ONCE IT HAS GONE ============================================================ */
describe('once the calendar has gone, the lines that came up are guarded for the split second (D4036)', () => {
  it('the second tap of a double tap decides nothing on the line come up; nor a third heard late; one after it is his own', () => {
    page(); const was = open(), first = t
    tap(STRIP); expect(cal()).toBeNull(); expect(now()).toEqual(was)
    go(200); tap(STRIP); expect(now()).toEqual(was)
    go(600); tap(STRIP, first + 250); expect(now(), 'a third, heard late').toEqual(was)
    tap(STRIP); expect(lines()).toHaveLength(1)
  })
  it('…nor with the second finger down before the first click is heard', () => {
    page(); const was = open(), one = finger(...STRIP), two = finger(...STRIP), first = t
    one.down(first); one.lift(first + 50); two.down(first + 200); two.lift(first + 250)
    go(700); one.click(first + 50); expect(cal()).toBeNull()
    two.click(first + 250); expect(now()).toEqual(was)
  })
  it('WHEREVER ON THE LIST: a tap at 0.2 s on another line that came up decides nothing (the answer that turns round); at 0.7 s it does', () => {
    page(); const was = open()
    tap(STRIP); expect(cal()).toBeNull()
    go(200); tap(OTHER_LINE); expect(now()).toEqual(was)
    go(500); tap(OTHER_LINE); expect(lines()).toHaveLength(1)
  })
  it('…the same after its last day is picked', () => {
    page(); open()
    for (let i = 0; i < 6; i++) fireEvent.click(id('appr-range-next'))
    tapOn(() => id(`appr-range-day-${TUE}`), 100, 130); go(1000); expect(cal()).toBeTruthy()
    tapOn(() => maybe(`appr-range-day-${THU}`) ?? stands(130, 130), 130, 130); expect(cal()).toBeNull(); expect(lines()).toHaveLength(2)
    const was = now()
    go(200); tap(OTHER_LINE); expect(now()).toEqual(was)
    go(500); tap(OTHER_LINE); expect(lines()).toHaveLength(1)
  })
  it('WHAT DID NOT MOVE IS HIS AT ONCE, anywhere (D262): the top bar\'s Undo and "Approve all" 0.1 s after it goes', () => {
    page(); open()
    tap(STRIP); expect(cal()).toBeNull()
    go(100); tap(UNDO); expect(undos).toBe(1)
    tap(ALL); expect(all().classList.contains('armed')).toBe(true)
  })
})

/* ============================================================ WHAT SHIFTS AND IS NO LINE ============================================================ */
/* (a phone, the page scrolled further than it can be once the calendar has gone: the browser brings the whole page down, the chips and "Approve all" with it, so
   another of them may stand under the finger for its second tap) */
describe('a short page on a phone comes down the screen as the calendar goes', () => {
  /* (asked by the keys, the calendar up. A LATER TAP APPROVED, UNTIL 30 DEC 26: the tap that closes the calendar is a press elsewhere, so it asks no more, D4416,
     and that later tap only asks again) */
  it('"Approve all", asking for its second tap, comes under the finger: the second tap of a double tap approves nothing (D4062), and a later one only asks (D4416)', () => {
    page(); const was = open()
    enter(all()); expect([all().classList.contains('armed'), !!cal()], 'it asks, the calendar up').toEqual([true, true]); go(1000)
    clamp = 100; tap(STRIP); expect(cal()).toBeNull(); expect(all().contains(stands(...STRIP)), 'it stands under the finger now').toBe(true)
    expect(all().classList.contains('armed'), 'that tap was elsewhere').toBe(false)
    go(200); tap(STRIP); expect(now()).toEqual(was)
    go(700); tap(STRIP); expect(all().classList.contains('armed')).toBe(true); expect(now()).toEqual(was)
    go(700); tap(STRIP); expect(lines()).toHaveLength(0)
  })
  /* THE OPPOSITE OF WHAT ITS SECOND TAP HELD (30 Dec 26; it read "…and asking nothing yet, it only asks"). His D4794 as read, (2): at the same spot
     nothing that came under the finger is pressed */
  it('…and asking nothing yet, the second tap does not make it ask; a later one does; and a chip that came, tapped elsewhere, is his at once (D262)', () => {
    page(); const was = open(); clamp = 100
    tap(STRIP); expect(cal()).toBeNull(); expect(all().contains(stands(...STRIP)), 'it stands under the finger now').toBe(true)
    go(200); tap(STRIP); expect(all().classList.contains('armed')).toBe(false); expect(now()).toEqual(was)
    go(500); tap(STRIP); expect(all().classList.contains('armed'), '0.7 s after the first').toBe(true)
    tap([100, 170]); expect(all().classList.contains('armed'), 'the chip, 185 px away').toBe(false); expect(now()).toEqual(was)
  })
})

/* (a finger's tap on bare card is moved by the browser to the nearest button) */
it('a second tap on bare card beside what came, moved to it by the browser, presses nothing', () => {
  page(); open(); clamp = 70
  tap(STRIP); expect(cal()).toBeNull(); expect(stands(...STRIP).matches('.appr-card'), 'bare card; "Approve all" 4 px above it').toBe(true)
  go(200); const f = finger(...STRIP); f.down(); if (f.lift()) f.click(t, 1, all())
  expect(all().classList.contains('armed')).toBe(false)
})

/* ============================================================ A DAY TAPPED TWICE ============================================================ */
/* (the calendar goes at the last day, or stays at the first, and the page comes down the screen: what stood above the finger is under it for the second tap. "All" or
   a month took his dates away; another day took the place of the one he had picked) */
describe('a day tapped twice, the page coming down the screen under the finger: the second tap presses nothing that came (D4036, D262)', () => {
  const months = () => { for (let i = 0; i < 6; i++) fireEvent.click(id('appr-range-next')) }
  const dates = () => id('appr-pick').textContent, first = () => id('appr-range-selection').textContent
  /* THE LAST DAY, its first picked a second ago: at a point where the "Jul" chip stands once the page has come down */
  const SPOT = [110, 130] as const
  const last = () => maybe(`appr-range-day-${THU}`) ?? stands(...SPOT)
  const upToLast = () => { page(); open(); months(); tapOn(() => id(`appr-range-day-${TUE}`), 100, 130); go(1000); clamp = 60 }
  const chipCame = () => { expect(cal()).toBeNull(); expect(id('appr-m-2026-07').contains(stands(...SPOT)), 'the chip stands under the finger now').toBe(true) }
  it.each([150, 300, 450])('the last day, the second tap %i ms on: his dates stand, and one 0.7 s later is his own', ms => {
    upToLast(); tapOn(last, ...SPOT); chipCame()
    go(ms); tap(SPOT); expect(dates()).toBe('21 Jul – 23 Jul')
    go(700); tap(SPOT); expect(dates()).toBe('Pick dates…')
  })
  it.each(['touch', 'mouse'])('…nor where a busy page hears it land before the first one\'s click, the clicks called a %s\'s', calls => {
    upToLast(); const one = finger(...SPOT, 'touch', last), two = finger(...SPOT, 'touch', last), at0 = t
    one.down(at0); one.lift(at0 + 50); two.down(at0 + 200); two.lift(at0 + 250)
    go(700); one.click(at0 + 50, 1, last(), calls); chipCame()
    two.click(at0 + 250, 1, last(), calls); expect(dates()).toBe('21 Jul – 23 Jul')
  })
  it('…nor where it landed inside the half second and was HELD past it, lifted a second on', () => {
    upToLast(); tapOn(last, ...SPOT); chipCame()
    go(200); const f = finger(...SPOT); f.down(); go(800)
    if (f.lift()) f.click()
    expect(dates()).toBe('21 Jul – 23 Jul')
    go(100); tap(SPOT); expect(dates(), 'the next tap is his own').toBe('Pick dates…')
  })
  it('…nor with a key pressed between that second press\'s landing and its click: the key does its own job, the press stays refused', () => {
    upToLast(); tapOn(last, ...SPOT); chipCame()
    go(200); const f = finger(...SPOT); f.down()
    enter(id('undoish')); expect(undos).toBe(1)
    go(100); if (f.lift()) f.click()
    expect(dates()).toBe('21 Jul – 23 Jul')
  })
  it('…the same where that second press had landed before the first one\'s click was heard, the key after it', () => {
    upToLast(); const one = finger(...SPOT, 'touch', last), two = finger(...SPOT, 'touch', last), at0 = t
    one.down(at0); one.lift(at0 + 50); two.down(at0 + 200)
    go(700); one.click(at0 + 50, 1, last()); chipCame()
    enter(id('undoish')); two.lift(at0 + 250); two.click(at0 + 250, 1, last())
    expect(dates()).toBe('21 Jul – 23 Jul')
  })
  /* THE FIRST DAY: 28 July, with 14 July over it */
  const DAY = [120, 150] as const
  it.each(['touch', 'mouse', 'pen'] as const)('the first day, by a %s: the day he picked stands, and one 0.7 s later is his own', kind => {
    page(); open(); months(); sag = 30
    tap(DAY, t, kind); expect([first(), lines().length]).toEqual(['28 Jul 26', 0])
    expect(id('appr-range-day-2026-07-14').contains(stands(...DAY)), 'another day stands under the finger now').toBe(true)
    go(200); tap(DAY, t, kind); expect(first()).toBe('28 Jul 26')
    go(700); tap(DAY, t, kind); expect(first()).toBe('14 Jul 26')
  })
  it('WHERE NOTHING MOVED IT IS AS IT WAS: the same day twice is that day, and the day beside it, 20 px away, is his at once', () => {
    page(); open(); months()
    tap(DAY); go(150); tap(DAY); expect(first()).toBe('28 Jul 26')
    go(150); tap([120, 130]); expect(first()).toBe('14 Jul 26')
  })
})

/* ============================================================ IT STAYS STILL WHILE IT IS OPEN ============================================================ */
/* (jsdom lays nothing out, so nothing here can be SEEN to move: that is e2e/leavewar.spec.ts, D4794. Here: which ways the page says it scrolls, so that the stylesheet
   keeps room that way (approvals.css, `[data-room]`), that it is let go in the drawing that takes the calendar away, what is made up over the calendar, and that a scroll
   asks nothing. The calendar and what scrolls are given the sizes a browser would give them) */
describe('the calendar stays still from its opening to its closing (D4794)', () => {
  let over = 0, reads = 0
  const card = () => document.querySelector<HTMLElement>('.appr-card')!, pop = () => document.querySelector<HTMLElement>('.appr-pickpop')
  const px = (v: string) => parseFloat(v || '0'), gap = () => px(pop()?.style.getPropertyValue('--appr-gap') ?? '')
  /* what is over the calendar 100 tall and `over` more; the calendar 300; each line 60 */
  const laidOut = (pc = false) => {
    over = 0; page({ pc })
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const top = 100 + over + gap(), foot = top + 300 + 60 * rowsNow().length
      if (this === pop()) { reads++; return new DOMRect(12, top, 360, 300) }
      if (this === card()) return new DOMRect(0, 0, 402, Math.max(px(card().style.minHeight), pop() ? foot : 100 + 60 * rowsNow().length))
      if (pop() && this === pop()!.parentElement!.lastElementChild) return new DOMRect(0, foot - 10, 402, 10)
      return rectOf(this)
    })
  }
  /* 21 July holds a bid, 14 July none */
  const pick = (d: string) => fireEvent.click(id(`appr-range-day-${d}`)), july = () => { for (let i = 0; i < 6; i++) fireEvent.click(id('appr-range-next')) }
  /* THE OPPOSITE OF WHAT THESE TWO HELD (chat 666, 30 Dec 26; D4794). They read "a phone: the card keeps the greatest height it has had" (its min-height, 520px) and
     "a PC: the box goes on scrolling as far" (--appr-below, 420px): the length under the calendar kept by a sum, which let it move when the window grew taller, when
     a PC's box had been scrolled sideways, and where there was nothing to scroll. Now the page only says which ways it scrolls, and the stylesheet keeps a
     screen's length under the calendar, a screen's width beside it: the browser can then bring nothing down or across while the calendar is in sight */
  const room = () => pop()?.getAttribute('data-room') ?? ''
  const sized = (el: Element, tall: number, high: number, wide = 0, across = 0) => {
    for (const [k, v] of Object.entries({ scrollHeight: tall, clientHeight: high, scrollWidth: wide, clientWidth: across })) Object.defineProperty(el, k, { configurable: true, get: () => v })
    return () => { for (const k of ['scrollHeight', 'clientHeight', 'scrollWidth', 'clientWidth']) delete (el as unknown as Record<string, unknown>)[k] }
  }
  it('a phone whose page scrolls: room is kept under it while it is up, a list gone or grown, and let go as the calendar goes', () => {
    laidOut(); const off = sized(document.documentElement, 1400, 800)
    try {
      fireEvent.click(id('appr-pick')); expect(room(), 'two lines').toBe('y'); expect(card().style.minHeight, 'no height is asked of the card').toBe('')
      july(); pick('2026-07-14'); expect(lines()).toHaveLength(0); expect(room(), 'none').toBe('y')
      act(() => { expect(setCell(HIM, '2026-07-14', 'LL')).toBe(true) }); expect(lines()).toHaveLength(1); expect(room()).toBe('y')
      fireEvent.click(id('appr-pick')); expect(cal()).toBeNull(); off(); fireEvent.click(id('appr-pick'))
      expect([!!cal(), room()], 'let go: opened again on a page that does not scroll, nothing is kept').toEqual([true, ''])
    } finally { off() }
  })
  it('…and a page that does not scroll is given none, so no scroll bar comes; until what is over the calendar grows, and the page must scroll', () => {
    laidOut(); const off = sized(document.documentElement, 700, 800)
    try {
      fireEvent.click(id('appr-pick')); expect(room()).toBe('')
      july(); pick('2026-07-14'); expect(room()).toBe('')
      let had = 'never asked'
      vi.mocked(window.scrollBy).mockImplementation(() => { had = room() })
      over = 30; act(() => { window.dispatchEvent(new Event('resize')) })
      expect([had, scrolled.mock.calls], 'room first, then the scroll').toEqual(['y', [[{ top: 30, behavior: 'instant' }]]])
    } finally { off() }
  })
  it('a PC: the box says which ways it scrolls, sideways too where its lines are wider than it, and lets go', () => {
    /* the lines wider than the box, and more of them than it shows */
    laidOut(true); const box = id('appr-scroll'); let off = sized(box, 900, 600, 1128, 800)
    try {
      fireEvent.click(id('appr-pick')); expect(room()).toBe('yx'); expect(pop()!.style.getPropertyValue('--appr-below'), 'no length is asked').toBe('')
      /* a date with no request: the wide table goes, and by what is drawn nothing would scroll */
      off(); off = sized(box, 500, 600, 700, 800)
      july(); pick('2026-07-14'); expect(lines()).toHaveLength(0); expect(room(), 'once said it stays, till the calendar goes').toBe('yx')
      fireEvent.click(id('appr-pick')); fireEvent.click(id('appr-pick')); expect(room(), 'opened again: from what is there now').toBe('')
    } finally { off() }
  })
  it('what is over it grown shorter leaves empty space over it; grown taller takes that first, then the page is scrolled by the rest', () => {
    laidOut(); fireEvent.click(id('appr-pick')); const again = () => act(() => { window.dispatchEvent(new Event('resize')) })
    over = -42; again(); expect(gap()).toBe(42); expect(scrolled.mock.calls).toEqual([])
    over = -10; again(); expect(gap()).toBe(10); expect(scrolled.mock.calls).toEqual([])
    over = 30; again(); expect(gap()).toBe(0); expect(scrolled.mock.calls).toEqual([[{ top: 30, behavior: 'instant' }]])
    again(); expect(scrolled.mock.calls).toHaveLength(1)
  })
  it('the phone turned is laid out afresh: nothing is scrolled, and it is held from there', () => {
    laidOut(); fireEvent.click(id('appr-pick')); const wide = window.innerWidth
    over = 60; window.innerWidth = wide + 200; act(() => { window.dispatchEvent(new Event('resize')) })
    expect([gap(), scrolled.mock.calls.length]).toEqual([0, 0])
    over = 20; act(() => { window.dispatchEvent(new Event('resize')) }); expect(gap()).toBe(40)
    window.innerWidth = wide
  })
  it('another page of the app in front, this one kept behind it and laid out nowhere: a change made there scrolls nothing, and it is held as before when he is back', () => {
    laidOut(); fireEvent.click(id('appr-pick')); const kept = room(), laid = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(() => new DOMRect(0, 0, 0, 0))
    act(() => { expect(setCell(HIM, '2026-07-14', 'LL')).toBe(true); window.dispatchEvent(new Event('resize')) })
    expect([room(), gap(), scrolled.mock.calls.length]).toEqual([kept, 0, 0])
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(laid)
    over = -42; act(() => { window.dispatchEvent(new Event('resize')) }); expect(gap()).toBe(42)
  })
  it('a scroll asks the page for no place', () => {
    laidOut(); fireEvent.click(id('appr-pick')); reads = 0
    for (let i = 0; i < 5; i++) act(() => { window.dispatchEvent(new Event('scroll')); document.dispatchEvent(new Event('scroll')) })
    expect(reads).toBe(0)
  })
  it('a second quick tap on ANOTHER date is the other end: the first and it are his dates', () => {
    page(); open(); july()
    tapOn(() => id(`appr-range-day-${TUE}`), 100, 130); go(150); tapOn(() => id(`appr-range-day-${THU}`), 200, 130)
    expect(cal()).toBeNull(); expect(id('appr-pick').textContent).toBe('21 Jul – 23 Jul')
  })
})

/* ============================================================ THE SAME WITH NO CALENDAR ============================================================ */
/* (a month pressed at the foot of a long list: its own is shorter, and the page comes down as it is drawn. "Mar" tapped twice changed the period: "+2 in <the other
   period> ›" stands over the chips) */
it('A CHIP TAPPED TWICE, NO CALENDAR UP, presses nothing that came as the shorter list brought the page down; where nothing moved it is pressed as ever', () => {
  const on = (t: string) => id(t).getAttribute('aria-pressed') === 'true', JUL = [110, 78] as const
  /* (from "All": a month already lit, pressed again, draws nothing and brings nothing down) */
  page(); fireEvent.click(id('appr-all')); go(1000); tap(JUL); clamp = 42
  expect(id('appr-new').contains(stands(...JUL)), 'another chip stands under the finger now').toBe(true)
  go(200); tap(JUL); expect([on('appr-m-2026-07'), on('appr-new')]).toEqual([true, false])
  go(700); tap(JUL); expect(on('appr-new'), 'a later tap is his own').toBe(true)
})

/* ============================================================ A CLICK THAT FALLS ELSEWHERE THAN ITS PRESS ============================================================ */
describe('with the calendar up, no press decides a leave it did not go down on, wherever the browser delivers its click', () => {
  /* (asked by the keys, the calendar up: asked before it was opened, "Approve all" has forgotten, D4416) */
  const armed = () => { page(); const was = open(); enter(all()); go(1000); expect([all().classList.contains('armed'), !!cal()]).toEqual([true, true]); return was }
  it('begun on the calendar: "Approve all" already asking, and a line\'s Approve. The calendar stays', () => {
    const was = armed()
    for (const p of [ALL, LINE]) { const f = finger(60, 130); f.down(); f.lift(); f.click(t, 1, stands(p[0], p[1])); expect(now()).toEqual(was); expect(cal()).toBeTruthy(); go(1000) }
  })
  it('begun on the bare card: "Approve all" already asking approves nothing. The calendar goes', () => {
    const was = armed(), f = finger(...GAP)
    f.down(); f.lift(); f.click(t, 1, stands(...ALL)); expect(now()).toEqual(was); expect(cal()).toBeNull()
  })
  it('BUT A TAP THAT JUST MISSED WHAT HE MEANT IS HIS: the browser gives it to the day or the chip beside it, and that is picked (nothing here decides)', () => {
    page(); open()
    for (let i = 0; i < 6; i++) fireEvent.click(id('appr-range-next'))
    const near = finger(60, 130); near.down(); near.lift(); near.click(t, 1, id(`appr-range-day-${TUE}`))
    expect(id('appr-pick').textContent).toBe('21 Jul'); go(1000)
    const chip = finger(...GAP); chip.down(); chip.lift(); chip.click(t, 1, id('appr-new'))
    expect(id('appr-new').getAttribute('aria-pressed')).toBe('true'); expect(cal()).toBeNull()
  })
})

/* ============================================================ THE NOTE WITH ITS UNDO ============================================================ */
describe('a press that went down on the note "Approved … Undo" is the note\'s: it ends there or does nothing', () => {
  it('begun on its words as the note goes, it refuses no line under it', () => {
    page()
    tap([285, 146]); expect(lines()).toHaveLength(1); expect(id('appr-note-words').textContent).toMatch(/^Approved/)
    /* the note stands over the list: once it has gone, the line's Refuse is what is under the finger */
    go(1500); const was = now(), f = finger(100, 820, 'touch', () => maybe('appr-note-words') ?? deep(lines()[0]!.querySelector('.appr-no')!))
    f.down()
    enter(id('appr-m-2026-07')); expect(maybe('appr-note'), 'the note has gone').toBeNull()
    f.lift(); f.click()
    expect(now()).toEqual(was)
  })
  it('…while a tap on that line a moment later, begun on the line, is his own', () => {
    page()
    tap([285, 146]); expect(lines()).toHaveLength(1)
    go(1500); enter(id('appr-m-2026-07')); expect(maybe('appr-note')).toBeNull()
    tap([365, 146]); expect(lines()).toHaveLength(0)
  })
})

/* (the grid's note is the same note, OilLeftNote.tsx: the selection, the Give and who is left out as givetwice.test.tsx has them) */
describe('…and the same note over the grid, "OIL granted, except to … Undo"', () => {
  const elementFromPoint = document.elementFromPoint
  afterEach(() => { document.elementFromPoint = elementFromPoint })
  const picker = () => maybe('bid-picker') ?? maybe('daylist-sheet')
  it('a press begun on its words as it goes opens no day beneath it; one begun on the day does', () => {
    expect(deletePerson('bane')).toBeNull(); notify()
    render(<><button type="button" data-testid="other">x</button><Matrix /></>)
    const from = id('cell-bane-2026-07-14'), to = id('cell-pump-2026-07-16')
    const mouse = { pointerId: 1, pointerType: 'mouse', button: 0, isPrimary: true, clientX: 20, clientY: 10, bubbles: true }
    document.elementFromPoint = () => to
    fireEvent.pointerDown(from, mouse); fireEvent.pointerMove(window, { ...mouse, clientX: 80 }); fireEvent.pointerUp(window, { ...mouse, clientX: 80 })
    fireEvent.click(to, { ...mouse, detail: 1 }); fireEvent.click(id('sel-oil')); fireEvent.click(id('sel-oil-give'))
    expect(id('oil-left-note')).toBeTruthy()
    const day = id('cell-pump-2026-07-22')
    document.elementFromPoint = () => day
    go(1500); const f = finger(300, 700, 'touch', () => maybe('oil-left-words') ?? day)
    f.down()
    enter(id('other')); expect(maybe('oil-left-note'), 'the note has gone').toBeNull()
    f.lift(); f.click()
    expect(picker()).toBeNull()
    go(1000); tapOn(() => day, 300, 700); expect(picker()).toBeTruthy()
  })
})
