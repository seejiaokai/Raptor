// @vitest-environment jsdom
/* "SAVE AND MOVE", THE WHOLE RULE, CASE BY CASE, AGAINST WHAT SAVE REALLY WRITES (his D4993, D4950; a fresh Fable's cases, 2 Jan 27,
   docs/superpowers/briefs/2027-01-02-save-and-move-redesign-fable.md). Each case is pressed twice in the real window:
   (1) plain Save; from what stood before and what stands after, the rule's answer is worked out here, apart from the planner:
       a day picked, not of the event opened (its bar, else the day tapped), that holds after the save the very event it held before (name, kind and letters as shown): refused;
       no such day and nothing written at all: no card, it moves as it stands; else saved, and what was saved waits.
   (2) the same presses, then "Move…" and "Save and move": the window must do that very thing. So the planner's `taken` and `idle` can never part from Save. */
import { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setConflictChecker } from '../../command'
import { resetAnswerTwin } from '../../ui/AskCard'
import { bandAt, classifyEvent, dayEventKind, dayEventShort, defKey, normShort, shortOf, type EventKind, type Period } from '../engine'
import { memoryBackend } from '../state/storage'
import { getState, initStore, saveEvent, setRole, type EventSave } from '../state/store'
import { EventSheet } from './EventSheet'

const day = (n: number) => `2026-12-${n}`
const a = day(14)
const fresh = () => { initStore(memoryBackend()); setRole('admin') }
beforeEach(() => { fresh(); expect(getState().eventRows, 'the premise: two Event rows').toBe(2) })
afterEach(() => { setConflictChecker(null); resetAnswerTwin(); cleanup() })

const el = (id: string) => screen.getByTestId(id), q = (id: string) => screen.queryByTestId(id)
const tap = (...ids: string[]) => ids.forEach(id => fireEvent.click(el(id)))
const type = (id: string, ...values: string[]) => values.forEach(value => fireEvent.change(el(id), { target: { value } }))
const name = (...v: string[]) => type('event-text', ...v), grid = (...v: string[]) => type('event-short', ...v)
const put = (text: string, more: Partial<EventSave> = {}) => expect(saveEvent({ line: 0, date: a, scope: 'day', text, was: null, ...more })).toEqual({ ok: true })
const at = (n: number, text: string, more: Partial<EventSave> = {}) => put(text, { date: day(n), ...more })
const row = (n: string) => getState().eventDefs.findIndex(d => d.name === n)
const preset = (n: string) => tap(`event-quick-${row(n)}`)
const days = (...ns: number[]) => tap(...ns.map(n => `event-day-${day(n)}`))
const range = (from: number, to: number) => { if (!q('event-picker')) tap('event-scope-range'); days(from, to) }
const Camp = (more: Partial<EventSave> = {}) => put('Camp', { kind: 'free', ...more })
const bar = (from: number, to: number, text = 'Camp', more: Partial<EventSave> = {}) => put(text, { kind: 'free', date: day(from), scope: 'merge', from: day(from), to: day(to), ...more })
const rep = (from: number, to: number, text = 'Camp', more: Partial<EventSave> = {}) => put(text, { kind: 'free', date: day(from), scope: 'repeat', from: day(from), to: day(to), ...more })

type Moved = { line: number; from: string; to: string }
let moves: Moved[] = [], closed = 0
function Window({ date, line }: { date: string; line: number }) {
  const [up, setUp] = useState(true)
  return up ? <EventSheet line={line} date={date} onClose={() => { closed++; setUp(false) }} onMove={m => { moves.push(m) }} /> : null
}
const open = (date = a, line = 0) => { moves = []; closed = 0; render(<Window date={date} line={line} />) }

