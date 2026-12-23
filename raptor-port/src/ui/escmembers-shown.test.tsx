// @vitest-environment jsdom
/* EVERY WINDOW THAT ONLY SHOWS THINGS, AND THE LEAVE WAR'S OWN, HELD TO THE ONE PROMISE: one Escape, the newest thing he can see, and that
   one drawn in front (D2112, D4258) — test-support/escmembers.ts says how and why. The table is the guard rail kit's SHOWN. The Leave War's
   sheets are one row of it ("lwsheet"), so the ones that work differently are opened here by hand: four that leave the grid working, which
   opened BEHIND an older window until 23 Dec 26, and one that blocks. */
import '../ui/escape'
import { afterEach } from 'vitest'
import { act } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { $, SHOWN, doing, goLeaveWar, guardTeardown, press, settle, tid } from '../test-support/msq-guard-testkit'
import { INPUTS, inpId } from '../engine/inputs'
import { writeInputs } from '../state/store'
import { setPage } from '../state/view'
import { setDayPop, setWeekCal } from './pops'
import { holdToThePromise, type Door } from '../test-support/escmembers'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { (document as any).elementFromPoint = () => null; await guardTeardown() })

async function drag() {
  await goLeaveWar()
  const a = tid(`cell-${PID.ranger}-2026-07-20`)!, b = tid(`cell-${PID.ranger}-2026-07-21`)!
  ;(document as any).elementFromPoint = () => b
  await act(async () => {
    const p = { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }
    a.dispatchEvent(new PointerEvent('pointerdown', p))
    window.dispatchEvent(new PointerEvent('pointermove', { ...p, clientX: 40 }))
    window.dispatchEvent(new PointerEvent('pointerup', p))
    await new Promise(r => setTimeout(r, 2))
  })
  await settle()
}
const balances = async () => { await goLeaveWar(); await press(tid('lw-tab-balances'), 'Balances') }
const gear = async () => { await goLeaveWar(); await press(tid('settings-open'), 'the gear') }
const WAR: Record<string, Door> = {
  'Selected days (does not block)': { open: drag },
  'a person\'s window (does not block)': { open: async () => { await balances(); await press($('[data-testid^="bal-name-"]'), 'a name') } },
  'Grades (does not block)': { open: async () => { await balances(); await press(tid('bal-grades'), 'Grades…') } },
  'the Events list (blocks)': { open: async () => { await goLeaveWar(); await press(tid('settings-open'), 'the gear'); await press(tid('settings-events'), 'Events…') } },
  'the war\'s Settings (blocks)': { open: gear },
  'a counter\'s form (blocks)': { open: async () => { await gear(); await press(tid('counter-add'), '+ Counter') } },
  'one event\'s sheet (blocks)': { open: async () => { await gear(); await press(tid('event-add'), '+ Event') } },
  'a day\'s own window (blocks)': { open: async () => { await goLeaveWar(); await press(tid(`cell-${PID.ranger}-2026-07-20`), 'an empty day') } },
  /* what opens inside a window of the war's: a part of it, and the window keeps Tab (the read of 23 Dec 26) */
  'Open for bidding, its exact days': { open: async () => { await goLeaveWar(); await press(tid('open-chip'), 'Open for bidding'); await press(tid('od-more'), 'exact days') } },
  'the ⋯ menu of Selected days': { open: async () => { await drag(); await press(tid('sel-more'), '⋯') } },
  'a group\'s colours in Settings': { open: async () => { await gear(); await press(tid('gadd-q:scDay'), '+ SC DAY') } },
  'the war\'s Legend': { open: async () => { await goLeaveWar(); await press(tid('legend-open'), 'Legend') } },
}
/* the Calendar itself is what everything is opened beside. "Leave filed on the Inputs page" is opened there by a member, who has no Calendar: here
   by an admin, the same window */
const { days: _days, lwshow: _lwshow, ...shown } = SHOWN
WAR['"Leave filed on the Inputs page" (blocks)'] = { open: async () => {
  const x: any = { remarks: '', mod: '2026-07-01', yr: 2026, allday: true, s: 0, e: 1439, person: PID.ranger, type: 'LL', date: 'Jul 20' }
  inpId(x); await doing(() => writeInputs(() => { INPUTS.unshift(x) }))
  await goLeaveWar(); await press(tid(`cell-${PID.ranger}-2026-07-20`), 'the leave\'s day')
} }
/* the three of the schedule that draw a shade and hold no form */
const sched = (f: () => void) => async () => { await doing(() => setPage('editsched')); await doing(f) }
const SCHED: Record<string, Door> = {
  'Traffic (blocks)': { open: async () => { await sched(() => {})(); await press($('#eWeek [data-air]'), 'a wave\'s Traffic') } },
  'the day\'s details (blocks)': { open: sched(() => setDayPop(0)) },
  'jump to a week (blocks)': { open: sched(() => setWeekCal('view')) },
}
const parts: Record<string, Door> = Object.fromEntries(Object.entries({ ...shown }).map(([k, d]) => [k, /^an untouched "(Every|Add)/.test(k) ? { ...d, goes: 'a form of the Calendar\'s' } : d]))
holdToThePromise({ ...parts, ...WAR, ...SCHED }, {
  trkinfo: 'the event\'s details bubble: it follows the pointer, and goes with the next press',
  'lwday behind another tab': 'the day window asked for out of sight: it joins, and is passed over until he comes back to it',
}, ['lwday', 'Selected days (does not block)', 'the Events list (blocks)'])
