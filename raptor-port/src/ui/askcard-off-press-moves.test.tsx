// @vitest-environment jsdom
/* AFTER A PRESS BESIDE "DISCARD WHAT YOU TYPED?" NOTHING ELSE CAN BE PRESSED UNTIL HE HAS STOPPED PRESSING FOR HALF A SECOND (his D4940, D4941, 31 Dec 26;
   [FIRST-ADMIN-WALK-LEADS] (45)). That press is Keep editing (D3225) and brings his form back into sight (D3349): on Admin → Users the second press of a
   quick pair fell on the "Suspend" or "Archive" the page had just moved there, a third on "Delete". Only the very thing pressed beside the card answers at
   once (D3286). Two cures before this one asked how near a press was and what had stood there, and rarer roads went between the two: their readers' proofs
   and the walks' are here. The Input window's two questions and a press on "Keep editing" itself are as they were (D4941). jsdom lays nothing out, so each
   thing is handed its place; the clock is the test's own. */
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ACCT, PID, withThird } from '../test-support/msq-world'
import { $, app, doing, escape, goAdmin, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { accountById } from '../state/accounts'
import { setInpView, setPage } from '../state/view'
import { AskCard, resetAnswerTwin } from './AskCard'
import { DiscardCard } from './DiscardCard'
import { askDiscard, discardStanding } from './discard'
import { commitInput, draftOf } from './inputedit'
import { wirePinch } from './pinchzoom'
import { INPEDIT, setInpEdit } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const real = HOOKS.toast, pointed = document.elementFromPoint, own = Element.prototype.getBoundingClientRect
const offs: (() => void)[] = []
beforeEach(() => {
  HOOKS.toast = (() => {}) as any
  vi.useFakeTimers({ toFake: ['performance', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
  vi.advanceTimersByTime(100)
})
afterEach(async () => {
  for (const off of offs.splice(0)) off()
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
  document.elementFromPoint = (x, y) => (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) ? null : boxes().find(([el, l, t, w, h]) => el?.isConnected && x >= l && x < l + w && y >= t && y < t + h)?.[0] ?? document.body
}
const later = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
const KINDS = ['mouse', 'touch', 'pen'] as const
type Kind = (typeof KINDS)[number]
/* a mouse is 1 and a pen 5 for good; each touch has a number of its own */
let touches = 100
const idOf = (kind: Kind) => (kind === 'mouse' ? 1 : kind === 'pen' ? 5 : ++touches)
interface One { id?: number; kind?: Kind; primary?: boolean; button?: number; to?: Element }
/* one event, on what is on top there, stamped as it is made */
async function send(type: string, x: number, y: number, o: One = {}) {
  const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: o.id ?? 1, pointerType: o.kind ?? 'mouse', isPrimary: o.primary ?? true, button: o.button ?? 0, detail: type === 'click' ? 1 : 0 })
  Object.defineProperty(e, 'timeStamp', { value: performance.now() })
  await act(async () => { (o.to ?? document.elementFromPoint(x, y)!).dispatchEvent(e) })
}
/* the last finger leaves the glass, which a page hears though the browser took the touch for a scroll */
const offGlass = () => act(async () => {
  const e = new Event('touchend', { bubbles: true, cancelable: true })
  Object.defineProperties(e, { touches: { value: [] }, timeStamp: { value: performance.now() } })
  document.body.dispatchEvent(e)
})
/* a whole press: down, up, click, as a browser sends them, each on what stands there by then. `held`: how long before the let-go; `then`: how long after it
   the test goes on; `handed`: a phone hands the tap's click to a control a few pixels off, though it went down and up on what lay under the finger */
async function at(x: number, y: number, kind: Kind = 'mouse', { held = 0, then = 90, handed, button = 0 }: { held?: number; then?: number; handed?: Element; button?: number } = {}) {
  const one = { id: idOf(kind), kind, button }
  await send('pointerdown', x, y, one)
  if (held) await later(held)
  await send('pointerup', x, y, one)
  if (button === 0) await send('click', x, y, { ...one, to: handed })
  if (then) await later(then)
}
function make(tag: string, words = '', into: Element = document.body) {
  const b = document.createElement(tag); b.dataset.made = ''; if (words) b.textContent = words; into.appendChild(b)
  let n = 0
  b.addEventListener('click', () => { n++ })
  return { b, n: () => n }
}
const button = (words: string, into?: Element) => make('button', words, into)
const card = () => document.querySelector('[data-testid="discard-card"]')
/* the first press after another listener of the page's own, which hears the window as the open Filter, a card or a Leave War window does */
function overheard(type: string) {
  const heard: PointerEvent[] = [], l = (e: Event) => { heard.push(e as PointerEvent) }
  window.addEventListener(type, l, true); offs.push(() => window.removeEventListener(type, l, true))
  return heard
}

/* the list as it stands with the card up, and as Keep editing leaves it: Relay's name at the place goes up out of sight, "Suspend" comes there.
   "Filter" is in the bar that stays */
const CARD: [number, number, number, number] = [300, 200, 320, 120]
async function page(asks = false) {
  const relay = button('Relay'), suspend = button('Suspend'), filter = button('Filter'), sort = button('Sort')
  const form = make('div').b; form.innerHTML = '<input value="typed">'
  render(<DiscardCard />)
  const answers: boolean[] = []
  const ask = () => { void askDiscard({ forms: [{ name: 'Ranger’s row', open: () => true, el: () => form }], at: relay.b }).then(a => { answers.push(a) }) }
  const up = async () => { await act(async () => { ask() }); expect(card(), 'premise: the card stands').not.toBeNull() }
  if (asks) relay.b.addEventListener('click', ask)   // as a name on Admin → Users does while another row has two boxes changed
  await up()
  layOut(() => [
    [card(), ...CARD], [filter.b, 700, 20, 90, 36], [sort.b, 800, 20, 90, 36],
    ...(card() ? [[relay.b, 300, 400, 600, 36], [suspend.b, 300, 1400, 600, 36]] as Box[] : [[relay.b, 300, -600, 600, 36], [suspend.b, 300, 400, 600, 36]] as Box[]),
  ])
  const kept = () => expect([answers.at(-1), card()], 'premise: Keep editing').toEqual([false, null])
  return { relay, suspend, filter, sort, form, answers, up, kept }
}
/* …where what came fills the page, so any second press falls on it */
async function flooded() {
  const s = await page()
  layOut(() => [[card(), ...CARD], [card() ? s.relay.b : s.suspend.b, 0, 0, innerWidth, innerHeight]])
  return s
}

describe('after a press beside "Discard what you typed?"', () => {
  it.each(KINDS)('two quick presses, and three (%s): the first is Keep editing, the others press nothing', async kind => {
    const s = await page()
    await at(500, 418, kind); s.kept()
    expect(document.elementFromPoint(500, 418), 'premise: it came there').toBe(s.suspend.b)
    await at(501, 419, kind); expect(s.suspend.n(), 'the second').toBe(0)
    await at(500, 418, kind); expect(s.suspend.n(), 'the third').toBe(0)
  })
  /* THE 30-PIXEL ROAD (the re-walk of 31 Dec 26): the cures before asked how near a press was to the one before it */
  it.each(KINDS.flatMap(k => [[k, 30, 0], [k, 100, 0], [k, 300, 60], [k, -480, 340]] as const))('a quick second press well away from the first (%s, by %i and %i pixels): held', async (kind, dx, dy) => {
    const s = await flooded()
    await at(500, 418, kind); s.kept()
    await at(500 + dx, 418 + dy, kind); expect(s.suspend.n()).toBe(0)
    await later(500); await at(500 + dx, 418 + dy, kind); expect(s.suspend.n(), 'half a second on').toBe(1)
  })
  it.each([['mouse', 16, 0], ['touch', 16, 0], ['pen', 16, 0], ['touch', -16, 0], ['touch', 12, 12]] as const)('quick presses, each a little on from the last (%s, %i and %i pixels): held', async (kind, dx, dy) => {
    const s = await flooded()
    await at(500, 418, kind); s.kept()
    for (const n of [1, 2, 3]) { await at(500 + n * dx, 418 + n * dy, kind); expect(s.suspend.n(), `press ${n + 1}`).toBe(0) }
  })
  it('ten presses, each 0.3 s after the last, wherever they fall: held; then one half a second on is his', async () => {
    const s = await flooded()
    await at(500, 418); s.kept()
    for (let n = 1; n <= 10; n++) { await later(210); await at(500 + 40 * (n % 5), 418); expect(s.suspend.n(), `press ${n + 1}`).toBe(0) }
    await later(410); await at(500, 418); expect(s.suspend.n()).toBe(1)
  })
  it('another finger, a pen, the right button: whatever he presses with is a press, held, and starts the half second again', async () => {
    const s = await flooded(); let menus = 0; s.suspend.b.addEventListener('contextmenu', () => { menus++ })
    await at(500, 418); s.kept()
    for (const k of ['touch', 'pen', 'mouse'] as const) { await later(300); await at(560, 418, k); expect(s.suspend.n(), k).toBe(0) }
    await later(300); await at(560, 418, 'mouse', { button: 2, then: 0 })
    await act(async () => { s.suspend.b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 })) })
    expect(menus, 'the right button’s menu, on the page').toBe(0)
    await later(300); await at(560, 418); expect(s.suspend.n(), '0.3 s after the right button').toBe(0)
    await later(410); await at(560, 418); expect(s.suspend.n()).toBe(1)
  })
  it.each([[499, 0], [500, 1], [501, 1]])('a press %i ms after the let-go', async (gap, heard) => {
    const s = await page()
    await at(500, 418, 'mouse', { held: 250, then: gap }); s.kept()
    await at(500, 418); expect(s.suspend.n()).toBe(heard)
  })
  it.each([[499, 0], [500, 1]])('…and %i ms after the let-go of a press held back', async (gap, heard) => {
    const s = await page()
    await at(500, 418); await at(500, 418, 'mouse', { held: 700, then: gap }); expect(s.suspend.n(), 'premise: held back').toBe(0)
    await at(500, 418); expect(s.suspend.n()).toBe(heard)
  })
  it('a press heard late by a busy page is judged by when he made it', async () => {
    const s = await page()
    await at(500, 418)
    const made = performance.now(), late = (t: string) => Object.defineProperty(new PointerEvent(t, { bubbles: true, cancelable: true, clientX: 500, clientY: 418, pointerId: 1, pointerType: 'mouse', isPrimary: true }), 'timeStamp', { value: made })
    await later(700)
    await act(async () => { s.suspend.b.dispatchEvent(late('pointerdown')); s.suspend.b.dispatchEvent(late('pointerup')) })
    await send('click', 500, 418); expect(s.suspend.n()).toBe(0)
  })
  /* A SLOW PAGE (the third design was refused for this): the page is busy 0.6 s with the first press, so he sees "Suspend" come only then */
  it.each([[550, 0], [630, 0], [1099, 0], [1100, 1]])('the first frame drawn 0.6 s after the press, the next press at %i ms', async (when, heard) => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(f => window.setTimeout(() => f(performance.now()), 600) as unknown as number)
    const s = await page()
    await at(500, 418, 'touch', { held: 20, then: when - 20 }); s.kept()
    await at(500, 418, 'touch'); expect(s.suspend.n()).toBe(heard)
  })
  it('what stood there all along, unmoved, waits like the rest, "Save" too; half a second on it is his', async () => {
    const s = await page(), save = button('Save'), was = boxes
    layOut(() => [...was(), [save.b, 900, 20, 90, 36]])
    await at(500, 418); s.kept()
    await at(830, 38); await at(930, 38); expect([s.sort.n(), save.n()], 'at once').toEqual([0, 0])
    await later(410); await at(930, 38); expect(save.n(), 'half a second on').toBe(1)
  })
  it('nothing the card itself covered is pressed as the card goes', async () => {
    const s = await page(), hid = button('Delete'), was = boxes
    layOut(() => [...was(), [hid.b, 300, 200, 316, 100]])
    await at(625, 250); s.kept()
    await at(610, 250); expect(hid.n()).toBe(0)
  })
  /* the readers' find 2: the open Filter heard a press first, and the run was measured from an older one */
  it('a press held is heard by nothing else on the page that listens for one, and presses nothing', async () => {
    const s = await flooded()
    const heard = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click'].map(overheard)
    await at(500, 418); s.kept()
    const before = heard.map(h => h.length)
    await at(700, 100, 'mouse', { then: 0 })
    for (const t of ['mousedown', 'mouseup']) await act(async () => { s.suspend.b.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, clientX: 700, clientY: 100 })) })
    expect(heard[0]!.length, 'its down').toBe(before[0])
    /* (what is stopped on the window reaches nothing on the page) */
    expect(s.suspend.n()).toBe(0)
  })
  it('the wait is over for good after half a second: two quick presses are both his', async () => {
    const s = await page()
    await at(500, 418); await later(500)
    await at(500, 418); await at(500, 418); expect(s.suspend.n()).toBe(2)
  })
  it('nothing of it is left for the next test', async () => {
    const s = await page()
    await at(500, 418); resetAnswerTwin(); await at(500, 418)
    expect(s.suspend.n()).toBe(1)
  })
  it.each(['pointerup', 'pointercancel'])('a %s that never came, or a press taken back by the browser: the half second runs from its going down', async how => {
    const s = await page()
    await send('pointerdown', 500, 418); s.kept()
    if (how === 'pointercancel') { await later(100); await send('pointercancel', 500, 418) }
    await later(how === 'pointercancel' ? 300 : 400); await send('pointerdown', 500, 418); await send('pointerup', 500, 418); await send('click', 500, 418)
    expect(s.suspend.n(), '0.4 s on').toBe(0)
    await later(500); await at(500, 418); expect(s.suspend.n()).toBe(1)
  })
})

