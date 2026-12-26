// @vitest-environment jsdom
/* A MOVABLE WINDOW NEVER COVERS "NOT SAVED" OR ITS RETRY (his D4437, 23 Dec 26; ui/floatwin.ts belowWarning, warningBand). A failed save's
   warning that a window stands over moves the window down to just below it, moved by him or not; when it goes the window is back where he had
   it, unless he has moved it since; his size is kept. jsdom lays nothing out, so a window's rect is worked out here from its own inline place
   and size, as the stylesheets would; the real thing is asked of a browser in e2e/save-note.spec.ts. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { belowWarning, useFloatWin, type FloatBox } from './floatwin'
import { FloatWin } from './FloatWindow'
import { _resetFloatWins, setWinBox, winBox } from './winorder'

describe('where it stands, worked out', () => {
  const band = { top: 58, bottom: 94 }
  it('over the warning: 8 below it', () => {
    expect(belowWarning(20, 300, band)).toBe(102)
    expect(belowWarning(93, 300, band)).toBe(102)
  })
  it('not over it: left alone (below it, touching its foot, or wholly above it)', () => {
    expect(belowWarning(94, 300, band)).toBeNull()
    expect(belowWarning(300, 300, band)).toBeNull()
    expect(belowWarning(0, 58, band)).toBeNull()
    expect(belowWarning(0, 59, band)).toBe(102)
  })
  it('no warning up: left alone', () => { expect(belowWarning(0, 300, null)).toBeNull() })
})

/* ---- the page: the warning's band, and a window's box as the stylesheet and its own style give it ---- */
const realRect = Element.prototype.getBoundingClientRect
let css = { top: 96, height: 560, centred: false }
let sizes: Array<() => void> = []
const px = (v: string) => (v ? parseFloat(v) : NaN)
const rect = (left: number, top: number, width: number, height: number) => ({ left, top, x: left, y: top, width, height, right: left + width, bottom: top + height, toJSON() {} }) as DOMRect
beforeEach(() => {
  css = { top: 96, height: 560, centred: false }; sizes = []
  vi.stubGlobal('innerWidth', 1366); vi.stubGlobal('innerHeight', 768)
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q === '(max-width:620px)' && innerWidth <= 620, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { sizes.push(cb) } observe() {} unobserve() {} disconnect() {} })
  Element.prototype.getBoundingClientRect = function (this: HTMLElement) {
    if (this.matches?.('[data-band]')) return rect(0, 58, innerWidth, 36)
    if (!this.matches?.('.floatwin, .listwin')) return realRect.call(this)
    const cap = px(this.style.maxHeight), top = px(this.style.top)
    const h = Math.min(px(this.style.height) || css.height, Number.isNaN(cap) ? Infinity : cap)
    return rect(px(this.style.left) || 0, Number.isNaN(top) ? (css.centred ? (innerHeight - h) / 2 : css.top) : top, px(this.style.width) || 380, h)
  }
})
afterEach(() => {
  cleanup(); document.querySelectorAll('[data-page]').forEach(n => n.remove())
  Element.prototype.getBoundingClientRect = realRect; vi.unstubAllGlobals(); _resetFloatWins(); BOX = null
})
const FAILED = '<div class="topbar"><span class="savestat failed" data-band><button>Retry</button></span></div>'
/* it comes and goes as the app says it: the band, then the one marked resize (ui/Shell.tsx) */
const say = () => act(() => { window.dispatchEvent(Object.assign(new Event('resize'), { saveBand: true })) })
const comes = (html = FAILED) => { document.body.appendChild(Object.assign(document.createElement('div'), { innerHTML: html })).setAttribute('data-page', ''); say() }
const goes = () => { document.querySelectorAll('[data-page]').forEach(n => n.remove()); say() }
const resized = () => act(() => { for (const f of [...sizes]) f() })

