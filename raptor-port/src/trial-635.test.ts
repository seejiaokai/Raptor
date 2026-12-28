/* TRIAL 635: fails on a run's first try on purpose, and passes on its second. Taken out again before this goes live. */
import { expect, it } from 'vitest'

it('TRIAL 635 <b>fails first</b>, then passes', () => {
  expect(process.env.GITHUB_RUN_ATTEMPT).not.toBe('1')
})
