// @vitest-environment jsdom
/* WHICH PRESS A CLICK BELONGS TO (ui/presses.ts; chat 648, 29 Dec 26), asked of the record itself. What the app does with the answer:
   leavewar/ui/doubletap-busy.test.tsx, askcard-second-down-first.test.tsx. The orders and the names are the ones measured in Chromium and in
   Playwright's WebKit. Times are written on the events; the page's own clock stands where the test puts it. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ate, clickMadeAt, forgetLastPress, noClick, pressCount, pressesSince, pressNow, pressOf, refuse, resetPresses, samePress, type Press } from './presses'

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
  it('named by the browser, heard after a later press made 0.8 s on: still its own (the 0.6 s are for a click with no name)', () => {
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
  /* (the second reads of 29 Dec 26: every guard would be off, without a word, in a browser that names a click by a number of another kind) */
  it('named a finger\'s, by a number no press had: asked by its place, as one with no name; the older, passed over, waits no more', () => {
    tap(3)
    expect(click(10, { id: 99, kind: 'touch' })).toBe(3)
    tap(4, 10); tap(5, 200)
    expect([click(200, { id: 98, kind: 'touch' }), click(10, { id: 97, kind: 'touch' })]).toEqual([5, null])
  })
  it('named by a press whose click has been heard: no other press\'s', () => {
    tap(3); tap(4)
    const named = (id: number) => click(10, { id, kind: 'touch' })
    expect([named(3), named(3), named(4)]).toEqual([3, null, 4])
  })
  it('sent on as a copy by the app: the same press\'s, and refused as it is', () => {
    const e = (id: number) => at(new PointerEvent('click', { ...base, detail: 1, pointerId: id, pointerType: 'touch', clientX: 10, clientY: 10 }), clock)
    tap(3); tap(4)
    const first = e(3), copy = at(new MouseEvent('click', { ...base, detail: 1, clientX: 10, clientY: 10 }), clock)
    let during: Press | null = null
    document.body.addEventListener('click', () => { during = pressNow() }, { capture: true })
    document.body.dispatchEvent(first); samePress(first, copy); document.body.dispatchEvent(copy)
    expect([pressOf(copy)?.id, (during as Press | null)?.id, pressesSince(pressOf(copy)!).length], 'and the second tap still waits for its own').toEqual([3, 3, 1])
    refuse(pressOf(first)!)
    const again = e(3); samePress(first, again); document.body.dispatchEvent(again)
    expect(again.defaultPrevented).toBe(true)
  })
  it('a key\'s click is no press\'s', () => {
    tap(3)
    let whose: Press | null | undefined
    document.body.addEventListener('click', e => { whose = pressOf(e) }, { once: true })
    document.body.dispatchEvent(new MouseEvent('click', { ...base, detail: 0, clientX: 10, clientY: 10 }))
    expect(whose).toBeNull()
  })
})

/* HIS iPHONE (measured 29 Dec 26, iOS 18.7, six double taps, all alike; the table: docs/superpowers/briefs/2026-12-29-lw-press-owner-redesign-brief.md):
   every touch has a number of its own, below zero, and its click carries that number but calls itself a mouse's. The app asked for number AND kind, so
   it threw the number away and guessed. A double tap's second press often makes no click at all there, and must be given none */