/* a window whose SIZE is his too (the changes window, ALL AVAIL): the shared body with a box of its own */
let BOX: FloatBox | null = null
function List() {
  const [n, setN] = useState(0)
  const { el, onBarDown, onBarMove, onBarUp } = useFloatWin({ open: true, getBox: () => BOX, setBox: b => { BOX = b }, deps: [] })
  return <div><button data-testid="redraw" onClick={() => setN(n + 1)}>{n}</button>
    <div className="listwin" data-testid="list" ref={el}><div data-testid="bar" onPointerDown={onBarDown} onPointerMove={onBarMove} onPointerUp={onBarUp} /></div></div>
}
const list = () => screen.getByTestId('list'), at = () => px(list().style.top), tall = () => list().getBoundingClientRect().height
const his = (y: number, h = 400): FloatBox => ({ x: 40, y, w: 380, h, phone: false, moved: true })
const down = () => fireEvent.pointerDown(screen.getByTestId('bar'), { clientX: 60, clientY: at() + 10, pointerId: 1 })
const to = (y: number, x = 60) => fireEvent.pointerMove(screen.getByTestId('bar'), { clientX: x, clientY: y + 10, pointerId: 1 })
const up = () => fireEvent.pointerUp(screen.getByTestId('bar'), { pointerId: 1 })

describe('a window he has moved and sized', () => {
  it('at the top of the screen: down below the warning, and back where he had it when the warning goes', () => {
    BOX = his(20); render(<List />)
    expect(at()).toBe(20)
    comes()
    expect(at(), 'just below the warning').toBe(102); expect(tall(), 'his size').toBe(400)
    expect(BOX, 'where he had it is not forgotten').toEqual(his(20))
    fireEvent.click(screen.getByTestId('redraw'))
    expect(at(), 'the page drawn again behind it').toBe(102)
    goes()
    expect(at(), 'back').toBe(20); expect(tall()).toBe(400)
  })
  it('the warning coming a second time moves it a second time', () => {
    BOX = his(20); render(<List />)
    comes(); expect(at()).toBe(102)
    goes(); expect(at()).toBe(20)
    comes(); expect(at()).toBe(102)
    goes(); expect(at()).toBe(20)
  })
  it.each([94, 300])('not over the warning (its top at %i): it does not move, nor change its size', y => {
    BOX = his(y, 600); render(<List />)
    comes(); expect(at()).toBe(y); expect(tall()).toBe(600)
    goes(); expect(at()).toBe(y); expect(tall()).toBe(600)
  })
  it('dragged while the warning is up: it stays where he put it, and never over the warning', () => {
    BOX = his(20); render(<List />); comes()
    expect(at()).toBe(102)
    down(); to(300); up()
    expect(at()).toBe(300)
    goes(); expect(at(), 'moved since: his new place').toBe(300)
    comes(); down(); to(-50); up()
    expect(at(), 'it stops under the warning').toBe(94)
    goes(); expect(at()).toBe(94)
  })
  it('moved sideways only is moved too; a press on the bar, or a wander under 3px, is not', () => {
    BOX = his(20); render(<List />); comes()
    expect(at()).toBe(102)
    down(); to(103, 61); up()
    goes(); expect(at(), 'only pressed: back').toBe(20)
    comes(); down(); to(102, 160); up()
    goes(); expect(at(), 'moved').toBe(102)
  })
  it('the warning comes while he holds the bar: let go over it, the window stands below it', () => {
    BOX = his(200); render(<List />)
    down(); to(10); comes(); up()
    expect(at()).toBe(102)
    goes(); expect(at()).toBe(10)
  })
  it('too tall to move down: held shorter, its foot on the screen, his size back after and never recorded over', () => {
    BOX = his(10, 740); render(<List />); comes()
    expect(at()).toBe(102); expect(tall()).toBe(654)
    resized(); expect(BOX, 'the held height is not his').toEqual(his(10, 740))
    goes(); expect(at()).toBe(10); expect(tall()).toBe(740)
  })
  it('…and moved while held short: as short until the warning goes, then his size, where he put it', () => {
    BOX = his(10, 740); render(<List />); comes()
    down(); to(150); up(); resized()
    expect(at()).toBe(150); expect(tall()).toBe(654); expect(BOX!.h).toBe(740)
    goes(); expect(at()).toBe(150); expect(tall()).toBe(740)
  })
  it('its corner pulled while it stands lower: the size is the new one, the place still his', () => {
    BOX = his(20); render(<List />); comes()
    list().style.width = '500px'; list().style.height = '450px'; resized()
    expect(BOX).toEqual({ ...his(20, 450), w: 500 })
    goes(); expect(at()).toBe(20); expect(tall()).toBe(450)
  })
  it('…wider while held short: only its width is new', () => {
    BOX = his(10, 740); render(<List />); comes()
    list().style.width = '500px'; resized()
    expect(BOX).toEqual({ ...his(10, 740), w: 500 })
  })
  it('opened, or put back at his old place, with the warning already up: below it, and at his place when it goes', () => {
    BOX = his(20); comes(); render(<List />)
    expect(at()).toBe(102)
    goes(); expect(at()).toBe(20)
  })
  it('under a full-screen page\'s own bar the same', () => {
    BOX = his(20); render(<List />); comes('<div class="saveband" data-band><button>Retry</button></div>')
    expect(at()).toBe(102)
  })
  it('"Not kept", which has no Retry, was not asked about: the window keeps its place', () => {
    BOX = his(20); render(<List />)
    comes('<div class="topbar"><span class="savestat nokeep" data-band></span></div>'); expect(at()).toBe(20)
    goes(); comes('<div class="saveband" data-band></div>'); expect(at()).toBe(20)
  })
  it('a warning on a page he is not on moves nothing', () => {
    BOX = his(20); render(<List />); comes('<section class="page"><div class="saveband" data-band><button>Retry</button></div></section>')
    expect(at()).toBe(20)
  })
})

