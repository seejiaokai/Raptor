// @vitest-environment jsdom
/* UNDO AND REDO PRESSED OVER A PRESET'S BOX STILL TYPED IN, in the whole app (a phone or a tablet: the top bar is in reach over the event window). Words the box takes are saved, and that
   press takes back the typing alone; words it will not have are put back, and the press stops at the reason: nothing is undone under it. IN BOTH ORDERS a press has: the box left at the
   click (an iPhone keeps the keys there, and so do the keys themselves), or by the finger's own press, just before its click (WebKit and Chromium under a real tap, 2 Jan 27) */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { getState, saveEvent } from '../leavewar/state/store'
import { dayFacts } from '../leavewar/sync'
import { HOOKS } from '../engine/hooks'
import { setWarSheetsProbe, warPressHeld } from '../state/guard'
import { _timelineEntries } from '../undo/timeline'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown() })

const a = '2026-07-14', b = '2026-07-15', USED = 'PH is already an event type', RULE = 'The short form is one to three letters or digits, with no space.'
const tap = (id: string) => press(tid(id), id)
const type = (id: string, text: string) => typeIn(`[data-testid="${id}"]`, text)
const pause = (ms = 30) => act(() => new Promise<void>(r => { setTimeout(r, ms) }))
const put = (date: string, text: string) => doing(() => { expect(saveEvent({ line: 0, date, scope: 'day', text, was: null })).toEqual({ ok: true }) })
const presets = () => getState().eventDefs.map(d => d.name)
const at = (name: string) => presets().indexOf(name)
const steps = () => _timelineEntries().filter(s => !s.undone).length
const event = (date: string) => getState().period.days.find(d => d.date === date)!.events[0] || null
const red = () => tid('event-problem')?.textContent ?? null
const open = (id: string) => tid(id) !== null
const typing = async (id: string, text: string) => { await act(async () => { tid(id)!.focus() }); await type(id, text) }
const offDay = (words: string, which = 'name') => typing(`evtype-${which}-${at('Off day')}`, words)
const box = (which = 'name') => (tid(`evtype-${which}-${at('Off day')}`) as HTMLInputElement).value
const undo = () => $('#undoBtn')!, redo = () => $('#redoBtn')!
const list = async () => { await tap('settings-open'); await tap('settings-events') }
const fromEvent = async () => { await list(); await tap(`evedit-0-${a}`); await tap('event-edit-types') }
const fromList = async () => { await list(); await tap('events-presets') }
const start = async () => { await app('hunter'); await goLeaveWar() }

const atClick = async (el: Element) => { await press(el); await pause() }
const down = (el: Element, leave = true) => act(async () => { fireEvent.pointerDown(el); fireEvent.pointerUp(el); fireEvent.mouseDown(el); if (leave) (document.activeElement as HTMLElement | null)?.blur() })
const click = async (el: Element) => { await act(async () => { fireEvent.mouseUp(el); fireEvent.click(el, { detail: 1 }) }); await pause() }
const before = async (el: Element) => { await down(el); await click(el) }

