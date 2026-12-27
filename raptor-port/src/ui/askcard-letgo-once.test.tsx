// @vitest-environment jsdom
/* THE RAISING PRESS LETS GO ONCE, BY ITS OWN PRIMARY POINTER (chat 272 — the fix of the two fixes' re-read, whose own
   cases are askcard-twofix-astra.test.tsx and askcard-twofix-opus.test.tsx). The re-read's fault was one door of a
   class: something that is not the raising press's own let-go stamping its let-go afresh, so a tap long after it is
   taken for the second half of its double-tap — eaten, the card left up. The page-wide tracker in AskCard.tsx now asks
   three things of a `pointerup` before it stamps: a primary pointer's, with the press's id, and the press not let go
   yet. Each case here fails with one of the last two taken away (the id alone is askcard-read-opus.test.tsx's A2):
   - case 1 needs "not let go yet": a primary up with the press's id and no down of its own (a mouse's id never changes);
   - case 2 needs "a primary pointer's": the press's own up never came, so "not let go yet" alone would let a later
     non-primary finger, given its retired id, stamp it for the first time.
   The guards under them: the ordinary double-click and double tap still leave the card up. */
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AskCard } from './AskCard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let clock = 1000
beforeAll(() => { vi.spyOn(performance, 'now').mockImplementation(() => clock) })
afterAll(() => { vi.restoreAllMocks() })
beforeEach(() => { clock += 100000 })
afterEach(() => {
  /* (a fresh primary press, cancelled: no test leaves a swallow or a raising press behind it) */
  fireEvent.pointerDown(document.body, { pointerType: 'mouse', pointerId: 1, isPrimary: true, clientX: 9999, clientY: 9999 })
  fireEvent.pointerCancel(document.body, { pointerType: 'mouse', pointerId: 1, isPrimary: true })
  fireEvent.keyDown(document.body, { key: 'Escape' })
  cleanup()
})

type Kind = 'mouse' | 'touch'
const P = (kind: Kind, id: number, more: object = {}) => ({ pointerType: kind, pointerId: id, isPrimary: true, clientX: 10, clientY: 10, ...more })
/* one whole press, as a browser sends it */
const press = (el: Element, kind: Kind, n: number, x: number, y: number, id = kind === 'mouse' ? 1 : 7) => {
  fireEvent.pointerDown(el, P(kind, id, { clientX: x, clientY: y, buttons: 1 }))
  if (kind === 'touch') fireEvent.touchStart(el)
  fireEvent.mouseDown(el, { detail: n, clientX: x, clientY: y })
  fireEvent.pointerUp(el, P(kind, id, { clientX: x, clientY: y, buttons: 0 }))
  if (kind === 'touch') fireEvent.touchEnd(el)
  fireEvent.mouseUp(el, { detail: n, clientX: x, clientY: y })
  fireEvent.click(el, { detail: n, clientX: x, clientY: y })
}

function Harness(p: { log: string[]; raise: 'click' | 'down' }) {
  const [ask, setAsk] = useState(false)
  const del = useRef<HTMLButtonElement>(null)
  const raise = () => { p.log.push('raise'); setAsk(true) }
  return (
    <div>
      <button type="button" data-testid="del" ref={del}
        onClick={p.raise === 'click' ? (() => { if (!ask) raise() }) : undefined}
        onPointerDown={p.raise === 'down' ? (() => { if (!ask) raise() }) : undefined}>Delete</button>
      {ask && (
        <AskCard at={del.current} testid="ask" label="Delete Hex?" question="Delete Hex?" onCancel={() => { p.log.push('cancel'); setAsk(false) }}>
          <button type="button" data-testid="keep" onClick={() => { p.log.push('keep'); setAsk(false) }}>Cancel</button>
        </AskCard>
      )}
    </div>
  )
}
const up = () => !!screen.queryByTestId('ask')

describe('the raising press lets go once', () => {
  it('1. a mouse click raises the card; a second later a primary up with the mouse\'s id and no down of its own; a click at the spot at once: the card goes', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const del = screen.getByTestId('del')
    act(() => { press(del, 'mouse', 1, 50, 50) })
    expect(up(), 'premise: raised at the click').toBe(true)
    clock += 1000
    act(() => { fireEvent.pointerUp(document.body, P('mouse', 1, { clientX: 300, clientY: 300, buttons: 0 })); fireEvent.mouseUp(document.body, { detail: 1 }) })
    expect(up(), 'premise: still up after the stray let-go').toBe(true)
    clock += 100
    act(() => { press(del, 'mouse', 1, 50, 50) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })

  it('2. finger A raises the card at its down and is CANCELLED (no let-go); finger B held, finger C lands and lifts a second later with A\'s id; a new tap at A\'s spot: the card goes', () => {
    const log: string[] = []
    render(<Harness log={log} raise="down" />)
    const del = screen.getByTestId('del')
    act(() => { fireEvent.pointerDown(del, P('touch', 0, { clientX: 50, clientY: 50, buttons: 1 })); fireEvent.touchStart(del) })
    expect(up(), 'premise: raised at A\'s down').toBe(true)
    act(() => { fireEvent.pointerDown(document.body, P('touch', 1, { isPrimary: false, clientX: 300, clientY: 300, buttons: 1 })) })
    act(() => { fireEvent.pointerCancel(del, P('touch', 0, { clientX: 50, clientY: 50, buttons: 0 })) })
    clock += 1000
    act(() => { fireEvent.pointerDown(document.body, P('touch', 0, { isPrimary: false, clientX: 320, clientY: 320, buttons: 1 })) })
    act(() => { fireEvent.pointerUp(document.body, P('touch', 0, { isPrimary: false, clientX: 320, clientY: 320, buttons: 0 })) })
    act(() => { fireEvent.pointerUp(document.body, P('touch', 1, { isPrimary: false, clientX: 300, clientY: 300, buttons: 0 })) })
    expect(up(), 'premise: still up after B and C lift').toBe(true)
    clock += 100
    act(() => { press(del, 'touch', 1, 50, 50, 0) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })
})

describe('GUARD — one double-click is still one press', () => {
  it('a mouse double-click on Delete, the card raised at its first click: the second click leaves it up; a click after the double-click time closes it', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const del = screen.getByTestId('del')
    act(() => { press(del, 'mouse', 1, 50, 50) })
    clock += 120
    act(() => { press(del, 'mouse', 2, 51, 50) })
    expect([up(), log], 'the second half').toEqual([true, ['raise']])
    clock += 1000
    act(() => { press(del, 'mouse', 1, 50, 50) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })

  it('a finger\'s double tap, the card raised at the first tap\'s down, the second tap another id: it leaves the card up', () => {
    const log: string[] = []
    render(<Harness log={log} raise="down" />)
    const del = screen.getByTestId('del')
    act(() => { press(del, 'touch', 1, 50, 50, 4) })
    clock += 120
    act(() => { press(del, 'touch', 2, 50, 50, 5) })
    expect([up(), log]).toEqual([true, ['raise']])
  })
})