describe('the very thing he pressed beside the card answers at once (D3286)', () => {
  /* `there`: what he presses first, as it stands with the card up and once it has gone, `moved` pixels lower */
  const lay = (s: { relay: { b: Element } }, el: Element, moved: number, more: () => Box[] = () => []) =>
    layOut(() => [[card(), ...CARD], ...more(), [el, 700, card() ? 20 : 20 + moved, 90, 36], [s.relay.b, 0, 600, 100, 30]])
  it.each(KINDS.flatMap(k => [[k, 0], [k, 14]] as const))('by the second press and a third (%s, moved by %i pixels)', async (kind, moved) => {
    const s = await page(); lay(s, s.filter.b, moved)
    await at(740, 44, kind); s.kept(); expect(s.filter.n(), 'the first only closes the card').toBe(0)
    await at(740, 44, kind); expect(s.filter.n(), 'the second').toBe(1)
    await at(740, 44, kind); expect(s.filter.n(), 'the third').toBe(2)
  })
  it('…wherever it now stands: carried 300 pixels off and pressed there', async () => {
    const s = await page(); lay(s, s.filter.b, 300)
    await at(740, 44); s.kept()
    await at(740, 340); expect(s.filter.n()).toBe(1)
  })
  it('whatever it now says; the one beside it waits', async () => {
    const s = await page()
    s.filter.b.textContent = 'Filter · 1'   // Keep editing clears a tick that hides his row (D3492)
    await at(740, 38); s.filter.b.textContent = 'Filter'
    await at(740, 38); await at(805, 38); expect([s.filter.n(), s.sort.n()]).toEqual([1, 0])
  })
  it('greyed as he pressed it, live once it moved', async () => {
    const s = await page(), b = s.filter.b as HTMLButtonElement
    b.disabled = true; lay(s, b, 14)
    await at(740, 44); s.kept(); b.disabled = false
    await at(740, 44); expect(s.filter.n()).toBe(1)
  })
  it('its press counts: what came beside it waits half a second from then', async () => {
    const s = await page(), came = button('Delete')
    layOut(() => [[card(), ...CARD], [s.filter.b, 700, 20, 90, 36], [came.b, 700, card() ? 1400 : 58, 90, 36]])
    await at(740, 50); await later(310); await at(740, 50); await later(310); await at(740, 60)
    expect([s.filter.n(), came.n()]).toEqual([1, 0])
    await later(410); await at(740, 60); expect(came.n()).toBe(1)
  })
  it('a thing with a box: a label is its box', async () => {
    const s = await page(), label = make('label', 'Admin').b, box = make('input').b as HTMLInputElement
    box.type = 'checkbox'; box.id = 'made-box'; (label as HTMLLabelElement).htmlFor = 'made-box'
    lay(s, label, 0, () => [[box, 800, 20, 20, 20]])
    await at(740, 44); s.kept(); expect(box.checked).toBe(false)
    await at(810, 30); expect(box.checked).toBe(true)
  })
  /* by any part of it (the readers' find 6 and the plan's reader): two pieces of one thing */
  const day = () => { const mx = make('div').b; mx.className = 'mx'; mx.innerHTML = '<table><tbody><tr><td data-testid="cell-bane-2026-07-15"><span class="c">LL</span></td><td data-testid="cell-bane-2026-07-16"><span class="c">LL</span></td></tr></tbody></table>'; return mx }
  const parts: [string, () => { whole: Element; first: Element; then: Element; other: Element }][] = [
    ['an input’s square, then its name', () => { const w = make('div').b; w.setAttribute('role', 'button'); w.innerHTML = '<i></i><b>Brief</b>'; return { whole: w, first: w.children[0]!, then: w.children[1]!, other: button('Next').b } }],
    ['a day of the Leave War’s grid: its "LL", then its bare edge', () => { const [a, b] = day().querySelectorAll('td'); return { whole: a!, first: a!.firstElementChild!, then: a!, other: b! } }],
    ['…its bare edge, then its "LL"', () => { const [a, b] = day().querySelectorAll('td'); return { whole: a!, first: a!, then: a!.firstElementChild!, other: b!.firstElementChild! } }],
    ['an award in the OIL tracker', () => { const w = make('div').b, o = make('div').b; w.className = o.className = 'oil-e credit grant'; w.innerHTML = '<div>+1</div><div>Ferry</div>'; return { whole: w, first: w.children[0]!, then: w.children[1]!, other: o } }],
    ['a name in the OIL tracker', () => { const w = make('div').b, o = make('div').b; w.dataset.oilpick = o.dataset.oilpick = ''; w.innerHTML = '<span>Cinch</span><span>B</span>'; return { whole: w, first: w.children[0]!, then: w.children[1]!, other: o } }],
  ]
  it.each(parts)('by any part of it: %s', async (_n, build) => {
    const s = await page(), t = build(); let n = 0, m = 0
    t.whole.addEventListener('click', () => { n++ }); t.other.addEventListener('click', () => { m++ })
    const dy = () => (card() ? 0 : 4)
    layOut(() => [[card(), ...CARD], [t.first, 700, 20 + dy(), 20, 30], ...(t.then === t.whole ? [] : [[t.then, 730, 20 + dy(), 20, 30]] as Box[]), ...(t.first === t.whole ? [] : [[t.whole, 700, 20 + dy(), 90, 36]] as Box[]), [t.other, 800, 20, 90, 36], [s.relay.b, 0, 600, 100, 30]])
    /* (where the thing's bare ground is pressed first, its own box is the first part's) */
    if (t.first === t.whole) layOut(() => [[card(), ...CARD], [t.then, 730, 20 + dy(), 20, 30], [t.whole, 700, 20 + dy(), 90, 36], [t.other, 800, 20, 90, 36]])
    await at(705, 30); s.kept(); expect(n, 'the first').toBe(0)
    const x = t.then === t.whole ? 770 : 735
    expect(document.elementFromPoint(x, 30), 'premise').toBe(t.then)
    await at(x, 30); expect(n, 'the second').toBe(1)
    await at(830, 30); expect(m, 'the next one waits').toBe(0)
  })
  it('an award’s open editor is not one thing: its Reason box pressed beside the card spares neither "Save" nor "Delete"', async () => {
    const s = await page(), e = make('div').b; e.className = 'oil-e credit grant editing'
    const reason = make('input', '', e), save = button('Save', e), del = button('Delete', e)
    layOut(() => [[card(), ...CARD], [reason.b, 700, 20, 90, 30], [save.b, 800, 20, 60, 30], [del.b, 870, 20, 60, 30], [e, 690, 10, 260, 60]])
    await at(740, 30); s.kept()
    await at(830, 30); await at(900, 30); await at(695, 65); await at(900, 30); expect([save.n(), del.n()]).toEqual([0, 0])
    await at(740, 30); expect(reason.n(), 'the box itself').toBe(1)
  })
  it.each([['bare ground of a panel, then a button of that panel', 'button'], ['the Tracker’s bare chart, then an event on it', 'span']])('%s: held', async (_n, tag) => {
    const s = await page(), panel = make('div').b, inside = make(tag, 'Archive', panel)
    layOut(() => [[card(), ...CARD], [inside.b, 300, card() ? 1400 : 400, 600, 36], [panel, 280, 340, 700, 2000]])
    await at(500, 418); s.kept(); expect(document.elementFromPoint(500, 418), 'premise: it came there').toBe(inside.b)
    await at(500, 418); expect(inside.n()).toBe(0)
  })
  it('a cell that is no button', async () => {
    const s = await page(), cell = make('div'); lay(s, cell.b, 14)
    await at(740, 44, 'touch'); s.kept()
    await at(740, 44, 'touch'); expect(cell.n()).toBe(1)
  })
  it('drawn afresh it is another thing, and waits; its like from another row too', async () => {
    const s = await page(); lay(s, s.filter.b, 0)
    await at(740, 44); s.kept()
    s.filter.b.remove(); const again = button('Filter'); lay(s, again.b, 0)
    await at(740, 44); expect(again.n()).toBe(0)
    await later(410); await at(740, 44); expect(again.n()).toBe(1)
  })
  /* A PHONE HANDS A TAP'S CLICK to a control a few pixels off: bare ground tapped twice pressed the "Refuse" come up beside it (the scenario designers, 31 Dec 26) */
  it.each(['touch', 'pen'] as const)('the click a phone hands on to something else is not heard, come there or stood there (%s); its own is', async kind => {
    const s = await page(), panel = make('div').b, came = button('Refuse', panel), stood = button('Back', panel)
    let n = 0; panel.addEventListener('click', e => { if (e.target === panel) n++ })
    layOut(() => [[card(), ...CARD], [came.b, 300, card() ? 1400 : 424, 600, 36], [stood.b, 300, 372, 600, 36], [panel, 280, 340, 700, 2000]])
    await at(500, 416, kind); s.kept()
    await at(500, 416, kind, { handed: came.b }); await at(500, 416, kind, { handed: stood.b }); expect([came.n(), stood.n()]).toEqual([0, 0])
    await at(500, 416, kind); expect(n, 'the ground itself').toBe(1)
  })
  it.each(['mouse', 'touch'] as const)('a drag begun on it ends where he lets go (%s): the page hears the lift, never a press taken away', async kind => {
    const s = await page(); lay(s, s.filter.b, 0)
    await at(740, 44, kind); s.kept()
    const lifts = overheard('pointerup'), gone = overheard('pointercancel'), one = { id: idOf(kind), kind }
    await send('pointerdown', 740, 44, one); await later(100); await send('pointerup', 740, 300, one)
    expect([lifts.length, gone.length]).toEqual([1, 0])
  })
})

