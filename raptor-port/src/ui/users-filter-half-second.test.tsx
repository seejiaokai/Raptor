// @vitest-environment jsdom
/* FOR HALF A SECOND AFTER A PRESS BESIDE THE FILTER'S OPEN PANEL HAS SHUT IT, A PRESS AT THE SAME SPOT PRESSES NOTHING, WHATEVER STANDS THERE
   (Admin → Users; his D4811, 30 Dec 26). Its edges, what ends it, and each road by which two blind readers of the build before it got a quick second
   press through, or had an ordinary one held back (Astra's four finds and the Opus's one, 30 Dec 26; each seen failing first). What the closing
   press itself does: users-filter-closing.test.tsx. jsdom lays nothing out, so the controls are handed their places; each press is sent as a
   browser sends it. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, PID, signInAs } from '../test-support/msq-world'
import { $, app, goAdmin, guardTeardown, press as kitPress, tid, typeIn } from '../test-support/msq-guard-testkit'
import { ACCESS_REQS, accountOfPid, requestAccess } from '../state/accounts'

useMsqWorld()
const pointed = document.elementFromPoint
const stamp = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp')!
afterEach(async () => {
  vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.elementFromPoint = pointed
  Object.defineProperty(Event.prototype, 'timeStamp', stamp)
  await guardTeardown()
})
/* the test's own clock: the guard counts from the time written on each press */
const clock = () => {
  Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get: () => performance.now() })
  vi.useFakeTimers({ now: Date.now(), toFake: ['Date', 'performance', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
}
const later = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
type Box = [() => Element | null, number, number, number, number]
const seen = (el: Element | null) => !!el && !el.closest('.adm-panel:not(.on)')
const place = (...boxes: Box[]) => {
  vi.restoreAllMocks()
  const real = Element.prototype.getBoundingClientRect
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const b = boxes.find(([el]) => el() === this)
    return b ? new DOMRect(b[1], b[2], b[3], b[4]) : real.call(this)
  })
  document.elementFromPoint = (x, y) => boxes.find(([el, l, t, w, h]) => seen(el()) && x >= l && x < l + w && y >= t && y < t + h)?.[0]() ?? document.body
}

type Kind = 'mouse' | 'touch' | 'pen'
type How = { type?: Kind; button?: number; id?: number }
let last = 1
const point = (x: number, y: number, h: How) => ({ bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: h.id ?? 1, pointerType: h.type ?? 'mouse', isPrimary: true, button: h.button ?? 0 })
/* A PRESS GOING DOWN at a place, whatever stands there; `lift` ends it. `heard`: it was not refused as it landed. A mouse's mouse events come only
   where it was not, its click always; a finger's come after its touch's end, and only where that was not refused */
async function down(x: number, y: number, h: How = {}) {
  if (h.type && h.type !== 'mouse') h = { ...h, id: h.id ?? ++last }
  const el = document.elementFromPoint(x, y)!, m = (t: string) => new MouseEvent(t, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: h.button ?? 0, detail: 1 })
  let heard = false
  await act(async () => { heard = el.dispatchEvent(new PointerEvent('pointerdown', point(x, y, h))); if (heard && (h.type ?? 'mouse') === 'mouse') el.dispatchEvent(m('mousedown')) })
  /* `late`: the page hears the let-go so many ms after it was made */
  const lift = async (late = 0) => {
    const up = new PointerEvent('pointerup', point(x, y, h)), made = performance.now()
    Object.defineProperty(up, 'timeStamp', { value: made })
    if (late) await later(late)
    await act(async () => {
      el.dispatchEvent(up)
      let ok = heard
      if ((h.type ?? 'mouse') === 'mouse') { if (heard) el.dispatchEvent(m('mouseup')); ok = true }
      else ok = el.dispatchEvent(new Event('touchend', { bubbles: true, cancelable: true }))
      if (ok) el.dispatchEvent(h.button ? m('auxclick') : new PointerEvent('click', { ...point(x, y, h), detail: 1 }))
    })
  }
  return { heard, lift }
}
/* a whole press, let go at once: no time passes by it */
const press = async (x: number, y: number, h: How = {}) => { const p = await down(x, y, h); await p.lift(); return p.heard }
/* a key's press on a control: what Enter does there */
async function enter(el: HTMLElement) {
  await act(async () => { el.focus(); if (fireEvent.keyDown(el, { key: 'Enter' })) fireEvent.click(el, { detail: 0 }); fireEvent.keyUp(el, { key: 'Enter' }) })
}
const key = (k: string, repeat = false) => act(async () => { fireEvent.keyDown(document.body, { key: k, repeat }) })

