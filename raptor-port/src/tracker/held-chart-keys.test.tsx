// @vitest-environment jsdom
/* Edit chart layout, something of the chart held by the mouse, and an edit made by the keys meanwhile. */
import { beforeAll, afterAll, afterEach, expect, it } from 'vitest'
import * as core from './app/core.js'
import { storage } from './storage.js'
import { storeBackend } from '../engine/hooks'
import { initStore, resetSession, notify } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { setUnitSeeds, unitsLoad } from '../state/units'

const C: any = core
const board = document.createElement('div')
const tick = () => new Promise(resolve => setTimeout(resolve, 0))
const onKey = (e: Event) => { void C.handleDeleteKey(e) }   // as the Tracker's own page hears it (tracker/App.jsx)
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
  document.addEventListener('keydown', onKey)
  await C.init()
  await C.whenLoaded()
  if (C.sylDirty) await C.saveChangesClick()
  if (!C.arrangeMode) C.toggleArrange()
})
afterEach(() => { send(window, 'pointerup', 0, 0); away() })
afterAll(() => { document.removeEventListener('keydown', onKey); board.remove(); storeBackend.impl = null })

function send(target: EventTarget, type: string, x: number, y: number) {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y,
    button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1 })
  Object.defineProperties(e, { pointerType: { value: 'mouse' }, pointerId: { value: 1 }, isPrimary: { value: true } })
  target.dispatchEvent(e)
  return e
}
function away() { window.dispatchEvent(new Event('blur')); window.dispatchEvent(new Event('focus')) }
const lines = (l: any) => structuredClone(l.__lines || [])
const points = (l: any) => structuredClone(Object.fromEntries(Object.entries(l).filter(([k]) => !k.startsWith('__'))))
const stored = async () => JSON.parse((await storage.get('v3:master:lay:' + C.curSylId()))!.value)

/* a line drawn, saved and picked, its end in the hand and carried away */
async function lineEndInHand() {
  if (!C.arrangeMode) C.toggleArrange()
  C.setTool('line')
  for (const xy of [300, 420]) {
    send(document.getElementById('flowSvg')!, 'pointerdown', xy, xy)
    send(document.getElementById('flowSvg')!, 'pointerup', xy, xy)
  }
  await C.saveChangesClick()
  if (!C.arrangeMode) C.toggleArrange()
  C.setTool('editlines')
  send(board.querySelector('.linehit')!, 'pointerdown', 300, 360)
  send(window, 'pointerup', 300, 360)
  await tick()
  const before = lines(C.layout)
  send(board.querySelector('.lend')!, 'pointerdown', 300, 300)
  send(board.querySelector('.lend')!, 'pointermove', 475, 338)
  expect(lines(C.layout), 'the premise: the end is carried').not.toEqual(before)
  return before
}
/* Enter on a button: the click the browser makes of it */
async function byKeys(press: () => unknown) {
  const b = document.createElement('button'); document.body.append(b)
  b.addEventListener('click', () => { void press() }); b.click(); b.remove(); await tick()
}
const del = () => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true }))

it('Delete with a line end in the hand, then another window: the screen and what is stored agree', async () => {
  const before = await lineEndInHand()
  del(); await tick()
  expect(lines(C.layout).length, 'the premise: the key deleted the line').toBe(before.length - 1)
  away(); await tick()
  expect(lines(C.layout), 'on screen against stored').toEqual(lines(await stored()))
})

it('Delete with a line end in the hand, let go, one Undo: the line is back as it stood before the press', async () => {
  const before = await lineEndInHand()
  del(); await tick()
  send(window, 'pointerup', 475, 338); await tick()
  expect(await C.doUndo()).toBe(true); await tick()
  expect(lines(C.layout)).toEqual(before)
})

it('the control: Delete with nothing in the hand, one Undo: the line is back', async () => {
  const before = await lineEndInHand()
  away()
  expect(lines(C.layout), 'the premise: put back').toEqual(before)
  del(); await tick()
  expect(await C.doUndo()).toBe(true); await tick()
  expect(lines(C.layout)).toEqual(before)
})

for (const [name, press] of [
  ['Save changes', () => C.saveChangesClick()],
  ['Select all', () => C.selectAllClick()],
  ['a tool', () => C.toolButtonClick('text')],
  ['Done editing chart', () => C.toggleArrange()],
] as [string, () => unknown][]) {
  it(name + ' pressed by the keys with an event in the hand, then another window: the event is back where it was', async () => {
    if (!C.arrangeMode) C.toggleArrange()
    C.setTool('move')
    C.setFont(C.currentFont() === 12 ? 11 : 12)   // an earlier edit, so that there is something to save
    await tick()
    const before = points(C.layout)
    const ball = board.querySelector('.ball')!
    send(ball, 'pointerdown', 300, 300); send(ball, 'pointermove', 445, 371)
    expect(points(C.layout), 'the premise: carried').not.toEqual(before)
    await byKeys(press)
    away(); await tick()
    expect(points(C.layout)).toEqual(before)
  })
}

it('Arrow pressed by the keys with a line end in the hand, then another window: only the arrow is saved', async () => {
  const before = await lineEndInHand()
  const shape = (ls: any[]) => ls.map(l => ({ id: l.id, pts: l.pts, a: l.a, b: l.b }))
  await byKeys(() => C.arrowClick())
  away(); await tick()
  expect(shape(lines(await stored()))).toEqual(shape(before))
  expect(lines(C.layout)).toEqual(lines(await stored()))
})
