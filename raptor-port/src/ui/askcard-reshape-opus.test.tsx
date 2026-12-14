// @vitest-environment jsdom
/* [ASKCARD-TAP-OUTSIDE] the reshape plan's read — fresh, blind Opus (chat 266). Candidate findings and probes against
   the trial in src/ui/AskCard.tsx. Modelled on askcard-reshape.test.tsx. */
import { useRef, useState, useSyncExternalStore } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createRoot } from 'react-dom/client'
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
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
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
          <button type="button" data-testid="go" onClick={() => { p.log.push('go'); setAsk(false) }}>Delete</button>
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

describe('menuKey outliving its menu (rule 1)', () => {
  /* Chromium's own order for Shift+F10, as the plan's §4 measured it: keydown F10 (Shift held), then the context menu —
     and then, F10 let go while Shift is still held, keyup F10 with shiftKey true. */
  it('O-R1: a finger held off the card, Shift+F10 opens the keyboard menu, F10 let go (Shift still held), then the hold\'s own long-press menu: eaten', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(s) })
    act(() => {
      fireEvent.keyDown(document.body, { key: 'Shift', shiftKey: true })
      fireEvent.keyDown(document.body, { key: 'F10', shiftKey: true })
      fireEvent.contextMenu(document.body, { button: 0, detail: 0, shiftKey: true })   // the keyboard's own menu — passes
      fireEvent.keyUp(document.body, { key: 'F10', shiftKey: true })
    })
    /* the long press's own context menu, the finger still down (no right button) */
    act(() => { fireEvent.contextMenu(s, { button: 0, detail: 0, shiftKey: true }) })
    expect(log).toEqual(['cancel'])
  })
  /* where the Menu key's context menu comes at the key's DOWN (the plan's own GUARD case "its menu at the key's down"),
     its keyup re-arms menuKey after the menu has already passed */
  it('O-R1b: a finger held off the card, the Menu key (its menu at the key\'s down), then the hold\'s own long-press menu: eaten', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(s) })
    act(() => {
      fireEvent.keyDown(document.body, { key: 'ContextMenu' })
      fireEvent.contextMenu(document.body, { button: 0, detail: 0 })
      fireEvent.keyUp(document.body, { key: 'ContextMenu' })
    })
    act(() => { fireEvent.contextMenu(s, { button: 0, detail: 0 }) })
    expect(log).toEqual(['cancel'])
  })
})

describe('a chord of buttons on one mouse (rule 2: "its click ending it at once")', () => {
  /* Chromium on Windows: the right button held off the card, the left pressed and let go while the right is still held
     (a chord: no new pointerdown — the spec makes it a pointermove — but a mousedown, mouseup and click for the left),
     then the right let go: its pointerup, mouseup, and — Windows' order — its context menu. */
  it('O-R2: right held off the card, a left click while it is held, then the right let go: the seat\'s right-click menu is not run', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('mouse', 1, { button: 2, buttons: 2 })); fireEvent.mouseDown(s, { button: 2, buttons: 2 }) })
    act(() => {
      fireEvent.pointerMove(s, P('mouse', 1, { button: 0, buttons: 3 })); fireEvent.mouseDown(s, { button: 0, buttons: 3, detail: 1 })
      fireEvent.pointerMove(s, P('mouse', 1, { button: 0, buttons: 2 })); fireEvent.mouseUp(s, { button: 0, buttons: 2, detail: 1 })
      fireEvent.click(s, { button: 0, buttons: 2, detail: 1 })
    })
    act(() => {
      fireEvent.pointerUp(s, P('mouse', 1, { button: 2, buttons: 0 })); fireEvent.mouseUp(s, { button: 2, buttons: 0 })
      fireEvent.contextMenu(s, { button: 2, buttons: 0 })
    })
    expect(log).toEqual(['cancel'])
  })
})

/* PROBE (expected to pass — a negative): rule 4 under React 19's own scheduling, outside act(): the card raised at the
   let-go from a plain window listener through useSyncExternalStore, as a store would. The update is committed in the
   microtask after that listener, before the zero-delay timer that clears `live`. */
