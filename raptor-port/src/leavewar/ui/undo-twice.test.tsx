// @vitest-environment jsdom
/* TWO QUICK PRESSES OF WHAT STOOD THERE ALL ALONG (a blind read, 25 Dec 26). The second tap of a double tap presses nothing in what CAME under
   the finger (gridguard.ts useSwapGuard). Undo stood there before the first press, so Undo twice takes back two steps though the first made one
   Leave War window take another's place; and so with Redo, and with two standing buttons side by side. */
import '../../ui/escape'
import { act } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { $, app, doing, goLeaveWar, guardTeardown, settle, tid } from '../../test-support/msq-guard-testkit'
import { useMsqWorld } from '../../test-support/msq-world'
import { writeInputs } from '../../state/store'
import { changeAbsenceById, openDates, placeApproved, recordsAt, setCell } from '../state/store'
import { leaveInputsAt } from '../sync'
import { ownClock } from '../testkit'

useMsqWorld()
/* the time between two taps is the test's own, never the machine's (testkit `ownClock`) */
const { wait } = ownClock()
const pointed = document.elementFromPoint
afterEach(async () => { document.elementFromPoint = pointed; vi.restoreAllMocks(); await guardTeardown() })
const R = 'bane', D = '2026-07-24'
const tap = async (at: Element, x = 900, y = 20) => {
  const ev = { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: x, clientY: y }
  await act(async () => { at.dispatchEvent(new PointerEvent('pointerdown', ev)) })
  await act(async () => { at.dispatchEvent(new PointerEvent('pointerup', ev)) })
  await act(async () => { at.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: x, clientY: y })) })
  await settle()
}
function leave(name: string, s: number, e: number) {
  expect(placeApproved([{ personId: R, date: '2026-07-29' }], 'LL', { remarks: name }).approved).toBe(1)
  expect(writeInputs(() => { const r = leaveInputsAt(R, '2026-07-29').find(x => String(x.remarks) === name) as any; delete r.half; delete r.endDate; r.date = 'Jul 24'; r.allday = false; r.s = s; r.e = e })).toBe(true)
}
const find = (n: string) => leaveInputsAt(R, D).find(r => String(r.remarks) === n) as any
const day = () => [...leaveInputsAt(R, D).map(r => `approved ${r.remarks}`), ...recordsAt(R, D).map(r => `${(r as any).state} ${(r as any).remarks}`)].sort()

