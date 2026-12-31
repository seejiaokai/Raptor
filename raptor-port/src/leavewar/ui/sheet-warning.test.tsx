// @vitest-environment jsdom
/* A LEAVE WAR WINDOW NEVER COVERS "NOT SAVED" OR ITS RETRY (his D4437, 23 Dec 26): the rule of every window that can be dragged
   (ui/floatwin.ts belowWarning), for the war's own, which is moved by an offset and stands on the screen's foot. jsdom lays nothing out: the
   panel's rect is worked out from its offsets and height as bidpicker.css gives them. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Sheet } from './Sheet'

const realRect = Element.prototype.getBoundingClientRect
let natural = 700, sizes: Array<{ cb: () => void; on: Set<Element> }> = []
const num = (n: HTMLElement, v: string) => parseFloat(n.style.getPropertyValue(v)) || 0
const rect = (top: number, height: number) => ({ left: 0, top, x: 0, y: top, width: 390, height, right: 390, bottom: top + height, toJSON() {} }) as DOMRect
beforeEach(() => {
  natural = 700; sizes = []
  vi.stubGlobal('innerHeight', 800)
  vi.stubGlobal('requestAnimationFrame', (f: () => void) => { f(); return 0 })
  vi.stubGlobal('ResizeObserver', class { me: { cb: () => void; on: Set<Element> }; constructor(cb: () => void) { sizes.push(this.me = { cb, on: new Set() }) } observe(e: Element) { this.me.on.add(e) } unobserve(e: Element) { this.me.on.delete(e) } disconnect() { this.me.on.clear() } })
  Element.prototype.getBoundingClientRect = function (this: HTMLElement) {
    if (this.matches?.('[data-band]')) return rect(58, 36)
    if (!this.matches?.('.bidsheet')) return realRect.call(this)
    const h = parseFloat(this.style.height) || natural   // a height written on it is its height, whatever it holds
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
/* as the browser tells it: whoever watches the window, when the window itself changes its size; whoever watches its parts, when they do — a window given a
   height does not change with what it holds */
const tell = (who: (e: Element) => boolean) => act(() => { for (const s of [...sizes]) if ([...s.on].some(who)) s.cb() })
const resized = () => tell(e => e.matches('.bidsheet')), partsResized = () => { const was = tall(); tell(e => !e.matches('.bidsheet')); if (tall() !== was) resized() }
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
it('held short, and then less in it: as tall as what it holds, its foot where it was — moved by him or not; more in it again, no taller than it was held', () => {
  for (const by of [0, 50]) {
    natural = 728; show(); comes(); if (by) drag(by)
    const foot = 786 + by
    expect([tall(), top() + tall()], `held, moved ${by}`).toEqual([684, foot])
    natural = 300; partsResized()
    expect([tall(), top() + tall()], `less in it, moved ${by}`).toEqual([300, foot])
    natural = 728; if (s().style.height) partsResized(); else resized()
    expect([tall(), top() + tall()], `more again, moved ${by}`).toEqual([684, foot])
    goes(); expect(tall()).toBe(728); cleanup()
  }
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
