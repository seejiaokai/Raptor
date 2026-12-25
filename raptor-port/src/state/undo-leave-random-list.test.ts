// @vitest-environment jsdom
/* HIS UNDO LIST AT RANDOM (D148, D4093; docs/undo-contract.md section 4). His own presses alone: every Undo and every Redo goes and gives back what stood.
   With others pressing between: a step that can't go is said once and passed over, so the list never stops moving. How the presses are drawn:
   test-support/undo-leave-random.ts; the seeds are fixed. */
import { expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { alone, listMoves, type Tally } from '../test-support/undo-leave-random'

useMsqWorld()
const TIMES = 1   /* (a longer run by hand: two at most, for a file slows as it grows; past that, other seeds) */
const tally: Tally = {}, seeds = (from: number, n: number) => Array.from({ length: n * TIMES }, (_, i) => from + i)
it.each(seeds(1000, 12))('Saber alone, back and forth: %i', s => expect(alone(s)).toBeNull(), 60_000)
it.each(seeds(3000, 4))('Ranger alone, back and forth: %i', s => expect(alone(s, 'ranger')).toBeNull(), 60_000)
it.each(seeds(5000, 34))('others press between, the list moves to its end: %i', s => expect(listMoves(s, tally)).toBeNull(), 60_000)
it('the premise: many went, and many were refused', () => {
  const all = JSON.stringify(tally)
  expect(tally.went, all).toBeGreaterThan(70 * TIMES); expect(tally.refused, all).toBeGreaterThan(18 * TIMES)
})