let raised = false
const subs = new Set<() => void>()
const store = { get: () => raised, sub: (f: () => void) => { subs.add(f); return () => subs.delete(f) }, set: (v: boolean) => { raised = v; subs.forEach(f => f()) } }
function StoreHarness({ log }: { log: string[] }) {
  const ask = useSyncExternalStore(store.sub, store.get)
  const del = useRef<HTMLButtonElement>(null)
  return (
    <div>
      <button type="button" data-testid="del2" ref={del}>Delete</button>
      {ask && (
        <AskCard at={del.current} testid="ask2" label="Delete Hex now?" question="Delete Hex now?" onCancel={() => { log.push('cancel'); store.set(false) }}>
          <button type="button" data-testid="keep2" onClick={() => store.set(false)}>Cancel</button>
        </AskCard>
      )}
    </div>
  )
}
const tick = () => new Promise<void>(r => setTimeout(r, 5))
describe('PROBE rule 4 outside act (React 19 scheduling, real timers)', () => {
  it('raised at the let-go by a window listener through the store: the double-click\'s second half leaves it up', async () => {
    ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = false
    raised = false
    const log: string[] = []
    const host = document.createElement('div'); document.body.appendChild(host)
    const root = createRoot(host)
    root.render(<StoreHarness log={log} />)
    await tick()
    const d = host.querySelector('[data-testid="del2"]')!
    const onUp = (e: PointerEvent) => { if ((e.target as Element).closest?.('[data-testid="del2"]') && !raised) store.set(true) }
    window.addEventListener('pointerup', onUp as EventListener)
    fireEvent.pointerDown(d, P('mouse', 1, { clientX: 50, clientY: 50, buttons: 1 }))
    fireEvent.mouseDown(d, { detail: 1, clientX: 50, clientY: 50 })
    fireEvent.pointerUp(d, P('mouse', 1, { clientX: 50, clientY: 50, buttons: 0 }))
    fireEvent.mouseUp(d, { detail: 1, clientX: 50, clientY: 50 })
    fireEvent.click(d, { detail: 1, clientX: 50, clientY: 50 })
    await tick()   // microtasks, then the zero-delay timer: `live` is gone by now
    expect(!!host.querySelector('[data-testid="ask2"]'), 'premise: raised').toBe(true)
    clock += 120
    fireEvent.pointerDown(d, P('mouse', 1, { clientX: 51, clientY: 50, buttons: 1 }))
    fireEvent.pointerUp(d, P('mouse', 1, { clientX: 51, clientY: 50, buttons: 0 }))
    fireEvent.click(d, { detail: 2, clientX: 51, clientY: 50 })
    await tick()
    const stays = !!host.querySelector('[data-testid="ask2"]')
    window.removeEventListener('pointerup', onUp as EventListener)
    root.unmount(); host.remove()
    expect([stays, log]).toEqual([true, []])
  })
  it('raised by a React onClick, outside act: the double-click\'s second half leaves it up', async () => {
    ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = false
    raised = false
    const log: string[] = []
    function H() {
      const [ask, setAsk] = useState(false)
      const del = useRef<HTMLButtonElement>(null)
      return (<div>
        <button type="button" data-testid="del3" ref={del} onClick={() => { if (!ask) setAsk(true) }}>Delete</button>
        {ask && <AskCard at={del.current} testid="ask3" label="q" question="q" onCancel={() => { log.push('cancel'); setAsk(false) }}><button type="button">Cancel</button></AskCard>}
      </div>)
    }
    const host = document.createElement('div'); document.body.appendChild(host)
    const root = createRoot(host)
    root.render(<H />)
    await tick()
    const d = host.querySelector('[data-testid="del3"]')!
    fireEvent.pointerDown(d, P('mouse', 1, { clientX: 50, clientY: 50, buttons: 1 }))
    fireEvent.pointerUp(d, P('mouse', 1, { clientX: 50, clientY: 50, buttons: 0 }))
    fireEvent.click(d, { detail: 1, clientX: 50, clientY: 50 })
    await tick()
    expect(!!host.querySelector('[data-testid="ask3"]'), 'premise: raised').toBe(true)
    clock += 120
    fireEvent.pointerDown(d, P('mouse', 1, { clientX: 50, clientY: 51, buttons: 1 }))
    fireEvent.pointerUp(d, P('mouse', 1, { clientX: 50, clientY: 51, buttons: 0 }))
    fireEvent.click(d, { detail: 2, clientX: 50, clientY: 51 })
    await tick()
    const stays = !!host.querySelector('[data-testid="ask3"]')
    root.unmount(); host.remove()
    expect([stays, log]).toEqual([true, []])
  })
})
