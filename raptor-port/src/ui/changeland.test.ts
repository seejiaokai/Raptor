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
  /* 26 Dec 26, the redesign. This case expected the box's left at 8 — the pan that showed the most of a box no pan shows
     whole. Its start is what is judged now, and it comes clear by the least pan that clears it: 8 pixels beside the window. */
  it('a box no place shows whole: its start comes clear by the least pan; the day left resting where that cannot be', () => {
    const big = at(300, 57, 929, 708), b = at(200, 393, 520, 14)
    const q = rest(b, room({ covers: [big], stops: [0], free: [0, 192] }))
    expect(q.left + 240 + 8).toBe(big.left)
    expect(rest(b, room({ covers: [big], stops: [0], free: [0, 40] })).left).toBe(200)
  })
  /* 26 Dec 26: the 7 rows in sight were 7 of the bare box, the ring's foot under the screen's; they are 4 of the box and
     the ring's own 3 now, so the ring's edge closes what shows */
  it('the board, which cannot pan, under a window that leaves half a box of room at the foot: that half is in sight', () => {
    const big = at(503, 57, 710, 701), b = at(614, 441, 169, 24), r = room({ covers: [big], stops: [], free: null }), q = rest(b, r)
    expect(Math.min(q.bottom + 3, 765) - Math.max(q.top - 3, big.bottom)).toBe(7)
    expect(q.bottom + 3).toBe(765)
  })
  it('a note at the foot and the CREW tab count as covering', () => {
    const tab = at(1195, 150, 34, 90), note = at(400, 700, 420, 40)
    expect(under(rest(at(1100, 160, 126, 14), room({ covers: [tab] })), tab)).toBe(false)
    expect(under(rest(at(427, 710, 128, 14), room({ covers: [WIN, note] })), note)).toBe(false)
  })
  /* THE WALK OF THE FIRST BUILD (25 Dec 26, walker B) — each on the real board's own measures, read in the running app:
     1229 × 800, the board's bar down to 106, its list 0–909 wide, the window at 833–1213 by 114–674 */
  const BOARD = { view: { left: 0, top: 106, right: 909, bottom: 800 }, covers: [at(833, 114, 380, 560)], stops: [], free: null }
  const line = (top: number) => at(17, top, 877, 43)
  it('a line as wide as the board, its end under the window whatever is done: in sight where it stands, nothing moves', () => {
    /* Wednesday's WAVE 1 In-time line as the board opens: it went flush under the bar for 488 pixels more of its 37,711 */
    expect(placeClear(line(632.2), room({ ...BOARD, up: 0, down: 2184 }))).toEqual({ dx: 0, dy: 0 })
    /* and at 1536 × 730 */
    const wide = { view: { left: 0, top: 106, right: 1216, bottom: 730 }, covers: [at(1140, 114, 380, 560)], stops: [], free: null }
    expect(placeClear(at(17, 632.2, 1184, 43), room({ ...wide, up: 0, down: 2203 }))).toEqual({ dx: 0, dy: 0 })
  })
  it('…and out of sight it comes to the middle, its ring whole and its wave’s title over it — never flush under the bar', () => {
    for (const [top, up, down] of [[-300, 900, 1284], [60, 600, 1584], [-1551.8, 2184, 0]] as const) {
      const b = line(top), q = rest(b, room({ ...BOARD, up, down }))
      expect(q.top).toBe((106 + 800 - 43) / 2)
    }
    /* where the list can bring it whole into the strip under the window it still does, as the first build did */
    expect(rest(line(1400), room({ ...BOARD, up: 0, down: 2184 })).top).toBe(674 + 8)
    /* near the list's own start, where it cannot come down to the middle: as far down as the list goes, the ring clear of the bar */
    expect(rest(line(-300), room({ ...BOARD, up: 420, down: 1764 })).top).toBe(120)
  })
  it('a wide row at the list’s foot with a passing note over its middle: it comes clear of the note, its ring’s foot on the screen', () => {
    /* the Board's last Unavailable row, "That seat is empty now" over it: it went down until its ring's foot was off the screen */
    const note = at(514, 714, 164, 43), row = at(25, 740, 860, 40)
    const q = rest(row, room({ ...BOARD, covers: [...BOARD.covers, note], up: 500, down: 0 }))
    expect(q.bottom + 3).toBe(800)
    expect(q.top).toBe(note.bottom)
  })
  it('a strip that only just holds the box and its ring, with no air to spare, still shows it whole', () => {
    /* View-only Sched, a large window in the middle, 20 pixels between the bar and it: a day's note, as wide as its day */
    const big = at(330, 120, 640, 677), note = at(40, 293, 520, 14)
    const q = rest(note, room({ view: { left: 0, top: 100, right: 1229, bottom: 765 }, covers: [big], stops: [0, 564], free: [0, 3384] }))
    expect([q.top - 3, q.bottom + 3]).toEqual([100, 120])
    expect(q.left).toBe(40)
    /* three pixels less, as the real page has it: the box alone is whole in it, and of its ring only the foot is lost */
    const p = rest(note, room({ view: { left: 0, top: 103, right: 1229, bottom: 765 }, covers: [big], stops: [0, 564], free: [0, 3384] }))
    expect([p.top - 3, p.bottom]).toEqual([103, 120])
  })
  it('only a sliver can show: the ring’s own edge is in it, and it is at least a fifth of the place', () => {
    /* a narrow box on the board behind the window, which cannot pan and cannot go down the screen: 8 pixels show over the window */
    const b = at(900, 300, 120, 24), q = rest(b, room({ ...BOARD, view: { ...BOARD.view, right: 1229 }, up: 0, down: 2000 }))
    expect(q.top - 3).toBe(106)
    /* …and for less than a fifth of it nothing moves: it rests where it would with no window — as near the middle as
       the list goes, which here is where it stands */
    const tall = at(900, 300, 120, 60)
    expect(rest(tall, room({ ...BOARD, view: { ...BOARD.view, right: 1229 }, up: 0, down: 2000 }))).toEqual(tall)
  })
  it('a box taller than the screen comes to the middle, as before', () => {
    const b = at(40, 900, 400, 2000)
    expect(placeClear(b, room({ covers: [], down: 5000 })).dy).toBe(900 - (57 + 765 - 2000) / 2)
  })
})
