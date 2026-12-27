// @vitest-environment jsdom
/* [ASKCARD-TAP-OUTSIDE] the reshape's code read — fresh, blind Opus (chat 266, commit f5daa150a). Candidate findings and
   probes, modelled on askcard-reshape.test.tsx. */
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

function Harness(p: { log: string[] }) {
  const [ask, setAsk] = useState(false)
  const del = useRef<HTMLButtonElement>(null)
  return (
    <div>
      <button type="button" data-testid="seat" onClick={() => p.log.push('seat-click')}
        onContextMenu={e => { e.preventDefault(); p.log.push('seat-menu') }}>Seat</button>
      <button type="button" data-testid="del" ref={del}
        onKeyDown={e => { if (e.key === 'Delete' && !ask) setAsk(true) }}>Delete</button>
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

describe('rule 1 — the keyboard\'s own menu passes', () => {
  /* CANDIDATE: Windows' order for the Menu key is keydown, keyup, then the menu (the plan's §4). Held past the repeat
     delay, the key's own repeats come between its first down and its menu — and each repeat sets the note false. */
  it('the let-go never comes; the Menu key HELD (repeating) then let go: its menu on another control still opens', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('mouse', 1, { buttons: 1 })) })
    log.length = 0
    act(() => {
      fireEvent.keyDown(s, { key: 'ContextMenu' })
      fireEvent.keyDown(s, { key: 'ContextMenu', repeat: true })
      fireEvent.keyDown(s, { key: 'ContextMenu', repeat: true })
      fireEvent.keyUp(s, { key: 'ContextMenu' })
      fireEvent.contextMenu(s, { button: -1, detail: 0 })
    })
    expect(log).toEqual(['seat-menu'])
  })
  /* PROBE (a negative): the note survives an eaten second finger's DOWN (the `down` listener does not clear it), but the
     touchstart a real browser sends straight after that down is eaten by `eat`, which does — so the finger's long-press
     menu after it is still eaten */
  it('PROBE: a finger held off the card, the Menu key, a second finger (down + touchstart), a long-press menu: eaten', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(s) })
    act(() => { fireEvent.keyDown(document.body, { key: 'ContextMenu' }) })   // WebKit: no menu comes for it
    act(() => { fireEvent.pointerDown(s, P('touch', 8, { isPrimary: false, buttons: 1 })); fireEvent.touchStart(s) })
    act(() => { fireEvent.contextMenu(s, { button: 0, detail: 0 }) })
    expect(log).toEqual(['cancel'])
  })
})

describe('rule 2 / rule 3 probes (negatives)', () => {
  it('PROBE: a pen press off the card, its barrel-button menu at the down, its lift, then a quick pen tap elsewhere: the tap is ordinary', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const log: string[] = []
    const s = cardUp(log)
    act(() => {
      fireEvent.pointerDown(s, P('pen', 3, { button: 2, buttons: 2 })); fireEvent.contextMenu(s, { button: 2, detail: 0 })
      fireEvent.pointerUp(s, P('pen', 3, { button: 2, buttons: 0 })); fireEvent.mouseUp(s, { button: 2 })
    })
    expect(log).toEqual(['cancel'])
    act(() => { vi.advanceTimersByTime(100) })
    act(() => {
      fireEvent.pointerDown(s, P('pen', 3, { buttons: 1 })); fireEvent.mouseDown(s, { detail: 1 })
      fireEvent.pointerUp(s, P('pen', 3, { buttons: 0 })); fireEvent.mouseUp(s, { detail: 1 }); fireEvent.click(s, { detail: 1 })
    })
    expect(log).toEqual(['cancel', 'seat-click'])
  })
  it('PROBE: a finger held off the card, a second finger lands and lifts LAST, after the tail: the first finger\'s click never reaches the seat', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(s) })
    act(() => { fireEvent.pointerDown(s, P('touch', 8, { isPrimary: false, buttons: 1 })); fireEvent.touchStart(s) })
    act(() => { fireEvent.pointerUp(s, P('touch', 7, { buttons: 0 })); fireEvent.touchEnd(s) })
    act(() => { vi.advanceTimersByTime(600) })
    act(() => { fireEvent.pointerUp(s, P('touch', 8, { isPrimary: false, buttons: 0 })); fireEvent.touchEnd(s) })
    expect(log).toEqual(['cancel'])
  })
})