const panel = () => $('#accFilterPanel')
const name = (pid: string) => $(`#page-admin .acc-row[data-person="${pid}"] .acc-tap`)
const openRow = () => $('#page-admin .acc-row.od-row-on')?.dataset.person ?? null
const PANEL: Box = [panel, 550, 111, 380, 237]
const filterOpen = async () => { await kitPress($('#accFilter'), 'Filter'); expect(panel(), 'premise: the panel').not.toBeNull() }
/* the panel open, Ranger's name in plain sight under it: pressed there, it opens his row */
const NAME: Box = [() => name(PID.ranger), 465, 349, 386, 200]
const start = async (box = NAME) => { await app('saber'); await goAdmin(); await filterOpen(); place(PANEL, box); clock() }
/* ...and for the roads found on the build before, which held back only what the panel had covered: a man's name part behind the panel's foot (348),
   the panel shut by a press under it (352), then a press 14 higher */
const HALF: Box = [() => name(PID.ranger), 465, 320, 386, 60]
const shut = async (h: How = {}) => { await press(600, 400, h); expect([panel(), openRow()], 'the first: only the panel shut').toEqual([null, null]) }

describe('D4811: the same spot, for half a second', () => {
  it.each([[499, false], [501, true]])('%i ms after the let-go: heard %s', async (ms, heard) => {
    await start(); await shut(); await later(ms)
    expect(await press(600, 400)).toBe(heard); expect(openRow()).toBe(heard ? PID.ranger : null)
  })
  it.each([[23, 0, false], [0, 23, false], [16, 17, false], [25, 0, true], [0, 25, true], [17, 18, true]])('%i across and %i down of it: heard %s', async (dx, dy, heard) => {
    await start(); await shut(); await later(90)
    expect(await press(600 + dx, 400 + dy)).toBe(heard); expect(openRow()).toBe(heard ? PID.ranger : null)
  })
  it('a third press there presses nothing either, and neither starts the half second again', async () => {
    await start(); await shut()
    await later(150); expect(await press(601, 401), 'the second').toBe(false)
    await later(300); expect(await press(599, 400), 'the third').toBe(false)
    expect(openRow()).toBeNull()
    await later(51); expect(await press(600, 400), '501 ms after the first').toBe(true)
    expect(openRow()).toBe(PID.ranger)
  })
  it('the spot is the closing press’s, never the second’s', async () => {
    await start(); await shut(); await later(90)
    expect(await press(615, 400), 'the second').toBe(false); await later(90)
    expect(await press(630, 400), 'near the second alone').toBe(true); expect(openRow()).toBe(PID.ranger)
  })
  it('it runs from the let-go, however long the press was held', async () => {
    await start(); const p = await down(600, 400); await later(900); await p.lift(); await later(400)
    expect(await press(600, 400)).toBe(false); await later(101)
    expect(await press(600, 400)).toBe(true)
  })
  it.each(['touch', 'pen'] as const)('a %s’s press as a mouse’s', async type => {
    await start(); await shut({ type }); await later(90)
    expect(await press(600, 400, { type })).toBe(false); await later(411)
    expect(await press(600, 400, { type })).toBe(true); expect(openRow()).toBe(PID.ranger)
  })
  it.each([['mouse', 'touch'], ['touch', 'mouse'], ['touch', 'pen']] as const)('closed by a %s, pressed by a %s: heard', async (a, b) => {
    await start(); await shut({ type: a }); await later(90)
    expect(await press(600, 400, { type: b })).toBe(true); expect(openRow()).toBe(PID.ranger)
  })
  it('another button there, or a press elsewhere, is heard, and the spot presses nothing still', async () => {
    await start(); await shut(); await later(60)
    expect(await press(600, 400, { button: 2 }), 'the right button').toBe(true); await later(60)
    expect(await press(300, 700), 'elsewhere').toBe(true); await later(60)
    expect(await press(600, 400), 'the spot').toBe(false); expect(openRow()).toBeNull()
  })
  it('a second finger laid down beside the second press leaves the third eaten too', async () => {
    await start(); await shut({ type: 'touch' }); await later(60)
    const p = await down(600, 400, { type: 'touch' }); expect(p.heard).toBe(false)
    await act(async () => { document.body.dispatchEvent(new PointerEvent('pointerdown', { ...point(300, 700, { type: 'touch', id: 90 }), isPrimary: false })) })
    await p.lift(); await later(60)
    expect(await press(600, 400, { type: 'touch' })).toBe(false); expect(openRow()).toBeNull()
  })
  it('the middle button’s closing press starts one for the middle button', async () => {
    await start(); await shut({ button: 1 }); await later(90)
    expect(await press(600, 400, { button: 1 })).toBe(false)
  })
})

