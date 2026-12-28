// @vitest-environment jsdom
/* Fresh Opus read of the three fixes (F1 twin, A1 held, A2 second finger) — chat 260. Shapes asked by the brief. */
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
  // end any swallow left running
  fireEvent.pointerDown(document.body, { pointerType: 'mouse', isPrimary: true, clientX: 9999, clientY: 9999 })
  fireEvent.pointerCancel(document.body, { pointerType: 'mouse', isPrimary: true })
  cleanup()
})

type Kind = 'mouse' | 'touch'
const press = (el: Element, kind: Kind, n: number, x: number, y: number) => {
  fireEvent.pointerDown(el, { pointerType: kind, isPrimary: true, clientX: x, clientY: y })
  if (kind === 'touch') fireEvent.touchStart(el)
  fireEvent.mouseDown(el, { detail: n, clientX: x, clientY: y })
  fireEvent.pointerUp(el, { pointerType: kind, isPrimary: true, clientX: x, clientY: y })
  if (kind === 'touch') fireEvent.touchEnd(el)
  fireEvent.mouseUp(el, { detail: n, clientX: x, clientY: y })
  fireEvent.click(el, { detail: n, clientX: x, clientY: y })
}

function Harness(p: { log: string[]; raise: 'click' | 'down' | 'up' }) {
  const [ask, setAsk] = useState(false)
  const del = useRef<HTMLButtonElement>(null)
  const raise = () => { p.log.push('raise'); setAsk(true) }
  return (
    <div>
      <button type="button" data-testid="other" onClick={() => p.log.push('other')}
        onContextMenu={e => { e.preventDefault(); p.log.push('other-menu') }}>Other</button>
      <button type="button" data-testid="del" ref={del}
        onClick={p.raise === 'click' ? (() => { if (!ask) raise() }) : undefined}
        onPointerDown={p.raise === 'down' ? (() => { if (!ask) raise() }) : undefined}
        onPointerUp={p.raise === 'up' ? (() => { if (!ask) raise() }) : undefined}
        onKeyDown={e => { if (e.key === 'Delete' && !ask) raise() }}>Delete</button>
      {ask && (
        <AskCard at={del.current} testid="ask" label="Delete Hex?" question="Delete Hex?" onCancel={() => { p.log.push('cancel'); setAsk(false) }}>
          <button type="button" data-testid="go" onClick={() => { p.log.push('go'); setAsk(false) }}>Delete</button>
          <button type="button" data-testid="keep" autoFocus onClick={() => { p.log.push('keep'); setAsk(false) }}>Cancel</button>
        </AskCard>
      )}
    </div>
  )
}
const up = () => !!screen.queryByTestId('ask')

describe('Q1 F1 — the second half of the double-click that raised the card', () => {
  for (const kind of ['mouse', 'touch'] as Kind[]) for (const raise of ['click', 'down', 'up'] as const)
    for (const [dx, dt, stays] of [[1, 100, true], [23, 100, true], [25, 100, false], [1, 399, true], [1, 401, false]] as const) {
      it(`${kind}, raised at ${raise}: second half ${dx}px / ${dt}ms → card ${stays ? 'stays' : 'goes'}`, () => {
        const log: string[] = []
        render(<Harness log={log} raise={raise} />)
        const del = screen.getByTestId('del')
        act(() => { press(del, kind, 1, 50, 50) })
        expect(up(), 'premise').toBe(true)
        clock += dt
        act(() => { press(del, kind, 2, 50 + dx, 50) })
        expect(up()).toBe(stays)
        expect(log.filter(l => l === 'raise').length, 'Delete pressed once only').toBe(1)
      })
    }
})

describe('Q2 R1 — a quick second press off a card already up is ordinary', () => {
  it('card up long ago; double-click on Other: first half cancels, second presses Other once', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    act(() => { press(screen.getByTestId('del'), 'mouse', 1, 50, 50) })
    clock += 5000
    log.length = 0
    const o = screen.getByTestId('other')
    act(() => { press(o, 'mouse', 1, 10, 10) })
    clock += 150
    act(() => { press(o, 'mouse', 2, 10, 10) })
    expect([up(), log]).toEqual([false, ['cancel', 'other']])
  })
})

