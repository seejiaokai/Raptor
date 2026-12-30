// @vitest-environment jsdom
/* WHAT THE KEYS ARE ON, BROUGHT WHOLE INTO SIGHT (ui/sight.ts showCursor; [CALENDAR-KEYS-UNSEEN], 30 Dec 26). jsdom lays nothing out, so a form is
   made here by hand: a box that scrolls, a title stuck to its top, a row of buttons stuck to its foot, one thing in it, each with its place in
   numbers, and the thing moves as the box is scrolled. How far it is scrolled is what is held. That a person then sees it: e2e/calendar-keys.spec.ts. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { followTab, showCursor } from './sight'

const doc = document as any
const pointed = doc.elementFromPoint, pointedAll = doc.elementsFromPoint
afterEach(() => { vi.restoreAllMocks(); doc.elementFromPoint = pointed; doc.elementsFromPoint = pointedAll; document.body.innerHTML = '' })

/** a form from 100 to `foot`: its title over the first `head`, its buttons over the last `buttons`; `thing` stands from `top`, `tall` high.
 *  `late`: the title stands that much lower until the form has scrolled that far, and only then sticks (a sheet's title under the sheet's own padding);
 *  `most`: the form scrolls that much further and no more;
 *  `note`: a passing note lies over the form there, no part of it; `pad`: what the box declares it keeps clear at its foot; `fixed`: the form is a window fixed to the screen; else it stands on the page, which scrolls too */
function form(o: { foot: number; head?: number; buttons?: number; top: number; tall: number; cal?: boolean; fixed?: boolean; inFoot?: boolean; pad?: number; note?: [number, number]; late?: number; most?: number }) {
  document.body.innerHTML = `<div id="win"><div id="body"><div id="head"></div><div id="cal" class="${o.cal === false ? '' : 'dcal'}">${o.inFoot ? '' : '<button id="thing"></button>'}</div><div id="foot">${o.inFoot ? '<button id="thing"></button>' : ''}</div></div></div>`
  const $ = (id: string) => document.getElementById(id)!
  const body = $('body'), thing = $('thing'), head = $('head'), foot = $('foot')
  body.style.overflowY = 'auto'; if (o.pad) body.style.setProperty('scroll-padding-bottom', `${o.pad}px`); if (o.fixed !== false) $('win').style.position = 'fixed'
  Object.assign(head.style, { position: 'sticky', top: '0px' }); Object.assign(foot.style, { position: 'sticky', bottom: '0px' })
  let at = 500, page = 0, writes = 0
  Object.defineProperty(body, 'scrollTop', { configurable: true, get: () => at, set: (v: number) => { at = Math.min(v, 500 + (o.most ?? Infinity)); writes++ } })
  const down = () => Math.max(0, (o.late ?? 0) - (at - 500))   // how much lower than the form's top the title still stands
  Object.defineProperty(body, 'clientHeight', { configurable: true, get: () => o.foot - 100 })
  Object.defineProperty(body, 'scrollHeight', { configurable: true, get: () => 2000 })
  const box = (top: number, bottom: number) => ({ top: top - page, bottom: bottom - page, left: 0, right: 300, width: 300, height: bottom - top }) as DOMRect
  const place = (e: Element): DOMRect => e === body ? box(100, o.foot) : e === head ? box(100 + down(), 100 + down() + (o.head ?? 0)) : e === foot ? box(o.foot - (o.buttons ?? 0), o.foot)
    : e === thing ? (o.inFoot ? box(o.top, o.top + o.tall) : box(o.top - (at - 500), o.top + o.tall - (at - 500))) : box(0, 0)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) { return place(this) })
  /* what lies at a point, the uppermost first: the stuck rows over the thing, the thing over the form; nothing below the screen */
  const note = document.body.appendChild(document.createElement('div'))
  const met = (y: number) => (y < 0 || y >= window.innerHeight ? [] : o.note && o.note[0] <= y && y < o.note[1] ? [note] : [head, foot, thing, body].filter(e => { const r = place(e), b = place(body); return r.height > 0 && r.top <= y && y < r.bottom && b.top <= y && y < b.bottom }))
  doc.elementsFromPoint = (_x: number, y: number) => met(y); doc.elementFromPoint = (_x: number, y: number) => met(y)[0] ?? null
  vi.spyOn(window, 'scrollBy').mockImplementation(((to: ScrollToOptions) => { page += to.top ?? 0 }) as typeof window.scrollBy)
  return { thing, moved: () => at - 500, writes: () => writes, page: () => page, now: () => { const r = place(thing); return [r.top, r.bottom] } }
}

