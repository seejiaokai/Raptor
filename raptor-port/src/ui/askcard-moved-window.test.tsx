// @vitest-environment jsdom
/* A window that is moved by a transform carries the question hung in it along, and cuts it off. Its title still held by the mouse as Escape raises the question, or
   held by a second finger while one rests on the question, goes on moving that window: where do the two answers stand once it is let go?
   jsdom lays nothing out, so the screen is laid out by hand: a fixed card inside the window is measured from the window's own corner, as a browser does for a box
   inside a transformed one. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AskCard, resetAnswerTwin } from './AskCard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const real = Element.prototype.getBoundingClientRect
const was = { w: window.innerWidth, h: window.innerHeight }
const box = (left: number, top: number, width: number, height: number) => new DOMRect(left, top, width, height)
const size = (w: number, h: number) => { for (const [k, value] of [['innerWidth', w], ['innerHeight', h]] as const) Object.defineProperty(window, k, { value, configurable: true }) }
const tid = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!
const W = 544, H = 320, CARD_H = 130
let host: HTMLDivElement, root: Root, at = { x: 24, y: 200 }

beforeEach(() => {
  at = { x: 24, y: 200 }; size(600, 800)
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  Element.prototype.getBoundingClientRect = function (this: HTMLElement) {
    const id = this.dataset?.testid
    if (id === 'sheet') return box(at.x, at.y, W, H)
    if (id === 'head') return box(at.x, at.y, W, 44)
    if (id === 'cross') return box(at.x + W - 50, at.y + 4, 40, 40)
    if (id === 'ask') {
      const inside = !!this.closest('[data-testid="sheet"]'), l = parseFloat(this.style.left) || 0, t = parseFloat(this.style.top) || 0
      return box(l + (inside ? at.x : 0), t + (inside ? at.y : 0), 320, CARD_H)
    }
    return real.call(this)
  }
})
afterEach(async () => { await act(async () => { root.unmount() }); resetAnswerTwin(); host.remove(); Element.prototype.getBoundingClientRect = real; size(was.w, was.h) })

const page = (card: boolean) => (
  <div id="page-leavewar">
    <div className="bidsheet" data-testid="sheet" data-stand-in="" style={{ transform: 'translateX(0px)', overflowY: 'auto' }}>
      <div className="bidsheet-hd" data-testid="head">New counter<button type="button" data-testid="cross">x</button></div>
      {card && <AskCard at={tid('cross')} onCancel={() => {}} portal stays testid="ask" label="q" question="Discard what you typed?" sub="New counter">
        <button type="button" className="abtn danger">Discard</button><button type="button" className="abtn primary">Keep editing</button></AskCard>}
    </div>
  </div>)
const draw = (card: boolean) => act(async () => { root.render(page(card)) })
async function send(type: string, el: Element, x: number, y: number, o: PointerEventInit = {}) {
  await act(async () => { el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: x, clientY: y, ...o })) })
}
/* the window's own drag, as leavewar/ui/Sheet.tsx has it: its place follows the pointer, 48 of its title left on the screen */
const follow = (x: number, y: number) => { at = { x: 24 + x - 100, y: Math.min(200 + y - 210, 800 - 48) } }
const inSight = () => { const r = tid('ask').getBoundingClientRect(); return [r.top >= 0, r.bottom <= 800, r.left >= 0, r.right <= 600] }
const settled = () => act(async () => { await new Promise(r => setTimeout(r, 60)) })

describe('the window the question hangs in, moved while the question stands', () => {
  /* (drawn here by hand: in the app no question comes up while its title is held, D4980) */
  it('its title held by the mouse since before the question, then dragged to the foot and let go: both answers are still on the screen', async () => {
    await draw(false); Object.defineProperty(tid('sheet'), 'clientHeight', { value: H, configurable: true })
    await send('pointerdown', tid('head'), 100, 210)
    await draw(true)
    expect([inSight(), tid('sheet').contains(tid('ask'))], 'premise: whole, in its window').toEqual([[true, true, true, true], true])
    follow(100, 780); await send('pointermove', tid('head'), 100, 780)
    await send('pointerup', tid('head'), 100, 780); await settled()
    expect(inSight(), `the card stands at ${JSON.stringify(tid('ask').getBoundingClientRect())} on a screen 600 by 800`).toEqual([true, true, true, true])
  })
  it.each(['pointerup', 'pointercancel'])('one finger resting on the question, a second dragging the title to the foot, ended by a %s: both answers are still on the screen', async ends => {
    await draw(false); Object.defineProperty(tid('sheet'), 'clientHeight', { value: H, configurable: true })
    await draw(true); expect(inSight(), 'premise').toEqual([true, true, true, true])
    const one = { pointerId: 7, pointerType: 'touch' }, two = { pointerId: 8, pointerType: 'touch', isPrimary: false }
    await send('pointerdown', tid('ask').querySelector('.askcard-q')!, 300, 290, one)
    await send('pointerdown', tid('head'), 100, 210, two)
    follow(100, 780); await send('pointermove', tid('head'), 100, 780, two)
    await send(ends, tid('head'), 100, 780, two)
    await send('pointerup', tid('ask').querySelector('.askcard-q')!, 300, 290, one); await settled()
    expect(inSight(), `the card stands at ${JSON.stringify(tid('ask').getBoundingClientRect())} on a screen 600 by 800`).toEqual([true, true, true, true])
  })
})