/* what stands on a day of a row, as stored; and as it shows */
type Stored = { text: string; kind: EventKind | null; short: string | null }
const stands = (p: Period, line: number, iso: string): Stored | null => {
  const b = bandAt(p.bands, line, iso); if (b) return { text: b.text, kind: b.kind ?? null, short: normShort(b.short) }
  const d = p.days.find(x => x.date === iso); return d?.events[line] ? { text: d.events[line]!, kind: dayEventKind(d, line), short: dayEventShort(d, line) } : null
}
const looks = (s: Stored) => { const defs = getState().eventDefs; return [defKey(s.text), s.kind ?? classifyEvent(defs, s.text), shortOf(defs, s.text, s.short)].join('|') }
const sig = (p: Period) => JSON.stringify([p.bands.map(b => [b.line, b.from, b.to, b.text, b.kind ?? null, normShort(b.short)]).sort(),
  p.days.flatMap(d => d.events.flatMap((t, l) => (t ? [[d.date, l, t, d.eventKinds?.[l] ?? null, d.eventShorts?.[l] ?? null]] : [])))])

type Want = 'refused' | 'saved, and it waits' | 'no card'
type Case = { what: string; before: () => void; how: () => void; date?: number; picked: [number, number]; lands?: number; want: Want }
const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => day(from + i))

