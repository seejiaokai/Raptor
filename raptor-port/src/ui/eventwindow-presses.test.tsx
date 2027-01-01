// @vitest-environment jsdom
/* THE EVENT WINDOW AND ITS "EDIT PRESETS", ONE PRESS AFTER ANOTHER, in the whole app: what an unchanged Save writes after the presets changed in the very window, a preset's box left by
   Escape (by Undo and Redo: eventwindow-held.test.tsx), a refusal and the press that met it, and the two boxes that ask "Discard what you typed?" */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { addEventType, getState, holidayAdd, holidayChange, saveEvent, type EventSave } from '../leavewar/state/store'
import { dayFacts, holidaysIn } from '../leavewar/sync'
import { _timelineEntries } from '../undo/timeline'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown() })

const a = '2026-07-14', b = '2026-07-15'
const tap = (id: string) => press(tid(id), id)
const type = (id: string, text: string) => typeIn(`[data-testid="${id}"]`, text)
const pause = (ms: number) => act(() => new Promise<void>(r => { setTimeout(r, ms) }))
const put = (date: string, text: string, more: Partial<EventSave> = {}) => doing(() => { expect(saveEvent({ line: 0, date, scope: 'day', text, was: null, ...more })).toEqual({ ok: true }) })
const at = (name: string) => getState().eventDefs.findIndex(d => d.name === name)
const presets = () => getState().eventDefs.map(d => d.name)
const steps = () => _timelineEntries().filter(s => !s.undone).length
const kinds = () => [dayFacts(a).kind, dayFacts(b).kind]
const red = () => tid('event-problem')?.textContent ?? null
const up = () => ['event-sheet', 'event-types-sheet', 'events-sheet', 'discard-card'].filter(id => tid(id))
const USED = 'PH is already an event type'
const start = async () => { await app('hunter'); await goLeaveWar() }
const openLine = async (l = 0, iso = a) => { await tap('settings-open'); await tap('settings-events'); await tap(`evedit-${l}-${iso}`) }
/* a preset's box typed in, the keys still in it */
const typing = async (id: string, text: string) => { await act(async () => { tid(id)!.focus() }); await type(id, text) }
const leave = async (id: string, text: string) => { await typing(id, text); await act(async () => { tid(id)?.blur() }) }
const escape = () => act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) })
/* PH saved on the 14th, opened from the list, its presets up */
const inPresets = async (name = 'PH') => { await start(); await put(a, name); await openLine(); await tap('event-edit-types') }

describe('an event of two days that store different things, its preset changed in the window', () => {
  /* one day made by the Holidays form (it carries its kind), the other by the preset */
  const made = async (form: string, plain: string) => {
    await start(); await doing(() => { expect(holidayAdd({ from: form, to: form, name: 'PH', kind: 'ph' }).ok).toBe(true) }); await put(plain, 'PH')
    expect(holidaysIn(2026).find(h => h.from === a)?.to).toBe(b); await openLine(); await tap('event-edit-types')
  }
  it.each([['its kind, then deleted', a, b], ['its kind, then deleted', b, a], ['its kind, then another name', a, b], ['its letters, then deleted', a, b]] as const)(
    '%s (the form’s day %s): Save with nothing touched writes nothing', async (how, form, plain) => {
      await made(form, plain)
      if (how.startsWith('its kind')) await tap(`evtype-kind-${at('PH')}-work`); else await leave(`evtype-short-${at('PH')}`, 'HOL')
      if (how.endsWith('deleted')) await tap(`evtype-del-${at('PH')}`); else await leave(`evtype-name-${at('PH')}`, 'Holiday')
      await tap('types-done')
      const was = kinds(), n = steps(); expect(was).toEqual(how.startsWith('its kind') ? (form === a ? ['ph', null] : [null, 'ph']) : ['ph', 'ph'])
      expect(tid('event-otherrow')).toBeNull(); await tap('event-apply')
      expect([kinds(), steps() - n]).toEqual([was, 0])
    })
  it('Delete takes both its days', async () => {
    await start(); await put(a, 'PH', { kind: null, short: 'PH' }); await put(b, 'PH'); await openLine(); await tap('event-edit-types')
    await leave(`evtype-short-${at('PH')}`, 'HOL'); await leave(`evtype-name-${at('PH')}`, 'Holiday'); await tap('types-done'); await tap('event-delete')
    expect(kinds()).toEqual([null, null]); expect(getState().period.days.filter(d => d.events.some(t => t === 'PH') && (d.date === a || d.date === b))).toEqual([])
  })
})

