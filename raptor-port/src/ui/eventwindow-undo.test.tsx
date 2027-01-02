// @vitest-environment jsdom
/* HIS OWN UNDO OR REDO CHANGES THE EVENTS BEHIND THE OPEN EVENT WINDOW: THE WINDOW CLOSES (this one window, until every window follows, D4360).
   "Discard what you typed?" comes first, before the step, where he had changed anything in it (D3413, at one change since D4992); untouched it closes quietly; a step that
   changes no event leaves it alone. Pressed on the app's own Undo and Redo, in the whole app: on a phone or a tablet the top bar is in reach over the window. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { setPage } from '../state/view'
import { chargedDays, eventAt } from '../leavewar/engine'
import {
  addEventRow, createWar, deleteEvent, figureCtxOf, getState, lwStore, removeEventRow, saveEvent, selectWar, setShowSans, setTypedBalance, stepChangesEvents, updateEventType, type EventSave,
} from '../leavewar/state/store'
import { dayFacts } from '../leavewar/sync'
import { _timelineEntries, undoState } from '../undo/timeline'
import { commitNewInput } from './inputedit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { vi.restoreAllMocks(); await guardTeardown() })

const a = '2026-07-14', b = '2026-07-15', c = '2026-07-16'
const ev = (iso: string, l = 0) => { const d = getState().period.days.find(x => x.date === iso)!; return [d.events[l] || '', d.eventKinds?.[l] ?? null, d.eventShorts?.[l] ?? null] }
const NONE = ['', null, null]
const put = (date: string, text: string, more: Partial<EventSave> = {}) => doing(() => { expect(saveEvent({ line: 0, date, scope: 'day', text, was: null, ...more })).toEqual({ ok: true }) })
const at = (name: string) => getState().eventDefs.findIndex(d => d.name === name)
/* as a click with the mouse or the keys does it: the button takes the keys, and the box typed in is left */
const byButton = async (sel: string) => { await act(async () => { $(sel)!.focus() }); await press($(sel), sel) }
const undo = () => byButton('#undoBtn'), redo = () => byButton('#redoBtn')
const card = () => tid('discard-card')
const list = async () => { await press(tid('settings-open')); await press(tid('settings-events')) }
const openLine = (l: number, iso: string) => press(tid(`evedit-${l}-${iso}`), `the line of ${iso}`)
/* which windows are up: the event's, its presets', the Events list */
const up = () => ['event-sheet', 'event-types-sheet', 'events-sheet'].filter(id => tid(id))
const val = (id: string) => (tid(id) as HTMLInputElement).value
const title = () => tid('event-sheet')?.querySelector('.dt')?.textContent

async function start() { await app('hunter'); await goLeaveWar() }
/* two days of Camp, the second given by a Save of its own what makes them one event */
async function campRun(first: Partial<EventSave>, second: Partial<EventSave>, made: Partial<EventSave>) {
  await put(a, 'Camp', first); await put(b, 'Camp', second)
  expect(eventAt(getState().period, 0, a, getState().eventDefs)!.to).toBe(a)
  await put(b, 'Camp', { was: 'Camp', ...made })
  expect(eventAt(getState().period, 0, a, getState().eventDefs)!.to).toBe(b)
}

