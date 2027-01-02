// @vitest-environment jsdom
/* THE EVENT WINDOW ASKS "DISCARD WHAT YOU TYPED?" AT ONE CHANGE (his D4992): anything that is not as it was untouched, a change of capitals included; untouched, or put back as it was,
   it closes without asking, and what the app fills in or the presets change by themselves is no change of his. "Edit presets" asks for its own ＋ row, and that from two. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { activeEnvelope, setConflictChecker } from '../../command'
import { discardStanding } from '../../ui/discard'
import { memoryBackend } from '../state/storage'
import { shortOf } from '../engine'
import { addEventType, getState, holidayAdd, initStore, saveEvent, setRole, updateEventType, type EventSave } from '../state/store'
import { EventSheet } from './EventSheet'

const a = '2026-12-14', b = '2026-12-15', c = '2026-12-16'
beforeEach(() => { initStore(memoryBackend()); setRole('admin') })
afterEach(() => { setConflictChecker(null); act(() => { discardStanding()?.answer(false) }); cleanup() })

const el = (id: string) => screen.getByTestId(id)
const tap = (...ids: string[]) => ids.forEach(id => fireEvent.click(el(id)))
const type = (id: string, ...values: string[]) => values.forEach(value => fireEvent.change(el(id), { target: { value } }))
const name = (...v: string[]) => type('event-text', ...v), grid = (...v: string[]) => type('event-short', ...v)
const put = (text: string, more: Partial<EventSave> = {}) => expect(saveEvent({ line: 0, date: a, scope: 'day', text, was: null, ...more })).toEqual({ ok: true })
const row = (n: string) => getState().eventDefs.findIndex(d => d.name === n)
const preset = (n: string) => tap(`event-quick-${row(n)}`)
const leave = (id: string, value: string) => { act(() => el(id).focus()); type(id, value); act(() => el(id).blur()) }
type Open = Partial<Parameters<typeof EventSheet>[0]>
/** the window opened, `how` done in it, its ✕ pressed: what came */
function left(how: () => void, open: Open = {}): 'asked' | 'closed' {
  let closed = 0
  render(<EventSheet line={0} date={a} onClose={() => { closed++ }} {...open} />)
  how()
  tap('event-cancel')
  const asked = !!discardStanding()
  expect(closed, asked ? 'it asks, so it stays' : 'nothing asked, so it goes').toBe(asked ? 0 : 1)
  return asked ? 'asked' : 'closed'
}
const nothing = () => {}
const hol = (text: string) => expect(holidayAdd({ kind: 'ph', name: text, from: a, to: a }).ok).toBe(true)

describe('one change asks', () => {
  const PH = () => put('PH'), visit = () => put('Visit'), work = () => put('Visit', { kind: 'work' }), none = nothing
  it.each<[string, () => void, () => void]>([
    ['ph typed over PH', PH, () => name('ph')],
    ['ph typed over PH, and letters', PH, () => { name('ph'); grid('XY') }],
    ['PH typed over ph', () => put('ph'), () => name('PH')],
    ['an event named ph, Off day then PH pressed: Save would write PH', () => put('ph'), () => { preset('Off day'); preset('PH') }],
    ['a letter added to the name', visit, () => name('Visits')],
    ['the name emptied', visit, () => name('')],
    ['a preset’s name emptied', PH, () => name('')],
    ['a name typed beside a preset', PH, () => name('National Day')],
    ['another preset', PH, () => preset('Off day')],
    ['a preset over a note', visit, () => preset('PH')],
    ['a Work event, PH, then “Other…”: it shows Public holiday', work, () => { preset('PH'); tap('event-other') }],
    ['the kind', work, () => tap('event-tag-free')],
    ['the kind taken off', work, () => tap('event-tag-work')],
    ['letters', visit, () => grid('XY')],
    ['its own letters emptied', () => put('Visit', { short: 'XY' }), () => grid('')],
    ['a range', visit, () => tap('event-scope-range')],
    ['a new event: “Other…” alone', none, () => tap('event-other')],
    ['a new event: a preset alone', none, () => preset('PH')],
    ['a new event: a name alone', none, () => name('V')],
    ['a new event: letters alone', none, () => grid('XY')],
    ['a Work event, ph typed and PH pressed', work, () => { name('ph'); preset('PH') }],
    ['…the other way round', work, () => { preset('PH'); name('ph') }],
    ['one preset, then “Other…”', () => put('SC'), () => { preset('PH'); tap('event-other') }],
    ['“Other…” on a preset’s event, its kind as it was', PH, () => tap('event-other')],
    ['a preset’s name typed over a note', visit, () => name('PH')],
    ['a preset pressed, the name then emptied', visit, () => { preset('PH'); name('') }],
    ['letters put back, and the name in small letters', () => put('Visit', { kind: 'work', short: 'VIS' }), () => { grid('V', 'VIS'); name('visit') }],
    ['PH tagged Off day, ph typed', () => put('PH', { kind: 'free' }), () => name('ph')],
    ['a holiday of Inputs with no letters to print, given some', () => hol('!!!'), () => grid('XY')],
  ])('%s', (_what, before, how) => { before(); expect(left(how)).toBe('asked') })
  it('a bar’s dates; a bar made a word a day', () => {
    put('Camp', { scope: 'merge', from: a, to: b })
    expect(left(() => tap(`event-day-${b}`, `event-day-${c}`))).toBe('asked'); act(() => { discardStanding()!.answer(false) }); cleanup()
    expect(left(() => tap('event-mode-repeat'))).toBe('asked')
  })
  it('an event from the list with no day yet: its day alone', () => { expect(left(() => tap(`event-day-${b}`), { fresh: true })).toBe('asked') })
})

