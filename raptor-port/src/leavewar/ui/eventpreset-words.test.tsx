// @vitest-environment jsdom
/* WHAT THE EVENT WINDOW SAYS OF A PRESET, AND WHEN: a reason is never in sight of a preset that is gone, and never comes or goes under a press */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { memoryBackend } from '../state/storage'
import { addEventType, getState, initStore, setRole } from '../state/store'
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
