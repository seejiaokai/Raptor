// @vitest-environment jsdom
/* WHERE A PRESSED CHANGE ENDS, ON A PAGE THAT MOVES ([DRAFT-COUNT-HANDOVER], 26 Dec 26 — the walk of the first build, the read
   of the second). jsdom lays nothing out, so a small page is laid out here: boxes at the measures read in the running app (a
   phone of 402 × 874 with the board in its Desktop layout; a desktop of 1229 × 800) that really scroll, inside one another,
   pinched, by a glide or at once. Every case asks one thing: when the page has come to rest, is the change in sight, its ring
   whole, with nothing over it? Where it stands on a real page is e2e/changeswin.spec.ts; the arithmetic, changeland.test.ts. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./pan', async orig => ({ ...(await orig<typeof import('./pan')>()), hsSync: vi.fn() }))
import { landChange } from './changeland'

type At = [left: number, top: number, width: number, height: number]
/* a measure as a browser hands it out: its sides are read through it, and a copy by spread holds none of them */
class Measure {
  #at: At
  constructor(at: At) { this.#at = at }
  get left() { return this.#at[0] } get top() { return this.#at[1] } get width() { return this.#at[2] } get height() { return this.#at[3] }
  get right() { return this.#at[0] + this.#at[2] } get bottom() { return this.#at[1] + this.#at[3] }
  get x() { return this.#at[0] } get y() { return this.#at[1] }
  toJSON() { return {} }
}

/* what scrolls — the page itself or a box of it — glided by frames as a browser glides it. A glide runs ahead of the script,
   as Chromium's does: told to stop, or put somewhere at once, while one runs, the page comes to rest further on (measured
   26 Dec 26: up to 209 pixels) */
const FRAMES = 20, AHEAD = 150
class Scroller {
  x = 0; y = 0; ahead = 0
  glide: { x: number; y: number; dx: number; dy: number; n: number } | null = null
  far: () => [number, number]
  constructor(far: () => [number, number]) { this.far = far }
  to(o: ScrollToOptions) {
    const [fx, fy] = this.far(), x = Math.min(fx, Math.max(0, o.left ?? this.x)), y = Math.min(fy, Math.max(0, o.top ?? this.y))
    if (this.glide && o.behavior !== 'smooth') this.ahead = Math.sign(this.glide.dy) * AHEAD
    this.glide = o.behavior === 'smooth' ? { x, y, dx: (x - this.x) / FRAMES, dy: (y - this.y) / FRAMES, n: FRAMES } : null
    if (!this.glide) { this.x = x; this.y = y }
  }
  frame() {
    if (this.ahead) { this.y = Math.min(this.far()[1], Math.max(0, this.y + this.ahead)); this.ahead = 0 }
    const g = this.glide; if (!g) return
    if (--g.n) { this.x += g.dx; this.y += g.dy } else { this.x = g.x; this.y = g.y; this.glide = null }
  }
}
interface Look { overflowX?: string; overflowY?: string; paddingLeft?: string; position?: string }
const looks = new Map<Element, Look>(), places = new Map<Element, At>(), scrollers = new Map<Element, Scroller>(), zooms = new Map<Element, number>()
let page = new Scroller(() => [0, 0]), queue: Array<{ n: number; f: FrameRequestCallback }> = [], count = 0

const scaleIn = (el: Element): number => { let z = 1; for (let p: Element | null = el; p; p = p.parentElement) z *= zooms.get(p) ?? 1; return z }
const held = (el: Element) => { for (let p: Element | null = el; p; p = p.parentElement) if (looks.get(p)?.position === 'fixed') return true; return false }
/* where a box stands on the screen now: it is placed on its holder's paper, in that holder's own units */
function rectOf(el: Element): At {
  const [l, t, w, h] = places.get(el)!, up = el.parentElement!, z = scaleIn(el), fixed = looks.get(el)?.position === 'fixed'
  if (up === document.body || fixed) return [l - (fixed ? 0 : page.x), t - (fixed ? 0 : page.y), w * z, h * z]
  const [pl, pt] = rectOf(up), s = scrollers.get(up), k = scaleIn(up)
  return [pl + (l - (s?.x ?? 0)) * k, pt + (t - (s?.y ?? 0)) * k, w * z, h * z]
}
function put(parent: Element, tag: string, at: At, o: { id?: string; cls?: string; look?: Look; holds?: [number, number]; zoom?: number } = {}): HTMLElement {
  const el = document.createElement(tag), [, , w, h] = at, [hw, hh] = o.holds || [w, h], s = new Scroller(() => [Math.max(0, hw - w), Math.max(0, hh - h)])
  if (o.id) el.id = o.id
  if (o.cls) el.className = o.cls
  if (o.cls?.startsWith('chgwin')) el.dataset.standIn = ''   // drawn by hand to be measured, no window behind it (testing/escape-checker.ts)
  if (o.look) looks.set(el, o.look)
  if (o.zoom) zooms.set(el, o.zoom)
  if (o.holds) scrollers.set(el, s)
  places.set(el, at)
  el.getBoundingClientRect = () => new Measure(rectOf(el)) as unknown as DOMRect
  for (const [k, v] of Object.entries({ clientWidth: w, clientHeight: h, offsetWidth: w, offsetHeight: h, offsetLeft: at[0], offsetTop: at[1], scrollWidth: hw, scrollHeight: hh })) Object.defineProperty(el, k, { value: v, configurable: true })
  Object.defineProperty(el, 'scrollLeft', { get: () => s.x, set: v => { s.x = v }, configurable: true })
  Object.defineProperty(el, 'scrollTop', { get: () => s.y, set: v => { s.y = v }, configurable: true })
  el.scrollTo = ((a: ScrollToOptions) => s.to(a)) as any
  el.scrollBy = ((a: ScrollToOptions) => s.to({ ...a, left: s.x + (a.left ?? 0), top: s.y + (a.top ?? 0) })) as any
  parent.append(el)
  return el
}
function screen(w: number, h: number, holds = h) {
  page = new Scroller(() => [0, Math.max(0, holds - h)])
  Object.defineProperty(window, 'innerWidth', { value: w, configurable: true })
  Object.defineProperty(window, 'innerHeight', { value: h, configurable: true })
  Object.defineProperty(window, 'scrollY', { get: () => page.y, configurable: true })
  for (const [k, v] of Object.entries({ clientWidth: w, clientHeight: h, scrollHeight: holds })) Object.defineProperty(document.documentElement, k, { value: v, configurable: true })
  window.scrollTo = ((a: ScrollToOptions) => page.to(a)) as any
  window.scrollBy = ((a: ScrollToOptions) => page.to({ ...a, top: page.y + (a.top ?? 0) })) as any
}
/* the page moves on by `n` frames */
function frames(n: number) {
  for (let i = 0; i < n; i++) {
    page.frame(); for (const s of scrollers.values()) s.frame()
    const now = queue; queue = []; for (const q of now) q.f(0)
  }
}
/* what is drawn on top at a point: what is held to the screen over what scrolls, the last laid over the first, cut off where
   a box round it is */
function onTop(x: number, y: number): Element | null {
  const at = (el: Element) => { const [l, t, w, h] = rectOf(el); return x >= l && x < l + w && y >= t && y < t + h }
  const drawn = (el: Element) => {
    for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) {
      const s = looks.get(p)
      if ((p === el || s?.overflowX || s?.overflowY) && !at(p)) return false
      if (s?.position === 'fixed') break
    }
    return el.id !== 'toastEl'   // a note takes no press (ui/toast.ts)
  }
  return [...places.keys()].filter(drawn).sort((a, b) => +held(a) - +held(b)).at(-1) ?? null
}

beforeEach(() => {
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element) =>
    ({ overflowX: 'visible', overflowY: 'visible', paddingLeft: '0px', scrollSnapType: 'none', position: 'static', ...looks.get(el) }) as any)
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { queue.push({ n: ++count, f }); return count })
  vi.stubGlobal('cancelAnimationFrame', (n: number) => { queue = queue.filter(q => q.n !== n) })
  document.elementFromPoint = onTop
})
const clean = () => { queue = []; looks.clear(); places.clear(); scrollers.clear(); zooms.clear(); document.body.replaceChildren() }
afterEach(() => { window.dispatchEvent(new Event('wheel')); vi.unstubAllGlobals(); vi.restoreAllMocks(); clean() })

