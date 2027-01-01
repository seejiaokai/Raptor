// @vitest-environment jsdom
import { beforeAll, afterAll, expect, it } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import * as core from './app/core.js'
import ArrangeTools from './components/ArrangeTools.jsx'
import { storage } from './storage.js'
import { storeBackend } from '../engine/hooks'
import { initStore, resetSession, notify } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { setUnitSeeds, unitsLoad } from '../state/units'

const C: any = core
const board = document.createElement('div')
const tick = () => new Promise(resolve => setTimeout(resolve, 0))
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
  await C.init()
  await C.whenLoaded()
  if (C.sylDirty) await C.saveChangesClick()
  if (!C.arrangeMode) C.toggleArrange()
})
afterAll(() => { board.remove(); storeBackend.impl = null })

function send(target: EventTarget, type: string, x: number, y: number) {
  const e = new MouseEvent(type, { bubbles: true, cancelable: type !== 'pointercancel', clientX: x, clientY: y,
    button: type === 'pointermove' || type === 'pointercancel' ? -1 : 0,
    buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1 })
  Object.defineProperties(e, { pointerType: { value: 'mouse' }, pointerId: { value: 1 }, isPrimary: { value: true } })
  target.dispatchEvent(e)
  return e
}
const points = (l: any) => Object.fromEntries(Object.entries(l).filter(([k]) => !k.startsWith('__')))

it('a normal move drops, a cancelled group preserves the earlier edit, and Undo still takes that edit back', async () => {
  C.setTool('move')
  const ball = () => board.querySelector('.ball')!
  const old = JSON.stringify(points(C.layout))
  const g = ball()
  send(g, 'pointerdown', 300, 300)
  send(g, 'pointermove', 392, 315)
  send(g, 'pointerup', 392, 315)
  await tick()
  expect(JSON.stringify(points(C.layout))).not.toBe(old)
  const placed = JSON.parse(JSON.stringify(points(C.layout)))
  const size = C.currentFont()
  const changed = size === 20 ? 19.5 : size + 0.5
  C.setFont(changed)
  C.setTool('select')
  C.selectAllClick()
  const saved = async () => (await storage.get('v3:master:lay:' + C.curSylId()))?.value
  await tick()
  const kept = await saved()
  expect(kept).toBeTruthy()
  const h = ball()
  send(h, 'pointerdown', 392, 315)
  send(h, 'pointermove', 545, 370)
  expect(points(C.layout)).not.toEqual(placed)
  send(h, 'pointercancel', 545, 370)
  await tick()
  expect.soft((await saved()) === kept, 'no write for the cancelled group').toBe(true)
  expect.soft(points(C.layout)).toEqual(placed)
  expect.soft(C.sylDirty).toBe(true)
  C.setTool('move')
  expect(C.currentFont()).toBe(changed)
  expect(await C.doUndo()).toBe(true)
  expect.soft(C.currentFont()).toBe(size)
  expect.soft(points(C.layout)).toEqual(placed)
  expect.soft(C.canRedo()).toBe(true)
})

for (const mode of ['move', 'select', 'editlines']) {
  it(mode + ': stepping Font while carrying must not store an unfinished move across a switch', async () => {
    if (!C.arrangeMode) C.toggleArrange()
    if (mode === 'editlines') {
      C.setTool('line')
      for (const xy of [300, 420]) {
        send(document.getElementById('flowSvg')!, 'pointerdown', xy, xy)
        send(document.getElementById('flowSvg')!, 'pointerup', xy, xy)
      }
      await C.saveChangesClick()
      if (!C.arrangeMode) C.toggleArrange()
    }
    C.setTool(mode)
    if (mode === 'select') C.selectAllClick()
    if (mode === 'editlines') {
      send(board.querySelector('.linehit')!, 'pointerdown', 300, 360)
      send(window, 'pointerup', 300, 360)
    }
    const tools = render(<ArrangeTools />)
    try {
      const font = tools.container.querySelector<HTMLInputElement>('#fontIn')!
      font.focus()
      const step = Number(font.value) < 20 ? 0.5 : -0.5
      const next = Number(font.value) + step
      const current = (l: any) => mode === 'editlines' ? l.__lines : points(l)
      const before = JSON.parse(JSON.stringify(current(C.layout)))
      const thing = board.querySelector(mode === 'editlines' ? '.lend' : '.ball')!
      expect(send(thing, 'pointerdown', 300, 300).defaultPrevented).toBe(true)
      send(thing, 'pointermove', 475, 338)
      expect(current(C.layout)).not.toEqual(before)
      expect(document.activeElement).toBe(font)
      const key = step > 0 ? 'ArrowUp' : 'ArrowDown'
      expect(fireEvent.keyDown(font, { key })).toBe(true)
      fireEvent.input(font, { target: { value: String(next) } })
      fireEvent.keyUp(font, { key })
      expect(C.currentFont()).toBe(next)
      window.dispatchEvent(new Event('blur'))
      window.dispatchEvent(new Event('focus'))
      send(board, 'pointerup', 475, 338)
      await tick()
      const record = await storage.get('v3:master:lay:' + C.curSylId())
      expect(record).toBeTruthy()
      const saved = JSON.parse(record!.value)
      expect.soft(current(saved), 'stored geometry').toEqual(before)
      expect.soft(current(C.layout), 'visible geometry').toEqual(before)
      expect.soft(C.currentFont(), 'the separate edit').toBe(next)
    } finally { tools.unmount() }
  })
}
