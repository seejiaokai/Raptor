// @vitest-environment jsdom
/* [ASKCARD-TAP-OUTSIDE] THE RESHAPE OF THE PRESS OFF THE CARD (chat 266 — the plan
   docs/superpowers/plans/2026-12-05-msq-s2-u6d-pressoff-reshape.md). Three rounds of reads each found new faults in the
   fixes to one mechanism; these are the second re-read's faults (fresh Opus O-A, O-C; GPT-6 Astra 1, 2, 3 — reports
   docs/superpowers/briefs/2026-12-05-msq-s2-u6d-fix2-read-{opus,astra}.md) and the cases the new shape's rules
   add, each seen failing on 3d994e76d first unless it says GUARD (a case that held before and must still hold).
   THE RULES (the plan's numbers): (1) only what a pointer made is ever eaten — a key never ends, holds or opens the
   swallow; (2) the swallow is one pointer's — only that pointer's own let-go ends it; (3) the next press is always an
   ordinary one (pinned by askcard-off-card and askcard-fixread); (4) the press that raised a card is the one during
   whose own events the card came up, never merely a recent one. */
import { useEffect, useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AskCard } from './AskCard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let clock = 1000
beforeAll(() => { vi.spyOn(performance, 'now').mockImplementation(() => clock) })
afterAll(() => { vi.restoreAllMocks() })
beforeEach(() => { clock += 100000 })
afterEach(() => {
  /* end any swallow left running, and forget the last press */
  fireEvent.pointerDown(document.body, { pointerType: 'mouse', pointerId: 1, isPrimary: true, clientX: 9999, clientY: 9999 })
  fireEvent.pointerCancel(document.body, { pointerType: 'mouse', pointerId: 1, isPrimary: true })
  fireEvent.keyDown(document.body, { key: 'Escape' })
  cleanup()
  vi.useRealTimers()
})

type Kind = 'mouse' | 'touch' | 'pen'
const P = (kind: Kind, id: number, more: object = {}) => ({ pointerType: kind, pointerId: id, isPrimary: true, clientX: 10, clientY: 10, ...more })
/* a whole press as a browser sends it */
const press = (el: Element, kind: Kind, n: number, x: number, y: number, id = kind === 'mouse' ? 1 : 7) => {
  fireEvent.pointerDown(el, P(kind, id, { clientX: x, clientY: y, buttons: 1 }))
  if (kind === 'touch') fireEvent.touchStart(el)
  fireEvent.mouseDown(el, { detail: n, clientX: x, clientY: y })
  fireEvent.pointerUp(el, P(kind, id, { clientX: x, clientY: y, buttons: 0 }))
  if (kind === 'touch') fireEvent.touchEnd(el)
  fireEvent.mouseUp(el, { detail: n, clientX: x, clientY: y })
  fireEvent.click(el, { detail: n, clientX: x, clientY: y })
}

