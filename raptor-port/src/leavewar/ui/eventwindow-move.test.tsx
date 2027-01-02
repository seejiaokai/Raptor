// @vitest-environment jsdom
/* "MOVE…" IN THE EVENT WINDOW ASKS WHEN SOMETHING IN IT IS NOT SAVED (his D4993, D4994): "Save and move" saves as Save does and the move starts from where the event was SAVED,
   "Discard and move" moves it as last saved, "Keep editing" goes back. The words of the card are docs/mock/2027-01-02-event-window-move-card-2/words.md, letter for letter.
   Here the window alone, and what it hands to the move; on the grid, with Undo, a phone and the OIL list: src/ui/eventwindow-move.test.tsx. */
import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { activeEnvelope, setConflictChecker } from '../../command'
import { resetAnswerTwin } from '../../ui/AskCard'
import { readSchedulerCss } from '../../testing/scheduler-css'
import { shortOf } from '../engine'
import { memoryBackend } from '../state/storage'
import { getState, holidayAdd, initStore, moveEvent, saveEvent, setRole, updateEventType, type EventSave } from '../state/store'
import { EventSheet } from './EventSheet'

const day = (n: number) => `2026-12-${n}`
const a = day(14), b = day(15), c = day(16)
beforeEach(() => { initStore(memoryBackend()); setRole('admin'); expect(getState().eventRows, 'the premise: two Event rows').toBe(2) })
afterEach(() => { setConflictChecker(null); resetAnswerTwin(); cleanup() })

const el = (id: string) => screen.getByTestId(id), q = (id: string) => screen.queryByTestId(id)
const tap = (...ids: string[]) => ids.forEach(id => fireEvent.click(el(id)))
const type = (id: string, ...values: string[]) => values.forEach(value => fireEvent.change(el(id), { target: { value } }))
const name = (...v: string[]) => type('event-text', ...v), grid = (...v: string[]) => type('event-short', ...v)
const put = (text: string, more: Partial<EventSave> = {}) => expect(saveEvent({ line: 0, date: a, scope: 'day', text, was: null, ...more })).toEqual({ ok: true })
const row = (n: string) => getState().eventDefs.findIndex(d => d.name === n)
const preset = (n: string) => tap(`event-quick-${row(n)}`)
const days = (...ns: number[]) => tap(...ns.map(n => `event-day-${day(n)}`))
/** the days as a range: one day of it is pressed twice */
const range = (from: number, to: number) => { if (!q('event-picker')) tap('event-scope-range'); days(from, to) }
const Camp = (more: Partial<EventSave> = {}) => put('Camp', { kind: 'free', ...more })
const bar = (from: number, to: number, more: Partial<EventSave> = {}) => Camp({ date: day(from), scope: 'merge', from: day(from), to: day(to), ...more })

type Moved = { line: number; from: string; to: string }
let moves: Moved[] = [], closed = 0
/** the window on `date` as the grid draws it: gone once it says it closes */
function Window({ date, line }: { date: string; line: number }) {
  const [up, setUp] = useState(true)
  return up ? <EventSheet line={line} date={date} onClose={() => { closed++; setUp(false) }} onMove={m => { moves.push(m) }} /> : null
}
const open = (date = a, line = 0) => { moves = []; closed = 0; render(<Window date={date} line={line} />) }
const text = (sel: string) => q('event-move-ask')?.querySelector(sel)?.textContent ?? null
const buttons = () => [...(q('event-move-ask')?.querySelectorAll('button') ?? [])].map(x => x.textContent)
const asks = (how: () => void, date = a) => { open(date); how(); tap('event-move'); expect([moves, closed, !!q('event-sheet')], 'nothing has moved or closed yet').toEqual([[], 0, true]) }
const on = (iso: string, line = 0) => { const p = getState().period, x = p.bands.find(r => r.line === line && r.from <= iso && iso <= r.to), d = p.days.find(r => r.date === iso)!
  return x ? [x.text, x.kind ?? null, x.short ?? null, x.from, x.to] : d.events[line] ? [d.events[line], d.eventKinds?.[line] ?? null, d.eventShorts?.[line] ?? null] : null }
