// @vitest-environment jsdom
/* THE RECORD RULE SPEAKS (src/testing/record-rule.ts): a control that changes a published day and leaves no history line is caught, the
   same change with its line is not, and nor is one made on a day still in draft. */
import { beforeEach, expect, it } from 'vitest'
import { signOut, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { as, day, freshDay, out } from '../test-support/waiting-kit'
import { afterSchedMutate, writeText } from '../state/store'
import { commitSchedVoid } from '../state/sched-commit'
import { takeOwed } from './record-rule'

useMsqWorld()
beforeEach(freshDay)
const tick = async () => { settleWorld(); await Promise.resolve(); await Promise.resolve() }
const silent = () => { commitSchedVoid('sched.slot', () => { day().allhands[0].str = '09:59' }); afterSchedMutate() }
it('a change to a published day with no line is caught', async () => {
  as('saber', 9); out(); await tick(); takeOwed(); silent(); await tick()
  const said = takeOwed(); expect(said).toHaveLength(1); expect(said[0]).toMatch(/sched\.slot, day 0: .*09:59/)
})
it('the same change by its own box is not', async () => { as('saber', 9); out(); await tick(); takeOwed(); writeText('ap:0.0.str', '09:59'); await tick(); expect(takeOwed()).toEqual([]) })
it('it is still owed after somebody else changes another box of the day, and after his own next line then: neither can tell it', async () => {
  as('saber', 9); out(); await tick(); takeOwed(); silent(); await tick()
  signOut(); as('hunter', 10); writeText('ap:0.1.str', '06:05'); await tick()
  signOut(); as('saber', 11); writeText('ap:0.1.end', '06:55'); await tick()
  expect(takeOwed()).toHaveLength(1)
})
it('told by its own maker\'s next line, with nobody between, it is owed no more', async () => {
  as('saber', 9); out(); await tick(); takeOwed(); silent(); await tick()
  writeText('ap:0.1.str', '06:05'); await tick(); expect(takeOwed()).toEqual([])
})
it('nor one on a day still in draft', async () => { as('saber', 9); await tick(); takeOwed(); silent(); await tick(); expect(takeOwed()).toEqual([]) })
