// @vitest-environment jsdom
/* ui/pinchzoom.ts — the pinch's own rules, without a layout engine (owner D1109, D1110, 21 Oct 26): how far it goes,
   that the stretch is only a picture until the lift, that it never starts over a puck already picked up, that a second
   finger landing off the surface still pinches, and that two fingers never let the page zoom. Where the zoomed thing
   lands and what lines up with what is the browser test's (e2e/pinchzoom.spec.ts). */
import { describe, expect, it, vi } from 'vitest'
import { wirePinch, scaleOf, PINCH_MAX } from './pinchzoom'

type P = [number, number]
function fire(el: Element, type: string, pts: P[]) {
  const touches = pts.map(([x, y], i) => ({ identifier: i, clientX: x, clientY: y, target: el }))
  const e = new Event(type, { bubbles: true, cancelable: true }) as any
  e.touches = touches
  el.dispatchEvent(e)
  return e as Event
}
function setup(over: Partial<Parameters<typeof wirePinch>[0]> = {}) {
  const surface = document.createElement('div'), target = document.createElement('div')
  surface.appendChild(target); document.body.appendChild(surface)
  let z = 1
  const apply = vi.fn((v: number) => { z = v })
  const off = wirePinch({ surface, target: () => target, get: () => z, min: () => 0.34, apply, ...over })
  return { surface, target, apply, off, z: () => z }
}
const pinch = (el: Element, d0: number, d1: number, steps = 4) => {
  fire(el, 'touchstart', [[100, 100]])
  fire(el, 'touchstart', [[100 - d0 / 2, 100], [100 + d0 / 2, 100]])
  let last: Event | null = null
  for (let i = 1; i <= steps; i++) { const d = d0 + (d1 - d0) * i / steps; last = fire(el, 'touchmove', [[100 - d / 2, 100], [100 + d / 2, 100]]) }
  fire(el, 'touchend', [])
  return last!
}

