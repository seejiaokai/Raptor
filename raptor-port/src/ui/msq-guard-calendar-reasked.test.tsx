// @vitest-environment jsdom
/* THE CALENDAR ASKED FOR AGAIN AT ANOTHER MONTH KEEPS WHAT IS TYPED IN IT (chat 325, G1-6d part (b) — a fault a blind Fable
   reader found and the coordinator reproduced: D:/raptor-work/325/reads/fable-scratch/proof3-calendar-reopened.test.ts,
   turned into a project test here).

   His D3349: a form with two or more boxes filled or changed is never lost silently; D3364 Q-B2: a sheet read in always
   asks. With the Calendar open on one month, a press that asks for it at another month — "Calendar…" on the Inputs
   calendar's settings, on the SANS calendar's settings, on a SANS day (and the Leave War's own) — rebuilt the Calendar's
   body, because it was keyed by the date asked for (ui/DaysWindow.tsx): a holiday sheet read in, a half-typed "Add a
   holiday" or a changed "Every …" was gone, nothing asked. The fix, so nothing is lost and nothing asks (the
   coordinator's reading, put to him as a "say if you object" line): the body is keyed by the squadron alone, and a new
   date asked for moves the month shown to that month, touching neither the side form nor the Holidays list.

   The world: three squadrons (withThird); Hunter, 142's admin. Each press is the real control's. */
import { describe, it, expect, afterEach } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { setDaysWin, setInpSet, setSansSet } from './pops'
import { setCalMonth } from '../state/view'
import { formsAtRisk } from './guard'
import { $, tid, app, press, typeIn, doing, guardTeardown, openHolImport, SHOWN } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

const month = () => tid('days-month')?.textContent ?? null
const val = (sel: string) => ($(sel) as HTMLInputElement | null)?.value ?? null
const pressedOf = (t: string) => tid(t)?.getAttribute('aria-pressed') ?? null

/** "Calendar…" on the Inputs calendar's settings, its calendar on July 2026 (ui/InputsSettings.tsx openDays) */
async function viaInputsSettings() {
  await doing(() => { setCalMonth({ y: 2026, m: 7 }); setInpSet(true) })
  await press(tid('iset-days'), '"Calendar…" on Inputs calendar settings')
}
/** "Calendar…" on the SANS calendar's settings, its calendar on July 2026 (ui/SansSettings.tsx openDays) */
async function viaSansSettings() {
  await doing(() => { setCalMonth({ y: 2026, m: 7 }); setSansSet(true) })
  await press(tid('sset-days'), '"Calendar…" on SANS calendar settings')
}
/** "Calendar…" on a SANS day, the 15th of July 2026 (ui/SansDay.tsx) */
async function viaSansDay() {
  await SHOWN.sansday!.open()
  await press(tid('sd-days'), '"Calendar…" on a SANS day')
}

describe('G1-6d (b) — the Calendar asked for at another month: nothing typed in it lost, nothing asked, the month moved', () => {
  it('a holiday sheet read in, then "Calendar…" on Inputs calendar settings: the sheet kept, the month moved (the reader\'s proof)', async () => {
    await app('hunter')
    await openHolImport()
    expect(month(), 'the premise: the Calendar on May').toBe('May 2026')
    expect(tid('hol-preview'), 'the premise: the sheet read in').not.toBeNull()
    expect(formsAtRisk().map(f => f.row.id), 'the premise: it asks, always (D3364 Q-B2)').toContain('holimport')
    await viaInputsSettings()
    expect(tid('discard-card'), 'nothing asked: nothing is lost').toBeNull()
    expect(tid('hol-preview'), 'the sheet still read in').not.toBeNull()
    expect(month(), 'the month asked for').toBe('July 2026')
    expect(tid('hol-year')?.textContent, 'the Holidays list left on its year').toBe('2026')
  })
  it('"Add a holiday" half typed, then "Calendar…" on SANS calendar settings: the form kept as typed, the month moved', async () => {
    await app('hunter')
    await doing(() => setDaysWin('2026-05-01'))
    await press(tid('hol-add'), '+ Add')
    await typeIn('[data-testid="hol-name"]', 'Founders')
    await typeIn('[data-testid="hol-short"]', 'FDY')
    expect(formsAtRisk().map(f => f.row.id), 'the premise: two boxes typed').toContain('holiday')
    await viaSansSettings()
    expect(tid('discard-card'), 'nothing asked').toBeNull()
    expect([val('[data-testid="hol-name"]'), val('[data-testid="hol-short"]')], 'the holiday form as typed').toEqual(['Founders', 'FDY'])
    expect(month(), 'the month asked for').toBe('July 2026')
  })
  it('"Every Friday" changed, then "Calendar…" on a SANS day: Every Friday kept as changed, the month moved', async () => {
    await app('hunter')
    await doing(() => setDaysWin('2026-05-01'))
    await press(tid('days-wd-4'), 'Friday\'s heading')
    await press(tid('every-cls-day'), 'Day')
    await press(tid('every-until-date'), 'A date')
    expect(formsAtRisk().map(f => f.row.id), 'the premise: two boxes changed').toContain('everywd')
    await viaSansDay()
    expect(tid('discard-card'), 'nothing asked').toBeNull()
    expect(tid('win-every')?.textContent ?? '', 'Every Friday still up').toContain('Friday')
    expect([pressedOf('every-cls-day'), pressedOf('every-until-date')], 'as changed').toEqual(['true', 'true'])
    expect(month(), 'the month asked for').toBe('July 2026')
  })
  it('an unchanged Calendar still jumps to the month asked for (each of the three doors)', async () => {
    for (const via of [viaInputsSettings, viaSansSettings, viaSansDay]) {
      await app('hunter')
      await doing(() => setDaysWin('2026-03-01'))
      expect(month(), 'the premise: the Calendar on March').toBe('March 2026')
      await via()
      expect(month(), `the month asked for (${via.name})`).toBe('July 2026')
      expect(tid('discard-card')).toBeNull()
      await guardTeardown()
    }
  })
})