describe('fingers', () => {
  const TOUCH = { kind: 'touch' as const }
  /* A FINGER THAT SLIDES INTO A SCROLL is taken by the browser while it is still on the glass (the plan's Fable reader) */
  it.each([[700, 0], [1119, 0], [1130, 1]])('held at 0.15 s, taken for a scroll at 0.25 s, off the glass at 0.62 s: a tap at %i ms', async (when, heard) => {
    const s = await flooded(), one = { ...TOUCH, id: idOf('touch') }
    await at(500, 418, 'touch', { then: 150 }); s.kept()
    await send('pointerdown', 500, 418, one); await later(100); await send('pointercancel', 500, 418, one); await later(370); await offGlass()
    await later(when - 620); await at(500, 418, 'touch'); expect(s.suspend.n()).toBe(heard)
  })
  it.each([[700, 0], [1130, 1]])('…and where the press beside the card itself became the scroll: a tap at %i ms', async (when, heard) => {
    const s = await flooded(), one = { ...TOUCH, id: idOf('touch') }
    await send('pointerdown', 500, 418, one); s.kept(); await later(250); await send('pointercancel', 500, 418, one); await later(370); await offGlass()
    await later(when - 620); await at(500, 418, 'touch'); expect(s.suspend.n()).toBe(heard)
  })
  it.each([['both lifted together', 0], ['the second lifted first', 400]])('the first held down, a second put down 0.7 s later, %s, then a tap 0.09 s on: held', async (_n, between) => {
    const s = await flooded(), a = { ...TOUCH, id: idOf('touch') }, b = { ...TOUCH, id: idOf('touch'), primary: false }
    await send('pointerdown', 500, 418, a); s.kept(); await later(700)
    await send('pointerdown', 650, 300, b); await later(50); await send('pointerup', 650, 300, b); await later(between); await send('pointerup', 500, 418, a); await later(90)
    await at(500, 418, 'touch'); expect(s.suspend.n()).toBe(0)
    await later(410); await at(500, 418, 'touch'); expect(s.suspend.n()).toBe(1)
  })
  it('the second lifted last: the half second runs from its let-go', async () => {
    const s = await flooded(), a = { ...TOUCH, id: idOf('touch') }, b = { ...TOUCH, id: idOf('touch'), primary: false }
    await send('pointerdown', 500, 418, a); s.kept(); await later(50); await send('pointerdown', 650, 300, b); await later(50); await send('pointerup', 500, 418, a)
    await later(450); await send('pointerup', 650, 300, b); await later(90)
    await at(500, 418, 'touch'); expect(s.suspend.n()).toBe(0)
  })
  it('a second finger’s own click, wherever it falls, is not heard: held with its first, or heard only on the very thing', async () => {
    const s = await page(), a = { ...TOUCH, id: idOf('touch') }, b = { ...TOUCH, id: idOf('touch'), primary: false }
    await at(740, 38, 'touch'); s.kept()
    await send('pointerdown', 740, 38, a); await send('pointerdown', 500, 418, b); await later(60)
    await send('pointerup', 500, 418, b); await send('click', 500, 418, b); await send('pointerup', 740, 38, a)
    expect(s.suspend.n()).toBe(0)
  })
  /* A PINCH ON THE LEAVE WAR'S GRID (D1282): the hold that arms a selection lets go only where the grid hears the second finger */
  it('a second finger follows its first: the page hears it where the first was let on, and not where the first was held', async () => {
    const s = await page(), heard = overheard('pointerdown'), seconds = () => heard.filter(e => !e.isPrimary).length
    await at(740, 38, 'touch'); s.kept()
    const a = { ...TOUCH, id: idOf('touch') }, b = { ...TOUCH, primary: false }
    await send('pointerdown', 740, 38, a); await send('pointerdown', 500, 418, { ...b, id: idOf('touch') }); expect(seconds(), 'the first on the thing itself').toBe(1)
    await send('pointerup', 740, 38, a); await later(90)
    await send('pointerdown', 500, 418, { ...a, id: idOf('touch') }); await send('pointerdown', 740, 38, { ...b, id: idOf('touch') }); expect(seconds(), 'the first held').toBe(1)
  })
  it('a second finger beside its first, let on: what picks up at a press hears it taken away as it lifts, and nothing is moved', async () => {
    const s = await page(), grip = button('Move'); let up = false, moved = 0
    grip.b.addEventListener('pointerdown', () => { up = true })
    const end = (e: Event) => { if (up && e.type === 'pointerup') moved++; up = false }
    for (const t of ['pointerup', 'pointercancel']) { document.addEventListener(t, end); offs.push(() => document.removeEventListener(t, end)) }
    layOut(() => [[card(), ...CARD], [s.filter.b, 700, 20, 90, 36], [grip.b, 300, 400, 40, 36]])
    await at(740, 38, 'touch'); s.kept()
    const a = { ...TOUCH, id: idOf('touch') }, b = { ...TOUCH, id: idOf('touch'), primary: false }
    await send('pointerdown', 740, 38, a); await send('pointerdown', 310, 410, b); expect(up, 'premise: picked up').toBe(true)
    await later(100); await send('pointerup', 310, 520, b); expect([up, moved]).toEqual([false, 0])
  })
  /* A PINCH OF THE GRID presses nothing, so it zooms; its touch ends are eaten with the press they are of */
  it.each([['beside the card itself', false], ['inside the wait', true]])('two fingers put down %s, spread and lifted: the zoom is taken and the grid at rest', async (_n, waiting) => {
    const s = await page(), surface = make('div').b, grid = make('div', '', surface).b; let z = 1
    offs.push(wirePinch({ surface, target: () => grid, get: () => z, min: () => 0.34, apply: v => { z = v } }))
    if (waiting) { await at(500, 418, 'touch'); s.kept() }
    layOut(() => [[card(), ...CARD], [surface, 0, 340, 900, 400]])
    const a = { ...TOUCH, id: idOf('touch') }, b = { ...TOUCH, id: idOf('touch'), primary: false }
    const touch = (type: string, d: number) => act(async () => {
      const e = new Event(type, { bubbles: true, cancelable: true })
      Object.defineProperty(e, 'touches', { value: d ? [-d, d].map((v, i) => ({ identifier: i, clientX: 450 + v, clientY: 500, target: surface })) : [] })
      surface.dispatchEvent(e)
    })
    await send('pointerdown', 400, 500, a); await send('pointerdown', 500, 500, b); s.kept()
    await touch('touchmove', 50); await touch('touchmove', 75); expect(grid.style.transform, 'premise: stretched').not.toBe('')
    await send('pointerup', 375, 500, a); await send('pointerup', 525, 500, b); await touch('touchend', 0)
    expect([grid.style.transform, z > 1]).toEqual(['', true])
  })
  it('a greyed button tapped inside the wait is a press like any other', async () => {
    const s = await page(); (s.sort.b as HTMLButtonElement).disabled = true
    await at(500, 418, 'touch'); s.kept(); await later(300)
    await at(830, 38, 'touch'); await later(300); await at(500, 418, 'touch'); expect(s.suspend.n()).toBe(0)
  })
  /* A STALLED PHONE (the readers' find 3): a tap on the card not answered yet as the card goes */
  it('"Discard" tapped, its click late, a tap beside the card: the late click falls on what came, and presses nothing', async () => {
    const s = await page(), go = tid('discard-go')!, one = { ...TOUCH, id: idOf('touch') }
    layOut(() => [[card() ? go : s.suspend.b, 320, 270, 140, 36], [card(), ...CARD]])
    await send('pointerdown', 380, 288, one); await send('pointerup', 380, 288, one); await later(70)
    await at(60, 500, 'touch'); s.kept(); await later(600)
    await at(60, 500, 'touch')   // the next tap on the same bare ground ends the eating of the one before
    await send('click', 380, 288, one); expect(s.suspend.n()).toBe(0)
    await later(500); await at(380, 288, 'touch'); expect(s.suspend.n(), 'a tap of his own').toBe(1)
  })
})

