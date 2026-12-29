// @vitest-environment jsdom
/* HIS OWN UNDO OR REDO WITH AN INPUT'S WINDOW OPEN (his D4359, 22 Dec 26 — "just show the user what this window is undid
   to"). The part the step changed shows what it went back to, what he had typed there replaced and nothing asked; the
   rest of what he typed stays. A change that is not his Undo still asks. The fault he met: his Undo raised the "Changed while
   this window was open" box, he went on to Edit Schedule, whose pop-up has no such box, and Save refused with nothing
   to choose. Through the real window, the top bar's own buttons and the calendar's own drag; what is stored is read
   again after a reload. */
import { act, fireEvent } from '@testing-library/react'
import { flushSync } from 'react-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, guardTeardown, note, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { clearCells, placeApproved } from '../leavewar/state/store'
import { setStoredRowProbe } from '../state/perms'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { notify, writeInputs } from '../state/store'
import { installGlobalUndo, sayUndone } from '../state/undo-wire'
import { CURPAGE, setInpView, setPage } from '../state/view'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { globalRedo, globalUndo, setUndoHooks } from '../undo'
import { commitChipMove } from './caldrag'
import { commitInput, draftOf } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'
import { toast } from './toast'

withThird()
const HEX = 'rocky', CINDER = 'ammo', SABER_PICK = 'nick'
let said: string[] = [], wb: Whiteboard
const realToast = HOOKS.toast
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; setStoredRowProbe(null); installGlobalUndo(); await guardTeardown() })

const row = () => INPUTS.find((x: any) => String(x.title || '').startsWith('Trip')) as any
const save = (people: string[], more: any = {}) => expect(commitInput(row(), { ...draftOf(row()), ...more }, people)).toBe(true)
const file = (people: string[], more: any = {}) => expect(commitInput(null, draftOf({ person: people[0], type: 'Duty', title: 'Trip', date: 'Jul 15', yr: 2026, allday: true, remarks: 'old', ...more }), people)).toBe(true)
async function start(people: string[], x: { more?: any; first?: () => void; page?: string } = {}) {
  wb = new Whiteboard()
  wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
  await app('saber')
  await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); wireRows(wb); writeSeedRows(wb); file(people, x.more) })
  if (x.first) await doing(x.first)
  if (x.page) await doing(() => setPage(x.page!))
  await doing(() => setInpEdit(row()))
}
const reload = () => doing(() => { INPUTS.length = 0; hydrate(wb) })
const undo = () => press($('#undoBtn'), 'Undo')
const redo = () => press($('#redoBtn'), 'Redo')
const pressSave = () => press($('#inpEditSave'), 'Save')
const puck = (id: string) => press($(`[data-pp="${id}"]`), PEOPLE[id].cs)
const day = (iso: string) => press($(`#inpEditPop #inpEdCal [data-iso="${iso}"]`), iso)
const dates = () => $('#inpEditPop .rc-read')?.textContent
const rmk = () => ($('#inpEditRmk') as HTMLInputElement | null)?.value
const title = () => ($('#inpEditOwnTitle') as HTMLInputElement | null)?.value
const picked = () => ($('#inpEditPerson') ? [($('#inpEditPerson') as HTMLSelectElement).value]
  : [...document.querySelectorAll('[data-pp][aria-pressed="true"]')].map(e => e.getAttribute('data-pp')!).sort())
const asked = () => [...(tid('inped-clash')?.querySelectorAll('.inped-ask-q') ?? [])].map(x => x.textContent)
const behind = (f: () => void) => act(async () => { writeInputs(f); notify() })

