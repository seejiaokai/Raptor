// @vitest-environment jsdom
/* WHAT THE EVENT WINDOW SAYS OF A PRESET, AND WHEN: a reason is never in sight of a preset that is gone, and never comes or goes under a press. AND WHAT IT COUNTS AS CHANGED: what Save would
   write otherwise, no more and no less (at two boxes an Undo or a ✕ asks first) */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { warSheetCounts } from '../../state/guard'
import { memoryBackend } from '../state/storage'
import { addEventType, getState, initStore, saveEvent, setRole } from '../state/store'
import { EventSheet } from './EventSheet'

const fresh = () => { cleanup(); initStore(memoryBackend()); setRole('admin') }
beforeEach(fresh)
afterEach(cleanup)
const D = '2026-12-14', USED = 'PH is already an event type'
const el = (id: string) => screen.getByTestId(id)
const words = () => screen.queryByTestId('event-problem')?.textContent ?? null
const open = () => render(<EventSheet line={0} date={D} onClose={() => {}} />)
const names = () => getState().eventDefs.map(d => d.name)
const row = (name: string) => names().indexOf(name)
const pause = (ms = 20) => act(() => new Promise<void>(r => { setTimeout(r, ms) }))

describe('the red words of "Edit presets"', () => {
  const type = (name: string, value: string) => { const box = el(`evtype-name-${row(name)}`) as HTMLInputElement; act(() => box.focus()); fireEvent.change(box, { target: { value } }); return box }
  const leave = (box: HTMLElement) => act(() => box.blur())
  const presets = () => { open(); fireEvent.click(el('event-edit-types')) }
  const click = (on: HTMLElement) => { fireEvent.mouseUp(on); fireEvent.click(on, { detail: 1 }) }
  /* a mouse leaves the box as it goes down, a finger once it is lifted, both before the click */
  const mouse = async (on: HTMLElement, box: HTMLElement, held = 20) => { fireEvent.pointerDown(on); fireEvent.mouseDown(on); leave(box); await pause(held); const then = words(); fireEvent.pointerUp(on); click(on); await pause(); return then }
  const finger = async (on: HTMLElement, box: HTMLElement) => { fireEvent.pointerDown(on); fireEvent.pointerUp(on); fireEvent.mouseDown(on); leave(box); await pause(); const then = words(); click(on); await pause(); return then }

  it.each(['types-done', 'types-back', 'evtype-kind-3-nolv', 'evtype-del-2', 'types-reset'])('the name put right, %s held by the mouse or tapped: the old words stand till the click, then go', async id => {
    for (const [press, held] of [[mouse, 1600], [finger, 0]] as const) {
      fresh(); presets(); leave(type('Off day', 'PH')); expect(words()).toBe(USED)
      expect([await press(el(id), type('Off day', 'Day off'), held), words()]).toEqual([USED, null])
    }
  })
  it.each([['mouse', mouse], ['finger', finger]] as const)('PH typed, and the ✕ on PH itself in the same press (%s): PH goes, and no words come, ever', async (_h, press) => {
    presets(); const box = type('Off day', 'PH'); expect([await press(el('evtype-del-0'), box), row('PH'), words(), names()[0]]).toEqual([null, -1, null, 'Off day']); await pause(800); expect(words()).toBeNull()
  })
  it('…"Reset to standard", the preset in the way an added one: the same; the ✕ of another preset: the reason, after the click', async () => {
    expect(addEventType('Camp', 'work', 'CP')).toBeNull(); presets(); expect([await mouse(el('types-reset'), type('Off day', 'Camp')), words(), row('Camp')]).toEqual([null, null, -1])
    expect([await mouse(el(`evtype-del-${row('SC')}`), type('Off day', 'PH')), row('SC'), words()]).toEqual([null, -1, USED])
  })
  it('a reason standing from before, and a new one met by a press that changes the presets: the new one is said', async () => {
    presets(); leave(type('Off day', ' ')); const old = words(); expect(old).not.toBeNull()
    await mouse(el(`evtype-del-${row('SC')}`), type('Off day', 'PH')); expect([words(), old === USED]).toEqual([USED, false])
  })
  it('let go beside Done, and within the moment the ✕ on PH: no words, ever', async () => {
    presets(); const box = type('Off day', 'PH'), done = el('types-done'); fireEvent.pointerDown(done); leave(box); fireEvent.pointerUp(document.body); await pause(100)
    const x = el('evtype-del-0'); fireEvent.pointerDown(x); fireEvent.pointerUp(x); click(x); await pause(800); expect([row('PH'), words()]).toEqual([-1, null])
  })
  it('by the keys: the reason at once, and it goes with PH at Enter on its ✕', async () => {
    presets(); leave(type('Off day', 'PH')); expect(words()).toBe(USED); fireEvent.click(el('evtype-del-0')); expect([row('PH'), words()]).toEqual([-1, null])
  })
})

