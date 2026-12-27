// @vitest-environment jsdom
/* "POST OUT" AND "POST IN" ARE DIM ONLY WHILE THE FORM IS EXACTLY A SAVED POSTING (his D4433, narrowed by D4439), the one-day
   window and the drag window alike: the same date and the same choice. A posting due and not run stays lit, and a press runs
   it, unless it waits for another admin. The one-day window was lit throughout, a press changing nothing and closing it.
   Every case is run on both windows, driven on the app's own grid; the last-admin and midnight cases by the app's own wake.
   "Nothing picked" is held in posting-already-sans.test.tsx. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PEOPLE } from '../../engine/people'
import { ACCT, on, pastMidnight, PID, signInAs, useMsqWorld } from '../../test-support/msq-world'
import { setConflictChecker } from '../../command'
import { updateAccount } from '../../state/accounts'
import { notify } from '../../state/store'
import { pickDate } from '../../ui/datecal-testkit'
import type { PostOutcome } from '../engine'
import { getState, openDates, setCell, setPostIn } from '../state/store'
import { postOut, undoPostOut } from '../sync'
import { Matrix } from './Matrix'
import { more } from './more-testkit'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(() => { cleanup(); document.elementFromPoint = pointed; setConflictChecker(null) })

const WED = '2026-07-15', THU = '2026-07-16', FRI = '2026-07-17'
type Win = 'the one-day window' | 'the drag window'
const WINDOWS: Win[] = ['the one-day window', 'the drag window']
const OUTCOMES = ['overseas', 'delete', 'sans'] as const
const pre = (w: Win) => (w === 'the drag window' ? 'sel-' : '')
const el = (id: string) => screen.getByTestId(id)
const has = (id: string) => screen.queryByTestId(id) !== null
const click = (id: string) => fireEvent.click(el(id))
const lit = (w: Win, way: 'po' | 'pi' = 'po') => !(el(`${pre(w)}${way}-confirm`) as HTMLButtonElement).disabled
const press = (w: Win, way: 'po' | 'pi' = 'po') => act(() => { click(`${pre(w)}${way}-confirm`); notify() })
const rec = (pid: string) => getState().postOuts[pid]
const saved = (pid: string) => { const p = rec(pid); return p && [p.to, p.poOutcome, p.poDone] }
const archived = (pid: string) => !!PEOPLE[pid]!.archived
/* a save of this man's refused, as a clash with another computer would refuse it */
const refuse = (pid: string) => setConflictChecker(ch => (ch.some(c => c.collection === 'people' && String(c.id) === pid) ? 'refused for the test' : null))

/* Wed 15 Jul, 23:54, Saber signed in. His 16 Jul holds a waiting LL, so the day still opens the one-day window once he is
   posted out from it */
function start(pid: string, o?: PostOutcome) {
  signInAs('saber')
  expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
  on(15, 23, 54)
  expect(setCell(pid, THU, 'LL')).toBe(true)
  if (o) expect(postOut(pid, THU, o)).toBe(true)
  notify()
  render(<Matrix />)
}
function openWindow(w: Win, pid: string) {
  const from = el(`cell-${pid}-${THU}`)
  if (w === 'the one-day window') return void fireEvent.click(from)
  const to = el(`cell-${pid}-${FRI}`)
  document.elementFromPoint = () => to
  const at = { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 5, clientY: 5 }
  act(() => { from.dispatchEvent(new PointerEvent('pointerdown', { ...at, bubbles: true })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...at, clientX: 40 })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...at, clientX: 40 })) })
  fireEvent.click(to)
}
function openForm(w: Win, pid: string, way: 'postout' | 'postin' = 'postout') {
  openWindow(w, pid)
  fireEvent.click(more(w === 'the drag window' ? `sel-${way}` : `bid-${way}`))
}
/* midnight, the morning's own run of his posting refused: due, and not run */
function dueNotRun(pid: string) {
  refuse(pid)
  act(() => { expect(pastMidnight()).toBe(THU) })
  setConflictChecker(null)
  expect(saved(pid)![2], 'due, and not run').toBeUndefined()
}

