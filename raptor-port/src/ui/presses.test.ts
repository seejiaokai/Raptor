// @vitest-environment jsdom
/* WHICH PRESS A CLICK BELONGS TO (ui/presses.ts; chat 648, 29 Dec 26), asked of the record itself. What the app does with the answer:
   leavewar/ui/doubletap-busy.test.tsx, askcard-second-down-first.test.tsx. The orders and the names are the ones measured in Chromium and in
   Playwright's WebKit. Times are written on the events; the page's own clock stands where the test puts it. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clickMadeAt, forgetLastPress, pressCount, pressesSince, pressNow, pressOf, resetPresses, type Press } from './presses'

let clock = 1000
beforeEach(() => { clock = 1000; vi.spyOn(performance, 'now').mockImplementation(() => clock) })
/* (this file alone loads the record without the question card, whose switch the set-up of both suites ends it by: testing/press-eaters.test.tsx) */
afterEach(() => { resetPresses(); vi.restoreAllMocks(); document.body.innerHTML = '' })

const at = <E extends Event>(e: E, made: number): E => Object.defineProperty(e, 'timeStamp', { value: made })
const base = { bubbles: true, cancelable: true, isPrimary: true, button: 0 }
const heard = (type: string, id: number, x = 10, o: { made?: number; kind?: string } = {}) =>
  document.body.dispatchEvent(at(new PointerEvent(type, { ...base, pointerId: id, pointerType: o.kind ?? 'touch', clientX: x, clientY: 10 }), o.made ?? clock))
const tap = (id: number, x = 10, o: { made?: number; kind?: string } = {}) => { heard('pointerdown', id, x, o); heard('pointerup', id, x, o) }
/* a click, and whose it was: `id`, `kind` as the browser names them, or no name at all. `then`: asked as it is heard */
const click = (x = 10, name: { id: number; kind: string } | null = null, then?: (e: MouseEvent) => void): number | null => {
  let whose: Press | null = null
  const ask = (e: Event) => { whose = pressOf(e); then?.(e as MouseEvent) }
  document.body.addEventListener('click', ask, { once: true })
  const o = { ...base, detail: 1, clientX: x, clientY: 10 }
  document.body.dispatchEvent(at(name ? new PointerEvent('click', { ...o, pointerId: name.id, pointerType: name.kind }) : new MouseEvent('click', o), clock))
  return (whose as Press | null)?.id ?? null
}

describe('a click finds its own press', () => {
  it('named by the browser: its own, whatever the order and the place', () => {
    tap(3); tap(4)
    expect([click(400, { id: 4, kind: 'touch' }), click(400, { id: 3, kind: 'touch' })]).toEqual([4, 3])
  })
  it('named by the browser, heard after a later press made 0.8 s on: still its own (the 0.7 s are for a click with no name)', () => {
    tap(3)
    clock += 800; heard('pointerdown', 4)
    expect(click(10, { id: 3, kind: 'touch' })).toBe(3)
    expect(click(10, { id: 4, kind: 'touch' })).toBe(4)
  })
  it('called the mouse\'s, as Safari\'s engine calls a finger\'s, or not named: the oldest press waiting at its place', () => {
    tap(3); tap(4)
    expect([click(10, { id: 1, kind: 'mouse' }), click()]).toEqual([3, 4])
    tap(5, 10); tap(6, 200)
    expect([click(200), click(10)], 'its place asked too; and the older, passed over, waits no more').toEqual([6, null])
  })
  it('one name used for every press (Playwright\'s WebKit, a pen): the oldest that waits', () => {
    const n: (number | undefined)[] = []
    tap(0); tap(0)
    for (const _ of [1, 2]) click(10, { id: 0, kind: 'touch' }, e => { n.push(pressOf(e)?.n) })
    expect(n).toEqual([pressCount() - 1, pressCount()])
  })
  it('a key\'s click is no press\'s', () => {
    tap(3)
    let whose: Press | null | undefined
    document.body.addEventListener('click', e => { whose = pressOf(e) }, { once: true })
    document.body.dispatchEvent(new MouseEvent('click', { ...base, detail: 0, clientX: 10, clientY: 10 }))
    expect(whose).toBeNull()
  })
})

describe('what is happening now is put down to the press being heard', () => {
  it('two more fingers down before the click: the click\'s own press, and the two that wait, the older first', () => {
    tap(3); tap(4); heard('pointerdown', 5)
    let now: Press | null = null, later: number[] = []
    click(10, null, () => { now = pressNow(); later = pressesSince(now!).map(p => p.id) })
    expect([(now as Press | null)?.id, later]).toEqual([3, [4, 5]])
  })
  it('with none being heard, the one heard of last; none, once a scroll or a pinch took what went', () => {
    tap(3)
    expect(pressNow()?.id).toBe(3)
    forgetLastPress()
    expect(pressNow()).toBeNull()
  })
  it('a pinch\'s second finger, being heard as what stood there goes, did not close it; its own click is its own still', () => {
    let now: Press | null | undefined
    document.body.addEventListener('pointerdown', () => { forgetLastPress(); now = pressNow() }, { once: true })
    heard('pointerdown', 3)
    expect(now).toBeNull()
    heard('pointerup', 3)
    expect(click()).toBe(3)
  })
  it('what stood round it when it went down is kept, though what was pressed has since left its window', () => {
    document.body.innerHTML = '<div class="win"><button></button></div>'
    const b = document.querySelector('button')!, w = document.querySelector('.win')!
    b.dispatchEvent(new PointerEvent('pointerdown', { ...base, pointerId: 7, pointerType: 'touch' }))
    b.remove()
    expect(pressNow()!.path.slice(0, 2)).toEqual([b, w])
  })
})

describe('when a click was made', () => {
  it('before the moment for a press already down as it began; else by its lift, by its down where the lift never came, by itself with no press', () => {
    const made: number[] = []
    const ask = (before: number) => (e: MouseEvent) => { made.push(clickMadeAt(e, before)) }
    heard('pointerdown', 3); const before = pressCount()
    clock = 1900; heard('pointerup', 3); click(10, null, ask(before))
    clock = 2500; tap(4, 10, { made: 2000 }); click(10, null, ask(before))
    clock = 3000; heard('pointerdown', 5, 10, { made: 2600 }); click(10, null, ask(before))
    clock = 4000; click(10, null, ask(before))
    expect(made).toEqual([0, 2000, 2600, 4000])
  })
})