const THREE = ['Save and move', 'Discard and move', 'Keep editing'], TWO = ['Discard and move', 'Keep editing']
const WHY = ' Once saved, the event repeats each day and can’t be moved in one go.'

describe('the card’s words: every change named, by what Save would write', () => {
  const PH = () => put('PH')
  it.each<[string, () => void, () => void, string]>([
    ['the name', Camp, () => name('Camp A'), 'The new name isn’t saved yet.'],
    ['…in capitals alone', Camp, () => name('CAMP'), 'The new name isn’t saved yet.'],
    ['…and the letters the app works out from it are no change of his', Camp, () => name('Visit'), 'The new name isn’t saved yet.'],
    ['…and letters typed for it, then rubbed out', Camp, () => { name('Visit'); grid('XY', '') }, 'The new name isn’t saved yet.'],
    ['…and letters typed for it, the very ones it opened with', Camp, () => { name('Visit'); grid('CAM') }, 'The new name and On grid letters aren’t saved yet.'],
    ['the name emptied under “Other…”', Camp, () => name(''), 'Your change to the name isn’t saved yet.'],
    ['a preset’s name emptied, nothing lit: no kind and no pick', PH, () => name(''), 'Your change to the name isn’t saved yet.'],
    ['the kind', Camp, () => tap('event-tag-work'), 'The new kind isn’t saved yet.'],
    ['the kind a preset brings', Camp, () => preset('PH'), 'The new kind isn’t saved yet.'],
    ['letters', Camp, () => grid('XY'), 'The new On grid letters aren’t saved yet.'],
    ['its own letters emptied', () => Camp({ short: 'XY' }), () => grid(''), 'The new On grid letters aren’t saved yet.'],
    ['several dates', Camp, () => range(14, 16), 'The new days aren’t saved yet.'],
    ['one other date', Camp, () => range(15, 15), 'The new day isn’t saved yet.'],
    ['a bar, other dates', () => bar(14, 15), () => days(14, 16), 'The new days aren’t saved yet.'],
    ['a bar made its tapped day', () => bar(14, 15), () => tap('event-scope-day'), 'The new day isn’t saved yet.'],
    ['“Other…” on a preset’s event', PH, () => tap('event-other'), 'Your pick under Presets isn’t saved yet.'],
    ['one day made a bar over that day', Camp, () => tap('event-scope-range'), '“One merged bar” isn’t saved yet.'],
    ['a bar over one day made that day', () => bar(14, 14), () => tap('event-scope-day'), '“This day” isn’t saved yet.'],
    ['name and kind', Camp, () => { name('Camp A'); tap('event-tag-work') }, 'The new name and kind aren’t saved yet.'],
    ['name and kind by a preset of its own name', Camp, () => { name(''); preset('PH') }, 'The new name and kind aren’t saved yet.'],
    ['all four', Camp, () => { name('Camp A'); tap('event-tag-work'); grid('XY'); range(14, 16) }, 'The new name, kind, On grid letters and days aren’t saved yet.'],
    ['a pick and days', PH, () => { tap('event-other'); range(14, 16) }, 'Your pick under Presets and the new days aren’t saved yet.'],
    ['a pick and letters', PH, () => { tap('event-other'); grid('XY') }, 'Your pick under Presets and the new On grid letters aren’t saved yet.'],
    ['the name emptied, and days', Camp, () => { name(''); range(14, 16) }, 'Your change to the name and the new days aren’t saved yet.'],
    ['the name emptied, the kind, and one merged bar', Camp, () => { name(''); tap('event-tag-work', 'event-scope-range') }, 'Your change to the name, “One merged bar” and the new kind aren’t saved yet.'],
  ])('%s', (_what, before, how, said) => {
    before(); const saved = on(a)![0]; asks(how)
    expect([text('.askcard-q'), text('.askcard-sub'), buttons()]).toEqual([`Move “${saved}” with or without your changes?`, said, THREE])
  })
  it.each<[string, () => void, () => void, string]>([
    ['one day, several picked', Camp, () => { name('Camp A'); tap('event-tag-work'); range(14, 16); tap('event-mode-repeat') }, 'The new name, kind and days aren’t saved yet.'],
    ['a bar, its dates as they were', () => bar(14, 15), () => tap('event-mode-repeat'), '“Repeat each day” isn’t saved yet.'],
    ['…and a new name and kind', () => bar(14, 15), () => { tap('event-mode-repeat', 'event-tag-work'); name('Camp A') }, '“Repeat each day” and the new name and kind aren’t saved yet.'],
  ])('the save would leave the word on several days, %s: no “Save and move”, and it says why', (_what, before, how, said) => {
    before(); asks(how)
    expect([text('.askcard-q'), text('.askcard-sub'), buttons()]).toEqual(['Move “Camp” without your changes?', said + WHY, TWO])
  })
  it('his own change alone is named, whatever “Edit presets” did meanwhile', () => {
    put('PH'); asks(() => {
      tap('event-edit-types'); act(() => el(`evtype-short-${row('PH')}`).focus()); type(`evtype-short-${row('PH')}`, 'HOL'); act(() => el(`evtype-short-${row('PH')}`).blur())
      tap(`evtype-kind-${row('PH')}-free`, 'types-done'); range(14, 16)
    })
    expect(text('.askcard-sub')).toBe('The new days aren’t saved yet.')
  })
})

