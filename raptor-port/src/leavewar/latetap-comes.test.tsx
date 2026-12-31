// @vitest-environment jsdom
/* WHAT COMES UNDER THE FINGER AT A PRESS TAKES NOTHING FROM ITS SECOND TAP (chat 648, 29 Dec 26; his design lesson 51, D4036, D1231, D1254, D262).
   A request's dates on Approvals bring the grid, or a man's window; the last day of "Pick dates…" takes the calendar away and the list jumps up;
   "Decide it in Approvals ›" brings the list over the grid. Nothing guarded any of them: the second tap of a double tap opened a day, went to
   another month, decided a bid. Pressed as a browser presses: the click comes only where the press and its touch were let through, and each event
   carries the moment it was made, on a clock of the test's own. A tap elsewhere is his own at once. */
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { resetAnswerTwin } from '../ui/AskCard'
import { PEOPLE, sansOn } from '../engine/people'
import { enterSquadron, notify } from '../state/store'
import { setPage } from '../state/view'
import { globalUndo } from '../undo'
import { _timelineEntries } from '../undo/timeline'
import { clearCells, getState, openDates, recordsAt, selectWar, setCell, setShowSans } from './state/store'
import * as sync from './sync'
import { LeaveWarPage } from './LeaveWarPage'
import { apprMode, setApprMode } from './ui/lwnav'

vi.setConfig({ testTimeout: 30000 })
useMsqWorld()
const HIM = 'bane', TUE = '2026-07-21', THU = '2026-07-23'
const id = (t: string) => screen.getByTestId(t)
const maybe = (t: string) => screen.queryByTestId(t)

let t = 0, day0 = 0
const go = (ms: number) => { t += ms; vi.setSystemTime(day0 + t) }
beforeEach(() => {
  t = 0; day0 = Date.now()
  vi.spyOn(performance, 'now').mockImplementation(() => 100_000 + t)
  signInAs('saber'); setPage('leavewar')
})
afterEach(() => { resetAnswerTwin(); cleanup(); setApprMode('off'); (window as { matchMedia?: unknown }).matchMedia = undefined })
const beats = (ms: number) => act(async () => { await new Promise(r => setTimeout(r, ms)) })

const at = <E extends Event>(e: E, made: number): E => Object.defineProperty(e, 'timeStamp', { value: 100_000 + made })
const send = (el: Element, e: Event) => { let went = true; act(() => { went = el.dispatchEvent(e) }); return went }
let fingers = 10
/* a finger at a place, whatever stands there as each of its events comes. `lift`: true where the browser goes on to make a click */
function finger(x = 200, y = 300, mouse = false) {
  const n = ++fingers, touch = [{ identifier: n, clientX: x, clientY: y }]
  const init = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: x, clientY: y, pointerId: mouse ? 1 : n, pointerType: mouse ? 'mouse' : 'touch' }
  const touched = (type: string, touches: unknown[], made: number) => at(Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches, changedTouches: touch }), made)
  return {
    down: (el: Element, made = t) => { send(el, at(new PointerEvent('pointerdown', init), made)); if (!mouse) send(el, touched('touchstart', touch, made)) },
    lift: (el: Element, made = t) => { send(el, at(new PointerEvent('pointerup', init), made)); return mouse || send(el, touched('touchend', [], made)) },
    click: (el: Element, made = t, detail = 1) => { send(el, at(new PointerEvent('click', { ...init, detail }), made)) },
  }
}
const tap = (el: Element, made = t, x = 200, y = 300) => { const f = finger(x, y); f.down(el, made); if (f.lift(el, made)) f.click(el, made) }
const enter = (el: Element) => { if (fireEvent.keyDown(el, { key: 'Enter' })) fireEvent.click(el, { detail: 0 }) }

