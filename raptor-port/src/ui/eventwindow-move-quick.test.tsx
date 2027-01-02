// @vitest-environment jsdom
/* "MOVE…" WITH SOMETHING NOT SAVED (his D4993, D4994), IN THE WHOLE APP: A QUICK SECOND PRESS on "Move…" or on an answer of its card. The answers themselves: eventwindow-move.test.tsx. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, press, settle, tid } from '../test-support/msq-guard-testkit'
import { CARD, MOVING, a, camp, day, ended, land, on, one, red, up } from '../test-support/eventwindow-move-kit'

withThird()
afterEach(ended)

describe('a quick second press, at the same place, presses nothing', () => {
  const quick = async (id: string, kind: 'mouse' | 'touch') => {
    /* (what has just come up under a finger takes no tap for half a second: his D4790) */
    await act(async () => { await new Promise(r => setTimeout(r, 650)) })
    const el = tid(id)!, first = performance.now(); await one(el, kind, 300, 1, first)
    /* what lies there now takes it: the card's answer, Save, or the day behind the window */
    return async (under: () => Element | null) => { const u = under(); expect(u, 'something lies under it').not.toBeNull(); await one(u!, kind, 300, 2, first + 150) }
  }
  const DAY = () => $(`[data-testid="event-0-${day(20)}"]`)
  for (const kind of ['touch', 'mouse'] as const) {
    it.each(['event-move', 'event-apply', 'event-delete', 'event-move-save', 'event-move-discard'])(`“Move…”, ${kind}, %s under the second: the card stays, nothing answered, saved or deleted`, async id => {
      await camp(); const again = await quick('event-move', kind); await again(() => tid(id)); expect([up(), on(a), red()]).toEqual([CARD, ['Camp', 'free'], null])
    })
    /* (each of the three may have come under the finger: the grid and the bar have guards of their own besides, Undo only the card's) */
    const UNDER: [string, () => Element | null][] = [['a day of the grid', DAY], ['the move bar’s Cancel', () => tid('event-move-cancel')], ['Undo', () => $('#undoBtn')]]
    for (const [what, under] of UNDER) it.each([['event-move-save', 'Camp A'], ['event-move-discard', 'Camp']])(`%s, ${kind}, ${what} under the second: not pressed, the move waits`, async (id, name) => {
      await camp(); await press(tid('event-move')); const again = await quick(id, kind); await again(under); expect([up(), on(a), on(day(20))]).toEqual([MOVING, [name, 'free'], null])
      if (under === DAY) { await land(20); expect(on(day(20))).toEqual([name, 'free']) }
    })
  }
  it('with a mouse button held the card comes up all the same: only “Discard what you typed?” waits', async () => {
    await camp(); await act(async () => { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 2, buttons: 2 })) })
    await act(async () => { fireEvent.click(tid('event-move')!, { detail: 0 }) }); await settle(); expect(up()).toEqual(CARD)
    await act(async () => { document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 2, buttons: 0 })) })
  })
})