describe('the question raised again inside the wait', () => {
  /* the page moves once, as the first card goes: Relay's name is still under his finger, "Suspend" just above it, the card under his name */
  const again = async () => {
    const s = await page(true); let moved = false
    layOut(() => { if (!card()) moved = true; const d = moved ? 14 : 0; return [[tid('discard-go'), 340, 520 + d, 120, 36], [card(), 300, 445 + d, 320, 120], [s.relay.b, 300, 400 + d, 600, 36], [s.suspend.b, 300, moved ? 370 : 1400, 600, 40]] })
    return s
  }
  it('five presses 90 ms apart, the last 18 pixels up on the "Suspend" the first one brought: held', async () => {
    const s = await again()
    await at(500, 418); s.kept()
    await at(500, 418); expect([s.relay.n(), !!card()], 'his own name, which asks again').toEqual([1, true])
    await at(500, 418); expect(!!card(), 'the asking press made again, eaten by the card').toBe(true)
    await at(500, 418); expect([s.relay.n(), !!card()], 'Keep editing again').toEqual([1, false])
    expect(document.elementFromPoint(500, 400), 'premise').toBe(s.suspend.b)
    await at(500, 400); expect(s.suspend.n()).toBe(0)
  })
  it('its "Discard", pressed inside the wait well away from his last press: held, and his words are kept; half a second on it is his', async () => {
    const s = await again()
    await at(440, 418); await at(440, 418); expect(!!card(), 'premise: it asks again').toBe(true)
    await later(200); await at(400, 545); expect([!!card(), s.answers], 'held').toEqual([true, [false]])
    await later(410); await at(400, 545); expect([!!card(), s.answers]).toEqual([false, [false, true]])
  })
  it('the raising press made again beside the card answers nothing, and starts no wait', async () => {
    const s = await page(true)
    await escape(); expect(card(), 'premise').toBeNull(); await later(600)
    layOut(() => [[card(), ...CARD], [s.relay.b, 300, 400, 600, 36], [s.suspend.b, 700, 20, 90, 36]])
    await at(500, 418); expect(!!card(), 'premise: his press asks').toBe(true)
    await at(500, 418); expect(!!card(), 'made again').toBe(true)
    await escape(); expect(card()).toBeNull()
    await at(740, 38); expect(s.suspend.n()).toBe(1)
  })
})