describe('the events behind it changed by Undo or Redo: the window closes', () => {
  it.each([
    ['its kind and letters', { kind: 'work', short: 'C' }, { kind: 'off', short: 'C' }, { kind: 'work' }],
    ['its kind alone', { kind: 'work' }, { kind: 'off' }, { kind: 'work' }],
    ['its letters alone', { kind: null, short: 'C' }, { kind: null, short: 'D' }, { short: 'C' }],
  ] as const)('a run opened whole from the Events list, one of its days another event again, by %s: closed, the list back with two lines, and no Save or Delete to press', async (_how, first, second, made) => {
    await start(); await campRun(first, second, made)
    const was = ev(a)
    await list(); await openLine(0, a); expect(title()).toMatch(/^14.*15/)
    await undo()
    expect([up(), card()]).toEqual([['events-sheet'], null])
    expect([tid('event-apply'), tid('event-delete'), tid(`evline-0-${a}`) !== null, tid(`evline-0-${b}`) !== null]).toEqual([null, null, true, true])
    expect([ev(a), ev(b)]).toEqual([was, ['Camp', second.kind ?? null, 'short' in second ? second.short : null]])
  })
  it('a man’s leave on the day that is a public holiday again is not charged, and nothing is left open that could charge it', async () => {
    await start()
    const charged = () => chargedDays(figureCtxOf().sources, 'dice', figureCtxOf()).has(b)
    await doing(() => { commitNewInput({ person: 'dice', type: 'LL', allday: true, half: '', start: b, end: b, sTime: '06:00', eTime: '18:00', remarks: '', sans: null, docIds: [] } as any) })
    expect(charged()).toBe(true)
    await campRun({ kind: 'work', short: 'C' }, { kind: 'off', short: 'C' }, { kind: 'work' }); expect(charged()).toBe(true)
    await list(); await openLine(0, a); await undo()
    expect([charged(), dayFacts(b).kind, up()]).toEqual([false, 'ph', ['events-sheet']])
  })
  it('an older event back on the very day it was opened on', async () => {
    await start(); await put(a, 'PH', { kind: 'off', short: 'PH' }); await doing(() => { deleteEvent(0, a) }); await put(a, 'PH', { kind: null })
    await list(); await openLine(0, a); await press(tid('event-other')); await undo()
    /* ("Other…" alone is a change since his D4992: asked, where it closed quietly) */
    expect([!!card(), up(), ev(a)[0]]).toEqual([true, ['event-sheet'], 'PH']); await press(tid('discard-go'))
    expect([up(), ev(a)]).toEqual([['events-sheet'], NONE])
    await openLineGone(a); await undo(); expect(ev(a)).toEqual(['PH', 'off', 'PH'])
  })
  const openLineGone = async (iso: string) => { expect(tid(`evline-0-${iso}`)).toBeNull() }
  it('the event had moved to another row: back on its own, it stands there once', async () => {
    await start(); await put(b, 'Visit'); await put(a, 'Course', { kind: 'work' })
    await doing(() => { saveEvent({ line: 0, date: a, scope: 'merge', from: a, to: b, text: 'Course', was: 'Course', wasFrom: a, wasTo: a, kind: 'work' }) })
    expect([ev(a), getState().period.bands.some(x => x.line === 1 && x.text === 'Course')]).toEqual([NONE, true])
    await list(); await openLine(1, a); await undo()
    expect([up(), ev(a), getState().period.bands.filter(x => x.text === 'Course')]).toEqual([['events-sheet'], ['Course', 'work', null], []])
  })
  it('two presses of Undo: the first closes it, so no Delete is left to take the event that comes back at the second', async () => {
    await start(); await put(a, 'Visit'); await doing(() => { deleteEvent(0, a) }); await put(a, 'Course', { kind: 'work' })
    await list(); await openLine(0, a); await undo(); expect([up(), tid('event-delete')]).toEqual([['events-sheet'], null])
    await undo(); expect([up(), ev(a)[0]]).toEqual([['events-sheet'], 'Visit'])
  })
  it('opened on the grid, the event itself taken away: closed, and the Events list does not come', async () => {
    await start(); await press(tid(`event-0-${a}`), 'an empty day of the Event row')
    await typeIn('[data-testid="event-text"]', 'Camp'); await press(tid('event-apply')); expect(ev(a)[0]).toBe('Camp')
    await press(tid(`event-0-${a}`)); if (tid('event-peek-edit')) await press(tid('event-peek-edit'))
    expect(up()).toEqual(['event-sheet']); await undo()
    expect([up(), ev(a)]).toEqual([[], NONE])
  })
  it('a Redo', async () => {
    await start(); await put(a, 'Camp', { kind: 'work' }); await put(a, 'Camp', { was: 'Camp', kind: 'off' }); await undo(); expect(ev(a)[1]).toBe('work')
    await list(); await openLine(0, a); await redo()
    expect([up(), ev(a)[1]]).toEqual([['events-sheet'], 'off'])
  })
  it('a new event’s window too, whichever event of the year the step changes; and the number of Event rows', async () => {
    await start(); await put(a, 'Camp'); await doing(() => { expect(addEventRow()).toBe(true) })
    await list(); await press(tid('events-add')); expect(up()).toEqual(['event-sheet']); await undo(); expect(up()).toEqual(['events-sheet'])
    await press(tid('events-add')); await undo(); expect([up(), ev(a)]).toEqual([['events-sheet'], NONE])
  })
  it('pressed on another page: asked and closed as on its own', async () => {
    await start(); await put(a, 'Camp', { kind: 'work' }); await list(); await openLine(0, a)
    await typeIn('[data-testid="event-text"]', 'Visit'); await typeIn('[data-testid="event-short"]', 'V')
    await doing(() => { setPage('inputs') }); await undo(); expect([!!card(), ev(a)[0]]).toEqual([true, 'Camp'])
    await press(tid('discard-go')); expect([up(), ev(a)]).toEqual([['events-sheet'], NONE])
  })
})

