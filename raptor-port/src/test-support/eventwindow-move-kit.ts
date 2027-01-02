/* THE HELPERS OF ui/eventwindow-move*.test.tsx ("Move…" in the Leave War's event window with something not saved, and the move waiting for a day, in the whole app): one suite in
   several files, so that they run side by side. Each calls withThird() itself and hands `ended` to its own afterEach. */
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

/* THE MOVE WAITING ON AN EVENT OF 14 JUL, the two ways it comes to wait: "Move…" with nothing changed, and "Save and move" */
export const WAYS = [['“Move…” with nothing changed', false], ['“Save and move”', true]] as const
/** …on Camp, or on "Camp A", as saved then: its name */
export async function waiting(saved: boolean) {
  await camp(saved); await press(tid('event-move')); if (saved) await press(tid('event-move-save'))
  const name = saved ? 'Camp A' : 'Camp'; expect([up(), on(a)], 'the move waits').toEqual([MOVING, [name, 'free']]); return name
}
/** every event of the period on screen, its name, kind and place */
export const events = () => { const p = getState().period; return JSON.stringify([p.bands.map(b => [b.line, b.from, b.to, b.text]).sort(), p.days.flatMap(d => d.events.map((t, l) => [d.date, l, t, d.eventKinds?.[l]])).filter(x => x[2])]) }
/* ⚙, and the two windows it opens that leave the move waiting */
export const gear = async (id: string) => { await press(tid('settings-open')); await press(tid(id)) }
export const shut = async () => { for (const id of ['win-days-x', 'events-close', 'settings-close']) if (tid(id)) await press(tid(id)) }
/** the move has ended: no bar, and a day tapped then moves nothing */
export async function over() {
  expect(up(), 'the bar is gone').toEqual(GRID); await shut(); const was = events(); await rest(); await land(20); await land(20, 1); expect(events(), 'a day tapped moves nothing').toBe(was)
}
/** the move still waits, and a day tapped takes the event picked there, with its kind */
export async function goesOn(name: string, kind: string | null = 'free', line = 0) {
  expect(up(), 'the bar stands').toEqual(MOVING); await shut(); await rest(); await land(21, line); expect([up(), on(a, line), on(day(21), line)]).toEqual([GRID, null, [name, kind]])
}
/* (a second and more on: what has just come up takes no tap for half a second, his D4790) */
const rest = () => act(async () => { await new Promise(done => setTimeout(done, 700)) })

export const ended = async () => { setConflictChecker(null); await guardTeardown() }
