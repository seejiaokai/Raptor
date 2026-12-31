// @vitest-environment jsdom
/* A QUICK SECOND PRESS BESIDE A QUESTION CARD PRESSES NOTHING IT BROUGHT THERE ([FIRST-ADMIN-WALK-LEADS] (45); the walk of 31 Dec 26, part b, and 4 of 4
   on the live version). A press off "Discard what you typed?" is its Keep editing (his D3225), and Keep editing brings his form back into sight
   (D3349): on Admin → Users the second press of a quick pair fell on the "Suspend" or "Archive" the page had just moved there, a third on "Delete".
   What stood there all along, unmoved, is pressed by a second press as ever (his D3286). Held for each card that brings its form back: "Discard
   what you typed?", the Input window's own cross and its "Open the other input". jsdom lays nothing out, so each thing is handed its place. */
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { setInpView, setPage } from '../state/view'
import { DiscardCard } from './DiscardCard'
import { askDiscard, discardStanding } from './discard'
import { commitInput, draftOf } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const real = HOOKS.toast, pointed = document.elementFromPoint, own = Element.prototype.getBoundingClientRect
beforeEach(() => { HOOKS.toast = (() => {}) as any; vi.useFakeTimers({ toFake: ['performance', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] }) })
afterEach(async () => {
  vi.useRealTimers(); vi.restoreAllMocks(); document.elementFromPoint = pointed; HOOKS.toast = real
  act(() => { discardStanding()?.answer(false) })
  await guardTeardown(); cleanup(); document.querySelectorAll('[data-made]').forEach(n => n.remove())
})

type Box = [Element | null, number, number, number, number]
/* where each thing stands NOW, the one on top first: left, top, width, height; between them the page's bare ground */
let boxes: () => Box[] = () => []
function layOut(now: () => Box[]) {
  boxes = now
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const b = boxes().find(([el]) => el === this)
    return b ? new DOMRect(b[1], b[2], b[3], b[4]) : own.call(this)
  })
  document.elementFromPoint = (x, y) => boxes().find(([el, l, t, w, h]) => el?.isConnected && x >= l && x < l + w && y >= t && y < t + h)?.[0] ?? document.body
}
const later = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
/* a press at a place, on whatever is on top there: down, up, click, as a browser sends them. `held`: how long before the let-go */
async function at(x: number, y: number, kind = 'mouse', held = 0) {
  const el = document.elementFromPoint(x, y)!
  const p = (type: string) => new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: kind, isPrimary: true, button: 0 })
  await act(async () => { el.dispatchEvent(p('pointerdown')) })
  if (held) await later(held)
  /* (what he lets go on is what stands there by then) */
  const now = document.elementFromPoint(x, y)!
  await act(async () => { now.dispatchEvent(p('pointerup')); now.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y })) })
  await later(90)
}
function button(words: string) {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.made = ''; b.textContent = words; document.body.appendChild(b)
  let n = 0
  b.addEventListener('click', () => { n++ })
  return { b, n: () => n }
}
const card = () => document.querySelector('[data-testid="discard-card"]')

/* the list as it stands with the card up, and as Keep editing leaves it: Relay's name at the place goes up out of sight, "Suspend" comes there.
   "Filter" is in the bar that stays */
async function page() {
  const relay = button('Relay'), suspend = button('Suspend'), filter = button('Filter'), sort = button('Sort')
  const form = document.createElement('div'); form.dataset.made = ''; form.innerHTML = '<input value="typed">'; document.body.appendChild(form)
  render(<DiscardCard />)
  const up = async () => {
    let answer: boolean | null = null
    await act(async () => { void askDiscard({ forms: [{ name: 'Ranger’s row', open: () => true, el: () => form }], at: relay.b }).then(a => { answer = a }) })
    expect(card(), 'premise: the card stands').not.toBeNull()
    return () => answer
  }
  const answer = await up()
  layOut(() => [
    [card(), 300, 200, 320, 120], [filter.b, 700, 20, 90, 36], [sort.b, 800, 20, 90, 36],
    ...(card() ? [[relay.b, 300, 400, 600, 36], [suspend.b, 300, 1400, 600, 36]] as Box[] : [[relay.b, 300, -600, 600, 36], [suspend.b, 300, 400, 600, 36]] as Box[]),
  ])
  return { relay, suspend, filter, sort, answer, up }
}

