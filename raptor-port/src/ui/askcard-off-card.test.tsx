// @vitest-environment jsdom
/* HIS D3225 (5 Dec 26 — card 87's A, [ASKCARD-TAP-OUTSIDE]): a question card hanging from a control ("Delete Hex?", "Close
   it and lose them?") closes on a click or tap anywhere off it, as a menu does — its Cancel's effect: nothing deleted or
   saved, the choice that raised it still picked; every question card alike. And, ruled D3286 (4 Dec 26 — question R1's A):
   a tap off the card that lands on another control closes the card only and presses nothing (before it, chat 244's walk
   D found the card stayed up on a tap beside it, and another chip on the posting sheet both closed it and was pressed).
   The keyboard is not a press off the card: a control reached by Tab and Enter (a click with no pointer) still works.
   Each case seen failing first, on the build before ui/AskCard.tsx's useOffCard. */
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, afterAll, beforeAll, vi } from 'vitest'
import { AskCard } from './AskCard'
import { getState, initStore, setPostOut, setRole } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { Matrix } from '../leavewar/ui/Matrix'
import { hasStood } from '../leavewar/testkit'

/* read on a day of the app's own weeks, not on today's: left to the clock, it failed from 1 January 2027 on */
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 6, 13, 9)) })
afterAll(() => { vi.useRealTimers() })
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => cleanup())

/* a mouse press as a browser makes it: down, the mouse's own down and up, the click — its count 1, as a pointer's click
   always carries (a keyboard's click carries 0; jsdom's own default) */
const mouse = (el: Element) => {
  fireEvent.pointerDown(el, { pointerType: 'mouse', isPrimary: true })
  fireEvent.mouseDown(el); fireEvent.pointerUp(el, { pointerType: 'mouse', isPrimary: true }); fireEvent.mouseUp(el); fireEvent.click(el, { detail: 1 })
}
/* a finger's tap as WebKit makes it: the pointer and touch events, then the mouse events and click it makes after — the
   ones a refused touchend stops are never sent by a browser; sent here all the same, each must still press nothing */
const tap = (el: Element) => {
  fireEvent.pointerDown(el, { pointerType: 'touch', isPrimary: true }); fireEvent.touchStart(el)
  fireEvent.pointerUp(el, { pointerType: 'touch', isPrimary: true }); fireEvent.touchEnd(el)
  fireEvent.mouseDown(el); fireEvent.mouseUp(el); fireEvent.click(el, { detail: 1 })
}

function Harness(p: { log: string[] }) {
  const [ask, setAsk] = useState(false)
  const del = useRef<HTMLButtonElement>(null)
  return (
    <div>
      <button type="button" data-testid="other" onClick={() => p.log.push('other')} onPointerDown={() => p.log.push('other-down')}>Other</button>
      <button type="button" data-testid="del" ref={del} onClick={() => { p.log.push('del'); setAsk(true) }}>Delete</button>
      {ask && (
        <AskCard at={del.current} testid="ask" label="Delete Hex?" question="Delete Hex?" onCancel={() => { p.log.push('cancel'); setAsk(false) }}>
          <button type="button" data-testid="go" onClick={() => { p.log.push('go'); setAsk(false) }}>Delete</button>
          <button type="button" data-testid="keep" autoFocus onClick={() => { p.log.push('keep'); setAsk(false) }}>Cancel</button>
        </AskCard>
      )}
    </div>
  )
}
const up = () => screen.queryByTestId('ask')

