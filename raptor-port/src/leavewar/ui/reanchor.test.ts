/* What a unit test can hold of where the grid stands (reanchor.ts; jsdom has no layout). A landing of the grid's own is made
   again on its day (landing.test.tsx); here, a grid that is HIS: how far a redraw's correction moves it, 0 for nothing written. */
import { describe, expect, it } from 'vitest'
import { hisDay, hisScroll, landingScroll, leftTheLanding, reanchorShift } from './reanchor'

/* a desktop's redraw with no scroll since the note, the day moved by 25px */
const base = { coarse: false, fromJump: false, colShift: false, cellLeft: 236.5, anchorLeft: 211.5, anchorSl: 6380, nowSl: 6380 }

/* Astra's read of chat 112's fix (19 Nov 26): a scroll between the note and the redraw that applies it is the person's, and is kept. */
describe('a scroll between the note and its redraw is kept', () => {
  it('a 1px key scroll: nothing written, the redraw itself moved nothing', () => {
    expect(reanchorShift({ ...base, colShift: true, cellLeft: 210.53, anchorLeft: 211.53, nowSl: 6381 })).toBe(0)
  })
  it('an 18.4px scroll at 125% and a redraw that moved the day 25px: only the 25px is corrected', () => {
    expect(reanchorShift({ ...base, colShift: true, cellLeft: 211.53 - 18.4 + 25, anchorLeft: 211.53, nowSl: 6398.4 })).toBeCloseTo(25, 6)
  })
})

describe('a grid that is his keeps his first day through a redraw', () => {
  it('desktop: always, and never for a pixel or less', () => {
    expect(reanchorShift(base)).toBe(25)
    expect(reanchorShift({ ...base, cellLeft: 212.4 })).toBe(0)
    expect(reanchorShift({ ...base, cellLeft: 210.6 })).toBe(0)
  })
  it('phone: a flick’s redraw with no jump and no column shift writes nothing', () => {
    expect(reanchorShift({ ...base, coarse: true })).toBe(0)
  })
  it('phone: soon after a jump or a pinch, and for a month drawn on the left at rest, it is put back', () => {
    expect(reanchorShift({ ...base, coarse: true, fromJump: true })).toBe(25)
    expect(reanchorShift({ ...base, coarse: true, colShift: true })).toBe(25)
  })
})

/* Fix read 4's claim 5 (19 Nov 26): the landing rounds down on the screen's own dot grid, and only a scroll that leaves the
   landing clears the "landed" mark — a click on a day cell during the fill no longer does. */
describe('the landing on the screen’s own dots, and what clears it', () => {
  it('at 100% it is the whole-pixel floor it always was', () => {
    expect(landingScroll(6380.53, 1)).toBe(6380)
    expect(landingScroll(6380, 1)).toBe(6380)
    expect(landingScroll(6379.995, 1)).toBe(6380)   // float noise in the sum, not a pixel short
  })
  it('at 125% it floors in 0.8px dots, so the browser’s round-to-nearest never puts the day under the edge', () => {
    /* measured: the day 6062.135px along; the whole-pixel floor 6062 came back as 6062.4, 0.275px under */
    const s = landingScroll(6062.135, 1.25)
    expect(s * 1.25).toBeCloseTo(7577, 6)
    expect(6062.135 - s).toBeGreaterThanOrEqual(0)
    expect(6062.135 - s).toBeLessThan(0.8)
  })
  it('a scroll back where the grid’s own last write left it keeps the mark; any other position clears it', () => {
    expect(leftTheLanding(6061.60009765625, 6061.60009765625)).toBe(false)
    expect(leftTheLanding(6061.6, 6061.60009765625)).toBe(false)
    expect(leftTheLanding(6062.4, 6061.6)).toBe(true)
    expect(leftTheLanding(0, null)).toBe(true)
  })
  it('the browser bringing the grid in to a shorter year is nobody’s scroll; his own scroll in the same moment is his', () => {
    expect(leftTheLanding(5800, 6000, () => 5800), 'at the new end').toBe(false)
    expect(leftTheLanding(5400, 6000, () => 5800), 'short of the new end').toBe(true)
    expect(leftTheLanding(5800, 3000, () => 5800), 'he went to the end himself').toBe(true)
    /* (asked with 0 until 30 Dec 26, which now says that the period fits whole: "not laid out" is null) */
    expect(leftTheLanding(5400, 6000, () => null), 'not laid out').toBe(true)
  })
  it('a period that fits whole has a real end, 0: brought there by the browser, the grid has not left; hidden, there is nothing to go by', () => {
    expect(leftTheLanding(0, 1960, () => 0), 'the window widened').toBe(false)
    expect(leftTheLanding(0, 1960, () => null), 'hidden, or not laid out').toBe(true)
    expect(leftTheLanding(0, 1960, () => 2400), 'his own scroll back to the beginning of one that does not fit').toBe(true)
  })
})