describe('left alone (D4941, D3292; the plan’s point 4)', () => {
  it('keys, typing and scrolling inside the wait', async () => {
    const s = await page(), box = s.form.querySelector('input')!
    await at(500, 418); s.kept()
    const heard = overheard('keydown')
    await act(async () => { box.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true })) })
    await act(async () => { s.suspend.b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })) })
    const wheel = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: 40 }); await act(async () => { s.suspend.b.dispatchEvent(wheel) })
    expect([heard.length, s.suspend.n(), wheel.defaultPrevented], 'a letter, Enter on a button, the wheel').toEqual([1, 1, false])
    await at(500, 418); expect(s.suspend.n(), 'and a key ends no wait').toBe(1)
  })
  it('Escape is Keep editing and starts no wait', async () => {
    const s = await page()
    await escape(); s.kept()
    await at(500, 418); expect(s.suspend.n()).toBe(1)
  })
  it('"Keep editing" itself: the second quick press is ignored, a third counts, as in the live app', async () => {
    const s = await page(), stay = tid('discard-stay')!
    layOut(() => [[card() ? stay : s.suspend.b, 480, 270, 130, 36], [card(), ...CARD]])
    await at(540, 288); s.kept()
    await at(540, 288); expect(s.suspend.n(), 'the second').toBe(0)
    await at(540, 288); expect(s.suspend.n(), 'the third').toBe(1)
  })
  it('a question standing in front of the card keeps its own press, and no wait follows', async () => {
    const s = await page(), front = make('div').b, yes = button('Yes', front); front.className = 'upconf-pop'
    layOut(() => [[card(), ...CARD], [front.isConnected ? yes.b : s.suspend.b, 300, 400, 600, 36]])
    await at(500, 418); s.kept(); expect(yes.n()).toBe(1)
    front.remove(); await at(500, 418); expect(s.suspend.n()).toBe(1)
  })
  it('every other question card: a quick second press is an ordinary one', async () => {
    const b = button('Delete'); let gone = 0
    const ask = render(<AskCard at={null} testid="ask" label="q" question="Delete Hex?" onCancel={() => { gone++; ask.rerender(<i />) }}><button type="button" className="abtn primary">Keep</button></AskCard>)
    layOut(() => [[tid('ask'), ...CARD], [b.b, 300, 400, 600, 36]])
    await at(500, 418); expect([gone, b.n()], 'the first only closes it').toEqual([1, 0])
    await at(500, 418); await at(700, 418); expect(b.n()).toBe(2)
  })
  /* THE INPUT WINDOW'S TWO QUESTIONS, whose Keep editing brings his form back the same way: no wait (D4941: he accepts that a quick second press may hit what came) */
  const mine = (t: string) => INPUTS.find((x: any) => x.title === t) as any
  const file = (who: string, title: string) => expect(commitInput(null, draftOf({ person: who, type: 'Duty', title, date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), [who])).toBe(true)
  it.each([
    ['"Close it and lose them?"', async () => { await press(tid('win-inputedit-x'), 'the ✕') }, 'inped-escask'],
    ['"Open the other input and lose them?"', async () => { await doing(() => setInpEdit(mine('Range'))) }, 'inped-swap'],
  ])('the Input window’s %s: his words stay, and the next press is an ordinary one at once', async (_n, raise, id) => {
    await app('saber')
    await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); file('ammo', 'Range'); file('rocky', 'Trip') })
    await doing(() => setInpEdit(mine('Trip'))); await typeIn('#inpEditRmk', 'mine')
    const other = button('Filter')
    await raise(); expect(tid(id), 'premise: the card stands').not.toBeNull()
    layOut(() => [[other.b, 700, 20, 90, 36]])
    await at(500, 418); expect([tid(id), INPEDIT === mine('Trip'), ($('#inpEditRmk') as HTMLInputElement).value], 'Keep editing').toEqual([null, true, 'mine'])
    await at(740, 38); expect(other.n()).toBe(1)
  })
})

