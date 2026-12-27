// @vitest-environment jsdom
/* EVERYTHING A DOOR OF THE APP COUNTS AS OPEN WORK, HELD TO THE ONE PROMISE: one Escape, the newest thing he can see, and that one drawn in
   front (D2112, D4258) — test-support/escmembers.ts says how and why. The table is the guard rail kit's OPEN: a row added there is asked here
   by itself. */
import '../ui/escape'
import { afterEach } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { OPEN, guardTeardown } from '../test-support/msq-guard-testkit'
import { holdToThePromise } from '../test-support/escmembers'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)

const calendars = { goes: 'a form of the Calendar\'s' }, saber = { who: 'saber' as const }
holdToThePromise({ ...OPEN, everywd: { ...OPEN.everywd!, ...calendars }, holiday: { ...OPEN.holiday!, ...calendars },
  newsqn: { ...OPEN.newsqn!, ...saber }, placeedit: { ...OPEN.placeedit!, ...saber }, dispslide: { ...OPEN.dispslide!, ...saber } }, {
  holimport: 'a sheet read into the Calendar window: part of it',
  qualsnew: 'a box typed in on the page',
  clearold: 'a form of the page',
  clearlog: 'a form of the page',
  giveaccess: 'a form of the page',
  unsaved: 'the failed save\'s band',
}, ['lwsheet', 'oilday'])