const picker = () => maybe('bid-picker') ?? maybe('daylist-sheet')
const lines = () => screen.queryAllByTestId(`appr-line-${HIM}`)
const states = () => [TUE, THU].map(d => recordsAt(HIM, d).map((r: any) => `${r.code} ${r.state}`))
const steps = () => _timelineEntries().length
/* clicks that reached a month button: jsdom lays nothing out, so no month is lit by one */
const february = () => { const b = id('month-FEB'); let n = 0; b.addEventListener('click', () => { n++ }); return () => n }
const day = () => id(`cell-${HIM}-2026-07-22`)
const phone = () => { (window as any).matchMedia = (q: string) => ({ matches: /max-width: ?700px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) }

/* THE LINES HAVE A PLACE (chat 666, 30 Dec 26): a line decides only once it has stood where it stands (ui/apprmotion.ts), and jsdom lays nothing out. 60 apart,
   under the calendar of "Pick dates…" while it is up: its going moves every one of them, as a browser shows */
const unlaid = HTMLElement.prototype.getBoundingClientRect
/* (no spy: the whole Leave War is drawn here, and a spy keeps every call it ever heard) */
const laid = () => {
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    /* (a line's two buttons stand in it, and go with it) */
    const row = this.matches('.appr-line, .appr-aline, .appr-ok, .appr-no') && this.closest('.appr-line, .appr-aline')
    if (!row) return new DOMRect(0, 0, 0, 0)
    const i = [...document.querySelectorAll('.appr-line, .appr-aline')].indexOf(row)
    return new DOMRect(0, 120 + (document.querySelector('.appr-pickpop') ? 320 : 0) + i * 60, 400, 60)
  }
}
afterEach(() => { HTMLElement.prototype.getBoundingClientRect = unlaid })
async function approvals() {
  laid()
  expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
  expect(setCell(HIM, TUE, 'LL')).toBe(true); go(1000)
  expect(setCell(HIM, THU, 'OL')).toBe(true); go(1000)
  render(<LeaveWarPage active={true} />)
  await beats(300)
  act(() => setApprMode('page')); fireEvent.click(id('appr-m-2026-07')); go(5000)
}
/* a bid of a man with no row on the grid: a SANS man, SANS off the war again */
function noRow(): string {
  const sans = Object.keys(PEOPLE).find(p => sansOn(p))!
  expect(setShowSans(true)).toBe(true); expect(setCell(sans, TUE, 'LL')).toBe(true); expect(setShowSans(false)).toBe(true)
  return sans
}
const dates = (i = 0) => within(lines()[i]!).getByTestId('appr-dates')
/* the grid come, the day drawn: real time only, the clock stands */
const gridUp = async () => { await beats(400); expect(apprMode()).toBe('bar'); expect(day()).toBeTruthy() }

