// @vitest-environment jsdom
/* D4433, OVERNIGHT: "If that posting is due but hasn't run, keep the button lit so pressing runs it, unless it is waiting for
   another admin: then dim it". The drag window works out whether
   Post out is dimmed only as it is drawn, so a form left open over a matching saved posting could have stood dimmed on the
   morning the posting came due. The evening before, the form is opened on the app's own grid; midnight comes by the app's own
   wake (test-support/msq-world.ts pastMidnight), never by a redraw the test asks for. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { PEOPLE } from '../../engine/people'
import { ACCT, on, pastMidnight, PID, signInAs, useMsqWorld } from '../../test-support/msq-world'
import { setConflictChecker } from '../../command'
import { updateAccount } from '../../state/accounts'
import { notify } from '../../state/store'
import type { RequestRec } from '../engine'
import { getState, openDates, recordsAt, setCell } from '../state/store'
import { postOut, undoPostOut } from '../sync'
import { Matrix } from './Matrix'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(() => { cleanup(); document.elementFromPoint = pointed; setConflictChecker(null) })

const THU = '2026-07-16', FRI = '2026-07-17'
const el = (id: string) => screen.getByTestId('sel-' + id)
const click = (id: string) => fireEvent.click(el(id))
const lit = () => !(el('po-confirm') as HTMLButtonElement).disabled
const archived = (pid: string) => !!PEOPLE[pid]!.archived
const ranOn = (pid: string) => getState().postOuts[pid]?.poDone

/* Wed 15 Jul, 23:54: he is posted out from Thu 16; his 16 and 17 Jul are dragged and Post out opened on that very posting */
function evening(pid: string, remark = '') {
  expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
  on(15, 23, 54)
  expect(postOut(pid, THU, 'overseas')).toBe(true)
  notify()   // the Leave War takes his role from the app, as at any change
  render(<Matrix />)
  const from = screen.getByTestId(`cell-${pid}-${THU}`), to = screen.getByTestId(`cell-${pid}-${FRI}`)
  document.elementFromPoint = () => to
  const at = { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 5, clientY: 5 }
  act(() => { from.dispatchEvent(new PointerEvent('pointerdown', { ...at, bubbles: true })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...at, clientX: 40 })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...at, clientX: 40 })) })
  fireEvent.click(to)   // the click a browser sends as the drag ends, which the grid eats
  if (remark) fireEvent.change(el('remarks'), { target: { value: remark } })
  click('more')
  click('postout')
  expect(lit(), 'the evening before: exactly what is saved, and not due').toBe(false)
  expect(ranOn(pid)).toBeUndefined()
}

it('D4433 the wake runs the posting itself, so the button rests dimmed with nothing left to run, and lights once it is taken back', () => {
  signInAs('saber')
  evening(PID.ranger)
  act(() => { expect(pastMidnight()).toBe(THU) })
  expect(ranOn(PID.ranger), 'run by the wake, no press needed').toBe(THU)
  expect(archived(PID.ranger)).toBe(true)
  expect(lit(), 'done: a press would do nothing').toBe(false)
  act(() => { expect(undoPostOut(PID.ranger)).toBe(true) })
  expect(archived(PID.ranger)).toBe(false)
  expect(lit(), 'the open form follows the record').toBe(true)
})

/* the morning's run refused (the commit layer's test switch), so the app gives the posting up until it is next opened */
it('D4433 a posting the app has given up: lit; refused, the window stays with its reason and his words; the cause gone, a press runs it', () => {
  signInAs('saber')
  for (const d of [THU, FRI]) expect(setCell(PID.ranger, d, 'LL')).toBe(true)
  const words = () => [THU, FRI].map(d => recordsAt(PID.ranger, d).find((r): r is RequestRec => r.kind === 'request')?.remarks ?? '')
  evening(PID.ranger, 'Handover done')
  setConflictChecker(ch => (ch.some(c => c.collection === 'people' && String(c.id) === PID.ranger) ? 'refused for the test' : null))
  act(() => { pastMidnight() })
  expect([ranOn(PID.ranger), archived(PID.ranger)]).toEqual([undefined, false])
  expect(lit(), 'due and not run').toBe(true)

  click('po-confirm')
  expect(el('blocked').textContent).toMatch(/^Blocked: the entries for 16–17 Jul changed\. Nothing was saved/)
  expect([ranOn(PID.ranger), archived(PID.ranger), words()]).toEqual([undefined, false, ['', '']])
  expect(lit(), 'still to be pressed').toBe(true)

  setConflictChecker(null)
  click('po-confirm')
  expect([ranOn(PID.ranger), archived(PID.ranger)]).toEqual([THU, true])
  expect(words(), 'what he typed was kept in the window, and goes with the press that ran').toEqual(['Handover done', 'Handover done'])
  expect(screen.queryByTestId('select-sheet')).toBeNull()
})

it('D4433 a posting held for the last admin stays dimmed after midnight, its reason on the form', () => {
  signInAs('saber')
  expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull()
  evening(PID.saber)
  act(() => { pastMidnight() })
  expect(ranOn(PID.saber)).toBeUndefined()
  expect(archived(PID.saber)).toBe(false)
  expect(el('po-blocked').textContent).toContain('last admin')
  expect(lit()).toBe(false)
})