describe('a step that changes no event leaves it alone', () => {
  it('another man’s leave, a typed balance, a setting of the war that is no event’s: each undone, the window and its two boxes as they were, nothing asked', async () => {
    await start(); await put(a, 'Camp', { kind: 'work' })
    await doing(() => { commitNewInput({ person: 'dice', type: 'LL', allday: true, half: '', start: c, end: c, sTime: '06:00', eTime: '18:00', remarks: '', sans: null, docIds: [] } as any) })
    await doing(() => { setTypedBalance('dice', 'LVE', 7) }); await doing(() => { setShowSans(!getState().showSans) })
    await list(); await openLine(0, a)
    await typeIn('[data-testid="event-text"]', 'Visit'); await typeIn('[data-testid="event-short"]', 'V')
    const steps = () => _timelineEntries().filter(e => !e.undone).length, n = steps()
    for (let i = 1; i <= 3; i++) {
      await undo(); expect([steps(), up(), card()], `step ${i}`).toEqual([n - i, ['event-sheet'], null])
      expect([val('event-text'), val('event-short')]).toEqual(['Visit', 'V'])
    }
    await undo(); expect([!!card(), ev(a)[0]], 'the next step is the event’s').toEqual([true, 'Camp'])
  })
  it('told by what the step changes, never by the record it writes', async () => {
    await start(); await put(a, 'Camp', { kind: 'work' })
    const p = getState().period, war = (after: unknown) => stepChangesEvents([{ collection: 'lw.war', id: p.id, op: 'put', after }])
    expect(war(structuredClone(p)), 'the record written, its events the same').toBe(false)
    expect(war({ ...p, open: [] }), 'the dates open for bidding').toBe(false)
    expect(war({ ...p, days: p.days.map(d => (d.date === a ? { ...d, eventKinds: ['off'] } : d)) })).toBe(true)
    expect(stepChangesEvents([{ collection: 'lw.war', id: 'another', op: 'put', after: { ...p, days: [], bands: [] } }]), 'another period').toBe(false)
  })
  it('a step that is refused, or finds nothing to do: the window and its boxes stay', async () => {
    await start(); await put(a, 'Camp', { kind: 'work' }); await list(); await openLine(0, a); await typeIn('[data-testid="event-text"]', 'Visit')
    const no = vi.spyOn(lwStore, 'write').mockImplementation(() => { throw new Error('refused') })
    /* (the question first, at one change since his D4992: Discard, so that the step itself is tried, and refused. The save gate's own asking writes once before it, undone) */
    await undo(); expect(!!card()).toBe(true); const asking = no.mock.calls.length; await press(tid('discard-go')); expect(card()).toBeNull()
    expect(no.mock.calls.length, 'the step was tried').toBeGreaterThan(asking)
    expect([up(), val('event-text'), ev(a)[0]]).toEqual([['event-sheet'], 'Visit', 'Camp']); no.mockRestore()
    expect(undoState().canRedo).toBe(false); await press($('#redoBtn')); expect([up(), val('event-text')]).toEqual([['event-sheet'], 'Visit'])
  })
})

