// @vitest-environment jsdom
/* WHAT IS HELD DOWN NOW (his D4980, D4981; a blind read of 1 Jan 27, each case failing on the build it read): two mouse buttons, sixteen other taps, a first
   click come late, a month turned under the finger, a let-go never heard, another window taking the keys. The list: ui/holds.ts */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, escape, goInputsCal, goTracker, TRK_OPENERS, guardTeardown, press, settle, tap, tid, typeIn } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { PLANPUCKS } from '../state/plan'
import { discardStanding } from '../ui/discard'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
const hit = Object.getOwnPropertyDescriptor(document, 'elementFromPoint')
const hits = Object.getOwnPropertyDescriptor(document, 'elementsFromPoint')
afterEach(async () => {
  if (hit) Object.defineProperty(document, 'elementFromPoint', hit)
  else Reflect.deleteProperty(document, 'elementFromPoint')
  if (hits) Object.defineProperty(document, 'elementsFromPoint', hits)
  else Reflect.deleteProperty(document, 'elementsFromPoint')
  act(() => { discardStanding()?.answer(false) })
  await guardTeardown()
})

const send = (type: string, el: Element, opts: PointerEventInit = {}) => act(async () => {
  el.dispatchEvent(new PointerEvent(type, {
    bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true,
    button: type === 'pointermove' ? -1 : 0, buttons: /up|cancel|click/.test(type) ? 0 : 1,
    clientX: 210, clientY: 310, detail: /click|mouse/.test(type) ? 1 : 0, ...opts,
  }))
})
const touch = (pointerId: number): PointerEventInit => ({ pointerId, pointerType: 'touch', clientX: 650, clientY: 190 })
const asked = () => !!tid('discard-card')
const settings = async () => {
  await keyPress($('#inGear'), 'settings')
  await press(tid('iset-memberfile'))
  await typeIn('[data-testid="iset-lead"]', '10')
  return tid('win-inputsset-x')!
}
const open = async () => {
  await app()
  await goInputsCal('member')
  return settings()
}
const words = () => (tid('iset-lead') as HTMLInputElement | null)?.value

for (const lifted of [false, true]) {
  it(lifted ? 'the cross tapped twice, both let go, the first click late: the question comes' : 'the cross tapped and at once held again, the first click late: no question under the newer finger', async () => {
    const cross = await open()
    await send('pointerdown', cross, touch(7))
    await send('pointerup', cross, touch(7))
    await send('pointerdown', cross, touch(8))
    if (lifted) await send('pointerup', cross, touch(8))
    for (const t of ['mousedown', 'mouseup', 'click']) await send(t, cross, touch(7))
    await settle()
    const seen = { asked: asked(), value: words() }
    if (!lifted) await send('pointerup', cross, touch(8))
    expect(seen).toEqual({ asked: lifted, value: '10' })
    if (!lifted) {
      await escape()
      expect(asked()).toBe(true)
    }
  })
}

const date = (d: string) => $(`[data-icday="${d}"]`)!
async function noteAndSettings() {
  await app()
  await goInputsCal('member')
  await tap(date('2026-07-15'), 'the day')
  const old = new Set(PLANPUCKS.map(p => p.id))
  await press($('#icAddPuck'))
  await press($('#icNewNotePpl'))
  await press($('.ic-pickp:not(.already)'))
  await press($('#icPickOk'))
  const id = PLANPUCKS.find(p => !old.has(p.id))!.id
  const cross = await settings()
  const chip = Array.from(document.querySelectorAll<HTMLElement>('.ic-pks[data-icdrag]')).find(n => n.dataset.pid === id)!
  const day = () => PLANPUCKS.find(p => p.id === id)?.date
  Object.defineProperty(document, 'elementsFromPoint', {
    configurable: true, value: (x: number, y: number) => y < 140 ? [$('#inGear')] :
      x < 300 ? [chip, date('2026-07-15')] : [date('2026-07-16')],
  })
  expect(day()).toBe('2026-07-15')
  return { chip, day, cross, id }
}
const dragToTomorrow = async () => {
  await send('pointermove', date('2026-07-15'), { clientX: 240 })
  for (const t of ['pointermove', 'pointerup', 'mouseup']) await send(t, date('2026-07-16'), { clientX: 355 })
  await settle()
}