/* the change — or its first `wide` pixels — with its ring, inside `room` and clear of each of `over` */
function expectInSight(el: Element, room: At, over: Element[], wide = Infinity) {
  const [l, t, w, h] = rectOf(el), q = { left: l - 3, top: t - 3, right: l + Math.min(w, wide) + 3, bottom: t + h + 3 }
  expect(q.left, 'left').toBeGreaterThanOrEqual(room[0] - .5); expect(q.top, 'top').toBeGreaterThanOrEqual(room[1] - .5)
  expect(q.right, 'right').toBeLessThanOrEqual(room[2] + .5); expect(q.bottom, 'foot').toBeLessThanOrEqual(room[3] + .5)
  for (const c of over) {
    const [cl, ct, cw, ch] = rectOf(c)
    expect(q.left < cl + cw - .5 && q.right > cl + .5 && q.top < ct + ch - .5 && q.bottom > ct + .5, `under ${c.className || c.id}`).toBe(false)
  }
}

const FIXED: Look = { position: 'fixed' }, BOTH: Look = { overflowX: 'auto', overflowY: 'auto' }
/* a phone, the board in its Desktop layout, pinched to `z`: the board itself slides sideways, its list up and down */
function phoneBoard(z = 1) {
  screen(402, 874)
  const board = put(document.body, 'div', [0, 0, 402, 874], { id: 'schedBoard', look: { overflowX: 'auto', overflowY: 'hidden' }, holds: [1180 * z, 874] })
  put(board, 'div', [0, 0, 402, 75], { cls: 'sb-top', look: { position: 'sticky' } })
  const main = put(board, 'div', [0, 75, 1180, 799 / z], { cls: 'sb-main', look: { overflowX: 'auto', overflowY: 'hidden' }, zoom: z })
  const list = put(main, 'div', [0, 0, 860, 799 / z], { cls: 'sb-boardwrap', look: BOTH, holds: [860, 3138] })
  const paper = put(list, 'div', [0, 0, 860, 3138], { cls: 'sb-board' })
  return { board, list, paper, bar: put(document.body, 'div', [12, 811, 378, 51], { cls: 'chgwin bar', look: FIXED }) }
}
/* a desktop's board at 1229 × 800, its changes window at the right */
const BOARD: At = [0, 106, 909, 800]
function deskBoard() {
  screen(1229, 800)
  const board = put(document.body, 'div', [0, 0, 1229, 800], { id: 'schedBoard' })
  put(board, 'div', [0, 0, 1229, 106], { cls: 'sb-top' })
  const list = put(board, 'div', [0, 106, 909, 694], { cls: 'sb-boardwrap', look: BOTH, holds: [909, 2878] })
  return { board, list, win: put(document.body, 'div', [833, 114, 380, 560], { cls: 'chgwin', look: FIXED }) }
}
/* a desktop's week at 1229 × 800, days 564 apart, its changes window at the right */
const WEEK: At = [0, 57, 1229, 765]
function deskWeek() {
  screen(1229, 800, 3000)
  put(document.body, 'div', [0, 0, 1229, 57], { cls: 'topbar', look: FIXED })
  const sheet = put(document.body, 'section', [0, 57, 1229, 2943], { cls: 'page on' })
  const strip = put(sheet, 'div', [0, 0, 1229, 2943], { id: 'eWeek', look: { ...BOTH, paddingLeft: '20px' }, holds: [4613, 2943] })
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => put(strip, 'div', [20 + 564 * i, 0, 550, 2943], { cls: 'day' }))
  put(document.body, 'div', [0, 765, 1229, 35], { cls: 'hscroll on', look: FIXED })
  return { strip, days, win: put(document.body, 'div', [833, 111, 380, 560], { cls: 'chgwin', look: FIXED }) }
}

