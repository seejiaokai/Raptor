// @vitest-environment jsdom
/* "POST OUT" OPENED AGAIN OVER A POSTING ALREADY SAVED (walk W13 of 23 Dec 26, P-05). The form is to stand on the choice that
   was saved, while that posting has not run: both windows always opened on Overseas Sqn, so a man saved as Delete or SANS read
   "archived, account suspended", and one press archived him with nothing asked. With no posting waiting they open on Overseas
   Sqn (D3164), the day stays the day picked, and D4414's dim and lit rule stands. Driven on the app's own grid. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PEOPLE } from '../../engine/people'
import { on, pastMidnight, PID, signInAs, useMsqWorld } from '../../test-support/msq-world'
import { setConflictChecker } from '../../command'
import { notify } from '../../state/store'
import { boxValue } from '../../ui/datecal-testkit'
import type { PostOutcome } from '../engine'
import { getState, openDates, setCell } from '../state/store'
import { postOut } from '../sync'
import { Matrix } from './Matrix'
import { more } from './more-testkit'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(() => { cleanup(); document.elementFromPoint = pointed; setConflictChecker(null) })

const WED = '2026-07-15', THU = '2026-07-16', FRI = '2026-07-17'
const MAN = () => PID.ranger
type Win = 'the one-day window' | 'the drag window'
const WINDOWS: Win[] = ['the one-day window', 'the drag window']
const pre = (w: Win) => (w === 'the drag window' ? 'sel-' : '')
const el = (id: string) => screen.getByTestId(id)
const has = (id: string) => screen.queryByTestId(id) !== null
const picked = (w: Win) => (['overseas', 'delete', 'sans'] as const).filter(o => screen.queryByTestId(`${pre(w)}po-${o}`)?.getAttribute('aria-pressed') === 'true')
const confirm = (w: Win) => el(`${pre(w)}po-confirm`) as HTMLButtonElement
const saved = () => { const p = getState().postOuts[MAN()]; return p && [p.to, p.poOutcome, p.poDone] }
const archived = () => !!PEOPLE[MAN()]!.archived

/* his 16 Jul holds a waiting LL, so the day still opens the one-day window once he is posted out from it */
function start(o?: PostOutcome) {
  signInAs('saber')
  expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
  on(15, 23, 54)
  expect(setCell(MAN(), THU, 'LL')).toBe(true)
  if (o) expect(postOut(MAN(), THU, o)).toBe(true)
  notify()
  render(<Matrix />)
}
function openWindow(w: Win, day = THU) {
  const from = el(`cell-${MAN()}-${day}`)
  if (w === 'the one-day window') return void fireEvent.click(from)
  const to = el(`cell-${MAN()}-${day === THU ? FRI : THU}`)
  document.elementFromPoint = () => to
  const at = { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 5, clientY: 5 }
  act(() => { from.dispatchEvent(new PointerEvent('pointerdown', { ...at, bubbles: true })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...at, clientX: 40 })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...at, clientX: 40 })) })
  fireEvent.click(to)
}
const openForm = (w: Win) => fireEvent.click(more(w === 'the drag window' ? 'sel-postout' : 'bid-postout'))
/* the morning's run refused, as a clash with another computer would refuse it: due, and not run */
function dueNotRun() {
  setConflictChecker(ch => (ch.some(c => c.collection === 'people' && String(c.id) === MAN()) ? 'refused for the test' : null))
  act(() => { expect(pastMidnight()).toBe(THU) })
  setConflictChecker(null)
  expect(saved()![2], 'due, and not run').toBeUndefined()
}

const SAYS: Record<string, RegExp> = { overseas: /archived/, delete: /deletes him automatically/, sans: /becomes SANS/ }

describe.each(WINDOWS)('"Post out" over a saved posting opens on what was saved: %s', w => {
  it.each(['overseas', 'delete', 'sans'] as const)('%s, its date still to come', o => {
    start(o)
    openWindow(w); openForm(w)
    expect(picked(w)).toEqual([o])
    expect(el(`${pre(w)}po-line`).textContent).toMatch(SAYS[o]!)
    expect(boxValue(el(`${pre(w)}po-date`)), 'the day picked').toBe(THU)
    if (w === 'the drag window') expect(confirm(w).disabled, 'exactly what is saved (D4414)').toBe(true)
  })
  it.each(['delete', 'sans'] as const)('%s, opened from an earlier day: the saved choice, on the day picked', o => {
    start(o)
    openWindow(w, WED); openForm(w)
    expect(picked(w)).toEqual([o])
    expect(boxValue(el(`${pre(w)}po-date`))).toBe(WED)
    expect(confirm(w).disabled, 'another date').toBe(false)
  })
  it('sans, due and not run: one press makes him SANS and never archives him', () => {
    start('sans')
    dueNotRun()
    openWindow(w); openForm(w)
    expect(picked(w)).toEqual(['sans'])
    expect(confirm(w).disabled, 'due and not run (D4414)').toBe(false)
    act(() => { fireEvent.click(confirm(w)); notify() })
    expect([archived(), !!PEOPLE[MAN()]!.san]).toEqual([false, true])
    expect(saved()).toEqual([WED, 'sans', THU])
  })
  it('delete, due and not run: a press asks, and nothing is archived or saved by it', () => {
    start('delete')
    dueNotRun()
    openWindow(w); openForm(w)
    expect(picked(w)).toEqual(['delete'])
    fireEvent.click(confirm(w))
    expect(has(`${pre(w)}po-delete-ask`)).toBe(true)
    expect([archived(), !!PEOPLE[MAN()]!.deleted, saved()]).toEqual([false, false, [WED, 'delete', undefined]])
  })
  it('a changed choice is still his to make: Overseas Sqn over a saved SANS saves Overseas Sqn, and Delete asks', () => {
    start('sans')
    openWindow(w); openForm(w)
    fireEvent.click(el(`${pre(w)}po-delete`))
    fireEvent.click(confirm(w))
    expect(has(`${pre(w)}po-delete-ask`)).toBe(true)
    expect(saved()).toEqual([WED, 'sans', undefined])
    fireEvent.click(el(`${pre(w)}po-delete-cancel`))
    fireEvent.click(el(`${pre(w)}po-overseas`))
    expect(confirm(w).disabled).toBe(false)
    fireEvent.click(confirm(w))
    expect(saved()).toEqual([WED, 'overseas', undefined])
  })
  it('no posting saved: Overseas Sqn, as ever (D3164)', () => {
    start()
    openWindow(w); openForm(w)
    expect(picked(w)).toEqual(['overseas'])
  })
  it('saved on another page while the window stood open: the form opens on it', () => {
    start()
    openWindow(w)
    act(() => { expect(postOut(MAN(), THU, 'delete')).toBe(true); notify() })
    openForm(w)
    expect(picked(w)).toEqual(['delete'])
  })
  it('a saved choice shown is nothing he typed: Escape closes it with no question', () => {
    start('delete')
    openWindow(w); openForm(w)
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    expect(document.body.textContent).not.toContain('Discard what you typed?')
    expect(has(`${pre(w)}po-confirm`)).toBe(false)
  })
})
