// @vitest-environment jsdom
/* ONE ESCAPE OVER THE LEAVE WAR'S "SELECTED DAYS" CLOSES ONE THING, WHAT OPENED LAST (D2112, D4258; round 15's fix round, stage
   4; the twin of msq-sqnlist-escape-over-input.test.tsx). The sheet hears Escape first on the page. The top bar's squadron
   list, the Tracker's question and the app's floating windows were each missing from what it stood aside for: one press closed
   the window behind, saving its words, and left the newer thing up, or closed both. Through the real app. */
import './escape'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { $, tid, app, C, chartEdit, doing, escape, goLeaveWar, goTracker, guardTeardown, press, settle, typeIn } from '../test-support/msq-guard-testkit'
import { inputLine, of, tapLine } from '../test-support/msq-guard-drops-kit'
import { BELLLIST, DAYSWIN, OILLIST, setDaysWin, setOilList } from './pops'
import { commitInput, draftOf } from './inputedit'
import { tapDay } from './datecal-testkit'
import * as W from '../leavewar/state/store'
import { activeEnvelope, setConflictChecker } from '../command'
import { tapClock } from '../leavewar/ui/secondtap'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { setConflictChecker(null); vi.restoreAllMocks(); await guardTeardown() })

const pid = PID.ranger, day = '2026-07-20'
const panel = () => tid('select-sheet')
const saved = () => (W.recordsAt(pid, day)[0] as { remarks?: string } | undefined)?.remarks
async function war() {
  await goLeaveWar()
  await doing(() => { expect(W.setCell(pid, day, 'LL', { remarks: 'Trip' })).toBe(true) })
}
async function drag() {
  const a = tid(`cell-${pid}-${day}`)!, b = tid(`cell-${pid}-2026-07-21`)!
  ;(document as any).elementFromPoint = () => b
  await act(async () => {
    const p = { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }
    a.dispatchEvent(new PointerEvent('pointerdown', p))
    window.dispatchEvent(new PointerEvent('pointermove', { ...p, clientX: 40 }))
    window.dispatchEvent(new PointerEvent('pointerup', p))
    await new Promise(r => setTimeout(r, 2))
  })
  await settle()
  ;(document as any).elementFromPoint = () => null
  expect(panel(), 'the premise: Selected days is open').not.toBeNull()
  await typeIn('[data-testid="sel-remarks"]', 'Private')
}

it('the squadron list over it: the first press closes the list alone, the next the window', async () => {
  await app('hunter'); await war(); await drag()
  await press($('#sqnMenuBtn'), 'the squadron button')
  expect($('#sqnMenu'), 'the premise: the list is open').not.toBeNull()
  await escape()
  expect([!!$('#sqnMenu'), !!panel(), saved()]).toEqual([false, true, 'Trip'])
  await escape()
  expect([!!panel(), saved()]).toEqual([false, 'Private'])
})

it('the Tracker\'s question over the bell and the window: question, bell, window', async () => {
  await app('hunter'); await goTracker(); await chartEdit(); await war(); await drag()
  await tapLine(inputLine(PID.hunter, 'u149', of('u149')))
  await vi.waitFor(() => expect(C.dlg?.msg).toContain('Save them before switching'), { timeout: 5000 })
  const up = () => [!!C.dlg, BELLLIST, !!panel(), saved()]
  expect(up()).toEqual([true, true, true, 'Trip'])
  await escape()
  expect(up()).toEqual([false, true, true, 'Trip'])
  await escape()
  expect(up()).toEqual([false, false, true, 'Trip'])
  await escape()
  expect(up()).toEqual([false, false, false, 'Private'])
})

const calendar = () => doing(() => setDaysWin('2026-07-01'))
const up = () => [!!panel(), !!DAYSWIN]
const keys: Record<string, () => HTMLElement | null> = {
  'its Remarks box': () => tid('sel-remarks'),
  'the sheet, not in a box': () => tid('sel-cancel'),
  'the Calendar': () => tid('days-next'),
  neither: () => null,
}
const place = (where: string) => act(async () => {
  (document.activeElement as HTMLElement | null)?.blur()
  const at = keys[where]!()
  at?.focus()
  expect(document.activeElement).toBe(at ?? document.body)
})
describe.each(Object.keys(keys))('Selected days and the Calendar, the keys in %s', where => {
  it('the Calendar opened last closes first', async () => {
    await app('hunter'); await war(); await drag(); await calendar(); await place(where)
    await escape()
    expect([...up(), saved()]).toEqual([true, false, 'Trip'])
    await escape()
    expect([...up(), saved()]).toEqual([false, false, 'Private'])
  })
  it('Selected days opened last closes first', async () => {
    await app('hunter'); await war(); await calendar(); await drag(); await place(where)
    await escape()
    expect([...up(), saved()]).toEqual([false, true, 'Private'])
    await escape()
    expect(up()).toEqual([false, false])
  })
  it('the Calendar opened first, then pressed: it closes first', async () => {
    await app('hunter'); await war(); await calendar(); await drag()
    await act(async () => { fireEvent.pointerDown(tid('win-days')!) })
    await place(where)
    await escape()
    expect([...up(), saved()]).toEqual([true, false, 'Trip'])
    await escape()
    expect(up()).toEqual([false, false])
  })
  it('words refused at the close: a press the Calendar takes is not the second press', async () => {
    let now = 0
    vi.spyOn(tapClock, 'now').mockImplementation(() => now)
    await app('hunter'); await war(); await drag()
    setConflictChecker(() => (activeEnvelope()?.type === 'lw.reqmeta' ? 'conflict' : null))
    await escape()
    expect(tid('sel-blocked')?.textContent).toContain('again to close without saving it.')
    await calendar(); await place(where)
    now += 600
    await escape()
    expect([...up(), saved()]).toEqual([true, false, 'Trip'])
    expect(tid('sel-blocked')?.textContent).toContain('again to close without saving it.')
    now += 600
    await escape()
    expect([...up(), saved()]).toEqual([false, false, 'Trip'])
  })
})

