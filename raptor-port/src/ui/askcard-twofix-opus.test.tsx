// @vitest-environment jsdom
/* The narrow re-read of the two one-line fixes (726729628) — fresh, blind Opus. Harness and helpers modelled on
   askcard-reshape.test.tsx. One candidate finding (F1) and probes (negatives, expected to pass). */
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
  fireEvent.pointerDown(document.body, { pointerType: 'mouse', pointerId: 1, isPrimary: true, clientX: 9999, clientY: 9999 })
  fireEvent.pointerCancel(document.body, { pointerType: 'mouse', pointerId: 1, isPrimary: true })
  fireEvent.keyDown(document.body, { key: 'Escape' })
  cleanup()
  vi.useRealTimers()
})

type Kind = 'mouse' | 'touch' | 'pen'
const P = (kind: Kind, id: number, more: object = {}) => ({ pointerType: kind, pointerId: id, isPrimary: true, clientX: 10, clientY: 10, ...more })
const press = (el: Element, kind: Kind, n: number, x: number, y: number, id = kind === 'mouse' ? 1 : 7) => {
  fireEvent.pointerDown(el, P(kind, id, { clientX: x, clientY: y, buttons: 1 }))
  if (kind === 'touch') fireEvent.touchStart(el)
  fireEvent.mouseDown(el, { detail: n, clientX: x, clientY: y })
  fireEvent.pointerUp(el, P(kind, id, { clientX: x, clientY: y, buttons: 0 }))
  if (kind === 'touch') fireEvent.touchEnd(el)
  fireEvent.mouseUp(el, { detail: n, clientX: x, clientY: y })
  fireEvent.click(el, { detail: n, clientX: x, clientY: y })
}

function Harness(p: { log: string[]; raise?: 'click' | 'down' }) {
  const [ask, setAsk] = useState(false)
  const del = useRef<HTMLButtonElement>(null)
  const raise = () => { p.log.push('raise'); setAsk(true) }
  return (
    <div>
      <button type="button" data-testid="seat" onClick={() => p.log.push('seat-click')}
        onContextMenu={e => { e.preventDefault(); p.log.push('seat-menu') }}>Seat</button>
      <button type="button" data-testid="del" ref={del}
        onClick={p.raise === 'click' ? (() => { if (!ask) raise() }) : undefined}
        onPointerDown={p.raise === 'down' ? (() => { if (!ask) raise() }) : undefined}
        onKeyDown={e => { if (e.key === 'Delete' && !ask) raise() }}>Delete</button>
      {ask && (
        <AskCard at={del.current} testid="ask" label="Delete Hex?" question="Delete Hex?" onCancel={() => { p.log.push('cancel'); setAsk(false) }}>
          <button type="button" data-testid="keep" autoFocus onClick={() => { p.log.push('keep'); setAsk(false) }}>Cancel</button>
        </AskCard>
      )}
    </div>
  )
}
const up = () => !!screen.queryByTestId('ask')
const cardUp = (log: string[]) => {
  render(<Harness log={log} />)
  act(() => { fireEvent.keyDown(screen.getByTestId('del'), { key: 'Delete' }) })
  expect(up(), 'premise: the card is up').toBe(true)
  clock += 5000
  log.length = 0
  return screen.getByTestId('seat')
}

describe('F1 — fix 2 dropped the let-go listener\'s primary filter: a non-primary finger given the raising press\'s RECYCLED id renews its let-go', () => {
  /* Rests on a real browser recycling a retired pointerId for a later touch (allowed by the Pointer Events spec; Android's
     own touch ids are lowest-free and reused). jsdom only replays the ids given. On f5daa150a this passed: its pointerup
     listener read `isPrimary !== false` and C below is not primary. */
  it('finger A raises the card at its down, finger B joins, A lifts, finger C (B still held) lands and lifts a second later reusing A\'s id, B lifts, a new tap at A\'s spot: the card goes', () => {
    const log: string[] = []
    render(<Harness log={log} raise="down" />)
    const del = screen.getByTestId('del')
    act(() => { fireEvent.pointerDown(del, P('touch', 0, { clientX: 50, clientY: 50, buttons: 1 })); fireEvent.touchStart(del) })
    expect(up(), 'premise: raised at A\'s down').toBe(true)
    act(() => { fireEvent.pointerDown(document.body, P('touch', 1, { isPrimary: false, clientX: 300, clientY: 300, buttons: 1 })); fireEvent.touchStart(document.body) })
    act(() => { fireEvent.pointerUp(del, P('touch', 0, { clientX: 50, clientY: 50, buttons: 0 })); fireEvent.touchEnd(del) })
    expect(up(), 'premise: still up after A lifts').toBe(true)
    clock += 1000
    act(() => { fireEvent.pointerDown(document.body, P('touch', 0, { isPrimary: false, clientX: 320, clientY: 320, buttons: 1 })); fireEvent.touchStart(document.body) })
    act(() => { fireEvent.pointerUp(document.body, P('touch', 0, { isPrimary: false, clientX: 320, clientY: 320, buttons: 0 })); fireEvent.touchEnd(document.body) })
    act(() => { fireEvent.pointerUp(document.body, P('touch', 1, { isPrimary: false, clientX: 300, clientY: 300, buttons: 0 })); fireEvent.touchEnd(document.body) })
    expect(up(), 'premise: still up after B and C lift').toBe(true)
    clock += 100
    act(() => { press(del, 'touch', 1, 50, 50, 0) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })
})

describe('fix 1 probes (negatives)', () => {
  it('PROBE: Menu key down, ANOTHER key\'s repeat, Menu up, its menu on a seat: the menu opens', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('mouse', 1, { buttons: 1 })) })
    log.length = 0
    act(() => {
      fireEvent.keyDown(s, { key: 'ContextMenu' })
      fireEvent.keyDown(s, { key: 'Shift', repeat: true, shiftKey: true })
      fireEvent.keyUp(s, { key: 'ContextMenu' })
      fireEvent.contextMenu(s, { button: -1, detail: 0 })
    })
    expect(log).toEqual(['seat-menu'])
  })
  it('PROBE (the rule\'s harmless side): Menu key down, another key down, the Menu key\'s repeat, its menu: eaten — the last key down was not the menu key', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('mouse', 1, { buttons: 1 })) })
    log.length = 0
    act(() => {
      fireEvent.keyDown(s, { key: 'ContextMenu' })
      fireEvent.keyDown(s, { key: 'a' })
      fireEvent.keyDown(s, { key: 'ContextMenu', repeat: true })
      fireEvent.keyUp(s, { key: 'ContextMenu' })
      fireEvent.contextMenu(s, { button: -1, detail: 0 })
    })
    expect(log).toEqual([])
  })
  it('PROBE: Shift+F10 held (its menu at the down, then repeats), a right-click\'s menu after it: eaten', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('mouse', 1, { button: 2, buttons: 2 })) })
    log.length = 0
    act(() => {
      fireEvent.keyDown(s, { key: 'F10', shiftKey: true }); fireEvent.contextMenu(s, { button: -1, detail: 0 })
      fireEvent.keyDown(s, { key: 'F10', shiftKey: true, repeat: true }); fireEvent.keyDown(s, { key: 'F10', shiftKey: true, repeat: true })
      fireEvent.pointerUp(s, P('mouse', 1, { button: 2, buttons: 0 })); fireEvent.contextMenu(s, { button: 2, detail: 0 })
    })
    expect(log).toEqual(['seat-menu'])
  })
})