describe('D3225 — a question card closes on a press off it, as its Cancel, and presses nothing else', () => {
  it('a mouse click on another button: the card goes as its Cancel; the button is not pressed', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    expect(up(), 'premise: the card is up').toBeTruthy()
    log.length = 0
    act(() => { mouse(screen.getByTestId('other')) })
    expect(up(), 'the card goes').toBeNull()
    expect(log, 'Cancel once; the button under the press neither pressed nor touched').toEqual(['cancel'])
  })
  it('a finger\'s tap on another button: the same — nothing under the finger pressed', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    log.length = 0
    act(() => { tap(screen.getByTestId('other')) })
    expect([up(), log]).toEqual([null, ['cancel']])
  })
  it('a click on the page\'s empty space closes it too', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    log.length = 0
    act(() => { mouse(document.body) })
    expect([up(), log]).toEqual([null, ['cancel']])
  })
  it('the control it hangs from, pressed again: the card goes, and Delete is not asked again', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    log.length = 0
    act(() => { mouse(screen.getByTestId('del')) })
    expect([up(), log]).toEqual([null, ['cancel']])
  })
  it('the next press after it is an ordinary press', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    act(() => { mouse(screen.getByTestId('other')) })
    log.length = 0
    act(() => { mouse(screen.getByTestId('other')) })
    expect(log).toEqual(['other-down', 'other'])
  })
  it('a press ON the card is the card\'s: its words keep it up; its Delete answers Delete', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    log.length = 0
    act(() => { mouse(screen.getByTestId('ask').querySelector('.askcard-q')!) })
    expect([!!up(), log], 'its words: nothing').toEqual([true, []])
    act(() => { mouse(screen.getByTestId('go')) })
    expect([up(), log]).toEqual([null, ['go']])
  })
  /* the scenario design's Astra 43 and 6 (chat 253) */
  it('a second finger landing during the tap off the card: the first finger\'s tap still presses nothing', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    log.length = 0
    const o = screen.getByTestId('other')
    act(() => {
      fireEvent.pointerDown(o, { pointerType: 'touch', isPrimary: true, pointerId: 1 })
      fireEvent.pointerDown(document.body, { pointerType: 'touch', isPrimary: false, pointerId: 2 })
      fireEvent.pointerUp(o, { pointerType: 'touch', isPrimary: true, pointerId: 1 }); fireEvent.touchEnd(o); fireEvent.click(o, { detail: 1 })
    })
    expect([up(), log]).toEqual([null, ['cancel']])
  })
  it('a press off the card never let go inside the page (released outside the window): a key pressed next still works', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    act(() => { fireEvent.pointerDown(screen.getByTestId('other'), { pointerType: 'mouse', isPrimary: true }) })
    log.length = 0
    act(() => { fireEvent.keyDown(screen.getByTestId('other'), { key: 'Enter' }); fireEvent.click(screen.getByTestId('other'), { detail: 0 }) })
    expect(log).toEqual(['other'])
  })
  it('the keyboard is not a press off it: Enter on another control (a click, no pointer) still presses it', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    log.length = 0
    act(() => { fireEvent.click(screen.getByTestId('other')) })
    expect(log).toEqual(['other'])
  })
})

/* TWO CARDS UP AT ONCE (the scenario design's Fable 36, chat 253): reachable by the keyboard — the input window's ✕ card up,
   the keys taken to the opened day's card and Delete pressed there. A press on the second card's own button is off the
   first card: the first goes as its Cancel, and the press still reaches the button it landed on — never eaten. */
function Two(p: { log: string[] }) {
  const [a, setA] = useState(true), [b, setB] = useState(true)
  const ra = useRef<HTMLButtonElement>(null), rb = useRef<HTMLButtonElement>(null)
  return (
    <div>
      <button type="button" ref={ra}>A</button><button type="button" ref={rb}>B</button>
      {a && <AskCard at={ra.current} testid="ask-a" label="A?" question="A?" onCancel={() => { p.log.push('a-cancel'); setA(false) }}>
        <button type="button" data-testid="a-go" onClick={() => { p.log.push('a-go'); setA(false) }}>Go</button></AskCard>}
      {b && <AskCard at={rb.current} testid="ask-b" label="B?" question="B?" onCancel={() => { p.log.push('b-cancel'); setB(false) }}>
        <button type="button" data-testid="b-go" onClick={() => { p.log.push('b-go'); setB(false) }}>Go</button></AskCard>}
    </div>
  )
}
describe('D3225 — two cards up at once', () => {
  it('a press on one card\'s button: the other card goes as its Cancel, and the button pressed still answers', () => {
    const log: string[] = []
    render(<Two log={log} />)
    act(() => { mouse(screen.getByTestId('b-go')) })
    expect(log.sort()).toEqual(['a-cancel', 'b-go'])
    expect([screen.queryByTestId('ask-a'), screen.queryByTestId('ask-b')]).toEqual([null, null])
  })
})

/* THE CASE THE READING IS ABOUT — the posting sheet (his card 87's picture): "Delete Hex?" up from the armed Delete chip,
   then a tap on the SANS chip beside it. Before: the card went AND SANS was saved. Now: the card goes as its Cancel and
   nothing is saved; the posting stays as it was. */
describe('D3225 on the posting sheet', () => {
  beforeEach(() => { initStore(memoryBackend()) })
  it('"Delete <name>?" up, a tap on SANS: the card goes, SANS is not saved, the posting as it was', async () => {
    const id = getState().people[0]!.id
    setRole('admin')
    setPostOut(id, '2026-06-15', 'overseas')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
    /* (the sheet has stood for half a second: one just opened ignores a finger — his D4790, ui/opened.ts — and it is the card's own rule that is asked here) */
    await hasStood()
    const p = () => getState().people.find(x => x.id === id)!
    act(() => { fireEvent.click(screen.getByTestId('postout-delete')) })
    expect(screen.getByTestId('postout-delete-ask'), 'premise: the card is up').toBeTruthy()
    act(() => { tap(screen.getByTestId('postout-sans')) })
    expect(screen.queryByTestId('postout-delete-ask'), 'the card goes').toBeNull()
    expect(p().poOutcome, 'nothing saved').toBe('overseas')
    expect(screen.getByTestId('postout-sans').getAttribute('aria-pressed'), 'SANS not picked').not.toBe('true')
    expect(screen.getByTestId('postout-line').textContent, 'the sheet as Cancel leaves it').toBe('On 15 Jun: archived.')
    expect(screen.queryByTestId('postout-delete'), 'the sheet itself stays up').toBeTruthy()
  })
})
