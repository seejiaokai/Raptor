// @vitest-environment jsdom
/* [ASKCARD-TAP-OUTSIDE] the code read's fresh Opus F1 (chat 256), its two failing tests taken whole, red before the fix in
   AskCard.tsx (`lastClick`, the twin check). The clock the double-click time is read on (`performance.now`) is held still
   here, so a slow machine running many files at once never stretches the two halves past 400 ms.
   FRESH READ (Opus) —a double press whose FIRST half raises a question card: its second half is a press "off the card"
   and now answers the card's Cancel, so the card shows and goes within one double-click. Before useOffCard the second
   half left the card up ("pressed again while it is up, the question stays" — BidPicker's po-foot note; and the date
   box's tap patch, DateBox.tsx: "THE SAME TAP MADE TWICE DOES NOTHING MORE"). */
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AskCard } from './AskCard'
import { storeBackend } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { initStore as lwInitStore, setPeople } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { projectPeople } from '../leavewar/state/raptorRoster'
import { postOut, wireLeaveWarSync } from '../leavewar/sync'
import { setLwOnScreen } from '../leavewar/state/screen'
import { boxValue, calPage } from './datecal-testkit'
import { Matrix } from '../leavewar/ui/Matrix'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => cleanup())
beforeAll(() => { vi.spyOn(performance, 'now').mockImplementation(() => 1000) })
afterAll(() => { vi.restoreAllMocks() })

/* one half of a mouse double-click, as a browser sends it: `n` its click count */
const half = (el: Element, n: number, x = 50, y = 50) => {
  fireEvent.pointerDown(el, { pointerType: 'mouse', isPrimary: true, clientX: x, clientY: y })
  fireEvent.mouseDown(el, { detail: n, clientX: x, clientY: y })
  fireEvent.pointerUp(el, { pointerType: 'mouse', isPrimary: true, clientX: x, clientY: y })
  fireEvent.mouseUp(el, { detail: n, clientX: x, clientY: y })
  fireEvent.click(el, { detail: n, clientX: x, clientY: y })
  if (n === 2) fireEvent.doubleClick(el, { detail: 2, clientX: x, clientY: y })
}

function Harness() {
  const [ask, setAsk] = useState(false)
  const del = useRef<HTMLButtonElement>(null)
  return (
    <div>
      <button type="button" data-testid="del" ref={del} onClick={() => setAsk(true)}>Delete</button>
      {ask && (
        <AskCard at={del.current} testid="ask" label="Delete Hex?" question="Delete Hex?" onCancel={() => setAsk(false)}>
          <button type="button" data-testid="keep" autoFocus onClick={() => setAsk(false)}>Cancel</button>
        </AskCard>
      )}
    </div>
  )
}

describe('a double-click on the control that raises a question card', () => {
  it('the card raised by the first half stays up through the second half (one double-click is one press)', () => {
    render(<Harness />)
    act(() => { half(screen.getByTestId('del'), 1) })
    expect(screen.queryByTestId('ask'), 'premise: the first half raised it').toBeTruthy()
    act(() => { half(screen.getByTestId('del'), 2) })
    expect(screen.queryByTestId('ask'), 'the second half of the same double-click must not answer Cancel').toBeTruthy()
  })
})

/* the Posted out sheet's date: a Delete posting, today double-clicked on the calendar ("Delete Hex now?") */
const TODAY = '2026-07-15', LATER = '2026-07-20', STRUCK = '2026-07-25'
const mem: Record<string, string> = {}
let PEOPLE0 = ''
describe('a double-click on a calendar date that raises "Delete Hex now?"', () => {
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
    PEOPLE0 = JSON.stringify(PEOPLE)
  })
  afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
    Object.keys(mem).forEach(k => delete mem[k])
    storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } }
    const p0 = JSON.parse(PEOPLE0)
    for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
    Object.assign(PEOPLE, p0); indexCallsigns()
    lwInitStore(memoryBackend())
    raptorInitStore()
    accountsLoad()
    setPeople(projectPeople())
    wireLeaveWarSync()
    resetSession(sessionFor(signIn('ad', 'a'))); raptorNotify()
    setLwOnScreen(true)
    expect(postOut('rocky', LATER, 'delete')).toBe(true)
  })
  afterEach(() => { resetSession(null) })
  it('the question raised by the first click stays up through the second click (the tap patch takes it)', () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-rocky-${STRUCK}`))
    fireEvent.click(screen.getByTestId('postout-date'))
    calPage(2026, 7)
    act(() => { half(screen.getByTestId(`dcal-day-${TODAY}`), 1, 120, 200) })
    expect(screen.queryByTestId('postout-delete-ask'), 'premise: the first click asks "Delete Hex now?"').toBeTruthy()
    const patch = screen.getByTestId('dcal-patch')
    act(() => { half(patch, 2, 120, 200) })
    expect(screen.queryByTestId('postout-delete-ask'), 'the second click of the same double-click must not answer Cancel').toBeTruthy()
    expect(boxValue(screen.getByTestId('postout-date')), 'the date picked stays in the box').toBe(TODAY)
  })
})
