// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { initCalPick, PICK_HOLD } from './calpick'
import { TURN_HOLD, TURN_AGAIN, TURN_SETTLE } from './edgescroll'

it('a pen cancelled at a switch after a month turn leaves no sweep or repeat turn', () => {
  vi.useFakeTimers()
  const grid = document.createElement('div')
  grid.getBoundingClientRect = () => new DOMRect(0, 0, 700, 500)
  document.body.append(grid)
  const day = (iso: string) => {
    const el = document.createElement('div')
    el.dataset.icday = iso
    grid.replaceChildren(el)
    return el
  }
  const first = day('2027-01-15')
  const hit = Object.getOwnPropertyDescriptor(document, 'elementsFromPoint')
  Object.defineProperty(document, 'elementsFromPoint', { configurable: true, value: () => [grid.firstElementChild] })
  const turn = vi.fn(() => { day('2027-02-12') })
  const draw = vi.fn(), pick = vi.fn()
  const off = initCalPick(grid, { canPick: () => true, onTap: vi.fn(), onRange: pick, onPicking: draw, onSwipe: vi.fn(), onTurn: turn })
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
    // The original cell is gone. The pen is cancelled over the new month, without any Touch Events.
    pen(grid.firstElementChild!, 'pointercancel', 698)
    window.dispatchEvent(new Event('blur'))
    window.dispatchEvent(new Event('focus'))
    vi.advanceTimersByTime(TURN_AGAIN)
    expect(pick).not.toHaveBeenCalled()
    expect.soft(turn).toHaveBeenCalledTimes(1)
    expect.soft(draw).toHaveBeenLastCalledWith(null)
  } finally {
    off()
    grid.remove()
    if (hit) Object.defineProperty(document, 'elementsFromPoint', hit)
    else Reflect.deleteProperty(document, 'elementsFromPoint')
    vi.useRealTimers()
  }
})
