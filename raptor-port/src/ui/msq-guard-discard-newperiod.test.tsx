// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-6c, PART (4) — THE CALENDAR'S "ADD A LEAVE PERIOD FOR …" AND "ADD A PERIOD FOR …" ASK LIKE EVERY
   OTHER PAGE CHANGE (chat 325, 8 Dec 26; the coordinator's addition to the G1-6c brief).

   His D3446 (8 Dec 26, "as recommended" to round four) approved card 156 part 1: the Calendar's "Add a leave period for …"
   opens the Leave War, a change of page, so with "Add a person" half typed behind the Calendar the question comes first —
   right at the button, "just above the button, there being no room below" (picture 05), naming only "Add a person". The
   holiday form itself stays open across pages, so it is neither named nor closed (his D3442 reading 8); with nothing else
   half typed there is no question and the Leave War's new period opens, the Calendar staying (picture 05b). Until now each
   such button carried the mark `asks: 'undrawn'` (the G1-3 brief's Revision 3 — quiet until drawn); the mark comes off
   both calls (the G1-3 roll-call's row 9).

   jsdom lays nothing out: here what each press raises and what each answer does. */
import { describe, it, expect, afterEach } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { CURPAGE } from '../state/view'
import { PEOPLE } from '../engine/people'
import { createWar } from '../leavewar/state/store'
import { peekNewWarAsk } from '../leavewar/ui/warask'
import { setDaysWin } from './pops'
import { discardStanding } from './discard'
import { $, tid, app, press, typeIn, doing, guardTeardown, openAddForm, goAdmin } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)
/* the new period asked for: the ask waiting, or already taken by the war's top row, its New-period sheet drawn */
const asked = () => !!peekNewWarAsk() || !!tid('war-sheet')
const bandit =() => Object.values(PEOPLE).some((p: any) => p && p.cs === 'Bandit')
/* (2031: a year nothing in the demo world reaches — holidayspanel.test.tsx's FREE; a first-quarter period made, so the
   year is covered in part and each run left out has its own button) */
const Y = 2031
async function coveredInPart() {
  await doing(() => { createWar('Q1', `${Y}-01-01`, `${Y}-03-31`) })
}
/** "Add a person" with two boxes typed on Admin → Users, the caret left in the initials */
async function addPersonTwo() {
  await goAdmin('Users')
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
/** the Calendar over the page, on its Holidays list of 2031 */
async function calendar() {
  await doing(() => setDaysWin(`${Y}-03-01`))
  expect(tid('win-days'), 'the premise: the Calendar up').not.toBeNull()
}
/** a holiday on a date no period covers, Save pressed: refused and kept waiting, its "Add a leave period for …" offered */
async function holidayWaiting() {
  await press(tid('hol-add'), '+ Add')
  await typeIn('[data-testid="hol-name"]', 'National Day')
  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
  const calAt = () => { const [m, y] = tid('holcal-title')!.querySelector('.dcal-my')!.textContent!.trim().split(/\s+/); return +y! * 12 + MONTHS.indexOf(m!.toLowerCase()) }
  for (let d = Y * 12 + 7 - calAt(); d !== 0; d += d > 0 ? -1 : 1) await press(tid(d > 0 ? 'holcal-next' : 'holcal-prev'), 'the calendar\'s arrow')
  await press(tid(`holcal-day-${Y}-08-09`), 'a day on its calendar')
  await press(tid(`holcal-day-${Y}-08-09`), 'the same day again')
  await press(tid('hol-save'), 'Save')
  expect(tid('hol-wait-period'), 'the premise: "Add a leave period for …" offered').not.toBeNull()
}

const BUTTONS: Array<{ what: string; ready: () => Promise<void>; at: () => HTMLElement | null }> = [
  { what: '"Add a period for …" on the year\'s list', ready: async () => {}, at: () => tid(`hol-new-period-${Y}-04-01`) },
  { what: '"Add a leave period for …" in the waiting holiday form', ready: holidayWaiting, at: () => tid('hol-wait-period') },
]

describe('G1-6c (4) — the Calendar\'s leave-period buttons ask like every other page change (his D3446, card 156 part 1; picture 05)', () => {
  for (const b of BUTTONS) {
    it(`${b.what}, "Add a person" typed under the Calendar: the card, hung from the button, naming only "Add a person"; nothing moves`, async () => {
      await app('hunter')
      await coveredInPart()
      await addPersonTwo()
      await calendar()
      await b.ready()
      const at = b.at()
      expect(at, `the premise: ${b.what} is drawn`).not.toBeNull()
      await press(at, b.what)
      expect(card(), 'the card').not.toBeNull()
      expect(cardSub(), 'only "Add a person" — the holiday form stays across pages, never named (D3442 reading 8)').toBe('Add a person')
      expect(discardStanding()?.at, 'hung from the button pressed').toBe(at)
      expect(CURPAGE, 'still Admin').toBe('admin')
      expect(asked(), 'no new period asked for yet').toBe(false)
    })
    it(`${b.what}: Keep editing — still Admin, "Add a person" as typed, no new period asked for`, async () => {
      await app('hunter')
      await coveredInPart()
      await addPersonTwo()
      await calendar()
      await b.ready()
      await press(b.at(), b.what)
      await press(tid('discard-stay'), 'Keep editing')
      expect(CURPAGE).toBe('admin')
      expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
      expect(asked()).toBe(false)
    })
    it(`${b.what}: Discard — the Leave War with its new period asked for, "Add a person" gone, nothing added; the Calendar stays`, async () => {
      await app('hunter')
      await coveredInPart()
      await addPersonTwo()
      await calendar()
      await b.ready()
      await press(b.at(), b.what)
      await press(tid('discard-go'), 'Discard')
      expect(CURPAGE).toBe('leavewar')
      expect(asked(), 'the war\'s own New-period sheet asked for').toBe(true)
      expect(addForm(), 'the form gone').toBeNull()
      expect(bandit(), 'nothing added').toBe(false)
      expect(tid('win-days'), 'the Calendar stays').not.toBeNull()
    })
  }
  it('pin (picture 05b): the waiting holiday form alone — no card; straight to the Leave War, the holiday form still open as typed', async () => {
    await app('hunter')
    await coveredInPart()
    await calendar()
    await holidayWaiting()
    await press(tid('hol-wait-period'), '"Add a leave period for …"')
    expect(card()).toBeNull()
    expect(CURPAGE).toBe('leavewar')
    expect(asked(), 'the war\'s own New-period sheet asked for').toBe(true)
    expect((tid('hol-name') as HTMLInputElement | null)?.value, 'the holiday form kept, as typed').toBe('National Day')
  })
})