describe('Q1 A1 — keys while the press off the card is held', () => {
  for (const key of ['Shift', 'a', 'Enter', ' ', 'Escape'])
    for (const kind of ['mouse', 'touch'] as Kind[])
      it(`${kind}, key "${key}" while held: Other is not pressed by the release`, () => {
        const log: string[] = []
        render(<Harness log={log} raise="click" />)
        act(() => { press(screen.getByTestId('del'), 'mouse', 1, 50, 50) })
        clock += 5000
        log.length = 0
        const o = screen.getByTestId('other')
        act(() => { fireEvent.pointerDown(o, { pointerType: kind, isPrimary: true, clientX: 10, clientY: 10 }); fireEvent.mouseDown(o, { detail: 1 }) })
        act(() => { fireEvent.keyDown(document.body, { key }); fireEvent.keyUp(document.body, { key }) })
        act(() => {
          fireEvent.pointerUp(o, { pointerType: kind, isPrimary: true }); if (kind === 'touch') fireEvent.touchEnd(o)
          fireEvent.mouseUp(o, { detail: 1 }); fireEvent.click(o, { detail: 1 })
        })
        expect(log).toEqual(['cancel'])
      })
  it('a key held down (auto-repeat) through the let-go', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    act(() => { press(screen.getByTestId('del'), 'mouse', 1, 50, 50) })
    clock += 5000
    log.length = 0
    const o = screen.getByTestId('other')
    act(() => { fireEvent.pointerDown(o, { pointerType: 'mouse', isPrimary: true }); fireEvent.mouseDown(o, { detail: 1 }) })
    act(() => { fireEvent.keyDown(document.body, { key: 'Shift' }); fireEvent.keyDown(document.body, { key: 'Shift', repeat: true }) })
    act(() => { fireEvent.pointerUp(o, { pointerType: 'mouse', isPrimary: true }); fireEvent.mouseUp(o, { detail: 1 }); fireEvent.click(o, { detail: 1 }) })
    act(() => { fireEvent.keyDown(document.body, { key: 'Shift', repeat: true }); fireEvent.keyUp(document.body, { key: 'Shift' }) })
    expect(log).toEqual(['cancel'])
    act(() => { press(o, 'mouse', 1, 10, 10) })
    expect(log).toEqual(['cancel', 'other'])
  })
})

describe('Q2 — a press off the card let go outside the window (no up, no click ever comes)', () => {
  it('Enter on another control next still presses it', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    act(() => { press(screen.getByTestId('del'), 'mouse', 1, 50, 50) })
    clock += 5000
    act(() => { fireEvent.pointerDown(screen.getByTestId('other'), { pointerType: 'mouse', isPrimary: true }) })
    log.length = 0
    act(() => { fireEvent.keyDown(screen.getByTestId('other'), { key: 'Enter' }); fireEvent.click(screen.getByTestId('other'), { detail: 0 }) })
    expect(log).toEqual(['other'])
  })
  /* FINDING CANDIDATE: the keyboard's context-menu key (Menu key / Shift+F10) — a contextmenu with no pointer — is eaten
     while `held` is stuck true; before the fix the key's keydown ended the swallow first */
  it('the context-menu key on another control next still opens its menu', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    act(() => { press(screen.getByTestId('del'), 'mouse', 1, 50, 50) })
    clock += 5000
    act(() => { fireEvent.pointerDown(screen.getByTestId('other'), { pointerType: 'mouse', isPrimary: true }) })
    log.length = 0
    const o = screen.getByTestId('other')
    act(() => { fireEvent.keyDown(o, { key: 'ContextMenu' }); fireEvent.contextMenu(o, { detail: 0, button: 0 }) })
    expect(log).toEqual(['other-menu'])
  })
})

