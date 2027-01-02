// @vitest-environment jsdom
/* THE FRESH-ADD BOX REPAINTS ITSELF, NOT THE PAGE (5 Sep 26 — the owner's
   phone recording: a black screen for ~1s after a fling, ~6s after a week
   load). Every week load accepts a few inputs into the ground programme, each
   add flashes its ~6s box with two timers, and each timer used to fire a full
   notify() for the board AND the edit week — a dozen repaints in one second,
   rebuilding seven day strings each time, for a box the week never draws.
   The timers now re-hang the decoration only. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { markStructuralAdd, SCHED } from '../engine/publish'
import { moveProgRow } from '../engine/reorder'
import { ensureRowIds, posKey } from '../engine/rowids'
import { FRESHADD, FRESHOUT, FRESH_MS, FRESH_FADE_MS, flashAdded } from './view'

describe('the fresh-add flash', () => {
  const saved = { paint: HOOKS.paintFreshAdds, week: HOOKS.renderEditWeek, board: HOOKS.renderScheduler }
  let paints = 0, renders = 0
  beforeEach(() => {
    vi.useFakeTimers(); paints = 0; renders = 0
    HOOKS.paintFreshAdds = () => { paints++ }
    HOOKS.renderEditWeek = () => { renders++ }
    HOOKS.renderScheduler = () => { renders++ }
    FRESHADD.clear(); FRESHOUT.clear()
  })
  afterEach(() => { vi.useRealTimers(); HOOKS.paintFreshAdds = saved.paint; HOOKS.renderEditWeek = saved.week; HOOKS.renderScheduler = saved.board })

  it('five inputs accepted on a week load: the fade and the removal re-hang the box and never repaint the page', () => {
    for (let i = 0; i < 5; i++) flashAdded(`gr:0.${i}.prog`)
    expect(FRESHADD.size).toBe(5)
    vi.advanceTimersByTime(FRESH_MS - FRESH_FADE_MS)
    expect(FRESHOUT.size, 'all five enter the fade together').toBe(5)
    expect(renders, 'no full repaint at the fade').toBe(0)
    expect(paints).toBe(5)
    vi.advanceTimersByTime(FRESH_FADE_MS)
    expect(FRESHADD.size).toBe(0); expect(FRESHOUT.size).toBe(0)
    expect(renders, 'no full repaint at the removal either').toBe(0)
    expect(paints).toBe(10)
  })

  /* an input rejected and accepted again is a line that comes a second time (D4882): the first coming's timers must not end the second's ring */
  it('ringed again five seconds after the first: the whole time over again', () => {
    flashAdded('gr:0.r1.prog'); vi.advanceTimersByTime(FRESH_MS - 300); expect(FRESHOUT.size, 'fading').toBe(1)
    flashAdded('gr:0.r1.prog'); expect([FRESHADD.size, FRESHOUT.size]).toEqual([1, 0])
    vi.advanceTimersByTime(FRESH_MS - FRESH_FADE_MS - 100); expect([FRESHADD.size, FRESHOUT.size], 'still steady').toEqual([1, 0])
    vi.advanceTimersByTime(FRESH_FADE_MS + 100); expect([FRESHADD.size, FRESHOUT.size]).toEqual([0, 0])
  })

  /* the ring is kept by the line's own name, not by its place, which a drag inside the six seconds gives to another line */
  it('a line added to the Common Programme and dragged at once: the ring goes with it', () => {
    const was = DAYS[0].allhands, flash = HOOKS.flashAdded
    HOOKS.flashAdded = flashAdded
    try {
      DAYS[0].allhands = [{ prog: 'SODB', str: '07:00' }, { prog: 'NEW', str: '' }]; ensureRowIds(DAYS)
      markStructuralAdd('ap:0.1.prog'); expect(moveProgRow(0, 1, 0)).toBe(true)
      expect([DAYS[0].allhands[0].prog, [...FRESHADD].map(k => posKey(k, DAYS))]).toEqual(['NEW', ['ap:0.0.prog']])
    } finally { DAYS[0].allhands = was; HOOKS.flashAdded = flash; Object.assign(SCHED, { pending: {}, changes: {}, added: {} }) }
  })
})
