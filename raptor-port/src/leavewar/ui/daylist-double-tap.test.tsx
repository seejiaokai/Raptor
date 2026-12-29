// @vitest-environment jsdom
/* THE DAY'S LIST UNDER A DOUBLE TAP (the walk of 25 Dec 26, W1-4 and its lead). Two faults of one press made twice:
   1. A decided leave changed places. A refused bid keeps no hours and counts by its half, so "Bank" (10 to 11), refused, stood above
      "Dentist" (8 to 9), and Dentist's "Refuse" came under the finger. While the list stays open every entry keeps its place, through a
      decision, Undo and Redo, and whatever joins or leaves (the list's own rule since round 3); opened afresh it reads by the day's order.
   2. "Delete" on the one of two took the list away, the one-day window came in its place, and the second tap placed leave from it. What
      arrives under a finger takes nothing from the press that brought it (his design lesson 51; D4272, about half a second): half a second from
      when it can be seen, for a page busy drawing it had used up the half second of the press itself. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stashDrop, stashPut } from '../../engine/weekstash'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify, writeInputs } from '../../state/store'
import { globalRedo, globalUndo } from '../../undo'
import { resetAnswerTwin } from '../../ui/AskCard'
import { changeAbsenceById, lwEditLists, openDates, placeApproved, recordsAt } from '../state/store'
import { leaveInputsAt } from '../sync'
import { Matrix } from './Matrix'

useMsqWorld()
const R = 'bane', D = '2026-07-24', BAD = '20/07/2026'
/* THE TEST'S OWN CLOCK: it stands still unless a case moves it (`wait`, `busy`), so how fast this machine is decides nothing. On the real one, a
   machine slowed by other runs made the second tap more than half a second after the first, and the app rightly took it: red with nothing wrong
   (GitHub, twice on 28 Dec 26). It is the date, the page's clock, its timers and its frames; and each event is stamped once, when first asked,
   which is as it is made: nothing moves the clock between. The world's day is kept. */
const stamp = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp')!
let ahead = 0
beforeEach(() => {
  vi.useFakeTimers({ now: Date.now(), toFake: ['Date', 'performance', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
  const ran = performance.now.bind(performance), stamps = new WeakMap<Event, number>()
  ahead = 1000   // (a page up for a second: a stamp of 0 reads as none)
  vi.spyOn(performance, 'now').mockImplementation(() => ran() + ahead)
  Object.defineProperty(Event.prototype, 'timeStamp', {
    configurable: true,
    get(this: Event) { if (!stamps.has(this)) stamps.set(this, performance.now()); return stamps.get(this) },
  })
})
let busy = 0
/* the page held up: its clock moves on, and no timer or frame of it runs meanwhile */
const held = (ms: number) => { ahead += ms; vi.setSystemTime(Date.now() + ms) }
/* a page slow to draw what the press brought */
const slow = () => { if (busy) held(busy) }
window.addEventListener('click', slow, true)
afterEach(() => { busy = 0; resetAnswerTwin(); cleanup(); stashDrop(BAD); vi.useRealTimers(); Object.defineProperty(Event.prototype, 'timeStamp', stamp) })

const el = (id: string) => screen.getByTestId(id), has = (id: string) => screen.queryByTestId(id) !== null
const find = (name: string) => leaveInputsAt(R, D).find(r => String(r.remarks) === name) as any
const wait = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
/* a press as a browser sends it, all at one spot unless told */
const press = (at: Element, x = 300, y = 700, kind = 'mouse') => {
  const ev = { bubbles: true, cancelable: true, pointerId: 1, pointerType: kind, isPrimary: true, button: 0, clientX: x, clientY: y }
  act(() => { at.dispatchEvent(new PointerEvent('pointerdown', ev)) })
  act(() => { at.dispatchEvent(new PointerEvent('pointerup', ev)) })
}
const clicked = (at: Element, x = 300, y = 700) => act(() => { at.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: x, clientY: y })) })
const tap = (at: Element, x = 300, y = 700, kind = 'mouse') => { press(at, x, y, kind); clicked(at, x, y) }
function leave(name: string, s: number, e: number) {
  /* (approved on an empty day, then given its day and its hours: a second leave of one morning is made on the Inputs page) */
  expect(placeApproved([{ personId: R, date: '2026-07-29' }], 'LL', { remarks: name }).approved).toBe(1)
  expect(writeInputs(() => { const r = leaveInputsAt(R, '2026-07-29').find(x => String(x.remarks) === name) as any; delete r.half; delete r.endDate; r.date = 'Jul 24'; r.allday = false; r.s = s; r.e = e })).toBe(true)
}
const refuse = (name: string) => expect(changeAbsenceById(R, D, String(find(name).iid), 'refused')).toBeNull()
function world() { signInAs('saber'); expect(openDates('2026-07-01', '2026-07-31')).toBe('set') }
const open = () => { act(() => { notify() }); render(<Matrix />); fireEvent.click(el(`cell-${R}-${D}`)) }
const rows = () => [...el('daylist').children] as HTMLElement[]
const named = (li: HTMLElement) => (li.querySelector('[data-testid$="-remarks"]') as HTMLInputElement).value
const names = () => rows().map(named)
const button = (row: number | string, which: 'approve' | 'refuse' | 'delete') => {
  const li = typeof row === 'number' ? rows()[row]! : rows().find(r => named(r) === row)!
  return li.querySelector(which === 'delete' ? '[data-testid^="dl-remove-"], [data-testid^="dl-clear-"]' : `[data-testid^="dl-${which}-"]`)!
}