describe('Q1 A2 — a second finger during the press off the card', () => {
  for (const order of ['second lifts first', 'first lifts first'])
    it(`second finger on Other, ${order}: nothing pressed; next tap ordinary`, () => {
      const log: string[] = []
      render(<Harness log={log} raise="click" />)
      act(() => { press(screen.getByTestId('del'), 'mouse', 1, 50, 50) })
      clock += 5000
      log.length = 0
      const o = screen.getByTestId('other'), d = screen.getByTestId('del')
      act(() => { fireEvent.pointerDown(d, { pointerType: 'touch', isPrimary: true, pointerId: 1 }); fireEvent.touchStart(d) })
      act(() => { fireEvent.pointerDown(o, { pointerType: 'touch', isPrimary: false, pointerId: 2 }); fireEvent.touchStart(o) })
      const lift1 = () => { fireEvent.pointerUp(d, { pointerType: 'touch', isPrimary: true, pointerId: 1 }); fireEvent.touchEnd(d) }
      const lift2 = () => { fireEvent.pointerUp(o, { pointerType: 'touch', isPrimary: false, pointerId: 2 }); fireEvent.touchEnd(o) }
      act(() => { if (order === 'second lifts first') { lift2(); lift1() } else { lift1(); lift2() } })
      act(() => { fireEvent.mouseDown(d, { detail: 1 }); fireEvent.mouseUp(d, { detail: 1 }); fireEvent.click(d, { detail: 1 }) })
      expect(log).toEqual(['cancel'])
      clock += 1000
      act(() => { press(o, 'touch', 1, 10, 10) })
      expect(log).toEqual(['cancel', 'other'])
    })
})

/* until 28 Dec 26 the card never lay under the point pressed, and a press on it was never eaten. On a short screen it does, its Delete where
   the Delete was, and the warning must be answered by a press of its own (D4347, D287 (3)): askcard-answer-guard.test.tsx */
describe('Q2 — a press ON the card is eaten only where it is the raising press made again', () => {
  it('within 400 ms of the raising click, 2 px from it: nothing, the card stays; 25 px from it, the card\'s Delete answers Delete', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    act(() => { press(screen.getByTestId('del'), 'mouse', 1, 50, 50) })
    clock += 100
    act(() => { press(screen.getByTestId('go'), 'mouse', 2, 52, 52) })
    expect([up(), log]).toEqual([true, ['raise']])
    act(() => { press(screen.getByTestId('go'), 'mouse', 1, 77, 52) })
    expect([up(), log]).toEqual([false, ['raise', 'go']])
  })
})

describe('Q2 — the card\'s own buttons by the keyboard while the twin press is still held', () => {
  for (const [key, id, want] of [['Enter', 'keep', 'keep'], [' ', 'go', 'go']] as const)
    it(`twin held, "${key}" on the card's ${id}: answers ${want}`, () => {
      const log: string[] = []
      render(<Harness log={log} raise="click" />)
      const del = screen.getByTestId('del')
      act(() => { press(del, 'mouse', 1, 50, 50) })
      clock += 100
      act(() => { fireEvent.pointerDown(del, { pointerType: 'mouse', isPrimary: true, clientX: 50, clientY: 50 }); fireEvent.mouseDown(del, { detail: 2 }) })
      expect(up(), 'twin: still up').toBe(true)
      const b = screen.getByTestId(id)
      act(() => { fireEvent.keyDown(b, { key }); fireEvent.keyUp(b, { key }); fireEvent.click(b, { detail: 0 }) })
      expect([up(), log]).toEqual([false, ['raise', want]])
    })
})

