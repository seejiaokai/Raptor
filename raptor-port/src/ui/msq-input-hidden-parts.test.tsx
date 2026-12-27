// @vitest-environment jsdom
/* A PART THE INPUT'S WINDOW DOES NOT DRAW IS WORTH WHAT IS SAVED (22 Dec 26, the fifth redesign of the open window; his D4359,
   D4360). Picking a leave takes the Title box off the form; ALL AVAIL put in takes "Goes to" off it. What stood in such a part
   used to be blanked as the kind was picked, or kept out of sight and saved later, so his Undo of the kind brought back an
   empty title and the next Save stored it. Now the part is the saved one from the press that takes it away, it does not come
   back as he had typed it, and where it is his own Undo that takes it away the note says so. AN UPCHIT HAS NO HOURS: whatever
   stood in Duration under another kind, an upchit is saved all day. Through the real window and the top bar's own
   buttons; what is stored is read again after a reload. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, note, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { postOut } from '../leavewar/sync'
import { setStoredRowProbe } from '../state/perms'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { installGlobalUndo } from '../state/undo-wire'
import { setInpView, setPage } from '../state/view'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { commitInput, draftOf, goesOf, newInputSeed } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'

withThird()
let wb: Whiteboard, iid = '', said: string[] = []
const realToast = HOOKS.toast
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; setStoredRowProbe(null); installGlobalUndo(); await guardTeardown() })
const row = () => INPUTS.find((x: any) => String(x.iid) === iid) as any
const save = (more: any) => expect(commitInput(row(), { ...draftOf(row()), ...more }, ['dj'])).toBe(true)
const file = (more: any) => expect(commitInput(null, { ...draftOf({ person: 'dj', type: 'Duty', date: 'Jul 15', yr: 2026, allday: true, remarks: '' }), ...more }, ['dj'])).toBe(true)
/* Ace's one-day input of 15 Jul as filed (`was`), changed and saved (`then`), its window opened on the Inputs page */
async function start(was: any, then?: any, before?: () => void) {
  wb = new Whiteboard(); wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; setPage('inputs'); setInpView('table'); wireRows(wb); writeSeedRows(wb)
    before?.()
    const had = new Set(INPUTS.map((x: any) => x.iid))
    file(was)
    iid = String((INPUTS.find((x: any) => !had.has(x.iid)) as any).iid)
  })
  if (then) await doing(() => save(then))
  await doing(() => setInpEdit(row()))
}
const reload = () => doing(() => { INPUTS.length = 0; hydrate(wb) })
const undo = () => press($('#undoBtn'), 'Undo')
const redo = () => press($('#redoBtn'), 'Redo')
const pressSave = () => press($('#inpEditSave'), 'Save')
const kind = (t: string) => act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: t } }) })
const type = () => ($('#inpEditType') as HTMLSelectElement).value
const title = () => ($('#inpEditOwnTitle') as HTMLInputElement | null)?.value
const AM = { allday: false, half: 'am', sTime: '00:00', eTime: '12:00' }

describe('his Undo gives the kind back, and every part that comes with it is the saved one', () => {
  it('a leave picked, then his Undo of the kind: the saved title is shown, and a Save keeps it', async () => {
    await start({ title: 'Trip' }, { type: 'Meeting' })
    await kind('LL')
    await undo()
    expect([row().title, type()]).toEqual(['Trip', 'Duty'])
    expect.soft(title()).toBe('Trip')
    await typeIn('#inpEditRmk', 'Bring keys'); await pressSave()
    expect(INPEDIT).toBeNull()
    await reload()
    expect([row().remarks, row().title]).toEqual(['Bring keys', 'Trip'])
  })
  it('…and with nothing else typed, Save leaves the title alone', async () => {
    await start({ title: 'Trip', remarks: 'old' }, { type: 'Meeting' })
    await kind('LL')
    expect($('#inpEditOwnTitle')).toBeNull()
    await undo()
    expect([row().type, row().title]).toEqual(['Duty', 'Trip'])
    expect.soft(title()).toBe('Trip')
    await pressSave(); await reload()
    expect(row().title).toBe('Trip')
  })
  it('the same by the box: "Take theirs" on the kind keeps the saved title', async () => {
    await start({ title: 'Trip' })
    await kind('LL')
    await doing(() => save({ type: 'Meeting' }))
    await press(tid('inped-clash-theirs-type'), 'Take theirs')
    expect([type(), title()]).toEqual(['Meeting', 'Trip'])
  })
  it('the note names no part he never touched', async () => {
    await start({ type: 'LL' }, { type: 'OL', ...AM })
    await kind('Duty')
    await undo()
    /* a morning's leave: the note says its half, as the change's own line does (his D4419) */
    expect(note()).toBe('Undid: Ace’s OL (AM). Your change to Type was replaced.')
  })
  it('a morning leave is shown as AM again, not as Custom', async () => {
    await start({ type: 'LL', ...AM }, { type: 'OL' })
    await kind('Duty')
    await undo()
    expect($('#inpEditSpan .spanbtn.on')?.getAttribute('data-span')).toBe('am')
  })
})