describe('a request\'s dates, tapped twice', () => {
  it('the second tap opens no day, though the page heard it late; one after the half second is his own', async () => {
    await approvals(); const first = t; tap(dates()); await gridUp()
    go(200); tap(day(), first + 200); expect(picker()).toBeNull()
    go(600); tap(day(), first + 220); expect(picker(), 'a third, heard late').toBeNull()
    tap(day()); expect(picker()).toBeTruthy()
  })
  it('…nor goes to another month where a month button came', async () => {
    await approvals(); tap(dates()); await gridUp()
    const heard = february()
    go(200); tap(id('month-FEB')); expect(heard()).toBe(0)
    go(600); tap(id('month-FEB')); expect(heard()).toBe(1)
  })
  it('…nor closes the window of a man with no row on the grid', async () => {
    const sans = noRow(); await approvals()
    tap(within(id(`appr-line-${sans}`)).getByTestId('appr-dates')); await beats(200); expect(id('person-window')).toBeTruthy()
    go(200); tap(id('pw-close')); expect(maybe('person-window')).toBeTruthy()
    go(600); tap(id('pw-close')); expect(maybe('person-window')).toBeNull()
  })
  it('the second finger already down on the dates before the first click is heard: its click opens nothing', async () => {
    await approvals(); const one = finger(), two = finger(), on = dates(), first = t
    one.down(on, first); one.lift(on, first + 50); two.down(on, first + 200); two.lift(on, first + 250)
    go(700); one.click(on, first + 50); await gridUp()
    two.click(day(), first + 250); expect(picker()).toBeNull()
  })
  it('the grid slow to be drawn: a tap made at 0.65 s, before he could see it, opens nothing', async () => {
    await approvals(); const page = id('approvals-page'), set = page.setAttribute.bind(page), first = t
    page.setAttribute = (k: string, v: string) => { if (k === 'hidden') go(700); set(k, v) }
    tap(dates()); expect(t - first, 'drawn 0.7 s after the tap').toBe(700)
    const heard = february()
    go(50); tap(id('month-FEB'), first + 650); expect(heard()).toBe(0)
  })
  it('the dates of a line under "Also since you last looked": the same', async () => {
    /* he looks; a bid is placed and taken back by the man himself; he looks again */
    expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
    render(<LeaveWarPage active={true} />); await beats(300)
    act(() => setApprMode('page')); go(1000); act(() => setApprMode('off'))
    act(() => { signInAs('ranger'); setCell(HIM, TUE, 'LL') }); go(1000)
    act(() => { clearCells([{ personId: HIM, date: TUE }]) }); go(1000)
    act(() => { signInAs('saber') }); act(() => setApprMode('page')); fireEvent.click(id('appr-new')); go(1000)
    tap(id('appr-also-dates')); await gridUp()
    go(200); tap(day()); expect(picker()).toBeNull()
  })
  it('WHAT HE MEANS: a tap elsewhere at 0.2 s opens its day at once (D262)', async () => {
    await approvals(); tap(dates()); await gridUp()
    go(200); tap(day(), t, 200, 360); expect(picker()).toBeTruthy()
  })
  it('…and after Enter on the dates, a tap at once anywhere is his own', async () => {
    await approvals(); enter(dates()); await gridUp()
    tap(day()); expect(picker()).toBeTruthy()
  })
})

describe('the last day of "Pick dates…", tapped twice', () => {
  const pick = (d: string) => id(`appr-range-day-${d}`)
  /* the calendar opens on the period's first month */
  const july = () => { for (let i = 0; i < 6; i++) fireEvent.click(id('appr-range-next')) }
  const open = async () => { phone(); await approvals(); tap(id('appr-pick')); july(); go(1000); tap(pick(TUE)); go(1000); expect(maybe('appr-range')).toBeTruthy() }
  it('the calendar goes, and the second tap decides nothing on the list come up under it', async () => {
    await open(); const was = [states(), steps()], first = t
    tap(pick(THU)); expect(maybe('appr-range')).toBeNull(); expect(lines()).toHaveLength(2)
    go(200); tap(within(lines()[0]!).getByTestId('appr-approve')); expect([states(), steps()]).toEqual(was)
    go(600); tap(within(lines()[1]!).getByTestId('appr-refuse'), first + 250); expect([states(), steps()], 'a third, heard late').toEqual(was)
    tap(within(lines()[0]!).getByTestId('appr-approve')); expect(lines()).toHaveLength(1)
  })
  it('…nor one already down on that day before the first click is heard', async () => {
    await open(); const was = [states(), steps()], one = finger(), two = finger(), on = pick(THU), first = t
    one.down(on, first); one.lift(on, first + 50); two.down(on, first + 200); two.lift(on, first + 250)
    go(700); one.click(on, first + 50); expect(maybe('appr-range')).toBeNull()
    two.click(within(lines()[0]!).getByTestId('appr-approve'), first + 250); expect([states(), steps()]).toEqual(was)
  })
  /* THE OPPOSITE OF WHAT THIS HELD (chat 666, 30 Dec 26). It read "WHAT HE MEANS: a tap elsewhere on the list at 0.2 s decides" (D262). The calendar's
     going moves EVERY line by its height: a tap made 0.2 s later was aimed at the list as it stood before, wherever on it, and decided a line that had
     not been there. D4036 in its own words: a tap on a line that has just moved up is ignored for a split second. What did not move is his at once,
     anywhere (pickdates.test.tsx) */
  it('a tap elsewhere on the list at 0.2 s decides nothing either: every line has just moved (D4036); at 0.7 s it does', async () => {
    await open(); tap(pick(THU)); const was = [states(), steps()]; go(200)
    tap(within(lines()[0]!).getByTestId('appr-approve'), t, 200, 400); expect([states(), steps()]).toEqual(was)
    go(500); tap(within(lines()[0]!).getByTestId('appr-approve'), t, 200, 400); expect(lines()).toHaveLength(1)
  })
  it('the first day of the two takes nothing away, and the last one tapped at once after it is his own', async () => {
    phone(); await approvals(); tap(id('appr-pick')); july(); go(1000)
    tap(pick(TUE)); go(150); tap(pick(THU), t, 230, 300); expect(maybe('appr-range')).toBeNull()
  })
})

