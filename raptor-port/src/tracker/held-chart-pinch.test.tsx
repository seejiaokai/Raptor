// @vitest-environment jsdom
import { beforeAll, afterAll, afterEach, expect, it } from 'vitest'
import { render, fireEvent, cleanup } from '@testing-library/react'
import ArrangeTools from './components/ArrangeTools.jsx'
import * as core from './app/core.js'
import { storage } from './storage.js'
import { storeBackend } from '../engine/hooks'
import { initStore, resetSession, notify } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { setUnitSeeds, unitsLoad } from '../state/units'

const chart: any = core
const board = document.createElement('div')
const tick = () => new Promise<void>(resolve => setTimeout(resolve, 0))
beforeAll(async () => {
  const mem = new Map<string, string>()
  storeBackend.impl = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v) }, keys: () => [...mem.keys()] }
  setUnitSeeds(true)
  initStore()
  accountsLoad()
  unitsLoad()
  resetSession(sessionFor(signIn('ad2', 'a2')))
  notify()
  board.id = 'board'
  document.body.append(board)
  await chart.init()
  await chart.whenLoaded()
  if (chart.sylDirty) await chart.saveChangesClick()
  if (!chart.arrangeMode) chart.toggleArrange()
  await tick()
})
afterEach(async () => {
  cleanup()
  window.dispatchEvent(new Event('blur'))
  window.dispatchEvent(new Event('focus'))
  await tick()
})
afterAll(() => { board.remove(); storeBackend.impl = null })

const positions = (layout: any) => structuredClone(Object.fromEntries(
  Object.entries(layout).filter(([k]) => !k.startsWith('__'))))
const here = () => positions(chart.layout)
function finger(on: Element, type: string, id: number, x: number, primary = true) {
  const click = type === 'click'
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 240,
    detail: click ? 1 : 0, button: type === 'pointermove' ? -1 : 0, buttons: click || type === 'pointerup' ? 0 : 1 })
  Object.defineProperties(e, { pointerId: { value: id }, pointerType: { value: 'touch' }, isPrimary: { value: primary } })
  on.dispatchEvent(e)
}

it.each(['none', 'Shift', 'NumLock', 'ScrollLock'])('pinch after %s, then change the font', async key => {
  chart.setTool('move')
  const before = here()
  const ball = board.querySelector('.ball')!
  finger(ball, 'pointerdown', 11, 230)
  finger(ball, 'pointermove', 11, 345)
  expect(here(), 'ball moved').not.toEqual(before)
  if (key !== 'none') {
    for (const type of ['keydown', 'keyup']) {
      document.body.dispatchEvent(new KeyboardEvent(type, { key, code: key, bubbles: true, cancelable: true }))
    }
  }
  finger(board.querySelector('#flowSvg')!, 'pointerdown', 12, 530, false)
  expect(chart.isPinching()).toBe(true)
  finger(board, 'pointermove', 12, 500, false)
  finger(board, 'pointerup', 12, 500, false)
  finger(board, 'pointerup', 11, 345)
  expect(chart.isPinching()).toBe(false)
  expect.soft(here(), 'after pinch').toEqual(before)
  const size = chart.currentFont() === 12 ? 11 : 12
  const font = render(<ArrangeTools />).container.querySelector<HTMLInputElement>('#fontIn')!
  font.focus()
  fireEvent.input(font, { target: { value: String(size) } })
  await tick()
  const saved = JSON.parse((await storage.get('v3:master:lay:' + chart.curSylId()))!.value)
  expect(saved.__font.__all).toBe(size)
  expect(positions(saved), 'after font change').toEqual(before)
})

it.each([
  { thumb: true, late: false, id: 21 },
  { thumb: false, late: true, id: 31 },
  { thumb: true, late: true, id: 41 },
])('tap and drag, resting thumb outside chart = $thumb, delayed click = $late', async ({ thumb, late, id }) => {
  chart.setTool('move')
  const note = render(<ArrangeTools />).container.querySelector('.arrnote')!
  const [a, b] = [...board.querySelectorAll('.ball')] as [Element, Element]
  const before = here()
  finger(a, 'pointerdown', id, 215)
  finger(a, 'pointerup', id, 215)
  if (!late) finger(a, 'click', id, 215)
  if (thumb) finger(note, 'pointerdown', id + 1, 70)
  await tick()
  expect(here()).toEqual(before)
  expect(a.isConnected && b.isConnected).toBe(true)
  finger(b, 'pointerdown', id + 2, 330, !thumb)
  finger(b, 'pointermove', id + 2, 445, !thumb)
  const carried = here()
  expect(chart.isPinching()).toBe(false)
  expect(carried, 'drag began').not.toEqual(before)
  if (late) finger(a, 'click', id, 215)
  expect.soft(here(), 'still held').toEqual(carried)
  finger(b.isConnected ? b : board, 'pointerup', id + 2, 445, !thumb)
  if (thumb) finger(note, 'pointerup', id + 1, 70)
  await tick()
  expect(here(), 'ordinary drop').toEqual(carried)
})

it.each(['link', 'tool'])('a delayed click on a %s still acts and puts back the drag', which => {
  chart.setTool('move')
  const tools = render(<ArrangeTools />)
  const target = which === 'link' ? board.querySelector('.edgehit')!
    : tools.container.querySelector('button[title="Click prerequisite first, then the event that depends on it"]')!
  const before = here()
  const ball = board.querySelector('.ball')!
  const id = which === 'link' ? 51 : 61
  finger(target, 'pointerdown', id, 215)
  finger(target, 'pointerup', id, 215)
  finger(ball, 'pointerdown', id + 1, 330)
  finger(ball, 'pointermove', id + 1, 445)
  expect(here()).not.toEqual(before)
  expect(target.isConnected).toBe(true)
  finger(target, 'click', id, 215)
  finger(board, 'pointerup', id + 1, 445)
  expect(here()).toEqual(before)
  if (which === 'tool') expect(chart.tool).toBe('connect')
  else {
    chart.setTool('editlines')
    expect(board.querySelector('.linehandle')).toBeTruthy()
  }
})

it.each(['switch', 'missed release'])('after a late tap the drag still goes back on %s', async reason => {
  chart.setTool('move')
  const id = reason === 'switch' ? 71 : 81
  const [a, b] = [...board.querySelectorAll('.ball')] as [Element, Element]
  const before = here()
  const read = async () => (await storage.get('v3:master:lay:' + chart.curSylId()))?.value
  const saved = await read()
  finger(a, 'pointerdown', id, 215)
  finger(a, 'pointerup', id, 215)
  finger(b, 'pointerdown', id + 1, 330)
  finger(b, 'pointermove', id + 1, 337)
  expect(here()).not.toEqual(before)
  finger(a, 'click', id, 215)
  if (reason === 'switch') {
    window.dispatchEvent(new Event('blur'))
    window.dispatchEvent(new Event('focus'))
    finger(board, 'pointerup', id + 1, 337)
  } else {
    finger(b.isConnected ? b : board, 'click', id + 1, 337)
  }
  await tick()
  expect(here()).toEqual(before)
  expect(await read()).toEqual(saved)
})
