// @vitest-environment jsdom
/* A mouse button still down on a calendar note, though the page no longer counts it as held: another window took the keyboard for a moment, or a second
   button was pressed and the first let go. Escape then raises the question, and the note is still in the hand behind it. */
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, escape, goInputsCal, guardTeardown, press, settle, tap, tid, typeIn } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { PLANPUCKS } from '../state/plan'
import { resetAnswerTwin } from '../ui/AskCard'
import { DiscardCard } from '../ui/DiscardCard'
import { askDiscard, discardStanding } from '../ui/discard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

type One = Partial<PointerEventInit>
const send = (type: string, el: Element, o: One = {}) => act(async () => {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: type === 'pointermove' ? -1 : 0,
    buttons: /up|cancel|click/.test(type) ? 0 : 1, clientX: 210, clientY: 310, detail: /click|mouse/.test(type) ? 1 : 0, ...o }))
})
const card = () => tid('discard-card')

describe('in the app', () => {
  withThird()
  const hits = Object.getOwnPropertyDescriptor(document, 'elementsFromPoint')
  afterEach(async () => {
    if (hits) Object.defineProperty(document, 'elementsFromPoint', hits); else Reflect.deleteProperty(document, 'elementsFromPoint')
    act(() => { discardStanding()?.answer(false) }); await guardTeardown()
  })
  const date = (d: string) => $(`[data-icday="${d}"]`)!
  /* a note on 15 July, the calendar's settings open with two boxes changed, and where things lie on the screen */
  async function held() {
    await app(); await goInputsCal('member'); await tap(date('2026-07-15'), 'the day')
    const old = new Set(PLANPUCKS.map(p => p.id))
    await press($('#icAddPuck')); await press($('#icNewNotePpl')); await press($('.ic-pickp:not(.already)')); await press($('#icPickOk'))
    const id = PLANPUCKS.find(p => !old.has(p.id))!.id
    await keyPress($('#inGear'), 'settings'); await press(tid('iset-memberfile')); await typeIn('[data-testid="iset-lead"]', '10')
    const chip = Array.from(document.querySelectorAll<HTMLElement>('.ic-pks[data-icdrag]')).find(n => n.dataset.pid === id)!
    expect(chip, 'premise: the note is drawn on the month').toBeTruthy()
    Object.defineProperty(document, 'elementsFromPoint', { configurable: true, value: (x: number, y: number) => y < 140 ? [$('#inGear')] : x < 300 ? [chip, date('2026-07-15')] : [date('2026-07-16')] })
    await send('pointerdown', chip); await send('mousedown', chip)
    return { chip, where: () => PLANPUCKS.find(p => p.id === id)?.date }
  }
  async function carryOnAndLetGo() {
    for (const x of [260, 355]) await send('pointermove', date(x < 300 ? '2026-07-15' : '2026-07-16'), { clientX: x })
    await send('pointerup', date('2026-07-16'), { clientX: 355 }); await send('mouseup', date('2026-07-16'), { clientX: 355 }); await settle()
  }

  it('control: a note held and nothing else: no question comes up', async () => {
    await held(); await escape(); expect(card()).toBeNull()
  })
  it('another window took the keyboard and gave it back, the button still down: whatever Escape does, the note is not moved behind the question', async () => {
    const n = await held()
    await act(async () => { window.dispatchEvent(new Event('blur')) }); await act(async () => { window.dispatchEvent(new Event('focus')) })
    await escape(); const up = !!card()
    await carryOnAndLetGo()
    expect({ up, movedBehindIt: up && n.where() !== '2026-07-15' }).toEqual({ up, movedBehindIt: false })
  })
  it('the same, let go off the month, Keep editing, then another date clicked: the note is not moved', async () => {
    const n = await held()
    await act(async () => { window.dispatchEvent(new Event('blur')) }); await escape()
    expect(card(), 'the premise: let go for all the page knows, so it comes').not.toBeNull()
    await send('pointermove', $('#inGear')!, { clientY: 100 }); await send('pointerup', $('#inGear')!, { clientY: 100 }); await send('mouseup', $('#inGear')!, { clientY: 100 })
    await act(async () => { await new Promise(r => setTimeout(r, 600)) })
    await keyPress(tid('discard-stay'), 'keep editing')
    for (const t of ['pointermove', 'pointerdown', 'pointerup', 'click']) await send(t, date('2026-07-16'), { clientX: 355, ...(t === 'pointermove' ? { buttons: 0 } : {}) })
    await settle(); expect(n.where()).toBe('2026-07-15')
  })
  it('the right button pressed too and the left let go, the right still down: no question comes up, and the note is not moved behind one', async () => {
    const n = await held()
    await send('pointermove', n.chip, { button: 2, buttons: 3 }); await send('mousedown', n.chip, { button: 2, buttons: 3 })
    await send('pointermove', n.chip, { button: 0, buttons: 2 }); await send('mouseup', n.chip, { button: 0, buttons: 2 }); await send('click', n.chip, { buttons: 2 })
    await escape(); const up = !!card()
    for (const x of [260, 355]) await send('pointermove', date(x < 300 ? '2026-07-15' : '2026-07-16'), { clientX: x, buttons: 2 })
    await send('pointerup', date('2026-07-16'), { clientX: 355, button: 2 }); await settle()
    expect({ up, movedBehindIt: up && n.where() !== '2026-07-15' }).toEqual({ up: false, movedBehindIt: false })
  })
})

describe('a press owed its click, and a pen beside the mouse', () => {
  const made: Element[] = []
  afterEach(() => { act(() => { discardStanding()?.answer(false) }); resetAnswerTwin(); cleanup(); for (const n of made.splice(0)) n.remove() })
  const make = (tag: string) => { const el = document.createElement(tag); document.body.append(el); made.push(el); return el as HTMLElement }
  const said: boolean[] = []
  async function byKey() {
    const form = make('div')
    const key = (e: Event) => { if (e.target === document) void askDiscard({ forms: [{ name: 'Ranger', open: () => true, el: () => form }], at: null }).then(go => { said.push(go) }) }
    document.addEventListener('keydown', key)
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true, cancelable: true })) })
    document.removeEventListener('keydown', key)
  }
  it('a tap let go, a key raises the question before its click is heard, and that click falls on "Discard": not answered', async () => {
    said.length = 0; render(<DiscardCard />); const b = make('button'), one: One = { pointerId: 9, pointerType: 'touch' }
    await send('pointerdown', b, one); await send('pointerup', b, one); await byKey(); expect(card(), 'premise').not.toBeNull()
    await send('click', tid('discard-go')!, one)
    expect([!!card(), said]).toEqual([true, []])
  })
  it('the mouse held, a pen passing over the page with nothing down: the mouse is still held', async () => {
    render(<DiscardCard />); const b = make('div')
    await send('pointerdown', make('div'), { pointerId: 3, pointerType: 'pen' }); await send('pointerup', b, { pointerId: 3, pointerType: 'pen' })
    await send('pointerdown', b); await send('pointermove', b, { pointerId: 3, pointerType: 'pen', buttons: 0 }); await byKey()
    expect(card()).toBeNull()
  })
})