describe('a pressed change lands in sight — what is read off the page', () => {
  it('a phone, the board in its Desktop layout: the board itself scrolls sideways, and the remark comes in from off the side', () => {
    /* walker B's step 8: LEAD REMARK stood at 626–718 of a 402 screen; the board went down 337 and never across */
    const { board, paper, bar } = phoneBoard(), el = put(paper, 'input', [626, 724.2, 92, 24])
    landChange(el, null); frames(200)
    expectInSight(el, [0, 75, 402, 811], [bar])
    /* by the least it takes: its far edge 8 pixels inside the screen's */
    expect(board.scrollLeft).toBe(718 + 8 - 402)
  })
  /* the read of the second build: panned right to the crew list, the list's own right edge stands at 82 of 402, and bounded by
     that the change stayed off the left; pinched larger, the list was off the screen and nothing went sideways at all */
  for (const z of [0.8, 1, 1.3, 2]) for (const [side, k] of [['left', 0], ['middle', .5], ['right', 1]] as const) {
    it(`…pinched to ${z}, the board at the ${side}: a remark, a crew line and the wide In-time line, from the list's top and its foot`, () => {
      const { board, list, paper, bar } = phoneBoard(z)
      for (const j of [0, 1]) for (const [at, wide] of [[[626, 724, 92, 24]], [[90, 1500, 150, 24]], [[14, 900, 812, 43], 240]] as [At, number?][]) {
        const el = put(paper, 'div', at)
        board.scrollLeft = k * (1180 * z - 402); list.scrollTop = j * (3138 - 799 / z)
        landChange(el, null); frames(200)
        expectInSight(el, [0, 75, 402, 874], [bar], wide)
      }
    })
  }
  it('…and a hidden warning’s own line, in the issues list at the board’s far right that scrolls inside itself (the second walk, step 6)', () => {
    for (const k of [0, .5, 1]) {
      const { board, bar } = phoneBoard(), side = put(board.querySelector('.sb-main')!, 'div', [860, 0, 320, 799], { cls: 'sb-side' })
      const warns = put(side, 'div', [0, 0, 320, 300], { cls: 'sb-warn', look: BOTH, holds: [320, 900] })
      const el = put(warns, 'button', [12, 700, 296, 40], { cls: 'wln' })
      board.scrollLeft = k * 778
      landChange(el, null); frames(200)
      expectInSight(el, [0, 75, 402, 375], [bar], 240)
      clean()
    }
  })
  it('a phone’s crew list pulled out goes back to its tab, for nothing can come clear of it', () => {
    const { paper } = phoneBoard(), el = put(paper, 'input', [626, 724.2, 92, 24])
    document.body.classList.add('ros-open')
    landChange(el, null)
    expect(document.body.classList.contains('ros-open')).toBe(false)
  })
  it('a desktop’s board, a wave’s In-time line as wide as the board, pressed from the board’s foot: it comes to the middle', () => {
    /* walker B's step 4, on the measures read at 1229 × 800 with the list at its foot: the line 1,552 above the screen */
    const { board, list } = deskBoard(), el = put(list, 'div', [17, 526.2, 877, 43])
    list.scrollTop = 2184
    landChange(el, null); frames(200)
    expect(rectOf(el)[1]).toBeCloseTo((106 + 800 - 43) / 2, 5)
    expect(board.scrollLeft).toBe(0)
  })
  it('the week’s own side arrow lies over the schedule too: nothing comes to rest under it', () => {
    /* a large window in the middle of a 1229 screen, the crew list open at the right: a wide box's only room is at the
       left edge, at the arrow's own height */
    screen(1229, 800, 3000)
    put(document.body, 'div', [0, 0, 1229, 100], { cls: 'topbar', look: FIXED })
    const sheet = put(document.body, 'section', [0, 100, 1229, 2900], { cls: 'page on' })
    const strip = put(sheet, 'div', [0, 0, 1229, 2900], { id: 'eWeek', look: { overflowX: 'auto', paddingLeft: '20px' }, holds: [4613, 2900] })
    const days = [0, 1, 2, 3, 4, 5, 6].map(i => put(strip, 'div', [20 + 564 * i, 0, 550, 2900], { cls: 'day' }))
    const el = put(days[2]!, 'div', [358, 326, 312, 15])
    const rail = put(sheet, 'button', [980, 100, 249, 665], { cls: 'ros-rail', look: FIXED })
    put(document.body, 'div', [0, 765, 1229, 35], { cls: 'hscroll on', look: FIXED })
    const arrow = put(document.body, 'button', [0, 381, 14, 70], { cls: 'week-nav prev', look: FIXED })
    const win = put(document.body, 'div', [331, 120, 640, 675], { cls: 'chgwin', look: FIXED })
    strip.scrollLeft = 1128
    landChange(el, strip); frames(200)
    expect(strip.scrollLeft).not.toBe(1128)
    /* clear of the window, and of the arrow at 0–14 by 381–451 */
    expectInSight(el, [0, 100, 1229, 765], [win, arrow, rail])
  })
})

