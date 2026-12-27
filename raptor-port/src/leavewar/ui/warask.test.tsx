/* THE NEW-PERIOD SHEET, ASKED FOR FROM OUTSIDE THE WAR'S OWN "+ NEW" (the build plan
   docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md §3.4: "Where the year is PARTLY covered … the line
   says which dates are not covered and opens the war's own '+ New' period sheet with the gap's dates filled in").

   The Holidays list in Days — the scheduler's window — cannot write a holiday on a date no leave period holds. Its way
   out is the war's OWN sheet, the one "+ New" opens, with the dates left out already picked: nothing about making a
   period is rebuilt anywhere else. The ask crosses the boundary through the war's one seam file (sync.ts
   `openNewPeriod`); the war's top row answers it. The sheet is drawn ABOVE the scheduler's movable windows (it is a
   question to be answered; Days stays up behind it, holding the holiday that waits). */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createWar, getState, initStore, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { CURPAGE, setPage } from '../../state/view'
import { getVersion as raptorVersion } from '../../state/store'
import { openNewPeriod } from '../sync'
import { peekNewWarAsk, clearNewWarAsk } from './warask'
import { Topbar } from './Chrome'
import { escCloses } from '../../ui/sheetfocus'
import { standsAt } from '../../ui/layers'

/* WHAT IS DRAWN IN FRONT IS WHAT OPENED LAST (his D2112; the third redesign, 22 Dec 26): the layer comes from the app's one Escape list,
   so a window of the scheduler's really stands in it here. Until then a class, `raised`, said it. */
const floatUp = () => {
  const el = document.createElement('div'); el.className = 'floatwin'; document.body.append(el)
  const off = escCloses(() => el, () => {}, null, { id: 'days', win: true })
  return { el, down: () => { off(); el.remove() } }
}
const over = (el: HTMLElement, under: HTMLElement) => standsAt(el)! > standsAt(under)!
const veil = () => Number(document.querySelector<HTMLElement>('[data-testid="sheet-scrim"]')!.style.zIndex)

/* "+ New period" is a line of the period list since D1244 (its first since D2890) — no "+ New" button on the row: choosing it opens the
   new-period window. */
const chooseNewPeriod = () => fireEvent.change(screen.getByTestId('war-picker'), { target: { value: '\u0000new' } })

beforeEach(() => { initStore(memoryBackend()); setRole('admin'); clearNewWarAsk(); setPage('leavewar') })
/* Balances and Approvals' mode put back after every test, so one test failing with Balances up never misleads the rest
   (the cancel fix's narrow read, tidiness note) */
afterEach(async () => { clearNewWarAsk(); const n = await import('./lwnav'); n.setBalancesUp(false); n.setApprMode('off') })

const FREE = 2031
const sheet = () => screen.queryByTestId('war-sheet')

describe('openNewPeriod — the seam', () => {
  it('records the ask, brings the Leave War to the front and tells the scheduler’s screens', () => {
    setPage('viewsched')
    const v = raptorVersion()
    openNewPeriod(`${FREE}-04-01`, `${FREE}-12-31`)
    expect(peekNewWarAsk()).toEqual({ from: `${FREE}-04-01`, to: `${FREE}-12-31` })
    expect(CURPAGE).toBe('leavewar')
    expect(raptorVersion()).toBeGreaterThan(v)
  })
  /* WITH BALANCES LEFT UP (the fresh Opus read of [LW-RETURN-KEEPS-SEARCH], 11 Dec 26; moved by the fix round's narrow
     read, finding 1, and Astra's finding 1 — "a refusal or cancellation must not change the remembered page"): since his
     D3606 a war left from Balances keeps Balances up. This door only ASKS for a period: while the sheet stands, and after
     it is cancelled, Balances stays as he left it; only a period made lands on the grid, on its first day
     (WarSheet.tsx create — sync.ts showWarGrid) */
  it('asked from another page with Balances left up: Balances stays while asked and after a cancel; Create lands on the grid', async () => {
    const { lwPage, setBalancesUp } = await import('./lwnav')
    render(<Topbar />)
    setBalancesUp(true)
    setPage('viewsched')
    act(() => { openNewPeriod(`${FREE}-04-01`, `${FREE}-12-31`) })
    expect(CURPAGE).toBe('leavewar')
    expect(sheet()).toBeTruthy()
    expect(lwPage(), 'asked only: the page he left stays').toBe('balances')
    fireEvent.click(screen.getByTestId('war-cancel'))
    expect(lwPage(), 'cancelled: still the page he left').toBe('balances')
    act(() => { openNewPeriod(`${FREE}-04-01`, `${FREE}-12-31`) })
    fireEvent.click(screen.getByTestId('war-create'))
    expect(lwPage(), 'made: the grid, where the new period is shown').toBe('grid')
    setBalancesUp(false)
  })
  it('dates that are not dates, or run backwards, ask nothing', () => {
    openNewPeriod('soon', `${FREE}-12-31`)
    openNewPeriod(`${FREE}-12-31`, `${FREE}-04-01`)
    expect(peekNewWarAsk()).toBeNull()
  })
})

