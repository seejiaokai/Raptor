// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-6c, PART (2) — ANOTHER FORM OF THE CALENDAR TAKING THE PLACE OF A HALF-TYPED ONE ASKS FIRST (chat
   325, 8 Dec 26; the brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-6-brief.md, Revision 3; the coordinator's G1-6c
   brief, part 2).

   His D3446, card 157 A: "Another form of the Calendar taking the place of a half-typed 'Add a holiday' asks 'Discard what
   you typed?' first, as at every other press: a weekday's heading, '+ Add' again or a holiday in the list; Keep editing keeps
   the holiday form, Discard opens the new one; one box filled opens quietly." The card right under what was pressed, its
   grey line "Add a holiday" (picture 06 of round four: under Friday's heading); "the same for the Calendar's other forms
   swapped the same way (another weekday's heading with 'Every Friday' changed)". The People & accounts page states it for
   every Calendar form: "another Calendar form taking a half-typed one's place" (D3413, D3446).

   The Calendar shows ONE side form at a time (ui/DaysWindow.tsx `side`): a weekday's "Every …" or the holiday form. Each
   press that would put another in its place — or a fresh one of the same kind (another "+ Add", another holiday in the
   list) — asks first when the one up holds two or more boxes changed (his D3349). The card hangs from the control pressed
   (his D1626, D3613 122 B), through the one helper (ui/discard.ts askDiscard).

   jsdom lays nothing out: here what each press raises and what each answer does; the browser file proves the card under
   the heading pressed and that the middle of Keep editing is that button. */
import { describe, it, expect, afterEach } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { commandStream } from '../command'
import { setDaysWin } from './pops'
import { discardStanding } from './discard'
import { frontWin } from './floatwin'
import { $, tid, app, press, settle, typeIn, doing, guardTeardown } from '../test-support/msq-guard-testkit'
import { storedAnywhere } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

const card = () => tid('discard-card')
const cards = () => document.querySelectorAll('[data-testid="discard-card"]').length
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const steps = () => commandStream().length
const val = (sel: string) => ($(sel) as HTMLInputElement | null)?.value ?? null
const everyTitle = () => tid('win-every')?.textContent ?? ''

async function calendar() {
  await app('hunter')
  await doing(() => setDaysWin('2026-07-01'))
}
/** "Add a holiday" with two boxes typed: its name, and a short form of its own (the empty box already shows the name's
 *  suggestion, "FOU", so typing that changes nothing) */
async function holidayTwo() {
  await calendar()
  await press(tid('hol-add'), '+ Add')
  await typeIn('[data-testid="hol-name"]', 'Founders')
  await typeIn('[data-testid="hol-short"]', 'FDY')
}
async function holidayOne() {
  await calendar()
  await press(tid('hol-add'), '+ Add')
  await typeIn('[data-testid="hol-name"]', 'Founders')
}
/** "Every Friday" with two boxes changed: its class and its end */
async function fridayTwo() {
  await calendar()
  await press(tid('days-wd-4'), 'Friday\'s heading')
  expect(everyTitle(), 'the premise: Every Friday').toContain('Friday')
  await press(tid('every-cls-day'), 'Day')
  await press(tid('every-until-date'), 'A date')
}
const holidayLine = () => $('[data-testid="hol-list"] .hol-line') as HTMLElement | null

describe('G1-6c (2) — a half-typed "Add a holiday", then another Calendar form in its place: asked first (his D3446, card 157 A)', () => {
  const PRESSES: Array<{ what: string; at: () => HTMLElement | null }> = [
    { what: 'a weekday\'s heading (Friday — picture 06)', at: () => tid('days-wd-4') },
    { what: '"+ Add" again', at: () => tid('hol-add') },
    { what: 'a holiday in the list', at: holidayLine },
  ]
  for (const p of PRESSES) {
    it(`${p.what}: the card, hung from what was pressed, naming "Add a holiday"; the holiday form still as typed`, async () => {
      await holidayTwo()
      const at = p.at()
      expect(at, `the premise: ${p.what} is drawn`).not.toBeNull()
      await press(at, p.what)
      expect(card(), 'the card').not.toBeNull()
      expect(cards(), 'one card').toBe(1)
      expect(cardSub(), 'the grey line').toBe('Add a holiday')
      expect(discardStanding()?.at, 'hung from the control pressed (his D1626)').toBe(at)
      expect(val('[data-testid="hol-name"]'), 'the holiday form as typed').toBe('Founders')
      expect(val('[data-testid="hol-short"]')).toBe('FDY')
      expect(tid('win-every'), 'no Every form opened under the card').toBeNull()
    })
    it(`${p.what}: Keep editing — the holiday form kept as typed, the new form not opened, nothing stored`, async () => {
      await holidayTwo()
      const before = steps()
      await press(p.at(), p.what)
      await press(tid('discard-stay'), 'Keep editing')
      expect(card(), 'the card gone').toBeNull()
      expect(val('[data-testid="hol-name"]'), 'as typed').toBe('Founders')
      expect(val('[data-testid="hol-short"]')).toBe('FDY')
      expect(tid('win-every'), 'Every Friday not opened').toBeNull()
      expect(frontWin(), 'the holiday form brought back in front of the Calendar the press raised (142 A: back into view)').toBe('holiday')
      expect(steps(), 'nothing stored').toBe(before)
      expect(storedAnywhere('Founders')).toEqual([])
    })
  }
  it('Discard at a weekday\'s heading: "Every Friday" opens, the holiday form and its typing gone, nothing stored', async () => {
    await holidayTwo()
    await press(tid('days-wd-4'), 'Friday\'s heading')
    await press(tid('discard-go'), 'Discard')
    expect(tid('win-holiday'), 'the holiday form gone').toBeNull()
    expect(everyTitle(), 'Every Friday open').toContain('Friday')
    expect(storedAnywhere('Founders')).toEqual([])
  })
  it('Discard at "+ Add" again: a fresh, empty "Add a holiday"', async () => {
    await holidayTwo()
    await press(tid('hol-add'), '+ Add')
    await press(tid('discard-go'), 'Discard')
    expect(tid('win-holiday'), 'a holiday form up').not.toBeNull()
    expect(val('[data-testid="hol-name"]'), 'empty').toBe('')
    expect(storedAnywhere('Founders')).toEqual([])
  })
  it('Discard at a holiday in the list: that holiday\'s own form opens', async () => {
    await holidayTwo()
    const line = holidayLine()!
    const name = line.querySelector('.hol-name')?.textContent ?? ''
    await press(line, 'a holiday in the list')
    await press(tid('discard-go'), 'Discard')
    expect(tid('win-holiday'), 'a holiday form up').not.toBeNull()
    expect(val('[data-testid="hol-name"]'), 'that holiday\'s own').toBe(name)
    expect(storedAnywhere('Founders')).toEqual([])
  })
})

describe('G1-6c (2) — "Every Friday" changed in two boxes, then another Calendar form in its place: asked first (his D3446)', () => {
  it('…the question taken away unanswered (a second one, a sign-out): the Calendar he pressed stays in front, no form is brought over it', async () => {
    await fridayTwo()
    await press(tid('days-wd-0'))
    expect(cardSub(), 'the premise').toBe('Every Friday')
    await doing(() => { discardStanding()?.answer(false) })
    expect([card(), frontWin()]).toEqual([null, 'days'])
  })
  it('another weekday\'s heading (Monday): the card from Monday\'s heading, naming "Every Friday"; Keep editing — Every Friday as picked', async () => {
    await fridayTwo()
    const mon = tid('days-wd-0')
    await press(mon, 'Monday\'s heading')
    expect(cardSub()).toBe('Every Friday')
    expect(discardStanding()?.at).toBe(mon)
    await press(tid('discard-stay'), 'Keep editing')
    expect(everyTitle(), 'still Every Friday').toContain('Friday')
    expect(frontWin(), 'Every Friday brought back in front').toBe('everywd')
    expect(tid('every-cls-day')?.getAttribute('aria-pressed'), 'as picked').toBe('true')
    expect(tid('every-until-date')?.getAttribute('aria-pressed'), 'as picked').toBe('true')
  })
  it('…Discard: Every Monday opens, fresh', async () => {
    await fridayTwo()
    await press(tid('days-wd-0'), 'Monday\'s heading')
    await press(tid('discard-go'), 'Discard')
    expect(everyTitle(), 'Every Monday').toContain('Monday')
    expect(tid('every-until-date')?.getAttribute('aria-pressed'), 'fresh').not.toBe('true')
  })
  it('"+ Add" (the holiday form in its place — the page\'s "another Calendar form taking a half-typed one\'s place"): the card naming "Every Friday"; Discard — "Add a holiday" opens', async () => {
    await fridayTwo()
    await press(tid('hol-add'), '+ Add')
    expect(cardSub()).toBe('Every Friday')
    expect(tid('win-holiday'), 'not opened under the card').toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(tid('win-every'), 'Every Friday gone').toBeNull()
    expect(tid('win-holiday'), 'the holiday form open').not.toBeNull()
  })
})

describe('G1-6c (2) — the pins: one box, the same form pressed again, nothing half typed', () => {
  it('pin: one box of the holiday form filled, a weekday\'s heading — opens quietly, as today', async () => {
    await holidayOne()
    await press(tid('days-wd-4'), 'Friday\'s heading')
    expect(card()).toBeNull()
    expect(tid('win-holiday')).toBeNull()
    expect(everyTitle()).toContain('Friday')
  })
  it('pin: one box of the holiday form filled, "+ Add" again — a fresh form, quietly', async () => {
    await holidayOne()
    await press(tid('hol-add'), '+ Add')
    expect(card()).toBeNull()
    expect(val('[data-testid="hol-name"]')).toBe('')
  })
  it('pin: "Every Friday" changed in two boxes, Friday\'s heading again — the same form stays as picked, nothing asked', async () => {
    await fridayTwo()
    await press(tid('days-wd-4'), 'Friday\'s heading again')
    await settle()
    expect(card()).toBeNull()
    expect(tid('every-cls-day')?.getAttribute('aria-pressed'), 'as picked').toBe('true')
    expect(tid('every-until-date')?.getAttribute('aria-pressed')).toBe('true')
  })
  it('pin: nothing half typed — a weekday\'s heading opens its form at once', async () => {
    await calendar()
    await press(tid('days-wd-4'), 'Friday\'s heading')
    expect(card()).toBeNull()
    expect(everyTitle()).toContain('Friday')
  })
})