/* (the two reads of 29 Dec 26: the press closed the calendar as it landed and its click was taken; the second tap decided the bid come up under it.
   SINCE CHAT 666, 30 Dec 26, it goes at the press's CLICK: nothing moves while the press is unfinished, so the click falls on what he pressed, and on a
   line it only closes the calendar. Then the list guards every line for the split second, D4036. The four answers below that are now the opposite each
   say so) */
describe('"Pick dates…" closed by a press outside it, tapped twice', () => {
  const approve = (i: number) => within(lines()[i]!).getByTestId('appr-approve')
  const open = async () => { phone(); await approvals(); tap(id('appr-pick')); go(1000); expect(maybe('appr-range')).toBeTruthy(); return [states(), steps()] }
  /* down on one man's Approve: the calendar stands (the opposite of before, which closed it here), and goes at the click, which falls on that Approve */
  const close = (on: () => Element = () => approve(0)) => {
    const f = finger(); f.down(on()); expect(maybe('appr-range'), 'landed: it stands').toBeTruthy()
    if (f.lift(on())) f.click(on())
    expect(maybe('appr-range'), 'clicked: it has gone').toBeNull()
  }
  it('the second tap decides nothing on the line come up under it; one after the half second is his own', async () => {
    const was = await open(), first = t
    close(); expect([states(), steps()], 'the press only closes').toEqual(was)
    go(200); tap(approve(1)); expect([states(), steps()]).toEqual(was)
    go(600); tap(approve(1), first + 250); expect([states(), steps()], 'a third, heard late').toEqual(was)
    tap(approve(1)); expect(lines()).toHaveLength(1)
  })
  it('…nor where the press was on nothing: the card beside the calendar', async () => {
    const was = await open()
    close(() => id('approvals-page'))
    go(200); tap(approve(1)); expect([states(), steps()]).toEqual(was)
    go(600); tap(approve(1)); expect(lines()).toHaveLength(1)
  })
  /* THE OPPOSITE OF WHAT THIS HELD ("a press that closes it and makes no click takes nothing from the next one elsewhere": the calendar went as the press
     landed, and the next tap at 0.2 s decided the line it fell on). A press that makes no click closes nothing; the next tap on a line then only closes
     the calendar, and a line is decided by a tap made once the lines have stood for the split second */
  it('a press that makes no click closes nothing; the next tap on a line only closes it, and one after the split second decides', async () => {
    const was = await open(), one = finger(); one.down(approve(0)); one.lift(approve(0)); await beats(20)
    expect(maybe('appr-range')).toBeTruthy()
    go(200); tap(approve(1), t, 200, 400); expect(maybe('appr-range')).toBeNull(); expect([states(), steps()]).toEqual(was)
    go(700); tap(approve(1), t, 200, 400); expect(lines()).toHaveLength(1)
  })
  it('…nor a mouse\'s double click beside the calendar', async () => {
    const was = await open(), one = finger(200, 300, true), two = finger(200, 300, true), card = id('approvals-page')
    one.down(card); one.lift(card); one.click(card); expect(maybe('appr-range')).toBeNull()
    go(180); two.down(approve(1)); two.lift(approve(1)); two.click(approve(1), t, 2); expect([states(), steps()]).toEqual(was)
    go(600); const three = finger(200, 300, true); three.down(approve(1)); three.lift(approve(1)); three.click(approve(1)); expect(lines()).toHaveLength(1)
  })
  /* THE OPPOSITE OF WHAT THIS HELD ("…while a second finger already down elsewhere on the list is his own"). That finger went down while the calendar
     stood. A finger's click is hit by the browser when it is made, against the list as it stands by then: on a phone it falls on a line that was not
     under that finger, so it decides nothing, wherever it went down */
  it('…nor a second finger already down elsewhere on the list when it goes', async () => {
    const was = await open(), one = finger(), two = finger(200, 400), first = t
    one.down(approve(0), first); one.lift(approve(0), first + 50); await beats(20)
    two.down(approve(1), first + 200); two.lift(approve(1), first + 250)
    go(700); one.click(approve(0), first + 50); expect(maybe('appr-range')).toBeNull(); expect([states(), steps()], 'the first').toEqual(was)
    two.click(approve(1), first + 250); expect([states(), steps()], 'the second').toEqual(was)
  })
  it('…nor with the second finger down before the first click is heard, 0.7 s late by the page\'s timers too', async () => {
    const was = await open(), one = finger(), two = finger(), first = t
    one.down(approve(0), first); one.lift(approve(1), first + 50); await beats(20)
    two.down(approve(1), first + 200); two.lift(approve(1), first + 250)
    go(700); await beats(700); one.click(approve(1), first + 50); expect([states(), steps()], 'the first').toEqual(was)
    two.click(approve(1), first + 250); expect([states(), steps()], 'the second').toEqual(was)
  })
  /* THE OPPOSITE OF WHAT THIS HELD ("WHAT HE MEANS: a tap elsewhere on the list at 0.2 s decides"): as for its last day, above */
  it('a tap elsewhere on the list at 0.2 s decides nothing either: every line has just moved (D4036); at 0.7 s it does', async () => {
    const was = await open(); close(); go(200)
    tap(approve(1), t, 200, 400); expect([states(), steps()]).toEqual(was)
    go(500); tap(approve(1), t, 200, 400); expect(lines()).toHaveLength(1)
  })
})