describe('nothing changed, or put back: no card, as before', () => {
  it.each<[string, () => void, () => void, Moved]>([
    ['one day', Camp, () => {}, { line: 0, from: a, to: a }], ['a bar', () => bar(14, 16), () => {}, { line: 0, from: a, to: c }],
    ['the name put back', Camp, () => name('X', 'Camp'), { line: 0, from: a, to: a }], ['a preset and back', () => put('PH'), () => { preset('Off day'); preset('PH') }, { line: 0, from: a, to: a }],
  ])('%s', (_what, before, how, at) => { before(); open(); how(); tap('event-move'); expect([q('event-move-ask'), closed, moves]).toEqual([null, 1, [at]]) })
})

describe('the card itself', () => {
  it('stands in the window, hung from “Move…”, in the app’s one look: “Keep editing” last, filled, with the keys; the row of answers wraps', () => {
    Camp(); asks(() => name('Camp A')); const card = el('event-move-ask')
    expect([el('event-sheet').contains(card), card.classList.contains('ac-panel'), [...card.querySelectorAll('button')].map(x => x.className)]).toEqual([true, true, ['abtn', 'abtn danger', 'abtn primary']])
    expect(document.activeElement).toBe(el('event-move-keep'))
    expect(readSchedulerCss().replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s/g, '')).toContain('.askcard-btns{display:flex;flex-wrap:wrap;gap:8px}')
  })
  const KEEP: [string, () => void][] = [
    ['Keep editing', () => tap('event-move-keep')], ['Escape', () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }],
    ['a press beside it, on Save', () => {
      const at = (type: string) => new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 300, clientY: 300, detail: type === 'click' ? 1 : 0 })
      act(() => { for (const type of ['pointerdown', 'pointerup', 'click']) el('event-apply').dispatchEvent(at(type)) })
    }],
  ]
  it.each(KEEP)('%s: nothing saved or moved, the window as it was, the keys in the box he typed in, and it asks again', (_what, how) => {
    Camp(); open(); act(() => el('event-short').focus()); grid('XY'); act(() => el('event-text').focus()); name('Camp A'); act(() => el('event-move').focus()); tap('event-move'); how()
    expect([q('event-move-ask'), closed, moves, (el('event-text') as HTMLInputElement).value, (el('event-short') as HTMLInputElement).value, on(a)]).toEqual([null, 0, [], 'Camp A', 'XY', ['Camp', 'free', null]])
    expect(document.activeElement).toBe(el('event-text'))
    resetAnswerTwin(); tap('event-move'); expect(text('.askcard-sub')).toBe('The new name and On grid letters aren’t saved yet.')
  })
  it('the events changed behind it: it goes with the window', () => {
    Camp(); asks(() => name('Camp A')); act(() => { expect(holidayAdd({ kind: 'ph', name: 'Fair', from: c, to: c })).toEqual({ ok: true }) })
    /* (the store's own number closes the window; told outside a command here, at once) */
    expect([q('event-move-ask'), q('event-sheet'), closed, moves]).toEqual([null, null, 1, []])
  })
})