describe('Q3 — lastClick outliving its moment', () => {
  it('a click long before (5 s) on the same spot never makes the first press off a later card a twin', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    act(() => { press(screen.getByTestId('other'), 'mouse', 1, 50, 50) })
    clock += 5000
    act(() => { fireEvent.keyDown(document.body, { key: 'x' }) })
    act(() => { fireEvent.click(screen.getByTestId('del'), { detail: 0 }) })   // raised by the keyboard
    expect(up()).toBe(true)
    clock += 100
    act(() => { press(screen.getByTestId('other'), 'mouse', 1, 50, 50) })
    expect(up()).toBe(false)
  })
})

/* ---- added by the host (chat 260): Astra's three cases from the same re-read (GPT-6 Astra, blind), in this file's harness ---- */
describe('Astra 1 — only the click that RAISED the card is its twin', () => {
  it('a click on Other, then the card raised by the keyboard within 400 ms: a press off near that click closes the card (that click raised nothing)', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    act(() => { press(screen.getByTestId('other'), 'mouse', 1, 50, 50) })
    clock += 100
    /* (raised by the Delete key alone, no click — as the opened day's card is, C4) */
    act(() => { fireEvent.keyDown(screen.getByTestId('del'), { key: 'Delete' }) })
    expect(up(), 'premise: raised by the keyboard').toBe(true)
    clock += 100
    log.length = 0
    act(() => { press(screen.getByTestId('other'), 'mouse', 1, 51, 50) })
    expect([up(), log]).toEqual([false, ['cancel']])
  })
  it('the card up 5 s, a click on its own words, then within 400 ms a press just off it: the card closes (a later click is not the raising one)', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    act(() => { press(screen.getByTestId('del'), 'mouse', 1, 50, 50) })
    clock += 5000
    act(() => { press(screen.getByTestId('ask'), 'mouse', 1, 300, 300) })
    expect(up(), 'premise: a click on the card itself leaves it up').toBe(true)
    clock += 100
    log.length = 0
    act(() => { press(screen.getByTestId('other'), 'mouse', 1, 305, 300) })
    expect([up(), log]).toEqual([false, ['cancel']])
  })
})

function TwoCards(p: { log: string[] }) {
  const [a, setA] = useState(false)
  const [b, setB] = useState(false)
  const ra = useRef<HTMLButtonElement>(null), rb = useRef<HTMLButtonElement>(null)
  return (
    <div>
      <button type="button" data-testid="delA" ref={ra} onClick={() => setA(true)}>Delete A</button>
      <button type="button" data-testid="delB" ref={rb} onClick={() => setB(true)} onKeyDown={e => { if (e.key === 'Delete') setB(true) }}>Delete B</button>
      {a && <AskCard at={ra.current} testid="askA" label="Delete A?" question="Delete A?" onCancel={() => { p.log.push('cancelA'); setA(false) }}>
        <button type="button" data-testid="goA" onClick={() => { p.log.push('goA'); setA(false) }}>Delete</button>
      </AskCard>}
      {b && <AskCard at={rb.current} testid="askB" label="Delete B?" question="Delete B?" onCancel={() => { p.log.push('cancelB'); setB(false) }}>
        <button type="button" data-testid="goB" onClick={() => { p.log.push('goB'); setB(false) }}>Delete</button>
      </AskCard>}
    </div>
  )
}
describe('Astra 2 — two cards up: a press on the second card\'s own button is never the first card\'s twin', () => {
  it('A raised by a click, B by the keyboard within 400 ms, B\'s Delete pressed near A\'s click: B answers Delete, A goes as its Cancel', () => {
    const log: string[] = []
    render(<TwoCards log={log} />)
    act(() => { press(screen.getByTestId('delA'), 'mouse', 1, 50, 50) })
    clock += 100
    act(() => { fireEvent.keyDown(screen.getByTestId('delB'), { key: 'Delete' }) })
    expect([!!screen.queryByTestId('askA'), !!screen.queryByTestId('askB')], 'premise: both up').toEqual([true, true])
    clock += 100
    act(() => { press(screen.getByTestId('goB'), 'mouse', 1, 52, 50) })
    expect(log.slice().sort()).toEqual(['cancelA', 'goB'])
  })
})