describe('a key pressed after the closing press goes down ends it', () => {
  it.each(['the button let go', 'the button still held'])('%s', async when => {
    await start(HALF); const p = await down(600, 352)
    if (when === 'the button let go') await p.lift()
    await later(60); await key('Shift')
    if (when !== 'the button let go') await p.lift()
    await later(60)
    expect(await press(600, 338)).toBe(true); expect(openRow()).toBe(PID.ranger)
  })
  it('a key held since before the press, repeating, is none', async () => {
    await start(); await key('ArrowDown'); const p = await down(600, 400); await key('ArrowDown', true); await p.lift(); await key('ArrowDown', true); await later(60)
    expect(await press(600, 400)).toBe(false); expect(openRow()).toBeNull()
  })
  /* (Astra's third find: the button held, the keys did something, and the let-go after it held back the next press) */
  it('the button held while the keys open Squadrons: 142 opens at its first press', async () => {
    await app('saber'); await goAdmin(); await filterOpen()
    const sq = () => $('#admSquadrons.on #sqList [data-unit="u142"] .acc-tap')
    place(PANEL, HALF, [sq, 465, 320, 386, 60]); clock()
    const p = await down(600, 352); expect(panel()).toBeNull()
    await enter([...document.querySelectorAll<HTMLElement>('.adm-cat')].find(el => el.textContent?.startsWith('Squadrons'))!)
    expect(sq(), 'premise: Squadrons shown').not.toBeNull()
    await later(600); await p.lift(); await later(110)
    expect(await press(600, 338)).toBe(true); expect($('#sqPlace'), '142 open').not.toBeNull()
  })
  it('the button held while the keys pick 149: its man opens at the first press', async () => {
    await app('saber'); await goAdmin(); await filterOpen()
    const who = () => $(`#admUsers.on .acc-row[data-person="${PID.kestrel}"] .acc-tap:not(:disabled)`)
    place(PANEL, [who, 465, 320, 386, 60]); clock()
    const p = await down(600, 352); expect(panel()).toBeNull()
    await enter($('#sqnMenuBtn')!)
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' }) })
    const pick = $('#sqnMenu .sqm-row[data-unit="u149"]')!; expect(document.activeElement === pick, 'premise').toBe(true)
    await enter(pick); await later(600); expect(who(), 'premise: 149’s page').not.toBeNull()
    await p.lift(); await later(110)
    expect(await press(600, 338)).toBe(true); expect($('#accEdName'), 'his row open').not.toBeNull()
  })
  it.each(['before', 'after'])('the Filter opened again by Enter %s the let-go takes the next tick', async when => {
    await start(HALF); const p = await down(600, 352); expect(panel()).toBeNull()
    if (when === 'after') await p.lift()
    await enter($('#accFilter')!); expect(panel(), 'premise: open again').not.toBeNull()
    if (when === 'before') await p.lift()
    const chip = () => $('#accFilterPanel [data-ftick="role:member"]')
    place([chip, 580, 320, 60, 28], PANEL); await later(100)
    expect(await press(600, 338)).toBe(true); expect(chip()!.className).toContain('on')
  })
})
it('Users left by a press elsewhere within the half second: nothing is held back on the page that comes', async () => {
  await app('saber'); await goAdmin(); await filterOpen()
  place(PANEL, [() => $('#topnav [data-page="quals"]'), 460, 12, 60, 32]); clock()
  await press(560, 28); expect(panel(), 'closed').toBeNull(); await later(100)
  await press(490, 28); expect($('#page-quals.on'), 'premise: Quals').not.toBeNull(); await later(100)
  expect(await press(560, 28)).toBe(true)
})
/* (Astra's fourth find: a busy page hears the let-go late, and the half second ran from then) */
it.each([0, 800])('the let-go heard %i ms late: the half second runs from when he let go', async late => {
  await start(HALF); const p = await down(600, 352); expect(panel()).toBeNull(); await later(1000)
  await p.lift(late); await later(860 - late)
  expect(await press(600, 338), '860 ms after it').toBe(true); expect(openRow()).toBe(PID.ranger)
})