describe('“Discard and move”: as last saved', () => {
  it.each<[string, () => void, () => void, string, Moved, unknown]>([
    ['one day, every part changed', Camp, () => { name('Visit'); tap('event-tag-work'); grid('XY'); range(15, 16) }, a, { line: 0, from: a, to: a }, ['Camp', 'free', null]],
    ['a bar made other days', () => bar(14, 16), () => days(15, 18), b, { line: 0, from: a, to: c }, ['Camp', 'free', null, a, c]],
    ['where “Save and move” is not offered', Camp, () => { range(14, 16); tap('event-mode-repeat') }, a, { line: 0, from: a, to: a }, ['Camp', 'free', null]],
  ])('%s', (_what, before, how, date, at, stands) => {
    before(); const was = JSON.stringify(getState().period); asks(how, date); tap('event-move-discard')
    expect([closed, moves, on(a), JSON.stringify(getState().period) === was]).toEqual([1, [at], stands, true])
  })
})

/* (they asked, and "Save and move" had nothing to save: his D4993, nothing changed, no question; three readers, 2 Jan 27) */
describe('a control pressed, and Save would change nothing: no card, the event moves as it stands', () => {
  it.each<[string, () => void, () => void]>([
    ['a preset of the kind it had', () => Camp({ kind: 'work' }), () => preset('SC')],
    ['one day, “Repeat each day” over that day', () => Camp(), () => tap('event-scope-range', 'event-mode-repeat')],
  ])('%s', (_what, before, how) => {
    before(); open(a); how(); tap('event-move'); expect([closed, moves]).toEqual([1, [{ line: 0, from: a, to: a }]])
  })
})

