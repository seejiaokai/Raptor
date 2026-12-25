// @vitest-environment jsdom
/* MAY HIS OWN UNDO OR REDO OF LEAVE GO? AT RANDOM (D148, D4093, D4069, D4097, D4510), by the roads that cut, move, share out or join a leave above all. The
   answer is worked out apart from the app, by the names of the entries, never by its ids: test-support/undo-leave-random.ts. The seeds are fixed; a seed
   that fails is told whole, press by press. By hand, the roads one by one: undo-leave-pieces.test.ts, and the tables: undo-leave-table*.test.ts. */
import { expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { story, type Tally } from '../test-support/undo-leave-random'

useMsqWorld()
const TIMES = 1   /* (ten for a long run by hand) */
const tally: Tally = {}, seeds = (from: number, n: number) => Array.from({ length: n * TIMES }, (_, i) => from + i)
it.each(seeds(1000, 34))('Saber presses, others from their own devices: %i', s => expect(story(s, tally)).toBeNull(), 60_000)
it.each(seeds(3000, 10))('…any press of his: %i', s => expect(story(s, tally, { roads: false })).toBeNull(), 60_000)
it.each(seeds(5000, 8))('Ranger presses, others from their own devices: %i', s => expect(story(s, tally, { who: 'ranger' })).toBeNull(), 60_000)
it.each(seeds(7000, 14))('Hunter at the same PC, Saber’s list kept: %i', s => expect(story(s, tally, { here: true })).toBeNull(), 60_000)
it.each(seeds(9000, 14))('149’s Leave War on screen at his Undo and his Redo: %i', s => expect(story(s, tally, { here: true, away: true })).toBeNull(), 60_000)
it('the premise: many went, many were refused, and few were left unsure', () => {
  const n = (what: RegExp) => Object.entries(tally).filter(([k]) => what.test(k)).reduce((a, [, v]) => a + v, 0), all = JSON.stringify(tally)
  expect(n(/goes\/goes/), all).toBeGreaterThan(40 * TIMES); expect(n(/refused\/refused/), all).toBeGreaterThan(8 * TIMES); expect(n(/unsure/), all).toBeLessThan(12 * TIMES)
})