describe('an entry keeps its place while the list is open', () => {
  it('the later leave refused: it stays second, and what is under the finger is still its own', () => {
    world(); leave('Dentist', 480, 540); leave('Bank', 600, 660); open()
    expect(names()).toEqual(['Dentist', 'Bank'])
    tap(button('Bank', 'refuse'))
    expect(recordsAt(R, D).map(r => (r as any).state)).toEqual(['refused'])
    expect(names()).toEqual(['Dentist', 'Bank'])
    expect(button(1, 'refuse').textContent).toBe('Refused')
  })
  it('through Undo and Redo, sent back to waiting, approved again', () => {
    world(); leave('Bank', 600, 660); leave('Trip', 780, 1020); open()
    expect(names()).toEqual(['Bank', 'Trip'])
    const still = (what: string) => expect(names(), what).toEqual(['Bank', 'Trip'])
    tap(button('Trip', 'refuse')); still('Trip refused')
    act(() => { globalUndo() }); still('Undo')
    act(() => { globalRedo() }); still('Redo')
    tap(button('Trip', 'refuse')); still('Trip waiting')
    tap(button('Trip', 'approve')); still('Trip approved')
    tap(button('Bank', 'approve')); still('Bank waiting')
    tap(button('Bank', 'refuse')); still('Bank refused')
    tap(button('Bank', 'refuse')); still('Bank waiting again')
  })
  it('one deleted, then brought back by Undo: its old place, the others unmoved', () => {
    world(); leave('Early', 420, 480); leave('Bank', 600, 660); leave('Trip', 780, 1020); open()
    expect(names()).toEqual(['Early', 'Bank', 'Trip'])
    tap(button('Bank', 'delete'))
    expect(names()).toEqual(['Early', 'Trip'])
    act(() => { globalUndo() })
    expect(names()).toEqual(['Early', 'Bank', 'Trip'])
  })
  it('one that joins while the list is open goes last, and moves none', () => {
    world(); leave('Bank', 600, 660); leave('Trip', 780, 1020); open()
    leave('Early', 420, 480)
    act(() => { notify() })
    expect(names()).toEqual(['Bank', 'Trip', 'Early'])
  })
  it('opened afresh it reads by the day again: a refused morning above the leave of 8 to 9', () => {
    world(); leave('Dentist', 480, 540); leave('Bank', 600, 660); open()
    tap(button('Bank', 'refuse'))
    fireEvent.click(el('daylist-close'))
    fireEvent.click(el(`cell-${R}-${D}`))
    expect(names()).toEqual(['Bank', 'Dentist'])
  })
})

