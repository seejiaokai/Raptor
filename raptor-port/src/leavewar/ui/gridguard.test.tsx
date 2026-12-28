// @vitest-environment jsdom
/* THE GRID'S DOUBLE-TAP GUARD BY ITSELF (gridguard.ts; the blind pair's redesign, 29 Dec 26): what counts as the press that closed a window, asked on a bare
   page where a window can go late, or by nothing he pressed. In the grid itself: doubletap*.test.tsx. */
import { act, render, screen } from '@testing-library/react'
import { useLayoutEffect } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetPresses } from '../../ui/presses'
import { guardShow, useGuardOnClose, watchGrid } from './gridguard'

let opened = 0
function Page({ up }: { up: number }) {
  useLayoutEffect(watchGrid, [])
  useGuardOnClose(up)
  return <>
    <div className="mx"><button data-testid="day" onClick={() => { opened++ }}>day</button><div className="mstripe"><button data-testid="month" onClick={() => { opened++ }}>Jan</button></div></div>
    {(up & 1) !== 0 && <div className="mv-banner"><button data-testid="one">✕</button></div>}
    {(up & 2) !== 0 && <div className="appr-slim"><button data-testid="two">✕</button></div>}
  </>
}
const el = (id: string) => screen.getByTestId(id)
const send = (id: string, type: string, n: number, { x = 10, kind = 'touch', detail = type === 'click' ? 1 : 0 } = {}) => act(() => {
  el(id).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: n, pointerType: kind, isPrimary: true, button: 0, clientX: x, clientY: 10, detail }))
})
const tap = (id: string, n: number, o: { x?: number; kind?: string } = {}) => { send(id, 'pointerdown', n, o); send(id, 'pointerup', n, o); send(id, 'click', n, o) }
/* a turn of the page's own work over */
const turn = () => act(async () => { await new Promise<void>(r => { setTimeout(r, 0) }) })
beforeEach(() => { opened = 0; resetPresses() })

describe('which press closed the window', () => {
  it('a window that goes a moment after its ✕, a mouse clicked and a second finger down meanwhile: the ✕\'s, and that finger opens nothing', async () => {
    const { rerender } = render(<Page up={1} />)
    tap('one', 7)
    tap('month', 1, { x: 300, kind: 'mouse' }); opened = 0
    send('day', 'pointerdown', 8, { x: 20 })
    await turn()
    rerender(<Page up={0} />)
    send('day', 'pointerup', 8, { x: 20 }); send('day', 'click', 8, { x: 20 })
    expect(opened).toBe(0)
  })
  it('two windows, a click in each: the one that went says where', async () => {
    const { rerender } = render(<Page up={3} />)
    tap('one', 7); tap('two', 8, { x: 200 })
    await turn()
    rerender(<Page up={2} />)
    tap('day', 9, { x: 200 }); expect(opened, 'where the other was pressed').toBe(1)
    tap('day', 10); expect(opened, 'where the ✕ of the one that went stood').toBe(1)
  })
  it('pressed inside, no click of it, then a key\'s click: no press closed it', () => {
    const { rerender } = render(<Page up={1} />)
    send('one', 'pointerdown', 7); send('one', 'pointerup', 7); send('one', 'click', 7, { detail: 0 })
    rerender(<Page up={0} />)
    tap('day', 8)
    expect(opened).toBe(1)
  })
  it('a click inside that no press here made closes nothing by a press, and borrows none', () => {
    const { rerender } = render(<Page up={1} />)
    tap('month', 7); opened = 0
    send('one', 'click', 1, { x: 300, kind: 'mouse' })
    rerender(<Page up={0} />)
    tap('day', 8)
    expect(opened).toBe(1)
  })
  it('a click inside, then the window put away by a press on the grid: that press is the grid\'s own', () => {
    const { rerender } = render(<Page up={1} />)
    tap('one', 7)
    send('day', 'pointerdown', 8)
    rerender(<Page up={0} />)
    send('day', 'pointerup', 8); send('day', 'click', 8)
    expect(opened).toBe(1)
  })
  it('a press that went down on the grid, its click given to the window: no press inside it closed it', () => {
    const { rerender } = render(<Page up={1} />)
    send('day', 'pointerdown', 7); send('day', 'pointerup', 7); send('one', 'click', 7)
    rerender(<Page up={0} />)
    tap('day', 8)
    expect(opened).toBe(1)
  })
  it('a window that goes a second and more after the click inside it went by itself', async () => {
    let clock = 1000
    const now = vi.spyOn(performance, 'now').mockImplementation(() => clock)
    const { rerender } = render(<Page up={1} />)
    tap('one', 7)
    await turn()
    clock += 1001
    rerender(<Page up={0} />)
    tap('day', 8)
    now.mockRestore()
    expect(opened).toBe(1)
  })
  it('a key since the click inside: the key closed it', () => {
    const { rerender } = render(<Page up={1} />)
    tap('one', 7)
    act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' })) })
    rerender(<Page up={0} />)
    tap('day', 8)
    expect(opened).toBe(1)
  })
})

describe('what it stops', () => {
  it('never a month button', () => {
    const { rerender } = render(<Page up={1} />)
    tap('one', 7); rerender(<Page up={0} />)
    tap('month', 8); expect(opened).toBe(1)
    tap('day', 9); expect(opened).toBe(1)
  })
  it('"Show ›": every pointer\'s click on the grid for 0.45 s, a key\'s never; and nothing after', () => {
    let clock = 1000
    const now = vi.spyOn(performance, 'now').mockImplementation(() => clock)
    render(<Page up={0} />)
    act(() => { guardShow() })
    tap('day', 1, { x: 400, kind: 'mouse' }); expect(opened).toBe(0)
    send('day', 'click', 0, { detail: 0 }); expect(opened).toBe(1)
    clock += 451
    tap('day', 2, { x: 400, kind: 'mouse' }); expect(opened).toBe(2)
    now.mockRestore()
  })
  it('a finger down in a window that has gone from under it opens nothing, though nothing he pressed closed it', () => {
    const { rerender } = render(<Page up={1} />)
    send('one', 'pointerdown', 7)
    rerender(<Page up={0} />)
    send('day', 'pointerup', 7); send('day', 'click', 7)
    expect(opened).toBe(0)
  })
  it('it ends with the grid', () => {
    const { rerender, unmount } = render(<Page up={1} />)
    tap('one', 7); rerender(<Page up={0} />); unmount()
    render(<Page up={0} />)
    tap('day', 8)
    expect(opened).toBe(1)
  })
})
