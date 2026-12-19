// @vitest-environment jsdom
/* The Tracker behind Timing (chat 481, 20 Dec 26). */
import '../ui/escape'
import { beforeAll, afterAll, afterEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { initStore, resetSession } from '../state/store'
import { setTimingOnForTest, stopTiming } from '../ui/timing'
import App from './App.jsx'
import * as core from './app/core.js'

beforeAll(async () => {
  initStore()
  resetSession({ user: 'ad', role: 'admin' })
  render(<><App /><div id="timingRoot"><button className="timing-pill" />
    <div className="floatwin" data-bystander=""><button /></div></div></>)
  await waitFor(() => expect(core.ready).toBe(true))
  await act(async () => { await core.whenLoaded(); core.toggleArrange() })
})
afterAll(cleanup)
afterEach(stopTiming)
const find = (q: string) => document.querySelector<HTMLElement>(q)!

it('Escape with only code 229 keeps the event draft until a plain Escape', () => {
  act(() => { core.openEdit(core.SYL[0]!.id) })
  const text = find('#edText') as HTMLTextAreaElement
  text.focus()
  fireEvent.change(text, { target: { value: 'Unsaved words' } })
  text.setSelectionRange(4, 4)
  const allowed = fireEvent.keyDown(text, { key: 'Escape', keyCode: 229, isComposing: false })
  expect({ allowed, editing: find('#edText') === text && document.activeElement === text }).toEqual({ allowed: true, editing: true })
  expect([text.value, text.selectionStart]).toEqual(['Unsaved words', 4])
  fireEvent.keyDown(text, { key: 'Escape' })
  expect(core.editId).toBeNull()
})

it('holding Escape after dismissing a question leaves unsaved event words in place', () => {
  act(() => { core.openEdit(core.SYL[0]!.id) })
  const text = find('#edText')
  text.focus()
  fireEvent.change(text, { target: { value: 'Unsaved words' } })
  act(() => { void core.uiConfirm('Continue?') })
  fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
  expect(core.dlg).toBeNull()
  expect(find('#edText')).toBe(text)
  fireEvent.keyDown(text, { key: 'Escape', repeat: true })
  expect((find('#edText') as HTMLInputElement | null)?.value).toBe('Unsaved words')
  fireEvent.keyDown(text, { key: 'Escape' })
  expect(core.editId).toBeNull()
})

const lines = () => document.querySelectorAll('#flowSvg .linehit').length
function drawLine() {
  const n = lines()
  for (const clientX of [100, 220]) fireEvent.pointerDown(find('#flowSvg'), { clientX, clientY: 100, pointerType: 'mouse' })
  expect(lines()).toBe(n + 1)
  return n
}

it.each([
  ['.timing-pill', 'z'], ['.timing-pill', 'Delete'],
  ['[data-bystander] button', 'z'], ['[data-bystander] button', 'Delete'],
])('after drawing from %s, the chart gets %s at the actual keyboard focus', (selector, key) => {
  setTimingOnForTest(true)
  act(() => { core.closeEdit(); core.setTool('line') })
  const target = find(selector)
  target.focus()
  fireEvent.pointerDown(target)
  expect(document.activeElement).toBe(target)
  const n = drawLine()
  fireEvent.keyDown(document.activeElement!, { key, ctrlKey: key === 'z' })
  expect(lines()).toBe(n)
})

it('with Timing stopped, an outside press leaves focus alone', () => {
  setTimingOnForTest(true)
  stopTiming()
  const target = find('.timing-pill')
  target.focus()
  fireEvent.pointerDown(document.body)
  expect(document.activeElement).toBe(target)
})

it.each(['.timing-pill', '[data-bystander] button'])('keys on %s leave a drawn line and its undo history alone', selector => {
  act(() => { core.closeEdit(); core.setTool('line') })
  const n = drawLine()
  const target = find(selector)
  target.focus()
  for (const key of ['Delete', 'Backspace', 'z']) {
    expect(fireEvent.keyDown(target, { key, ctrlKey: key === 'z' })).toBe(true)
    expect.soft(lines(), key).toBe(n + 1)
  }
  fireEvent.keyDown(document.body, { key: 'z', ctrlKey: true })
  expect(lines()).toBe(n)
  expect(fireEvent.keyDown(target, { key: 'y', ctrlKey: true })).toBe(true)
  expect(fireEvent.keyDown(target, { key: 'z', metaKey: true, shiftKey: true })).toBe(true)
  expect(lines()).toBe(n)
  fireEvent.keyDown(document.body, { key: 'y', ctrlKey: true })
  expect(lines()).toBe(n + 1)
})
