// @vitest-environment jsdom
/* THE DAY TRAVELS WITH THE QUESTION, AND EVERY SAVE MERGES (the redesigned fixes,
   docs/superpowers/plans/2026-12-22-msq-faults-486-fix-design-2.md, part D; chat 507's row 8; D762, D782, D2869). A question carries the
   days it is about: the bell's, its own open days; "Answer…" and the List's "OIL?", the days with no standing answer. A
   save writes only those days over the answers that stand, so answering Saturday never rewrites Friday's Yes, nor clears
   the names signed over it, and an answer for a day the input no longer covers stays on the record (D731). */
import { afterEach, expect, it } from 'vitest'
import { fireEvent, act } from '@testing-library/react'
import { PID, signInAs, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, topPick } from '../test-support/msq-guard-testkit'
import { DAYS } from '../engine/data'
import { INPUTS, idsOf } from '../engine/inputs'
import { requestOfBox } from '../engine/overlay'
import { setInpView, setOilBar, setOilWait, OILWAIT } from '../state/view'
import { notify } from '../state/store'
import { NOTICES } from '../state/notices'
import { markAllNoticesRead } from '../state/noticeseen'
import { BUG_CATS } from '../state/reports-model'
import { holidayAdd } from '../leavewar/state/store'
import { oilOpenOn, oilPendingFor } from '../leavewar/sync'
import { UNIT } from '../engine/unitview'
import { commitInput, commitInputEdit, draftOf, oilGate, reassignInput } from './inputedit'
import { discardStanding } from './discard'
import { answerOilWait } from './oilwait'
import { saveOilDay } from './oilday'
import { rowMark } from './reqdoor'
import { bellTap } from './topstate'
import { BELLLIST, INPEDIT, OILASK, setInpEdit, setOilList } from './pops'

withThird()
afterEach(async () => { setOilWait(null); setOilBar(null); await guardTeardown() })
const FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19', OLD = '2026-07-11'
const live = (t = 'Weekend job') => INPUTS.find((r: any) => r.title === t) as any
const file = (a: number, b: number, people: string[], oil?: Record<string, number>, title = 'Weekend job', type = 'Duty') => {
  const d = draftOf({ person: people[0], type, title, date: 'Jul ' + a, ...(b > a ? { endDate: 'Jul ' + b } : {}), yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, people, oil ? { oil } : undefined)).toBe(true)
}
const friday = () => { expect(holidayAdd({ kind: 'ph', name: 'Friday off', from: FRI, to: FRI }).ok).toBe(true); setOilList(null) }
/** a Friday holiday made before anything was filed, so no list and no line of it asks */
async function begin() {
  await app('saber')
  await doing(() => { INPUTS.length = 0; friday(); NOTICES.splice(0) })
}
const bell = () => doing(() => { markAllNoticesRead(); bellTap() })
const answerNo = async () => { await press(tid('oil-no') || tid('oil-none'), 'No OIL'); await press(tid('oilconf-save'), 'Save') }

it('the bell lists every open day of an input, in one entry', async () => {
  await begin()
  await doing(() => file(17, 19, [PID.saber]))
  expect(oilPendingFor(PID.saber)).toEqual([{ iid: live().iid, iso: FRI, days: [FRI, SAT, SUN] }])
  await doing(() => { expect(saveOilDay(FRI, FRI, { [live().iid]: 'y' }, 'u142')).toBe(1) })
  expect(oilPendingFor(PID.saber)).toEqual([{ iid: live().iid, iso: SAT, days: [SAT, SUN] }])
})

it('three days covered, one answered: the bell asks the two left, and the sheet still says how many the input covers', async () => {
  await begin()
  await doing(() => { file(17, 19, [PID.saber]); expect(saveOilDay(FRI, FRI, { [live().iid]: 'y' }, 'u142')).toBe(1) })
  await bell()
  expect(tid('oilconf')?.textContent).toContain('This input covers 3 non-working days')
  await press(tid('oil-some'), 'Only some days…')
  await press(tid('oilcal-day-' + SAT), 'Saturday')
  expect(tid('oil-count')?.textContent).toContain('1 of 2 days selected')
  await press(tid('oilconf-save'), 'Save')
  expect(live().oil).toEqual({ [FRI]: 1, [SAT]: 1, [SUN]: 0 })
})