describe('untouched, or put back as it was, it closes without asking', () => {
  it.each<[string, () => void, Open?]>([
    ['an empty day', nothing], ['a new event from the list', nothing, { fresh: true }], ['days swept', nothing, { to: b }],
    ['PH', () => put('PH')], ['ph', () => put('ph')], ['PH tagged Off day', () => put('PH', { kind: 'free' })],
    ['a note', () => put('Visit')], ['a kind of its own', () => put('Visit', { kind: 'work' })], ['letters of its own', () => put('Visit', { kind: 'work', short: 'XY' })],
    ['two spaces inside its name', () => put('Founders  day', { kind: 'off' })],
    ['a bar', () => put('Camp', { scope: 'merge', from: a, to: b })],
    ['a holiday made on Inputs', () => hol('Founders Day')], ['…with no letter in its name', () => hol('!!!')],
    ['a run opened whole', () => put('Camp', { scope: 'repeat', from: a, to: b }), { to: b, run: true }],
  ])('untouched: %s', (_what, before, open) => { before(); expect(left(nothing, open)).toBe('closed') })
  const PH = () => put('PH'), work = () => put('Visit', { kind: 'work', short: 'XY' }), note = () => put('Visit')
  it.each<[string, () => void, () => void]>([
    ['the name', PH, () => name('ph', 'PH')],
    ['the name, a space after it', PH, () => name('PH ')],
    ['letters of its own', work, () => grid('V', 'XY')],
    ['letters the app suggests, typed', note, () => { const was = (el('event-short') as HTMLInputElement).value; grid('Q', was) }],
    ['letters, emptied', note, () => grid('Q', '')],
    ['letters typed and rubbed out, where the grid prints the dot', () => hol('!!!'), () => grid('X', '')],
    ['the kind', work, () => tap('event-tag-free', 'event-tag-work')],
    ['a preset over a Work event, then “Other…” and Work again', work, () => { preset('PH'); tap('event-other', 'event-tag-work') }],
    ['“Other…” on a preset’s event, then the preset', PH, () => { tap('event-other'); preset('PH') }],
    ['a preset: PH, Off day, PH', PH, () => { preset('Off day'); preset('PH') }],
    ['the lit preset pressed again', PH, () => preset('PH')],
    ['“Other…” pressed where it is lit', work, () => tap('event-other')],
    ['a range, then the day', PH, () => tap('event-scope-range', 'event-scope-day')],
    ['a range with dates picked, then the day: they are not saved', PH, () => tap('event-scope-range', `event-day-${b}`, `event-day-${c}`, 'event-scope-day')],
  ])('put back: %s', (_what, before, how) => { before(); expect(left(how)).toBe('closed') })
  it('a bar’s dates and its shape', () => {
    put('Camp', { scope: 'merge', from: a, to: b })
    expect(left(() => tap('event-mode-repeat', 'event-mode-merge', `event-day-${b}`, `event-day-${c}`, `event-day-${a}`, `event-day-${b}`))).toBe('closed')
  })
})