describe('his Undo takes a box off the form with something of his in it', () => {
  it.each([['LL', 'Meeting', '#inpEditOwnTitle', 'Title'], ['Duty', 'Attach', '#inpEditTo', '“To”']])('filed as %s, changed to %s, typed in: the note says so', async (was, now, box, part) => {
    await start({ type: was }, { type: now })
    await typeIn(box, 'Bravo')
    await undo()
    expect([type(), $(box)]).toEqual([was, null])
    expect(note()).toContain(`Your change to ${part} was replaced.`)
  })
  it('"Goes to" the same', async () => {
    await start({}, { type: 'Other' })
    await press(tid('inpEdit-goes-u'), 'Unavailable')
    await undo()
    expect([type(), tid('inpEdit-goes-u')]).toEqual(['Duty', null])
    expect(note()).toContain('Your change to “Goes to” was replaced.')
  })
  it('…also where it is ALL AVAIL his Undo puts back that takes "Goes to" away', async () => {
    const all = Object.keys(PEOPLE).find(id => PEOPLE[id].special)!
    await start({ type: 'Other' })
    await doing(() => { expect(commitInput(row(), draftOf(row()), ['dj', all])).toBe(true); expect(commitInput(row(), draftOf(row()), ['dj'])).toBe(true) })
    await press(tid('inpEdit-goes-u'), 'Unavailable')
    await undo()
    expect([idsOf(row()), tid('inpEdit-goes-u')], 'premise').toEqual([['dj', all], null])
    expect(note()).toContain('Your change to “Goes to” was replaced.')
  })
  it('nothing is left behind it: the ✕ closes at once', async () => {
    await start({ type: 'LL' }, { type: 'Meeting' })
    await typeIn('#inpEditOwnTitle', 'Bravo')
    await undo()
    await press(document.querySelector('.floatwin .win-x'), 'the ✕')
    expect([INPEDIT, tid('inped-escask')]).toEqual([null, null])
  })
  it('…and his Redo brings back the box, never what the note said was replaced', async () => {
    await start({ type: 'LL' }, { type: 'Meeting' })
    await typeIn('#inpEditOwnTitle', 'Bravo')
    await undo(); await redo()
    expect([type(), title()]).toEqual(['Meeting', 'Meeting'])
  })
})

describe('his Undo of the dates', () => {
  it('a new start tapped on the day already saved, no end yet: the note says it was replaced', async () => {
    await start({}, { start: '2026-07-16' })
    await press($('#inpEditPop #inpEdCal [data-iso="2026-07-16"]'), '16 Jul')
    await undo()
    expect($('#inpEditPop .rc-read')?.textContent).toBe('Jul 15')
    expect(note()).toBe('Undid: Ace’s Duty. Your change to Dates was replaced.')
  })
  it('moved to August and undone: the calendar shows the month it went back to', async () => {
    await start({}, { start: '2026-08-20' })
    await undo()
    expect($('#inpEditPop .rc-read')?.textContent).toBe('Jul 15')
    expect($('#inpEditPop #inpEdCal [data-iso="2026-07-15"]')).not.toBeNull()
  })
})