/* (both readers: ONE press heard by the Filter and by a question card raised by the keys over it was eaten twice, and the second eating lost the
   Filter's half second) */
describe('“Discard what you typed?” raised by the keys over the open panel: one press beside both shuts both, and its second half presses nothing', () => {
  const typedIn = async () => {
    await kitPress(name(PID.ranger), 'his row'); await typeIn('#accEdName', 'another@mail'); await typeIn('#accEdRole', 'admin'); await filterOpen()
  }
  const card = () => tid('discard-card')
  const raise = async (by: HTMLElement) => { await enter(by); expect([!!panel(), !!card()], 'premise: both up').toEqual([true, true]) }
  it('his name, half behind the panel: neither asked again nor folded', async () => {
    await app('saber'); await goAdmin(); await typedIn(); place(PANEL, [() => name(PID.ranger), 465, 242, 386, 36]); clock()
    await raise($('#topnav [data-page="editsched"]')!)
    await press(545, 255); expect([panel(), card(), openRow()]).toEqual([null, null, PID.ranger]); await later(110)
    await press(560, 255); expect([card(), openRow()]).toEqual([null, PID.ranger])
  })
  it.each([false, true])('“Suspend” behind the panel’s foot: not suspended; pressed later, he is (the question up: %s)', async withCard => {
    await app('saber'); await goAdmin(); await typedIn(); place(PANEL, [() => $('#accEdOnOff'), 532, 330, 80, 36]); clock()
    const active = () => accountOfPid(PID.ranger)?.on !== false
    if (withCard) await raise($('#topnav [data-page="editsched"]')!)
    await press(575, 353); expect([panel(), card(), active()]).toEqual([null, null, true]); await later(110)
    await press(575, 338); expect(active(), 'the second').toBe(true); await later(700)
    await press(575, 338); expect(active(), 'a press of its own').toBe(false)
  })
  it.each([false, true])('“Refuse” behind the panel’s edge: the request stands (the question up: %s)', async withCard => {
    signInAs('newface@mail'); expect(requestAccess({ cs: 'newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
    await app('saber'); await goAdmin(); await typedIn(); place(PANEL, [() => $('[data-decline]'), 862, 119, 68, 28]); clock()
    if (withCard) await raise(name(PID.hunter)!)
    await press(935, 130); expect([panel(), card(), ACCESS_REQS.length]).toEqual([null, null, 1]); await later(80)
    await press(925, 130); expect(ACCESS_REQS.length).toBe(1)
  })
})
/* (Astra's first find: the guard before it asked only whether the second press fell where the panel had been) */
it('the wheel turned between the two brings “Suspend” from behind the panel to the spot: he is not suspended', async () => {
  await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); await filterOpen()
  const suspend = () => $('#accEdOnOff'), active = () => accountOfPid(PID.ranger)?.on !== false
  place(PANEL, [suspend, 532, 309, 80, 36]); clock()
  expect(document.elementFromPoint(584, 327), 'premise: covered').toBe(panel())
  await press(584, 355); expect([panel(), active()]).toEqual([null, true]); await later(40)
  await act(async () => { fireEvent.wheel(document.body, { deltaY: -28 }); fireEvent.scroll(window) }); place(PANEL, [suspend, 532, 337, 80, 36]); await later(80)
  expect(document.elementFromPoint(584, 355), 'premise: come to the spot').toBe(suspend())
  await press(584, 355); expect(active()).toBe(true)
  await later(700); await press(584, 355); expect(active(), 'a press of its own').toBe(false)
})