describe('beside "Discard what you typed?"', () => {
  it.each(['mouse', 'touch', 'pen'])('two quick presses (%s): the first is Keep editing, the second does not press what it brought there, nor does a third', async kind => {
    const s = await page()
    await at(500, 418, kind)
    expect([s.answer(), card()], 'premise: Keep editing').toEqual([false, null])
    expect(document.elementFromPoint(500, 418), 'premise: it came there').toBe(s.suspend.b)
    await at(501, 419, kind); expect(s.suspend.n(), 'the second').toBe(0)
    await at(500, 418, kind); expect(s.suspend.n(), 'the third').toBe(0)
  })
  it('half a second on, he presses it as ever', async () => {
    const s = await page()
    await at(500, 418); await later(600); await at(500, 418)
    expect(s.suspend.n()).toBe(1)
  })
  it('the first press held down a second: the half second runs from its let-go', async () => {
    const s = await page()
    await at(500, 418, 'mouse', 1000); await at(500, 418)
    expect(s.suspend.n()).toBe(0)
  })
  it('a second press heard late by a busy page, but made at once, is judged by when he made it', async () => {
    const s = await page()
    await at(500, 418)
    const made = performance.now(), ev = (t: string) => Object.defineProperty(new PointerEvent(t, { bubbles: true, cancelable: true, clientX: 500, clientY: 418, pointerId: 1, pointerType: 'mouse', isPrimary: true }), 'timeStamp', { value: made })
    await later(700)
    await act(async () => { s.suspend.b.dispatchEvent(ev('pointerdown')); s.suspend.b.dispatchEvent(ev('pointerup')); s.suspend.b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: 500, clientY: 418 })) })
    expect(s.suspend.n()).toBe(0)
  })
  it('elsewhere, or after a key, a quick press is an ordinary one', async () => {
    const s = await page()
    await at(500, 418); await at(560, 418); expect(s.suspend.n(), '60 px away').toBe(1)
    await later(600); await s.up(); await at(500, 418)
    await act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true })) })
    await at(500, 418); expect(s.suspend.n(), 'after a key').toBe(2)
  })
  /* his D3286: "a second press on it is an ordinary press" */
  it('what he pressed beside the card, unmoved, is pressed by the second press; so is what stood beside it', async () => {
    const s = await page()
    await at(740, 38); expect([s.answer(), s.filter.n()], 'the first only closes the card').toEqual([false, 0])
    await at(741, 38); expect(s.filter.n(), 'the same control').toBe(1)
    await later(600); await s.up()
    await at(785, 38); await at(805, 38)
    expect([s.filter.n(), s.sort.n()], 'the one beside it').toEqual([1, 1])
  })
  /* THE VERY CONTROL HE PRESSED, MOVED A LITTLE (the plan's check, 31 Dec 26): D3286 asks no more than that it is the same one. Wherever it still lies under
     his finger the second press is on it */
  it.each(['mouse', 'touch', 'pen'])('what he pressed beside the card, moved a little and still under his finger (%s), is pressed by the second press and a third', async kind => {
    const s = await page()
    layOut(() => [[card(), 300, 200, 320, 120], [s.filter.b, 700, card() ? 20 : 34, 90, 36]])
    await at(740, 44, kind); expect([s.answer(), s.filter.n()], 'the first only closes the card').toEqual([false, 0])
    await at(740, 44, kind); expect(s.filter.n(), 'the second').toBe(1)
    await at(740, 44, kind); expect(s.filter.n(), 'the third').toBe(2)
  })
  it('its like, come there from another row, is not what he pressed', async () => {
    const s = await page(), his = button('Suspend')
    layOut(() => [[card(), 300, 200, 320, 120], ...(card() ? [[his.b, 300, 400, 600, 36], [s.suspend.b, 300, 1400, 600, 36]] as Box[] : [[his.b, 300, 440, 600, 36], [s.suspend.b, 300, 400, 600, 36]] as Box[])])
    await at(500, 418); expect(document.elementFromPoint(500, 418), 'premise: another man’s came there').toBe(s.suspend.b)
    await at(500, 418); await at(500, 418)
    expect([s.suspend.n(), his.n()]).toEqual([0, 0])
  })
  it('greyed as he pressed it, live once it moved: his all the same, pressed by the second press', async () => {
    const s = await page()
    s.filter.b.disabled = true
    layOut(() => [[card(), 300, 200, 320, 120], [s.filter.b, 700, card() ? 20 : 34, 90, 36]])
    await at(740, 44); expect(s.answer(), 'premise').toBe(false)
    s.filter.b.disabled = false
    await at(740, 44); expect(s.filter.n()).toBe(1)
  })
  it('bare ground pressed first, a control of that same panel come there: not pressed', async () => {
    const s = await page(), panel = document.createElement('div'); panel.dataset.made = ''; document.body.appendChild(panel)
    const inside = button('Archive'); panel.appendChild(inside.b)
    layOut(() => [[card(), 300, 200, 320, 120], [inside.b, 300, card() ? 1400 : 400, 600, 36], [panel, 280, 340, 700, 2000]])
    await at(500, 418); expect(document.elementFromPoint(500, 418), 'premise: it came there').toBe(inside.b)
    await at(500, 418); expect([s.answer(), inside.n()]).toEqual([false, 0])
  })
  it('a control the card itself covered is not pressed as the card goes', async () => {
    const s = await page(), hid = button('Delete')
    const was = boxes; layOut(() => [...was(), [hid.b, 300, 200, 316, 100]])
    await at(625, 250); expect(s.answer(), 'premise').toBe(false)
    await at(610, 250); expect(hid.n()).toBe(0)
  })
  /* Keep editing itself changes what a control says: it clears a tick that hides his row (D3492), and "Filter · 1", pressed beside the card, reads "Filter" */
  it('what he pressed beside the card is his whatever it now says; the one beside it, its words changed, is not what he saw', async () => {
    const s = await page()
    s.filter.b.textContent = 'Filter · 1'
    await at(740, 38); s.filter.b.textContent = 'Filter'
    await at(740, 38); expect(s.filter.n(), 'his').toBe(1)
    await later(600); await s.up()
    await at(785, 38); s.sort.b.textContent = 'Delete'
    await at(805, 38); expect(s.sort.n(), 'the one beside it').toBe(0)
  })
})