describe('Save with nothing changed writes nothing', () => {
  it('a day on the second row, another event with letters over it', async () => {
    await start(); await put(a, 'PH', { line: 1 }); await put(a, 'Visit', { short: 'V' }); await openLine(1)
    const was = JSON.stringify(getState().period.days.find(d => d.date === a)), n = steps(); await tap('event-apply')
    expect([JSON.stringify(getState().period.days.find(d => d.date === a)), steps() - n]).toEqual([was, 0])
  })
  it('the Holidays form: a name with two spaces is the holiday’s own, its date changed too', async () => {
    await start(); await put(a, 'Founders  Day', { kind: 'off' }); const h = holidaysIn(2026).find(x => x.from === a)!, n = steps()
    const change = (more = {}) => doing(() => { expect(holidayChange(h, { kind: h.kind, name: h.name, from: h.from, to: h.to, ...more })).toEqual({ ok: true }) })
    await change(); expect([dayFacts(a).name, steps() - n]).toEqual(['Founders  Day', 0])
    await change({ from: b, to: b }); expect(dayFacts(b).name).toBe('Founders  Day')
  })
  it('…a name longer than that form takes, left alone: its date can be changed all the same; another name so long is refused', async () => {
    await start(); const long = 'X'.repeat(45); await put(a, long, { kind: 'off' }); const h = holidaysIn(2026).find(x => x.from === a)!
    await doing(() => { expect(holidayChange(h, { kind: h.kind, name: long, from: b, to: b })).toEqual({ ok: true }) }); expect([dayFacts(a).name, dayFacts(b).name]).toEqual(['', long])
    const g = holidaysIn(2026).find(x => x.from === b)!; await doing(() => { expect(holidayChange(g, { kind: g.kind, name: long + 'Y', from: b, to: b }).ok).toBe(false) })
  })
  it.each([['its name', { name: 'New' }, 'New'], ['its letters', { short: 'XY' }, 'First'], ['its dates', { to: '2026-07-16' }, 'First']] as const)(
    'of two holidays on the same days the calendars go on naming the first, %s changed in the Holidays form', async (_w, more, name) => {
      await start(); const span = { scope: 'merge' as const, from: a, to: b, kind: 'off' as const }
      await put(a, 'First', span); await put(a, 'Second', { ...span, line: 1 }); expect(dayFacts(a).name).toBe('First')
      const h = holidaysIn(2026).find(x => x.name === 'First')!
      await doing(() => { expect(holidayChange(h, { kind: 'ph', name: h.name, from: a, to: b, ...more })).toEqual({ ok: true }) }); expect([dayFacts(a).name, dayFacts(b).name]).toEqual([name, name])
    })
})

it('letters he gave an event himself go with it to another name, where a preset of its name has others', async () => {
  await start(); await doing(() => { expect(addEventType('Camp', 'work', 'CP')).toBeNull() }); await put(a, 'Camp', { kind: 'off', short: 'CAM' }); await openLine()
  await type('event-text', 'Visit'); await tap('event-apply'); expect([dayFacts(a).name, dayFacts(a).short]).toEqual(['Visit', 'CAM'])
})

describe('a preset’s box still typed in', () => {
  it.each(['an event', 'the Events list'])('Escape puts the old words back and saves nothing, the next one closes (opened from %s)', async from => {
    await start(); await put(a, 'Visit'); await tap('settings-open'); await tap('settings-events')
    if (from === 'an event') { await tap(`evedit-0-${a}`); await tap('event-edit-types') } else await tap('events-presets')
    const n = steps(), was = presets()
    for (const [box, words] of [[`evtype-name-${at('PH')}`, 'Visit'], [`evtype-short-${at('PH')}`, 'ZZ']] as const) {
      const stood = (tid(box) as HTMLInputElement).value; await typing(box, words); await escape()
      expect([(tid(box) as HTMLInputElement).value, tid('event-types-sheet') !== null, red()]).toEqual([stood, true, null])
    }
    await escape(); expect([tid('event-types-sheet'), presets(), dayFacts(a).kind, steps() - n]).toEqual([null, was, null, 0])
  })
})

describe('a refusal holds the press that met it, and no other', () => {
  const dragOff = async () => {
    await inPresets(); await typing(`evtype-name-${at('Off day')}`, 'PH')
    await act(async () => { fireEvent.pointerDown(tid('types-done')!); tid(`evtype-name-${at('Off day')}`)!.blur(); fireEvent.pointerUp(document.body) })
    await pause(750); expect(red()).toBe(USED)
  }
  it('the mouse let go beside Done, the reason read: Done by the keys goes back at once', async () => { await dragOff(); await keyPress(tid('types-done')!, 'Done'); expect(up()).toEqual(['event-sheet']) })
  it('…and Escape closes at once', async () => { await dragOff(); await act(async () => { (document.activeElement as HTMLElement | null)?.blur() }); await escape(); expect(up()).toEqual(['events-sheet']) })
  it('"Discard" pressed by the keys closes the window', async () => {
    await start(); await put(a, 'PH'); await openLine(); await type('event-text', 'Visit'); await type('event-short', 'V'); await tap('event-edit-types')
    await typing(`evtype-name-${at('Off day')}`, 'PH'); await tap('sheet-scrim'); expect(tid('discard-card')).not.toBeNull()
    await keyPress(tid('discard-go'), 'Discard'); expect(up()).toEqual(['events-sheet'])
  })
  it('the reason goes with the preset that was in its way, deleted or reset away', async () => {
    await inPresets(); await type('evtype-add-name', 'PH'); await tap('evtype-add-btn'); expect(red()).toBe(USED); await tap(`evtype-del-${at('PH')}`); expect([at('PH'), red()]).toEqual([-1, null])
    await tap('evtype-add-btn'); await type('evtype-add-name', 'PH'); await tap('evtype-add-btn'); expect(red()).toBe(USED); await tap('types-reset'); expect(red()).toBeNull()
  })
})

describe('the name’s capitals alone are a change of it', () => {
  it.each(['Undo', 'Redo'])('with its letters, %s: "Discard what you typed?" first', async how => {
    await start(); await put(a, 'PH'); if (how === 'Redo') { await put(b, 'Visit'); await press($('#undoBtn')) }
    await openLine(); await type('event-text', 'ph'); await type('event-short', 'XY'); await press($(how === 'Undo' ? '#undoBtn' : '#redoBtn'))
    expect([up(), dayFacts(a).kind, getState().period.days.find(d => d.date === b)!.events[0] ?? '']).toEqual([['event-sheet', 'discard-card'], 'ph', ''])
  })
  it('alone, or typed back: closes with nothing asked', async () => {
    await start(); await put(a, 'PH'); await openLine(); await type('event-text', 'ph'); await type('event-text', 'PH'); await type('event-short', 'XY'); await press($('#undoBtn'))
    expect([up(), dayFacts(a).kind]).toEqual([['events-sheet'], null])
  })
})
