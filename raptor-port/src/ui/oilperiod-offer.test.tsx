// @vitest-environment jsdom
/* THE WAY OUT SITS BESIDE THE REASON — owner's ruling D19 (22 Sep 26):
   "Perhaps indicate that the leave war period doesn't exist, create it."
   The day naming the missing period is half an answer; the other half is the
   control that makes it, without sending the scheduler off to find the Leave
   War and work out what to build there. It lands with NOTHING OPEN for bidding
   (a new period is closed — D1177) and hands him over to open its dates,
   because opening dates for bidding is his act. */
import { beforeEach, afterEach, describe, expect, it } from 'vitest'
import { dayWarnHTML } from './html'
import { routeClick } from './interactions'
import { HOOKS } from '../engine/hooks'
import { validate, WARN } from '../engine/validate'
import { SCHED } from '../engine/publish'
import { initStore, setSession, notify } from '../state/store'
import * as view from '../state/view'
import { initStore as lwInitStore, getState, setRole } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'

const SAT = 5
let saved: any
let said: string[] = []
let host: HTMLDivElement

beforeEach(() => {
  initStore()
  lwInitStore(memoryBackend())
  setSession({ user: 'a', role: 'admin' } as any); notify()
  saved = { day: HOOKS.oilEarningDay, iso: HOOKS.oilDayISO, none: HOOKS.oilNoPeriod, toast: HOOKS.toast }
  HOOKS.oilEarningDay = (di: number) => di === SAT
  HOOKS.oilDayISO = (di: number) => (di === SAT ? '2028-02-12' : '')
  HOOKS.oilNoPeriod = (di: number) => (di === SAT ? '2028' : '')
  said = []
  HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
  SCHED.dayOK = {}; SCHED.sign = {}
  view.DWOPEN.add(SAT)
  validate()
  host = document.createElement('div')
  document.body.appendChild(host)
  host.addEventListener('click', e => routeClick(e as MouseEvent))
})
afterEach(() => {
  HOOKS.oilEarningDay = saved.day; HOOKS.oilDayISO = saved.iso
  HOOKS.oilNoPeriod = saved.none; HOOKS.toast = saved.toast
  view.DWOPEN.delete(SAT); host.remove(); validate()
})

const draw = () => { host.innerHTML = dayWarnHTML(SAT); return host }
const offer = () => host.querySelector('[data-mkperiod]') as HTMLButtonElement | null

describe('the day offers to create the leave war period it says is missing', () => {
  it('the offer is drawn, and it names the year', () => {
    draw()
    expect(WARN.byDay[SAT].warns.map((w: any) => w.code), 'the reason is there').toContain('OIL_NO_PERIOD')
    expect(offer(), 'and so is the way out').toBeTruthy()
    expect(offer()!.textContent).toContain('2028')
  })

  it('pressing it creates the period, with nothing open, and moves to the Leave War', () => {
    setRole('admin')
    draw()
    offer()!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    const w = getState().wars.find(x => x.period.start === '2028-01-01')
    expect(w, 'the period exists now').toBeTruthy()
    expect(w!.period.open, 'nothing open — opening its dates for bidding stays his act (D1177)').toEqual([])
    expect(view.CURPAGE, 'and he is taken there to open its dates').toBe('leavewar')
    /* M1's walk, A-F3: and the Leave War shows the period just made, not the one it was showing before */
    expect(getState().currentId, 'the new period is the one on screen').toBe(w!.period.id)
  })

  /* WITH BALANCES LEFT UP (the fresh Opus read of [LW-RETURN-KEEPS-SEARCH], F3, 11 Dec 26): since his D3606 a war left
     from Balances keeps Balances up, and the note's "Open its dates for bidding here" pointed at nothing on screen. The
     period just made is shown on the grid, where its "Open for bidding" is (interactions.ts showWarGrid) */
  it('with Balances left up, pressing it lands on the grid, where its dates are opened', async () => {
    const { lwPage, setBalancesUp } = await import('../leavewar/ui/lwnav')
    setRole('admin')
    setBalancesUp(true)
    draw()
    offer()!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(view.CURPAGE).toBe('leavewar')
    expect(lwPage(), 'the grid, not Balances').toBe('grid')
    setBalancesUp(false)
  })

  /* the words (owner D838, 14 Oct 26 — N31, N32: a fact, then what to do; each dash became a full stop) */
  it('it says the period is created; pressed again, that one already covers the year', () => {
    setRole('admin')
    draw()
    offer()!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(said).toEqual(['The 2028 Leave War period is created. Open its dates for bidding here.'])
    said = []
    draw()
    offer()!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(said).toEqual(['A leave war already covers part of 2028. Open the Leave War and extend it instead.'])
  })

  it('THE CONTROL — a member sees the reason but is offered no button', () => {
    setSession({ user: 'u', role: 'main' } as any); notify()
    draw()
    expect(host.textContent, 'he is still told why nothing can be credited').toContain('No Leave War period for 2028, so no OIL can be earned for this day.')
    expect(offer(), 'but creating one is not his to do').toBeNull()
  })

  it('THE OTHER CONTROL — no button on a day whose period exists', () => {
    HOOKS.oilNoPeriod = () => ''
    validate()
    draw()
    expect(offer()).toBeNull()
  })
})
