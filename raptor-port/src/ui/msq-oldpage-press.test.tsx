// @vitest-environment jsdom
/* A PRESS ON THE WEEK OF THE SQUADRON HE HAS LEFT (a walker's find on [INTIME-GLUED-TIME], 23 Dec 26; his D2243 Q7: never saved
   into the new squadron, never dropped without a word). Saber, 142's master admin, is 149's from Thu 16 Jul. At midnight a
   line of 142's Monday stands half typed on Edit Schedule: the box holds the redraw, so 142's Monday is still on screen
   while the schedule in view is 149's. A button there named only a day and a place, and acted on 149's Monday: a line
   deleted, one added, a note made public, the day published. Now the press leaves the box, the week is drawn again, and
   nothing else is done. */
import { useMsqWorld, signInAs, pastMidnight, PID, on, mem } from '../test-support/msq-world'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from 'vitest'
import { App } from './App'
import { DAYS } from '../engine/data'
import { SCHED, signOf } from '../engine/publish'
import { UNIT } from '../engine/unitview'
import { HOOKS } from '../engine/hooks'
import { unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { SBDAY, setPage } from '../state/view'
import { openScheduler } from './board'
import { applyDrop, setDrag, DRAG } from './drag'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* the built-in week is put back before the world boots each test (the last one's own press takes a line of it) */
const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0)) })
useMsqWorld()

const REFUSED = 'This change could not be saved.'
const editable = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
let host: HTMLDivElement, root: Root
const $ = (sel: string) => { const el = document.querySelector<HTMLElement>(sel); expect(el, sel).toBeTruthy(); return el! }
const wait = (ms = 20) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
const said = () => (HOOKS.toast as any).mock.calls.map((c: any[]) => String(c[0]))
const now = () => JSON.stringify([DAYS, SCHED.dayOK, SCHED.als, SCHED.pending])
const LINE = '#eWeek [data-itline="0|0|0"]', TYPED = 'VL IN TIME 0930<br>RU IN TIME'
const SIGNED = { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }
const point = (el: Element, name: string, button = 0) => el.dispatchEvent(new MouseEvent(name, { bubbles: true, cancelable: true, button, clientX: 400, clientY: 300 }))

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    const at = (this as HTMLElement).closest('[contenteditable]')
    return !!at && at.getAttribute('contenteditable') !== 'false'
  } })
  document.elementFromPoint = () => null
})
afterAll(() => {
  delete (document as any).elementFromPoint
  if (editable) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editable); else delete (HTMLElement.prototype as any).isContentEditable
})
beforeEach(async () => {
  /* his two squadrons as they are saved: another master admin moved him (nobody moves himself), and a master admin still edits after it */
  const home = (id: string, unit: string, from: string) => { mem[`sqn142_home:${id}`] = JSON.stringify({ id, pid: PID.saber, unit, from }) }
  on(15, 23, 57); home('h1', 'u142', '2026-07-15'); home('h2', 'u149', '2026-07-16')
  unitsLoad(); signInAs('saber')
  setPage('editsched'); host = document.body.appendChild(document.createElement('div')); root = createRoot(host)
  await act(async () => { root.render(<App />) }); await wait()
  await act(async () => { DAYS[0].waves.forEach((w: any) => { w.intimes = ['06:00 IN TIME'] }); Object.assign(signOf(0), SIGNED); notify() }); await wait()
  expect(UNIT).toBe('u142')
})
afterEach(async () => { await act(async () => { root.unmount() }); host.remove() })

/* 142's Monday with the caret in its first line, half typed or untouched; then midnight. Both Mondays are signed, so
   Publish would go through on either */
const acrossMidnight = async (html: string | null, box = LINE) => {
  const el = $(box); await act(async () => { el.focus(); if (html != null) { el.innerHTML = html; el.dispatchEvent(new Event('input', { bubbles: true })) } })
  await act(async () => { pastMidnight() }); await wait()
  expect(UNIT).toBe('u149'); DAYS[0].waves.forEach((w: any) => { w.intimes = ['06:40 IN TIME'] }); Object.assign(signOf(0), SIGNED)
  return { el, was: now() }
}
/* the box is left, 149's own Monday stands there, and nothing was written on it */
const drawnAgain = async (was: string) => {
  await wait()
  expect(now(), 'nothing done to 149\'s week').toBe(was)
  expect($(LINE).textContent, '149\'s own line is on screen').toBe((DAYS[0].waves[0] as any).intimes[0])
  expect(document.activeElement).toBe(document.body)
}

const PRESSES: [string, string][] = [['a line\'s ✕', '#eWeek [data-itdel="0|0|0"]'], ['+ In-time', '#eWeek [data-itadd="0|0"]'],
  ['Make public', '#eWeek [data-notepub]'], ['Publish day', '#eWeek [data-beak="0"]'], ['a seat', '#eWeek .seat[data-slot^="0.0.0.0"]']]