describe('the war’s top row answers it', () => {
  it('opens its own New-period sheet with those dates picked, above the scheduler’s windows — and the ask is spent', () => {
    const w = floatUp()
    render(<Topbar />)
    expect(sheet()).toBeNull()
    act(() => { openNewPeriod(`${FREE}-04-01`, `${FREE}-12-31`) })
    expect(sheet()).toBeTruthy()
    expect(over(sheet()!, w.el), 'over the window that asked').toBe(true)
    expect(veil(), 'its veil with it').toBe(standsAt(sheet()!))
    w.down()
    /* the dates are picked: the calendar opens on April and says the span */
    expect(screen.getByTestId('war').getAttribute('data-month')).toMatch(/-04$/)
    expect(screen.getByTestId('war-selection').textContent).toMatch(/1 Apr/)
    expect(screen.getByTestId('war-selection').textContent).toMatch(/31 Dec/)
    expect(peekNewWarAsk()).toBeNull()
    /* the name fills itself from the picked dates (his D2158 — it used to wait, empty, with Create greyed); a name typed
       over it is kept, and Create makes exactly that period */
    expect((screen.getByTestId('war-name') as HTMLInputElement).value).toBe(`APR - DEC ${String(FREE).slice(2)}`)
    expect((screen.getByTestId('war-create') as HTMLButtonElement).disabled).toBe(false)
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'Rest of 31' } })
    fireEvent.click(screen.getByTestId('war-create'))
    expect(getState().wars.some(w => w.period.start === `${FREE}-04-01` && w.period.end === `${FREE}-12-31` && w.period.name === 'Rest of 31')).toBe(true)
    expect(sheet()).toBeNull()
  })
  it('an ask made BEFORE the Leave War was on screen is answered when it is drawn', () => {
    openNewPeriod(`${FREE}-04-01`, `${FREE}-12-31`)
    render(<Topbar />)
    expect(sheet()).toBeTruthy()
    expect(screen.getByTestId('war-selection').textContent).toMatch(/1 Apr/)
  })
  /* THE CALENDAR JOB'S BUG CHECK, 8 Oct 26 (walker C): with the "Calendar" window up over the grid - and the grid behind
     it working, as D641 has it - the Event sheet a press on the grid opens came up BEHIND the window. Only the one sheet
     the Holidays list asks for was raised. Any sheet that BLOCKS is the question now being asked: it is drawn over a
     window of the scheduler's that is up. */
  it('a blocking sheet opened while one of the scheduler\u2019s windows is up is raised over it - whoever asked', () => {
    const w = floatUp()
    try {
      render(<Topbar />)
      chooseNewPeriod()
      expect(over(sheet()!, w.el)).toBe(true)
      expect(veil()).toBe(standsAt(sheet()!))
    } finally { w.down() }
  })
  it('the sheet "+ New" opens by itself is as it was: no dates picked, not raised', () => {
    render(<Topbar />)
    chooseNewPeriod()
    expect(sheet()!.style.zIndex, 'its stylesheet\'s own layer').toBe('')
    expect(screen.queryByTestId('war-clear')).toBeNull()
    /* and closed, a later ask still opens it with ITS dates */
    fireEvent.click(screen.getByTestId('war-cancel'))
    act(() => { openNewPeriod(`${FREE}-04-01`, `${FREE}-12-31`) })
    expect(screen.getByTestId('war-selection').textContent).toMatch(/1 Apr/)
  })
  it('closed without creating, the asked dates go with it: the next "+ New" opens with none, at its own layer', () => {
    render(<Topbar />)
    act(() => { openNewPeriod(`${FREE}-04-01`, `${FREE}-12-31`) })
    fireEvent.click(screen.getByTestId('war-cancel'))
    expect(sheet()).toBeNull()
    chooseNewPeriod()
    expect(sheet()!.style.zIndex).toBe('')
    expect(screen.queryByTestId('war-clear')).toBeNull()
    expect(screen.getByTestId('war-selection').textContent).toBe('Pick a start date')
  })
  it('a member has no such sheet: the ask is dropped, and making him an admin later does not bring it up', () => {
    setRole('member')
    render(<Topbar />)
    act(() => { openNewPeriod(`${FREE}-04-01`, `${FREE}-12-31`) })
    expect(sheet()).toBeNull(); expect(peekNewWarAsk()).toBeNull()
    act(() => { setRole('admin') })
    expect(sheet()).toBeNull()
  })
  it('dates another period already holds are refused by the sheet as always — the ask grants nothing', () => {
    createWar('Q2', `${FREE}-04-01`, `${FREE}-06-30`)
    render(<Topbar />)
    act(() => { openNewPeriod(`${FREE}-04-01`, `${FREE}-12-31`) })
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'Clash' } })
    fireEvent.click(screen.getByTestId('war-create'))
    expect(screen.getByTestId('war-problem').textContent).toMatch(/already covered by Q2/)
    expect(sheet()).toBeTruthy()
  })
})
