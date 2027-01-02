// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { wireSelect, wireRowSelect } from './select'

for (const grid of ['days', 'rows']) {
  it(grid + ': the first fresh finger after switching away and lifting there can select', () => {
    vi.useFakeTimers()
    const original = document.elementFromPoint
    const wrap = document.createElement('div')
    const dates = ['2027-01-06', '2027-01-07']
    const people = ['a', 'b']
    const cells = dates.map((d, i) => {
      const cell = document.createElement('div')
      cell.dataset.testid = 'cell-a-' + d
      cell.dataset.oilrow = people[i]!
      cell.dataset.oilpick = ''
      wrap.append(cell)
      return cell
    })
    document.body.append(wrap)
    document.elementFromPoint = (x, y) => cells[grid === 'days' ? Number(x > 150) : Number(y > 150)]!
    const onSelect = vi.fn()
    const ctx = { order: () => people, enabled: () => true, onSelect }
    const off = grid === 'days' ? wireSelect(wrap, { ...ctx, dates: () => dates }) : wireRowSelect(wrap, ctx)
    const send = (id: number, type: string) => {
      const start = type === 'pointerdown'
      const move = type === 'pointermove'
      const target = start ? cells[0]! : wrap
      target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id,
        isPrimary: true, pointerType: 'touch', button: move ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1,
        clientX: start || grid === 'rows' ? 100 : 200, clientY: start || grid === 'days' ? 100 : 200 }))
    }
    try {
      send(11, 'pointerdown')
      vi.advanceTimersByTime(190)
      expect(wrap.dataset.selecting).toBe('1')
      send(11, 'pointermove')
      window.dispatchEvent(new Event('blur'))
      // Lift in the other application. Neither a pointerup nor a touchend reaches this page.
      vi.advanceTimersByTime(1500)
      window.dispatchEvent(new Event('focus'))
      expect(onSelect).not.toHaveBeenCalled()
      send(12, 'pointerdown')
      vi.advanceTimersByTime(190)
      send(12, 'pointermove')
      send(12, 'pointerup')
      expect(onSelect).toHaveBeenCalledTimes(1)
      if (grid === 'days') expect(onSelect.mock.calls[0]![0]).toMatchObject({ from: dates[0], to: dates[1] })
      else expect(onSelect).toHaveBeenCalledWith(people)
    } finally {
      off()
      wrap.remove()
      document.elementFromPoint = original
      vi.useRealTimers()
    }
  })
}