/* his D4792 (30 Dec 26): the place he left the grid at, through a fold and the Manning rows */
describe('the day he goes by, and where its scroll comes out', () => {
  /* forty days, 30 px each, the first one's left side at `from`; the view from 140 to 1000 */
  const days = (from: number, n = 40, w = 30) => [n, (i: number) => ({ left: from + i * w, right: from + (i + 1) * w }), 140, 1000] as const
  it('the first whole day past the names, and how far it stands from them', () => {
    expect(hisDay(...days(-7))).toEqual({ i: 5, off: 3 })
    expect(hisDay(...days(140))).toEqual({ i: 0, off: 0 })
  })
  it('a day a fraction of a pixel under the names is whole (a landing at 125%); one two pixels under is not', () => {
    expect(hisDay(...days(139.725))).toEqual({ i: 0, off: 139.725 - 140 })
    expect(hisDay(...days(138))).toEqual({ i: 1, off: 28 })
  })
  it('days wider than the view: the one across the names\' edge; else the only one in sight', () => {
    expect(hisDay(...days(-500, 3, 900))).toEqual({ i: 0, off: -640 })
    expect(hisDay(...days(300, 3, 900))).toEqual({ i: 0, off: 160 })
  })
  it('never a placeholder: no day in view, no note', () => {
    expect(hisDay(...days(1200)), 'all to the right').toBeNull()
    expect(hisDay(...days(-2000)), 'all to the left').toBeNull()
    expect(hisDay(0, () => ({ left: 0, right: 0 }), 140, 1000)).toBeNull()
  })
  it('nine reads find it in a year', () => {
    let reads = 0
    const [n, at, l, r] = days(-3000, 365)
    hisDay(n, i => { reads++; return at(i) }, l, r)
    expect(reads).toBeLessThanOrEqual(12)
  })
  it('its scroll comes out on the nearest dot of the screen, never past either end', () => {
    expect(hisScroll(6062.6, 1, 9000)).toBe(6063)
    expect(hisScroll(6062.4, 1, 9000)).toBe(6062)
    expect(hisScroll(6062.3, 1.25, 9000) * 1.25).toBeCloseTo(7578, 6)
    expect(hisScroll(-4, 1, 9000)).toBe(0)
    expect(hisScroll(6062, 1, 6000)).toBe(6000)
    expect(hisScroll(12, 1, 0), 'a period that fits whole').toBe(0)
  })
  it('ten folds from the one note are one rounding out, never ten', () => {
    /* each fold moves his day by 0.7 px and each opening moves it back: the scroll is worked out from where he left it */
    const off = 3
    let sl = 100, day = 103   // the day's place in the year
    for (let i = 0; i < 10; i++) { day += i % 2 ? 0.7 : -0.7; sl = hisScroll(sl + (day - sl) - off, 1, 9000); expect(Math.abs(day - sl - off)).toBeLessThanOrEqual(0.5) }
  })
})
