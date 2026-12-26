// @vitest-environment jsdom
/* THE BELL PRESSED OVER A WINDOW ASKS THAT INPUT'S QUESTION, OF WHAT THE WINDOW HOLDS (the four readers of 22 Dec 26 — the
   security read's F1 and F3, the Opus seat's 2; D769: the bell goes to the question; D762).
   · Another input's window, its words unsaved: for the one paint before "Unsaved changes" the window read the other input's
     hand-off as its own. It asked about the input on screen, and its answer overwrote that input's Yes.
   · The input's own window, its hours changed: the bell asked its own day alone, and the answer saved the hours too, so a
     Yes the new hours had made stale went without a word (the 28 Aug 26 rule: a changed amount is asked again).
   Who says "confirm your OIL" is the window, as the question opens: never for one that does not. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { PID, signInAs, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { NOTICES } from '../state/notices'
import { rawEnter } from '../test-support/raw-entry'
import { setPage } from '../state/view'
import { fileStraight, holidayAdd } from '../leavewar/state/store'
import { askOilIfPending, commitInput, draftOf } from './inputedit'
import { INPEDIT, OILASK, setInpEdit, setOilAsk, setOilList } from './pops'

withThird()
afterEach(guardTeardown)
const FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19'
const SAID = 'Weekend/PH work — confirm your OIL'
const by = (t: string) => INPUTS.find((r: any) => r.title === t) as any
const asked = () => tid('oilconf')?.textContent ?? null
const bell = () => press($('#notifyBell'), 'the bell')
let said: string[] = []
const words = () => said.filter(x => x.includes(SAID)).length
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
const file = (title: string, from: number, to = from, oil?: Record<string, number>, x: any = {}, man: string = PID.saber) =>
  expect(commitInput(null, draftOf({ person: man, type: 'Duty', title, date: 'Jul ' + from, ...(to > from ? { endDate: 'Jul ' + to } : {}), yr: 2026, allday: true, remarks: '', ...x }), [man], oil ? { oil } : undefined)).toBe(true)
const clear = () => { INPUTS.length = 0; NOTICES.splice(0) }
async function page(make: () => void) {
  await app('saber')
  await doing(() => { clear(); make() })
  await press($('#topnav a[data-page="inputs"]'))
}
const answer = async (how: 'yes' | 'no') => { await press(tid(`oil-${how}`) ?? tid(how === 'yes' ? 'oil-all' : 'oil-none')); await press(tid('oilconf-save')) }

describe('B’s bell over A’s window, a word typed in it', () => {
  async function over(bDay: number, man: string = PID.saber) {
    await page(() => { file('AAA', 18, 18, { [SAT]: 1 }, {}, man); file('BBB', bDay) })
    await doing(() => setInpEdit(by('AAA')))
    await typeIn('#inpEditRmk', 'Bring keys')
    await bell()
    expect(asked(), 'nothing is asked over A').toBeNull()
    expect(tid('inped-swap-go'), 'the question about what he typed').toBeTruthy()
    expect([INPEDIT?.title, words()]).toEqual(['AAA', 0])
  }
  it.each([['his own', PID.saber], ['Ranger’s', PID.ranger]])('A %s, both on the Saturday: "Discard and open" asks B, and A keeps its Yes', async (_l, man) => {
    await over(18, man)
    await press(tid('inped-swap-go'))
    expect(INPEDIT?.title).toBe('BBB')
    expect(asked()).toContain('BBB')
    expect(words()).toBe(1)
    await answer('no')
    expect([by('AAA').oil, by('AAA').remarks, by('BBB').oil]).toEqual([{ [SAT]: 1 }, '', { [SAT]: 0 }])
  })
  it('B on the Sunday: the same', async () => {
    await over(19)
    await press(tid('inped-swap-go'))
    expect(asked()).toContain('Sun 19 Jul')
    expect(words()).toBe(1)
  })
  it('"Keep editing", then B opened by hand: nothing is asked, and nothing was waiting', async () => {
    await over(18)
    await press(tid('inped-swap-stay'))
    expect([INPEDIT?.title, OILASK, ($('#inpEditRmk') as HTMLInputElement).value]).toEqual(['AAA', null, 'Bring keys'])
    await press($('#inpEditSave'))
    await doing(() => setInpEdit(by('BBB')))
    expect([INPEDIT?.title, asked(), words()]).toEqual(['BBB', null, 0])
    expect([by('AAA').oil, by('AAA').remarks]).toEqual([{ [SAT]: 1 }, 'Bring keys'])
  })
})

describe('over the input’s own window, something in it changed: every day the save would leave open is asked', () => {
  const own = (x: any = {}, oil: Record<string, number> = { [SAT]: 1 }) => page(() => file('Job', 18, 19, oil, x)).then(() => doing(() => setInpEdit(by('Job'))))
  it('the hours: the Yes they made stale is asked again with the open day, and both are saved', async () => {
    await own({ allday: false, s: 480, e: 600 }, { [SAT]: 0.5 })
    await press($('#inpEditAllday'))
    await bell()
    expect(asked()).toContain('covers 2 non-working days')
    expect(words()).toBe(1)
    await answer('yes')
    expect([by('Job').allday, by('Job').oil]).toEqual([true, { [SAT]: 1, [SUN]: 1 }])
  })
  it('the dates: the new ones', async () => {
    await own()
    await press($('#inpEdCal [data-iso="2026-07-25"]'))
    await press($('#inpEdCal [data-iso="2026-07-26"]'))
    await bell()
    expect(asked()).toContain('covers 2 non-working days')
    await answer('yes')
    expect([by('Job').date, by('Job').endDate, by('Job').oil]).toEqual(['Jul 25', 'Jul 26', { [SAT]: 1, '2026-07-25': 1, '2026-07-26': 1 }])
  })
  it('the person: the new man, for both days', async () => {
    await own()
    await act(async () => { fireEvent.change($('#inpEditPerson')!, { target: { value: 'rocky' } }) })
    await bell()
    expect(asked()).toContain('covers 2 non-working days')
    await answer('no')
    expect([idsOf(by('Job')), by('Job').oil]).toEqual([['rocky'], { [SAT]: 0, [SUN]: 0 }])
  })
  it('the kind, to one that asks nothing: nothing is asked, nothing said, nothing waits', async () => {
    await own()
    await act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: 'Personal' } }) })
    await bell()
    expect([asked(), words(), OILASK]).toEqual([null, 0, null])
  })
})

/* …AND WITH NOTHING CHANGED THE QUESTION IS THE SAME WHETHER ITS WINDOW WAS OPEN OR NOT: the bell's own days, never those a
   holiday's line already holds (D782) */
