// @vitest-environment jsdom
/* The Tracker behind Timing (chat 481, 20 Dec 26). */
import '../ui/escape'
import { beforeAll, afterAll, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { initStore, resetSession } from '../state/store'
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
const find = (q: string) => document.querySelector<HTMLElement>(q)!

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

it.each(['.timing-pill', '[data-bystander] button'])('keys on %s leave a drawn line and its undo history alone', selector => {
  act(() => { core.closeEdit(); core.setTool('line') })
  const lines = () => document.querySelectorAll('#flowSvg .linehit').length
  const n = lines()
  for (const clientX of [100, 220]) fireEvent.pointerDown(find('#flowSvg'), { clientX, clientY: 100, pointerType: 'mouse' })
  expect(lines()).toBe(n + 1)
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