it('a note held through sixteen other taps: still held, and its own drop still works', async () => {
  const { chip, day } = await noteAndSettings()
  await send('pointerdown', chip)
  await send('mousedown', chip)
  const hint = tid('win-inputsset')!.querySelector('p.sset-hint')!
  for (let id = 10; id < 26; id++) {
    for (const t of ['pointerdown', 'pointerup', 'click']) await send(t, hint, touch(id))
  }
  await escape()
  const atKey = { asked: asked(), value: words(), day: day() }
  await dragToTomorrow()
  const movedUnderCard = atKey.asked && day() === '2026-07-16'
  expect({ atKey, afterDrop: day(), movedUnderCard }).toEqual({
    atKey: { asked: false, value: '10', day: '2026-07-15' }, afterDrop: '2026-07-16', movedUnderCard: false,
  })
})

it('a note carried over the month\'s edge, the month turned, let go: the next key brings the question', async () => {
  const { chip, day, cross } = await noteAndSettings()
  const grid = tid('ib-grid')!
  grid.getBoundingClientRect = () => new DOMRect(0, 140, 700, 500)
  const finger = { ...touch(7), clientX: 210, clientY: 310 }
  await send('pointerdown', chip, finger)
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 220)) })
  expect(!!$('.ic-ghost')).toBe(true)
  await send('pointermove', chip, { ...finger, clientX: 698 })
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 680)) })
  expect(chip.isConnected).toBe(false)
  await send('pointercancel', chip, { ...finger, clientX: 698 })
  expect(!!$('.ic-ghost')).toBe(true)
  await act(async () => {
    const end = new Event('touchend', { bubbles: true })
    Object.defineProperty(end, 'changedTouches', { value: [{ clientX: 210, clientY: 100, target: chip, identifier: 7 }] })
    chip.dispatchEvent(end)
  })
  expect([!!$('.ic-ghost'), day()]).toEqual([false, '2026-07-15'])
  await send('pointermove', cross, { buttons: 0 })
  await escape()
  const first = asked()
  if (!first) {
    for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) await send(t, cross)
    await settle()
  }
  const afterMouse = asked()
  if (!afterMouse) {
    const hint = tid('win-inputsset')!.querySelector('p.sset-hint')!
    for (const t of ['pointerdown', 'pointerup', 'click']) await send(t, hint, touch(8))
    await escape()
  }
  expect({ first, afterMouse, afterTouch: asked(), value: words() }).toEqual({
    first: true, afterMouse: true, afterTouch: true, value: '10',
  })
})

it('a note held, the right button pressed too, the left let go: no question, nothing carried, nothing moved', async () => {
  const { chip, day } = await noteAndSettings()
  await send('pointerdown', chip)
  await send('mousedown', chip)
  for (const t of ['pointermove', 'mousedown']) await send(t, chip, { button: 2, buttons: 3 })
  for (const t of ['pointermove', 'mouseup', 'click']) await send(t, chip, { button: 0, buttons: 2 })
  expect([asked(), !!$('.ic-ghost'), day()]).toEqual([false, false, '2026-07-15'])
  await escape()
  const during = asked()
  await send('pointermove', date('2026-07-15'), { clientX: 240, buttons: 2 })
  await send('pointermove', date('2026-07-16'), { clientX: 355, buttons: 2 })
  const underCard = asked() && !!$('.ic-ghost')
  for (const t of ['pointerup', 'mouseup', 'contextmenu']) {
    await send(t, date('2026-07-16'), { clientX: 355, button: 2, buttons: 0 })
  }
  await settle()
  const movedUnderCard = during && day() === '2026-07-16'
  if (!during) await escape()
  expect({ during, underCard, movedUnderCard, after: asked(), value: words() }).toEqual({
    during: false, underCard: false, movedUnderCard: false, after: true, value: '10',
  })
})

