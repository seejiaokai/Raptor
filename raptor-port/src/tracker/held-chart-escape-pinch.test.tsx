// @vitest-environment jsdom
import '../ui/escape'
import { afterEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { initStore, resetSession } from '../state/store'
import App from '../tracker/App.jsx'
import * as core from './app/core.js'

afterEach(cleanup)
const chart: any = core
const get = (q: string) => document.querySelector<HTMLElement>(q)!
function finger(on: Element, type: string, id: number, x: number, primary = true) {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 180,
    button: type === 'pointermove' ? -1 : 0, buttons: ['click', 'pointerup'].includes(type) ? 0 : 1,
    detail: type === 'click' ? 1 : 0 })
  Object.defineProperties(e, { pointerType: { value: 'touch' }, pointerId: { value: id }, isPrimary: { value: primary } })
  fireEvent(on, e)
}

it('Connect starts afresh after Escape between the two fingers of a pinch', async () => {
  initStore()
  resetSession({ user: 'ad', role: 'admin' })
  render(<App />)
  await waitFor(() => expect(chart.ready).toBe(true))
  await act(async () => { await chart.whenLoaded(); if (!chart.arrangeMode) chart.toggleArrange() })
  fireEvent.click(get('#arrTools button[title^="Click prerequisite"]'))
  expect(chart.tool).toBe('connect')
  const events: { id: string; prereqs?: string[] }[] = chart.SYL
  const a = events.find(ev => !ev.prereqs?.length)!.id
  const b = events.find(ev => ev.id !== a && !ev.prereqs?.includes(a))!.id
  function tap(code: string, id: number, x: number) {
    const ball = [...document.querySelectorAll<SVGElement>('#flowSvg .ball')].find(el => el.dataset.id === code)!
    for (const type of ['pointerdown', 'pointerup', 'click']) finger(ball, type, id, x)
  }
  tap(a, 3, 190)
  expect(chart.halfMade()).toBe(a)
  const board = get('#board')
  // The chart's left padding stays under the finger when its contents redraw.
  finger(board, 'pointerdown', 4, 8)
  fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
  fireEvent.keyUp(document.activeElement!, { key: 'Escape' })
  expect(chart.halfMade()).toBeNull()
  finger(get('#flowSvg'), 'pointerdown', 5, 320, false)
  expect(chart.isPinching()).toBe(true)
  finger(board, 'pointermove', 5, 355, false)
  finger(board, 'pointerup', 5, 355, false)
  finger(board, 'pointerup', 4, 8)
  expect(chart.isPinching()).toBe(false)
  expect.soft(chart.halfMade(), 'after zoom').toBeNull()
  tap(b, 6, 360)
  expect.soft(chart.halfMade(), 'first pick').toBe(b)
  expect(chart.SYL.find((ev: { id: string }) => ev.id === b).prereqs ?? []).not.toContain(a)
})