describe('what the keys are on is brought into sight by the shorter way', () => {
  it('from below, behind the buttons: up to just above them, 8 clear', () => {
    const f = form({ foot: 500, head: 40, buttons: 60, top: 430, tall: 44 })
    showCursor(f.thing)
    expect(f.now()).toEqual([388, 432])
    expect(f.page(), 'a window fixed to the screen: the page never moves').toBe(0)
  })
  it('from above, behind the stuck title: down to just under it, 8 clear', () => {
    const f = form({ foot: 500, head: 40, buttons: 60, top: 110, tall: 44 })
    showCursor(f.thing)
    expect(f.now()).toEqual([148, 192])
  })
  it('in sight already: nothing moves, close as it stands to the edge', () => {
    const f = form({ foot: 500, head: 40, buttons: 60, top: 396, tall: 44 })
    showCursor(f.thing)
    expect(f.moved()).toBe(0)
  })
  it('in sight but for its lowest pixel: left alone too', () => {
    const f = form({ foot: 500, head: 40, buttons: 60, top: 397, tall: 44 })
    showCursor(f.thing)
    expect(f.moved()).toBe(0)
  })
  it('a list 284 tall in a room of 150: its middle, where the row chosen is, whole in the room', () => {
    const f = form({ foot: 350, head: 40, buttons: 60, top: 240, tall: 284 })
    showCursor(f.thing)
    const mid = (f.now()[0]! + f.now()[1]!) / 2
    expect([mid - 22, mid + 22], 'the row chosen, just above the buttons').toEqual([238, 282])
  })
  it('a thing too tall that is no part of a calendar: its top', () => {
    const f = form({ foot: 350, head: 40, buttons: 60, top: 300, tall: 284, cal: false })
    showCursor(f.thing)
    expect(f.now()[0]).toBe(238)
  })
  /* the Holidays form dragged to the very foot (his D4748): part of a row fits, and that is no fault */
  it('a room lower than a row: the date\'s number stands in the middle of what shows', () => {
    const f = form({ foot: 230, head: 40, buttons: 60, top: 260, tall: 44 })
    showCursor(f.thing)
    expect((f.now()[0]! + f.now()[1]!) / 2, 'the room is 140 to 170').toBe(155)
  })
  /* the Leave War's Approvals list keeps 96 clear at its foot for a note that is seldom there: in a very low window that left 24 of its 120 */
  it('a foot kept clear for what is not there, and no room for a row above it: the row stands whole in the room there is', () => {
    const f = form({ foot: 220, pad: 96, top: 400, tall: 38 })
    showCursor(f.thing)
    expect(f.now()[0]!, 'its top').toBeGreaterThanOrEqual(100)
    expect(f.now()[1]!, 'its foot').toBeLessThanOrEqual(220)
  })
  it('the same foot with something in it: above that, the number in the middle', () => {
    const f = form({ foot: 230, head: 40, buttons: 60, pad: 64, top: 260, tall: 44 })
    showCursor(f.thing)
    const mid = (f.now()[0]! + f.now()[1]!) / 2
    expect(Math.abs(mid - 155), 'the room is 140 to 170, asked a few pixels at a time').toBeLessThanOrEqual(3)
  })
  /* the note with Undo over the Leave War's Approvals list, two lines deep in a narrow window: more than the 96 the list keeps clear (the breaker's 2.1) */
  it('a note over the form, no part of it, a strip of the form showing under it: the row stands above the note', () => {
    const f = form({ foot: 420, pad: 20, top: 360, tall: 38, note: [340, 410] })
    showCursor(f.thing)
    expect(f.now()).toEqual([294, 332])
  })
  /* "+ New period" and "Open for bidding" in a browser about 380 high or less: the title sticks only once the sheet has scrolled a little, so
     before the first move nothing pinned lay at the very top, and the scroll then brought the title over the date (30 Dec 26, the walk's 1.5) */
  it('a title that sticks only once the form has scrolled: looked at again after the move, the row stands whole under it', () => {
    const f = form({ foot: 190, head: 44, late: 10, top: 230, tall: 44 })
    showCursor(f.thing)
    /* (one look alone leaves it at 138 to 182, 6 of it behind the title: the room under the stuck title is a row and 2) */
    expect(f.now()[0]!, 'its top, under the title stuck at 100 to 144').toBeGreaterThanOrEqual(144)
    expect(f.now()[1]!, 'its foot').toBeLessThanOrEqual(190)
  })
  /* that same title, still standing a little lower than the sheet's top, lay in the way down from it: the room was read as the 10 above it, and the
     sheet ran much further than the date needed, then part of the way back (both readers of 30 Dec 26) */
  it('that title not yet stuck, the row just below the foot: up to just above the foot, no further, in one move', () => {
    const f = form({ foot: 600, head: 44, late: 10, top: 620, tall: 44 })
    showCursor(f.thing)
    expect(f.now()).toEqual([548, 592])
    expect(f.writes(), 'moved once').toBe(1)
  })
  it('the same with a list taller than the room: its middle to just above the buttons, in one move', () => {
    const f = form({ foot: 350, head: 40, buttons: 60, late: 10, top: 240, tall: 284 })
    showCursor(f.thing)
    const mid = (f.now()[0]! + f.now()[1]!) / 2
    expect([mid - 22, mid + 22]).toEqual([238, 282])
    expect(f.writes(), 'moved once').toBe(1)
  })
  it('a list taller than the room is never whole in sight: the look ends once nothing moves, and moves no more than it needs', () => {
    const f = form({ foot: 350, head: 40, buttons: 60, top: 240, tall: 284 })
    showCursor(f.thing)
    const was = f.moved()
    expect(f.writes(), 'moved once').toBe(1)
    showCursor(f.thing)
    expect([f.moved(), f.writes()], 'the same key again').toEqual([was, 1])
  })
  it('a form that can scroll no further: asked once, not at every look', () => {
    const f = form({ foot: 500, head: 40, buttons: 60, top: 470, tall: 44, most: 0 })
    showCursor(f.thing)
    expect([f.moved(), f.writes()]).toEqual([0, 1])
  })
  it('in the buttons\' own row: no scroll can move it, so nothing moves', () => {
    const f = form({ foot: 500, head: 40, buttons: 60, top: 480, tall: 44, inFoot: true })
    showCursor(f.thing)
    expect([f.moved(), f.page()]).toEqual([0, 0])
  })
  it('a form that stands on the page, itself below the screen: the form\'s own box first, then the page', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(600)
    const f = form({ foot: 900, head: 40, buttons: 60, top: 860, tall: 44, fixed: false, most: 100 })
    showCursor(f.thing)
    expect(f.moved(), 'the box moved, as far as it goes').toBe(100)
    expect(f.page(), 'and the page did the rest').toBeGreaterThan(0)
    expect(f.now()[1], 'and it ends above the foot of the screen').toBeLessThanOrEqual(600)
  })
})

/* Safari on a Mac goes from button to button by Option+Tab: plain Tab stops only at boxes to type in, unless its settings say otherwise */
describe('Tab is followed whichever way it is pressed', () => {
  for (const [name, held] of [['Tab', {}], ['Shift+Tab', { shiftKey: true }], ['Option+Tab', { altKey: true }]] as const) it(name, async () => {
    const f = form({ foot: 500, head: 40, buttons: 60, top: 430, tall: 44 }), off = followTab(document.getElementById('cal')!)
    f.thing.focus()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', ...held }))
    await new Promise(r => requestAnimationFrame(r)); off()
    expect(f.now()).toEqual([388, 432])
  })
})