describe('a duty over a holiday Friday and its Saturday: Friday is the holiday’s own list', () => {
  const start = async (openFirst: boolean) => {
    await page(() => { file('Job', 17, 18); expect(holidayAdd({ kind: 'ph', name: 'Trip', from: FRI, to: FRI }).ok).toBe(true) })
    await doing(() => { setOilList(null); if (openFirst) setInpEdit(by('Job')) })
    said = []
  }
  it.each([['shut', false], ['open, untouched', true]])('its window %s: Saturday alone', async (_l, open) => {
    await start(open)
    await bell()
    expect(asked()).toContain('Sat 18 Jul')
    expect(asked()).not.toContain('non-working days')
    expect(words()).toBe(1)
    await answer('yes')
    expect(by('Job').oil).toEqual({ [SAT]: 1 })
  })
  it('its window open with a remark typed: both open days, before the remark is saved with the answer', async () => {
    await start(true)
    await typeIn('#inpEditRmk', 'Bring keys')
    await bell()
    expect(asked()).toContain('covers 2 non-working days')
    await answer('yes')
    expect([by('Job').oil, by('Job').remarks]).toEqual([{ [FRI]: 1, [SAT]: 1 }, 'Bring keys'])
  })
})

describe('what else raises the question', () => {
  it('a course filed from the Leave War asks it, and the bell’s words are not said', async () => {
    await app('saber')
    await doing(() => { clear(); setPage('leavewar') })
    said = []
    await doing(() => { fileStraight([{ personId: PID.ranger, date: SAT }], 'CSE') })
    expect(asked()).toContain('Sat 18 Jul')
    expect(words()).toBe(0)
  })
  /* the question raised from the input's row on the schedule shuts the window it opened, on Back too — never one he had open */
  it.each([['no window up: Back shuts the one it opened', false], ['its window already open: Back leaves it', true]])('from the schedule’s row, %s', async (_l, open) => {
    await page(() => file('Job', 18))
    if (open) await doing(() => setInpEdit(by('Job')))
    await doing(() => { expect(askOilIfPending(by('Job'), true)).toBe(true) })
    expect(asked()).toContain('Sat 18 Jul')
    await press(tid('oilconf-cancel'))
    expect([asked(), !!INPEDIT, words()]).toEqual([null, open, 0])
  })
  /* (a pick is refused while a window is open since D2403, so the hold is made by the raw entry — ui/msq-night-held-input.test.tsx) */
  it('a window held over a pick takes nothing up, now or once it is given back', async () => {
    await page(() => file('Job', 18))
    await doing(() => setInpEdit(by('Job')))
    await doing(() => rawEnter('u149'))
    expect(tid('inped-moveband'), 'held').not.toBeNull()
    await doing(() => setOilAsk(by('Job').iid, false, [SAT]))
    expect.soft([asked(), OILASK]).toEqual([null, null])
    await doing(() => rawEnter('u142'))
    expect([tid('inped-moveband'), asked(), words()]).toEqual([null, null, 0])
  })
  it('a man who may only read the input is asked nothing over it', async () => {
    await app('ranger')
    await doing(() => { clear(); signInAs('saber'); file('Job', 18); signInAs('ranger') })
    await doing(() => { setPage('inputs'); setInpEdit(by('Job')) })
    expect($('.inped-body')?.hasAttribute('inert'), 'read only').toBe(true)
    await doing(() => setOilAsk(by('Job').iid, false, [SAT]))
    expect([asked(), OILASK, words()]).toEqual([null, null, 0])
  })
})

/* "ONLY SOME DAYS…" STARTS FROM THE ANSWERS THAT STILL STAND: a Yes the changed hours no longer price arrived already ticked,
   so the full day it had become was credited without being picked */
it('hours changed and Save pressed: the Yes gone stale is not ticked for him; the unchanged input’s is', async () => {
  await page(() => file('Job', 18, 19, { [SAT]: 0.5, [SUN]: 0 }, { allday: false, s: 480, e: 600 }))
  await doing(() => setInpEdit(by('Job')))
  await press(tid('oil-revise'))
  await press(tid('oil-some'))
  expect(tid('oil-count')?.textContent).toContain('1 of 2 days')
  await press(tid('oilconf-cancel'))
  await press($('#inpEditAllday'))
  await press($('#inpEditSave'))
  await press(tid('oil-some'))
  expect(tid('oil-count')?.textContent).toContain('No days selected')
})