function Harness(p: { log: string[]; raise?: 'click' | 'down'; timed?: boolean }) {
  const [ask, setAsk] = useState(false)
  const del = useRef<HTMLButtonElement>(null)
  const raise = () => { p.log.push('raise'); setAsk(true) }
  /* a card raised by no press at all — a timer, as a save's answer would */
  useEffect(() => {
    if (!p.timed) return
    const t = window.setTimeout(() => setAsk(true), 100)
    return () => window.clearTimeout(t)
  }, [p.timed])
  return (
    <div>
      {/* a seat as Edit Schedule draws it: a right-click on it takes the person off (ui/Shell.tsx onCtx) */}
      <button type="button" data-testid="seat" onClick={() => p.log.push('seat-click')} onAuxClick={() => p.log.push('seat-aux')}
        onContextMenu={e => { e.preventDefault(); p.log.push('seat-menu') }}>Seat</button>
      <button type="button" data-testid="del" ref={del}
        onClick={p.raise === 'click' ? (() => { if (!ask) raise() }) : undefined}
        onPointerDown={p.raise === 'down' ? (() => { if (!ask) raise() }) : undefined}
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
/* the card up, raised by the keyboard long ago; the log emptied */
const cardUp = (log: string[]) => {
  render(<Harness log={log} />)
  act(() => { fireEvent.keyDown(screen.getByTestId('del'), { key: 'Delete' }) })
  expect(up(), 'premise: the card is up').toBe(true)
  clock += 5000
  log.length = 0
  return screen.getByTestId('seat')
}

describe('rule 1 — only what a pointer made is eaten; a key never ends, holds or opens the swallow', () => {
  it('O-A: Shift held (its keydown repeating), a right-click off the card on a seat, Windows order: the seat is not cleared', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('mouse', 1, { button: 2, buttons: 2 })); fireEvent.mouseDown(s, { button: 2, buttons: 2, detail: 1 }) })
    act(() => { fireEvent.keyDown(document.body, { key: 'Shift', repeat: true, shiftKey: true }) })
    act(() => {
      fireEvent.pointerUp(s, P('mouse', 1, { button: 2, buttons: 0 })); fireEvent.mouseUp(s, { button: 2, detail: 1 })
      fireEvent.contextMenu(s, { button: 2, detail: 0, shiftKey: true })
    })
    expect(log).toEqual(['cancel'])
  })
  it('GPT-6 Astra 2: any key tapped while the right button is held: its context menu is still eaten', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('mouse', 1, { button: 2, buttons: 2 })); fireEvent.mouseDown(s, { button: 2, buttons: 2 }) })
    act(() => { fireEvent.keyDown(document.body, { key: 'a' }); fireEvent.keyUp(document.body, { key: 'a' }) })
    act(() => {
      fireEvent.pointerUp(s, P('mouse', 1, { button: 2, buttons: 0 })); fireEvent.mouseUp(s, { button: 2, buttons: 0 })
      fireEvent.contextMenu(s, { button: 2, buttons: 0, detail: 0 })
    })
    expect(log).toEqual(['cancel'])
  })
  it('GUARD: a right-click off the card, the context menu at the press\'s down (the Mac\'s order), a key after it: eaten', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => {
      fireEvent.pointerDown(s, P('mouse', 1, { button: 2, buttons: 2 })); fireEvent.mouseDown(s, { button: 2, buttons: 2 })
      fireEvent.contextMenu(s, { button: 2, buttons: 2 })
    })
    act(() => { fireEvent.keyDown(document.body, { key: 'Shift' }) })
    act(() => { fireEvent.pointerUp(s, P('mouse', 1, { button: 2, buttons: 0 })); fireEvent.mouseUp(s, { button: 2 }) })
    expect(log).toEqual(['cancel'])
  })
  it('a finger held off the card, an unrelated key, then the hold\'s own context menu (a long press — no right button): eaten', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(s) })
    act(() => { fireEvent.keyDown(document.body, { key: 'a' }); fireEvent.keyUp(document.body, { key: 'a' }) })
    act(() => { fireEvent.contextMenu(s, { button: 0, detail: 0 }) })
    expect(log).toEqual(['cancel'])
  })
  it('a key after the let-go never opens the swallow: the press\'s click, coming after it, is still eaten', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => {
      fireEvent.pointerDown(s, P('mouse', 1, { buttons: 1 })); fireEvent.mouseDown(s, { detail: 1 })
      fireEvent.pointerUp(s, P('mouse', 1, { buttons: 0 })); fireEvent.mouseUp(s, { detail: 1 })
    })
    act(() => { fireEvent.keyDown(document.body, { key: 'a' }); fireEvent.keyUp(document.body, { key: 'a' }) })
    act(() => { fireEvent.click(s, { detail: 1 }) })
    expect(log).toEqual(['cancel'])
  })
  /* a press off the card whose let-go never comes (GUARD — the first re-read's fresh Opus O1): what the keyboard makes
     still passes, by either menu key */
  for (const [name, keys] of [
    ['the Menu key (its menu at the key\'s down)', (o: Element) => { fireEvent.keyDown(o, { key: 'ContextMenu' }); fireEvent.contextMenu(o, { button: 0, detail: 0 }) }],
    ['the Menu key (its menu at the key\'s up — Windows)', (o: Element) => { fireEvent.keyDown(o, { key: 'ContextMenu' }); fireEvent.keyUp(o, { key: 'ContextMenu' }); fireEvent.contextMenu(o, { button: 0, detail: 0 }) }],
    ['Shift+F10', (o: Element) => { fireEvent.keyDown(o, { key: 'Shift', shiftKey: true }); fireEvent.keyDown(o, { key: 'F10', shiftKey: true }); fireEvent.contextMenu(o, { button: 0, detail: 0, shiftKey: true }) }],
  ] as const)
    it(`GUARD: the let-go never comes; ${name} on another control still opens its menu`, () => {
      const log: string[] = []
      const s = cardUp(log)
      act(() => { fireEvent.pointerDown(s, P('mouse', 1, { buttons: 1 })) })
      log.length = 0
      act(() => { keys(s) })
      expect(log).toEqual(['seat-menu'])
    })
  it('a middle-button press off the card: its own click (auxclick) is eaten too', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => {
      fireEvent.pointerDown(s, P('mouse', 1, { button: 1, buttons: 4 })); fireEvent.mouseDown(s, { button: 1, buttons: 4 })
      fireEvent.pointerUp(s, P('mouse', 1, { button: 1, buttons: 0 })); fireEvent.mouseUp(s, { button: 1 })
      fireEvent(s, new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1, detail: 1 }))
    })
    expect(log).toEqual(['cancel'])
  })
})

