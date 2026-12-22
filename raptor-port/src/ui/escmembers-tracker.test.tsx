// @vitest-environment jsdom
/* EVERY WINDOW OF THE TRACKER, HELD TO THE ONE PROMISE: one Escape, the newest thing he can see, and that one drawn in front (D2112, D4258) —
   test-support/escmembers.ts says how and why. The table is the guard rail kit's TRK_OPENERS, each opened by what its own control calls. */
import '../ui/escape'
import { afterEach } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { TRK_OPENERS, goTracker, guardTeardown } from '../test-support/msq-guard-testkit'
import { holdToThePromise, type Door } from '../test-support/escmembers'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)

const things = Object.fromEntries(Object.entries(TRK_OPENERS).map(([k, open]): [string, Door] => [k, { open: async () => { await goTracker(); await open() } }]))
holdToThePromise(things, { bubble: 'the event\'s details bubble: it follows the pointer, and goes with the next press' }, ['showAllOpen', 'pop'])