describe.each(WINDOWS)('"Post out" in %s', w => {
  const pid = PID.ranger
  it('no posting saved: lit, and a press saves it', () => {
    start(pid)
    openForm(w, pid)
    expect(lit(w)).toBe(true)
    press(w)
    expect(saved(pid)).toEqual([WED, 'overseas', undefined])
  })

  it.each(OUTCOMES)('%s saved, its date to come: dim on the same date and choice alone, and a press does nothing', o => {
    start(pid, o)
    openForm(w, pid)
    expect(lit(w), 'exactly what is saved').toBe(false)
    const before = rec(pid)
    press(w)
    expect(rec(pid)).toBe(before)
    expect(has(`${pre(w)}po-delete-ask`)).toBe(false)
    expect(has(`${pre(w)}po-confirm`), 'the window stays').toBe(true)

    pickDate(el(`${pre(w)}po-date`), FRI)
    expect(lit(w), 'another date').toBe(true)
    pickDate(el(`${pre(w)}po-date`), THU)
    expect(lit(w), 'the saved date again').toBe(false)
    for (const other of OUTCOMES.filter(x => x !== o)) {
      click(`${pre(w)}po-${other}`)
      expect(lit(w), `${other}, another choice`).toBe(true)
    }
    click(`${pre(w)}po-${o}`)
    expect(lit(w), 'the saved choice again').toBe(false)
  })

  it.each(OUTCOMES)('%s saved for another date: lit, and a press moves it to the date in the form', o => {
    start(pid, o)
    openForm(w, pid)
    pickDate(el(`${pre(w)}po-date`), FRI)
    press(w)
    if (o === 'delete') {
      expect(saved(pid), 'a Delete asks first').toEqual([WED, 'delete', undefined])
      click(`${pre(w)}po-delete-go`)
    }
    expect(saved(pid)).toEqual([THU, o, undefined])
    expect([archived(pid), !!PEOPLE[pid]!.deleted, !!PEOPLE[pid]!.san]).toEqual([false, false, false])
  })

  it.each(OUTCOMES)('%s, dim at night, due and not run in the morning under the open form: lit, and a press runs it', o => {
    start(pid, o)
    openForm(w, pid)
    expect(lit(w), 'the evening before').toBe(false)
    dueNotRun(pid)
    expect(lit(w), 'due and not run').toBe(true)
    press(w)
    if (o === 'delete') {
      expect(!!PEOPLE[pid]!.deleted, 'a Delete asks first').toBe(false)
      act(() => { click(`${pre(w)}po-delete-go`); notify() })
    }
    /* (a deleted man is marked archived too, so that every list hides him: state/person-delete.ts) */
    expect([archived(pid), !!PEOPLE[pid]!.deleted, !!PEOPLE[pid]!.san]).toEqual([o !== 'sans', o === 'delete', o === 'sans'])
  })

  it('due and not run, the press refused as well: nothing done, the reason shown, still lit; the cause gone, a press runs it', () => {
    start(pid, 'overseas')
    openForm(w, pid)
    dueNotRun(pid)
    refuse(pid)
    press(w)
    expect([saved(pid)![2], archived(pid)]).toEqual([undefined, false])
    expect(el(w === 'the drag window' ? 'sel-blocked' : 'post-err').textContent).toBeTruthy()
    expect(lit(w)).toBe(true)
    setConflictChecker(null)
    press(w)
    expect([saved(pid)![2], archived(pid)]).toEqual([THU, true])
  })

  it('saved elsewhere under the open form: dim; taken back elsewhere: lit', () => {
    start(pid)
    openForm(w, pid)
    act(() => { expect(postOut(pid, THU, 'sans')).toBe(true); notify() })
    expect(lit(w), 'another choice was saved').toBe(true)
    act(() => { expect(postOut(pid, THU, 'overseas')).toBe(true); notify() })
    expect(lit(w), 'the very posting in the form').toBe(false)
    act(() => { expect(undoPostOut(pid)).toBe(true); notify() })
    expect(lit(w)).toBe(true)
  })

  it('the Delete question is up as the same Delete is saved elsewhere: its "Delete" writes nothing, and the window stays, dim', () => {
    start(pid)
    openForm(w, pid)
    click(`${pre(w)}po-delete`)
    press(w)
    expect(has(`${pre(w)}po-delete-ask`)).toBe(true)
    act(() => { expect(postOut(pid, THU, 'delete')).toBe(true); notify() })
    const before = rec(pid)
    click(`${pre(w)}po-delete-go`)
    expect(rec(pid)).toBe(before)
    expect(has(`${pre(w)}po-delete-ask`)).toBe(false)
    expect(lit(w)).toBe(false)
  })
})

