// @vitest-environment jsdom
import { beforeAll, afterAll, expect, it } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import * as core from './app/core.js'
import ArrangeTools from './components/ArrangeTools.jsx'
import Header from './components/Header.jsx'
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

async function stored() {
  await tick()
  const record = await storage.get('v3:master:lay:' + C.curSylId())
  expect(record).toBeTruthy()
  return JSON.parse(record!.value)
}

function away() {
  window.dispatchEvent(new Event('blur'))
  window.dispatchEvent(new Event('focus'))
  send(board, 'pointerup', 475, 338)
}

it('Delete line keeps one Undo', async () => {
  C.setTool('line')
  for (const xy of [300, 420]) {
    send(document.getElementById('flowSvg')!, 'pointerdown', xy, xy)
    send(document.getElementById('flowSvg')!, 'pointerup', xy, xy)
  }
  await C.saveChangesClick()
  if (!C.arrangeMode) C.toggleArrange()
  C.setTool('editlines')
  const before = structuredClone(C.layout.__lines)
  const tools = render(<ArrangeTools />)
  document.addEventListener('keydown', C.handleDeleteKey)
  try {
    const button = tools.container.querySelector<HTMLButtonElement>('#arrowBtn')!
    button.focus()
    const end = board.querySelector('.lend')!
    expect(send(end, 'pointerdown', 300, 300).defaultPrevented).toBe(true)
    send(end, 'pointermove', 475, 338)
    expect(C.layout.__lines).not.toEqual(before)
    expect(document.activeElement).toBe(button)
    expect(fireEvent.keyDown(button, { key: 'Delete' })).toBe(false)
    fireEvent.keyUp(button, { key: 'Delete' })
    const after = structuredClone(C.layout.__lines)
    expect(after).toHaveLength(before.length - 1)
    away()
    expect((await stored()).__lines ?? []).toEqual(after)
    expect.soft(C.layout.__lines, 'visible lines').toEqual(after)
    expect.soft(C.sylDirty, 'deletion still pending').toBe(true)
    expect.soft(C.canUndo(), 'deletion still undoable').toBe(true)
    expect.soft(await C.doUndo()).toBe(true)
    expect.soft(C.layout.__lines).toEqual(before)
    expect.soft(C.canUndo()).toBe(false)
  } finally {
    document.removeEventListener('keydown', C.handleDeleteKey)
    tools.unmount()
  }
})

it('Select all leaves balls in place', async () => {
  if (C.sylDirty) await C.saveChangesClick()
  if (!C.arrangeMode) C.toggleArrange()
  C.setTool('move')
  const tools = render(<ArrangeTools />)
  try {
    const button = tools.container.querySelector<HTMLButtonElement>('#selectAllBtn')!
    button.focus()
    const before = structuredClone(points(C.layout))
    const ball = board.querySelector('.ball')!
    expect(send(ball, 'pointerdown', 300, 300).defaultPrevented).toBe(true)
    send(ball, 'pointermove', 475, 338)
    expect(points(C.layout)).not.toEqual(before)
    expect(document.activeElement).toBe(button)
    expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(true)
    fireEvent.click(button, { detail: 0 })
    fireEvent.keyUp(button, { key: 'Enter' })
    away()
    expect.soft(points(C.layout), 'ball put back').toEqual(before)
    const font = tools.container.querySelector<HTMLInputElement>('#fontIn')!
    font.focus()
    const next = Number(font.value) < 20 ? Number(font.value) + 0.5 : 19.5
    const key = next > Number(font.value) ? 'ArrowUp' : 'ArrowDown'
    fireEvent.keyDown(font, { key })
    fireEvent.input(font, { target: { value: String(next) } })
    fireEvent.keyUp(font, { key })
    expect(C.currentFont()).toBe(next)
    expect.soft(points(await stored()), 'no unfinished move in storage').toEqual(before)
    expect(await C.doUndo()).toBe(true)
    expect.soft(points(C.layout), 'one undo').toEqual(before)
    expect.soft(C.canUndo()).toBe(false)
  } finally { tools.unmount() }
})

it('Save stays saved', async () => {
  if (C.sylDirty) await C.saveChangesClick()
  if (!C.arrangeMode) C.toggleArrange()
  C.setTool('line')
  for (const xy of [510, 620]) {
    send(document.getElementById('flowSvg')!, 'pointerdown', xy, xy)
    send(document.getElementById('flowSvg')!, 'pointerup', xy, xy)
  }
  C.setTool('editlines')
  const before = structuredClone(C.layout.__lines)
  expect(C.sylDirty).toBe(true)
  expect(C.canUndo()).toBe(true)
  const bar = render(<Header />)
  try {
    const save = bar.container.querySelector<HTMLButtonElement>('#saveChanges')!
    save.focus()
    const end = board.querySelector('.lend')!
    expect(send(end, 'pointerdown', 510, 510).defaultPrevented).toBe(true)
    send(end, 'pointermove', 475, 338)
    expect(C.layout.__lines).not.toEqual(before)
    expect(document.activeElement).toBe(save)
    expect(fireEvent.keyDown(save, { key: 'Enter' })).toBe(true)
    fireEvent.click(save, { detail: 0 })
    fireEvent.keyUp(save, { key: 'Enter' })
    await tick()
    expect(C.sylDirty).toBe(false)
    expect(C.canUndo()).toBe(false)
    away()
    await tick()
    expect(C.layout.__lines).toEqual(before)
    expect.soft(C.sylDirty, 'save still complete').toBe(false)
    expect.soft(C.canUndo(), 'no steps from before the save').toBe(false)
  } finally { bar.unmount() }
})

it('Font redraws once', async () => {
  if (C.sylDirty) await C.saveChangesClick()
  if (!C.arrangeMode) C.toggleArrange()
  C.setTool('move')
  const tools = render(<ArrangeTools />)
  const observer = new MutationObserver(() => {})
  try {
    const font = tools.container.querySelector<HTMLInputElement>('#fontIn')!
    font.focus()
    const before = structuredClone(points(C.layout))
    const ball = board.querySelector('.ball')!
    send(ball, 'pointerdown', 300, 300)
    send(ball, 'pointermove', 475, 338)
    expect(points(C.layout)).not.toEqual(before)
    expect(document.activeElement).toBe(font)
    const size = Number(font.value)
    const step = size < 20 ? 0.5 : -0.5
    const key = step > 0 ? 'ArrowUp' : 'ArrowDown'
    expect(fireEvent.keyDown(font, { key })).toBe(true)
    observer.observe(board, { childList: true })
    fireEvent.input(font, { target: { value: String(size + step) } })
    const redraws = observer.takeRecords().filter(r => [...r.addedNodes].some(n => n instanceof Element && n.matches('.flowwrap')))
    fireEvent.keyUp(font, { key })
    send(board, 'pointerup', 475, 338)
    expect(C.currentFont()).toBe(size + step)
    expect(redraws).toHaveLength(1)
  } finally {
    observer.disconnect()
    tools.unmount()
  }
})
