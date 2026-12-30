// @vitest-environment jsdom
/* G1-FIX3 ITEM 5 — ITEMS 13 AND 14 OF FIX ROUND 2 HELD BY UNIT TESTS (the third reads' Opus F3: the round added a browser test
   for each and no unit test; its proof, reads3/opus-scratch/proof-items-13-14.test.tsx, taken in here).
   - Item 13 (ui/AskCard.tsx eatAnswerTwin — his design lesson 51: the second tap of a double tap presses nothing on what
     arrives): once "Discard what you typed?" is answered by a pointer, the twin of that press is eaten — the same kind of
     pointer and button, within 500 ms of the let-go and 24 px of where it went down; any other press, a key or the time
     running out ends it; an answer by a key arms nothing.
   - Item 14 (ui/DiscardCard.tsx): while the card stands, Ctrl/Cmd + Z, Ctrl/Cmd + Y and Ctrl/Cmd + Shift + Z are refused, so
     the browser's text undo cannot empty the boxes behind it; a plain key and Ctrl+A pass; after the card goes the keys are
     the box's own again.
   - THE EATER BETWEEN TESTS (Opus F3's leak): its half second is module state, so a test ending on an answer could eat the
     next test's first press. The set-ups end it (resetAnswerTwin — here, guardTeardown, the OIL test file); the last pair
     below is that leak, pinned. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { DiscardCard } from './DiscardCard'
import { askDiscard, discardStanding } from './discard'
import { AskCard, eatAnswerTwin, resetAnswerTwin } from './AskCard'
import { withThird } from '../test-support/msq-world'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* three squadrons, as every guard file sets up (his D2630) */
withThird()

afterEach(() => {
  resetAnswerTwin()
  act(() => { discardStanding()?.answer(false) })
  cleanup()
  document.body.innerHTML = ''
})

const ptr = (type: string, x: number, y: number, kind = 'touch', id = 1, button = 0) =>
  new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: id, pointerType: kind, isPrimary: true, button })
/** a tap as a browser sends it: down, up, then the click with its count */
async function tapAt(el: Element, x: number, y: number, kind = 'touch', id = 1, button = 0) {
  await act(async () => {
    el.dispatchEvent(ptr('pointerdown', x, y, kind, id, button))
    el.dispatchEvent(ptr('pointerup', x, y, kind, id, button))
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y, button }))
  })
}
/** a form, the control that raised the card, and a control that arrives under the finger once it goes; the card standing */
async function setup() {
  const form = document.createElement('div')
  form.innerHTML = '<input id="box" value="typed">'
  document.body.appendChild(form)
  const at = document.createElement('button'); at.id = 'at'; document.body.appendChild(at)
  const under = document.createElement('button'); under.id = 'under'; document.body.appendChild(under)
  let underPressed = 0
  under.addEventListener('click', () => { underPressed++ })
  render(<DiscardCard />)
  let answer: boolean | null = null
  await act(async () => { void askDiscard({ forms: [{ name: 'Add a person', open: () => true, el: () => form }], at }).then(a => { answer = a }) })
  expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
  return { under, pressed: () => underPressed, answer: () => answer }
}
const goBtn = () => document.querySelector<HTMLElement>('[data-testid="discard-go"]')!
const stayBtn = () => document.querySelector<HTMLElement>('[data-testid="discard-stay"]')!
/** Ctrl (or another chord) and a key, pressed in the box: refused or not */
const chord = (key: string, extra: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent('keydown', { key, ctrlKey: true, bubbles: true, cancelable: true, ...extra })
  ;(document.getElementById('box') ?? document.body).dispatchEvent(e)
  return e.defaultPrevented
}