describe('a change of the presets is no change of the event', () => {
  const inPresets = (f: () => void) => () => { tap('event-edit-types'); f(); tap('types-done') }
  const renamed = () => leave(`evtype-name-${row('PH')}`, 'Holiday'), lettered = () => leave(`evtype-short-${row('PH')}`, 'HOL')
  it.each<[string, () => void]>([
    ['renamed', renamed], ['deleted', () => tap(`evtype-del-${row('PH')}`)], ['given other letters', lettered],
    ['given another kind', () => tap(`evtype-kind-${row('PH')}-free`)], ['renamed, then all reset', () => { renamed(); tap('types-reset') }],
    ['one before it deleted', () => tap(`evtype-del-${row('SC')}`)],
  ])('PH %s, the event PH untouched: closes', (_what, f) => { put('PH'); expect(left(inPresets(f))).toBe('closed') })
  it.each(['deleted', 'renamed'])('another preset %s with PH pressed over SC: still asked', how => {
    put('SC')
    expect(left(() => { preset('PH'); inPresets(() => (how === 'deleted' ? tap(`evtype-del-${row('SC')}`) : leave(`evtype-name-${row('SC')}`, 'Drill')))() })).toBe('asked')
  })
  it('…and one change of the event made before or after it still asks', () => {
    put('PH'); expect(left(() => { grid('XY'); inPresets(lettered)() })).toBe('asked'); act(() => { discardStanding()!.answer(false) }); cleanup()
    expect(left(() => { inPresets(lettered)(); name('ph') })).toBe('asked')
  })
  it('one box of the ＋ row asks nothing, two ask; one change of the event asks there too; ‹ and Done never ask for the event', () => {
    const at = (how: () => void, by: string) => { let gone = 0; cleanup(); render(<EventSheet line={0} date={a} onClose={() => { gone++ }} />); how(); tap(by); const r = [!!discardStanding(), gone, !!screen.queryByTestId('event-sheet')]; act(() => { discardStanding()?.answer(false) }); return r }
    const outside = (how: () => void) => { let gone = 0; cleanup(); render(<EventSheet line={0} date={a} onClose={() => { gone++ }} />); how(); fireEvent.keyDown(document.body, { key: 'Escape' }); const r = [!!discardStanding(), gone]; act(() => { discardStanding()?.answer(false) }); return r }
    put('PH')
    const one = () => { tap('event-edit-types'); type('evtype-add-name', 'Camp') }, two = () => { one(); type('evtype-add-short', 'CP') }, changed = () => { name('ph'); tap('event-edit-types') }
    expect([outside(one), outside(two), outside(changed)]).toEqual([[false, 1], [true, 0], [true, 0]])
    expect([at(changed, 'types-back'), at(changed, 'types-done'), at(one, 'types-back'), at(two, 'types-back')]).toEqual([[false, 0, true], [false, 0, true], [false, 0, true], [true, 0, false]])
  })
})

/* THE QUESTION AND SAVE AGREE: letters put back to what the box showed are no letters of his, so nothing is handed in. Proved by changing the preset's letters afterwards: what
   follows its preset takes them, what stands on its own does not */
describe('letters put back to what the box showed: Save writes none', () => {
  const on = (iso: string) => { const p = getState().period, band = p.bands.find(x => x.from <= iso && iso <= x.to), d = p.days.find(x => x.date === iso)!
    return band ? [band.text, band.kind ?? null, band.short ?? null] : [d.events[0] ?? '', d.eventKinds?.[0] ?? null, d.eventShorts?.[0] ?? null] }
  const prints = (iso: string) => { const [text, , short] = on(iso); return shortOf(getState().eventDefs, text!, short) }
  const back = (open: Open = {}) => {
    render(<EventSheet line={0} date={a} onClose={nothing} {...open} />)
    const box = el('event-short') as HTMLInputElement, was = box.value
    grid('XY', was); tap('event-apply'); expect(screen.queryByTestId('event-problem')).toBeNull(); cleanup()
  }
  const lettered = () => act(() => { expect(updateEventType(row('PH'), { short: 'HOL' })).toBeNull() })
  it('one that follows its preset', () => { put('PH'); back(); expect(on(a)).toEqual(['PH', null, null]); lettered(); expect(prints(a)).toBe('HOL') })
  it('a holiday made on Inputs', () => { hol('PH'); const was = on(a); back(); expect(on(a)).toEqual(was); lettered(); expect(prints(a)).toBe('HOL') })
  it('a holiday of Inputs with a name of its own: none written', () => { hol('Founders Day'); const was = on(a); back(); expect(on(a)).toEqual(was) })
  it('one that stands on its own keeps its letters', () => { put('PH', { kind: 'off', short: 'PH' }); back(); expect(on(a)).toEqual(['PH', 'off', 'PH']); lettered(); expect(prints(a)).toBe('PH') })
  it('a run, each of its days as it was', () => {
    put('PH', { scope: 'repeat', from: a, to: b }); back({ to: b, run: true })
    expect([on(a), on(b)]).toEqual([['PH', null, null], ['PH', null, null]]); lettered(); expect([prints(a), prints(b)]).toEqual(['HOL', 'HOL'])
  })
  it('a merged bar', () => { put('PH', { scope: 'merge', from: a, to: b }); back(); expect(on(a)).toEqual(['PH', null, null]); lettered(); expect(prints(b)).toBe('HOL') })
  it('typed on a new event, or under another name, they are his: written as today', () => {
    render(<EventSheet line={0} date={a} onClose={nothing} />); preset('PH'); grid('XY', 'PH'); tap('event-apply'); cleanup(); expect(on(a)[2]).toBe('PH')
    render(<EventSheet line={0} date={a} onClose={nothing} />); name('Visit'); grid('XY', 'VIS'); tap('event-apply'); expect(on(a).filter((_, i) => i !== 1)).toEqual(['Visit', 'VIS'])
  })
})