describe('rule 2 — the swallow is one pointer\'s: only its own let-go ends it', () => {
  it('O-C: a finger held off the card, the mouse moved, a key, the finger lifts: the control under it is not pressed', () => {
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(s) })
    act(() => { fireEvent.pointerMove(document.body, P('mouse', 1, { buttons: 0, clientX: 400, clientY: 400 })) })
    act(() => { fireEvent.keyDown(document.body, { key: 'Shift' }); fireEvent.keyUp(document.body, { key: 'Shift' }) })
    act(() => {
      fireEvent.pointerUp(s, P('touch', 7, { buttons: 0 })); fireEvent.touchEnd(s)
      fireEvent.mouseDown(s, { detail: 1 }); fireEvent.mouseUp(s, { detail: 1 }); fireEvent.click(s, { detail: 1 })
    })
    expect(log).toEqual(['cancel'])
  })
  for (const repeat of [false, true])
    it(`GPT-6 Astra 1: the mouse held off the card, a pen hovers, Shift${repeat ? ' (repeating)' : ''}, the mouse let go: not pressed`, () => {
      const log: string[] = []
      const s = cardUp(log)
      act(() => { fireEvent.pointerDown(s, P('mouse', 1, { buttons: 1 })); fireEvent.mouseDown(s, { button: 0, buttons: 1 }) })
      if (repeat) act(() => { fireEvent.keyDown(document.body, { key: 'Shift' }) })
      act(() => {
        fireEvent.pointerMove(document.body, P('pen', 9, { buttons: 0 }))
        fireEvent.keyDown(document.body, { key: 'Shift', repeat })
        fireEvent.pointerUp(s, P('mouse', 1, { buttons: 0 })); fireEvent.mouseUp(s, { button: 0, buttons: 0 }); fireEvent.click(s, { detail: 1 })
      })
      expect(log).toEqual(['cancel'])
    })
  it('another pointer\'s let-go never starts the end: a finger held off the card, the mouse (held since before) let go, half a second, the finger lifts: not pressed', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(s) })
    act(() => { fireEvent.pointerUp(document.body, P('mouse', 1, { buttons: 0 })); fireEvent.mouseUp(document.body) })
    act(() => { vi.advanceTimersByTime(500) })
    act(() => {
      fireEvent.pointerUp(s, P('touch', 7, { buttons: 0 })); fireEvent.touchEnd(s)
      fireEvent.mouseDown(s, { detail: 1 }); fireEvent.mouseUp(s, { detail: 1 }); fireEvent.click(s, { detail: 1 })
    })
    expect(log).toEqual(['cancel'])
  })
  it('GUARD: half a second after its own let-go the swallow is over by itself: a click with no press before it passes', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const log: string[] = []
    const s = cardUp(log)
    act(() => { fireEvent.pointerDown(s, P('mouse', 1, { buttons: 1 })); fireEvent.pointerUp(s, P('mouse', 1, { buttons: 0 })) })
    act(() => { vi.advanceTimersByTime(500) })
    act(() => { fireEvent.click(s, { detail: 1 }) })
    expect(log).toEqual(['cancel', 'seat-click'])
  })
})

describe('rule 4 — the press that raised the card is the one during whose own events it came up', () => {
  it('GPT-6 Astra 3: a card raised by a timer 100 ms after an unrelated click: a press near that click closes it (no press raised it)', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const log: string[] = []
    render(<Harness log={log} timed />)
    const s = screen.getByTestId('seat')
    act(() => { press(s, 'mouse', 1, 50, 50) })
    expect(up(), 'premise: not up yet').toBe(false)
    act(() => { clock += 100; vi.advanceTimersByTime(100) })
    expect(up(), 'premise: raised by the timer').toBe(true)
    log.length = 0
    clock += 50
    act(() => { press(s, 'mouse', 1, 51, 50) })
    expect([up(), log]).toEqual([false, ['cancel']])
  })
  it('GUARD (fresh Opus O-B): raised at the press\'s down, Shift repeating through it: the double-click\'s second half leaves the card up', () => {
    const log: string[] = []
    render(<Harness log={log} raise="down" />)
    const d = screen.getByTestId('del')
    act(() => { fireEvent.pointerDown(d, P('mouse', 1, { clientX: 50, clientY: 50, buttons: 1 })) })
    expect(up(), 'premise: raised at the down').toBe(true)
    act(() => { fireEvent.keyDown(document.body, { key: 'Shift', repeat: true, shiftKey: true }) })
    act(() => {
      fireEvent.mouseDown(d, { detail: 1 }); fireEvent.pointerUp(d, P('mouse', 1, { clientX: 50, clientY: 50, buttons: 0 }))
      fireEvent.mouseUp(d, { detail: 1 }); fireEvent.click(d, { detail: 1 })
    })
    clock += 120
    act(() => { press(d, 'mouse', 2, 50, 50) })
    expect(up()).toBe(true)
  })
  it('GUARD: raised by a click: the double-click\'s second half leaves it up, and the press after that closes it', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const d = screen.getByTestId('del')
    act(() => { press(d, 'mouse', 1, 50, 50) })
    clock += 120
    act(() => { press(d, 'mouse', 2, 50, 50) })
    expect(up(), 'the second half').toBe(true)
    clock += 120
    act(() => { press(d, 'mouse', 1, 50, 50) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })
})