it('two floating windows over it: three presses, three things, newest first', async () => {
  await app('hunter'); await war(); await drag(); await calendar()
  await doing(() => setOilList({ from: '2026-07-14', to: '2026-07-14', name: 'Test Day' }))
  await place('its Remarks box')
  const all = () => [!!OILLIST, !!DAYSWIN, !!panel()]
  expect(all()).toEqual([true, true, true])
  for (const left of [[false, true, true], [false, false, true], [false, false, false]]) {
    await escape()
    expect(all()).toEqual(left)
  }
})

/* A box on the page outside both keeps its press from the floating window (ui/FloatWindow.tsx), so there the sheet answers as
   it always has: the press is never lost between the two. */
it('the keys in a box on the page behind both: one thing still closes', async () => {
  await app('hunter'); await war(); await drag(); await calendar()
  const box = [...document.querySelectorAll<HTMLElement>('#page-leavewar input, #page-leavewar select')].find(n => !n.closest('.bidsheet, .floatwin, [hidden]'))!
  await act(async () => { box.focus() })
  expect(document.activeElement).toBe(box)
  await escape()
  expect(up().filter(Boolean)).toHaveLength(1)
})

/* THE OIL LIST A SAVED HOLIDAY OPENS OVER THE EVENTS LIST (chat 514, 22 Dec 26). Saving a PH from the Events list draws the list
   again and opens the OIL list over it in one go, the keys in the OIL list. The Events list took it for one already there:
   Tab threw the keys onto the window behind, and Escape closed that one. */
describe('the OIL list opened by a holiday saved from the Events list', () => {
  const both = () => [!!OILLIST, !!tid('events-sheet')]
  const inOil = () => !!document.activeElement?.closest('[data-testid="win-oilday"]')
  const tab = (shiftKey = false) => act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Tab', shiftKey }) })
  async function holiday() {
    await app('hunter')
    await doing(() => { commitInput(null, draftOf({ person: pid, type: 'Duty', title: 'Guard', date: 'Jul 15', yr: 2026, allday: true, remarks: '' }), [pid]) })
    await goLeaveWar()
    await press(tid('settings-open'), 'the gear')
    await press([...document.querySelectorAll('button')].find(b => b.textContent?.startsWith('Events')) ?? null, 'Events…')
    await press(tid('events-add'), '＋ Event')
    await press([...document.querySelectorAll('[data-testid^="event-quick-"]')].find(b => b.textContent?.startsWith('P')) ?? null, 'PH')
    await act(async () => { tapDay('2026-07-15', 'event') })
    await press(tid('event-apply'), 'Save')
    expect([...both(), inOil()], 'the premise: both are up, the keys in the OIL list').toEqual([true, true, true])
  }
  it('Escape closes the OIL list, then the Events list', async () => {
    await holiday()
    await escape()
    expect(both()).toEqual([false, true])
    await escape()
    expect(both()).toEqual([false, false])
  })
  it('Tab and Shift+Tab leave the keys in the OIL list; from the page they still come into the Events list', async () => {
    await holiday()
    for (const back of [false, true]) {
      await act(async () => { tid('win-oilday')!.querySelector<HTMLElement>('.win-x')!.focus() })
      await tab(back)
      expect(inOil(), `the keys left the OIL list (Shift ${back})`).toBe(true)
    }
    await act(async () => { (document.activeElement as HTMLElement).blur() })
    await tab()
    expect(!!document.activeElement?.closest('[data-testid="events-sheet"]')).toBe(true)
  })
  it('an OIL list already up when the Events list opens is under it: Tab comes back to the Events list', async () => {
    await app('hunter'); await goLeaveWar()
    await doing(() => setOilList({ from: '2026-07-14', to: '2026-07-14', name: 'Test Day' }))
    await press(tid('settings-open'), 'the gear')
    await press([...document.querySelectorAll('button')].find(b => b.textContent?.startsWith('Events')) ?? null, 'Events…')
    await act(async () => { tid('win-oilday')!.querySelector<HTMLElement>('.win-x')!.focus() })
    await tab()
    expect(inOil()).toBe(false)
    await escape()
    expect(both()).toEqual([true, false])
  })
})