for (const [name, sel] of PRESSES) for (const typed of [TYPED, null])
  it(`${name} of 142's Monday pressed after midnight, ${typed ? 'a line half typed' : 'nothing typed'}: 149's Monday is not touched`, async () => {
    const b = $(sel), { el, was } = await acrossMidnight(typed)
    expect(b.isConnected && document.activeElement === el, 'the old week still stands, the caret in it').toBe(true)
    await act(async () => { point(b, 'pointerdown'); if (point(b, 'mousedown')) el.blur() }); await act(async () => { b.click() })
    await drawnAgain(was); expect(said()).toEqual(typed ? [REFUSED] : [])
  })

it('a finger\'s tap, the caret kept in the box: the same; the next press is 149\'s own', async () => {
  const b = $('#eWeek [data-itdel="0|0|0"]'), { was } = await acrossMidnight(TYPED)
  await act(async () => { b.click() }); await drawnAgain(was)
  const n = (DAYS[0].waves[0] as any).intimes.length
  await act(async () => { $('#eWeek [data-itdel="0|0|0"]').click() }); expect((DAYS[0].waves[0] as any).intimes.length).toBe(n - 1)
})
it('the right button on a seat: its press takes the caret out and the week is drawn again before its menu is asked for; nobody is taken off', async () => {
  const seat = '#eWeek .seat[data-slot="0.0.0.0.p"]', b = $(seat), { el, was } = await acrossMidnight(TYPED)
  await act(async () => { point(b, 'pointerdown', 2); point(b, 'mousedown', 2); el.blur() }); await wait()
  await act(async () => { point($(seat), 'contextmenu', 2) }); await drawnAgain(was)
})
it('a crew member dropped on it is placed nowhere', async () => {
  const seat = $('#eWeek .seat[data-slot="0.0.0.0.p"]'), { was } = await acrossMidnight(TYPED)
  await act(async () => { setDrag({ id: 'bane' } as any); applyDrop(seat, 400, 300) }); await drawnAgain(was)
})
it('another box of it, come to after midnight, is refused as the first was; so is a press from there', async () => {
  const { was } = await acrossMidnight(null), other = $('#eWeek [data-itline="0|1|0"]'), b = $('#eWeek [data-itdel="0|1|0"]')
  await act(async () => { other.focus(); other.innerHTML = '1111 IN TIME' }); await act(async () => { b.click() })
  await drawnAgain(was); expect(said()).toEqual([REFUSED])
})
it.each([['and back', true], ['the box left before he is back', false]])('another window looked at after midnight, %s: a press is still no press', async (_n, back) => {
  const b = $('#eWeek [data-itadd="0|0"]'), { el, was } = await acrossMidnight(TYPED)
  await act(async () => { el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); if (back) el.dispatchEvent(new FocusEvent('focusin', { bubbles: true })) })
  await act(async () => { b.click() }); await drawnAgain(was)
})
it('a mouse press on another box of it: the week is drawn again before the caret arrives there', async () => {
  const { el, was } = await acrossMidnight(TYPED), other = $('#eWeek [data-txt="ff:0.0.0.msn"]')
  await act(async () => { point(other, 'pointerdown'); el.blur() }); await drawnAgain(was); expect(other.isConnected).toBe(false)
})
it('a puck of it cannot be picked up', async () => {
  const puck = $('#eWeek .seat[data-slot="0.0.0.0.p"]').closest('[data-drag]')!, { el, was } = await acrossMidnight(TYPED); expect(puck).toBeTruthy()
  const move = (at: Element, name: string, clientX: number) => at.dispatchEvent(Object.assign(new MouseEvent(name, { bubbles: true, cancelable: true, clientX, clientY: 300 }), { isPrimary: true, pointerId: 1, pointerType: 'mouse' }))
  await act(async () => { setDrag(null); move(puck, 'pointerdown', 400); el.blur() }); await act(async () => { move(document.body, 'pointermove', 460) })
  expect(DRAG).toBeNull(); await act(async () => { move(document.body, 'pointerup', 460) }); await drawnAgain(was)
})
/* a browser drops the caret of a box that is hidden without a word, so nothing told the week to draw itself */
it('the old week left standing with no caret in it: the press draws it again', async () => {
  const b = $('#eWeek [data-itdel="0|0|0"]'), { el, was } = await acrossMidnight(TYPED), hush = (e: Event) => e.stopImmediatePropagation()
  window.addEventListener('focusout', hush, true); el.blur(); window.removeEventListener('focusout', hush, true)
  expect(b.isConnected).toBe(true); await act(async () => { b.click() }); await drawnAgain(was)
})
it('a press in his own box leaves him there', async () => {
  const { el, was } = await acrossMidnight(TYPED); await act(async () => { point(el, 'pointerdown'); el.click() })
  expect([document.activeElement, el.innerHTML, now()]).toEqual([el, TYPED, was])
})
it('the Scheduler Board closes at midnight, its line half typed, and the week behind it is 149\'s', async () => {
  await act(async () => { openScheduler(0); notify() }); await wait()
  const { was } = await acrossMidnight(TYPED, '#sbBoard [data-itline="0|0|0"]')
  expect(SBDAY).toBeNull(); expect($('#schedBoard').hidden).toBe(true)
  await act(async () => { (document.activeElement as HTMLElement | null)?.blur() }); await drawnAgain(was); expect(said()).toEqual([REFUSED])
})