const named = (t: string) => INPUTS.find((x: any) => x.title === t) as any
const file = (who: string, title: string) => expect(commitInput(null, draftOf({ person: who, type: 'Duty', title, date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), [who])).toBe(true)
describe.each([
  ['the Input window’s "Close it and lose them?"', async () => { await press(tid('win-inputedit-x'), 'the ✕') }, 'inped-escask'],
  ['its "Open the other input and lose them?"', async () => { await doing(() => setInpEdit(named('Range'))) }, 'inped-swap'],
])('beside %s', (_n, raise, id) => {
  it('two quick presses: the window stays with his words, and what came under the second is not pressed; unmoved, it is', async () => {
    await app('saber')
    await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); file('ammo', 'Range'); file('rocky', 'Trip') })
    await doing(() => setInpEdit(named('Trip'))); await typeIn('#inpEditRmk', 'mine')
    const came = button('Delete'), stayed = button('Filter')
    for (const [b, want] of [[came, 0], [stayed, 1]] as const) {
      await raise(); expect(tid(id), 'premise: the card stands').not.toBeNull()
      layOut(() => [[stayed.b, 700, 20, 90, 36], [came.b, 300, tid(id) ? 1400 : 400, 600, 36]])
      const y = b === came ? 418 : 38, x = b === came ? 500 : 740
      await at(x, y); expect([tid(id), INPEDIT === named('Trip'), ($('#inpEditRmk') as HTMLInputElement).value], 'Keep editing').toEqual([null, true, 'mine'])
      await at(x, y); expect(b.n(), b.b.textContent!).toBe(want)
      await later(600)
    }
  })
  /* his D3286, its own words: "in an input's window too, where a press on a text box closes the card and a second press puts the cursor in" */
  it('a text box of the window pressed beside the card, the form moved a little under it: the second press is on that box', async () => {
    await app('saber')
    await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); file('ammo', 'Range'); file('rocky', 'Trip') })
    await doing(() => setInpEdit(named('Trip'))); await typeIn('#inpEditRmk', 'mine')
    const box = $('#inpEditOwnTitle') as HTMLInputElement
    let n = 0; box.addEventListener('click', () => { n++ })
    await raise(); expect(tid(id), 'premise: the card stands').not.toBeNull()
    layOut(() => [[box, 300, tid(id) ? 400 : 385, 400, 36]])
    await at(500, 410); expect([tid(id), n], 'the first only closes the card').toEqual([null, 0])
    await at(500, 410); expect(n, 'the second').toBe(1)
  })
})
