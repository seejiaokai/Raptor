// @vitest-environment jsdom
/* A pen that has touch events of its own (an Apple Pencil): the month turned under it, the browser cancels its pointer as it does a finger's, and its touch
   events go on. It was never lifted, so the days it swept are picked at its lift. */
import { expect, it, vi } from 'vitest'
import { initCalPick, PICK_HOLD } from './calpick'
import { TURN_HOLD, TURN_SETTLE } from './edgescroll'

it.each(['touch', 'pen'])('%s: cancelled with its first date gone, then lifted by its touch events: the run is picked', kind => {
  vi.useFakeTimers()
  const grid = document.createElement('div')
  grid.getBoundingClientRect = () => new DOMRect(0, 0, 700, 500)
  document.body.append(grid)
  const day = (iso: string) => { const el = document.createElement('div'); el.dataset.icday = iso; grid.replaceChildren(el); return el }
  const first = day('2027-01-15')
  const hit = Object.getOwnPropertyDescriptor(document, 'elementsFromPoint')
  Object.defineProperty(document, 'elementsFromPoint', { configurable: true, value: () => [grid.firstElementChild] })
  const pick = vi.fn()
  const off = initCalPick(grid, { canPick: () => true, onTap: vi.fn(), onRange: pick, onPicking: vi.fn(), onSwipe: vi.fn(), onTurn: () => { day('2027-02-12') } })
  const send = (type: string, x: number) => first.dispatchEvent(new PointerEvent(type, {
    bubbles: true, cancelable: type !== 'pointercancel', isPrimary: true, pointerType: kind, pointerId: 6,
    button: type === 'pointerdown' ? 0 : -1, buttons: type === 'pointercancel' ? 0 : 1, clientX: x, clientY: 220 }))
  const touch = (type: string, x: number) => first.dispatchEvent(Object.assign(new Event(type, { bubbles: true }),
    { touches: [], targetTouches: [], changedTouches: [{ identifier: 6, target: first, clientX: x, clientY: 220 }] }))
  try {
    send('pointerdown', 340); touch('touchstart', 340)
    vi.advanceTimersByTime(PICK_HOLD + 1)
    send('pointermove', 698)
    vi.advanceTimersByTime(TURN_HOLD + TURN_SETTLE + 1)
    expect(first.isConnected, 'the premise: the month turned').toBe(false)
    send('pointercancel', 698)
    touch('touchend', 698)
    expect(pick).toHaveBeenCalledWith('2027-01-15', '2027-02-12')
  } finally {
    off(); grid.remove()
    if (hit) Object.defineProperty(document, 'elementsFromPoint', hit); else Reflect.deleteProperty(document, 'elementsFromPoint')
    vi.useRealTimers()
  }
})