const CASES: Case[] = [
  /* the other one, whatever was changed into it */
  { what: '01 Off day 14, PH 16; PH pressed, the 16th picked', before: () => { put('Off day'); at(16, 'PH') }, how: () => { preset('PH'); range(16, 16) }, picked: [16, 16], want: 'refused' },
  { what: '02 Camp 14, Visit 16; the name typed Visit, the 16th', before: () => { Camp(); at(16, 'Visit', { kind: 'free' }) }, how: () => { name('Visit'); range(16, 16) }, picked: [16, 16], want: 'refused' },
  { what: '03 Camp 14, Camp XY 16; the letters XY, the 16th', before: () => { Camp(); at(16, 'Camp', { kind: 'free', short: 'XY' }) }, how: () => { grid('XY'); range(16, 16) }, picked: [16, 16], want: 'refused' },
  { what: '04 Camp 14, Camp repeated 16-18; 16-18 one bar', before: () => { Camp(); rep(16, 18) }, how: () => { range(16, 16); days(18) }, picked: [16, 18], want: 'refused' },
  /* the days alone */
  { what: '05a Camp 14, a bar 15-17; the 15th alone, Repeat', before: () => { Camp(); bar(15, 17) }, how: () => { range(15, 15); tap('event-mode-repeat') }, picked: [15, 15], want: 'refused' },
  { what: '05b Camp 14, Camp 15; the 15th alone, Repeat', before: () => { Camp(); at(15, 'Camp', { kind: 'free' }) }, how: () => { range(15, 15); tap('event-mode-repeat') }, picked: [15, 15], want: 'refused' },
  { what: '05c Camp 14, a bar 15-17; its very days, one bar', before: () => { Camp(); bar(15, 17) }, how: () => { range(15, 15); days(17) }, picked: [15, 17], want: 'refused' },
  { what: '05d Camp 13, a bar 14-17; the 15th, its middle, Repeat', before: () => { at(13, 'Camp', { kind: 'free' }); bar(14, 17) }, how: () => { range(15, 15); tap('event-mode-repeat') }, date: 13, picked: [15, 15], want: 'refused' },
  /* his own, saved */
  { what: '06a a free day picked', before: Camp, how: () => range(20, 20), picked: [20, 20], want: 'saved, and it waits' },
  { what: '06b a free day and another preset', before: () => put('Off day'), how: () => { preset('PH'); range(16, 16) }, picked: [16, 16], want: 'saved, and it waits' },
  { what: '07 Camp repeated 14-16, the 14th opened, named Visit, the 16th', before: () => rep(14, 16), how: () => { name('Visit'); range(16, 16) }, picked: [16, 16], want: 'saved, and it waits' },
  { what: '08a one day made a bar 14-16', before: Camp, how: () => range(14, 16), picked: [14, 16], want: 'saved, and it waits' },
  { what: '08b one day made a bar over that day', before: Camp, how: () => tap('event-scope-range'), picked: [14, 14], want: 'saved, and it waits' },
  { what: '08c a bar 14-16 opened at the 15th, made that day', before: () => bar(14, 16), how: () => tap('event-scope-day'), date: 15, picked: [15, 15], want: 'saved, and it waits' },
  { what: '08d a bar 14-16 made 15-18', before: () => bar(14, 16), how: () => days(15, 18), date: 15, picked: [15, 18], want: 'saved, and it waits' },
  { what: '08e a bar 14-16 made the 16th by Repeat', before: () => bar(14, 16), how: () => { tap('event-mode-repeat'); days(16, 16) }, picked: [16, 16], want: 'saved, and it waits' },
  { what: '08f the middle day of three Camps, its letters XY', before: () => [14, 15, 16].forEach(n => at(n, 'Camp', { kind: 'free' })), how: () => grid('XY'), date: 15, picked: [15, 15], want: 'saved, and it waits' },
  { what: '08g Visit between two Camps, named Camp', before: () => { at(14, 'Camp', { kind: 'free' }); at(15, 'Visit', { kind: 'free' }); at(16, 'Camp', { kind: 'free' }) }, how: () => name('Camp'), date: 15, picked: [15, 15], want: 'saved, and it waits' },
  { what: '09a a bar 14-18 over an Off day on the 16th: the Event 2 row', before: () => { Camp(); at(16, 'Off day') }, how: () => range(14, 18), picked: [14, 18], lands: 1, want: 'saved, and it waits' },
  { what: '09b the 16th, an Off day there: the Event 2 row', before: () => { Camp(); at(16, 'Off day') }, how: () => range(16, 16), picked: [16, 16], lands: 1, want: 'saved, and it waits' },
  /* the days picked take in the other one beside his own */
  { what: '10a Camp 14 made 14-17 over a bar 15-17', before: () => { Camp(); bar(15, 17) }, how: () => range(14, 17), picked: [14, 17], want: 'refused' },
  { what: '10b Camp 14, Camp 17; 16-18 one bar', before: () => { Camp(); at(17, 'Camp', { kind: 'free' }) }, how: () => { range(16, 16); days(18) }, picked: [16, 18], want: 'refused' },
  /* a bar there; nothing to save; a bar opened */
  { what: '12 Visit 14, a bar Camp 16-17; named Camp, 16-17 one bar', before: () => { put('Visit', { kind: 'free' }); bar(16, 17) }, how: () => { name('Camp'); range(16, 16); days(17) }, picked: [16, 17], want: 'refused' },
  { what: '13a Camp, an Off day by its kind; the preset Off day pressed', before: Camp, how: () => preset('Off day'), picked: [14, 14], want: 'no card' },
  { what: '13b …Repeat each day over the 14th alone', before: Camp, how: () => tap('event-scope-range', 'event-mode-repeat'), picked: [14, 14], want: 'no card' },
  { what: '13c …both', before: Camp, how: () => { preset('Off day'); tap('event-scope-range', 'event-mode-repeat') }, picked: [14, 14], want: 'no card' },
  { what: '14a a bar Camp 14-15 opened, a bar Visit 16-17; named Visit, 16-17', before: () => { bar(14, 15); bar(16, 17, 'Visit') }, how: () => { name('Visit'); days(16, 17) }, picked: [16, 17], want: 'refused' },
  { what: '14b …over a Visit repeated 16-17', before: () => { bar(14, 15); rep(16, 17, 'Visit') }, how: () => { name('Visit'); days(16, 17) }, picked: [16, 17], want: 'refused' },
  /* another Event row */
  { what: 'A1 Camp 14; the same Camp on the 16th of the Event 2 row; the 16th picked', before: () => { Camp(); at(16, 'Camp', { kind: 'free', line: 1 }) }, how: () => range(16, 16), picked: [16, 16], want: 'saved, and it waits' },
  { what: 'A2 Camp 14; Camp 16 and X 17; 16-18 one bar: the Event 2 row', before: () => { Camp(); at(16, 'Camp', { kind: 'free' }); at(17, 'X', { kind: 'free' }) }, how: () => { range(16, 16); days(18) }, picked: [16, 18], lands: 1, want: 'saved, and it waits' },
  /* one standing on its own against one that follows a preset (D4971) */
  { what: 'B1 a PH that follows its preset 14; an old PH on its own 16; the 16th', before: () => { put('PH'); at(16, 'PH', { kind: 'off', short: 'PH' }) }, how: () => range(16, 16), picked: [16, 16], lands: 1, want: 'saved, and it waits' },
  { what: 'B2 two that stand on their own, 14 and 16; the 16th', before: () => { put('PH', { kind: 'off', short: 'PH' }); at(16, 'PH', { kind: 'off', short: 'PH' }) }, how: () => range(16, 16), picked: [16, 16], want: 'refused' },
  { what: 'B3 two PH that follow the preset, 14 and 16; the 16th', before: () => { put('PH'); at(16, 'PH') }, how: () => range(16, 16), picked: [16, 16], want: 'refused' },
  /* "This day" */
  { what: 'C1 Camp 14, Camp 16; the 16th picked, then "This day" again, and named Visit', before: () => { Camp(); at(16, 'Camp', { kind: 'free' }) }, how: () => { range(16, 16); tap('event-scope-day'); name('Visit') }, picked: [14, 14], want: 'saved, and it waits' },
  { what: 'C2 Camp repeated 14-16, the 15th opened, "This day", its kind made Work', before: () => rep(14, 16), how: () => tap('event-tag-work'), date: 15, picked: [15, 15], want: 'saved, and it waits' },
  /* a bar opened at its middle */
  { what: 'D1 a bar 14-18 opened at the 16th, made the 16th alone as a bar', before: () => bar(14, 18), how: () => days(16, 16), date: 16, picked: [16, 16], want: 'saved, and it waits' },
  { what: 'D2 a bar 14-16 opened at the 15th, Camp 18; made 15-18', before: () => { bar(14, 16); at(18, 'Camp', { kind: 'free' }) }, how: () => days(15, 18), date: 15, picked: [15, 18], want: 'refused' },
  /* capitals */
  { what: 'E1 Camp 14, camp 16; the 16th', before: () => { Camp(); at(16, 'camp', { kind: 'free' }) }, how: () => range(16, 16), picked: [16, 16], want: 'refused' },
  { what: 'E2 Camp 14, Camp 16; named CAMP, the 16th', before: () => { Camp(); at(16, 'Camp', { kind: 'free' }) }, how: () => { name('CAMP'); range(16, 16) }, picked: [16, 16], want: 'refused' },
  { what: 'E3 Camp repeated 14-16; named CAMP, the 16th', before: () => rep(14, 16), how: () => { name('CAMP'); range(16, 16) }, picked: [16, 16], want: 'refused' },
  /* no kind */
  { what: 'F1 two notes "Brief", 14 and 16; the 16th', before: () => { put('Brief'); at(16, 'Brief') }, how: () => range(16, 16), picked: [16, 16], want: 'refused' },
  { what: 'F2 a note Camp 14, an Off day Camp 16; the 16th: another event, the Event 2 row', before: () => { put('Camp'); at(16, 'Camp', { kind: 'free' }) }, how: () => range(16, 16), picked: [16, 16], lands: 1, want: 'saved, and it waits' },
  { what: 'F3 …and its kind made Off day too', before: () => { put('Camp'); at(16, 'Camp', { kind: 'free' }) }, how: () => { tap('event-tag-free'); range(16, 16) }, picked: [16, 16], want: 'refused' },
  /* next door or apart, one answer */
  { what: 'G1 Camp repeated 14-16, the 14th opened; the 16th, nothing else', before: () => rep(14, 16), how: () => range(16, 16), picked: [16, 16], want: 'refused' },
  { what: 'G2 Camp repeated 14-16, the 14th opened; 14-16 one bar', before: () => rep(14, 16), how: () => range(14, 16), picked: [14, 16], want: 'refused' },
  { what: 'G3 Camp repeated 14-16, the 14th opened; letters XY, the 16th', before: () => rep(14, 16), how: () => { grid('XY'); range(16, 16) }, picked: [16, 16], want: 'saved, and it waits' },
  { what: 'G4 …its kind made Work, the 16th', before: () => rep(14, 16), how: () => { tap('event-tag-work'); range(16, 16) }, picked: [16, 16], want: 'saved, and it waits' },
  /* a control pressed and nothing to write; and one beside them that does write */
  { what: 'H1 Camp, a Work event by its kind; the preset SC (Work) pressed', before: () => Camp({ kind: 'work' }), how: () => preset('SC'), picked: [14, 14], want: 'no card' },
  { what: 'H2 a PH that follows its preset; "Other…" pressed', before: () => put('PH'), how: () => tap('event-other'), picked: [14, 14], want: 'saved, and it waits' },
  { what: 'H3 a bar 14-16, nothing but "One merged bar" pressed again', before: () => bar(14, 16), how: () => tap('event-mode-repeat', 'event-mode-merge'), picked: [14, 16], want: 'no card' },
]