describe('G1-fix2 item 13 — a double tap on an answer is one press (his design lesson 51)', () => {
  it('Discard, then its twin 2 px away on what arrived under the finger: eaten, nothing pressed', async () => {
    const s = await setup()
    await tapAt(goBtn(), 100, 100)
    expect(s.answer()).toBe(true)
    await tapAt(s.under, 102, 101)
    expect(s.pressed(), 'the twin eaten').toBe(0)
  })
  it('Keep editing, then its twin: eaten as well', async () => {
    const s = await setup()
    await tapAt(stayBtn(), 100, 100)
    expect(s.answer()).toBe(false)
    await tapAt(s.under, 100, 100)
    expect(s.pressed()).toBe(0)
  })
  it('a press 40 px away goes through', async () => {
    const s = await setup()
    await tapAt(goBtn(), 100, 100)
    await tapAt(s.under, 140, 100)
    expect(s.pressed()).toBe(1)
  })
  it('another kind of pointer (a mouse after a touch) goes through', async () => {
    const s = await setup()
    await tapAt(goBtn(), 100, 100, 'touch')
    await tapAt(s.under, 100, 100, 'mouse')
    expect(s.pressed()).toBe(1)
  })
  it('another button (the right one) goes through', async () => {
    const s = await setup()
    await tapAt(goBtn(), 100, 100, 'mouse', 1, 0)
    let downs = 0
    s.under.addEventListener('pointerdown', () => { downs++ })
    await act(async () => { s.under.dispatchEvent(ptr('pointerdown', 100, 100, 'mouse', 1, 2)) })
    expect(downs, 'the right button\'s press reaches the control').toBe(1)
  })
  it('a key pressed between the two: the next press goes through', async () => {
    const s = await setup()
    await tapAt(goBtn(), 100, 100)
    await act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true })) })
    await tapAt(s.under, 100, 100)
    expect(s.pressed()).toBe(1)
  })
  it('after the half second (600 ms): the next press at the same spot goes through', async () => {
    const s = await setup()
    await tapAt(goBtn(), 100, 100)
    await act(async () => { await new Promise(r => setTimeout(r, 600)) })
    await tapAt(s.under, 100, 100)
    expect(s.pressed()).toBe(1)
  })
  it('Enter on Discard (a key): no twin — the next tap goes through', async () => {
    const s = await setup()
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
      goBtn().dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }))
    })
    expect(s.answer()).toBe(true)
    await tapAt(s.under, 100, 100)
    expect(s.pressed()).toBe(1)
  })
})

describe('G1-fix2 item 14 — the text-undo keys refused while the card stands', () => {
  it('while it stands: Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z, Cmd+Z refused; a plain z and Ctrl+A pass', async () => {
    await setup()
    expect(chord('z'), 'Ctrl+Z').toBe(true)
    expect(chord('y'), 'Ctrl+Y').toBe(true)
    expect(chord('Z', { shiftKey: true }), 'Ctrl+Shift+Z').toBe(true)
    expect(chord('z', { ctrlKey: false, metaKey: true }), 'Cmd+Z').toBe(true)
    expect(chord('z', { ctrlKey: false }), 'a plain z').toBe(false)
    expect(chord('a'), 'Ctrl+A').toBe(false)
  })
  it('the browser\'s own undo started another way (beforeinput historyUndo) refused while it stands', async () => {
    await setup()
    const e = new InputEvent('beforeinput', { inputType: 'historyUndo', bubbles: true, cancelable: true })
    document.getElementById('box')!.dispatchEvent(e)
    expect(e.defaultPrevented).toBe(true)
  })
  it('after Keep editing: Ctrl+Z is the box\'s own again', async () => {
    await setup()
    await tapAt(stayBtn(), 100, 100)
    expect(discardStanding()).toBeNull()
    expect(chord('z')).toBe(false)
  })
  it('a card replaced by a second ask, the second answered: no block left over', async () => {
    const s = await setup()
    const form2 = document.createElement('div'); document.body.appendChild(form2)
    await act(async () => { void askDiscard({ forms: [{ name: 'B', open: () => true, el: () => form2 }], at: null }) })
    expect(s.answer()).toBe(false)
    expect(chord('z')).toBe(true)
    await act(async () => { discardStanding()?.answer(false) })
    expect(chord('z')).toBe(false)
  })
})

/* G1-FIX3 ITEM 6 — EVERY QUESTION CARD HOLDS THE KEYS (the third reads' Opus L1, reproduced in a real browser behind the Input
   window's own question — e2e/msq-guard-discard.spec.ts): the block lives in AskCard, so any question drawn with it holds
   Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while it stands — here a plain question card, not "Discard what you typed?" */
describe('G1-fix3 item 6 — any question card holds the text-undo keys while it stands', () => {
  it('a plain question card (another of the app\'s questions): Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z refused; gone, the keys are the box\'s own', async () => {
    const form = document.createElement('div')
    form.innerHTML = '<input id="box" value="typed">'
    document.body.appendChild(form)
    const at = document.createElement('button'); document.body.appendChild(at)
    const view = render(<AskCard at={at} onCancel={() => {}} testid="plain-ask" label="Delete Hex?" question="Delete Hex?"><button type="button">Delete</button></AskCard>)
    expect(document.querySelector('[data-testid="plain-ask"]'), 'the premise: the card stands').not.toBeNull()
    expect([chord('z'), chord('y'), chord('Z', { shiftKey: true })]).toEqual([true, true, true])
    expect(chord('a'), 'Ctrl+A passes').toBe(false)
    view.unmount()
    expect(chord('z'), 'gone: Ctrl+Z is the box\'s own').toBe(false)
  })
})

