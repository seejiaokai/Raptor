// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { initCalPick, PICK_HOLD } from './calpick'
import { TURN_AGAIN, TURN_HOLD, TURN_SETTLE } from './edgescroll'
import { anyHeld } from './holds'
import { resetPresses } from './presses'

it('a pointer-only pen cancelled after a month turn stops picking without a window switch', () => {
  vi.useFakeTimers()
  const grid = document.createElement('div')
  grid.getBoundingClientRect = () => new DOMRect(0, 0, 700, 500)
  document.body.append(grid)
  const day = (iso: string) => {
    const cell = document.createElement('div')
    cell.dataset.icday = iso
    grid.replaceChildren(cell)
    return cell
  }
  const first = day('2027-01-15')
  const hit = Object.getOwnPropertyDescriptor(document, 'elementsFromPoint')
  Object.defineProperty(document, 'elementsFromPoint', { configurable: true, value: () => [grid.firstElementChild] })
  let month = 1
  const turn = vi.fn(() => { day('2027-0' + (++month) + '-12') })
  const draw = vi.fn(), pick = vi.fn()
  const off = initCalPick(grid, {
    canPick: () => true, onTap: vi.fn(), onRange: pick, onPicking: draw, onSwipe: vi.fn(), onTurn: turn,
  })
  const pen = (target: Element, type: string, x: number) => target.dispatchEvent(new PointerEvent(type, {
    bubbles: true, cancelable: type !== 'pointercancel', isPrimary: true, pointerType: 'pen', pointerId: 6,
    button: type === 'pointerdown' ? 0 : -1, buttons: type === 'pointercancel' ? 0 : 1, clientX: x, clientY: 220,
  }))
  try {
    pen(first, 'pointerdown', 340)
    vi.advanceTimersByTime(PICK_HOLD + 1)
    pen(first, 'pointermove', 698)
    vi.advanceTimersByTime(TURN_HOLD + TURN_SETTLE + 1)
    expect(turn).toHaveBeenCalledTimes(1)
    expect(first.isConnected).toBe(false)
    expect(draw).toHaveBeenLastCalledWith({ a: '2027-01-15', b: '2027-02-12' })
    expect(anyHeld()).toBe(true)
    // The device cancels the pen without a touch stream. No hover or blur follows.
    pen(grid.firstElementChild!, 'pointercancel', 698)
    vi.advanceTimersByTime(TURN_AGAIN)
    expect(pick).not.toHaveBeenCalled()
    expect.soft(turn).toHaveBeenCalledTimes(1)
    expect.soft(draw).toHaveBeenLastCalledWith(null)
    expect.soft(anyHeld()).toBe(false)
  } finally {
    off()
    resetPresses()
    grid.remove()
    if (hit) Object.defineProperty(document, 'elementsFromPoint', hit)
    else Reflect.deleteProperty(document, 'elementsFromPoint')
    vi.useRealTimers()
  }
})