describe.each([['the box left at the click', atClick], ['the box left just before the click', before]] as const)('%s', (_o, go) => {
  it.each([['a name already used', 'name', 'PH', USED], ['letters it cannot have', 'short', '#', RULE]] as const)('Undo over %s only says why; the next one is Undo, and the window closes', async (_w, which, words, why) => {
    await start(); await put(a, 'PH'); await fromEvent(); const n = steps(), stood = box(which)
    await offDay(words, which); await go(undo()); expect([red(), open('event-types-sheet'), box(which), dayFacts(a).kind, steps()]).toEqual([why, true, stood, 'ph', n])
    await go(undo()); expect([open('event-types-sheet'), open('event-sheet'), event(a), steps()]).toEqual([false, false, null, n - 1])
  })
  it('…the presets opened from the Events list: they stay, and the next one is Undo', async () => {
    await start(); await put(a, 'PH'); await fromList(); await offDay('PH'); await go(undo()); expect([red(), event(a), box()]).toEqual([USED, 'PH', 'Off day'])
    await go(undo()); expect([open('event-types-sheet'), event(a)]).toEqual([true, null])
  })
  it('Redo: the same', async () => {
    await start(); await put(a, 'PH'); await put(b, 'Visit'); await press(undo()); await fromEvent()
    await offDay('PH'); await go(redo()); expect([red(), open('event-types-sheet'), event(b)]).toEqual([USED, true, null])
    await go(redo()); expect([open('event-types-sheet'), event(b)]).toEqual([false, 'Visit'])
  })
  it.each([['an event', fromEvent], ['the Events list', fromList]] as const)('a name it takes is saved, and that press takes back the typing alone (opened from %s)', async (from, opened) => {
    await start(); await put(a, 'PH'); const was = presets(), n = steps(); await opened(); await offDay('Rest day'); await go(undo())
    expect([presets(), event(a), steps(), (redo() as HTMLButtonElement).disabled]).toEqual([was, 'PH', n, false]); if (from === 'the Events list') expect([box(), red()]).toEqual(['Off day', null])
  })
  it('grey, on a screen with no hover: the reason alone; a later tap says there is nothing to undo', async () => {
    await app('hunter'); (window as any).matchMedia = (q: string) => ({ matches: /hover:\s*none/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); await goLeaveWar(); await fromList(); const said: string[] = []; HOOKS.toast = (m: any) => { said.push(String(m)) }
    await offDay('PH'); await type(`evtype-name-${at('Off day')}`, 'PH'); const n = steps(); await go(undo()); expect([red(), said, steps()]).toEqual([USED, [], n])
    /* (the world's clock stands still: a click with a time of its own, or it is the second half of a double tap, which says nothing) */
    await down(undo()); await act(async () => { undo().dispatchEvent(Object.defineProperty(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }), 'timeStamp', { value: Number.MAX_SAFE_INTEGER })) })
    await pause(); expect([said, open('event-types-sheet')]).toEqual([['Nothing to undo.'], true])
  })
  it('"Discard what you typed?" due: the reason first, the question at the next press', async () => {
    await start(); await put(a, 'PH'); await list(); await tap(`evedit-0-${a}`); await type('event-text', 'Visit'); await type('event-short', 'V'); await tap('event-edit-types')
    await offDay('PH'); await go(undo()); expect([red(), open('discard-card'), event(a)]).toEqual([USED, false, 'PH'])
    await go(undo()); expect([open('discard-card'), event(a)]).toEqual([true, 'PH'])
  })
  it('a press held holds no other: Done goes back at once, and a name refused again is held again', async () => {
    await start(); await put(a, 'PH'); await fromEvent(); await offDay('PH'); await go(undo()); await offDay('PH'); await go(tid('types-done')!); expect([red(), open('event-types-sheet')]).toEqual([USED, true])
    await offDay('PH'); await go(undo()); await go(tid('types-done')!); expect([open('event-types-sheet'), open('event-sheet'), event(a)]).toEqual([false, true, 'PH'])
  })
})

describe('a reason met before this press holds nothing', () => {
  it.each([['Done', () => tap('types-done')], ['Enter', () => act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Enter' }) })]] as const)('by %s: Undo is Undo at once', async (_h, met) => {
    await start(); await put(a, 'PH'); await fromEvent(); await offDay('PH'); await met(); await pause(); expect(red()).toBe(USED)
    await before(undo()); expect([open('event-types-sheet'), event(a)]).toEqual([false, null])
  })
  it('…and it goes with the preset it was about, undone away', async () => {
    await start(); await fromList(); await type('evtype-add-name', 'Camp'); await tap('evtype-add-btn'); await offDay('Camp'); await tap('types-done'); expect(red()).toBe('Camp is already an event type')
    await before(undo()); expect([at('Camp'), red(), open('event-types-sheet')]).toEqual([-1, null, true])
  })
})

it('dragged off Undo before the lift: nothing is undone, the reason comes after it, and holds no later press', async () => {
  await start(); await put(a, 'PH'); await fromEvent(); await offDay('PH')
  await act(async () => { fireEvent.pointerDown(undo()); (document.activeElement as HTMLElement).blur(); fireEvent.pointerUp(document.body) }); expect([red(), event(a)]).toEqual([null, 'PH'])
  await pause(750); expect([red(), event(a), open('event-types-sheet')]).toEqual([USED, 'PH', true]); await before(undo()); expect(event(a)).toBeNull()
})

it('held down for a second: nothing is said before the click, and the press is held all the same', async () => {
  await start(); await put(a, 'PH'); await fromEvent(); await offDay('PH'); await act(async () => { fireEvent.pointerDown(undo()) }); await pause(1000)
  await act(async () => { fireEvent.pointerUp(undo()); fireEvent.mouseDown(undo()); (document.activeElement as HTMLElement).blur() }); expect(red()).toBeNull()
  await click(undo()); expect([red(), event(a)]).toEqual([USED, 'PH'])
})

it('the top bar asks every open sheet once; one that throws holds nothing', () => {
  const sheet = (holds?: () => boolean) => ({ label: '', showOnly: false, close: () => true, count: () => ({ boxes: 0, ...(holds ? { holds } : {}) }) }) as never
  let asked = 0; const was = setWarSheetsProbe(() => [])
  try {
    expect(warPressHeld()).toBe(false)
    setWarSheetsProbe(() => [sheet(), sheet(() => { throw new Error('gone') })]); expect(warPressHeld()).toBe(false)
    setWarSheetsProbe(() => [sheet(() => true), sheet(() => { asked++; return false })]); expect([warPressHeld(), asked]).toEqual([true, 1])
  } finally { setWarSheetsProbe(was) }
})
