// @vitest-environment jsdom
/* ONE ESCAPE, ONE THING: A REQUIRED FIGURE BEING TYPED ON THE LEAVE WAR (D2112, D4258; round 15, stage R4; leavewar/ui/FlyEdit.tsx, chat
   515's file, changed with its word). It heard Escape before everything else on the page, so it closed under a newer window. Kept as it was:
   it writes nothing, the press goes no further, and it answers nothing while the Leave War is off screen. Through the real app. */
import './escape'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, tid, app, doing, escape, goLeaveWar, guardTeardown, press, typeIn } from '../test-support/msq-guard-testkit'
import { DAYSWIN, setDaysWin } from './pops'
import { getFlyPlan } from '../state/flyplan'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { vi.restoreAllMocks(); await guardTeardown() })

const day = '2026-07-20'
const box = () => $('.flyedit, .flypad')
const calendar = () => doing(() => setDaysWin('2026-07-01'))
const open = async () => { await press(tid(`req-p-${day}`), 'the Required cell'); expect(!!box(), 'the premise: the box is up').toBe(true) }
const figures = () => JSON.stringify([getFlyPlan().days[day], getFlyPlan().runs[day]])

describe('the Required cell\'s box', () => {
  it('the Calendar opened over it: Escape closes the Calendar alone, then the box', async () => {
    await app('hunter'); await goLeaveWar(); await open(); await calendar()
    await escape()
    expect([!!DAYSWIN, !!box()]).toEqual([false, true])
    await escape()
    expect(!!box()).toBe(false)
  })
  it('the squadron list opened over it: Escape closes the list alone', async () => {
    await app('hunter'); await goLeaveWar(); await open()
    await doing(() => { $('#sqnMenuBtn')!.click() })
    const list = () => !!$('#sqnMenu .sqm-row')
    expect([list(), !!box()], 'the premise: both are up').toEqual([true, true])
    await escape()
    expect([list(), !!box()]).toEqual([false, true])
  })
  it('opened last, a figure typed: one Escape closes it alone and writes nothing', async () => {
    await app('hunter'); await goLeaveWar(); await calendar(); await open()
    const was = figures()
    const input = $('input.flyedit, .flyedit input')
    if (input) await typeIn('input.flyedit, .flyedit input', '99')
    await escape()
    expect([!!DAYSWIN, !!box(), figures()]).toEqual([true, false, was])
  })
  it('left up behind another page: it neither closes unseen nor takes the Escape of what is in front', async () => {
    await app('hunter'); await goLeaveWar(); await open()
    const was = figures()
    await doing(() => { $('a[data-page="help"]')!.click() }); await calendar()
    const up = !!box()
    await escape()
    expect([!!DAYSWIN, !!box(), figures()]).toEqual([false, up, was])
  })
})