it('a day the bell\'s own holiday line lists is the list\'s; the other day of the same duty is still the bell\'s', async () => {
  await app('saber')
  await doing(() => { INPUTS.length = 0; file(17, 18, [PID.saber]); friday() })
  expect(oilOpenOn(FRI, FRI, 'u142').map(o => o.iid), 'the premise: the holiday\'s list has it').toEqual([live().iid])
  await bell()
  expect(BELLLIST).toBe(false)
  expect(tid('oilconf')?.textContent).toContain('falls on Sat 18 Jul')
  await answerNo()
  expect(live().oil, 'Friday is still nobody\'s').toEqual({ [SAT]: 0 })
  /* …and with only the line's day left, the tap opens the bell's own list, whose line opens the day's (D782, D783 (6)) */
  await doing(() => { setInpEdit(null) })
  await bell()
  expect([BELLLIST, OILASK]).toEqual([true, null])
})

it('a question that a holiday\'s line has taken while "Discard what you typed?" stood opens nothing', async () => {
  await app('saber')
  await doing(() => { INPUTS.length = 0; NOTICES.splice(0); file(17, 17, [PID.saber]); friday(); NOTICES.splice(0) })
  expect(oilPendingFor(PID.saber)).toHaveLength(1)
  await topPick('u149')
  await press($('#topnav a[data-page="help"]'))
  await act(async () => { fireEvent.change($('#bugCat')!, { target: { value: BUG_CATS[1] } }) })
  await act(async () => { $('#bugText')!.focus() })
  await act(async () => { fireEvent.change($('#bugText')!, { target: { value: 'Keep this' } }) })
  await doing(() => { markAllNoticesRead() })
  await press($('#notifyBell'), 'the bell')
  expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
  const { noticeHoliday } = await import('../state/notices')
  await doing(() => { expect(noticeHoliday([PID.saber], PID.hunter, 'Friday off', FRI, FRI, 'u142')).toBe(1) })
  await press(tid('discard-go'), 'Discard')
  expect([UNIT, INPEDIT, OILASK]).toEqual(['u149', null, null])
})

/* ---- which questions are narrowed ---- */
it('"Answer…" is narrowed to the days with no standing answer, a Yes gone stale in the draft among them; a save and "Change…" ask every day', () => {
  signInAs('saber'); INPUTS.length = 0
  file(18, 19, ['rocky', 'ammo'], { [SAT]: 1 })
  const r = live(), d = draftOf(r), who = idsOf(r).map(String)
  const plan = (g: any) => g.kind === 'ask' ? [g.plan.map((p: any) => p.iso), g.total] : g.kind
  expect(plan(oilGate(d, r, who, { days: 'open' }))).toEqual([[SUN], 2])
  expect(plan(oilGate(d, r, who))).toEqual([[SAT, SUN], 2])
  expect(plan(oilGate(d, r, who, { force: true }))).toEqual([[SAT, SUN], 2])
  const short = { ...d, allday: false, sTime: '0900', eTime: '1100' }
  expect(plan(oilGate(short, r, who, { days: 'open' })), 'Saturday\'s Yes no longer fits two hours').toEqual([[SAT, SUN], 2])
  expect(plan(oilGate(d, r, who, { days: [SAT] })), 'carried days already answered: nothing opens').toBe('none')
  expect(plan(oilGate(d, r, who, { days: [FRI, SUN] })), 'a carried day it does not cover is not asked').toEqual([[SUN], 2])
})

it('the List\'s "OIL?" asks the days left only; "OIL" asks the whole input again', async () => {
  await begin()
  await doing(() => { file(17, 18, ['rocky', 'ammo'], { [FRI]: 1 }, 'Shared'); file(17, 18, [PID.saber], { [FRI]: 1, [SAT]: 1 }, 'Mine') })
  await press($('#topnav a[data-page="inputs"]'))
  await doing(() => setInpView('table'))
  const chip = (attr: string, t: string) => [...document.querySelectorAll<HTMLElement>(`[${attr}]`)].find(el => (el.closest('tr')?.textContent || '').includes(t)) || null
  await press(chip('data-oilask', 'Shared'), '"OIL?"')
  expect(tid('oilconf')?.textContent).toContain('falls on Sat 18 Jul')
  await answerNo()
  expect(live('Shared').oil).toEqual({ [FRI]: 1, [SAT]: 0 })
  await press(chip('data-oilrev', 'Mine'), '"OIL"')
  expect(tid('oilconf')?.textContent).toContain('This input covers 2 non-working days')
  await press(tid('oilconf-cancel'))
})