describe('pinch to zoom', () => {
  it('a pinch out stops at the smallest zoom the caller allows (the whole width)', () => {
    const t = setup()
    pinch(t.surface, 300, 20)
    expect(t.apply).toHaveBeenCalledTimes(1)
    expect(t.z()).toBeCloseTo(0.34, 5)
    t.off()
  })
  it('a pinch in stops at twice', () => {
    const t = setup()
    pinch(t.surface, 50, 400)
    expect(PINCH_MAX).toBe(2)
    expect(t.z()).toBe(2)
    t.off()
  })
  it('while the fingers move the zoomed thing is only stretched (a transform), and the stretch is gone at the lift', () => {
    const t = setup()
    fire(t.surface, 'touchstart', [[100, 100]])
    fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
    fire(t.surface, 'touchmove', [[25, 100], [175, 100]])
    expect(t.target.style.transform).toMatch(/scale\(1\.5\)/)
    expect(t.apply).not.toHaveBeenCalled()
    fire(t.surface, 'touchend', [[25, 100]])
    expect(t.target.style.transform).toBe('')
    expect(t.z()).toBeCloseTo(1.5, 5)
    t.off()
  })
  it('two fingers never let the browser zoom the page: their moves are cancelled', () => {
    const t = setup()
    expect(pinch(t.surface, 100, 150).defaultPrevented).toBe(true)
    t.off()
  })
  it('no pinch over a puck already picked up, but its two-finger moves are still kept from the page', () => {
    const t = setup({ canStart: () => false, blockTwo: () => true })
    const last = pinch(t.surface, 100, 300)
    expect(t.apply).not.toHaveBeenCalled()
    expect(t.target.style.transform).toBe('')
    expect(last.defaultPrevented).toBe(true)
    t.off()
  })
  it('wider than a phone (no pinch here) two fingers are left to the browser — never swallowed (the code read, finding 2)', () => {
    const t = setup({ canStart: () => false })
    expect(pinch(t.surface, 100, 300).defaultPrevented).toBe(false)
    expect(t.apply).not.toHaveBeenCalled()
    t.off()
  })
  it('a finger lifting off the surface still ends the pinch: the stretch does not hang (the code read, finding 6)', () => {
    const t = setup()
    fire(t.surface, 'touchstart', [[100, 100]])
    fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
    fire(t.surface, 'touchmove', [[25, 100], [175, 100]])
    fire(document.body, 'touchend', [[25, 100]])       // the other finger lifted somewhere else
    expect(t.target.style.transform).toBe('')
    expect(t.z()).toBeCloseTo(1.5, 5)
    t.off()
  })
  it('boxes drawn over the zoomed thing stretch with it while the fingers move, and are put back at the lift (the code read, finding 7)', () => {
    const over = document.createElement('div'); document.body.appendChild(over)
    const t = setup({ also: () => [over] })
    fire(t.surface, 'touchstart', [[100, 100]])
    fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
    fire(t.surface, 'touchmove', [[25, 100], [175, 100]])
    expect(over.style.transform).toContain("scale(1.5)")
    fire(t.surface, 'touchend', [])
    expect(over.style.transform).toBe('')
    t.off()
  })
  it('the second finger landing off the surface still makes a pinch, on the first move of the two', () => {
    const t = setup()
    fire(t.surface, 'touchstart', [[100, 100]])        // the other finger's touchstart went elsewhere
    fire(t.surface, 'touchmove', [[50, 100], [150, 100]])
    fire(t.surface, 'touchmove', [[0, 100], [200, 100]])
    fire(t.surface, 'touchend', [])
    expect(t.z()).toBeCloseTo(2, 5)
    t.off()
  })
  it('a pending puck hold is let go the moment two fingers make a pinch', () => {
    const onStart = vi.fn()
    const t = setup({ onStart })
    pinch(t.surface, 100, 120)
    expect(onStart).toHaveBeenCalledTimes(1)
    t.off()
  })
  it('one finger is left alone (it scrolls)', () => {
    const t = setup()
    fire(t.surface, 'touchstart', [[100, 100]])
    const e = fire(t.surface, 'touchmove', [[60, 100]])
    expect(e.defaultPrevented).toBe(false)
    t.off()
  })
  it('scaleOf is 1 where nothing is laid out (jsdom)', () => {
    expect(scaleOf(document.createElement('div'))).toBe(1)
  })

  /* The Leave War's pinch (owner D1282, 23 Oct 26 — [LW-PHONE-PINCH-ZOOM]) adds three things to the one body; the board and
     Quals pass none of them, so they are unchanged. */
  const pinchSliding = (el: Element) => {
    fire(el, 'touchstart', [[100, 100]])
    fire(el, 'touchstart', [[50, 100], [150, 100]])
    fire(el, 'touchmove', [[25, 120], [175, 120]])   // 1.5 apart as much, and slid 20 down
  }
  it('a box stretched about the fingers on both axes moves as part of the one picture (the frozen names, the outline)', () => {
    const over = document.createElement('div'); document.body.appendChild(over)
    const t = setup({ alsoXY: () => [over, null] })
    pinchSliding(t.surface)
    expect(t.target.style.transform).toBe('translate(0px, 20px) scale(1.5)')
    expect(over.style.transform).toBe('translate(0px, 20px) scale(1.5)')
    fire(t.surface, 'touchend', [])
    expect(over.style.transform).toBe('')
    expect(over.style.transformOrigin).toBe('')
    t.off(); over.remove()
  })
  it('a box held inside the zoomed thing is given the exact inverse of its stretch (the month buttons keep their size)', () => {
    const t = setup()
    t.off()
    const held = document.createElement('div'); t.target.appendChild(held)
    const outside = document.createElement('div'); document.body.appendChild(outside)
    const off = wirePinch({ surface: t.surface, target: () => t.target, get: () => 1, min: () => 0.34, apply: () => {}, keep: () => [held, outside] })
    pinchSliding(t.surface)
    // the target: translate(0, 20) scale(1.5); the held box: translate(0, −20 / 1.5) scale(1 / 1.5) — together nothing
    expect(held.style.transform).toBe(`translate(0px, ${-20 / 1.5}px) scale(${1 / 1.5})`)
    expect(outside.style.transform).toBe('')   // a box not inside the target is never held
    fire(t.surface, 'touchend', [])
    expect(held.style.transform).toBe('')
    off(); outside.remove()
  })
  /* HIS iPHONE PICTURES MID-PINCH (owner D1287, 23 Oct 26): the pinned parts stay pinned while the fingers move. In jsdom
     every box stands at the screen's corner (0, 0); the fingers start about (100, 100), end 1.5 times as far apart and
     20 lower, so the picture would carry that corner to (−50, −30) */
  it('a pinned cell inside the zoomed thing is held at its place on its pinned axes, in its own units, and let go at the lift (D1287)', () => {
    const t = setup()
    t.off()
    const both = document.createElement('div'), down = document.createElement('div'), outside = document.createElement('div')
    t.target.append(both, down); document.body.appendChild(outside)
    const off = wirePinch({ surface: t.surface, target: () => t.target, get: () => 1, min: () => 0.34, apply: () => {},
      pin: () => [{ el: both, x: true, y: true }, { el: down, x: false, y: true }, { el: outside, x: true, y: true }] })
    pinchSliding(t.surface)
    // moved back by (50, 30) on the screen — inside a stretch of 1.5, (50 / 1.5, 30 / 1.5) of its own
    expect(both.style.translate).toBe(`${50 / 1.5}px ${30 / 1.5}px`)
    expect(down.style.translate).toBe(`0px ${30 / 1.5}px`)   // held down the screen only: across it moves with the days
    expect(outside.style.translate).toBe('')   // a cell not inside the zoomed thing is never held
    fire(t.surface, 'touchend', [])
    expect(both.style.translate).toBe('')
    expect(down.style.translate).toBe('')
    off(); outside.remove()
  })
  it('pinned cells grow and shrink about the pinned block’s corner, so two pinned columns side by side stay together (D1287)', () => {
    const t = setup()
    t.off()
    const a = document.createElement('div'); t.target.appendChild(a)
    /* jsdom puts the cell at (0, 0); the block's corner given at (−40, −10): the cell belongs at A + k(P − A) = (20, 5),
       where the picture would carry it to (−50, −30) — moved by (70, 35) on the screen, (70 / 1.5, 35 / 1.5) of its own */
    const off = wirePinch({ surface: t.surface, target: () => t.target, get: () => 1, min: () => 0.34, apply: () => {},
      pin: () => [{ el: a, x: true, y: true }], pinAt: () => ({ x: -40, y: -10 }) })
    pinchSliding(t.surface)
    expect(a.style.translate).toBe(`${70 / 1.5}px ${35 / 1.5}px`)
    fire(t.surface, 'touchend', [])
    expect(a.style.translate).toBe('')
    off()
  })
  it('a cell held only from rising follows the picture down, and is held where the picture would carry it up (D1287)', () => {
    const t = setup()
    t.off()
    const up = document.createElement('div'), down = document.createElement('div')
    t.target.append(up, down)
    /* the picture carries the cell from 0 to −30 (up): held at 0. With the block's corner at 100 the cell belongs at
       100 + 1.5 × (0 − 100) = −50, above the picture's −30: it is never raised, so it follows the picture */
    const off = wirePinch({ surface: t.surface, target: () => t.target, get: () => 1, min: () => 0.34, apply: () => {},
      pin: () => [{ el: up, x: false, y: 'up' }] })
    pinchSliding(t.surface)
    expect(up.style.translate).toBe(`0px ${30 / 1.5}px`)
    fire(t.surface, 'touchend', []); off()
    const off2 = wirePinch({ surface: t.surface, target: () => t.target, get: () => 1, min: () => 0.34, apply: () => {},
      pin: () => [{ el: down, x: false, y: 'up' }], pinAt: () => ({ x: 0, y: 100 }) })
    pinchSliding(t.surface)
    expect(down.style.translate).toBe('0px 0px')
    fire(t.surface, 'touchend', []); off2()
  })
  it('a box on the date row’s top goes down with the picture, never up, sideways about the fingers (the fix read, finding 1)', () => {
    const box = document.createElement('div'); document.body.appendChild(box)
    const t = setup({ alsoTop: () => [box, null] })
    /* a pinch OUT to half, slid 20 down: the picture carries the box's top (0) to 100 + 0.5 × (0 − 100) + 20 = 70 */
    fire(t.surface, 'touchstart', [[100, 100]])
    fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
    fire(t.surface, 'touchmove', [[75, 120], [125, 120]])
    expect(box.style.transformOrigin).toBe('100px 0px')
    expect(box.style.transform).toBe('translate(0px, 70px) scale(0.5)')
    fire(t.surface, 'touchend', [])
    expect([box.style.transform, box.style.transformOrigin]).toEqual(['', ''])
    /* a pinch IN (1.5, slid 20 down) would carry it to −30, up: it stays */
    pinchSliding(t.surface)
    expect(box.style.transform).toBe('translate(0px, 0px) scale(1.5)')
    fire(t.surface, 'touchend', [])
    t.off(); box.remove()
  })
  it('the lift never scrolls the page behind a window fixed over it (the OIL tab — the fix read, finding 5)', async () => {
    const { scrollChain } = await import('./pinchzoom')
    const el = document.createElement('div'); document.body.appendChild(el)
    const by = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
    expect(scrollChain(el, 'y', 50, true)).toBe(50)   // nothing moved it, and the page was not asked
    expect(by).not.toHaveBeenCalled()
    scrollChain(el, 'y', 50)
    expect(by).toHaveBeenCalledWith(0, 50)
    by.mockRestore(); el.remove()
  })
  it('a box pinned to the left edge stretches with the rows from its own left, is never drawn above the floor, and is put back at the lift (D1287)', () => {
    const band = document.createElement('div'), corner = document.createElement('div')
    document.body.append(band, corner)
    const t = setup({ alsoY: () => [band, null], alsoTL: () => [corner, null], floor: () => 40 })
    pinchSliding(t.surface)
    expect(band.style.transformOrigin).toBe('0px 100px')   // the fingers' height, its own left
    expect(band.style.transform).toBe('translate(0px, 20px) scale(1.5)')
    // its own line 100 + (20 − 100) / 1.5 is drawn at 40 on the screen: nothing above it
    expect(band.style.clipPath).toBe(`inset(${100 + (20 - 100) / 1.5}px 0px 0px 0px)`)
    expect(corner.style.transformOrigin).toBe('0px 0px')
    expect(corner.style.transform).toBe('scale(1.5)')
    fire(t.surface, 'touchend', [])
    expect([band.style.transform, band.style.transformOrigin, band.style.clipPath, corner.style.transform]).toEqual(['', '', '', ''])
    t.off(); band.remove(); corner.remove()
  })
  /* [LW-PINCH-IN-CORNER] (the pinch walk, 30 Oct 26): part-way down the Leave War, a pinch in grew the date row and its
     corner down while the names' frozen copy was clipped at the date row's OLD foot, so its rows were drawn over the
     corner's lower part until the lift. The floor given as a row (top 0, foot 40) follows that row's foot as it is
     drawn: held at its top on a pinch in, carried down with the picture on a pinch out, and grown by the stretch. */
  it('a floor that is a row’s foot follows the row as it stretches: held at its top and grown on a pinch in, carried down on a pinch out ([LW-PINCH-IN-CORNER])', () => {
    const band = document.createElement('div'); document.body.appendChild(band)
    const t = setup({ alsoY: () => [band, null], floor: () => ({ top: 0, foot: 40 }) })
    /* a pinch IN to 1.5, slid 20 down: the picture would carry the row's top to −30, so it is held at 0, and its foot is
       0 + 1.5 × 40 = 60 — the band's own line 100 + ((60 − 20) − 100) / 1.5 is drawn there */
    pinchSliding(t.surface)
    expect(band.style.clipPath).toBe(`inset(${100 + ((60 - 20) - 100) / 1.5}px 0px 0px 0px)`)
    fire(t.surface, 'touchend', [])
    expect(band.style.clipPath).toBe('')
    /* a pinch OUT to half, slid 20 down: the row's top is carried to 100 + 0.5 × (0 − 100) + 20 = 70 and its foot to
       70 + 0.5 × 40 = 90 — the band's line 100 + ((90 − 20) − 100) / 0.5 */
    fire(t.surface, 'touchstart', [[100, 100]])
    fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
    fire(t.surface, 'touchmove', [[75, 120], [125, 120]])
    expect(band.style.clipPath).toBe(`inset(${100 + ((90 - 20) - 100) / 0.5}px 0px 0px 0px)`)
    fire(t.surface, 'touchend', [])
    t.off(); band.remove()
  })
  /* the walk of 31 Oct 26 (L2, L7): part-way down a pinch OUT scrolls the page with the pinch (D1288), which carries the
     names copy's own box down by that scroll as well as its stretch; the clip was worked back through the stretch only,
     so it stood that scroll too low and the names under the date row were not drawn until the lift. In jsdom every box
     stands at 0; the page is 300 down, the fingers about (100, 100) go half as far apart and 20 lower: the picture's left
     edge is held (`edges`), the page scrolls 70 with it, and the date row (top 0, foot 40) is carried to 70, its foot to
     90. The band's own line y is drawn at (0 + 70) + 100 + 0.5 × (y − 100) + (20 − 70): at 90 that is y = 40. */
  it('a floor that is a row’s foot is cut where the row is drawn when the page scrolls with a pinch out (the walk, L2 and L7, 31 Oct 26)', () => {
    let y = 300
    const desc = Object.getOwnPropertyDescriptor(window, 'scrollY')
    const to = window.scrollTo
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => y })
    window.scrollTo = ((_x: number, yy: number) => { y = yy }) as typeof window.scrollTo
    try {
      const band = document.createElement('div'); document.body.appendChild(band)
      const t = setup({ edges: true, scrollPage: true, alsoY: () => [band, null], floor: () => ({ top: 0, foot: 40 }) })
      fire(t.surface, 'touchstart', [[100, 100]])
      fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
      fire(t.surface, 'touchmove', [[75, 120], [125, 120]])
      expect(y, 'the page scrolled 70 with the pinch').toBe(230)
      expect(band.style.clipPath).toBe('inset(40px 0px 0px 0px)')
      fire(t.surface, 'touchend', [])
      t.off(); band.remove()
    } finally {
      if (desc) Object.defineProperty(window, 'scrollY', desc); else delete (window as any).scrollY
      window.scrollTo = to
    }
  })
  /* THE FLOOR ROW UNDER A HELD BOX (the code read of 31 Oct 26, finding 2): the row's top goes to the lower of the picture's
     place and its own top carried by the page's scroll — the second wins only where a held box above it (the Leave War's
     month buttons) keeps its height, and in the two cases above both are the same, so dropping the scroll from it passed
     them. Here the page is 300 down, a box 40 tall is held above the fingers, and the fingers about (100, 100) go half as
     far apart and 20 lower: the page scrolls 70 − 40 × 0.5 = 50 with the pinch. */
  const heldCase = (row: { top: number; foot: number }) => {
    let y = 300
    const desc = Object.getOwnPropertyDescriptor(window, 'scrollY')
    const to = window.scrollTo
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => y })
    window.scrollTo = ((_x: number, yy: number) => { y = yy }) as typeof window.scrollTo
    try {
      const band = document.createElement('div'); document.body.appendChild(band)
      const held = document.createElement('div')
      held.getBoundingClientRect = () => ({ left: 0, top: 0, right: 0, bottom: 40, width: 0, height: 40, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect
      const t = setup({ edges: true, scrollPage: true, keep: () => [held], alsoY: () => [band, null], floor: () => row })
      t.target.appendChild(held)
      fire(t.surface, 'touchstart', [[100, 100]])
      fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
      fire(t.surface, 'touchmove', [[75, 120], [125, 120]])
      const out = { scrolled: 300 - y, clip: band.style.clipPath }
      fire(t.surface, 'touchend', [])
      t.off(); band.remove()
      return out
    } finally {
      if (desc) Object.defineProperty(window, 'scrollY', desc); else delete (window as any).scrollY
      window.scrollTo = to
    }
  }
  it('a floor row right under a held box is cut at its top carried by the page’s scroll plus its stretched height — the reader’s case (the code read, finding 2)', () => {
    /* the row {top 40, foot 80}: cut at 40 + S + k·40 = 40 + 50 + 20 = 110 on the screen, the band's own line
       100 + ((110 − 20) − 100) / 0.5 = 80 */
    const r = heldCase({ top: 40, foot: 80 })
    expect(r.scrolled, 'the page scrolled with the pinch').toBe(50)
    expect(r.clip).toBe('inset(80px 0px 0px 0px)')
  })
  it('…and with room between the held box and the row, the scroll is what places the row — dropped, the cut stands too high (the code read, finding 2)', () => {
    /* the row {top 60, foot 100}: the picture would put its top at 100 + 0.5 × (60 − 100) + 20 = 100, its own top carried by
       the scroll is 60 + 50 = 110, the lower — the cut at 110 + 0.5 × 40 = 130, the band's line 100 + ((130 − 20) − 100) / 0.5
       = 120; without the scroll it would stand at 120 on the screen, the line at 100 */
    const r = heldCase({ top: 60, foot: 100 })
    expect(r.scrolled).toBe(50)
    expect(r.clip).toBe('inset(120px 0px 0px 0px)')
  })
  it('the floor is read once, as the pinch begins — read again from a stretched grid it would creep (the walk, 23 Oct 26)', () => {
    let calls = 0
    const t = setup({ min: () => (++calls === 1 ? 0.5 : 0.1) })   // what a floor measured off the stretched picture did
    pinch(t.surface, 300, 20)
    expect(t.z()).toBeCloseTo(0.5, 5)
    t.off()
  })
  describe('Ctrl+scroll (a desktop, D1228)', () => {
    const wheel = (el: Element, deltaY: number, ctrlKey = true) => {
      const e = new WheelEvent('wheel', { deltaY, ctrlKey, bubbles: true, cancelable: true, clientX: 100, clientY: 100 })
      el.dispatchEvent(e)
      return e
    }
    it('stretches the zoomed thing as the notches come, and lays the zoom out once they stop', () => {
      vi.useFakeTimers()
      const t = setup({ wheel: undefined })
      t.off()
      const apply = vi.fn()
      const off = wirePinch({ surface: t.surface, wheel: t.surface, target: () => t.target, get: () => 1, min: () => 0.34, apply })
      expect(wheel(t.surface, -100).defaultPrevented).toBe(true)   // the page's own zoom never runs
      wheel(t.surface, -100)
      expect(t.target.style.transform).toMatch(/scale\(1\.49/)       // two notches in: e^0.4
      expect(apply).not.toHaveBeenCalled()
      vi.advanceTimersByTime(250)
      expect(apply).toHaveBeenCalledTimes(1)
      expect(apply.mock.calls[0]![0]).toBeCloseTo(Math.exp(0.4), 5)
      expect(t.target.style.transform).toBe('')
      off(); vi.useRealTimers()
    })
    it('keeps to the same limits as a pinch', () => {
      vi.useFakeTimers()
      const t = setup(); t.off()
      const apply = vi.fn()
      const off = wirePinch({ surface: t.surface, wheel: t.surface, target: () => t.target, get: () => 1, min: () => 0.4, max: 1.4, apply })
      wheel(t.surface, -5000); vi.advanceTimersByTime(250)
      expect(apply.mock.calls[0]![0]).toBe(1.4)
      wheel(t.surface, 5000); vi.advanceTimersByTime(250)
      expect(apply.mock.calls[1]![0]).toBe(0.4)
      off(); vi.useRealTimers()
    })
    it('a plain scroll, without Ctrl, is the page\'s own and is left alone; and nothing where no wheel surface is given', () => {
      const t = setup(); t.off()
      const apply = vi.fn()
      const off = wirePinch({ surface: t.surface, wheel: t.surface, target: () => t.target, get: () => 1, min: () => 0.34, apply })
      expect(wheel(t.surface, -100, false).defaultPrevented).toBe(false)
      expect(t.target.style.transform).toBe('')
      off()
      const off2 = wirePinch({ surface: t.surface, target: () => t.target, get: () => 1, min: () => 0.34, apply })
      expect(wheel(t.surface, -100).defaultPrevented).toBe(false)   // the board and Quals: no Ctrl+scroll of theirs
      off2()
    })
    it('not where the caller says no pinch may start', () => {
      const t = setup(); t.off()
      const off = wirePinch({ surface: t.surface, wheel: t.surface, target: () => t.target, get: () => 1, min: () => 0.34, apply: () => {}, canStart: () => false })
      expect(wheel(t.surface, -100).defaultPrevented).toBe(false)
      off()
    })
  })
  /* THE PAGE LEFT IN THE MIDDLE OF A ZOOM ([PINCH-PAGE-LEFT], 26 Dec 26): a Ctrl+scroll is laid out a moment after its last
     notch, and a pinch at its lift. A page kept in the background once it is left (the Leave War, its OIL tab) was still
     zoomed then, and what was left of its scroll was handed to the page he had gone to. */
  describe('its page is left before it is laid out', () => {
    const leftAt = (how: 'a hidden page' | 'a page kept in the background') => {
      const page = document.createElement('section'), surface = document.createElement('div'), target = document.createElement('div'), over = document.createElement('div')
      page.append(surface); surface.append(target, over); document.body.appendChild(page)
      /* the row under the fingers reads 300 higher once the page is left, as a grid off the screen does */
      let gone = false
      target.getBoundingClientRect = () => ({ left: 0, top: gone ? -300 : 0, right: 200, bottom: 200, width: 200, height: 200, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect
      const apply = vi.fn(), onEnd = vi.fn(), by = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
      const real = window.getComputedStyle
      /* jsdom knows nothing of content-visibility, which is how a kept page is hidden (02-shell.css `.page.doze`) */
      const cs = vi.spyOn(window, 'getComputedStyle').mockImplementation((el, ps) => {
        const got = real.call(window, el, ps)
        return el === page && gone && how === 'a page kept in the background' ? new Proxy(got, { get: (t, k) => (k === 'contentVisibility' ? 'hidden' : Reflect.get(t, k)) }) : got
      })
      const off = wirePinch({ surface, wheel: surface, target: () => target, get: () => 1, min: () => 0.34, apply, onEnd, alsoXY: () => [over], anchor: () => ({ x: target, y: target }) })
      return {
        surface, target, over, apply, onEnd, by,
        leave: () => { gone = true; if (how === 'a hidden page') page.hidden = true },
        back: () => { gone = false; page.hidden = false },
        done: () => { off(); by.mockRestore(); cs.mockRestore(); page.remove() },
      }
    }
    const notch = (el: Element) => el.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, bubbles: true, cancelable: true, clientX: 100, clientY: 100 }))
    for (const how of ['a hidden page', 'a page kept in the background'] as const) {
      it(`a Ctrl+scroll on ${how}: no zoom is written, the page he went to is not scrolled, and nothing is left stretched`, () => {
        vi.useFakeTimers()
        const t = leftAt(how)
        try {
          notch(t.surface)
          expect(t.target.style.transform, 'the zoom had begun').toMatch(/scale\(1\.2/)
          t.leave()
          vi.advanceTimersByTime(250)
          expect(t.apply).not.toHaveBeenCalled()
          expect(t.by).not.toHaveBeenCalled()
          expect([t.target.style.transform, t.target.style.transformOrigin, t.target.style.willChange, t.over.style.transform]).toEqual(['', '', '', ''])
          expect(t.onEnd, 'the page is told the zoom is over').toHaveBeenCalledTimes(1)
          /* back on it, a zoom works as ever */
          t.back(); notch(t.surface); vi.advanceTimersByTime(250)
          expect(t.apply).toHaveBeenCalledTimes(1)
          expect(t.apply.mock.calls[0]![0]).toBeCloseTo(Math.exp(0.2), 5)
        } finally { t.done(); vi.useRealTimers() }
      })
      it(`two fingers on ${how}, lifted after it was left: the same`, () => {
        const t = leftAt(how)
        try {
          fire(t.surface, 'touchstart', [[100, 100]])
          fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
          fire(t.surface, 'touchmove', [[25, 100], [175, 100]])
          expect(t.target.style.transform).toMatch(/scale\(1\.5\)/)
          t.leave()
          fire(t.surface, 'touchend', [])
          expect(t.apply).not.toHaveBeenCalled()
          expect(t.by).not.toHaveBeenCalled()
          expect([t.target.style.transform, t.target.style.willChange, t.over.style.transform]).toEqual(['', '', ''])
          expect(t.onEnd).toHaveBeenCalledTimes(1)
        } finally { t.done() }
      })
    }
    /* …AND A PAGE KEPT IN THE BACKGROUND SAYS SO ITSELF, the moment it is hidden (`drop`) — it does not wait for the notches'
       0.18 s or for the lift. Left stretched till then, the Leave War's own leave measured its months 1.27 times too wide
       (it came back at August for November), and fingers that moved on kept scrolling the page he had gone to (D1288's
       scroll, on Quals). The page is 300 down as the zoom begins, and the zoom has scrolled it with it. */
    const kept = () => {
      let y = 300, on = true
      const desc = Object.getOwnPropertyDescriptor(window, 'scrollY'), to = window.scrollTo
      Object.defineProperty(window, 'scrollY', { configurable: true, get: () => y })
      const scrolled = vi.fn((_x: number, yy: number) => { y = yy })
      window.scrollTo = scrolled as unknown as typeof window.scrollTo
      const onEnd = vi.fn(), onLeft = vi.fn()
      const t = setup({ wheel: undefined, edges: true, scrollPage: true, canStart: () => on, onEnd, onLeft })
      return {
        ...t, onEnd, onLeft, scrolled, y: () => y,
        hide: () => { on = false; y = 0; scrolled.mockClear(); t.off.drop() },   // the next page has the window, at its top
        done: () => { t.off(); if (desc) Object.defineProperty(window, 'scrollY', desc); else delete (window as any).scrollY; window.scrollTo = to },
      }
    }
    it('two fingers, the page hidden with them still down: the stretch is off at once, the page is told where it stood, and fingers that move on or lift do nothing', () => {
      const t = kept()
      try {
        fire(t.surface, 'touchstart', [[100, 100]])
        fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
        fire(t.surface, 'touchmove', [[75, 120], [125, 120]])
        expect(t.target.style.transform, 'the zoom had begun').toMatch(/scale\(0\.5\)/)
        expect(t.y(), 'and had scrolled the page with it').toBe(230)
        t.hide()
        expect([t.target.style.transform, t.target.style.transformOrigin, t.target.style.willChange]).toEqual(['', '', ''])
        expect(t.onEnd).toHaveBeenCalledTimes(1)
        expect(t.onLeft.mock.calls, 'where the page stood before the zoom').toEqual([[300]])
        fire(t.surface, 'touchmove', [[85, 150], [115, 150]])
        fire(t.surface, 'touchmove', [[90, 180], [110, 180]])
        expect(t.target.style.transform, 'nothing is stretched again').toBe('')
        expect(t.scrolled, 'the page he went to is not scrolled').not.toHaveBeenCalled()
        fire(t.surface, 'touchend', [])
        expect(t.apply).not.toHaveBeenCalled()
        expect(t.scrolled).not.toHaveBeenCalled()
        expect(t.onEnd).toHaveBeenCalledTimes(1)
        expect(t.onLeft).toHaveBeenCalledTimes(1)
      } finally { t.done() }
    })
    it('a Ctrl+scroll, the page hidden before its wait runs out: the same, and the wait finds nothing', () => {
      vi.useFakeTimers()
      const t = kept()
      const page = t.surface
      const off = wirePinch({ surface: page, wheel: page, target: () => t.target, get: () => 1, min: () => 0.34, apply: t.apply, edges: true, scrollPage: true, onEnd: t.onEnd, onLeft: t.onLeft })
      try {
        notch(page)
        expect(t.target.style.transform, 'the zoom had begun').toMatch(/scale\(1\.2/)
        off.drop()
        expect([t.target.style.transform, t.target.style.willChange]).toEqual(['', ''])
        expect(t.onLeft.mock.calls).toEqual([[300]])
        t.scrolled.mockClear()
        vi.advanceTimersByTime(250)
        expect(t.apply).not.toHaveBeenCalled()
        expect(t.scrolled).not.toHaveBeenCalled()
        expect(t.onEnd).toHaveBeenCalledTimes(1)
        off.drop()   // with no zoom under way it does nothing
        expect(t.onEnd).toHaveBeenCalledTimes(1)
        expect(t.onLeft).toHaveBeenCalledTimes(1)
      } finally { off(); t.done(); vi.useRealTimers() }
    })
    it('a page taken down in the middle of a zoom leaves no word of where it stood', () => {
      const t = kept()
      try {
        fire(t.surface, 'touchstart', [[100, 100]])
        fire(t.surface, 'touchstart', [[50, 100], [150, 100]])
        fire(t.surface, 'touchmove', [[75, 120], [125, 120]])
        t.off()
        expect(t.target.style.transform).toBe('')
        expect(t.onEnd).toHaveBeenCalledTimes(1)
        expect(t.onLeft).not.toHaveBeenCalled()
      } finally { t.done() }
    })
  })
})