describe('"Discard what you typed?" first, before the step', () => {
  const two = async () => {
    await start(); await put(a, 'Camp', { kind: 'work' }); await list(); await openLine(0, a)
    await typeIn('[data-testid="event-text"]', 'Visit'); await typeIn('[data-testid="event-short"]', 'V')
  }
  it('one box changed: asked (D4992; it closed quietly before)', async () => {
    await start(); await put(a, 'Camp', { kind: 'work' }); await list(); await openLine(0, a); await typeIn('[data-testid="event-text"]', 'Visit')
    await undo(); expect([!!card(), up(), ev(a)[0]]).toEqual([true, ['event-sheet'], 'Camp'])
    await press(tid('discard-go')); expect([card(), up(), ev(a)]).toEqual([null, ['events-sheet'], NONE])
  })
  it('nothing changed: closed quietly', async () => {
    await start(); await put(a, 'Camp', { kind: 'work' }); await list(); await openLine(0, a)
    await undo(); expect([card(), up(), ev(a)]).toEqual([null, ['events-sheet'], NONE])
  })
  it('two boxes, Keep editing: nothing undone, nothing closed, every box as it was; asked again at the next press', async () => {
    await two(); const n = _timelineEntries().length
    await undo(); expect([!!card(), up(), ev(a)[0]]).toEqual([true, ['event-sheet'], 'Camp'])
    await press(tid('discard-stay'))
    expect([card(), up(), ev(a), val('event-text'), val('event-short'), _timelineEntries().length]).toEqual([null, ['event-sheet'], ['Camp', 'work', null], 'Visit', 'V', n])
    await undo(); expect(!!card()).toBe(true)
  })
  it('two boxes, Discard: the one step, the window closed, nothing of it written, the Redo offered', async () => {
    await two(); await undo(); const n = _timelineEntries().length; await press(tid('discard-go'))
    expect([card(), up(), ev(a), _timelineEntries().length, undoState().canRedo]).toEqual([null, ['events-sheet'], NONE, n, true])
    await redo(); expect(ev(a)).toEqual(['Camp', 'work', null])
  })
  it('a step into another period: the one question, as today, and then that period, no window over it', async () => {
    await start(); const here = getState().currentId
    await doing(() => { expect(createWar('2029', '2029-01-01', '2029-12-31')).toBe('created') })
    await doing(() => { selectWar(getState().wars.find(w => w.period.name === '2029')!.period.id) })
    await put('2029-01-05', 'Camp', { kind: 'work' }); const there = getState().currentId
    await doing(() => { selectWar(here) }); expect(there).not.toBe(here)
    await list(); await press(tid('events-add')); await press(tid('event-quick-0')); await press(tid(`event-mode-repeat`))
    await undo(); expect([!!card(), getState().currentId]).toEqual([true, here])
    await press(tid('discard-go')); expect([card(), up(), getState().currentId]).toEqual([null, [], there])
    expect(getState().period.days.find(d => d.date === '2029-01-05')!.events[0] || '').toBe('')
  })
})

