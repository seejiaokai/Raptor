// @vitest-environment jsdom
/* A WINDOW OPENED WITH THE CARET IN A SCHEDULE BOX GIVES THE KEYS BACK TO THE BUTTON THAT OPENED IT (the blind read of 23 Dec 26). The press leaves the
   box first and then acts (ui/textedit.ts boxToLeave), so as the window opened nothing had the keys, and it remembered nobody: closed, the keys
   were nowhere and the next Tab began at the board's first stop. The four below remembered for themselves whoever had the keys: the board itself, the
   menu of the top bar, the windows that leave the bar in reach, and the jump to a date (the blind reads of 24 Dec 26). */
import '../ui/escape'
import { afterEach, describe, expect, it } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, escape, guardTeardown, openBoard, settle } from '../test-support/msq-guard-testkit'
import { notify } from '../state/store'
import { SBDAY, setPage } from '../state/view'
import { AIRKEY, DAYPOP, INSIGHTS, WEEKCAL, setDayPop } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)
/* a mouse's press as a browser makes it: mousedown moves the keys to a button unless refused, then the click */
const mouse = async (el: HTMLElement) => {
  await act(async () => {
    const o = { bubbles: true, cancelable: true, button: 0, detail: 1 }
    el.dispatchEvent(new PointerEvent('pointerdown', { ...o, pointerId: 1, pointerType: 'mouse', isPrimary: true }))
    if (el.dispatchEvent(new MouseEvent('mousedown', o))) el.focus()
    el.dispatchEvent(new PointerEvent('pointerup', { ...o, pointerId: 1, pointerType: 'mouse', isPrimary: true }))
    el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o))
  })
  await settle()
}
const box = () => $('#schedBoard')!.querySelector<HTMLInputElement>('input[data-bfld]')!
const WINDOWS = [
  ['Traffic', '[data-air]', () => AIRKEY],
  ['the day details', '[data-dayinfo], .dinfobtn', () => DAYPOP],
  ['Insights', '#sbInsights', () => INSIGHTS || null],
] as const
describe.each([['the keys nowhere', 'none'], ['the caret in a box, nothing typed', 'held'], ['a time typed and not saved', 'typed']] as const)('%s', (_n, how) => {
  it.each(WINDOWS)('%s, opened by a mouse and closed by Escape', async (_w, sel, up) => {
    await app(); await openBoard()
    const btn = () => $('#schedBoard')!.querySelector<HTMLElement>(sel)!
    expect(!!btn(), 'the premise: its button').toBe(true)
    if (how !== 'none') await act(async () => box().focus())
    if (how === 'typed') await act(async () => { box().value = '0333'; box().dispatchEvent(new Event('input', { bubbles: true })) })
    await mouse(btn())
    expect(up() != null, 'the premise: open').toBe(true)
    await escape()
    expect(up() ?? null).toBe(null)
    const a = document.activeElement as HTMLElement
    expect(a.matches(sel), 'the keys on ' + a.outerHTML.slice(0, 90)).toBe(true)
  })
})
it('a later window opened with the keys nowhere is not given the button of an earlier press', async () => {
  await app(); await openBoard()
  await act(async () => box().focus())
  await mouse($('#schedBoard')!.querySelector<HTMLElement>('[data-air]')!)
  await escape()
  await act(async () => { (document.activeElement as HTMLElement).blur() })
  await act(async () => { setDayPop(0); notify() }); await settle()
  expect(DAYPOP, 'the premise: open').toBe(0)
  await escape()
  expect(document.activeElement).toBe(document.body)
})

const at = () => document.activeElement as HTMLElement
const onIt = (sel: string) => expect(at().matches(sel), 'the keys on ' + at().outerHTML.slice(0, 120)).toBe(true)
describe.each([['the keys nowhere', false], ['the caret in a box of the schedule', true]] as const)('%s', (_n, held) => {
  const inWeek = async () => {
    await app(); await doing(() => setPage('editsched'))
    const b = $('#eWeek')!.querySelector<HTMLElement>('.day[data-day="0"] [data-txt]')!
    expect(!!b, 'the premise: a box of the week').toBe(true)
    if (held) { await act(async () => b.focus()); expect(at(), 'the premise: the caret').toBe(b) }
  }
  it('the Scheduler Board, opened from a day’s date and closed by Escape', async () => {
    await inWeek(); await mouse($('#eWeek')!.querySelector<HTMLElement>('[data-sbday="0"]')!)
    expect(SBDAY, 'the premise: open').toBe(0)
    await escape(); expect(SBDAY).toBe(null); onIt('[data-sbday="0"]')
  })
  it('the menu of the top bar', async () => {
    await inWeek(); await mouse($('#burger')!)
    expect($('#drawer.open'), 'the premise: open').not.toBeNull()
    await escape(); expect($('#drawer.open')).toBeNull(); onIt('#burger')
  })
  it('Traffic, Undo pressed over it, then Escape', async () => {
    await app(); await openBoard()
    if (held) await act(async () => box().focus())
    await mouse($('#schedBoard')!.querySelector<HTMLElement>('[data-air]')!); expect(AIRKEY != null, 'the premise: open').toBe(true)
    const u = $('#sbUndo') as HTMLButtonElement; u.disabled = false
    await act(async () => u.focus()); expect(at(), 'the premise: the keys on Undo').toBe(u)
    await escape(); expect(AIRKEY).toBe(null); onIt('[data-air]')
  })
  it('the jump to a date, from the board’s bar, closed by a press outside it', async () => {
    await app(); await openBoard()
    if (held) await act(async () => box().focus())
    const btn = $('#sbCal')!
    expect(!!btn, 'the premise: its button').toBe(true)
    await mouse(btn); expect(WEEKCAL, 'the premise: open').toBe('board')
    await act(async () => { await new Promise(r => setTimeout(r, 5)) })
    expect(at().closest('#weekCal'), 'the premise: it has the keys').not.toBeNull()
    await mouse($('#weekCal')!); expect(WEEKCAL).toBe(false); onIt('#sbCal')
  })
})