/* THE PLAN'S READ — GPT-6 Astra (blind, report docs/superpowers/briefs/2026-12-05-msq-s2-u6d-reshape-plan-astra.md): its
   three cases taken whole, each seen failing on the plan's first trial before the plan was changed. */
/* (a click that carries its pointer's identity, as Chromium's does) */
function identifiedClick(target: Element, pointerId: number, pointerType: 'mouse' | 'touch') {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0 })
  Object.defineProperties(event, { pointerId: { value: pointerId }, pointerType: { value: pointerType }, isPrimary: { value: false } })
  fireEvent(target, event)
}
describe('the plan\'s read (GPT-6 Astra)', () => {
  it('1: the mouse held ON the card since before, a finger pressed off it, the mouse let go first (its click and all): the finger\'s lift still presses nothing', () => {
    const log: string[] = []
    const seat = cardUp(log)
    act(() => { fireEvent.pointerDown(screen.getByTestId('ask'), P('mouse', 1, { buttons: 1 })) })
    act(() => { fireEvent.pointerDown(seat, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(seat) })
    expect(up()).toBe(false)
    act(() => {
      fireEvent.pointerUp(document.body, P('mouse', 1, { buttons: 0 })); fireEvent.mouseUp(document.body)
      identifiedClick(document.body, 1, 'mouse')
    })
    act(() => {
      fireEvent.pointerUp(seat, P('touch', 7, { buttons: 0 })); fireEvent.touchEnd(seat)
      identifiedClick(seat, 7, 'touch')
    })
    expect(log).toEqual(['cancel'])
  })
  for (const button of [1, 2])
    it(`2: the card raised by a left click, then button ${button} on the same spot at once: not its double-click's second half — the card goes`, () => {
      const log: string[] = []
      render(<Harness log={log} raise="click" />)
      const del = screen.getByTestId('del')
      act(() => { press(del, 'mouse', 1, 50, 50) })
      expect(up()).toBe(true)
      clock += 100
      act(() => { fireEvent.pointerDown(del, P('mouse', 1, { clientX: 50, clientY: 50, button, buttons: button === 2 ? 2 : 4 })) })
      expect([up(), log]).toEqual([false, ['raise', 'cancel']])
    })
  it('2 (the host\'s): raised by a mouse click, a finger on the same spot at once: not its second half either', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const del = screen.getByTestId('del')
    act(() => { press(del, 'mouse', 1, 50, 50) })
    clock += 100
    act(() => { fireEvent.pointerDown(del, P('touch', 7, { clientX: 50, clientY: 50, buttons: 1 })) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })
  it('3: Shift+F10\'s own menu passed, F10 let go: a finger\'s menu after it is not the keyboard\'s — eaten', () => {
    const log: string[] = []
    const seat = cardUp(log)
    act(() => { fireEvent.pointerDown(seat, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(seat) })
    act(() => {
      fireEvent.keyDown(seat, { key: 'Shift', shiftKey: true }); fireEvent.keyDown(seat, { key: 'F10', shiftKey: true })
      fireEvent.contextMenu(seat, { button: -1, detail: 0 })
    })
    expect(log).toEqual(['cancel', 'seat-menu'])
    act(() => { fireEvent.keyUp(seat, { key: 'F10', shiftKey: true }); fireEvent.contextMenu(seat, { button: 0, detail: 0 }) })
    expect(log).toEqual(['cancel', 'seat-menu'])
  })
  /* THE BUILT CODE'S READ (f5daa150a) — GPT-6 Astra A2 (report …-reshape-read-astra.md), written by the host from its
     steps and seen failing first: another pointer's let-go must never renew the raising press's let-go. (Its A1 — the
     menu key repeating BEFORE its menu comes — is the fresh Opus reader's F1, in askcard-reshape-opus.test.tsx.) */
  it('code read A2: the mouse held since before, a finger tap raises the card, a second later the mouse is let go, the finger taps Delete again: the card goes', () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const del = screen.getByTestId('del')
    act(() => { fireEvent.pointerDown(document.body, P('mouse', 1, { clientX: 300, clientY: 300, buttons: 1 })) })
    act(() => { press(del, 'touch', 1, 50, 50) })
    expect(up(), 'premise: raised by the finger').toBe(true)
    clock += 1000
    act(() => {
      fireEvent.pointerUp(document.body, P('mouse', 1, { clientX: 300, clientY: 300, buttons: 0 })); fireEvent.mouseUp(document.body)
      identifiedClick(document.body, 1, 'mouse')
    })
    act(() => { press(del, 'touch', 1, 50, 50) })
    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })
  /* (the host's, the same fault by another door: the menu key HELD repeats its key-down after its menu has passed) */
  it('3 (the host\'s): Shift+F10 held and repeating after its own menu passed: a finger\'s menu after it is eaten', () => {
    const log: string[] = []
    const seat = cardUp(log)
    act(() => { fireEvent.pointerDown(seat, P('touch', 7, { buttons: 1 })); fireEvent.touchStart(seat) })
    act(() => {
      fireEvent.keyDown(seat, { key: 'F10', shiftKey: true }); fireEvent.contextMenu(seat, { button: -1, detail: 0 })
      fireEvent.keyDown(seat, { key: 'F10', shiftKey: true, repeat: true })
    })
    act(() => { fireEvent.contextMenu(seat, { button: 0, detail: 0 }) })
    expect(log).toEqual(['cancel', 'seat-menu'])
  })
})

/* A PRESS OFF THE CARD, ITS CLICK STILL TO COME AS THE NEXT PRESS LANDS (the blind pair's redesign, 29 Dec 26): the next press ends the eating of the first
   one's rest (rule 3), and set its click free with it: the control was pressed twice */
it('a press off the card owns its late click: the next press is his, and presses once', () => {
  const log: string[] = []
  const s = cardUp(log)
  act(() => { fireEvent.pointerDown(s, P('touch', 7, { buttons: 1 })); fireEvent.pointerUp(s, P('touch', 7, { buttons: 0 })) })
  expect(log).toEqual(['cancel'])
  clock += 120
  const named = (id: number) => new PointerEvent('click', { ...P('touch', id), bubbles: true, cancelable: true, detail: 1 })
  act(() => { fireEvent.pointerDown(s, P('touch', 8, { buttons: 1 })); s.dispatchEvent(named(7)) })
  expect(log).toEqual(['cancel'])
  act(() => { fireEvent.pointerUp(s, P('touch', 8, { buttons: 0 })); s.dispatchEvent(named(8)) })
  expect(log).toEqual(['cancel', 'seat-click'])
})
/* …AND WITH NO PRESS BETWEEN, HEARD AFTER THE 0.4 s THE REST IS EATEN (the second reads of 29 Dec 26): the time ran out, and the control was pressed (D3286) */
for (const kind of ['touch', 'pen'] as const) it(`a press off the card (${kind}), its click heard half a second after its lift: it presses nothing, and the next press is his`, () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const log: string[] = []
  const s = cardUp(log)
  const named = (id: number) => new PointerEvent('click', { ...P(kind, id), bubbles: true, cancelable: true, detail: 1 })
  act(() => { fireEvent.pointerDown(s, P(kind, 7, { buttons: 1 })); fireEvent.pointerUp(s, P(kind, 7, { buttons: 0 })) })
  clock += 500
  act(() => { vi.advanceTimersByTime(500) })
  /* (the mouse press a browser makes of a tap, just before its click: refused too, so a text box takes no caret) */
  if (kind === 'touch') act(() => { expect([fireEvent.mouseDown(s, { detail: 1, clientX: 10, clientY: 10 }), fireEvent.mouseUp(s, { detail: 1, clientX: 10, clientY: 10 })]).toEqual([false, false]) })
  act(() => { s.dispatchEvent(named(7)) })
  expect(log).toEqual(['cancel'])
  act(() => { fireEvent.pointerDown(s, P(kind, 8, { buttons: 1 })); fireEvent.pointerUp(s, P(kind, 8, { buttons: 0 })); s.dispatchEvent(named(8)) })
  expect(log).toEqual(['cancel', 'seat-click'])
})