/* ON THE REAL PAGE: Saber (142's master admin) has changed two boxes of Ranger's (142's member's) row, and presses another name */
describe('Admin → Users', () => {
  const on = () => accountById(ACCT.ranger)!.on, name = (pid: string) => $(`#accList .acc-row[data-person="${pid}"] .acc-tap`)
  const changed = async () => {
    await app('saber'); await goAdmin(); await press(name(PID.ranger))
    await typeIn('#accEdName', 'ranger.changed@mail'); await typeIn('#accEdRole', 'admin')
    expect([$('#accEdOnOff')?.textContent, on()], 'premise').toEqual(['Suspend', true])
  }
  it.each(KINDS)('quick presses beside the question suspend nobody, near or far; half a second on "Suspend" is his (%s)', async kind => {
    await changed(); await press(name(PID.hunter)); expect(card()).not.toBeNull(); await later(800)
    layOut(() => [[card(), 240, 525, 320, 122], [name(PID.hunter), 0, card() ? 0 : -800, innerWidth, innerHeight], [$('#accEdOnOff'), 0, card() ? 1400 : 0, innerWidth, innerHeight]])
    await at(350, 500, kind); expect(card()).toBeNull()
    for (const [x, y] of [[350, 500], [380, 500], [700, 120], [366, 516]] as const) { await at(x, y, kind); expect(on(), `at ${x}, ${y}`).toBe(true) }
    await later(410); await at(350, 500, kind); expect(on()).toBe(false)
  })
  /* the readers' find 2: the open Filter's own half second heard the held press first */
  it('the open Filter shut by a press just before: the presses beside the question are held all the same', async () => {
    await changed(); await press($('#accFilter')); expect($('#accFilterPanel')).not.toBeNull(); await later(800)
    let back = false
    const other = () => $('#accList .acc-row:not(.od-row-on) .acc-tap:not(:disabled)')
    layOut(() => [[card(), 240, 525, 320, 122], [$('#accFilterPanel'), 470, 225, 380, 340], [other(), 240, back ? -450 : 484, 530, 32], [$('#accEdOnOff'), 310, back ? 482 : 1432, 84, 36]])
    await at(350, 500); expect([$('#accFilterPanel'), card()], 'the Filter only').toEqual([null, null])
    await at(402, 500); expect(card(), 'premise: a name asks').not.toBeNull()
    await at(376, 500); expect(card(), 'Keep editing').toBeNull(); back = true
    await at(360, 500, 'mouse', { held: 650 }); expect(on(), 'a press held down').toBe(true)
    await at(360, 500); expect(on(), '90 ms after its let-go').toBe(true)
  })
})