describe('Undo pressed twice, a Leave War window up', () => {
  const start = async () => {
    await app('saber'); await goLeaveWar()
    await doing(() => { expect(openDates('2026-07-01', '2026-07-31')).toBe('set'); leave('Dentist', 480, 540); leave('Bank', 600, 660) })
  }
  it.each<[number, string]>([[250, 'quick'], [900, 'slow']])('Dentist refused, Bank deleted from the list; Undo, Undo %d ms later (%s): both are back', async ms => {
    await start()
    await doing(() => { expect(changeAbsenceById(R, D, String(find('Dentist').iid), 'refused')).toBeNull() })
    await tap(tid(`cell-${R}-${D}`)!, 300, 400)
    expect(tid('daylist'), 'the list is up').not.toBeNull()
    await wait(700)
    await tap(tid(`dl-remove-${find('Bank').iid}`)!, 420, 600)
    expect([!!tid('daylist'), !!tid('bid-picker')], 'the one-day window in its place').toEqual([false, true])
    expect(day()).toEqual(['refused Dentist'])
    await wait(900)
    expect(($('#undoBtn') as HTMLButtonElement).disabled).toBe(false)
    await tap($('#undoBtn')!)
    expect(day(), 'the first Undo').toEqual(['approved Bank', 'refused Dentist'])
    await wait(ms)
    await tap($('#undoBtn')!)
    expect(day(), 'the second Undo').toEqual(['approved Bank', 'approved Dentist'])
  })
  /* (the blind pair's redesign, 29 Dec 26: what stood there is each press's own to say, never the newest one's) */
  it('Undo twice, the second press down before the first one\'s click is heard: both steps are taken', async () => {
    await start()
    await doing(() => { expect(changeAbsenceById(R, D, String(find('Dentist').iid), 'refused')).toBeNull() })
    await tap(tid(`cell-${R}-${D}`)!, 300, 400); await wait(700)
    await tap(tid(`dl-remove-${find('Bank').iid}`)!, 420, 600); await wait(900)
    const undo = $('#undoBtn')!
    const on = (type: string, id: number) => act(async () => { undo.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: true, button: 0, clientX: 900, clientY: 20, detail: type === 'click' ? 1 : 0 })) })
    await on('pointerdown', 7); await on('pointerup', 7); await on('pointerdown', 8)
    await on('click', 7); await settle()
    expect(day(), 'the first Undo').toEqual(['approved Bank', 'refused Dentist'])
    await on('pointerup', 8); await on('click', 8); await settle()
    expect(day(), 'the second Undo').toEqual(['approved Bank', 'approved Dentist'])
  })
  it('Redo twice, 0.25 s apart, the list up as the first takes Bank away', async () => {
    await start()
    await doing(() => { expect(changeAbsenceById(R, D, String(find('Bank').iid), 'removed')).toBeNull() })
    await doing(() => { expect(setCell(R, '2026-07-22', 'OL')).toBe(true) })
    await tap($('#undoBtn')!); await wait(700); await tap($('#undoBtn')!); await wait(700)
    expect(day()).toEqual(['approved Bank', 'approved Dentist'])
    await tap(tid(`cell-${R}-${D}`)!, 300, 400)
    expect(tid('daylist')).not.toBeNull()
    await wait(700)
    await tap($('#redoBtn')!)
    expect(day()).toEqual(['approved Dentist'])
    await wait(250)
    await tap($('#redoBtn')!)
    expect(recordsAt(R, '2026-07-22').length, 'the second Redo: the bid of the 22nd is back').toBe(1)
  })

  /* Undo from 880 to 908, Redo beside it from there; where Redo stood before the first press is said by each test */
  const sideBySide = (redoAt: () => number) => {
    const box = (left: number, w: number) => ({ left, right: left + w, top: 5, bottom: 35, x: left, y: 5, width: w, height: 30, toJSON: () => ({}) }) as DOMRect
    const undo = $('#undoBtn')!, redo = $('#redoBtn')!
    vi.spyOn(undo, 'getBoundingClientRect').mockImplementation(() => box(880, 28))
    vi.spyOn(redo, 'getBoundingClientRect').mockImplementation(() => box(redoAt(), 28))
    document.elementFromPoint = x => (x >= 880 && x < 908 ? undo : x >= redoAt() && x < redoAt() + 28 ? redo : document.body)
  }
  const bankDeleted = async () => {
    await start()
    await doing(() => { expect(changeAbsenceById(R, D, String(find('Dentist').iid), 'refused')).toBeNull() })
    await tap(tid(`cell-${R}-${D}`)!, 300, 400); await wait(700)
    await tap(tid(`dl-remove-${find('Bank').iid}`)!, 420, 600); await wait(900)
  }
  it('Undo, then Redo beside it 0.25 s later: both are done', async () => {
    await bankDeleted(); sideBySide(() => 908)
    await tap($('#undoBtn')!, 900, 20)
    expect(day()).toEqual(['approved Bank', 'refused Dentist'])
    await wait(250)
    await tap($('#redoBtn')!, 912, 20)
    expect(day(), 'Redo took Bank away again').toEqual(['refused Dentist'])
  })
  it('a button that slid under the finger as the window changed is not pressed', async () => {
    await bankDeleted()
    let at = 920
    sideBySide(() => at)
    await tap($('#undoBtn')!, 900, 20)
    expect(day()).toEqual(['approved Bank', 'refused Dentist'])
    at = 908
    await wait(250)
    await tap($('#redoBtn')!, 912, 20)
    expect(day()).toEqual(['approved Bank', 'refused Dentist'])
  })
})