describe('the second tap of a double tap presses nothing on what took the list’s place', () => {
  const beside = () => { world(); leave('Dentist', 480, 540); leave('Bank', 600, 660); refuse('Dentist'); open(); expect(names()).toEqual(['Dentist', 'Bank']) }
  const onDay = () => [...leaveInputsAt(R, D).map(r => `${r.type} ${r.remarks}`), ...recordsAt(R, D).map(r => `${(r as any).state} ${(r as any).remarks}`)]
  it.each([['at once', 0, 'mouse'], ['on a page that took 0.3 s to draw it', 300, 'mouse'], ['on a slow phone', 300, 'touch']] as const)('"Delete", again 0.35 s later, %s: no leave is placed', async (_how, ms, kind) => {
    beside()
    busy = ms
    tap(button('Bank', 'delete'), 300, 700, kind)
    busy = 0
    expect([has('daylist'), has('bid-picker')], 'the one-day window came in its place').toEqual([false, true])
    await wait(350)
    tap(el('bid-CCL'), 302, 701, kind)
    expect(onDay()).toEqual(['refused Dentist'])
    expect(has('bid-picker'), 'and the window is still there').toBe(true)
  })
  /* WHERE THE HALF SECOND BEGINS: when the window can be seen (ui/AskCard.tsx eatAnswerTwin). In both, the second tap is 0.65 s after the lift or
     the click: a half second begun at either is over by then */
  it('…a finger\'s click heard 0.3 s after its lift, the page\'s timers running on between: counted from the window, not the lift', async () => {
    beside()
    press(button('Bank', 'delete'), 300, 700, 'touch')
    await wait(300)
    clicked(button('Bank', 'delete'))
    expect([has('daylist'), has('bid-picker')], 'the one-day window came in its place').toEqual([false, true])
    await wait(350)
    tap(el('bid-CCL'), 302, 701, 'touch')
    expect(onDay()).toEqual(['refused Dentist'])
  })
  it.each(['mouse', 'touch'])('…the window put up at once and first drawn 0.3 s later (%s): counted from that frame', async kind => {
    beside()
    tap(button('Bank', 'delete'), 300, 700, kind)
    expect([has('daylist'), has('bid-picker')], 'the one-day window came in its place').toEqual([false, true])
    held(300)
    await wait(350)
    tap(el('bid-CCL'), 302, 701, kind)
    expect(onDay()).toEqual(['refused Dentist'])
  })
  /* THE SECOND FINGER DOWN BEFORE THE FIRST TAP'S CLICK IS HEARD (the cause read of 29 Dec 26, chat 648; ui/presses.ts): a finger's click is made
     only once the page has answered its touch, so on a busy phone the second press is heard, down on "Delete", before the first click takes the
     list away. The newest press was asked whether it had let go: it had not, nothing was armed, and its click placed leave. */
  it('"Delete", the second finger down on it before the first tap\'s click is heard: its lift and its click fall on the window come under it and place nothing', async () => {
    beside()
    const del = button('Bank', 'delete')
    const f = (id: number) => ({ bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: true, button: 0, clientX: 300, clientY: 700 })
    act(() => { del.dispatchEvent(new PointerEvent('pointerdown', f(2))) }); act(() => { del.dispatchEvent(new PointerEvent('pointerup', f(2))) })
    act(() => { del.dispatchEvent(new PointerEvent('pointerdown', f(3))) })
    clicked(del)
    const came = performance.now()
    expect([has('daylist'), has('bid-picker')], 'the one-day window came in its place').toEqual([false, true])
    act(() => { el('bid-CCL').dispatchEvent(new PointerEvent('pointerup', f(3))) })
    clicked(el('bid-CCL'))
    expect(onDay()).toEqual(['refused Dentist'])
    expect(has('bid-picker'), 'and the window is still there').toBe(true)
    /* …and a third at once, as "Refuse" tapped three times (25 Dec 26): made as the window came, by the browser's stamp, and heard 0.65 s later: the
       half second is asked of when it was made, never of when the page heard it */
    const made = (type: string) => Object.defineProperty(new PointerEvent(type, f(4)), 'timeStamp', { value: came })
    await wait(650)
    act(() => { el('bid-CCL').dispatchEvent(made('pointerdown')) }); act(() => { el('bid-CCL').dispatchEvent(made('pointerup')) })
    clicked(el('bid-CCL'))
    expect(onDay(), 'the third').toEqual(['refused Dentist'])
  })
  it('a slower press, or one elsewhere in the window, places it as ever', async () => {
    beside()
    tap(button('Bank', 'delete'))
    await wait(650)
    tap(el('bid-CCL'))
    expect(onDay().some(x => x.startsWith('CCL'))).toBe(true)
    cleanup()
  })
  it('…one elsewhere at once', () => {
    beside()
    tap(button('Bank', 'delete'))
    tap(el('bid-CCL'), 420, 640)
    expect(onDay().some(x => x.startsWith('CCL'))).toBe(true)
  })
  it('"Delete" on one of three: the next entry, come under the finger, is not deleted too', async () => {
    world(); leave('Early', 420, 480); leave('Bank', 600, 660); leave('Trip', 780, 1020); open()
    tap(button('Bank', 'delete'))
    await wait(150)
    tap(button('Trip', 'delete'))
    expect(names()).toEqual(['Early', 'Trip'])
    await wait(650)
    tap(button('Trip', 'delete'))
    expect(find('Trip'), 'a press of its own takes it').toBeUndefined()
  })
  it('…nor is the approved leave under a refused bid', async () => {
    world(); leave('Dentist', 480, 540); leave('Bank', 600, 660); leave('Trip', 780, 1020); refuse('Dentist'); open()
    tap(button('Dentist', 'delete'))
    await wait(150)
    tap(button('Bank', 'delete'))
    expect(names()).toEqual(['Bank', 'Trip'])
  })
  it('"OK, seen" on one of two notices: the other is not read for him', async () => {
    world()
    const notice = (id: string, seq: number) => ({ id, kind: 'notice', code: 'LL', was: 'pending', byType: 'ATT C', seq, at: '2026-07-14' }) as any
    act(() => { lwEditLists([{ personId: R, date: D, drop: [], add: [notice('n1', 7), notice('n2', 8)] }]) })
    open()
    tap(el('dl-seen-n1'))
    await wait(150)
    tap(el('dl-seen-n2'))
    expect(recordsAt(R, D).map(r => r.id)).toEqual(['n2'])
  })
  it('the one-day window become the list, a bid kept pending: the second tap presses nothing in the list', async () => {
    world()
    expect(placeApproved([{ personId: R, date: D }], '*LL', { remarks: 'Bank' }).approved).toBe(1)
    stashPut(BAD, '{"unreadable":true}')
    open()
    fireEvent.click(el('portion-pm'))
    if (el('bid-approve-tick').getAttribute('aria-checked') !== 'true') fireEvent.click(el('bid-approve-tick'))
    busy = 300
    tap(el('bid-LL'))
    busy = 0
    expect(has('daylist'), 'the list came').toBe(true)
    const bid = recordsAt(R, D).find(r => r.kind === 'request')!
    await wait(350)
    tap(el(`dl-clear-${bid.id}`))
    expect(recordsAt(R, D)).toContainEqual(bid)
  })
  it('another day tapped while the list is up: its window comes under the finger, and the second tap places nothing from it', async () => {
    beside()
    const day = el(`cell-${R}-2026-07-22`)
    tap(day, 300, 700, 'touch')
    expect([has('daylist'), has('bid-picker')], 'the 22nd’s own window').toEqual([false, true])
    await wait(200)
    tap(el('bid-CCL'), 300, 700, 'touch')
    expect(leaveInputsAt(R, '2026-07-22')).toEqual([])
  })
  it('a window that closes with none in its place holds nothing but the grid (the grid’s own guard): another button there is pressed', () => {
    world(); act(() => { notify() }); render(<Matrix />)
    const a = el(`cell-${R}-2026-07-22`), b = el(`cell-${R}-2026-07-23`), at = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 5, clientY: 5 }
    const pointed = document.elementFromPoint
    document.elementFromPoint = () => b
    act(() => { a.dispatchEvent(new PointerEvent('pointerdown', { ...at, bubbles: true })) })
    act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...at, clientX: 40 })) })
    act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...at, clientX: 40 })) })
    fireEvent.click(b)
    document.elementFromPoint = pointed
    tap(el('sel-cancel'))
    expect(has('select-sheet')).toBe(false)
    tap(el('open-chip'))
    expect(has('open-dates')).toBe(true)
  })
  it('a window opened where none stood is as ever: his next press is his own', () => {
    world(); act(() => { notify() }); render(<Matrix />)
    tap(el(`cell-${R}-${D}`))
    tap(el('bid-CCL'))
    expect(onDay()).toEqual(['CCL '])
  })
})
