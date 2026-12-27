// @vitest-environment jsdom
/* A MOVE PICKED UP ON ONE SQUADRON'S LEAVE WAR ENDS WHEN ANOTHER IS PICKED (the full check of 27 Dec 26, its sixth reader; pressed on
   the running app: 149's 1 Jan holiday stood on 8 Jan, saved, with no question). "Move…" pressed on 142's event stayed armed after
   the pick, because the period and its open dates read the same on both. */
import { describe, it, expect, afterEach } from 'vitest'
import { fireEvent, act } from '@testing-library/react'
import { withThird } from '../../test-support/msq-world'
import { $, tid, app, press, topPick, guardTeardown, goLeaveWar, settle } from '../../test-support/msq-guard-testkit'
import { worldUnit, getState } from '../state/store'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)
const evs = () => getState().period.days.filter(d => d.events.some(Boolean)).map(d => `${d.date}:${d.events.join('|')}`)
async function armOn142() {
  await app('saber'); await goLeaveWar()
  await press($('[data-testid="event-0-2026-01-01"]'), 'the holiday of 1 Jan')
  if (!tid('event-move')) { const e = tid('event-peek'); if (e) await press(e.querySelector('button')) }
  await press(tid('event-move'), 'Move…')
  expect(tid('event-move-banner'), 'the premise: the move is on').not.toBeNull()
}
describe('D2622 D2593: an event picked up on 142, then 149 picked', () => {
  it('the move ends at the pick', async () => {
    await armOn142(); await topPick('u149'); await settle()
    expect(worldUnit()).toBe('u149')
    expect(tid('event-move-banner'), 'the move of 142 still armed over 149').toBeNull()
  })
  it('a tap on a day of 149 then moves nothing of 149', async () => {
    await armOn142(); await topPick('u149'); await settle()
    const before = evs()
    await new Promise(r => setTimeout(r, 700))
    await act(async () => { fireEvent.click($('[data-testid="event-0-2026-01-08"]')!, { clientX: 320, clientY: 180 }) }); await settle()
    const c = tid('event-move-confirm'); if (c) await press(c)
    expect(evs(), '149\'s holidays and events').toEqual(before)
  })
  it('(control) with no pick, the move stays on', async () => {
    await armOn142(); await settle()
    expect(tid('event-move-banner')).not.toBeNull()
  })
})