describe('the rule, case by case', () => {
  it.each(CASES.map(c => [c.what, c] as const))('%s', (_what, c) => {
    const date = day(c.date ?? 14), line = c.lands ?? 0
    c.before(); const was = getState().period
    const own = bandAt(was.bands, 0, date), opened = (iso: string) => (own ? own.from <= iso && iso <= own.to : iso === date)
    open(date); c.how(); tap('event-apply'); expect(closed, 'plain Save goes through').toBe(1)
    const now = getState().period
    const taken = span(...c.picked).some(iso => { const x = stands(was, line, iso), y = stands(now, line, iso); return !opened(iso) && !!x && !!y && looks(x) === looks(y) })
    const rule: Want = taken ? 'refused' : sig(was) === sig(now) ? 'no card' : 'saved, and it waits'
    expect(rule).toBe(c.want)

    cleanup(); fresh(); c.before(); const start = sig(getState().period)
    open(date); c.how(); tap('event-move'); expect(q('event-move-ask') !== null, 'the card').toBe(rule !== 'no card')
    if (rule === 'no card') {
      expect([moves, closed, sig(getState().period)]).toEqual([[{ line: 0, from: own?.from ?? date, to: own?.to ?? date }], 1, start])
      return
    }
    tap('event-move-save')
    if (rule === 'refused') {
      expect([moves, closed, q('event-problem')?.textContent, sig(getState().period)]).toEqual([[], 0, 'Those days already carry an event on this line.', start])
      return
    }
    const first = day(c.picked[0]), saved = bandAt(getState().period.bands, line, first)
    expect([closed, sig(getState().period), moves]).toEqual([1, sig(now), [{ line, from: saved?.from ?? first, to: saved?.to ?? first }]])
  })
})