describe('“Save and move”: saved as Save does, and the move starts from where the event was SAVED', () => {
  const two = (n: number, t: string, more: Partial<EventSave> = {}) => put(t, { date: day(n), ...more })
  it.each<[string, () => void, () => void, string, Moved, Record<number, unknown>]>([
    ['one day, name, kind and letters', Camp, () => { name('Camp A'); tap('event-tag-work'); grid('XY') }, a, { line: 0, from: a, to: a }, { 14: ['Camp A', 'work', 'XY'] }],
    ['one day made a bar', Camp, () => range(14, 16), a, { line: 0, from: a, to: c }, { 14: ['Camp', 'free', null, a, c] }],
    ['one day made a bar over that day', Camp, () => tap('event-scope-range'), a, { line: 0, from: a, to: a }, { 14: ['Camp', 'free', null, a, a] }],
    ['a bar made its tapped day', () => bar(14, 16), () => tap('event-scope-day'), b, { line: 0, from: b, to: b }, { 14: null, 15: ['Camp', 'free', null], 16: null }],
    ['a bar made one day by “Repeat each day”', () => bar(14, 16), () => { tap('event-mode-repeat'); days(16, 16) }, a, { line: 0, from: c, to: c }, { 14: null, 16: ['Camp', 'free', null] }],
    ['a bar over an Off day, two Event rows: on the row it went to', () => { Camp(); two(16, 'Off day') }, () => range(14, 18), a, { line: 1, from: a, to: day(18) }, { 14: null, 16: ['Off day', null, null] }],
    ['one day on another row', () => { Camp(); two(16, 'Off day') }, () => range(16, 16), a, { line: 1, from: c, to: c }, { 14: ['Camp', 'free', null], 16: ['Off day', null, null] }],
    ['one day, 16 to 18 picked as a bar: the day stays, as with Save', Camp, () => { range(16, 16); days(18) }, a, { line: 0, from: c, to: day(18) }, { 14: ['Camp', 'free', null], 16: ['Camp', 'free', null, c, day(18)] }],
    ['the middle day of three, its letters changed: that day alone', () => [14, 15, 16].forEach(n => two(n, 'Camp', { kind: 'free' })), () => grid('XY'), b, { line: 0, from: b, to: b },
      { 14: ['Camp', 'free', null], 15: ['Camp', 'free', 'XY'], 16: ['Camp', 'free', null] }],
    ['one day given its neighbours’ name: that day alone', () => { two(14, 'Camp', { kind: 'free' }); two(15, 'Visit', { kind: 'free' }); two(16, 'Camp', { kind: 'free' }) }, () => name('Camp'), b, { line: 0, from: b, to: b },
      { 14: ['Camp', 'free', null], 15: ['Camp', 'free', null], 16: ['Camp', 'free', null] }],
  ])('%s', (_what, before, how, date, at, stands) => {
    before(); asks(how, date); expect(buttons()).toEqual(THREE); tap('event-move-save')
    expect([closed, moves]).toEqual([1, [at]])
    for (const [n, x] of Object.entries(stands)) expect(on(day(+n)), `the ${n}th`).toEqual(x)
    /* …and that is an event the move can take */
    expect(moveEvent(at.line, at.from, at.to, 6)).toBe('moved')
  })
  /* (the plan had the whole bar move here: it was never opened, and nothing of his was saved; the walk, 2 Jan 27. In the whole app: ui/eventwindow-move-walk.test.tsx) */
  it('the 15th alone picked beside another Camp on 15 to 17, “Repeat each day”: refused, nothing moves, both stay', () => {
    Camp(); bar(15, 17); asks(() => { range(15, 15); tap('event-mode-repeat') }, a); expect(buttons()).toEqual(THREE); tap('event-move-save')
    expect([closed, moves, el('event-problem').textContent]).toEqual([0, [], 'Those days already carry an event on this line.'])
    expect([on(a), on(b)]).toEqual([['Camp', 'free', null], ['Camp', 'free', null, b, day(17)]])
  })
  it('a PH that follows its preset, its dates alone changed, saved and moved: it follows it still', () => {
    put('PH'); asks(() => range(14, 16)); tap('event-move-save'); const at = moves[0]!
    expect(moveEvent(at.line, at.from, at.to, 3)).toBe('moved'); act(() => { expect(updateEventType(row('PH'), { short: 'HOL' })).toBeNull() })
    const [t, kind, short] = on(day(17))!; expect([t, kind, short, shortOf(getState().eventDefs, t as string, short as null)]).toEqual(['PH', null, null, 'HOL'])
  })
  const SHORT = /letters or digits/i
  it.each<[string, () => void, () => void, string | RegExp]>([
    ['the name emptied', Camp, () => name(''), 'Type a name for it.'],
    ['a preset’s name emptied', () => put('PH'), () => name(''), 'Pick a preset, or type a name.'],
    ['letters that are none', Camp, () => grid('!'), SHORT],
    ['every Event row used', () => { Camp(); two(16, 'X'); two(16, 'Y', { line: 1 }) }, () => range(14, 18), /^Every Event row is already used/],
  ])('refused, %s: the window stays and says why, where Save says it; nothing moves', (_what, before, how, why) => {
    before(); const was = JSON.stringify(getState().period); asks(how); tap('event-move-save'); const said = el('event-problem').textContent!
    expect([closed, moves, q('event-move-ask'), JSON.stringify(getState().period) === was]).toEqual([0, [], null, true])
    if (typeof why === 'string') expect(said).toBe(why); else expect(said).toMatch(why)
    expect(el('event-problem').closest('.evsaid'), 'above Save').not.toBeNull()
    cleanup(); open(); how(); tap('event-apply'); expect(el('event-problem').textContent, 'the very words Save says').toBe(said)
  })
  /* (no press known reaches it: the store's last step taking a save back) */
  it.each([['lw.event.save', 'Camp A'], ['lw.event.remove', '']])('the store’s last step taking %s back: told as refused, in the app’s own words, nothing written', (type, text) => {
    Camp(); const was = JSON.stringify(getState().period)
    for (const [why, message] of [['conflict', 'This change could not be saved.'], ['Somebody changed those days first.', 'Somebody changed those days first.']]) {
      setConflictChecker(() => (activeEnvelope()?.type === type ? why! : null))
      expect([saveEvent({ line: 0, date: a, scope: 'day', text }), JSON.stringify(getState().period) === was], why).toEqual([{ ok: false, reason: 'refused', message }, true])
    }
    setConflictChecker(null); expect(saveEvent({ line: 0, date: a, scope: 'day', text })).toEqual({ ok: true })
  })
})