/* (no press known reaches it: the store's last step taking a save back) */
describe('a save the store’s last step takes back is told as refused: the window stays and says why, and nothing is written', () => {
  const NOT_SAVED = 'This change could not be saved.'
  it.each<[string, string, string]>([
    ['a programmer’s words', 'type lw.event.save not permitted for member', NOT_SAVED], ['a bare word', 'conflict', NOT_SAVED],
    ['a sentence of its own', 'Somebody changed those days first.', 'Somebody changed those days first.'],
  ])('%s', (_what, why, said) => {
    put('Camp', { kind: 'free' }); const was = JSON.stringify(getState().period); let closed = 0
    render(<EventSheet line={0} date={a} onClose={() => { closed++ }} />); name('Camp A')
    setConflictChecker(() => (activeEnvelope()?.type === 'lw.event.save' ? why : null)); tap('event-apply')
    expect([closed, el('event-problem').textContent, (el('event-text') as HTMLInputElement).value, JSON.stringify(getState().period) === was]).toEqual([0, said, 'Camp A', true])
    setConflictChecker(null); tap('event-apply'); expect([closed, getState().period.days.find(d => d.date === a)!.events[0]]).toEqual([1, 'Camp A'])
  })
  it('a delete the same', () => {
    put('Camp', { kind: 'free' }); setConflictChecker(() => (activeEnvelope()?.type === 'lw.event.remove' ? 'conflict' : null))
    expect(saveEvent({ line: 0, date: a, scope: 'day', text: '' })).toEqual({ ok: false, reason: 'refused', message: NOT_SAVED }); expect(getState().period.days.find(d => d.date === a)!.events[0]).toBe('Camp')
    setConflictChecker(null); expect(saveEvent({ line: 0, date: a, scope: 'day', text: '' })).toEqual({ ok: true })
  })
})

/* a name that gives no letters ("!!!", a holiday of Inputs) prints a dot on the grid, and its "On grid" box stands blank: the dot typed there is a change, and no letters at all */
describe('a dot pasted into an "On grid" box that stood blank', () => {
  const dotted = () => { hol('!!!'); return () => { expect((el('event-short') as HTMLInputElement).value, 'the box stood blank').toBe(''); grid('\u2022') } }
  it('asks on the way out', () => { expect(left(dotted())).toBe('asked') })
  it('is refused at Save, the holiday kept as it was', () => {
    const typed = dotted(), kind = () => getState().period.days.find(d => d.date === a)!.eventKinds?.[0]; let closed = 0
    render(<EventSheet line={0} date={a} onClose={() => { closed++ }} />); typed(); tap('event-tag-work', 'event-apply')
    expect([kind(), closed, screen.queryByTestId('event-problem')?.textContent]).toEqual(['off', 0, 'The short form is one to three letters or digits, with no space.'])
  })
  it('a box that does show the dot (an event its preset left), emptied: Save would write nothing, so it closes without asking', () => {
    act(() => { addEventType('\u2605', 'off', 'ST') }); put('\u2605'); act(() => { updateEventType(row('\u2605'), { short: '' }); updateEventType(row('\u2605'), { name: 'Star' }) })
    expect(getState().period.days.find(d => d.date === a)!.eventShorts?.[0]).toBe('\u2022')
    expect(left(() => { expect((el('event-short') as HTMLInputElement).value).toBe('\u2022'); grid('') })).toBe('closed'); cleanup(); expect(left(() => grid('Q', '\u2022'))).toBe('closed'); cleanup()
    const day = () => JSON.stringify(getState().period.days.find(d => d.date === a)), was = day(); render(<EventSheet line={0} date={a} onClose={nothing} />); grid(''); tap('event-apply'); expect(day(), 'Save writes nothing').toBe(was)
  })
  it('untouched, or typed and taken out again, it closes without asking', () => { const typed = dotted(); expect(left(nothing)).toBe('closed'); cleanup(); expect(left(() => { typed(); grid('') })).toBe('closed') })
})