/* (the days were named as the reason, and he was sent to change the wrong box: a fresh reader, 2 Jan 27) */
describe('what Save itself would refuse, over days that hold the same event: the reason is Save’s own, and put right it goes through', () => {
  it.each<[string, () => void, () => void, () => void, number]>([
    ['letters that are none, another day of the word repeated', () => rep(14, 16), () => grid('N L'), () => grid('NL'), 0],
    ['letters that are none, the same event apart', () => { Camp(); at(16, 'Camp', { kind: 'free' }) }, () => grid('N L'), () => grid('NL'), 1],
    ['…as one merged bar', () => { Camp(); at(17, 'Camp', { kind: 'free' }) }, () => { grid('N L'); range(16, 16); days(18) }, () => grid('NL'), 1],
  ])('%s', (_what, before, wrong, right, lands) => {
    before(); const start = sig(getState().period)
    open(); wrong(); if (!q('event-picker')) range(16, 16)
    tap('event-apply'); const why = el('event-problem').textContent; expect(why).toContain('The short form is one to three letters')
    tap('event-move', 'event-move-save'); expect([moves, closed, el('event-problem').textContent, sig(getState().period)]).toEqual([[], 0, why, start])
    right(); tap('event-move', 'event-move-save'); expect([moves.map(m => [m.line, m.from]), closed]).toEqual([[[lands, day(16)]], 1])
  })
})