describe('a remark typed over the one his Undo takes back', () => {
  it('typed in the form, the caret still in the box: the old remark is shown, a title typed too is kept, and that is what is stored', async () => {
    await start(['dj'])
    await typeIn('#inpEditRmk', 'new'); await pressSave()
    await doing(() => setInpEdit(row()))
    await typeIn('#inpEditOwnTitle', 'Trip north'); await typeIn('#inpEditRmk', 'mine')
    $('#inpEditRmk')!.focus()
    await undo()
    await act(async () => { await new Promise(r => setTimeout(r, 5)) })
    expect([row().remarks, rmk(), title(), asked()]).toEqual(['old', 'old', 'Trip north', []])
    await pressSave()
    expect(INPEDIT).toBeNull()
    await reload()
    expect([row().remarks, row().title, idsOf(row())]).toEqual(['old', 'Trip north', ['dj']])
  })
  it('with nothing else typed there is nothing left to lose: the ✕ closes at once', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    await undo()
    await press(document.querySelector('.floatwin .win-x'), 'the ✕')
    expect([INPEDIT, tid('inped-escask')]).toEqual([null, null])
  })
  it('Redo the same: the remark he takes again is shown over his typing, and stored', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await undo()
    await typeIn('#inpEditRmk', 'mine'); await typeIn('#inpEditOwnTitle', 'Trip north')
    await redo()
    expect([row().remarks, rmk(), title(), asked()]).toEqual(['new', 'new', 'Trip north', []])
    await pressSave(); await reload()
    expect([row().remarks, row().title]).toEqual(['new', 'Trip north'])
  })
  it('Undo, Undo and Redo with no pause: the window ends on what is saved', async () => {
    await start(['dj'], { first: () => { save(['dj'], { remarks: 'second' }); save(['dj'], { remarks: 'third' }) } })
    await typeIn('#inpEditRmk', 'mine')
    await doing(() => { for (const f of [globalUndo, globalUndo, globalRedo]) expect(f().ok).toBe(true) })
    expect([row().remarks, rmk(), asked()]).toEqual(['second', 'second', []])
  })
  it('a dispute somebody else’s change left standing ends when his Undo changes that remark', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    await doing(() => save(['dj'], { remarks: 'newer' }))
    expect(asked(), 'premise: asked, as it was not an Undo').toEqual(['remarks — theirs “newer”, yours “mine”'])
    await undo()
    expect([rmk(), asked()]).toEqual(['new', []])
  })
})

