/* WHERE A PRESSED CHANGE COMES TO REST ([DRAFT-COUNT-HANDOVER], his D99, D107) — the arithmetic of ui/changeland.ts, on the
   real page's own measures at 1229 × 800: days 564 apart, the changes window at 833–1213 by 111–671, the bars' edges at 57
   and 765. Where the box stands on a real page is e2e/changeswin.spec.ts. */
import { describe, expect, it } from 'vitest'
import { placeClear, type Box, type Room } from './changeland'

const at = (left: number, top: number, width: number, height: number): Box => ({ left, top, right: left + width, bottom: top + height })
const WIN = at(833, 111, 380, 560)
const room = (r: Partial<Room> = {}): Room => ({
  view: { left: 0, top: 57, right: 1229, bottom: 765 }, covers: [WIN], up: 600, down: 600, stops: [564, 0, 1128, 1692], free: [0, 3384], ...r,
})
const rest = (b: Box, r: Room) => { const { dx, dy } = placeClear(b, r); return { left: b.left - dx, right: b.right - dx, top: b.top - dy, bottom: b.bottom - dy } }
const under = (b: Box, c: Box) => b.left - 3 < c.right && b.right + 3 > c.left && b.top - 3 < c.bottom && b.bottom + 3 > c.top

describe('a pressed change lands in sight', () => {
  it('in sight with nothing over it, its ring included: nothing moves', () => {
    expect(placeClear(at(427, 200, 128, 14), room())).toEqual({ dx: 0, dy: 0 })
    /* two pixels from the window the ring would run under it */
    expect(placeClear(at(703, 200, 128, 14), room())).not.toEqual({ dx: 0, dy: 0 })
  })
  it('below the fold and clear of the window sideways: only the page scrolls, to the middle', () => {
    const b = at(427, 1100, 128, 14), p = placeClear(b, room({ down: 900 }))
    expect(p).toEqual({ dx: 0, dy: 1100 - (57 + 765 - 14) / 2 })
  })
  it('behind the window: the week pans one whole day, and the box stands in the middle', () => {
    expect(placeClear(at(991, 393, 128, 14), room()).dx).toBe(564)
  })
  it('the fewest days that do it: on a wide screen the third day goes to the second place, not to the front', () => {
    const wide = room({ view: { left: 0, top: 57, right: 1920, bottom: 915 }, covers: [at(1524, 96, 380, 560)], stops: [1128, 0, 564, 1692] })
    expect(placeClear(at(1555, 393, 128, 14), wide).dx).toBe(564)
  })
  it('its day off the side: that day goes to the front', () => {
    expect(placeClear(at(2119, 393, 128, 14), room({ stops: [1692, 0, 564, 1128] })).dx).toBe(1692)
  })
  it('a low window leaves room above it: the page scrolls and the week stays', () => {
    const low = at(833, 400, 380, 260), b = at(991, 393, 128, 14), p = placeClear(b, room({ covers: [low] }))
    expect(p.dx).toBe(0)
    expect(b.bottom - p.dy).toBe(392)
  })
  it('the last day, where the week cannot pan: the strip under the window', () => {
    const b = at(991, 393, 128, 14), r = room({ stops: [0], free: [0, 0] }), q = rest(b, r)
    expect(q.left).toBe(991)
    expect(q.top).toBeGreaterThanOrEqual(WIN.bottom + 3)
    expect(q.bottom).toBeLessThanOrEqual(765 - 3)
  })
  it('a large window over the front day’s right end, no strip: the week pans by part of a day', () => {
    const big = at(503, 60, 710, 704), b = at(427, 393, 128, 14), r = room({ covers: [big], stops: [0, 564], down: 600 }), p = placeClear(b, r)
    expect(p.dx).toBe(b.right + 8 - big.left)
    expect(under(rest(b, r), big)).toBe(false)
    /* …and where the week snaps to its days it may not: what can be seen of the box stays in sight */
    expect(placeClear(b, { ...r, free: null }).dx).toBe(0)
  })
  it('nowhere is clear: the most of the box that can be in sight, the day left resting for a few pixels more', () => {
    const big = at(300, 57, 929, 708), b = at(200, 393, 520, 14)
    expect(rest(b, room({ covers: [big], stops: [0], free: [0, 192] })).left).toBe(8)
    expect(rest(b, room({ covers: [big], stops: [0], free: [0, 40] })).left).toBe(200)
  })
  it('the board, which cannot pan, under a window that leaves half a box of room at the foot: that half is in sight', () => {
    const big = at(503, 57, 710, 701), b = at(614, 441, 169, 24), r = room({ covers: [big], stops: [], free: null }), q = rest(b, r)
    expect(Math.min(q.bottom, 765) - Math.max(q.top, big.bottom)).toBe(7)
  })
  it('a note at the foot and the CREW tab count as covering', () => {
    const tab = at(1195, 150, 34, 90), note = at(400, 700, 420, 40)
    expect(under(rest(at(1100, 160, 126, 14), room({ covers: [tab] })), tab)).toBe(false)
    expect(under(rest(at(427, 710, 128, 14), room({ covers: [WIN, note] })), note)).toBe(false)
  })
  it('a box taller than the screen comes to the middle, as before', () => {
    const b = at(40, 900, 400, 2000)
    expect(placeClear(b, room({ covers: [], down: 5000 })).dy).toBe(900 - (57 + 765 - 2000) / 2)
  })
})