describe('what counts as changed is what Save would write otherwise', () => {
  const boxes = () => warSheetCounts()[0]!.boxes
  const name = (v: string) => () => fireEvent.change(el('event-text'), { target: { value: v } })
  const press = (id: string) => () => { const b = screen.queryByTestId(id); if (b) fireEvent.click(b) }
  const PH = press('event-quick-0'), SC = press('event-quick-3'), OTHER = press('event-other'), XY = () => fireEvent.change(el('event-short'), { target: { value: 'XY' } })
  const put = (text: string, kind?: 'free' | 'work') => { expect(saveEvent({ line: 0, date: D, scope: 'day', text, ...(kind ? { kind } : {}), was: null }).ok).toBe(true) }
  const day = () => { const d = getState().period.days.find(x => x.date === D)!; return JSON.stringify([d.events[0] ?? '', d.eventKinds?.[0] ?? null, d.eventShorts?.[0] ?? null]) }
  const count = (...acts: Array<() => unknown>) => { open(); const n = acts.map(a => { a(); return boxes() }); cleanup(); return n }

  it('"ph", the Name emptied, the preset pressed, the letters typed: two, for Save would write both', () => {
    put('ph'); expect(count(name(''), PH, XY)).toEqual([1, 1, 2]); open(); name('')(); PH(); XY(); press('event-apply')(); expect(day()).toBe('["PH",null,"XY"]')
  })
  it('a space at either end is none, two inside are one; a preset pressed and the first again is none, but for "ph"', () => {
    put('Visit'); expect(count(name(' Visit '), name('Vi  sit'), name('Visit'))).toEqual([0, 1, 0])
    fresh(); put('PH'); expect(count(SC, PH)).toEqual([1, 0]); fresh(); put('ph'); expect(count(SC, PH)).toEqual([1, 1])
  })
  it('a name of his own typed over by a preset’s is one; the same emptied after the preset was pressed is two', () => {
    put('Visit'); expect(count(name('PH'))).toEqual([1]); expect(count(PH, name(''))[0]).toBe(1)
  })
  it('PH pressed and "Other…" again over an event with no kind: counted, for Save would write a holiday', () => { put('Visit'); expect(count(PH, OTHER)[1]).toBeGreaterThan(0) })

  /* THE TABLE: every order of two acts, from five events */
  const ACTS = { PH, SC, OTHER, '"PH"': name('PH'), '"ph"': name('ph'), '"Visit"': name('Visit'), '"SC"': name('SC'), emptied: name('') }
  it.each<[string, 'free' | 'work' | undefined]>([['PH', undefined], ['ph', undefined], ['Visit', undefined], ['PH', 'free'], ['Visit', 'work']])('%s, kind %s: one act is never two, and no act that Save would write is none', (text, kind) => {
    const wrong: string[] = []
    for (const [a, one] of Object.entries(ACTS)) for (const [b, two] of Object.entries(ACTS)) {
      fresh(); put(text, kind); const was = day(); open(); one(); const first = boxes(); two(); const n = boxes(); press('event-apply')()
      if (first > 1) wrong.push(`${a}: ${first}`)
      if (n > 2) wrong.push(`${a}, ${b}: ${n}`)
      if (day() !== was && n === 0) wrong.push(`${a}, ${b}: nothing counted, ${was} became ${day()}`)
    }
    expect([...new Set(wrong)]).toEqual([])
  }, 60_000)
})
