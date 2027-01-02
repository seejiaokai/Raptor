// @vitest-environment jsdom
/* Edit chart layout on a touch screen: a finger's tap is over, its click is heard late (the page was busy), and by then the next finger press holds an event. */
import { beforeAll, afterAll, afterEach, expect, it } from 'vitest'
import * as core from './app/core.js'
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
  C.setTool('move')
})
afterEach(async () => {
  window.dispatchEvent(new Event('blur')); window.dispatchEvent(new Event('focus'))
  await tick()
})
afterAll(() => { board.remove(); storeBackend.impl = null })

const points = (l: any) => structuredClone(Object.fromEntries(Object.entries(l).filter(([k]) => !k.startsWith('__'))))
function send(target: EventTarget, type: string, id: number, x: number, y: number, kind = 'touch') {
  const over = type === 'pointerup' || type === 'click'
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, detail: type === 'click' ? 1 : 0,
    button: type === 'pointermove' ? -1 : 0, buttons: over ? 0 : 1 })
  Object.defineProperties(e, { pointerType: { value: kind }, pointerId: { value: id }, isPrimary: { value: true } })
  target.dispatchEvent(e)
}

for (const late of [false, true]) {
  it('a tap on one event, then another dragged; the click of the tap heard after the second press = ' + late, async () => {
    const [a, b] = [...board.querySelectorAll('.ball')] as [Element, Element]
    const before = points(C.layout)
    send(a, 'pointerdown', 5, 200, 200)
    send(a, 'pointerup', 5, 200, 200)
    if (!late) send(a, 'click', 5, 200, 200)
    expect(points(C.layout), 'the premise: a tap moves nothing').toEqual(before)
    send(b, 'pointerdown', 6, 300, 300)
    if (late) send(a, 'click', 5, 200, 200)
    send(b, 'pointermove', 6, 390, 350)
    send(b, 'pointermove', 6, 445, 371)
    const inHand = JSON.stringify(points(C.layout)) !== JSON.stringify(before)
    send(b, 'pointerup', 6, 445, 371)
    await tick()
    expect({ inHand, moved: JSON.stringify(points(C.layout)) !== JSON.stringify(before) }).toEqual({ inHand: true, moved: true })
  })
}

it('the late click of a tap on a button outside the chart puts the event back before the button does its work', async () => {
  const ball = board.querySelector('.ball')!, button = document.body.appendChild(document.createElement('button'))
  const before = points(C.layout); let seen: unknown
  button.onclick = () => { seen = points(C.layout) }
  send(button, 'pointerdown', 5, 20, 20); send(button, 'pointerup', 5, 20, 20)
  send(ball, 'pointerdown', 6, 300, 300); send(ball, 'pointermove', 6, 445, 371)
  expect(points(C.layout), 'the premise: carried').not.toEqual(before)
  send(button, 'click', 5, 20, 20)
  send(ball, 'pointerup', 6, 445, 371); await tick()
  button.remove()
  expect({ seen, after: points(C.layout) }).toEqual({ seen: before, after: before })
})

it('a double tap heard late puts back what is in the hand before it does its work', async () => {
  const [a, b] = [...board.querySelectorAll('.ball')] as [Element, Element]
  const before = points(C.layout)
  for (const id of [5, 6]) { send(a, 'pointerdown', id, 200, 200); send(a, 'pointerup', id, 200, 200) }
  send(b, 'pointerdown', 7, 300, 300); send(a, 'click', 5, 200, 200); send(a, 'click', 6, 200, 200)
  send(b, 'pointermove', 7, 445, 371)
  expect(points(C.layout), 'the premise: carried').not.toEqual(before)
  let seen: unknown
  a.addEventListener('dblclick', () => { seen = points(C.layout) }, { once: true, capture: true })
  send(a, 'dblclick', 6, 200, 200)
  send(b, 'pointerup', 7, 445, 371); await tick()
  expect({ seen, after: points(C.layout) }).toEqual({ seen: before, after: before })
})

/* the keys that change nothing leave the event in the hand */
it.each(['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'Tab', 'CapsLock', 'NumLock', 'ScrollLock'])('%s pressed with an event in the hand leaves it there, and the let-go drops it', async key => {
  const ball = board.querySelector('.ball')!
  const before = points(C.layout)
  send(ball, 'pointerdown', 1, 300, 300, 'mouse')
  send(ball, 'pointermove', 1, 445, 371, 'mouse')
  const carried = points(C.layout)
  expect(carried, 'the premise: carried').not.toEqual(before)
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  send(ball, 'pointerup', 1, 445, 371, 'mouse')
  await tick()
  expect(points(C.layout)).toEqual(carried)
})