describe('a click that carries its finger\'s own number and calls itself a mouse\'s: that press\'s, never a guess', () => {
  const ios = (id: number, x = 10, then?: (e: MouseEvent) => void) => click(x, { id, kind: 'mouse' }, then)
  it('the page busy 0.4 s at the first press (his rounds 1, 3, 5): the first click the first\'s; the second press makes none, and the next tap\'s is its own', () => {
    clock = 1290; tap(-45, 10, { made: 1000 }); tap(-43, 10, { made: 1010 }); clock = 1398
    expect(ios(-45)).toBe(-45)
    clock += 400; tap(-41)
    expect(ios(-41)).toBe(-41)
  })
  it('the page busy 0.7 s after the window went (his rounds 2, 4, 6): the same', () => {
    tap(-43); clock += 27
    expect(ios(-43)).toBe(-43)
    const second = clock + 180; clock = second + 632; tap(-41, 10, { made: second })
    clock += 300; tap(-39)
    expect(ios(-39)).toBe(-39)
  })
  it('0.7 s apart on a busy page, the second 4 px aside', () => { tap(-11, 10); clock += 700; tap(-13, 14); expect([ios(-11, 10), ios(-13, 14)]).toEqual([-11, -13]) })
  it('0.7 s apart, two places 20 px apart', () => { tap(-11, 10); clock += 700; tap(-13, 30); expect([ios(-11, 10), ios(-13, 30)]).toEqual([-11, -13]) })
  it('three quick taps, the middle one 50 px aside, the last two heard late', () => {
    tap(-11, 10); const t = clock; clock = t + 1000; tap(-13, 60, { made: t + 300 }); tap(-15, 10, { made: t + 600 })
    expect([ios(-11, 10), ios(-13, 60), ios(-15, 10)]).toEqual([-11, -13, -15])
  })
  it('heard out of their order, and away from where they went down: each its own still, and none passed over', () => {
    tap(-11); tap(-13)
    expect([ios(-13, 400), ios(-11, 400)]).toEqual([-13, -11])
  })
  it('a pen\'s the same', () => {
    tap(-11, 10, { kind: 'pen' }); clock += 700; tap(-13, 14, { kind: 'pen' })
    expect([ios(-11, 10), ios(-13, 14)]).toEqual([-11, -13])
  })
  it('named by a press whose click has been heard: no other press\'s', () => {
    tap(-11); tap(-13)
    expect([ios(-11), ios(-11), ios(-13)]).toEqual([-11, null, -13])
  })
  /* (the fresh Opus's read of 29 Dec 26: held by no test. Passed over, the second tap would not be refused) */
  it('one named out of its order passes no other over: those between still wait', () => {
    tap(-9); tap(-11); tap(-13); ios(-13)
    let later: number[] = []
    ios(-9, 10, () => { later = pressesSince(pressNow()!).map(p => p.id) })
    expect(later).toEqual([-11])
  })
  it('a number used again: the press that waits', () => {
    const n: (number | undefined)[] = []
    for (const _ of [1, 2]) { tap(-11); ios(-11, 10, e => { n.push(pressOf(e)?.n) }); clock += 700 }
    expect(n).toEqual([pressCount() - 1, pressCount()])
  })
  it('a press the app ate, or refused: its click is its own, and reaches nothing; the next press\'s is untouched', () => {
    const got: number[] = [], off = new AbortController()
    document.body.addEventListener('click', e => { got.push((e as PointerEvent).pointerId) }, { signal: off.signal })
    const send = (id: number) => { const e = at(new PointerEvent('click', { ...base, detail: 1, pointerId: id, pointerType: 'mouse', clientX: 10, clientY: 10 }), clock); document.body.dispatchEvent(e); return [pressOf(e)?.id, e.defaultPrevented] }
    tap(-11); ate(pressNow()!); tap(-13); refuse(pressNow()!); tap(-15)
    expect([send(-11), send(-13), send(-15)]).toEqual([[-11, true], [-13, true], [-15, false]])
    expect(got).toEqual([-15])
    off.abort()
  })
  it('sent on as a copy by the app: the same press\'s, and the other still waits for its own', () => {
    const e = at(new PointerEvent('click', { ...base, detail: 1, pointerId: -13, pointerType: 'mouse', clientX: 10, clientY: 10 }), clock)
    tap(-11); tap(-13)
    document.body.dispatchEvent(e)
    const copy = new PointerEvent('click', e); samePress(e, copy); document.body.dispatchEvent(copy)
    expect([pressOf(copy)?.id, ios(-11)]).toEqual([-13, -11])
  })
  it('a real mouse of the very number a finger has: the mouse\'s click is the mouse\'s, the finger\'s asked as one with no name', () => {
    tap(1); tap(1, 10, { kind: 'mouse' })
    const kinds: (string | undefined)[] = []
    for (const _ of [1, 2]) ios(1, 10, e => { kinds.push(pressOf(e)?.kind) })
    expect(kinds).toEqual(['mouse', 'touch'])
  })
})

