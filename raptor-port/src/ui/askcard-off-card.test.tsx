// @vitest-environment jsdom
/* HIS D3225 (5 Dec 26 — card 87's A, [ASKCARD-TAP-OUTSIDE]): a question card hanging from a control ("Delete Hex?", "Close
   it and lose them?") closes on a click or tap anywhere off it, as a menu does — its Cancel's effect: nothing deleted or
   saved, the choice that raised it still picked; every question card alike. The agent's reading, told him at the build:
   a tap off the card that lands on another control closes the card only and presses nothing (before it, chat 244's walk
   D found the card stayed up on a tap beside it, and another chip on the posting sheet both closed it and was pressed).
   The keyboard is not a press off the card: a control reached by Tab and Enter (a click with no pointer) still works.
   Each case seen failing first, on the build before ui/AskCard.tsx's useOffCard. */
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AskCard } from './AskCard'
import { getState, initStore, setPostOut, setRole } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { Matrix } from '../leavewar/ui/Matrix'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => cleanup())

/* a mouse press as a browser makes it: down, the mouse's own down and up, the click */
const mouse = (el: Element) => {
  fireEvent.pointerDown(el, { pointerType: 'mouse', isPrimary: true })
  fireEvent.mouseDown(el); fireEvent.pointerUp(el, { pointerType: 'mouse', isPrimary: true }); fireEvent.mouseUp(el); fireEvent.click(el)
}
/* a finger's tap as WebKit makes it: the pointer and touch events, then the mouse events and click it makes after — the
   ones a refused touchend stops are never sent by a browser; sent here all the same, each must still press nothing */
const tap = (el: Element) => {
  fireEvent.pointerDown(el, { pointerType: 'touch', isPrimary: true }); fireEvent.touchStart(el)
  fireEvent.pointerUp(el, { pointerType: 'touch', isPrimary: true }); fireEvent.touchEnd(el)
  fireEvent.mouseDown(el); fireEvent.mouseUp(el); fireEvent.click(el)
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
  it('the keyboard is not a press off it: Enter on another control (a click, no pointer) still presses it', () => {
    const log: string[] = []
    render(<Harness log={log} />)
    act(() => { fireEvent.click(screen.getByTestId('del')) })
    log.length = 0
    act(() => { fireEvent.click(screen.getByTestId('other')) })
    expect(log).toEqual(['other'])
  })
})

/* THE CASE THE READING IS ABOUT — the posting sheet (his card 87's picture): "Delete Hex?" up from the armed Delete chip,
   then a tap on the SANS chip beside it. Before: the card went AND SANS was saved. Now: the card goes as its Cancel and
   nothing is saved; the posting stays as it was. */
describe('D3225 on the posting sheet', () => {
  beforeEach(() => { initStore(memoryBackend()) })
  it('"Delete <name>?" up, a tap on SANS: the card goes, SANS is not saved, the posting as it was', () => {
    const id = getState().people[0]!.id
    setRole('admin')
    setPostOut(id, '2026-06-15', 'overseas')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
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