describe('"+1 pending in JAN - DEC 27 ›", tapped twice', () => {
  it('goes there, and not straight back by the link that came in its place; a later tap does', async () => {
    const here = getState().period.id, there = getState().wars.find(w => w.period.id !== here)!.period
    selectWar(there.id); expect(openDates(there.start, there.end)).toBe('set')
    expect(setCell(HIM, there.start, 'LL')).toBe(true); selectWar(here)
    await approvals()
    tap(id('appr-elsewhere')); expect(getState().period.id).toBe(there.id)
    go(200); tap(id('appr-elsewhere')); expect(getState().period.id).toBe(there.id)
    go(600); tap(id('appr-elsewhere')); expect(getState().period.id).toBe(here)
  })
})

describe('"Decide it in Approvals ›" in the clash note, tapped twice', () => {
  const clash = async () => {
    const mine = { person: noRow(), date: TUE, inputCode: 'SDO', bidCode: 'LL', war: getState().period.id, wayOut: 'bid' }
    vi.spyOn(sync, 'getClashes').mockReturnValue([mine as unknown as sync.SyncClash])
    await approvals(); act(() => setApprMode('off')); await beats(200); go(1000)
    expect(id('clash-go-0').textContent).toContain('Decide it in Approvals')
  }
  it('the page comes, and the second tap decides nothing on it; a later one does', async () => {
    await clash(); const was = [states(), steps()]
    tap(id('clash-go-0')); expect(apprMode()).toBe('page'); expect(lines()).toHaveLength(2)
    go(200); tap(within(lines()[0]!).getByTestId('appr-approve')); expect([states(), steps()]).toEqual(was)
    go(600); tap(within(lines()[0]!).getByTestId('appr-approve')); expect(lines()).toHaveLength(1)
  })
  /* THE OPPOSITE OF WHAT THIS HELD (chat 666, 30 Dec 26; it read "WHAT HE MEANS: elsewhere on the page, at once", and a tap 0.2 s after the link, elsewhere,
     approved). The whole list has only just come: he could not have aimed at a line of it. His D4796, reading (2): "the lines wait also as Approvals
     itself is opened"; D4036; two readers and the host's own press on the Approvals tab */
  it('elsewhere on the page at 0.2 s decides nothing either: every line has just come (D4796); at 0.7 s it does', async () => {
    await clash(); const was = [states(), steps()]; tap(id('clash-go-0')); go(200)
    tap(within(lines()[0]!).getByTestId('appr-approve'), t, 200, 400); expect([states(), steps()]).toEqual(was)
    go(500); tap(within(lines()[0]!).getByTestId('appr-approve'), t, 200, 400); expect(lines()).toHaveLength(1)
  })
})

