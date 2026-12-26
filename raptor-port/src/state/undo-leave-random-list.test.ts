// @vitest-environment jsdom
/* HIS UNDO LIST AT RANDOM (D148, D4093; docs/undo-contract.md section 4). His own presses alone: every Undo and every Redo goes and gives back what stood.
   How the presses are drawn: test-support/undo-leave-random.ts; the seeds are fixed. */
import { expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { alone } from '../test-support/undo-leave-random'

useMsqWorld()
const TIMES = 1   /* (a longer run by hand: two at most, for a file slows as it grows; past that, other seeds) */
const seeds = (from: number, n: number) => Array.from({ length: n * TIMES }, (_, i) => from + i)
it.each(seeds(1000, 12))('Saber alone, back and forth: %i', s => expect(alone(s)).toBeNull(), 60_000)
it.each(seeds(3000, 4))('Ranger alone, back and forth: %i', s => expect(alone(s, 'ranger')).toBeNull(), 60_000)
