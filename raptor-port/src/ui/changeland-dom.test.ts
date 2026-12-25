// @vitest-environment jsdom
/* WHAT THE LANDING READS OFF THE PAGE ([DRAFT-COUNT-HANDOVER], 26 Dec 26 — the walk of the first build): which box scrolls
   the board sideways, and what lies over the week. jsdom lays nothing out, so every box here is given the measure read in
   the running app (a phone of 402 × 874 with the board in its Desktop layout; a desktop of 1229 × 800); where the box
   stands on a real page is e2e/changeswin.spec.ts. The arithmetic is changeland.test.ts. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./pan', async orig => ({ ...(await orig<typeof import('./pan')>()), hsSet: vi.fn(), hsSync: vi.fn(), panForget: vi.fn() }))
import { landChange } from './changeland'
import { hsSet } from './pan'

type Look = { overflowX?: string; overflowY?: string; paddingLeft?: string }
/* a measure as a browser hands it out: its sides are read through it, and a copy by spread holds none of them */
class Measure {
  #at: [number, number, number, number]
  constructor(at: [number, number, number, number]) { this.#at = at }
  get left() { return this.#at[0] } get top() { return this.#at[1] } get width() { return this.#at[2] } get height() { return this.#at[3] }
  get right() { return this.#at[0] + this.#at[2] } get bottom() { return this.#at[1] + this.#at[3] }
  get x() { return this.#at[0] } get y() { return this.#at[1] }
  toJSON() { return {} }
}
const looks = new Map<Element, Look>()
/* a box of the page: where it stands, how it scrolls, how much it holds */
function put(parent: Element, tag: string, at: [number, number, number, number], o: { id?: string; cls?: string; look?: Look; holds?: [number, number]; scrolled?: [number, number] } = {}): HTMLElement {
  const el = document.createElement(tag), [, , width, height] = at
  if (o.id) el.id = o.id
  if (o.cls) el.className = o.cls
  el.getBoundingClientRect = () => new Measure(at) as unknown as DOMRect
  const [w, h] = o.holds || [width, height]
  for (const [k, v] of Object.entries({ clientWidth: width, clientHeight: height, scrollWidth: w, scrollHeight: h, scrollLeft: o.scrolled?.[0] ?? 0, scrollTop: o.scrolled?.[1] ?? 0 })) Object.defineProperty(el, k, { value: v, configurable: true })
  if (o.look) looks.set(el, o.look)
  el.scrollBy = vi.fn() as any
  parent.append(el)
  return el
}
function screen(w: number, h: number, holds = h) {
  Object.defineProperty(window, 'innerWidth', { value: w, configurable: true })
  Object.defineProperty(window, 'innerHeight', { value: h, configurable: true })
  for (const [k, v] of Object.entries({ clientWidth: w, clientHeight: h, scrollHeight: holds })) Object.defineProperty(document.documentElement, k, { value: v, configurable: true })
  window.scrollBy = vi.fn() as any
}
const moved = (f: unknown) => Object.assign({ left: 0, top: 0 }, ...(f as ReturnType<typeof vi.fn>).mock.calls.map(c => c[0]))

beforeEach(() => {
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element) =>
    ({ overflowX: 'visible', overflowY: 'visible', paddingLeft: '0px', scrollSnapType: 'none', ...looks.get(el) }) as any)
})
afterEach(() => { vi.restoreAllMocks(); vi.mocked(hsSet).mockClear(); looks.clear(); document.body.replaceChildren() })

describe('a pressed change lands in sight — what is read off the page', () => {
  it('a phone, the board in its Desktop layout: the board itself scrolls sideways, and the remark comes in from off the side', () => {
    /* walker B's step 8: LEAD REMARK stood at 626–718 of a 402 screen; the board went down 337 and never across */
    screen(402, 874)
    const board = put(document.body, 'div', [0, 0, 402, 874], { id: 'schedBoard', look: { overflowX: 'auto' }, holds: [1180, 874] })
    put(board, 'div', [0, 0, 402, 75], { cls: 'sb-top' })
    const main = put(board, 'div', [0, 75, 860, 799], { cls: 'sb-main', look: { overflowX: 'auto' } })
    const list = put(main, 'div', [0, 75, 860, 799], { cls: 'sb-boardwrap', look: { overflowY: 'auto' }, holds: [860, 3138] })
    const el = put(put(list, 'div', [0, 75, 860, 3138], { cls: 'sb-board' }), 'input', [626, 799.2, 92, 24])
    put(document.body, 'div', [12, 811, 378, 51], { cls: 'chgwin bar' })

    landChange(el, null)

    const across = moved(board.scrollBy).left, down = moved(list.scrollBy).top
    const left = 626 - across, top = 799.2 - down
    expect(left - 3).toBeGreaterThanOrEqual(0)
    expect(left + 92 + 3).toBeLessThanOrEqual(402)
    expect(top - 3).toBeGreaterThanOrEqual(75)
    expect(top + 24 + 3).toBeLessThanOrEqual(811)
    /* by the least it takes: its far edge 8 pixels inside the screen's */
    expect(across).toBe(718 + 8 - 402)
  })

  it('a desktop’s board, a wave’s In-time line as wide as the board, pressed from the board’s foot: it comes to the middle', () => {
    /* walker B's step 4, on the measures read at 1229 × 800 with the list at its foot: the line 1,552 above the screen */
    screen(1229, 800)
    const board = put(document.body, 'div', [0, 0, 1229, 800], { id: 'schedBoard' })
    put(board, 'div', [0, 0, 1229, 106], { cls: 'sb-top' })
    const list = put(board, 'div', [0, 106, 909, 694], { cls: 'sb-boardwrap', look: { overflowY: 'auto' }, holds: [909, 2878], scrolled: [0, 2184] })
    const el = put(list, 'div', [17, -1551.8, 877, 43])
    put(document.body, 'div', [833, 114, 380, 560], { cls: 'chgwin' })

    landChange(el, null)

    const top = -1551.8 - moved(list.scrollBy).top
    expect(top).toBeCloseTo((106 + 800 - 43) / 2, 5)
    expect(moved(board.scrollBy).left).toBe(0)
  })

  it('the week’s own side arrow lies over the schedule too: nothing comes to rest under it', () => {
    /* a large window in the middle of a 1229 screen, the crew list open at the right: a wide box's only room is at the
       left edge, at the arrow's own height */
    screen(1229, 800, 3000)
    put(document.body, 'div', [0, 0, 1229, 100], { cls: 'topbar' })
    const page = put(document.body, 'section', [0, 100, 1229, 2900], { cls: 'page on' })
    const week = put(page, 'div', [0, 100, 1229, 2900], { id: 'eWeek', look: { overflowX: 'auto', paddingLeft: '20px' }, holds: [4613, 2900], scrolled: [1128, 0] })
    const day = put(week, 'div', [20, 100, 550, 2900], { cls: 'day' })
    put(week, 'div', [584, 100, 550, 2900], { cls: 'day' })
    const el = put(day, 'div', [378, 426, 312, 15])
    put(page, 'button', [980, 100, 249, 665], { cls: 'ros-rail' })
    put(document.body, 'div', [0, 765, 1229, 35], { cls: 'hscroll on' })
    put(document.body, 'button', [0, 381, 14, 70], { cls: 'week-nav prev' })
    put(document.body, 'div', [331, 120, 640, 675], { cls: 'chgwin' })

    landChange(el, week)

    expect(vi.mocked(hsSet)).toHaveBeenCalledTimes(1)
    const across = (vi.mocked(hsSet).mock.calls[0]![1] as number) - 1128, down = moved(window.scrollBy).top
    const left = 378 - across, top = 426 - down
    /* clear of the window… */
    expect(left + 312 + 3).toBeLessThanOrEqual(331)
    /* …and of the arrow at 0–14 by 381–451 */
    const underArrow = left - 3 < 14 && top - 3 < 451 && top + 15 + 3 > 381
    expect(underArrow).toBe(false)
  })
})