describe('of several that wait near an unnamed click', () => {
  const press = (el: Element, id: number, x = 10, o: PointerEventInit = {}) => {
    for (const type of ['pointerdown', 'pointerup']) el.dispatchEvent(at(new PointerEvent(type, { ...base, pointerId: id, pointerType: 'touch', clientX: x, clientY: 10, ...o }), clock))
  }
  const whoseOn = (el: Element, x = 10, made = clock) => {
    const e = at(new MouseEvent('click', { ...base, detail: 1, clientX: x, clientY: 10 }), made)
    el.dispatchEvent(e)
    return pressOf(e)?.id ?? null
  }
  const box = () => {
    document.body.innerHTML = '<div id="w"><button id="b">b</button></div><p id="p">p</p>'
    return ['w', 'b', 'p'].map(id => document.getElementById(id)!) as [HTMLElement, HTMLElement, HTMLElement]
  }
  it('the one whose lift the click is stamped with', () => {
    tap(3); clock += 300; tap(4); const lift = clock; clock += 200
    expect(whoseOn(document.body, 10, lift)).toBe(4)
  })
  it('the one that went down on the very thing clicked, before one inside it', () => {
    const [w, b] = box()
    press(b, 3); press(w, 4)
    expect(whoseOn(w)).toBe(4)
  })
  it('one inside what is clicked, before one on something else', () => {
    const [w, b, p] = box()
    press(p, 3); press(b, 4)
    expect(whoseOn(w)).toBe(4)
  })
  it('one lifted, before one still down, though that one is nearer', () => {
    heard('pointerdown', 3, 30); tap(4, 10)
    expect(whoseOn(document.body, 30)).toBe(4)
  })
  it('the nearest', () => {
    tap(3, 10); tap(4, 30)
    expect(whoseOn(document.body, 30)).toBe(4)
  })
  /* (the second reads of 29 Dec 26: a page that stood still hears two taps 0.7 s apart in one moment, and the first click went to the second) */
  it('lifted 0.7 s apart but heard in one moment: both wait, the older first', () => {
    clock = 1750
    tap(3, 10, { made: 1000 }); tap(4, 10, { made: 1700 })
    expect([click(), click()]).toEqual([3, 4])
  })
  /* (the third reads: the page busy a second over the first tap's lift, so the second is heard late; the first click went to the second press) */
  it('a double tap, its second half heard a second late: both wait, the older first', () => {
    tap(3)
    clock = 2000; tap(4, 10, { made: 1250 })
    expect([click(), click()]).toEqual([3, 4])
  })
  it('a double tap whose first finger slid a little, the clicks not named: still each its own', () => {
    heard('pointerdown', 3, 10); heard('pointerup', 3, 14); clock += 200
    tap(4, 10); clock += 5
    expect([click(10), click(10)]).toEqual([3, 4])
  })
  it('the same, the click given where the first finger lifted', () => {
    heard('pointerdown', 3, 14); heard('pointerup', 3, 10); clock += 200
    tap(4, 10); clock += 5
    expect([click(10), click(10)]).toEqual([3, 4])
  })
  it('three taps 0.55 s apart, all heard before a click: each its own, by when their lifts were heard', () => {
    tap(3); clock += 550; tap(4); clock += 550; tap(5)
    expect([click(), click(), click()]).toEqual([3, 4, 5])
  })
  it('three quick taps, the last two heard late: each its own, the oldest first (each asked against the next, not the last)', () => {
    tap(3)
    clock = 2000; tap(4, 10, { made: 1400 }); tap(5, 10, { made: 1800 })
    expect([click(), click(), click()]).toEqual([3, 4, 5])
  })
  it('a finger held 0.7 s that made no click, then a tap heard late: the tap\'s (asked of when they went down, not of the lift)', () => {
    heard('pointerdown', 3); clock = 1700; heard('pointerup', 3)
    clock = 2400; tap(4, 10, { made: 1900 })
    expect(click()).toBe(4)
  })
  it('lifted 0.5 s apart but heard a second apart: the older made no click, for its click would have been heard by then', () => {
    tap(3)
    clock = 2000; tap(4, 10, { made: 1500 })
    expect(click()).toBe(4)
  })
  it('a press of its own, before one more finger of the same touch', () => {
    press(document.body, 3, 10, { isPrimary: false }); tap(4)
    expect(whoseOn(document.body)).toBe(4)
  })
  it('never a mouse\'s once something else is pressed: its click comes with its lift, or never', () => {
    tap(1, 10, { kind: 'mouse' }); tap(4)
    expect(whoseOn(document.body)).toBe(4)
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
  it('a finger\'s, named by its own number: its lift; by one no press had: its down, for that lift may be stamped as it was heard', () => {
    const made: number[] = []
    for (const id of [3, 99]) {
      heard('pointerdown', 3, 10, { made: 1000 }); clock = 1900; heard('pointerup', 3)
      if (id === 99) { resetPresses(); heard('pointerdown', 3, 10, { made: 1000 }); heard('pointerup', 3) }
      click(10, { id, kind: 'touch' }, e => { made.push(clickMadeAt(e, 0)) })
    }
    expect(made).toEqual([1900, 1000])
  })
  it('a finger\'s, by its own number but called a mouse\'s (his iPhone): its down, for Safari\'s engine may stamp the lift as it was heard', () => {
    const made: number[] = []
    heard('pointerdown', -11, 10, { made: 1000 }); clock = 1900; heard('pointerup', -11)
    click(10, { id: -11, kind: 'mouse' }, e => { made.push(clickMadeAt(e, 0)) })
    expect(made).toEqual([1000])
  })
})

describe('a press that makes no click is never given a later one\'s (both blind reads of 29 Dec 26)', () => {
  it('one the app ate, said so by whoever ate it', () => {
    tap(3); noClick(pressNow()!); tap(4)
    expect([click(), click()]).toEqual([4, null])
  })
  it('a finger the app ate as it landed', () => {
    heard('pointerdown', 3); ate(pressNow()!); heard('pointerup', 3); tap(4)
    expect([click(), click()]).toEqual([4, null])
  })
  it('one lifted far from where it went down', () => {
    heard('pointerdown', 3); heard('pointerup', 3, 100); tap(4)
    expect([click(), click()]).toEqual([4, null])
  })
  it('one held, whose click has not come 0.6 s after its lift; one number for both', () => {
    heard('pointerdown', 0); clock += 900; heard('pointerup', 0)
    clock += 540; heard('pointerdown', 0); clock += 61; heard('pointerup', 0)
    const n: (number | undefined)[] = []
    click(10, { id: 1, kind: 'mouse' }, e => { n.push(pressOf(e)?.n) })
    expect(n).toEqual([pressCount()])
  })
  it('a pen\'s drag, then its tap, one number for both: the tap\'s', () => {
    heard('pointerdown', 7, 10, { kind: 'pen' }); heard('pointerup', 7, 300, { kind: 'pen' }); tap(7, 300, { kind: 'pen' })
    const n: (number | undefined)[] = []
    click(300, { id: 7, kind: 'pen' }, e => { n.push(pressOf(e)?.n) })
    expect(n).toEqual([pressCount()])
  })
})

/* a pen that hovers keeps one number and, on a computer, clicks though its down was refused; a greyed control sends no click, so the tap on it waits still
   (30 Dec 26: that click was given to that tap, and let by) */
describe('a pen’s press the app ate takes the pen’s older ones with it', () => {
  const PEN = { kind: 'pen' }
  const send = (id: number, kind = 'pen') => {
    const e = at(new PointerEvent('click', { ...base, detail: 1, clientX: 10, clientY: 10, pointerId: id, pointerType: kind }), clock)
    return { stopped: !document.body.dispatchEvent(e), n: pressOf(e)?.n }
  }
  it('its click reaches nothing, whichever of them it is given (refused, each of them)', () => {
    tap(7, 10, PEN); clock += 100; heard('pointerdown', 7, 10, PEN); ate(pressNow()!); heard('pointerup', 7, 10, PEN)
    expect(send(7).stopped).toBe(true)
  })
  it('where it made no click, the pen’s next press, 0.3 s on, is heard as its own (the older are owed none)', () => {
    tap(7, 10, PEN); clock += 100; heard('pointerdown', 7, 10, PEN); ate(pressNow()!); heard('pointerup', 7, 10, PEN)
    clock += 300; tap(7, 10, PEN)
    expect(send(7)).toEqual({ stopped: false, n: pressCount() })
  })
  it('and only that pen’s: another’s, a finger’s, and the pen’s own next one are heard', () => {
    tap(8, 10, PEN); const other = pressCount(); tap(3); const finger = pressCount()
    heard('pointerdown', 7, 10, PEN); ate(pressNow()!); heard('pointerup', 7, 10, PEN); clock += 50
    expect([send(8), send(3, 'touch')]).toEqual([{ stopped: false, n: other }, { stopped: false, n: finger }])
    send(7); clock += 900; tap(7, 10, PEN); expect(send(7)).toEqual({ stopped: false, n: pressCount() })
  })
  it.each([['pen', 'touch'], ['touch', 'pen']])('nor one of another kind that has its very number: a %s’s tap before a %s’s eaten press is heard', (older, eaten) => {
    tap(7, 10, { kind: older }); const its = pressCount(); heard('pointerdown', 7, 10, { kind: eaten }); ate(pressNow()!); heard('pointerup', 7, 10, { kind: eaten })
    expect(send(7, older)).toEqual({ stopped: false, n: its })
  })
})

describe('a mouse and a finger', () => {
  it('a mouse\'s click between a finger\'s lift and its click is the mouse\'s own', () => {
    tap(3); tap(1, 10, { kind: 'mouse' })
    expect([click(10, { id: 1, kind: 'mouse' }), click()]).toEqual([1, 3])
  })
  it('a mouse\'s press that made no click never takes a finger\'s', () => {
    tap(1, 10, { kind: 'mouse' }); tap(3)
    expect(click(10, { id: 1, kind: 'mouse' })).toBe(3)
  })
  it('a click where nothing was pressed is no press\'s', () => {
    tap(3)
    expect(click(400, { id: 1, kind: 'mouse' })).toBeNull()
  })
})

it('a press of 9 seconds ago with no click yet claims none', () => {
  tap(3); clock += 9000
  expect(click()).toBeNull()
})
it('two taps of one number, both lifted, the clicks not named: the first\'s, then the second\'s', () => {
  const n: (number | undefined)[] = []
  tap(0); tap(0)
  for (const _ of [1, 2]) click(10, null, e => { n.push(pressOf(e)?.n) })
  expect(n).toEqual([pressCount() - 1, pressCount()])
})

describe('a press refused by its own number', () => {
  const off = new AbortController()
  const button = (id: string) => { const b = document.createElement('button'); b.id = id; document.body.append(b); return b }
  it('its lift, its mouse press and its click reach nothing, whatever was pressed since; the other press is untouched', () => {
    const b = button('b'), got: string[] = []
    for (const t of ['pointerup', 'mousedown', 'click']) b.addEventListener(t, e => { got.push(`${t} ${(e as PointerEvent).pointerId}`) })
    const send = (t: string, id: number) => { const e = at(new PointerEvent(t, { ...base, detail: 1, pointerId: id, pointerType: 'touch', clientX: 10, clientY: 10 }), clock); b.dispatchEvent(e); return e.defaultPrevented }
    send('pointerdown', 3); refuse(pressNow()!); send('pointerdown', 4)
    send('pointerup', 3); send('pointerup', 4)
    expect([send('mousedown', 3), send('click', 3), send('mousedown', 4), send('click', 4)]).toEqual([true, true, false, false])
    expect(got).toEqual(['pointerup 4', 'mousedown 4', 'click 4'])
  })
  /* (the second reads of 29 Dec 26: a puck under the second finger stayed in the air, a window's drag held) */
  it('whoever heard it go down hears it end, as a press taken away and never as a lift; one the app ate as it landed says nothing', () => {
    const b = button('b'), got: string[] = []
    for (const t of ['pointerdown', 'pointerup', 'pointercancel']) document.addEventListener(t, e => { got.push(`${t} ${(e as PointerEvent).pointerId} ${(e as PointerEvent).pointerType}`) }, { signal: off.signal })
    const send = (t: string, id: number) => b.dispatchEvent(at(new PointerEvent(t, { ...base, pointerId: id, pointerType: 'touch', clientX: 10, clientY: 10 }), clock))
    send('pointerdown', 3); const p = pressNow()!; refuse(p); send('pointerup', 3)
    expect(got).toEqual(['pointerdown 3 touch', 'pointercancel 3 touch'])
    expect(p.click, 'and it is remembered: its click is still to be refused').toBe('waits')
    const click3 = new PointerEvent('click', { ...base, detail: 1, pointerId: 3, pointerType: 'touch', clientX: 10, clientY: 10 }); b.dispatchEvent(click3)
    expect(click3.defaultPrevented).toBe(true)
    got.length = 0
    window.addEventListener('pointerdown', e => { e.stopPropagation(); ate(pressOf(e)!) }, { capture: true, once: true })
    send('pointerdown', 4); send('pointerup', 4)
    expect(got).toEqual([])
    off.abort()
  })
  it('spared where whoever refused it says so', () => {
    const a = button('a'), b = button('b'), got: string[] = []
    for (const el of [a, b]) el.addEventListener('click', () => { got.push(el.id) })
    for (const on of [a, b]) { tap(3); refuse(pressNow()!, e => e.target === b); on.dispatchEvent(at(new MouseEvent('click', { ...base, detail: 1, clientX: 10, clientY: 10 }), clock)) }
    expect(got).toEqual(['b'])
  })
})

/* EVERY ORDER, NOT EXAMPLES (the cause read of 29 Dec 26: four mends in a night, each for the one order of taps a reader had just found). Every
   sequence of two, three and four taps from a small set, heard in every order a browser gives them, and each click asked whose it is: its own
   press's. A browser's facts, and the model's: the clicks come in the order of their presses, each after its own lift, at where its finger lifted
   or landed, stamped as it is heard or with that lift, named by its finger (Chromium), by its finger's number but called a mouse's (his iPhone), or
   called the mouse's, number 1 (Playwright's WebKit).
   TWO KINDS OF SEQUENCE WHOSE TRUTH THE PAGE CANNOT KNOW, named here:
   - UNSEEN: a finger that slid 10 px and made no click (a browser's own choice), another tap there in the same run. Asked only the safe side: the
     click to its own press or an OLDER one that waits there, never a newer one and never none (a press refused, never a question answered unseen).
   - BEHIND: a click heard after a later tap's lift, that tap half a second or more on and its lift heard over 0.6 s after. The record answers it as
     a long press that made no click (pinned above: "held 0.7 s", "lifted 0.5 s apart but heard a second apart"), so nothing is asked of whose. */
describe('every order of two, three and four taps: each click to its own press', () => {
  type Shape = readonly [down: number, lift: number, clicks: boolean]
  const STILL: Shape = [0, 0, true], ASIDE: Shape = [4, 4, true], SLID: Shape = [0, 4, true], FAR: Shape = [0, 10, true], MUTE: Shape = [0, 10, false]
  const HEARS = ['once', 'late', 'together'] as const, CLICKS = ['between', 'behind', 'after'] as const
  interface Seq { shapes: Shape[]; gaps: number[]; hears: typeof HEARS[number]; clicks: typeof CLICKS[number]; where: 0 | 1; stamp: 'heard' | 'lift'; spots: 1 | 2; named: false | 'touch' | 'mouse' }
  const each = <T,>(of: readonly T[], n: number): T[][] => n === 0 ? [[]] : each(of, n - 1).flatMap(rest => of.map(x => [...rest, x]))
  const send = (on: Element, type: string, id: number, kind: string, x: number, made: number) => {
    const e = at(new PointerEvent(type, { ...base, detail: type === 'click' ? 1 : 0, pointerId: id, pointerType: kind, clientX: x, clientY: 10 }), made)
    on.dispatchEvent(e)
    return e
  }
  /* plays one sequence; null where nothing is asked (BEHIND), else what is wrong with it, '' for nothing */
  const play = (s: Seq, a: Element, b: Element): string | null => {
    resetPresses()
    const n = s.shapes.length, D: number[] = [], hd: number[] = [], hu: number[] = [], own: number[] = []
    for (let k = 0; k < n; k++) D.push(k ? D[k - 1]! + s.gaps[k - 1]! : 1000)
    const end = D[n - 1]! + 160
    for (let k = 0; k < n; k++) { const late = s.hears === 'together' || (s.hears === 'late' && k > 0); hd.push(late ? end : D[k]!); hu.push(late ? end : D[k]! + 60) }
    const spot = (k: number) => s.spots === 2 && k % 2 ? [b, 300] as const : [a, 10] as const
    let behind = false, wrong = ''
    const downed: number[] = [], lifted: number[] = []
    const down = (k: number) => { clock = hd[k]!; send(spot(k)[0], 'pointerdown', k + 3, 'touch', spot(k)[1] + s.shapes[k]![0], D[k]!); own[k] = pressCount(); downed.push(k) }
    const up = (k: number) => { clock = hu[k]!; send(spot(k)[0], 'pointerup', k + 3, 'touch', spot(k)[1] + s.shapes[k]![1], D[k]! + 60); lifted.push(k) }
    const click = (k: number, heardAt: number) => {
      if (!s.shapes[k]![2]) return
      clock = heardAt
      /* BEHIND: of the taps here from this one on whose lifts are heard, two neighbours the record takes for a long press and a tap */
      const here = lifted.filter(j => j >= k && spot(j)[0] === spot(k)[0])
      if (!s.named) for (let i = 1; i < here.length; i++) if (hu[here[i]!]! - hu[here[i - 1]!]! > 600 && D[here[i]!]! - D[here[i - 1]!]! >= 500) behind = true
      const e = send(spot(k)[0], 'click', s.named ? k + 3 : 1, s.named || 'mouse', spot(k)[1] + s.shapes[k]![s.where], s.stamp === 'lift' ? D[k]! + 60 : clock)
      const got = pressOf(e)?.n ?? null
      const unseen = !s.named && s.shapes.includes(MUTE)
      if (!wrong && (unseen ? got === null || got > own[k]! : got !== own[k])) wrong = `click ${k + 1} to press ${got === null ? 'none' : got - own[0]! + 1}`
    }
    if (s.clicks === 'between') for (let k = 0; k < n; k++) { down(k); up(k); click(k, hu[k]!) }
    else if (s.clicks === 'behind') { for (let k = 0; k < n; k++) { down(k); if (k) click(k - 1, hd[k]!); up(k) } click(n - 1, hu[n - 1]!) }
    else { for (let k = 0; k < n; k++) { down(k); up(k) } for (let k = 0; k < n; k++) click(k, Math.max(...hu) + 5) }
    return behind ? null : wrong
  }
  it('two, three and four taps: gaps of 0.25 and 0.7 s, slides of 0, 4 and 10 px, one 4 px aside, heard at once, late or all together, the clicks between the lifts, one behind or after them all, on one spot or two buttons, named or not', () => {
    document.body.innerHTML = '<button id="a">a</button><button id="b">b</button>'
    const a = document.getElementById('a')!, b = document.getElementById('b')!
    const seqs: Seq[] = []
    const add = (n: number, shapes: readonly Shape[], o: Partial<Seq>[], heard: readonly Seq['hears'][] = HEARS, clicked: readonly Seq['clicks'][] = CLICKS) => {
      for (const sh of each(shapes, n)) for (const gaps of each([250, 700], n - 1)) for (const hears of heard) for (const clicks of clicked) for (const v of o)
        seqs.push({ shapes: sh, gaps, hears, clicks, where: 1, stamp: 'heard', spots: 1, named: false, ...v })
    }
    const all = [STILL, ASIDE, SLID, FAR, MUTE]
    /* (the whole set for two and three; the click given where the finger landed, or stamped with its lift, and four taps, where the orders are
       hard: heard late, the clicks behind. 11 342 in all, about 3 s) */
    for (const n of [2, 3]) { add(n, all, [{}]); add(n, all, [{ where: 0 }, { stamp: 'lift' }], ['late'], ['after']) }
    add(4, [STILL, ASIDE, MUTE], [{}], HEARS, ['behind', 'after'])
    add(4, [STILL, SLID, FAR], [{}], ['late'], ['after'])
    for (const n of [2, 3, 4]) { add(n, [STILL, SLID], [{ spots: 2 }], HEARS, ['after']); add(n, [STILL], [{ named: 'touch' }, { named: 'touch', spots: 2 }]) }
    /* (his iPhone's, asked of every shape, a press that makes no click among them, and nothing left out: where the number is given nothing is unknown) */
    const guessed = seqs.length
    for (const n of [2, 3]) add(n, all, [{ named: 'mouse' }, { named: 'mouse', spots: 2 }])
    add(4, [STILL, ASIDE, MUTE], [{ named: 'mouse' }], HEARS, ['behind', 'after'])
    let behind = 0
    const wrong: string[] = []
    for (const s of seqs) {
      const w = play(s, a, b)
      if (w === null) behind++
      else if (w) wrong.push(`${s.shapes.map(x => x.join('>')).join(' ')} gaps ${s.gaps} ${s.hears} ${s.clicks} where ${s.where} ${s.stamp} spots ${s.spots} named ${s.named}: ${w}`)
    }
    expect(wrong.slice(0, 5), `${wrong.length} of ${seqs.length} sequences wrong (${behind} BEHIND, asked nothing)`).toEqual([])
    expect([guessed, behind], 'how many were asked, and how many of them BEHIND').toEqual([11342, 2358])
    expect(seqs.length - guessed, 'and of his iPhone\'s, none of them BEHIND').toBe(13788)
  })
})
