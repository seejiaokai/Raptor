// @vitest-environment jsdom
/* A PRESS BESIDE THE FILTER'S OPEN PANEL CLOSES IT, AND LOSES HIM NO ORDINARY PRESS (Admin → Users; two blind reads of 29 Dec 26, both finds
   pressed in the app). What the panel covered is not pressed by the second half of that press: ui/users-second-press.test.tsx. Here, the other
   side: the very thing he pressed hears both halves of a double press, whatever kind it is, and nothing is held against him once Users has gone
   from his screen. jsdom lays nothing out, so the controls are handed their places; a press is a mouse's whole press, as a browser sends it. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, PID } from '../test-support/msq-world'
import { $, app, doing, escape, goAdmin, guardTeardown, press, typeIn } from '../test-support/msq-guard-testkit'
import { archivePerson } from '../leavewar/sync'
import { PEOPLE } from '../engine/people'

useMsqWorld()
const pointed = document.elementFromPoint
const stamp = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp')!
let ticking = false
afterEach(async () => {
  vi.useRealTimers(); vi.restoreAllMocks(); document.elementFromPoint = pointed
  ticking = false; Object.defineProperty(Event.prototype, 'timeStamp', stamp)
  await guardTeardown()
})
/* the test's own clock from the first press on, for the guard counts from the time written on each */
const clock = () => {
  if (ticking) return
  ticking = true
  Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get: () => performance.now() })
  vi.useFakeTimers({ now: Date.now(), toFake: ['Date', 'performance', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
}
const later = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
const POINT = (x: number, y: number) => ({ bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 })
/* a whole press, its mousedown sent only where the pointerdown was not refused; what the thing pressed heard of it */
async function mouse(el: Element, x: number, y: number, n = 1): Promise<{ down: boolean; click: boolean }> {
  clock()
  let down = false, click = false
  const hd = (e: Event) => { down = !e.defaultPrevented }, hc = () => { click = true }
  el.addEventListener('mousedown', hd); el.addEventListener('click', hc)
  await act(async () => {
    const M = (t: string) => new MouseEvent(t, { bubbles: true, cancelable: true, detail: n, clientX: x, clientY: y, button: 0 })
    const ok = el.dispatchEvent(new PointerEvent('pointerdown', POINT(x, y))); if (ok) el.dispatchEvent(M('mousedown'))
    el.dispatchEvent(new PointerEvent('pointerup', POINT(x, y))); if (ok) el.dispatchEvent(M('mouseup'))
    el.dispatchEvent(M('click'))
  })
  el.removeEventListener('mousedown', hd); el.removeEventListener('click', hc)
  await later(80)
  return { down, click }
}
type Box = [() => Element | null, number, number, number, number]
const seen = (el: Element | null) => !!el && !el.closest('.adm-panel:not(.on)')
const place = (...boxes: Box[]) => {
  const real = Element.prototype.getBoundingClientRect
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const b = boxes.find(([el]) => el() === this)
    return b ? new DOMRect(b[1], b[2], b[3], b[4]) : real.call(this)
  })
  document.elementFromPoint = (x, y) => boxes.find(([el, l, t, w, h]) => seen(el()) && x >= l && x < l + w && y >= t && y < t + h)?.[0]() ?? document.body
}
const at = (x: number, y: number, n = 1) => mouse(document.elementFromPoint(x, y)!, x, y, n)
const BOTH = { down: true, click: true }
const panel = () => $('#accFilterPanel')
const name = (pid: string) => $(`#page-admin .acc-row[data-person="${pid}"] .acc-tap`)
const openRow = () => $('#page-admin .acc-row.od-row-on')?.dataset.person ?? null
const users = async (open = true) => { await app('saber'); await goAdmin(); if (open) { await press($('#accFilter'), 'Filter'); expect(panel(), 'premise').not.toBeNull() } }
/* the panel as it hangs, over whatever lies under it */
const PANEL: Box = [panel, 550, 111, 380, 237]

