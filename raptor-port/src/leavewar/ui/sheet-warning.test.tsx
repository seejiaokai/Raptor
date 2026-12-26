// @vitest-environment jsdom
/* A LEAVE WAR WINDOW NEVER COVERS "NOT SAVED" OR ITS RETRY (his D4437, 23 Dec 26): the rule of every window that can be dragged
   (ui/floatwin.ts belowWarning), for the war's own, which is moved by an offset and stands on the screen's foot. jsdom lays nothing out: the
   panel's rect is worked out from its offsets and height as bidpicker.css gives them. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Sheet } from './Sheet'

const realRect = Element.prototype.getBoundingClientRect
let natural = 700, sizes: Array<() => void> = []
const num = (n: HTMLElement, v: string) => parseFloat(n.style.getPropertyValue(v)) || 0
const rect = (top: number, height: number) => ({ left: 0, top, x: 0, y: top, width: 390, height, right: 390, bottom: top + height, toJSON() {} }) as DOMRect
beforeEach(() => {
  natural = 700; sizes = []
  vi.stubGlobal('innerHeight', 800)
  vi.stubGlobal('requestAnimationFrame', (f: () => void) => { f(); return 0 })
  vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { sizes.push(cb) } observe() {} unobserve() {} disconnect() {} })
  Element.prototype.getBoundingClientRect = function (this: HTMLElement) {
    if (this.matches?.('[data-band]')) return rect(58, 36)
    if (!this.matches?.('.bidsheet')) return realRect.call(this)
    const h = Math.min(natural, parseFloat(this.style.height) || Infinity)
    return rect(800 - 14 - h + num(this, '--lw-dy') + num(this, '--lw-warn'), h)
  }
})
afterEach(() => { cleanup(); document.querySelectorAll('[data-page]').forEach(n => n.remove()); Element.prototype.getBoundingClientRect = realRect; vi.unstubAllGlobals() })
const say = () => act(() => { window.dispatchEvent(Object.assign(new Event('resize'), { saveBand: true })) })
const comes = () => {
  const html = '<div class="topbar"><span class="savestat failed" data-band><button>Retry</button></span></div>'
  document.body.appendChild(Object.assign(document.createElement('div'), { innerHTML: html })).setAttribute('data-page', ''); say()
}
const goes = () => { document.querySelectorAll('[data-page]').forEach(n => n.remove()); say() }
const resized = () => act(() => { for (const f of [...sizes]) f() })
const show = (more = {}) => render(<Sheet testid="s" label="S" onClose={() => {}} {...more}><div className="bidsheet-hd" data-testid="hd">S</div></Sheet>)
const s = () => screen.getByTestId('s'), top = () => s().getBoundingClientRect().top, tall = () => s().getBoundingClientRect().height
const drag = (by: number) => {
  const hd = screen.getByTestId('hd')
  fireEvent.pointerDown(hd, { clientX: 100, clientY: 200, pointerId: 1 })
  fireEvent.pointerMove(hd, { clientX: 100, clientY: 200 + by, pointerId: 1 })
  fireEvent.pointerUp(hd, { clientX: 100, clientY: 200 + by, pointerId: 1 })
}

it('moved up over where the warning comes: down below it, and back where he had it, each time', () => {
  natural = 300; show(); drag(-460)
  expect(top()).toBe(26)
  comes(); expect(top()).toBe(102); expect(tall()).toBe(300)
  goes(); expect(top()).toBe(26)
  comes(); expect(top(), 'a second time').toBe(102)
  goes(); expect(top()).toBe(26)
})
it('not over it: it does not move', () => {
  natural = 300; show(); comes(); expect(top()).toBe(486)
  goes(); expect(top()).toBe(486)
})
it('as tall as the screen allows and never moved: held shorter, its foot where it was, its size back after', () => {
  natural = 728; show(); expect(top()).toBe(58)
  comes(); expect(top()).toBe(102); expect(tall()).toBe(684); expect(top() + tall()).toBe(786)
  goes(); expect(top()).toBe(58); expect(tall()).toBe(728)
})
it('moved while the warning is up: it stays where he put it', () => {
  natural = 300; show(); drag(-460); comes(); expect(top()).toBe(102)
  drag(100); expect(top()).toBe(202)
  goes(); expect(top()).toBe(202)
})
it('…held short: as short until the warning goes, then its own size, its title where he put it', () => {
  natural = 728; show(); comes(); drag(50)
  expect(top()).toBe(152); expect(tall()).toBe(684)
  goes(); expect(top()).toBe(152); expect(tall()).toBe(728)
})
it('dragged up against the warning it stops there; only pressed, it is not moved', () => {
  natural = 300; show(); drag(-460); comes(); expect(top()).toBe(102)
  drag(0); goes(); expect(top(), 'only pressed: back').toBe(26)
  comes(); drag(-300); expect(top()).toBe(94)
  goes(); expect(top()).toBe(94)
})
it('opened with the warning up, or grown over it: below it', () => {
  comes(); show(); resized()
  expect(top()).toBe(102)
  goes(); expect(top()).toBe(86)
  natural = 300; comes(); expect(top()).toBe(486)
  natural = 728; resized()
  expect(top()).toBe(102)
})
it('a window that fills the screen cannot be dragged and is not moved', () => {
  natural = 786; show({ full: true }); comes()
  expect(s().style.getPropertyValue('--lw-warn')).toBe(''); expect(s().style.height).toBe('')
})