it('a person of a note held, let go in another window: nothing follows the free mouse to Keep editing', async () => {
  const { id, day, cross } = await noteAndSettings()
  const person = tid('idy-note-' + id)!.querySelector('.ic-secpk:not(.ic-secpk-gap)')!
  await send('pointerdown', person)
  await send('mousedown', person)
  await act(async () => {
    window.dispatchEvent(new Event('blur'))
    window.dispatchEvent(new Event('focus'))
  })
  await send('pointermove', person, { buttons: 0, clientX: 211 })
  await keyPress(cross, 'settings cross')
  expect(asked()).toBe(true)
  const stay = tid('discard-stay')!
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => stay })
  await send('pointermove', stay, { buttons: 0, clientX: 540, clientY: 200 })
  const lifted = person.classList.contains('pk-drag')
  for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
    await send(t, stay, { clientX: 540, clientY: 200 })
  }
  await settle()
  expect({ lifted, saved: day(), value: words(), asked: asked() }).toEqual({
    lifted: false, saved: '2026-07-15', value: '10', asked: false,
  })
})

it('a note held, another window and back, still held: no question, and the old drag does not go on', async () => {
  const { chip, day } = await noteAndSettings()
  await send('pointerdown', chip)
  await send('mousedown', chip)
  await act(async () => {
    window.dispatchEvent(new Event('blur'))
    window.dispatchEvent(new Event('focus'))
  })
  await send('pointermove', chip, { buttons: 1, clientX: 211 })
  expect(!!$('.ic-ghost')).toBe(false)
  await escape()
  const during = asked()
  await dragToTomorrow()
  const movedUnderCard = during && day() === '2026-07-16'
  if (!during) await escape()
  expect({ during, movedUnderCard, after: asked() }).toEqual({
    during: false, movedUnderCard: false, after: true,
  })
})

it('a person of a note held, the right button too, the left let go: nobody leaves the note', async () => {
  const { id, cross, day } = await noteAndSettings()
  const person = tid('idy-note-' + id)!.querySelector('.ic-secpk:not(.ic-secpk-gap)')!
  const bar = tid('win-inputsday')!.querySelector('.win-bar')!
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => bar })
  await send('pointerdown', person)
  await send('mousedown', person)
  for (const t of ['pointermove', 'mousedown']) await send(t, person, { button: 2, buttons: 3 })
  for (const t of ['pointermove', 'mouseup', 'click']) await send(t, person, { button: 0, buttons: 2 })
  await keyPress(cross, 'settings cross')
  const during = asked()
  expect(day()).toBe('2026-07-15')
  await send('pointermove', person, { buttons: 2, clientY: 210 })
  await send('pointerup', person, { button: 2, buttons: 0, clientY: 210 })
  const takenOffUnderCard = during && !day()
  await send('mouseup', bar, { button: 2, buttons: 0, clientY: 210 })
  await send('contextmenu', bar, { button: 2, buttons: 0, clientY: 210 })
  expect({ during, takenOffUnderCard, value: words() }).toEqual({
    during: false, takenOffUnderCard: false, value: '10',
  })
})

it('the Tracker\'s All events, something held, Escape: the list does not scroll; let go, the question', async () => {
  await app('hunter')
  await goTracker()
  await TRK_OPENERS.showAllOpen!()
  await press($('.sarow .sedit'), 'Edit')
  const boxes = Array.from(document.querySelectorAll<HTMLInputElement>('.saedit input'))
  for (const i of [0, 1]) await act(async () => {
    boxes[i]!.focus()
    fireEvent.input(boxes[i]!, { target: { value: 'draft' + i } })
  })
  act(() => { boxes[1]!.blur() })
  await settle()
  const list = $('#saBody')!
  const row = $('.saedit')!
  list.scrollTop = 700
  let calls = 0
  // No layout here. Observe the request to bring the first row back.
  row.scrollIntoView = () => { calls++ }
  const title = $('#showAllPanel h2')!
  await send('pointerdown', title)
  await send('mousedown', title)
  await escape()
  const during = { calls, shown: asked(), words: boxes.slice(0, 2).map(b => b.value) }
  await send('pointerup', title)
  await send('mouseup', title)
  if (!asked()) await escape()
  expect({ during, retry: asked() }).toEqual({
    during: { calls: 0, shown: false, words: ['draft0', 'draft1'] }, retry: true,
  })
}, 25000)
