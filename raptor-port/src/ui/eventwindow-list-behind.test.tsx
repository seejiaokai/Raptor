// @vitest-environment jsdom
/* The presets of an open event showing, the Calendar in front, a holiday saved there: the list comes back behind the Calendar. */
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { press, tid } from '../test-support/msq-guard-testkit'
import { add, btn, calendar, camp, d, ended, openCamp } from '../test-support/eventwindow-holiday-kit'
import { standsAt } from '../ui/layers'

withThird()
afterEach(ended)

it('the list stands behind the Calendar', async () => {
  await camp(); await openCamp(); await press(tid('event-edit-types')); expect(tid('event-types-sheet')).not.toBeNull()
  await calendar(); await add('Fair', d); await btn('hol-save')
  expect([tid('event-types-sheet'), tid('events-sheet') !== null]).toEqual([null, true])
  expect(standsAt(tid('win-days')!)!).toBeGreaterThan(standsAt(tid('events-sheet')!)!)
})