describe('the window on Edit Schedule', () => {
  it('the fault he met: typed, Undo, then the Edit Schedule tab — Save works there and nothing else typed is lost', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine'); await typeIn('#inpEditOwnTitle', 'Trip north')
    await undo()
    await press($('a[data-page="editsched"]'), 'Edit Schedule')
    expect([CURPAGE, rmk(), title()]).toEqual(['editsched', 'old', 'Trip north'])
    await pressSave()
    expect([INPEDIT, said.filter(m => /Choose which to keep/.test(m))]).toEqual([null, []])
    await reload()
    expect([row().remarks, row().title]).toEqual(['old', 'Trip north'])
  })
  it('opened there: Undo and Redo are followed in the pop-up too', async () => {
    await start(['dj'], { page: 'editsched', first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    await undo()
    expect([rmk(), CURPAGE]).toEqual(['old', 'editsched'])
    await typeIn('#inpEditRmk', 'mine again')
    await redo()
    expect(rmk()).toBe('new')
    await typeIn('#inpEditOwnTitle', 'Trip north'); await pressSave()
    expect(INPEDIT).toBeNull()
    await reload()
    expect([row().remarks, row().title]).toEqual(['new', 'Trip north'])
  })
  it('an Undo that carries the window there itself (D672): "Goes to" shows what it went back to, the remark typed stays', async () => {
    await start(['dj'], { more: { type: 'Other' }, first: () => save(['dj'], { goes: 'u' }) })
    await doing(() => { setInpEdit(null); setPage('editsched') })
    await press($(`#page-editsched [data-acc="x"][data-acck="${row().iid}"]`), 'Reject')
    expect(row().acc, 'premise: taken back out of Unavailable').toBe('r')
    await doing(() => { setPage('inputs'); setInpEdit(row()) })
    const goes = () => ['g', 'u'].filter(k => tid('inpEdit-goes-' + k)?.getAttribute('aria-pressed') === 'true')
    await press(tid('inpEdit-goes-g'), 'Ground Programme')
    await typeIn('#inpEditRmk', 'mine')
    expect(goes(), 'premise: he picked the Ground Programme').toEqual(['g'])
    await undo()
    expect(CURPAGE, 'premise: the step is the schedule’s').toBe('editsched')
    expect([goes(), rmk()]).toEqual([['u'], 'mine'])
    await pressSave()
    expect([INPEDIT, row().remarks, row().acc]).toEqual([null, 'mine', 'u'])
  })
})

describe('several people', () => {
  it('Hex and Cinder saved, a third man picked, Cinder’s adding undone: Hex and the third man, stored so', async () => {
    await start([HEX], { first: () => save([HEX, CINDER]) })
    await puck(SABER_PICK)
    await undo()
    expect([picked(), asked()]).toEqual([[HEX, SABER_PICK].sort(), []])
    await pressSave(); await reload()
    expect([...idsOf(row())].sort()).toEqual([HEX, SABER_PICK].sort())
  })
  it('Cinder taken off in the window, the third man’s adding undone: Cinder stays off, and only Hex is stored', async () => {
    await start([HEX, CINDER], { first: () => save([HEX, CINDER, SABER_PICK]) })
    await puck(CINDER)
    await undo()
    expect([[...idsOf(row())].sort(), picked(), asked()]).toEqual([[HEX, CINDER].sort(), [HEX], []])
    await pressSave(); await reload()
    expect(idsOf(row())).toEqual([HEX])
  })
  it('a remark typed for Cinder, the hand-over from Hex undone: Hex and the remark, nothing said of a change behind it', async () => {
    await start([HEX], { first: () => save([CINDER]) })
    await typeIn('#inpEditRmk', 'Bring keys')
    await undo()
    expect([picked(), rmk(), asked(), said.filter(m => /Changed while this window/.test(m))]).toEqual([[HEX], 'Bring keys', [], []])
    await pressSave(); await reload()
    expect([idsOf(row()), row().remarks]).toEqual([[HEX], 'Bring keys'])
  })
  it('a shared input’s remark: undone and taken again, his typing replaced each time, its people as they were', async () => {
    await start([HEX, CINDER], { first: () => save([HEX, CINDER], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    await undo()
    expect([rmk(), asked()]).toEqual(['old', []])
    await typeIn('#inpEditRmk', 'mine')
    await redo()
    expect([rmk(), asked(), picked()]).toEqual(['new', [], [HEX, CINDER].sort()])
    await typeIn('#inpEditOwnTitle', 'Trip north'); await pressSave(); await reload()
    expect([idsOf(row()), row().remarks, row().title]).toEqual([[HEX, CINDER], 'new', 'Trip north'])
  })
})

describe('the dates are one part', () => {
  it('new dates picked, the lengthening undone: the dates it went back to, both of them, and the next tap is a new start', async () => {
    await start(['dj'], { first: () => save(['dj'], { end: '2026-07-20' }) })
    await day('2026-07-22'); await day('2026-07-24')
    await undo()
    expect([dates(), asked()]).toEqual(['Jul 15', []])
    await day('2026-07-16'); await day('2026-07-17')
    await pressSave(); await reload()
    expect([row().date, row().endDate]).toEqual(['Jul 16', 'Jul 17'])
  })
  it('a new start tapped and no end yet: the same, and the pick given up does not wait for its end', async () => {
    await start(['dj'], { first: () => save(['dj'], { start: '2026-07-16' }) })
    await day('2026-07-22')
    await undo()
    expect([dates(), asked()]).toEqual(['Jul 15', []])
    await day('2026-07-17')
    await pressSave(); await reload()
    expect([row().date, row().endDate || '']).toEqual(['Jul 17', ''])
  })
})

describe('a question standing over the form', () => {
  it('"Delete this input for all?" goes when his Undo changes the input, and nothing is deleted', async () => {
    await start([HEX, CINDER], { first: () => save([HEX, CINDER], { remarks: 'new' }) })
    await press($('#inpEditDel'), 'Delete')
    expect(tid('inped-delall'), 'premise: it asks').not.toBeNull()
    await doing(() => { expect(globalUndo().ok).toBe(true) })
    expect([tid('inped-delall'), rmk(), row().remarks]).toEqual([null, 'old', 'old'])
  })
  /* (reached by the keys: a press on the top bar with the ✕'s question up is a press off it, which only closes it) */
  const byKey = (sel: string) => act(async () => { fireEvent.click($(sel)!, { detail: 0 }) })
  const closeAsked = async () => { await press(tid('win-inputedit-x'), 'the ✕'); expect(tid('inped-escask'), 'premise: it asks').not.toBeNull() }
  it('"This input has unsaved changes. Close it and lose them?" goes when his Undo leaves nothing to lose', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    await closeAsked(); await byKey('#undoBtn')
    expect([rmk(), tid('inped-escask'), INPEDIT === row()]).toEqual(['old', null, true])
  })
  it('…at his Redo too, and where who it is for was all of it', async () => {
    await start([HEX], { first: () => save([CINDER]) })
    await undo()
    await act(async () => { fireEvent.change($('#inpEditPerson')!, { target: { value: 'dj' } }) })
    await closeAsked(); await byKey('#redoBtn')
    expect([picked(), tid('inped-escask'), INPEDIT === row()]).toEqual([[CINDER], null, true])
  })
  it('(pin) …and stays while something else of his is still unsaved', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine'); await typeIn('#inpEditOwnTitle', 'Trip north')
    await closeAsked(); await byKey('#undoBtn')
    expect([rmk(), title(), !!tid('inped-escask')]).toEqual(['old', 'Trip north', true])
  })
  /* the same question, asked as he presses another input ("Open Cinder’s input and lose them?") */
  const other = () => INPUTS.find((x: any) => x.title === 'Range') as any
  const twoInputs = () => { expect(commitInput(null, draftOf({ person: CINDER, type: 'Duty', title: 'Range', date: 'Jul 16', yr: 2026, allday: true, remarks: '' }), [CINDER])).toBe(true); save(['dj'], { remarks: 'new' }) }
  const swapAsked = async () => { await doing(() => setInpEdit(other())); expect(tid('inped-swap'), 'premise: it asks').not.toBeNull() }
  it('"Open the other input and lose them?" goes too when his Undo leaves nothing to lose, and his window stays', async () => {
    await start(['dj'], { first: twoInputs })
    await typeIn('#inpEditRmk', 'mine')
    await swapAsked(); await byKey('#undoBtn')
    expect([rmk(), tid('inped-swap'), INPEDIT === row()]).toEqual(['old', null, true])
  })
  it('(pin) …and stays while something else of his is still unsaved', async () => {
    await start(['dj'], { first: twoInputs })
    await typeIn('#inpEditRmk', 'mine'); await typeIn('#inpEditOwnTitle', 'Trip north')
    await swapAsked(); await byKey('#undoBtn')
    expect([rmk(), title(), !!tid('inped-swap')]).toEqual(['old', 'Trip north', true])
  })
  it('the document’s goes when his Undo changes a remark', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: 'LL' } }) })
    await pressSave()
    expect(tid('docconf'), 'premise: it asks').not.toBeNull()
    await doing(() => { expect(globalUndo().ok).toBe(true) })
    expect([tid('docconf'), rmk(), ($('#inpEditType') as HTMLSelectElement).value]).toEqual([null, 'old', 'LL'])
  })
})