/* THE LIST OF ANOTHER PERIOD, OR ANOTHER SQUADRON, HAS JUST COME (chat 666's walk, 30 Dec 26, 8 of 8 on this build and the live one): "+2 pending in JAN - DEC 27 ›",
   then at once a tap elsewhere on the screen, aimed at the list as it had stood: "Approved Trident's LL". D4036: a tap on a line that has just moved up is
   ignored for a split second; here every line has just come */
describe('another list come while Approvals is up: every line is guarded for the split second, wherever he taps (D4036)', () => {
  const other = () => getState().wars.find(w => w.period.id !== getState().period.id)!.period
  /* his two bids here, and two in the other period */
  async function both() {
    const here = getState().period.id, there = other()
    selectWar(there.id); expect(openDates(there.start, there.end)).toBe('set')
    const days = [`${there.start.slice(0, 4)}-07-20`, `${there.start.slice(0, 4)}-07-22`]
    for (const d of days) { expect(setCell(HIM, d, 'LL')).toBe(true); go(1000) }
    selectWar(here); await approvals()
    return { here, there: there.id }
  }
  /* what a tap at 0.2 s decides, 100 px and more from the press; then the same tap at 0.7 s, his own */
  const first = (what: 'appr-approve' | 'appr-refuse') => document.querySelector<HTMLElement>(`.appr-line [data-testid="${what}"]`)!
  function quickThenLater(what: 'appr-approve' | 'appr-refuse' = 'appr-approve') {
    const n = steps(), had = document.querySelectorAll('.appr-line').length
    expect(had).toBeGreaterThan(0)
    go(200); tap(first(what), t, 200, 400); expect([steps(), document.querySelectorAll('.appr-line').length], 'at 0.2 s').toEqual([n, had])
    go(500); tap(first(what), t, 200, 400); expect([steps(), document.querySelectorAll('.appr-line').length], 'at 0.7 s').toEqual([n + 1, had - 1])
  }
  it.each(['appr-approve', 'appr-refuse'] as const)('the link "+2 pending in …" (%s)', async what => {
    const { there } = await both()
    tap(id('appr-elsewhere'), t, 200, 120); expect(getState().period.id).toBe(there)
    quickThenLater(what)
  })
  it('…and a finger already down on the list as it came, however long it is held', async () => {
    const { there } = await both(), n = steps(), two = finger(200, 400)
    two.down(first('appr-approve')); go(100); tap(id('appr-elsewhere'), t, 200, 120); expect(getState().period.id).toBe(there)
    go(900); two.lift(first('appr-approve')); two.click(first('appr-approve')); expect(steps()).toBe(n)
  })
  it('View', async () => {
    const { there } = await both()
    const f = finger(200, 80); f.down(id('war-picker')); f.lift(id('war-picker')); fireEvent.change(id('war-picker'), { target: { value: there } }); f.click(id('war-picker')); expect(getState().period.id).toBe(there)
    quickThenLater()
  })
  it('the top bar\'s Undo of a change made in the other period', async () => {
    const { here, there } = await both()
    tap(first('appr-approve'), t, 200, 400); go(1000)
    act(() => { selectWar(there) }); go(2000); expect(getState().period.id).toBe(there)
    act(() => { expect(globalUndo().ok).toBe(true) }); expect(getState().period.id).toBe(here); expect(apprMode()).toBe('page')
    quickThenLater()
  })
  it('the squadron\'s name: another squadron\'s war', async () => {
    act(() => { signInAs('osprey'); expect(setCell(PID.osprey, '2026-02-10', 'LL')).toBe(true) }); go(1000); act(() => { signInAs('saber') })
    await approvals()
    act(() => { enterSquadron('u149'); notify() }); expect(id(`appr-line-${PID.osprey}`)).toBeTruthy()
    quickThenLater()
  })
  /* THE SAME AFTER New, All OR A MONTH (his D4798, 30 Dec 26: Feb tapped, then quickly where Static's Approve was, and Blade's leave of 2 Feb was approved). His two of
     July, one of February; and for New one placed by the man himself since he last looked. (Pressed in a browser: e2e/doubletap-more-leavewar.spec.ts) */
  const FEB = '2026-02-10'
  async function months() {
    render(<LeaveWarPage active={true} />); act(() => setApprMode('page')); go(1000); act(() => setApprMode('off')); cleanup()
    act(() => { signInAs('ranger'); expect(setCell(HIM, FEB, 'LL')).toBe(true) }); go(1000); act(() => { signInAs('saber') })
    await approvals(); expect(lines()).toHaveLength(2)
  }
  const chips = [['a month', 'appr-m-2026-02'], ['All', 'appr-all'], ['New', 'appr-new']] as const
  const by = { 'a finger': (el: Element) => tap(el, t, 200, 120), 'a mouse': (el: Element) => { const f = finger(200, 120, true); f.down(el); f.lift(el); f.click(el) }, 'the keys': enter } as const
  for (const [name, chip] of chips) for (const how of Object.keys(by) as (keyof typeof by)[]) it(`${name} picked by ${how}: every line of the new list ignores a tap for the split second (D4798)`, async () => {
    await months(); by[how](id(chip)); expect(id(chip).getAttribute('aria-pressed')).toBe('true'); expect(lines()).toHaveLength(name === 'All' ? 3 : 1)
    quickThenLater(how === 'a mouse' ? 'appr-refuse' : 'appr-approve')
  })
  it('…and a finger already down on the list as the month was picked, however long it is held (D4798)', async () => {
    await months(); const n = steps(), two = finger(200, 400)
    two.down(first('appr-approve')); go(100); tap(id('appr-all'), t, 200, 120); go(900)
    two.lift(first('appr-approve')); two.click(first('appr-approve')); expect(steps()).toBe(n)
  })
  it('THE CHIPS WORK AT ONCE (D4798): a second month, then "Pick dates…"; and the chip already lit, tapped again, changes no list, so a line under it is his at once', async () => {
    await months(); tap(id('appr-m-2026-02'), t, 200, 120); go(100)
    tap(id('appr-m-2026-07'), t, 260, 120); expect(lines()).toHaveLength(2); go(100)
    tap(id('appr-pick'), t, 40, 160); expect(maybe('appr-range')).toBeTruthy(); go(1000); tap(id('appr-pick'), t, 40, 160); go(1000)
    tap(id('appr-m-2026-07'), t, 260, 120); expect(lines()).toHaveLength(2); go(200)
    tap(first('appr-approve'), t, 200, 400); expect(lines()).toHaveLength(1)
  })
  it('WHAT DID NOT MOVE IS HIS AT ONCE (D262): a chip, and "Approve all", which only asks; its second tap at once approves nothing (D4062)', async () => {
    await both(); tap(id('appr-elsewhere'), t, 200, 120); const n = steps()
    go(200); tap(id('appr-approve-all'), t, 320, 200); expect(id('appr-approve-all').classList.contains('armed')).toBe(true)
    go(150); tap(id('appr-approve-all'), t, 320, 200); expect(steps()).toBe(n)
    tap(id('appr-new'), t, 40, 200); expect(id('appr-new').getAttribute('aria-pressed')).toBe('true')
  })
})