describe('fix 2 probes (negatives)', () => {
  it('PROBE: a finger tap whose click comes a turn after its up raises the card; the second tap at once leaves it up; the tap after closes it', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const d = screen.getByTestId('del')
    act(() => {
      fireEvent.pointerDown(d, P('touch', 5, { clientX: 50, clientY: 50, buttons: 1 })); fireEvent.touchStart(d)
      fireEvent.pointerUp(d, P('touch', 5, { clientX: 50, clientY: 50, buttons: 0 })); fireEvent.touchEnd(d)
    })
    act(() => { vi.advanceTimersByTime(5) })
    act(() => { fireEvent.mouseDown(d, { detail: 1 }); fireEvent.mouseUp(d, { detail: 1 }); fireEvent.click(d, { detail: 1, clientX: 50, clientY: 50 }) })
    expect(up(), 'premise: raised at the late click').toBe(true)
    clock += 150
    act(() => { press(d, 'touch', 2, 52, 50, 6) })
    expect(up(), 'the second tap').toBe(true)
    act(() => { vi.advanceTimersByTime(500) })
    clock += 600
    act(() => { press(d, 'touch', 1, 50, 50, 8) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })
  it('PROBE: a pen raised at its click: its double-tap\'s second half leaves the card up', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const d = screen.getByTestId('del')
    act(() => { press(d, 'pen', 1, 50, 50, 3) })
    clock += 120
    act(() => { press(d, 'pen', 2, 50, 50, 3) })
    expect([up(), log]).toEqual([true, ['raise']])
  })
  it('PROBE: a finger raises the card at its down; its second tap (another id) at once leaves it up', () => {
    const log: string[] = []
    render(<Harness log={log} raise="down" />)
    const d = screen.getByTestId('del')
    act(() => { press(d, 'touch', 1, 50, 50, 9) })
    clock += 120
    act(() => { press(d, 'touch', 2, 50, 50, 10) })
    expect([up(), log]).toEqual([true, ['raise']])
  })
  it('PROBE: a press whose let-go never comes (cancelled), a click with a count after it raises the card: no raiser — a near press closes it', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const d = screen.getByTestId('del')
    act(() => { fireEvent.pointerDown(d, P('touch', 11, { clientX: 50, clientY: 50, buttons: 1 })); fireEvent.pointerCancel(d, P('touch', 11)) })
    act(() => { vi.advanceTimersByTime(5) })
    act(() => { fireEvent.click(d, { detail: 1, clientX: 50, clientY: 50 }) })
    expect(up(), 'premise: raised').toBe(true)
    clock += 100
    act(() => { press(d, 'touch', 1, 50, 50, 12) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })
  it('PROBE: the mouse\'s non-primary companion — a non-primary finger\'s up with a DIFFERENT id after a mouse raise renews nothing', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const d = screen.getByTestId('del')
    act(() => { fireEvent.pointerDown(document.body, P('touch', 20, { clientX: 400, clientY: 400, buttons: 1 })) })
    act(() => { fireEvent.pointerDown(document.body, P('touch', 21, { isPrimary: false, clientX: 410, clientY: 400, buttons: 1 })) })
    act(() => { press(d, 'mouse', 1, 50, 50) })
    clock += 1000
    act(() => { fireEvent.pointerUp(document.body, P('touch', 21, { isPrimary: false, buttons: 0 })); fireEvent.pointerUp(document.body, P('touch', 20, { buttons: 0 })) })
    act(() => { press(d, 'mouse', 1, 50, 50) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })
})