describe('a change that is not his Undo still asks', () => {
  it('dates picked, the input dragged on the calendar', async () => {
    await start(['dj'])
    await day('2026-07-22')
    await doing(() => { expect(commitChipMove({ kind: 'input', iid: row().iid } as any, '2026-07-15', '2026-07-17')).toBeTruthy() })
    expect(asked()).toEqual(['start date — theirs 17 Jul, yours 22 Jul'])
  })
  it('…also after an Undo of the title just before: that Undo is spent, and does not answer for the drag', async () => {
    await start(['dj'], { first: () => save(['dj'], { title: 'Trip south' }) })
    await undo()
    expect(title()).toBe('Trip')
    await day('2026-07-22')
    await doing(() => { expect(commitChipMove({ kind: 'input', iid: row().iid } as any, '2026-07-15', '2026-07-17')).toBeTruthy() })
    expect(asked()).toEqual(['start date — theirs 17 Jul, yours 22 Jul'])
  })
  it('…and after an Undo that changed another input altogether', async () => {
    await start(['dj'], { first: () => { expect(commitInput(null, draftOf({ person: HEX, type: 'Duty', title: 'Range', date: 'Jul 16', yr: 2026, allday: true, remarks: '' }), [HEX])).toBe(true) } })
    await typeIn('#inpEditRmk', 'mine')
    await undo()
    expect([rmk(), asked()], 'nothing of this input moved').toEqual(['mine', []])
    await behind(() => { row().remarks = 'theirs' })
    expect(asked()).toEqual(['remarks — theirs “theirs”, yours “mine”'])
  })
  it('the record changed by another tab', async () => {
    await start(['dj'])
    await typeIn('#inpEditRmk', 'mine')
    await behind(() => { row().remarks = 'theirs' })
    expect([rmk(), asked()]).toEqual(['mine', ['remarks — theirs “theirs”, yours “mine”']])
  })
  it('a window opened in the same moment as an Undo starts from there: the next change behind it asks', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await doing(() => setInpEdit(null))
    await doing(() => { expect(globalUndo().ok).toBe(true); setInpEdit(row()) })
    await typeIn('#inpEditRmk', 'mine')
    await behind(() => { row().remarks = 'theirs' })
    expect(asked()).toEqual(['remarks — theirs “theirs”, yours “mine”'])
  })
  it('an Undo refused as the page would land changes nothing in the window', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    setUndoHooks({ snapView: () => ({ accept: () => 'No.', land: () => {} }) })
    await doing(() => { expect(globalUndo().ok).toBe(false) })
    expect([row().remarks, rmk(), asked()]).toEqual(['new', 'mine', []])
  })
})

