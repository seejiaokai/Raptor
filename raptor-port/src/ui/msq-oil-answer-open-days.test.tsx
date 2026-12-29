// @vitest-environment jsdom
/* THE DAYS NOBODY HAS ANSWERED CAN BE ANSWERED ALONE (owner D4356, 22 Dec 26 — "1A with 1 button"). An input with Saturday
   answered and Sunday not had one button in its window, "Change…", which asks about both; and the desktop List showed
   "OIL" alone, with no sign that a day was still open. Now the window has "Answer…" beside the open days, asking those
   alone, "Change…" staying for every day; and a List row has one OIL button at most: "OIL?" while any day is unanswered,
   "OIL" once every day is answered. */
import { afterEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { isScheduler } from '../engine/people'
import { resetSched, signRoleOk } from '../engine/publish'
import { updatePersonField } from '../state/quals-write'
import { afterSchedMutate, setInpView, setPage } from '../state/view'
import { commitInput, draftOf } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'
import { writeSign } from './oilsign'

withThird()
afterEach(guardTeardown)
const HEX = 'rocky', CINDER = 'ammo', SAT = '2026-07-18', SUN = '2026-07-19'
const row = () => INPUTS[0] as any
const file = (people: string[], oil?: Record<string, number>, to = 19) =>
  expect(commitInput(null, draftOf({ person: people[0], type: 'Duty', title: 'Trip', date: 'Jul 18', ...(to > 18 ? { endDate: 'Jul ' + to } : {}), yr: 2026, allday: true, remarks: '' }), people, oil ? { oil } : undefined)).toBe(true)
const asked = () => tid('oilconf')?.textContent ?? null

describe.each([['the Inputs page', 'inputs'], ['the schedule', 'editsched']])('the input’s window, opened from %s', (_l, page) => {
  async function open(people: string[], oil?: Record<string, number>, first?: () => void) {
    await app('saber')
    await doing(() => { INPUTS.length = 0; setPage(page); file(people, oil); first?.() })
    await doing(() => setInpEdit(row()))
  }
  it.each([['one man’s', [HEX], 'yes'], ['of two people', [HEX, CINDER], 'no']] as const)('%s: "Answer…" asks Sunday alone, and Saturday’s answer stands', async (_who, people, how) => {
    await open([...people], { [SAT]: how === 'yes' ? 0 : 1 })
    await press(tid('oil-answer'), '"Answer…"')
    expect(asked()).toContain('falls on Sun 19 Jul')
    await press(tid('oil-' + how)); await press(tid('oilconf-save'))
    expect([INPEDIT, row().oil]).toEqual([null, how === 'yes' ? { [SAT]: 0, [SUN]: 1 } : { [SAT]: 1, [SUN]: 0 }])
  })
  it('"Change…" stays beside the answered line and asks about every day; it looks as "Answer…" does', async () => {
    await open([HEX], { [SAT]: 1 })
    expect(tid('oil-answer')?.className).toBe(tid('oil-revise')?.className)
    await press(tid('oil-revise'), '"Change…"')
    expect(asked()).toContain('This input covers 2 non-working days')
    await press(tid('oil-none')); await press(tid('oilconf-save'))
    expect(row().oil).toEqual({ [SAT]: 0, [SUN]: 0 })
  })
  it('every day answered: "Change…" alone; none answered: "Answer…" alone', async () => {
    await open([HEX], { [SAT]: 1, [SUN]: 0 })
    expect([!!tid('oil-revise'), !!tid('oil-answer')]).toEqual([true, false])
    await doing(() => setInpEdit(null))
    await doing(() => { INPUTS.length = 0; file([HEX]) })
    await doing(() => setInpEdit(row()))
    expect([!!tid('oil-revise'), !!tid('oil-answer')]).toEqual([false, true])
  })
  it('the name signed over Saturday stays', async () => {
    await open([PID.saber], { [SAT]: 1 }, () => {
      if (!isScheduler(PID.saber)) expect(updatePersonField(PID.saber, { tick: 'sched' })).toBeNull()
      resetSched()
      Object.assign(DAYS[5], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
      afterSchedMutate()
      writeSign(5, 'sked', PID.saber)
    })
    expect(signRoleOk(5, 'sked'), 'the premise: Saturday is signed over its Yes').toBe(true)
    await press(tid('oil-answer')); await press(tid('oil-no')); await press(tid('oilconf-save'))
    expect([row().oil, signRoleOk(5, 'sked')]).toEqual([{ [SAT]: 1, [SUN]: 0 }, true])
  })
})
it('a reader who may not change the input has neither button', async () => {
  await app('ranger')
  await doing(() => { INPUTS.length = 0; setPage('inputs'); file([PID.ranger], { [SAT]: 1 }); row().people = [{ p: HEX, by: HEX }]; row().by = HEX })
  await doing(() => setInpEdit(row()))
  expect(tid('oil-unanswered')).not.toBeNull()
  expect([tid('oil-revise'), tid('oil-answer')]).toEqual([null, null])
})

describe('the desktop List’s row', () => {
  const tags = () => [...document.querySelectorAll('.inact .roil')].map(b => b.textContent)
  async function list(people: string[], oil?: Record<string, number>, who: 'saber' | 'ranger' = 'saber') {
    await app(who)
    await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); file(people, oil) })
  }
  it('one man’s, Sunday unanswered: "OIL?" alone, asking Sunday alone; then "OIL" alone, asking about both days', async () => {
    await list([HEX], { [SAT]: 1 })
    expect(tags()).toEqual(['OIL?'])
    await press($('[data-oilask]'))
    expect(asked()).toContain('falls on Sun 19 Jul')
    await press(tid('oil-no')); await press(tid('oilconf-save'))
    expect([row().oil, tags()]).toEqual([{ [SAT]: 1, [SUN]: 0 }, ['OIL']])
    await press($('[data-oilrev]'))
    expect(asked()).toContain('This input covers 2 non-working days')
  })
  it('of two people: "OIL?" while a day is unanswered, nothing after (as built)', async () => {
    await list([HEX, CINDER], { [SAT]: 1 })
    expect(tags()).toEqual(['OIL?'])
    await press($('[data-oilask]')); await press(tid('oil-yes')); await press(tid('oilconf-save'))
    expect([row().oil, tags()]).toEqual([{ [SAT]: 1, [SUN]: 1 }, []])
  })
  it('a member: his own, and a shared one he is named in and did not file (D4760)', async () => {
    await list([PID.ranger], { [SAT]: 0 }, 'ranger')
    expect(tags()).toEqual(['OIL?'])
    await doing(() => { row().people = [{ p: HEX, by: HEX }, { p: PID.ranger, by: HEX }]; row().by = HEX })
    expect(tags()).toEqual(['OIL?'])
  })
})
