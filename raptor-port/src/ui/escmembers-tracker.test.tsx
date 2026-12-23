// @vitest-environment jsdom
/* EVERY WINDOW OF THE TRACKER, HELD TO THE ONE PROMISE: one Escape, the newest thing he can see, and that one drawn in front (D2112, D4258) —
   test-support/escmembers.ts says how and why. The table is the guard rail kit's TRK_OPENERS, each opened by what its own control calls. */
import '../ui/escape'
import { afterEach } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, C, ev0, TRK_OPENERS, goTracker, guardTeardown, trkDo } from '../test-support/msq-guard-testkit'
import { holdToThePromise, type Door } from '../test-support/escmembers'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)

const things = Object.fromEntries(Object.entries(TRK_OPENERS).map(([k, open]): [string, Door] => [k, { open: async () => { await goTracker(); await open() } }]))
/* the same details, opened by Enter or a tap: nothing takes them away as a pointer moves on */
things['details he opened'] = { open: async () => { await goTracker(); await trkDo(() => C.showEventBubble(ev0(), $('#board'), true)) } }
holdToThePromise(things, { bubble: 'the event\'s details, following the pointer: they go as it moves on' }, ['showAllOpen', 'pop'])