describe('a part taken off the form by his own press is settled at that press', () => {
  it.each([['nothing typed in between', false], ['a remark typed in between', true]])('a title typed, a leave picked, then a meeting: the saved title (%s)', async (_, typed) => {
    await start({ title: 'Trip' })
    await typeIn('#inpEditOwnTitle', 'Mine')
    await kind('LL')
    if (typed) await typeIn('#inpEditRmk', 'Bring keys')
    await kind('Meeting')
    expect(title()).toBe('Trip')
    await pressSave(); await reload()
    expect([row().type, row().title]).toEqual(['Meeting', 'Trip'])
  })
  it.each([['nothing typed in between', false], ['a remark typed in between', true]])('"Goes to" picked, ALL AVAIL put in and taken out: it stands where it was saved (%s)', async (_, typed) => {
    await start({ type: 'Other', title: 'Trip' })
    await press(tid('inpEdit-goes-u'), 'Unavailable')
    await press(tid('pp-several'), 'Several people')
    const ph = () => $(`[data-ph="${Object.keys(PEOPLE).find(id => PEOPLE[id].special)}"]`)
    await press(ph(), 'ALL AVAIL')
    expect(tid('inpEdit-goes-u'), 'premise: no "Goes to" with ALL AVAIL in it').toBeNull()
    if (typed) await typeIn('#inpEditRmk', 'Bring keys')
    await press(ph(), 'ALL AVAIL')
    expect(['g', 'u'].map(k => tid('inpEdit-goes-' + k)?.getAttribute('aria-pressed'))).toEqual(['true', 'false'])
    await typeIn('#inpEditRmk', 'Bring the keys'); await pressSave(); await reload()
    expect([INPEDIT, row().remarks, goesOf(row())]).toEqual([null, 'Bring the keys', 'g'])
  })
  it('a title in dispute, then a leave picked: there is nothing left to choose', async () => {
    await start({ title: 'Trip' })
    await typeIn('#inpEditOwnTitle', 'Mine')
    await doing(() => save({ title: 'Trip 2' }))
    await kind('Meeting')
    expect(tid('inped-clash-mine-title'), 'premise: it is asked, and a kind that takes a title keeps the question').not.toBeNull()
    await kind('LL')
    expect(tid('inped-clash')).toBeNull()
  })
  it('(pin) a title typed, then the SANS calendar’s "+ Commitment", which has no Title: it is still his, and he is asked', async () => {
    await start({ title: 'Trip' })
    await typeIn('#inpEditOwnTitle', 'Mine')
    await doing(() => setInpEdit({ ...newInputSeed('2026-07-15'), type: 'SANS Availability', _ctx: 's' }))
    expect([!!tid('inped-swap'), title(), INPEDIT === row()]).toEqual([true, 'Mine', true])
  })
  it('a SANS offer turned into a duty keeps no Fly / OFT / AMT', async () => {
    await app('saber')
    await doing(() => {
      INPUTS.length = 0; setPage('inputs'); setInpView('table')
      expect(postOut('rocky', '2026-07-01', 'sans')).toBe(true)
      expect(commitInput(null, { _new: true, person: 'rocky', type: 'SANS Availability', start: '2026-07-20', end: '', allday: true, sans: { f: true } }, ['rocky'])).toBe(true)
      iid = String((INPUTS[0] as any).iid)
    })
    expect(row().sans, 'premise').toEqual({ f: true })
    await doing(() => setInpEdit(row()))
    await kind('Duty'); await pressSave()
    expect([INPEDIT, row().type, row().sans]).toEqual([null, 'Duty', undefined])
  })
})

describe('an upchit has no hours of its own', () => {
  const HOURS = { allday: false, sTime: '08:00', eTime: '10:00' }
  const down = () => file({ type: 'ATT C', start: '2026-07-13', end: '2026-07-17' })
  const upchit = async () => {
    await kind('Upchit')
    expect($('#inpEditStart'), 'premise: no Duration').toBeNull()
    await pressSave()
    await press(tid('docconf-nodoc'), 'No document'); await press(tid('upconf-save'), 'the summary’s Save')
  }
  it('a timed duty, its hours changed, then Upchit: it is saved all day', async () => {
    await start(HOURS, undefined, down)
    await typeIn('#inpEditStart', '09:00'); await typeIn('#inpEditEnd', '12:00')
    await upchit(); await reload()
    expect([row().type, row().allday, row().s, row().e, row().half]).toEqual(['Upchit', true, 0, 1439, undefined])
  })
  it('the start cleared before Upchit is picked: Save asks for no time he cannot enter', async () => {
    await start(HOURS, undefined, down)
    await typeIn('#inpEditStart', '')
    await upchit(); await reload()
    expect([row().type, row().allday, said.filter(m => /start and end|not a time/.test(m))]).toEqual(['Upchit', true, []])
  })
  it('Upchit picked by mistake, then the duty again: the saved hours, not all day', async () => {
    await start(HOURS)
    await typeIn('#inpEditStart', '07:00')
    await kind('Upchit'); await kind('Duty')
    expect([($('#inpEditAllday') as HTMLInputElement).checked, ($('#inpEditStart') as HTMLInputElement).value]).toEqual([false, '08:00'])
  })
  it('…and by his Undo of the kind', async () => {
    await start({ ...HOURS, title: 'Trip' }, { type: 'Meeting' }, down)
    await kind('Upchit')
    await undo()
    expect([type(), title(), ($('#inpEditStart') as HTMLInputElement).value, ($('#inpEditAllday') as HTMLInputElement).checked]).toEqual(['Duty', 'Trip', '08:00', false])
    expect(note()).toBe('Undid: Ace’s Trip. Your change to Type was replaced.')
  })
})