describe('a window of the shell', () => {
  const show = (rests = false) => render(<FloatWin id="w" title="W" testid="w" rests={rests} tallFirst={rests} onClose={() => {}}>x</FloatWin>)
  const w = () => screen.getByTestId('w'), top = () => w().getBoundingClientRect().top, foot = () => w().getBoundingClientRect().bottom
  const phone = (own: typeof css) => { vi.stubGlobal('innerWidth', 390); vi.stubGlobal('innerHeight', 844); css = own }
  it('closed and opened again with the warning up, its remembered place is still the one he chose', () => {
    setWinBox('w', his(20)); comes(); const r = show()
    expect(top()).toBe(102)
    r.unmount(); expect(winBox('w')).toEqual(his(20)); show()
    expect(top()).toBe(102)
    goes(); expect(top()).toBe(20)
  })
  it('on a phone, tall in the middle of the screen and never moved: below the warning, its foot on the screen, and back', () => {
    phone({ top: 12, height: 800, centred: true })
    show(); expect(top()).toBe(22)
    comes(); expect(top()).toBe(102); expect(foot()).toBeLessThanOrEqual(844)
    goes(); expect(top()).toBe(22); expect(w().style.maxHeight).toBe('')
  })
  it('a phone window that grows up over the warning in its own middle moves below it', () => {
    phone({ top: 12, height: 300, centred: true })
    show(); comes(); expect(top()).toBe(272)
    css.height = 800; resized()
    expect(top()).toBe(102)
  })
  it('a phone\'s day panel at its tall height stands below the warning, and is not pulled over it', () => {
    phone({ top: 8, height: 824, centred: false })
    show(true); comes()
    expect(top()).toBe(102); expect(foot()).toBeLessThanOrEqual(844)
    const bar = w().querySelector('.win-bar')!
    fireEvent.pointerDown(bar, { clientX: 50, clientY: 112, pointerId: 1 })
    fireEvent.pointerMove(bar, { clientX: 50, clientY: 20, pointerId: 1 })
    expect(top(), 'under the finger').toBe(94)
    fireEvent.pointerUp(bar, { clientX: 50, clientY: 20, pointerId: 1 })
    expect(top(), 'let go').toBe(102)
    goes(); expect(top()).toBe(8)
  })
})