describe('"Edit presets"', () => {
  const NAME = () => `[data-testid="evtype-name-${at('PH') < 0 ? at('Holiday') : at('PH')}"]`
  it('opened from an event, a preset renamed there and that taken back: the event window closes, presets and all', async () => {
    await start(); await put(a, 'PH'); await list(); await openLine(0, a); await press(tid('event-edit-types'))
    await typeIn(NAME(), 'Holiday'); await act(async () => { fireEvent.blur($(NAME())!) }); expect([at('Holiday') >= 0, ev(a)]).toEqual([true, ['PH', 'off', 'PH']])
    await undo(); expect([up(), at('PH') >= 0, ev(a)]).toEqual([['events-sheet'], true, ['PH', null, null]])
  })
  it.each(['a click, which leaves the box', 'a tap on an iPhone, which does not'])('a name still being typed there as Undo is pressed (%s): saved first, and that press takes it back', async how => {
    await start(); await put(a, 'PH'); await list(); await openLine(0, a); await press(tid('event-edit-types'))
    const n = _timelineEntries().length
    await act(async () => { $(NAME())!.focus() }); await typeIn(NAME(), 'Holiday'); expect(at('Holiday')).toBe(-1)
    if (how.startsWith('a click')) await undo(); else { await press($('#undoBtn')); await act(() => new Promise<void>(r => { setTimeout(r, 5) })) }
    expect([up(), at('PH') >= 0, ev(a), _timelineEntries().length - n, undoState().canRedo]).toEqual([['events-sheet'], true, ['PH', null, null], 1, true])
  })
  it('the event’s own two boxes changed before it: asked there too', async () => {
    await start(); await put(a, 'PH'); await list(); await openLine(0, a)
    await typeIn('[data-testid="event-text"]', 'Visit'); await typeIn('[data-testid="event-short"]', 'V'); await press(tid('event-edit-types'))
    await undo(); expect([!!card(), up(), ev(a)[0]]).toEqual([true, ['event-types-sheet'], 'PH'])
    await press(tid('discard-stay')); await press(tid('types-done')); expect([up(), val('event-text'), val('event-short')]).toEqual([['event-sheet'], 'Visit', 'V'])
  })
  /* the other question of that window: a press outside it that leaves a refused name, with two boxes of the event changed. The card is the hold, so "Discard" closes at one press */
  it.each(['Discard by the mouse', 'Discard by the keys', 'Keep editing'])('a press outside over a refused name, the event’s two boxes changed: asked, then %s', async how => {
    await start(); await put(a, 'Camp', { kind: 'work' }); await list(); await openLine(0, a)
    await typeIn('[data-testid="event-text"]', 'Visit'); await typeIn('[data-testid="event-short"]', 'V'); await press(tid('event-edit-types'))
    const off = `[data-testid="evtype-name-${at('Off day')}"]`, out = async () => {
      const scrim = tid('sheet-scrim')!
      await act(async () => { fireEvent.pointerDown(scrim); ($(off) as HTMLElement).blur(); fireEvent.pointerUp(scrim); fireEvent.click(scrim, { detail: 1 }) }); await act(() => new Promise<void>(r => { setTimeout(r, 30) }))
    }
    await act(async () => { $(off)!.focus() }); await typeIn(off, 'PH'); await out(); expect([!!card(), up(), tid('event-problem')]).toEqual([true, ['event-types-sheet'], null])
    if (how === 'Keep editing') {
      await press(tid('discard-stay')); expect([up(), tid('event-problem')?.textContent]).toEqual([['event-types-sheet'], 'PH is already an event type'])
      await out(); await press(tid('discard-go'))
    } else if (how.endsWith('keys')) await keyPress(tid('discard-go'), 'Discard'); else await press(tid('discard-go'))
    expect([card(), up(), ev(a)[0], at('Off day') >= 0]).toEqual([null, ['events-sheet'], 'Camp', true])
  })
  it('opened by itself from the Events list, no event under it: it stays at every Undo, as today', async () => {
    await start(); await put(a, 'PH'); await doing(() => { updateEventType(at('PH'), { name: 'Holiday' }) })
    await list(); await press(tid('events-presets')); await undo(); expect([up(), at('PH') >= 0]).toEqual([['event-types-sheet'], true])
    await undo(); expect([up(), ev(a)]).toEqual([['event-types-sheet'], NONE])
  })
  it('a row taken away by Undo under the list alone closes nothing', async () => {
    await start(); await doing(() => { expect(addEventRow()).toBe(true) }); await doing(() => { removeEventRow() })
    await list(); await undo(); expect(up()).toEqual(['events-sheet'])
  })
})