/* A landing can draw the page there and then, before the Undo has finished */
it('the page drawn as his Undo lands: the window already knows the change as his', async () => {
  await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
  await typeIn('#inpEditRmk', 'mine')
  const seen: unknown[] = []
  setUndoHooks({ snapView: () => ({ accept: () => null, land: () => { flushSync(() => notify()); seen.push(rmk(), asked().length) } }) })
  await doing(() => { expect(globalUndo().ok).toBe(true) })
  expect([seen, rmk(), asked()]).toEqual([['old', 0], 'old', []])
})

describe('the Undo’s note says what of his was replaced, and who is back', () => {
  const REMARK = 'Your change to Remarks was replaced.', SAID = () => note().replace(/^(Undid|Redid): [^.]*\. ?/, '')
  const kind = (t: string) => act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: t } }) })
  it('a remark typed over: said after "Undid: …", and after "Redid: …" at the Redo', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    await undo()
    expect(note()).toBe('Undid: Ace’s Trip. ' + REMARK)
    await typeIn('#inpEditRmk', 'mine')
    await redo()
    expect(note()).toBe('Redid: Ace’s Trip. ' + REMARK)
  })
  it('nothing typed, or only in another part: the note is as it always was', async () => {
    await start(['dj'], { first: () => { save(['dj'], { remarks: 'second' }); save(['dj'], { remarks: 'third' }) } })
    await undo()
    expect(note()).toBe('Undid: Ace’s Trip')
    await typeIn('#inpEditOwnTitle', 'Trip north')
    await undo()
    expect([rmk(), title(), note()]).toEqual(['old', 'Trip north', 'Undid: Ace’s Trip'])
  })
  it('he typed the very words it went back to: nothing of his is replaced', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'old')
    await undo()
    expect(note()).toBe('Undid: Ace’s Trip')
  })
  it('Cinder’s remark with Hex back: Hex is named, the remark not called replaced', async () => {
    await start([HEX], { first: () => save([CINDER]) })
    await typeIn('#inpEditRmk', 'Bring keys')
    await undo()
    expect(note()).toBe('Undid: swapping Hex for Cinder. This input is for Hex again, not Cinder.')
    await redo()
    expect(note(), 'and the other way at the Redo').toBe('Redid: swapping Hex for Cinder. This input is for Cinder again, not Hex.')
  })
  it('a man picked in Hex’s place, and a remark typed: both said, the people first', async () => {
    await start([HEX], { first: () => save([CINDER], { remarks: 'new' }) })
    await act(async () => { fireEvent.change($('#inpEditPerson')!, { target: { value: 'dj' } }) })
    await typeIn('#inpEditRmk', 'mine')
    await undo()
    expect(picked()).toEqual([HEX])
    expect(SAID()).toBe('This input is for Hex again, not Ace. ' + REMARK)
  })
  it('two men put back beside the one he picked', async () => {
    await start([HEX, CINDER, 'dj'], { first: () => save(['dj']) })
    await press(tid('pp-several'), 'Several people'); await puck(SABER_PICK)
    await undo()
    expect(picked()).toEqual([HEX, CINDER, 'dj', SABER_PICK].sort())
    expect(SAID()).toBe('Hex and Cinder are back on this input.')
  })
  it('one put back and one taken off, a man staying: both said, "off it" second', async () => {
    await start(['dj', HEX], { first: () => save(['dj', CINDER]) })
    await typeIn('#inpEditRmk', 'Bring keys')
    await undo()
    expect([picked(), SAID()]).toEqual([['dj', HEX].sort(), 'Hex is back on this input. Cinder is off it.'])
  })
  it('one only taken off: said where something in the window is his, and not where nothing is', async () => {
    await start([HEX], { first: () => save([HEX, CINDER]) })
    await typeIn('#inpEditRmk', 'Bring keys')
    await undo()
    expect([picked(), SAID()]).toEqual([[HEX], 'Cinder is off this input.'])
    await typeIn('#inpEditRmk', 'old'); await redo(); await undo()
    expect([picked(), note()], 'nothing of his').toEqual([[HEX], 'Undid: Trip for 2 people'])
  })
  it('several parts: one sentence, in the window’s order', async () => {
    await start(['dj'], { more: { title: 'Trip old' }, first: () => save(['dj'], { title: 'Trip new', remarks: 'new', allday: false, sTime: '08:00', eTime: '10:00', start: '2026-07-16' }) })
    await day('2026-07-22'); await day('2026-07-23')
    await typeIn('#inpEditRmk', 'mine'); await typeIn('#inpEditStart', '09:00'); await typeIn('#inpEditOwnTitle', 'Trip mine')
    await undo()
    expect([title(), rmk(), dates()]).toEqual(['Trip old', 'old', 'Jul 15'])
    expect(SAID()).toBe('Your changes to Title, Duration, Remarks and Dates were replaced.')
  })
  it('a remark he emptied: his change to it, never "typed"', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', '')
    await undo()
    expect([rmk(), SAID()]).toEqual(['old', REMARK])
  })
  it('a part the window no longer shows is left out: Title, once he has picked a leave', async () => {
    await start(['dj'], { more: { title: 'Trip old' }, first: () => save(['dj'], { title: 'Trip new', remarks: 'new' }) })
    await kind('LL')
    expect($('#inpEditOwnTitle'), 'premise: a leave has no Title').toBeNull()
    await typeIn('#inpEditRmk', 'mine')
    await undo()
    expect([($('#inpEditType') as HTMLSelectElement).value, $('#inpEditOwnTitle'), SAID()]).toEqual(['LL', null, REMARK])
  })
  it('…also where the Undo puts its Type back, and the box with it: it was not on screen when he pressed', async () => {
    await start(['dj'], { more: { title: 'Trip old' }, first: () => save(['dj'], { type: 'Meeting', title: 'Trip new' }) })
    await kind('LL')
    expect($('#inpEditOwnTitle'), 'premise: no Title').toBeNull()
    await undo()
    expect([row().type, title(), SAID()]).toEqual(['Duty', 'Trip old', 'Your change to Type was replaced.'])
  })
  /* (its twin: above, the step changes the title as well, so the title came back with it whatever the window had made of it) */
  it('…where only the kind changes: the title that comes back is the saved one, never the kind’s own name', async () => {
    await start(['dj'], { first: () => save(['dj'], { type: 'Meeting' }) })
    await kind('LL')
    expect($('#inpEditOwnTitle'), 'premise: no Title').toBeNull()
    await undo()
    expect([row().type, title(), SAID()]).toEqual(['Duty', 'Trip', 'Your change to Type was replaced.'])
  })
  it('…and Availability the same, with nothing else to say', async () => {
    const sans = Object.keys(PEOPLE).find(id => PEOPLE[id].san && !PEOPLE[id].archived)!
    const more = { type: 'SANS Availability', title: null, remarks: 'Trip', sans: { f: true } }
    const mine = () => INPUTS.find((x: any) => x.type === 'SANS Availability') as any
    const change = (x: any) => expect(commitInput(mine(), { ...draftOf(mine()), ...x }, [sans])).toBe(true)
    await start(['dj'], { first: () => { expect(commitInput(null, { ...draftOf({ person: sans, type: 'SANS Availability', date: 'Jul 16', yr: 2026, allday: true }), ...more }, [sans])).toBe(true); change({ sans: { o: true } }) } })
    await doing(() => setInpEdit(mine()))
    await kind('LL')
    expect($('#inpEditSans'), 'premise: a leave has no Availability').toBeNull()
    await undo()
    expect([mine().sans, $('#inpEditSans'), note()]).toEqual([{ f: true }, null, `Undid: ${PEOPLE[sans].cs}’s SANS Availability`])
  })
  it('dates picked: one sentence for the start and the end', async () => {
    await start(['dj'], { first: () => save(['dj'], { start: '2026-07-16', end: '2026-07-17' }) })
    await day('2026-07-22'); await day('2026-07-24')
    await undo()
    expect(note()).toBe('Undid: Ace’s Trip. Your change to Dates was replaced.')
  })
  /* D4359: whatever of his was replaced is named. The pop-up on any other page has no Dates; the window he pressed Undo over had */
  it('dates picked, and an Undo that carries the window off the Inputs page: Dates is named all the same (a day taken off a leave on the Leave War)', async () => {
    await start(['dj'])
    const leave = () => INPUTS.find((x: any) => x.type === 'LL') as any
    await doing(() => setInpEdit(null)); await goLeaveWar()
    await doing(() => { expect(placeApproved(['20', '21', '22'].map(d => ({ personId: 'dj', date: '2026-07-' + d })), 'LL', { remarks: '' }).approved).toBeGreaterThan(0) })
    expect(leave().endDate, 'premise: three days').toBe('Jul 22')
    await doing(() => { expect(clearCells([{ personId: 'dj', date: '2026-07-22' }]).written).toBe(1) })
    expect(leave().endDate, 'premise: the Leave War shortened it').toBe('Jul 21')
    await doing(() => { setPage('inputs'); setInpEdit(leave()) })
    await day('2026-07-27'); await day('2026-07-28')
    await undo()
    expect([CURPAGE, leave().endDate, dates()], 'premise: the pop-up has no Dates').toEqual(['leavewar', 'Jul 22', undefined])
    expect(note()).toMatch(/ Your change to Dates was replaced\.$/)
  })
  it('…the same landing on Edit Schedule (no step of the app was found that changes an input’s dates and lands there: the landing is the test’s)', async () => {
    await start(['dj'], { first: () => save(['dj'], { end: '2026-07-16' }) })
    await day('2026-07-22'); await day('2026-07-23')
    setUndoHooks({ showBubble: text => sayUndone(text), snapView: () => { setPage('editsched') } })
    await undo()
    expect([CURPAGE, dates(), SAID()]).toEqual(['editsched', undefined, 'Your change to Dates was replaced.'])
  })
  it('once for each Undo: a later draw of the page does not raise it again', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    await undo()
    await act(async () => { toast('Something else', '') })
    await typeIn('#inpEditRmk', 'mine again'); await doing(() => {})
    expect(note()).toBe('Something else')
  })
  it('another note already up in its place is left alone', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    await doing(() => { expect(globalUndo().ok).toBe(true); toast('Something else', 'warn') })
    expect([rmk(), note()]).toEqual(['old', 'Something else'])
  })
  it('the page drawn as the Undo lands, before its note is up: the note comes whole', async () => {
    await start(['dj'], { first: () => save(['dj'], { remarks: 'new' }) })
    await typeIn('#inpEditRmk', 'mine')
    setUndoHooks({ showBubble: text => sayUndone(text), snapView: () => ({ accept: () => null, land: () => { flushSync(() => notify()) } }) })
    await doing(() => { expect(globalUndo().ok).toBe(true) })
    expect(note()).toBe('Undid: Ace’s Trip. ' + REMARK)
  })
})