describe('…and the landing looks again once the page stands still', () => {
  /* the read of the second build, its second fault: a line pressed while the page still glided from the last was in sight at
     that instant, so nothing was moved, and the glide carried it off */
  for (const gap of [1, 4, 8, 12, 16]) it(`a second line pressed ${gap} frames into the first one’s glide, in sight as it is pressed: it is in sight at the end`, () => {
    const { list, win } = deskBoard(), far = put(list, 'div', [30, 2400, 128, 24])
    landChange(far, null); frames(gap)
    const near = put(list, 'div', [30, list.scrollTop + 320, 128, 24])
    landChange(near, null); frames(300)
    expectInSight(near, BOARD, [win])
  })
  it('…and one whose start lies under the window wherever it stands is brought back too, the rest of it in sight', () => {
    const { list, win } = deskBoard(), far = put(list, 'div', [450, 2400, 128, 24])
    places.set(win, [10, 120, 380, 560])
    landChange(far, null); frames(6)
    const near = put(list, 'div', [82, list.scrollTop + 320, 732, 24])
    landChange(near, null); frames(300)
    const [, t, , h] = rectOf(near)
    expect(t).toBeGreaterThanOrEqual(106); expect(t + h).toBeLessThanOrEqual(800)
  })
  it('…and on the week, where it is the page that glides', () => {
    const { strip, days, win } = deskWeek(), far = put(days[0]!, 'div', [30, 2300, 128, 14])
    landChange(far, strip); frames(6)
    const near = put(days[0]!, 'div', [30, page.y + 300, 128, 14])
    landChange(near, strip); frames(300)
    expectInSight(near, WEEK, [win])
    expect(strip.scrollLeft).toBe(0)
  })
  it('the page grows above it while it lands: it is brought back in sight', () => {
    const { list, win } = deskBoard(), el = put(list, 'div', [30, 1000, 128, 24])
    landChange(el, null); frames(5)
    places.set(el, [30, 1700, 128, 24]); frames(300)
    expectInSight(el, BOARD, [win])
  })
  it('a thing no list names is drawn over the place: the change comes to rest clear of it, or out from under it', () => {
    const { list, win } = deskBoard(), el = put(list, 'div', [30, 1800, 128, 24])
    const panel = put(document.body, 'div', [0, 380, 300, 200], { cls: 'some-new-panel', look: FIXED })
    put(panel, 'button', [0, 0, 300, 200])
    landChange(el, null); frames(300)
    expectInSight(el, BOARD, [win, panel])
    const under = put(list, 'div', [60, list.scrollTop + 350, 128, 24])
    landChange(under, null); frames(300)
    expectInSight(under, BOARD, [win, panel])
  })
  it('the History bubble, pinned to the change itself, is no cover: nothing moves for it', () => {
    const { list } = deskBoard(), el = put(list, 'div', [30, 300, 128, 24])
    put(document.body, 'div', [20, 420, 300, 60], { cls: 'histbub', look: FIXED })
    landChange(el, null); frames(300)
    expect(list.scrollTop).toBe(0)
  })
  it('a note still sliding in is taken where it will stand, not where it is', () => {
    /* the Board's last row, whole between the note and the screen's foot */
    const { list } = deskBoard(), el = put(list, 'div', [25, 2840, 640, 24])
    const note = put(document.body, 'div', [514, 714, 164, 43], { id: 'toastEl', look: FIXED })
    note.getBoundingClientRect = () => new Measure([514, 722, 164, 43]) as unknown as DOMRect
    list.scrollTop = 2184
    landChange(el, null)
    note.getBoundingClientRect = () => new Measure([514, 714, 164, 43]) as unknown as DOMRect
    frames(300)
    expectInSight(el, BOARD, [note])
    expect(list.scrollTop).toBe(2184)
  })
  it('he takes the page himself while it lands: it is his, and nothing brings it back', () => {
    for (const hand of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      const { list } = deskBoard(), el = put(list, 'div', [30, 1800, 128, 24])
      landChange(el, null); frames(5)
      window.dispatchEvent(new Event(hand)); list.scrollTo({ top: 0, behavior: 'instant' }); frames(300)
      expect(list.scrollTop, hand).toBeLessThanOrEqual(AHEAD)
      clean()
    }
  })
  it('in sight with nothing over it: nothing moves, however often it is looked at', () => {
    const { strip, days } = deskWeek(), el = put(days[0]!, 'div', [300, 300, 128, 14])
    page.y = 100
    landChange(el, strip); frames(300)
    expect([page.y, strip.scrollLeft]).toEqual([100, 0])
  })
  it('less motion asked for: it is simply there, and still looked at again', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q === '(prefers-reduced-motion: reduce)' }))
    const { strip, days, win } = deskWeek(), el = put(days[1]!, 'div', [390, 1500, 128, 14])
    landChange(el, strip)
    expectInSight(el, WEEK, [win])
    places.set(el, [390, 2400, 128, 14]); frames(300)
    expectInSight(el, WEEK, [win])
    expect(strip.scrollLeft).toBe(564)
  })
})