describe('the very thing pressed hears both halves', () => {
  it.each([false, true])('a word in the search box double-clicked, to pick it (the panel open: %s)', async open => {
    await users(false); await typeIn('#accFind', 'ran'); if (open) await press($('#accFilter'), 'Filter')
    place([() => $('#accFind'), 465, 69, 365, 36], PANEL)
    expect(await at(500, 87), 'the first').toEqual(BOTH); expect(panel(), 'closed').toBeNull()
    expect(await at(501, 87, 2), 'the second').toEqual(BOTH)
  })
  it('his name: he opens, and folds, his row drawn again between', async () => {
    await users(); place(PANEL, [() => name(PID.ranger), 465, 242, 386, 36])
    await at(545, 243); expect([openRow(), panel()]).toEqual([PID.ranger, null])
    await at(546, 244, 2); expect(openRow(), 'twice').toBeNull()
  })
  it('a heading that stands folded: it unfolds, and folds', async () => {
    await app('saber'); await doing(() => { expect(archivePerson(PID.ranger).bad).toBeNull() })
    await goAdmin(); await press($('#accFilter'), 'Filter')
    place(PANEL, [() => $('#accArchToggle'), 300, 700, 400, 30])
    await at(400, 710); expect([panel(), !!name(PID.ranger)], 'unfolded, the panel gone').toEqual([null, true])
    await at(401, 710, 2); expect(name(PID.ranger), 'folded').toBeNull()
  })
})
it('a list, his Role in an open row, pressed twice: both heard', async () => {
  await app('saber'); await goAdmin(); await press(name(PID.ranger), 'his row'); await press($('#accFilter'), 'Filter')
  place(PANEL, [() => $('#accEdRole'), 300, 400, 200, 36])
  expect(await at(400, 410), 'the first').toEqual(BOTH); expect(panel(), 'closed').toBeNull()
  expect(await at(401, 410, 2), 'the second').toEqual(BOTH)
})
it('a control’s own guard takes this one’s place: “Add person” twice, the panel open, adds once and answers nothing more', async () => {
  await app('saber'); await goAdmin(); await press($('#accAddOpen'), '+ Add a person')
  await typeIn('#accAddCs', 'Nova'); await typeIn('#accAddIni', 'NV'); await typeIn('#accAddSeat', 'FCP'); await typeIn('#accAddCat', 'C')
  await press($('#accFilter'), 'Filter')
  place(PANEL, [() => $('#accAdd'), 346, 512, 100, 36])
  expect(await at(400, 530), 'the first').toEqual(BOTH)
  expect(Object.values(PEOPLE as Record<string, { cs?: string }>).filter(x => x.cs === 'Nova').length, 'premise: added').toBe(1)
  expect((await at(402, 531, 2)).click, 'the second').toBe(false)
})
it('Users left by the keys with the panel open, and come back to: the panel is shut, its tick and its count kept', async () => {
  await users(); await press($('#accFilterPanel [data-ftick="seat:Pilots"]'), 'Pilots')
  const card = (w: string) => [...document.querySelectorAll<HTMLElement>('.adm-cat')].find(el => el.textContent?.startsWith(w))!
  await act(async () => { fireEvent.click(card('Squadrons'), { detail: 0 }) }); expect($('#admSquadrons.on'), 'premise').not.toBeNull()
  await act(async () => { fireEvent.click(card('Users'), { detail: 0 }) }); expect($('#admUsers.on'), 'premise').not.toBeNull()
  expect([panel(), $('#accFilter')!.textContent]).toEqual([null, 'Filter · 1'])
})
describe('nothing is held against a later press', () => {
  it('a press beside that makes no click (a scroll) is forgotten: a press on bare ground later sets nothing', async () => {
    await users(); clock()
    await act(async () => {
      document.body.dispatchEvent(new PointerEvent('pointerdown', POINT(300, 600))); document.body.dispatchEvent(new PointerEvent('pointercancel', POINT(300, 600)))
    })
    expect(panel(), 'closed').toBeNull()
    await later(1000); await mouse(document.body, 400, 400); await mouse(name(PID.hunter)!, 402, 400)
    expect(openRow()).toBe(PID.hunter)
  })
  it.each([false, true])('Squadrons by the keys, the panel left open: a click beside “+ New squadron”, then on it, opens its form (the panel open: %s)', async open => {
    await users(); if (!open) await escape()
    clock()
    const sq = [...document.querySelectorAll<HTMLElement>('.adm-cat')].find(el => el.textContent?.startsWith('Squadrons'))!
    await act(async () => { sq.focus(); if (fireEvent.keyDown(sq, { key: 'Enter' })) fireEvent.click(sq, { detail: 0 }); fireEvent.keyUp(sq, { key: 'Enter' }) })
    await later(700)
    const btn = () => $('#admSquadrons.on #sqNew')
    expect(btn(), 'premise: Squadrons shown').not.toBeNull()
    place([btn, 410, 310, 130, 36], [() => btn()?.parentElement ?? null, 410, 310, 600, 36])
    await at(550, 328); expect($('#sqNewNum')).toBeNull()
    await at(529, 328); expect($('#sqNewNum'), 'the unmoved button').not.toBeNull()
  })
  it.each([false, true])('another page from the top bar, then the link beside it, unmoved (the panel open: %s)', async open => {
    await users(); if (!open) await escape()
    const link = (p: string) => () => $(`#topnav [data-page="${p}"]`)
    place([link('quals'), 460, 12, 60, 32], [link('logic'), 522, 12, 60, 32], PANEL)
    await at(532, 28); expect($('#page-logic.on'), 'premise').not.toBeNull()
    await at(510, 28); expect($('#page-quals.on'), 'Quals').not.toBeNull()
  })
})
