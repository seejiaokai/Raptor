// @vitest-environment jsdom
/* FOR HALF A SECOND AFTER A PRESS BESIDE THE FILTER'S OPEN PANEL HAS SHUT IT, A PRESS AT THE SAME SPOT PRESSES NOTHING, WHATEVER STANDS THERE
   (Admin → Users; his D4812, 30 Dec 26, which restates D4811). Its edges, what ends it, and each road by which two blind readers of the build before it got a quick second
   press through, or had an ordinary one held back (Astra's four finds and the Opus's one, 30 Dec 26; each seen failing first). THE LAST PART: the roads of
   the second pair of readers, of the build after that one, and of the Fable that redesigned it the same night (ui/UsersFilter.tsx, over `shut`). What the closing
   press itself does: users-filter-closing.test.tsx. jsdom lays nothing out, so the controls are handed their places; each press is sent as a
   browser sends it. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, PID, signInAs } from '../test-support/msq-world'
import { $, app, goAdmin, guardTeardown, press as kitPress, tid, typeIn } from '../test-support/msq-guard-testkit'
import { ACCESS_REQS, accountOfPid, requestAccess } from '../state/accounts'
import { archivePerson } from '../leavewar/sync'
import { UNIT } from '../engine/unitview'
import { escCloses } from './sheetfocus'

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
  /* what a browser makes of a finger's tap once the page has answered its touch: its mouse press, its release, its click, on `to`. `named`: the click
     carries the finger's number (Chromium, his iPhone), or none (the copy of Safari). Told: was the mouse press let be, was the click heard there */
  const tap = async (to: Element = el, named = true) => {
    const got = { down: true, click: false }, hear = () => { got.click = true }
    to.addEventListener('click', hear)
    await act(async () => {
      got.down = to.dispatchEvent(m('mousedown')); to.dispatchEvent(m('mouseup'))
      to.dispatchEvent(named ? new PointerEvent('click', { ...point(x, y, h), detail: 1 }) : m('click'))
    })
    to.removeEventListener('click', hear)
    return got
  }
  /* `late`: the page hears the let-go so many ms after it was made. `busy`: a finger's tap whose click is still to come (`tap`); told: will it make one? */
  const lift = async (late = 0, busy = false) => {
    const up = new PointerEvent('pointerup', point(x, y, h)), made = performance.now()
    Object.defineProperty(up, 'timeStamp', { value: made })
    if (late) await later(late)
    let ok = heard
    await act(async () => {
      el.dispatchEvent(up)
      if ((h.type ?? 'mouse') === 'mouse') { if (heard) el.dispatchEvent(m('mouseup')); ok = true }
      else ok = el.dispatchEvent(new Event('touchend', { bubbles: true, cancelable: true }))
      if (ok && !busy) el.dispatchEvent(h.button ? m('auxclick') : new PointerEvent('click', { ...point(x, y, h), detail: 1 }))
    })
    return ok
  }
  return { heard, lift, tap }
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

