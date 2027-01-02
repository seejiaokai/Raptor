/* THE HELPERS OF ui/eventwindow-move.test.tsx AND ui/eventwindow-move-quick.test.tsx ("Move…" in the Leave War's event window with something not saved, in the whole app):
   one suite in two files, so that they run side by side. Each calls withThird() itself and hands `ended` to its own afterEach. */
import { act } from '@testing-library/react'
import { expect } from 'vitest'
import { $, app, doing, goLeaveWar, guardTeardown, press, settle, tid, typeIn } from './msq-guard-testkit'
import { setConflictChecker } from '../command'
import { getState, saveEvent, type EventSave } from '../leavewar/state/store'
import { _timelineEntries } from '../undo/timeline'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

export const day = (n: number) => `2026-07-${n}`, a = day(14)
export const put = (date: string, text: string, more: Partial<EventSave> = {}) => doing(() => { expect(saveEvent({ line: 0, date, scope: 'day', text, was: null, ...more })).toEqual({ ok: true }) })
/** what stands on a day's Event 1 row: its name and its kind, a bar with its dates */
export const on = (iso: string, line = 0) => { const p = getState().period, x = p.bands.find(r => r.line === line && r.from <= iso && iso <= r.to), d = p.days.find(r => r.date === iso)!
  return x ? [x.text, x.kind ?? null, x.from, x.to] : d.events[line] ? [d.events[line], d.eventKinds?.[line] ?? null] : null }
export const steps = () => _timelineEntries().filter(s => !s.undone).length
export const up = () => [tid('event-sheet') !== null, tid('event-move-ask') !== null, tid('event-move-banner') !== null]
export const WINDOW = [true, false, false], CARD = [true, true, false], MOVING = [false, false, true], GRID = [false, false, false]
export const red = () => tid('event-problem')?.textContent ?? null
export const named = (v: string) => typeIn('[data-testid="event-text"]', v)
export const undo = () => press($('#undoBtn'))

/* a press by its own pointer, at a place of its own on the screen: two quick ones at one place are one double press. `made`: when he made it, as the browser writes on it
   (ui/madeat.ts), however late a busy page hears it */
export const one = async (el: Element, kind: 'mouse' | 'touch', x: number, detail = 1, made = performance.now()) => {
  const at = <E extends Event>(e: E): E => Object.defineProperty(e, 'timeStamp', { value: made })
  const o = { bubbles: true, cancelable: true, pointerId: 5, pointerType: kind, isPrimary: true, button: 0, clientX: x, clientY: 300 }
  await act(async () => {
    el.dispatchEvent(at(new PointerEvent('pointerdown', { ...o, buttons: 1 }))); el.dispatchEvent(at(new PointerEvent('pointerup', { ...o, buttons: 0 })))
    el.dispatchEvent(at(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: 300, detail })))
  })
  await settle()
}
/** a day tapped on the grid, away from every button pressed before */
export const land = async (n: number, line = 0) => { await one($(`[data-testid="event-${line}-${day(n)}"]`)!, 'mouse', 900) }

/* Camp, an Off day on Tue 14 Jul, opened from its cell on the grid; "Camp A" typed over it */
export async function camp(typed = true) {
  await app('hunter'); await goLeaveWar(); await put(a, 'Camp', { kind: 'free' })
  await press(tid(`event-0-${a}`)); await press(tid('event-peek-edit')); expect(up()).toEqual(WINDOW)
  if (typed) await named('Camp A')
}

export const ended = async () => { setConflictChecker(null); await guardTeardown() }
