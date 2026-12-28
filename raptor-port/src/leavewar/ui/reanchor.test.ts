/* What a unit test can hold of where the grid stands (reanchor.ts; jsdom has no layout). A landing of the grid's own is made
   again on its day (landing.test.tsx); here, a grid that is HIS: how far a redraw's correction moves it, 0 for nothing written. */
import { describe, expect, it } from 'vitest'
import { landingScroll, leftTheLanding, reanchorShift } from './reanchor'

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
    expect(leftTheLanding(5400, 6000, () => 0), 'not laid out').toBe(true)
  })
})
