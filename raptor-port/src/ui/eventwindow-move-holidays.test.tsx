// @vitest-environment jsdom
/* THE WAITING MOVE KEEPS TO THE EVENT PICKED (his D4993; the plan's part A, 2027-01-02-event-window-asks-plan-2.md): THE CALENDAR WINDOW'S HOLIDAYS changed while it waits. Where the event is no
   longer there under its name, the move ends and nothing moves; a change of anything else ends nothing.
   The other roads: the eventwindow-move-*.test.tsx beside this one. */
import { afterEach, describe, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { WAYS, a, day, ended, gear, over, waiting } from '../test-support/eventwindow-move-kit'
import { add, btn, line, pick } from '../test-support/eventwindow-holiday-kit'

withThird()
afterEach(ended)

const holidays = async () => { await gear('settings-days'); if (tid('days-tab-holidays')) await press(tid('days-tab-holidays')) }
const GONE: [string, () => Promise<void>][] = [
  ['deleted', async () => { await line(a); await btn('hol-delete') }],
  ['deleted, and another put in its place', async () => { await line(a); await btn('hol-delete'); await add('Visit', a); await btn('hol-save') }],
  ['deleted, and one of its name put back (it ended at the delete)', async () => { const name = tid('event-move-banner') && (await line(a), (tid('hol-name') as HTMLInputElement).value); await btn('hol-delete'); await add(name!, a); await btn('hol-save') }],
  ['its name changed', async () => { await line(a); await typeIn('[data-testid="hol-name"]', 'Visit'); await btn('hol-save') }],
  ['its dates changed', async () => { await line(a); await pick(day(15)); await btn('hol-save') }],
]
describe.each(WAYS)('%s', (_way, saved) => {
  it.each(GONE)('%s: the move ends, nothing moves', async (_what, road) => { await waiting(saved); await holidays(); await road(); await over() })
})