describe('D4812: the same spot, for half a second', () => {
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
/* (…and since his D4942, 1 Jan 27, a press beside that question does nothing at all: it stays, and the panel with it) */
describe('“Discard what you typed?” raised by the keys over the open panel: a press beside both shuts neither, and presses nothing', () => {
  const typedIn = async () => {
    await kitPress(name(PID.ranger), 'his row'); await typeIn('#accEdName', 'another@mail'); await typeIn('#accEdRole', 'admin'); await filterOpen()
  }
  const card = () => tid('discard-card')
  const raise = async (by: HTMLElement) => { await enter(by); expect([!!panel(), !!card()], 'premise: both up').toEqual([true, true]) }
  it('his name, half behind the panel: neither asked again nor folded', async () => {
    await app('saber'); await goAdmin(); await typedIn(); place(PANEL, [() => name(PID.ranger), 465, 242, 386, 36]); clock()
    await raise($('#topnav [data-page="editsched"]')!)
    for (const x of [545, 560]) { await press(x, 255); expect([!!panel(), !!card(), openRow()]).toEqual([true, true, PID.ranger]); await later(110) }
  })
  it.each([false, true])('“Suspend” behind the panel’s foot: not suspended; pressed later he is, but not while the question stands (up: %s)', async withCard => {
    await app('saber'); await goAdmin(); await typedIn(); place(PANEL, [() => $('#accEdOnOff'), 532, 330, 80, 36]); clock()
    const active = () => accountOfPid(PID.ranger)?.on !== false
    if (withCard) await raise($('#topnav [data-page="editsched"]')!)
    await press(575, 353); expect([!!panel(), !!card(), active()]).toEqual([withCard, withCard, true]); await later(110)
    await press(575, 338); expect(active(), 'the second').toBe(true); await later(700)
    await press(575, 338); expect([!!card(), active()], 'a press of its own').toEqual([withCard, withCard])
  })
  it.each([false, true])('“Refuse” behind the panel’s edge: the request stands (the question up: %s)', async withCard => {
    signInAs('newface@mail'); expect(requestAccess({ cs: 'newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
    await app('saber'); await goAdmin(); await typedIn(); place(PANEL, [() => $('[data-decline]'), 862, 119, 68, 28]); clock()
    if (withCard) await raise(name(PID.hunter)!)
    await press(935, 130); expect([!!panel(), !!card(), ACCESS_REQS.length]).toEqual([withCard, withCard, 1]); await later(80)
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

/* THE HALF SECOND IS KEPT ON THE CLOSING PRESS ITSELF. In the build before, three listeners handed it on, each in a place shared with the page's other
   guards, and each road below ended, took over or came before one of them */
const BUTTON: Box = [() => $('#accFilter'), 838, 69, 92, 36]
const active = () => accountOfPid(PID.ranger)?.on !== false
describe('a press elsewhere between two at the spot, on a control with a guard of its own, ends nothing (both readers)', () => {
  const SUSPEND: Box = [() => $('#accEdOnOff'), 532, 400, 80, 36]
  it.each(['mouse', 'touch'] as const)('“Archived” folded between: “Suspend” in plain sight presses nothing, by a %s', async type => {
    await app('saber'); await act(async () => { expect(archivePerson(PID.hunter).bad).toBeNull() }); await goAdmin()
    const head = () => $('#accArchToggle'), folded = () => head()?.getAttribute('aria-expanded')
    await kitPress(head(), 'Archived'); await kitPress(name(PID.ranger), 'his row'); await filterOpen(); expect(folded(), 'premise').toBe('true')
    place(PANEL, SUSPEND, [head, 465, 600, 386, 32]); clock()
    await press(570, 418, { type }); expect([panel(), active()]).toEqual([null, true]); await later(160)
    expect(await press(500, 615, { type }), 'elsewhere').toBe(true); expect(folded()).toBe('false'); await later(160)
    await press(570, 418, { type }); expect(active(), '320 ms after the closing press').toBe(true); await later(181)
    await press(570, 418, { type }); expect(active(), 'half a second on, a press of its own').toBe(false)
  })
  it('“+ Add a person” between: the name presses nothing', async () => {
    await start(); place(PANEL, NAME, [() => $('#accAddOpen'), 300, 69, 120, 36]); await shut(); await later(130)
    expect(await press(350, 85)).toBe(true); expect($('#accAdd'), 'premise: the form').not.toBeNull(); await later(130)
    expect(await press(600, 400)).toBe(false); expect(openRow()).toBeNull()
  })
  it.each([[350, 1], [650, 0]])('another “Refuse” between: the first, pressed again %i ms on, leaves %i waiting', async (ms, left) => {
    for (const cs of ['first', 'second']) { signInAs(cs + '@mail'); expect(requestAccess({ cs, ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull() }
    await app('saber'); await goAdmin(); await filterOpen()
    const refuse = (i: number) => () => document.querySelectorAll('#admWaiting [data-decline]')[i] ?? null, top = refuse(0)()!.getAttribute('data-decline')
    place(PANEL, [refuse(0), 1000, 176, 70, 28], [refuse(1), 1000, 226, 70, 28]); clock()
    await press(1030, 190); expect([panel(), ACCESS_REQS.length]).toEqual([null, 2]); await later(160)
    await press(1030, 240); expect(ACCESS_REQS.map(r => r.id), 'the lower alone refused').toEqual([top]); await later(ms - 160)
    await press(1030, 190); expect(ACCESS_REQS.length).toBe(left)
  })
})
describe('no other pointer, and no let-go lost, changes when it runs', () => {
  it('a finger’s tap elsewhere while the button that closed it is still held (Astra)', async () => {
    await start(); const p = await down(600, 400); expect(panel()).toBeNull(); await later(150)
    expect(await press(300, 700, { type: 'touch' })).toBe(true); await later(120); await p.lift(); await later(160)
    expect(await press(600, 400), '160 ms after its own let-go').toBe(false); expect(openRow()).toBeNull(); await later(341)
    expect(await press(600, 400)).toBe(true); expect(openRow()).toBe(PID.ranger)
  })
  it('the let-go never heard: a press there within half a second of its going down presses nothing; after it, heard', async () => {
    await start(); const p = await down(600, 400); expect([p.heard, panel()]).toEqual([false, null]); await later(300)
    expect(await press(600, 400), 'at 300').toBe(false); await later(201)
    expect(await press(600, 400), 'at 501').toBe(true); expect(openRow()).toBe(PID.ranger)
  })
})
describe('the panel opened again within it', () => {
  it('a press at the old spot shuts it and presses nothing, and is a closing press too (Astra)', async () => {
    await start(NAME); place(PANEL, NAME, BUTTON); await shut(); await later(100)
    expect(await press(880, 87), 'the button').toBe(true); expect(panel(), 'premise: open again').not.toBeNull(); await later(100)
    expect(await press(600, 400), 'at 200').toBe(false); expect([panel(), openRow()]).toEqual([null, null]); await later(400)
    expect(await press(600, 400), 'at 600: 400 after the second closing press').toBe(false); expect(openRow()).toBeNull(); await later(101)
    expect(await press(600, 400), 'at 701').toBe(true); expect(openRow()).toBe(PID.ranger)
  })
  it('shut at another spot: both press nothing, each until its own half second is over', async () => {
    await start(NAME); place(PANEL, NAME, BUTTON); await shut(); await later(100)
    await press(880, 87); expect(panel(), 'premise: open again').not.toBeNull(); await later(100)
    expect(await press(300, 700), 'the other, at 200: only shuts it').toBe(false); expect(panel()).toBeNull(); await later(100)
    expect([await press(600, 400), await press(300, 700)], 'both at 300').toEqual([false, false]); expect(openRow()).toBeNull(); await later(201)
    expect(await press(300, 700), 'the other, 301 after its own').toBe(false)
    expect(await press(600, 400), 'the first, at 501').toBe(true); expect(openRow()).toBe(PID.ranger)
  })
})
/* (his words, "for about half a second after, a press at the same spot presses nothing either", name no page: one more press, for a man who made four in it) */
it.each([['another squadron', 430, false], ['another squadron', 650, true], ['Squadrons and back', 430, false], ['Squadrons and back', 650, true]] as const)('%s between: the spot, pressed at %i ms: heard %s', async (where, ms, heard) => {
  await app('saber'); await goAdmin(); await filterOpen()
  const cat = (t: string) => () => [...document.querySelectorAll('.adm-cat')].find(el => el.textContent?.startsWith(t)) ?? null, type = 'touch' as const
  place(PANEL, [() => $('#admUsers.on #accAddOpen'), 950, 80, 130, 40], [() => $('#sqnMenu .sqm-row[data-unit="u149"]'), 20, 120, 200, 40], [() => $('#sqnMenuBtn'), 20, 10, 100, 40],
    [cat('Users'), 20, 300, 200, 40], [cat('Squadrons'), 20, 400, 200, 40]); clock()
  await press(1020, 100, { type }); expect(panel()).toBeNull(); await later(125)
  if (where === 'another squadron') { await press(60, 30, { type }); await later(125); await press(85, 140, { type }); expect(UNIT, 'premise').toBe('u149') }
  else { await press(60, 420, { type }); expect($('#admSquadrons.on'), 'premise').not.toBeNull(); await later(125); await press(60, 320, { type }) }
  await later(ms - 250); expect($('#admUsers.on #accAddOpen'), 'premise: Users').not.toBeNull()
  expect(await press(1020, 100, { type })).toBe(heard); expect(!!$('#accAddCancel'), 'the form').toBe(heard)
})
/* HIS 3A (D4812, 30 Dec 26): a tap made elsewhere, whose click is still to come as the panel shuts or the spot is pressed (a stalled phone, or two pointers
   at once), MAY BE LOST, and is made again. Until then it was let by, and by that road a pen's press that only shuts the Filter ran Redo and suspended a
   man. Each of the six says both: it presses nothing, anywhere; and made again, it works */
describe('a tap made elsewhere just before a press at the spot is lost, and works when made again (3A)', () => {
  it.each([true, false])('a tap on the search box whose mouse press and click come after a third tap, at the spot (the click carries its number: %s) (Astra)', async named => {
    const find = () => $('#accFind')
    await start(NAME); place(PANEL, NAME, [find, 465, 69, 365, 36]); await shut({ type: 'touch' }); await later(130)
    const two = await down(500, 87, { type: 'touch' }); expect(two.heard).toBe(true); expect(await two.lift(0, true), 'it will make a click').toBe(true); await later(150)
    expect(await press(600, 400, { type: 'touch' }), 'the spot').toBe(false)
    expect(await two.tap(find()!, named), 'lost').toEqual({ down: false, click: false }); expect(openRow()).toBeNull(); await later(100)
    const again = await down(500, 87, { type: 'touch' }); await again.lift(0, true); expect(await again.tap(find()!, named), 'made again').toEqual({ down: true, click: true })
  })
  it('a mouse button gone down on another name since, let go after a tap at the spot: nobody opens; pressed again, he does', async () => {
    await start(NAME); place(PANEL, NAME, [() => name(PID.hunter), 465, 560, 386, 36]); await shut({ type: 'touch' }); await later(100)
    const m = await down(500, 578); expect(m.heard).toBe(true); await later(100)
    expect(await press(600, 400, { type: 'touch' }), 'the spot').toBe(false); await later(50)
    await m.lift(); expect(openRow(), 'lost').toBeNull(); await later(100)
    await press(500, 578); expect(openRow(), 'made again').toBe(PID.hunter)
  })
  it('but of a tap made BEFORE the closing one, nothing: a tick’s late click, handed to the name the panel covered, opens nobody', async () => {
    const chip = () => $('#accFilterPanel [data-ftick="role:member"]')
    await start(NAME); place([chip, 580, 300, 60, 28], PANEL, [() => name(PID.ranger), 465, 290, 386, 50])
    const tick = await down(600, 314, { type: 'touch' }); expect(tick.heard).toBe(true); await tick.lift(0, true); await later(120)
    expect(await press(300, 700, { type: 'touch' }), 'beside: only shuts it').toBe(false); expect(panel()).toBeNull()
    await tick.tap(name(PID.ranger)!); expect(openRow()).toBeNull()
  })
})

/* WHAT WAS PRESSED ON THE OPEN PANEL GOES WITH IT (two blind readers of the build that kept the half second on the closing press, 30 Dec 26). A busy phone
   hears a tick's click after the tap that shut the panel and hands it to what the panel covered. That click was held back only while the closing press was
   being eaten: the next tap ended that, and the old spot's second press spared it */
describe('a tick tapped on the open panel, its click heard once the panel has gone: nothing the panel covered is pressed', () => {
  const chip = () => $('#accFilterPanel [data-ftick="role:member"]'), type = 'touch' as const
  const CHIP: Box = [chip, 580, 300, 60, 28], UNDER: Box = [() => name(PID.ranger), 465, 290, 386, 50]
  /* the tick lifted, its click still to come */
  const tick = async () => { const t = await down(600, 314, { type }); expect(t.heard, 'premise: on the panel').toBe(true); expect(await t.lift(0, true), 'premise: it will make a click').toBe(true); await later(120); return t }
  const nobody = async (t: Awaited<ReturnType<typeof down>>, named = true) => { expect(panel(), 'premise: the panel gone').toBeNull(); await t.tap(name(PID.ranger)!, named); expect(openRow()).toBeNull() }

  it.each([['the old spot', 300, true], ['the old spot', 300, false], ['a new place', 200, true]] as const)('the panel opened again within the half second, a tick, then %s (%i; the click carries its number: %s)', async (_, x, named) => {
    await start(NAME); place(PANEL, BUTTON)
    await press(300, 700, { type }); expect(panel(), 'premise: shut').toBeNull(); await later(130)
    await press(880, 87, { type }); expect(panel(), 'premise: open again').not.toBeNull(); await later(130)
    place(CHIP, PANEL, UNDER); const t = await tick()
    expect(await press(x, 700, { type }), 'it only shuts the panel').toBe(false); await nobody(t, named)
  })
  it.each([[true, 1], [false, 1], [true, 3]] as const)('the closing tap, then more taps before it (it carries its number: %s; %i more): then the name, tapped itself, opens', async (named, more) => {
    await start(NAME); place(CHIP, PANEL, UNDER); const t = await tick()
    expect(await press(300, 700, { type })).toBe(false); await later(100)
    for (let i = 0; i < more; i++) { expect(await press(300, 600 - 40 * i, { type }), 'elsewhere: an ordinary tap').toBe(true); await later(100) }
    await nobody(t, named); await later(700)
    await press(600, 314, { type }); expect(openRow(), 'a press of its own').toBe(PID.ranger)
  })
  it('the finger still on the tick as a mouse beside shuts the panel, let go half a second and more after', async () => {
    await start(NAME); place(CHIP, PANEL, UNDER)
    const t = await down(600, 314, { type }); await later(60); expect(await press(300, 700)).toBe(false); await later(600)
    await t.lift(0, true); await nobody(t)
  })
  it('the finger still on the tick as the mouse presses the Filter button to shut it', async () => {
    await start(NAME); place(CHIP, PANEL, BUTTON, UNDER)
    const t = await down(600, 314, { type }); await later(60); await press(880, 87); await later(600)
    await t.lift(0, true); await nobody(t)
  })
  it('the panel shut by Escape', async () => {
    await start(NAME); place(CHIP, PANEL, UNDER); const t = await tick()
    await act(async () => { fireEvent.keyDown($('#accFilter')!, { key: 'Escape' }) }); await nobody(t)
  })
  it('by the keys, to another part of Admin: nothing there is pressed', async () => {
    const sq = () => $('#admSquadrons.on #sqList [data-unit="u142"] .acc-tap')
    await start(NAME); place(CHIP, PANEL, [sq, 465, 290, 386, 50]); const t = await tick()
    await enter([...document.querySelectorAll<HTMLElement>('.adm-cat')].find(el => el.textContent?.startsWith('Squadrons'))!)
    expect([panel(), !!sq()], 'premise: Squadrons shown').toEqual([null, true])
    await t.tap(sq()!); expect($('#sqPlace'), '142 not opened').toBeNull()
  })
  it('by a press on a question the keys raised in front: its answer is heard, the tick’s click is not', async () => {
    await start(NAME); const card = document.createElement('div'), yes = document.createElement('button'); card.className = 'askcard'; card.append(yes); document.body.append(card)
    const off = escCloses(() => card, () => {}, null)   // (in the app's one Escape list, as every card is)
    try {
      place(CHIP, PANEL, UNDER, [() => yes, 300, 600, 80, 36]); const t = await tick()
      expect(await press(340, 618, { type }), 'the answer').toBe(true); await nobody(t)
    } finally { off(); card.remove() }
  })
  it('the Filter button tapped to shut it, a tap beside, one more, then the button’s own click: the panel stays shut', async () => {
    await start(NAME); place(PANEL, BUTTON)
    const b = await down(880, 87, { type }); expect(await b.lift(0, true)).toBe(true); await later(100)
    expect(await press(300, 700, { type }), 'beside: shut').toBe(false); expect(panel()).toBeNull(); await later(100)
    await press(300, 600, { type }); await later(50); await b.tap($('#accFilter')!); expect(panel()).toBeNull()
  })
  it('the Filter button tapped twice, the second down before the first one’s click: it shuts and opens again, as ever', async () => {
    await start(NAME); place(PANEL, BUTTON)
    const a = await down(880, 87, { type }); await a.lift(0, true); await later(120)
    const b = await down(880, 87, { type }); await b.lift(0, true); await later(20)
    await a.tap($('#accFilter')!); expect(panel(), 'the first').toBeNull()
    await b.tap($('#accFilter')!); expect(panel(), 'the second').not.toBeNull()
  })
})
describe('and by every other road to it (3A)', () => {
  const type = 'touch' as const, ADD: Box = [() => $('#accAddOpen'), 300, 69, 120, 36]
  it('“+ Add a person”, the Filter button, the spot, their clicks late: neither opens; the button pressed again does', async () => {
    await start(NAME); place(PANEL, NAME, BUTTON, ADD); await shut({ type }); await later(90)
    const a = await down(350, 85, { type }); await a.lift(0, true); await later(100)
    const b = await down(880, 87, { type }); await b.lift(0, true); await later(100)
    expect(await press(600, 400, { type }), 'the spot').toBe(false)
    await a.tap($('#accAddOpen')!); await b.tap($('#accFilter')!); expect([$('#accAdd'), panel()], 'lost').toEqual([null, null]); await later(100)
    await press(880, 87, { type }); expect(panel(), 'made again').not.toBeNull()
  })
  it('a tap made before the keys opened the panel, its click heard after the press that shut it', async () => {
    await start(NAME); place(PANEL, BUTTON, [() => name(PID.hunter), 465, 560, 386, 36]); await press(880, 87, { type }); expect(panel(), 'premise: shut').toBeNull(); await later(700)
    const t = await down(500, 578, { type }); expect(t.heard).toBe(true); await t.lift(0, true); await later(60)
    await enter($('#accFilter')!); expect(panel(), 'premise: open').not.toBeNull(); await later(60)
    expect(await press(300, 700, { type }), 'beside: shut').toBe(false); expect(panel()).toBeNull()
    await t.tap(); expect(openRow(), 'lost').toBeNull(); await later(100)
    await press(500, 578, { type }); expect(openRow(), 'made again').toBe(PID.hunter)
  })
  it.each(['mouse', 'pen'] as const)('a finger still down on a name as a %s presses the spot again: its tap opens nobody; made again, him', async kind => {
    await start(NAME); place(PANEL, NAME, [() => name(PID.hunter), 465, 560, 386, 36]); await shut({ type: kind }); await later(100)
    const f = await down(500, 578, { type }); expect(f.heard).toBe(true); await later(50)
    expect(await press(600, 400, { type: kind }), 'the spot').toBe(false); await later(50)
    await f.lift(); expect(openRow(), 'lost').toBeNull(); await later(100)
    await press(500, 578, { type }); expect(openRow(), 'made again').toBe(PID.hunter)
  })
  it('but a second finger laid down beside the closing one is part of it: nothing hears it land or let go', async () => {
    await start(NAME); const c = await down(300, 700, { type }); expect(panel(), 'premise: shut').toBeNull()
    const o = { ...point(500, 500, { type, id: 91 }), isPrimary: false }, got: string[] = [], hear = (e: Event) => { got.push(e.type) }
    for (const t of ['pointerdown', 'pointerup']) document.body.addEventListener(t, hear)
    await act(async () => { document.body.dispatchEvent(new PointerEvent('pointerdown', o)); document.body.dispatchEvent(new PointerEvent('pointerup', o)) })
    for (const t of ['pointerdown', 'pointerup']) document.body.removeEventListener(t, hear)
    await c.lift(); expect(got).toEqual([])
  })
  /* a pen that hovers keeps one number, clicks even where its down was refused, as a mouse does, and makes no click on a greyed control: the record gives
     the eaten press's click to the press before it. (Astra, 30 Dec 26: at the very same place that click was let by, and the press that only shuts the
     Filter ran what stood there; seen in Chromium, 2 of 2) */
  const own = () => [...document.querySelectorAll<HTMLButtonElement>('#page-admin .acc-tap')].find(b => b.disabled) ?? null
  const penDown = async (x: number, y: number, id = 7) => {
    const el = document.elementFromPoint(x, y)!, h: How = { type: 'pen', id }
    await act(async () => { el.dispatchEvent(new PointerEvent('pointerdown', point(x, y, h))) })
    return () => act(async () => { el.dispatchEvent(new PointerEvent('pointerup', point(x, y, h))); if (!el.matches(':disabled')) el.dispatchEvent(new PointerEvent('click', { ...point(x, y, h), detail: 1 })) })
  }
  const pen = async (x: number, y: number, id = 7) => (await penDown(x, y, id))()
  it.each([615, 428])('a pen: the spot, a greyed name at %i (428: the very next row), the spot again: nobody opens; half a second on, he does', async y => {
    await start(NAME); place(PANEL, [own, 465, y - 10, 386, 32], NAME); expect(own(), 'premise').not.toBeNull()
    await pen(600, 400); expect([panel(), openRow()]).toEqual([null, null]); await later(150)
    await pen(600, y); await later(150); await pen(600, 400); expect(openRow(), 'at 300').toBeNull()
    await later(201); await pen(600, 400); expect(openRow(), 'at 501').toBe(PID.ranger)
  })
  it('a pen: a greyed name before the Filter was opened, then a press beside it: nobody opens', async () => {
    await start(NAME); place(PANEL, NAME, BUTTON, [own, 465, 600, 386, 32]); await pen(880, 87); expect(panel(), 'premise: shut').toBeNull(); await later(700)
    await pen(600, 615); await later(100); await pen(880, 87); expect(panel(), 'premise: open').not.toBeNull(); await later(100)
    await pen(600, 400); expect([panel(), openRow()]).toEqual([null, null])
  })
  it.each([[7, 0], [7, 3], [8, 0]] as const)('a pen (%i), %i from where it tapped a greyed name: the press that shuts the Filter over “Suspend” suspends nobody (Astra)', async (id, dx) => {
    const sus = () => $('#accEdOnOff'), on = () => accountOfPid(PID.ranger)?.on !== false
    await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); place(BUTTON, [own, 420, 464, 386, 32]); clock()
    await pen(455, 480); await later(800); await pen(880, 87); expect(panel(), 'premise: open').not.toBeNull(); await later(900)
    place(PANEL, [sus, 420, 464, 386, 32]); await pen(455 + dx, 480, id); expect([panel(), on()]).toEqual([null, true])
    await later(800); await pen(455 + dx, 480, id); expect(on(), 'a press of its own').toBe(false)
  })
  it.each([7, 8])('a pen (%i) back on Redo, greyed as it tapped it first, Undo and the Filter by the keys between: the press that shuts the Filter redoes nothing (Astra)', async id => {
    const redo = () => $('#redoBtn') as HTMLButtonElement | null, on = () => accountOfPid(PID.ranger)?.on !== false
    await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); await kitPress($('#accEdOnOff'), 'Suspend')
    expect([on(), redo()?.disabled], 'premise').toEqual([false, true]); place(PANEL, [redo, 1080, 8, 40, 36]); clock()
    await pen(1100, 25); await later(450); await enter($('#undoBtn')!); expect([on(), redo()?.disabled], 'premise: undone').toEqual([true, false]); await later(1400)
    await enter($('#accFilter')!); expect(panel(), 'premise: open').not.toBeNull(); await later(400)
    await pen(1100, 25, id); expect([panel(), on()]).toEqual([null, true])
    await later(800); await pen(1100, 25, id); expect(on(), 'a press of its own').toBe(false)
  })
  /* and another pointer gone down elsewhere before the pen is lifted: the eater of the pen's press had stopped listening by its click, which went by the pen's
     older press, still owed one (both readers of the build before, 30 Dec 26; seen in Chromium, 2 of 2; his Question 4: mended) */
  const between = async (other: string) => {
    if (other === 'a finger laid down') await down(300, 700, { type: 'touch' })
    else if (other !== 'nothing') await press(300, 700, { type: other === 'a mouse press' ? 'mouse' : 'touch' })
  }
  const OTHERS = ['a finger laid down', 'a finger’s tap', 'a mouse press', 'nothing']
  it.each(OTHERS.flatMap(o => [[o, 1], [o, 3], [o, 0]] as [string, number][]))('a pen, %s before it is lifted, %i greyed taps before: the press that shuts the Filter over “Suspend” suspends nobody', async (other, greyed) => {
    const sus = () => $('#accEdOnOff'), on = () => accountOfPid(PID.ranger)?.on !== false
    await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); place([own, 420, 600, 386, 32], BUTTON); clock()
    for (let i = 0; i < greyed; i++) { await pen(455, 615); await later(700) }
    await pen(880, 87); expect(panel(), 'premise: open').not.toBeNull(); await later(800)
    place(PANEL, [sus, 420, 464, 386, 32]); const up = await penDown(455, 480); expect([panel(), on()], 'shut').toEqual([null, true]); await later(80)
    await between(other); await later(80); await up(); expect(on(), 'the closing press').toBe(true)
    await later(800); await pen(455, 480); expect(on(), 'a press of its own').toBe(false)
  })
  it.each(OTHERS)('a pen, %s before it is lifted, at the spot again within the half second: nobody opens; half a second on, he does', async other => {
    await start(NAME); place(PANEL, [own, 465, 600, 386, 32], NAME); await pen(600, 400); expect([panel(), openRow()]).toEqual([null, null]); await later(100)
    await pen(600, 615); await later(100); const up = await penDown(600, 400); await later(40)
    await between(other); await later(40); await up(); expect(openRow(), 'the second press').toBeNull()
    await later(800); await pen(600, 400); expect(openRow(), 'a press of its own').toBe(PID.ranger)
  })
  it.each(OTHERS.flatMap(o => [[o, false], [o, true]] as [string, boolean][]))('a pen on Redo, %s before it is lifted, the spot pressed a second time after a greyed Undo: %s; nothing is redone', async (other, second) => {
    const redo = () => $('#redoBtn') as HTMLButtonElement | null, undo = () => $('#undoBtn') as HTMLButtonElement | null, on = () => accountOfPid(PID.ranger)?.on !== false
    await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); await kitPress($('#accEdOnOff'), 'Suspend')
    expect([on(), redo()?.disabled], 'premise').toEqual([false, true]); place(PANEL, [redo, 1080, 8, 40, 36], [undo, 1035, 8, 40, 36]); clock()
    await pen(1100, 25); await later(450); await enter(undo()!); expect([on(), redo()?.disabled], 'premise: undone').toEqual([true, false]); await later(1400)
    await enter($('#accFilter')!); expect(panel(), 'premise: open').not.toBeNull(); await later(400)
    if (second) { await pen(1100, 25); expect([panel(), on()]).toEqual([null, true]); await later(120); expect(undo()?.disabled, 'premise').toBe(true); await pen(1055, 25); await later(120) }
    const up = await penDown(1100, 25); expect([panel(), on()]).toEqual([null, true]); await later(50)
    await between(other); await later(50); await up(); expect(on(), 'the eaten press').toBe(true)
    await later(800); await pen(1100, 25); expect(on(), 'a press of its own').toBe(false)
  })
  /* the same pen and finger past the app's two other eaters of a press, a quick second press's and a question card's (the Opus that read that mend, 30 Dec 26;
     “Refuse” seen in Chromium, 2 of 2; his Question 5: mended in the one place all three share, ui/presses.ts ate) */
  it.each(OTHERS)('the Filter’s button pressed twice by a pen, %s before the second is lifted: “Suspend”, come out from under the panel, suspends nobody', async other => {
    const sus = () => $('#accEdOnOff'), on = () => accountOfPid(PID.ranger)?.on !== false, UNDER: Box = [sus, 838, 106, 92, 32]
    await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); place(BUTTON, [own, 420, 600, 386, 32]); clock()
    await pen(455, 615); await later(700); await pen(880, 100); expect(panel(), 'premise: open').not.toBeNull(); await later(900)
    place(BUTTON, PANEL, UNDER); await pen(880, 100); expect([panel(), on()], 'premise: shut by its button').toEqual([null, true]); await later(120)
    const up = await penDown(880, 110); await later(40); await between(other); await later(40); await up(); expect(on(), 'the second half').toBe(true)
    await later(800); await pen(880, 110); expect(on(), 'a press of its own').toBe(false)
  })
  it.each(OTHERS)('“Refuse” pressed twice by a pen, %s before the second is lifted: the next one up is not refused', async other => {
    for (const cs of ['first', 'second']) { signInAs(cs + '@mail'); expect(requestAccess({ cs, ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull() }
    await app('saber'); await goAdmin(); const was = ACCESS_REQS.length; expect(was, 'premise').toBeGreaterThan(1)
    place([own, 420, 600, 386, 32], [() => $('#page-admin [data-decline]'), 700, 200, 80, 32]); clock()
    await pen(455, 615); await later(700); await pen(740, 215); expect(ACCESS_REQS.length, 'premise: one refused').toBe(was - 1); await later(120)
    const up = await penDown(740, 215); await later(40); await between(other); await later(40); await up(); expect(ACCESS_REQS.length, 'the second half').toBe(was - 1)
    await later(800); await pen(740, 215); expect(ACCESS_REQS.length, 'a press of its own').toBe(was - 2)
  })
  it.each(OTHERS)('a pen’s press off “Discard what you typed?”, %s before it is lifted: “Suspend” under it suspends nobody', async other => {
    const card = () => tid('discard-card'), sus = () => $('#accEdOnOff'), on = () => accountOfPid(PID.ranger)?.on !== false
    await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); await typeIn('#accEdName', 'another@mail'); await typeIn('#accEdRole', 'admin')
    place([own, 420, 600, 386, 32]); clock(); await pen(455, 615); await later(800)
    await enter($('#topnav [data-page="editsched"]')!); expect(card(), 'premise: the card').not.toBeNull(); await later(800)
    place([sus, 420, 464, 386, 32]); const up = await penDown(455, 480); expect([!!card(), on()], 'the card stays (D4942)').toEqual([true, true]); await later(80)
    await between(other); await later(80); await up(); expect([!!card(), on()], 'the press beside the card').toEqual([true, true])
  })
})
/* THE CURE'S SECOND READER'S OWN (a fresh Opus, 30 Dec 26) */
describe('a tick’s late click, over what does harm, on another page, and beside a question card', () => {
  const type = 'touch' as const, CHIP: Box = [() => $('#accFilterPanel [data-ftick="role:member"]'), 580, 300, 60, 28]
  it.each([['Suspend', 0], ['Suspend', 3], ['Refuse', 0], ['Refuse', 3]] as const)('“%s” under a tick, %i taps after: nothing done; then by a press of its own', async (what, more) => {
    signInAs('newface@mail'); expect(requestAccess({ cs: 'newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
    await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); await filterOpen()
    const got = () => [accountOfPid(PID.ranger)?.on !== false, ACCESS_REQS.length], under = () => $(what === 'Suspend' ? '#accEdOnOff' : '[data-decline]')
    place(CHIP, PANEL, [under, 570, 296, 80, 36]); clock()
    const t = await down(600, 314, { type }); await t.lift(0, true); await later(100)
    expect(await press(300, 700, { type })).toBe(false); await later(100)
    for (let i = 0; i < more; i++) { await press(300, 640 - 30 * i, { type }); await later(80) }
    await t.tap(under()!); expect(got()).toEqual([true, 1])
    await later(700); await press(600, 314, { type }); expect(got()).toEqual(what === 'Suspend' ? [false, 1] : [true, 0])
  })
  it('another page by the keys: nothing there is pressed', async () => {
    await start(NAME); place(CHIP, PANEL); const t = await down(600, 314, { type }); await t.lift(0, true); await later(100)
    await enter($('#topnav [data-page="quals"]')!); expect([panel(), !!$('#page-quals.on')], 'premise').toEqual([null, true])
    expect((await t.tap($('#topnav [data-page="editsched"]')!)).click).toBe(false)
  })
  it('“Discard what you typed?”: a tap on the search box, a press off the card, then the tap’s late click: eaten, as off every question card', async () => {
    await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); await typeIn('#accEdName', 'another@mail'); await typeIn('#accEdRole', 'admin')
    const card = () => tid('discard-card'), find = () => $('#accFind'); place([find, 465, 69, 365, 36]); clock()
    const t = await down(500, 87, { type }); expect(await t.lift(0, true)).toBe(true); await later(60)
    await enter($('#topnav [data-page="editsched"]')!); expect(card(), 'premise: the card').not.toBeNull(); await later(60)
    expect(await press(300, 700, { type })).toBe(false); expect(card(), 'it stays (D4942)').not.toBeNull()
    expect(await t.tap(find()!)).toEqual({ down: false, click: false })
  })
})
describe('two lines no test held before', () => {
  it('a card raised by a press elsewhere inside the half second: the spot pressed again does not answer it, nor does any press beside it (D4942)', async () => {
    await app('saber'); await goAdmin(); await kitPress(name(PID.ranger), 'his row'); await typeIn('#accEdName', 'another@mail'); await typeIn('#accEdRole', 'admin'); await filterOpen()
    const card = () => tid('discard-card')
    place(PANEL, [() => name(PID.hunter), 465, 600, 386, 36]); clock()
    await press(300, 700); expect([panel(), card()]).toEqual([null, null]); await later(150)
    await press(600, 615); expect(card(), 'premise: the card').not.toBeNull(); await later(150)
    expect(await press(300, 700)).toBe(false); expect(card(), 'it stands').not.toBeNull()
    await later(300); expect(await press(300, 700)).toBe(false); expect(card(), 'half a second on too').not.toBeNull()
  })
  it('another part of Admin within the half second: the spot is heard there', async () => {
    await app('saber'); await goAdmin(); await filterOpen()
    const cat = () => [...document.querySelectorAll('.adm-cat')].find(el => el.textContent?.startsWith('Squadrons')) ?? null, sq = () => $('#admSquadrons.on #sqList [data-unit="u142"] .acc-tap')
    place(PANEL, [sq, 465, 380, 386, 50], [cat, 20, 400, 200, 40]); clock()
    expect(await press(600, 400)).toBe(false); expect(panel(), 'premise: shut').toBeNull(); await later(100)
    await press(60, 420); expect(sq(), 'premise: Squadrons shown').not.toBeNull(); await later(100)
    expect(await press(600, 400), 'at 200').toBe(true); expect($('#sqPlace'), '142 opened').not.toBeNull()
  })
})