describe.each(WINDOWS)('"Post out" of the last admin, due and waiting, in %s', w => {
  const pid = PID.saber
  const waiting = () => {
    start(pid, 'overseas')
    expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull()
    act(() => { expect(pastMidnight()).toBe(THU) })
    expect(saved(pid)![2]).toBeUndefined()
    openForm(w, pid)
  }
  it('dim, the amber line saying why, and a press does nothing; another date or choice is lit', () => {
    waiting()
    expect(el(`${pre(w)}po-blocked`).textContent).toContain('last admin')
    expect(lit(w)).toBe(false)
    const before = rec(pid)
    press(w)
    expect(rec(pid)).toBe(before)
    expect(archived(pid)).toBe(false)
    pickDate(el(`${pre(w)}po-date`), FRI)
    expect(lit(w)).toBe(true)
    pickDate(el(`${pre(w)}po-date`), THU)
    click(`${pre(w)}po-sans`)
    expect(lit(w)).toBe(true)
  })
  it('there is another admin and it still has not run: lit again, the amber line gone, and a press runs it', () => {
    waiting()
    refuse(pid)
    act(() => { expect(updateAccount(ACCT.hunter, { role: 'admin' })).toBeNull(); notify() })
    setConflictChecker(null)
    expect([saved(pid)![2], archived(pid)], 'not run').toEqual([undefined, false])
    expect(has(`${pre(w)}po-blocked`)).toBe(false)
    expect(lit(w)).toBe(true)
    press(w)
    expect([saved(pid)![2], archived(pid)]).toEqual([THU, true])
  })
})

describe.each(WINDOWS)('"Post in" in %s', w => {
  const pid = PID.ranger
  it('no posting saved: lit, and a press saves it', () => {
    start(pid)
    openForm(w, pid, 'postin')
    expect(lit(w, 'pi')).toBe(true)
    press(w, 'pi')
    expect(rec(pid)?.from).toBe(THU)
  })
  it('dim on the saved date alone, where a press does nothing; taken back elsewhere, lit', () => {
    start(pid)
    act(() => { expect(setPostIn(pid, THU)).toBe(true) })
    openForm(w, pid, 'postin')
    expect(lit(w, 'pi'), 'exactly what is saved').toBe(false)
    const before = rec(pid)
    press(w, 'pi')
    expect(rec(pid)).toBe(before)
    expect(has(`${pre(w)}pi-confirm`), 'the window stays').toBe(true)
    pickDate(el(`${pre(w)}pi-date`), FRI)
    expect(lit(w, 'pi'), 'another date').toBe(true)
    pickDate(el(`${pre(w)}pi-date`), THU)
    expect(lit(w, 'pi')).toBe(false)
    act(() => { expect(setPostIn(pid, null)).toBe(true) })
    expect(lit(w, 'pi')).toBe(true)
  })
  it('saved for another date: lit, and a press moves it', () => {
    start(pid)
    act(() => { expect(setPostIn(pid, THU)).toBe(true) })
    openForm(w, pid, 'postin')
    pickDate(el(`${pre(w)}pi-date`), WED)
    press(w, 'pi')
    expect(rec(pid)?.from).toBe(WED)
  })
})