/* ---- every save merges (correction 3's list): an answer for a day the input no longer covers stays (D731) ---- */
it('the one save every door uses, for one person and for several, writes the answer given over the ones that stand', () => {
  signInAs('saber'); INPUTS.length = 0
  file(18, 18, ['rocky', 'ammo'], { [OLD]: 1 }, 'Several'); file(18, 18, ['rocky'], { [OLD]: 1 }, 'One')
  expect(commitInput(live('Several'), draftOf(live('Several')), ['rocky', 'ammo'], { oil: { [SAT]: 0 } })).toBe(true)
  expect.soft(live('Several').oil).toEqual({ [OLD]: 1, [SAT]: 0 })
  expect(commitInput(live('Several'), { ...draftOf(live('Several')), remarks: 'typed' }, ['rocky', 'ammo'], { oil: { [SAT]: 1 } })).toBe(true)
  expect.soft(live('Several').oil).toEqual({ [OLD]: 1, [SAT]: 1 })
  expect(commitInputEdit(live('One'), draftOf(live('One')), undefined, undefined, { sched: true, oil: { [SAT]: 1 } })).toBe(true)
  expect.soft(live('One').oil).toEqual({ [OLD]: 1, [SAT]: 1 })
})
it('…but never an answer of a man who has left: handed on, only the new holder\'s own', () => {
  signInAs('saber'); INPUTS.length = 0
  file(18, 18, ['rocky'], { [OLD]: 1 }, 'One'); file(18, 18, ['rocky', 'ammo'], { [OLD]: 1 }, 'Several')
  expect(commitInputEdit(live('One'), { ...draftOf(live('One')), person: 'pump' }, undefined, undefined, { sched: true, oil: { [SAT]: 0 } })).toBe(true)
  expect(live('One').oil).toEqual({ [SAT]: 0 })
  expect(commitInput(live('Several'), draftOf(live('Several')), ['pump'], { oil: { [SAT]: 0 } })).toBe(true)
  expect(live('Several').oil).toEqual({ [SAT]: 0 })
})
it('an answer that says what already stands is no change: nothing is written, and who changed it is not stamped', () => {
  signInAs('saber'); INPUTS.length = 0
  file(18, 18, ['rocky', 'ammo'], { [OLD]: 1, [SAT]: 0 })
  const was = JSON.stringify(live())
  expect(commitInput(live(), draftOf(live()), ['rocky', 'ammo'], { oil: { [SAT]: 0 } })).toBe(true)
  expect(JSON.stringify(live())).toBe(was)
})
it('one of several swapped on his Unavailable row, and a cancel taken off, keep what stands beside the answer they waited for', () => {
  signInAs('saber'); INPUTS.length = 0
  file(18, 18, ['rocky', 'ammo'], { [OLD]: 1 }, 'Swap')
  expect(reassignInput(live('Swap').iid + '~ammo', 'pump')).toBe(false)
  expect(OILWAIT?.kind).toBe('swap')
  expect(answerOilWait({ [SAT]: 0 })).toBe(true)
  expect.soft([idsOf(live('Swap')), live('Swap').oil]).toEqual([['rocky', 'pump'], { [OLD]: 1, [SAT]: 0 }])
  setOilWait(null)
  file(18, 18, ['rocky'], { [OLD]: 1 }, 'Back')
  const key = () => 'g:5.' + (DAYS[5].ground as any[]).findIndex(x => String(requestOfBox(DAYS[5], x)?.iid) === String(live('Back').iid))
  expect(rowMark(key(), 'cx', true, 'rain')).toBe('done')
  expect(rowMark(key(), 'cx', false)).toBe('asked')
  expect(answerOilWait({ [SAT]: 1 })).toBe(true)
  expect.soft(live('Back').oil).toEqual({ [OLD]: 1, [SAT]: 1 })
})
it('the window\'s two ways of saving one person\'s answer, and the List\'s "OIL", keep it too', async () => {
  await begin()
  await doing(() => { file(18, 18, [PID.saber], { [OLD]: 1 }); notify() })
  await press($('#topnav a[data-page="inputs"]'))
  await doing(() => { setInpEdit(live()) })
  await press(tid('oil-answer'), 'Answer…')
  await answerNo()
  expect.soft(live().oil, 'an answer alone').toEqual({ [OLD]: 1, [SAT]: 0 })
  await doing(() => { live().oil = { [OLD]: 1 }; setInpEdit(live()) })
  await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'typed' } }) })
  await press($('#inpEditSave'), 'Save')
  await answerNo()
  expect.soft([live().oil, live().remarks], 'an answer with a change').toEqual([{ [OLD]: 1, [SAT]: 0 }, 'typed'])
  await doing(() => setInpView('table'))
  await press($('[data-oilrev]'), '"OIL"')
  await press(tid('oil-yes'), 'Yes'); await press(tid('oilconf-save'), 'Save')
  expect.soft(live().oil, 'the List\'s "OIL"').toEqual({ [OLD]: 1, [SAT]: 1 })
})