/* THE LEAK, PINNED (Opus F3): the first test ends on a tap of Discard, its eater armed; the second test's first press comes at
   the same spot at once. Each test's own set-up ends the eater, so the second test's press is its own */
describe('G1-fix3 item 5 — the eater never outlives its test', () => {
  it('(1 of 2) ends on a tap of Discard, its eater armed', async () => {
    const s = await setup()
    await tapAt(goBtn(), 100, 100)
    expect(s.answer()).toBe(true)
  })
  it('(2 of 2) the first press of the next test, at the same spot: pressed', async () => {
    const b = document.createElement('button')
    let n = 0
    b.addEventListener('click', () => { n++ })
    document.body.appendChild(b)
    await tapAt(b, 100, 100)
    expect(n, 'not eaten by the test before').toBe(1)
  })
})

/* THE SECOND FINGER DOWN BEFORE THE ANSWER'S OWN CLICK (the blind pair's redesign, 29 Dec 26) */
describe('the second press begun before the first one\'s click answers', () => {
  const send = (el: Element, type: string, id: number, x: number) => act(async () => { el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true,
    clientX: x, clientY: 100, pointerId: id, pointerType: 'touch', isPrimary: true, button: 0, detail: type === 'click' ? 1 : 0 })) })
  it.each([false, true])('Keep editing, the second already lifted: %s. It presses nothing; the tap after it does', async lifted => {
    const s = await setup(), a = stayBtn()
    await act(async () => {
      a.dispatchEvent(ptr('pointerdown', 100, 100, 'touch', 7)); a.dispatchEvent(ptr('pointerup', 100, 100, 'touch', 7))
      a.dispatchEvent(ptr('pointerdown', 102, 100, 'touch', 8))
      if (lifted) a.dispatchEvent(ptr('pointerup', 102, 100, 'touch', 8))
      a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: 100, clientY: 100 }))
    })
    expect(s.answer()).toBe(false)
    await act(async () => {
      if (!lifted) s.under.dispatchEvent(ptr('pointerup', 102, 100, 'touch', 8))
      s.under.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: 102, clientY: 100 }))
    })
    expect(s.pressed()).toBe(0)
    await tapAt(s.under, 102, 100, 'touch', 9)
    expect(s.pressed()).toBe(1)
  })
  it('Discard, the clicks named: its second half presses nothing on what arrived', async () => {
    const s = await setup(), go = goBtn()
    await send(go, 'pointerdown', 1, 100); await send(go, 'pointerup', 1, 100); await send(go, 'pointerdown', 2, 101)
    await send(go, 'click', 1, 100)
    expect(s.answer(), 'the premise').toBe(true)
    await send(s.under, 'pointerup', 2, 101); await send(s.under, 'click', 2, 101)
    expect(s.pressed()).toBe(0)
  })
  it('Keep editing, the second finger down on the page behind the card: the first still answered, so a third tap at its place is eaten or his by the same rule as ever', async () => {
    const s = await setup(), a = stayBtn(), behind = document.createElement('button')
    document.body.appendChild(behind)
    await send(a, 'pointerdown', 1, 100); await send(a, 'pointerup', 1, 100); await send(behind, 'pointerdown', 2, 110)
    behind.remove()
    await send(a, 'click', 1, 100)
    await send(s.under, 'pointerup', 2, 110); await send(s.under, 'click', 2, 110)
    expect(s.pressed(), 'what it pressed has gone from under it').toBe(0)
  })
  it('the control it went down on, still under it, is pressed: Undo twice on a slow page is two steps', async () => {
    const undo = document.createElement('button'); document.body.appendChild(undo)
    let steps = 0
    undo.addEventListener('click', () => { steps++; eatAnswerTwin(() => false) })
    await send(undo, 'pointerdown', 1, 100); await send(undo, 'pointerup', 1, 100); await send(undo, 'pointerdown', 2, 101)
    await send(undo, 'click', 1, 100)
    await send(undo, 'pointerup', 2, 101); await send(undo, 'click', 2, 101)
    expect(steps).toBe(2)
  })
})
