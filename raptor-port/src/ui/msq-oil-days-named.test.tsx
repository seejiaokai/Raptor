// @vitest-environment jsdom
/* EVERY DAY AN OIL QUESTION IS ABOUT IS NAMED (owner D4357, 22 Dec 26 — "2A"). With Thursday and Friday unanswered and
   Saturday answered, the input's window named Thursday alone and the question said only "This input covers 3 non-working
   days". The words are said by one body (ui/oildaywords.ts, its own test for every shape); here, the places they stand. */
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tap, tid } from '../test-support/msq-guard-testkit'
import { INPUTS } from '../engine/inputs'
import { NOTICES } from '../state/notices'
import { setCalMonth, setInpView, setPage } from '../state/view'
import { holidayAdd } from '../leavewar/state/store'
import { commitInput, draftOf } from './inputedit'
import { setInpEdit, setOilList } from './pops'

withThird()
afterEach(guardTeardown)
const HEX = 'rocky', CINDER = 'ammo'
const day = (n: number) => `2026-07-${String(n).padStart(2, '0')}`
const row = () => INPUTS[0] as any
/* Thu 16 and Fri 17 Jul are a holiday, so 16 to 19 are four non-working days in a row */
async function world(from: number, to: number, oil: Record<string, number>, people = [HEX]) {
  await app('saber')
  await doing(() => {
    INPUTS.length = 0
    expect(holidayAdd({ kind: 'ph', name: 'Off', from: day(16), to: day(17) }).ok).toBe(true)
    setOilList(null); NOTICES.splice(0); setPage('inputs'); setInpView('table')
    expect(commitInput(null, draftOf({ person: people[0], type: 'Duty', title: 'Trip', date: 'Jul ' + from, endDate: 'Jul ' + to, yr: 2026, allday: true, remarks: '' }), people, Object.keys(oil).length ? { oil } : undefined)).toBe(true)
  })
}
const open = () => doing(() => setInpEdit(row()))
const line = () => tid('oil-unanswered')?.querySelector('.inped-oilsum')?.textContent ?? null
const lines = () => [...document.querySelectorAll('#inpEditPop .inped-oilsum')].map(x => x.textContent)
const head = () => $('[data-testid="oilconf"] .upconf-h')?.textContent ?? null

describe('the window’s line, its question and the List’s "OIL?" name the same days', () => {
  it.each([
    ['two', 16, 18, { [day(18)]: 1 }, '16 and 17 Jul', 'This asks about Thu 16 and Fri 17 Jul (weekend / PH)'],
    ['three in a row', 16, 19, { [day(16)]: 0 }, '17 to 19 Jul', 'This asks about Fri 17 to Sun 19 Jul (weekend / PH)'],
    ['two, Saturday between them answered', 17, 19, { [day(18)]: 1 }, '17 and 19 Jul', 'This asks about Fri 17 and Sun 19 Jul (weekend / PH)'],
    ['more than three, not in a row', 16, 26, { [day(18)]: 1 }, '5 of 6 non-working days', 'This asks about 5 of 6 non-working days (weekend / PH)'],
    ['every one of them', 16, 19, {}, '16 to 19 Jul', 'This input covers 4 non-working days (weekend / PH)'],
    ['…too many to name', 16, 26, {}, 'all 6 non-working days', 'This input covers 6 non-working days (weekend / PH)'],
  ])('%s', async (_why, from, to, oil, words, question) => {
    await world(from as number, to as number, oil as Record<string, number>)
    const tag = $('[data-oilask]')!
    expect([tag.title, tag.getAttribute('aria-label')]).toEqual([`Nobody has answered the OIL question for ${words} — tap to answer it`, `Answer the OIL question for ${words}`])
    await press(tag)
    expect(head()).toBe(question)
    await press(tid('oilconf-cancel'))
    await open()
    expect(line()).toBe(`Not answered yet: ${words}`)
    await press(tid('oil-answer'))
    expect(head()).toBe(question)
  })
  it('one day of several: today’s one-day sentence, and the colon', async () => {
    await world(18, 19, { [day(18)]: 1 })
    await open()
    expect(line()).toBe('Not answered yet: 19 Jul')
    await press(tid('oil-answer'))
    expect([head(), tid('oilconf-ask')?.textContent?.includes('This input falls on Sun 19 Jul, a non-working day (weekend/PH)')]).toEqual([null, true])
  })
  it('an input of several people: the same words on its "OIL?"', async () => {
    await world(16, 18, { [day(18)]: 1 }, [HEX, CINDER])
    expect($('[data-oilask]')?.title).toBe('Nobody has answered the OIL question for 16 and 17 Jul — tap to answer it')
  })
  it('the card of a day opened on the calendar: every unanswered day, not the first alone', async () => {
    await world(16, 18, { [day(18)]: 1 })
    await doing(() => { setInpView('cal'); setCalMonth({ y: 2026, m: 7 }) })
    await tap($(`[data-icday="${day(16)}"]`), 'Thu 16 Jul')
    expect(tid('idy-oil')?.title).toBe('Nobody has answered the OIL question for 16 and 17 Jul')
  })
})
describe('the answered line beside unanswered days', () => {
  it('Saturday No, two days open: only the No is counted as one; every day No, today’s words', async () => {
    await world(16, 18, { [day(18)]: 0 })
    await open()
    expect(lines()).toEqual(['no OIL on 1 of 3 non-working days', 'Not answered yet: 16 and 17 Jul'])
    await press(tid('oil-answer')); await press(tid('oil-none')); await press(tid('oilconf-save'))
    await open()
    expect(lines()).toEqual(['no OIL on its 3 non-working days'])
  })
  it('Saturday Yes: today’s words', async () => {
    await world(16, 18, { [day(18)]: 1 })
    await open()
    expect(lines()).toEqual(['credited on 1 of 3 non-working days', 'Not answered yet: 16 and 17 Jul'])
  })
})
