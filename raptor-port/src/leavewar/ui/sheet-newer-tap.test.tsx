/* ON A TOUCH SCREEN, A TAP IN THE WINDOW IN FRONT REACHES IT (round 15's reads, row 13; his D1281, D2112). A blocking Leave War window lets a
   finger through to the grid and eats every tap that lands under it, closing itself on it. What opened over it since is not under it:
   that was a list of names, and the scheduler's floating windows were never on it, so "No to all" in the OIL list, opened by a holiday
   saved from the Events list, was swallowed and the Events list behind it closed. It is read from the app's one list now. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { Sheet } from './Sheet'
import { FloatWin } from '../../ui/FloatWindow'
import { DateBox } from '../../ui/DateBox'

/* a finger's tap as the browser sends it: every event the window listens for, then the click */
const tap = (el: Element) => act(() => {
  for (const type of ['pointerdown', 'touchstart', 'mousedown', 'pointerup', 'touchend', 'mouseup']) fireEvent(el, new MouseEvent(type, { bubbles: true, cancelable: true }))
  fireEvent.click(el)
})
const shut = vi.fn(), hit = vi.fn(), winShut = vi.fn()
let open: (what: 'sheet' | 'win') => void
function World() {
  const [up, setUp] = useState<string[]>([])
  open = what => act(() => setUp(u => [...u, what]))
  return <>{up.map(w => (w === 'sheet'
    ? <Sheet key={w} testid="events" label="Events" onClose={shut}><button data-testid="in-sheet">Add</button></Sheet>
    : <FloatWin key={w} id="oilday" title="OIL" testid="oil" onClose={winShut}><button data-testid="no-all" onClick={hit}>No to all</button></FloatWin>))}</>
}
beforeEach(() => {
  for (const f of [shut, hit, winShut]) f.mockClear()
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('coarse'), media: q, addEventListener() {}, removeEventListener() {} }))
  render(<World />)
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

it('a floating window opened over the blocking one answers its first tap, on a button and on its ✕; the window behind stays', () => {
  open('sheet'); open('win')
  tap(screen.getByTestId('no-all'))
  expect([hit.mock.calls.length, shut.mock.calls.length]).toEqual([1, 0])
  tap(screen.getByTestId('oil-x'))
  expect([winShut.mock.calls.length, shut.mock.calls.length]).toEqual([1, 0])
})
it('one that was up BEFORE the blocking window is under it: a tap there closes the blocking window, as a mouse does', () => {
  open('win'); open('sheet')
  tap(screen.getByTestId('no-all'))
  expect([hit.mock.calls.length, shut.mock.calls.length]).toEqual([0, 1])
})

/* A DOUBLE TAP ON A DATE BOX (his D1281; ui/DateBox.tsx's see-through patch): its second half is the patch's, and nothing closes. The names this
   shield once let through held the patch by the calendar's class; read from the list, which rightly has no patch in it, the tap closed the window
   he was typing in (the read of 23 Dec 26). */
it.each(['opened the calendar', 'picked a date'])('the second half of the tap that %s closes nothing', which => {
  const got = vi.fn()
  cleanup()
  render(<Sheet testid="s" label="S" onClose={shut}><DateBox label="Date" testid="d" value="2026-07-15" onChange={got} /></Sheet>)
  const finger = (el: Element) => act(() => {
    for (const type of ['pointerdown', 'touchstart', 'mousedown', 'pointerup', 'touchend', 'mouseup']) fireEvent(el, new MouseEvent(type, { bubbles: true, cancelable: true }))
    fireEvent.click(el, { detail: 1 })
  })
  finger(screen.getByTestId('d'))
  if (which === 'picked a date') {
    finger([...document.querySelectorAll('.dcal-layer:not(.dcal-patch) button')].find(b => b.textContent!.trim().startsWith('20'))!)
    expect(got.mock.calls.length, 'the premise: picked').toBe(1)
  }
  finger(screen.getByTestId('dcal-patch'))
  expect([shut.mock.calls.length, !!document.querySelector('.dcal-layer:not(.dcal-patch)')]).toEqual([0, which === 'opened the calendar'])
})
