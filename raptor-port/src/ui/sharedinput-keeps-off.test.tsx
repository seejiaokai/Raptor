// @vitest-environment jsdom
/* THE QUESTION BEFORE PEOPLE COME OFF A SHARED INPUT ([SHARED-INPUT-KEEPS], 29 Dec 26; the plan
   docs/superpowers/plans/2026-12-29-shared-input-keeps-plan.md §6, §7.6). His D4761, the drawings docs/mock/2026-12-28-shared-input-keeps/:
   10 — one "Save" that takes two or more off asks first; 10b — so does one the "Several people" switch dropped, never one unpicked by
   hand; 10a — "Keep them" picks them again, saves nothing, and says so where the window does not show it. A press off the card or
   Escape leaves his picks (D3225). The words' whole table: takeoff-model.test.ts. The card's place on a real screen: e2e. */
import './escape'
import { act } from 'react'
import { fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { signInAs, withThird } from '../test-support/msq-world'
import { ALL, AVAIL, DRIFTER, HEX, OUTLAW, RANGER, SABER, TALLY, filed, the } from '../test-support/shareddelete-bell-kit'
import { $, app, doing, escape, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { INPUTS, idsOf } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { docAdd } from '../state/docs'
import { NOTICES } from '../state/notices'
import { notify } from '../state/store'
import { CURPAGE, setCalMonth, setInpMode, setInpView, setPage } from '../state/view'
import { globalUndo } from '../undo/timeline'
import { holidayAdd, holidayRemove } from '../leavewar/state/store'
import { holidaysIn } from '../leavewar/sync'
import { commitInput, draftOf, removeInput } from './inputedit'
import { DOCVIEW, setInpEdit, setOilAsk, setOilList } from './pops'
import { toast, toastShowing } from './toast'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
beforeEach(() => { NOTICES.length = 0 })
afterEach(async () => { vi.restoreAllMocks(); await guardTeardown() })
const SAT = '2026-07-18'
const DUTY = { type: 'Duty', title: '', start: SAT }
const inIt = (): string[] => idsOf(the()).map(String)
const sorted = (ids: string[]): string[] => [...ids].sort()
const show = async (): Promise<void> => {
  await act(async () => { setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 7 }); notify() })
  await act(async () => { setInpEdit(the()); notify() })
}
/** `who` signs in and opens it on the Inputs page */
const open = async (who: string): Promise<void> => { await guardTeardown(); await app(who as Parameters<typeof app>[0]); await show() }
const face = (p: string): Element | null => $(`#inpEditPop [data-pp="${p}"], #inpEditPop [data-ph="${p}"]`)
const tap = async (...ps: string[]): Promise<void> => { for (const p of ps) await press(face(p), `the face of ${p}`) }
const lit = (): string[] => [...document.querySelectorAll('#inpEditPop .pp-puck.on')].map(e => e.getAttribute('data-pp') ?? e.getAttribute('data-ph')!).sort()
const save = (): Promise<void> => press($('#inpEditSave'), 'Save')
const several = (): Promise<void> => press(tid('pp-several'), 'Several people')
const choose = async (p: string): Promise<void> => { await act(async () => { fireEvent.change($('#inpEditPerson')!, { target: { value: p } }) }) }
const type = async (sel: string, v: string): Promise<void> => { await act(async () => { fireEvent.input($(sel)!, { target: { value: v } }) }) }
const win = (): Element | null => $('#inpEditPop:not([hidden])')
/** the card: its question, the names under it, its buttons; null where it is not up */
const card = () => { const c = tid('inped-takeoff'); return c && [c.querySelector('.askcard-q')!.textContent, [...c.querySelectorAll('.askcard-sub .ac-line')].map(e => e.textContent).join(), [...c.querySelectorAll('button')].map(b => b.textContent).join(' / ')] }
const take = (): Promise<void> => press(tid('inped-takeoff-yes'), 'Take them off')
const keep = (): Promise<void> => press(tid('inped-takeoff-no'), 'Keep them')
const said = (): string[] => [document.getElementById('toastEl')?.textContent ?? '']
/** the input changed behind the window: by the same person on another device, the one other hand the signed-in app can stand in for here */
const behind = (ids: string[], over: Record<string, unknown> = {}): boolean => commitInput(the(), { ...draftOf(the()), ...over }, ids)
const THEM = 'Take them off / Keep them'

describe('one "Save" that takes two or more off asks first (D4761, drawing 10)', () => {
  it('two, named in the question; nothing is saved till "Take them off", and then all of it', async () => {
    filed('ranger', [HEX, OUTLAW, TALLY, DRIFTER]); await open('hex')
    await tap(TALLY, DRIFTER); await type('#inpEditRmk', 'Room 4'); await save()
    expect([card(), inIt().length, the().remarks]).toEqual([['Take Drifter and Tally off this input?', '', THEM], 4, ''])
    await take()
    expect([sorted(inIt()), the().remarks, win(), card()]).toEqual([sorted([HEX, OUTLAW]), 'Room 4', null, null])
  })
  it('three or more, counted, and named under it, himself last; for its filer and an admin too', async () => {
    for (const [who, line] of [['hex', 'Drifter, Tally and you'], ['ranger', 'Drifter, Hex and Tally'], ['saber', 'Drifter, Hex and Tally']] as const) {
      filed('ranger', [HEX, OUTLAW, TALLY, DRIFTER]); await open(who)
      await tap(TALLY, DRIFTER, HEX); await save()
      expect(card(), who).toEqual(['Take 3 people off this input?', line, THEM])
    }
  })
  it('ALL AVAIL counts as one', async () => {
    filed('ranger', [HEX, TALLY, AVAIL]); await open('hex'); await tap(TALLY, AVAIL); await save()
    expect(card()![0]).toBe('Take Tally and ALL AVAIL off this input?')
  })
  it('one unpicked by hand asks nothing, nor a new input, nor an input of one person handed to another', async () => {
    filed('ranger', [HEX, TALLY, OUTLAW]); await open('hex'); await tap(TALLY); await save()
    expect([sorted(inIt()), card()]).toEqual([sorted([HEX, OUTLAW]), null])
    filed('saber', [HEX]); await open('saber'); await choose(TALLY); await save()
    expect([inIt(), card()]).toEqual([[TALLY], null])
  })
  it('a press off the card and Escape only close it, his picks as he left them; the next "Save" asks again; Enter keeps them', async () => {
    filed('ranger', [HEX, OUTLAW, TALLY, DRIFTER]); await open('hex'); await tap(TALLY, DRIFTER); await save()
    await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) })
    expect([card(), lit(), inIt().length, !!win()]).toEqual([null, sorted([HEX, OUTLAW]), 4, true])
    await save(); expect(card()).not.toBeNull()
    await act(async () => { fireEvent.pointerDown($('#inpEditRmk')!, { clientX: 200, clientY: 200, isPrimary: true }) })
    /* (that press let go, and the rest of it over: AskCard.tsx TAIL_MS) */
    await act(async () => { fireEvent.pointerUp($('#inpEditRmk')!, { clientX: 200, clientY: 200, isPrimary: true }); await new Promise(r => { setTimeout(r, 600) }) })
    expect([card(), lit(), inIt().length]).toEqual([null, sorted([HEX, OUTLAW]), 4])
    await save(); expect(document.activeElement).toBe(tid('inped-takeoff-no'))
  })
  it('what the window itself refuses is said in the card’s place, never after it', async () => {
    filed('ranger', [HEX, OUTLAW, TALLY, DRIFTER]); await open('hex'); await tap(TALLY, DRIFTER)
    const say = vi.spyOn(HOOKS, 'toast'); say.mockClear()
    await type('#inpEditStart', ''); await save()
    expect([card(), say.mock.calls.map(c => String(c[0])), inIt().length]).toEqual([null, ['Give the input a start and end time, or tick All day'], 4])
  })
})

describe('the "Several people" switch names nobody, so even one it drops is asked about (D4761, drawing 10b)', () => {
  it('turned off: the other one; an admin, who has the list, then chooses the other, or somebody else, and both come off', async () => {
    for (const [who, pick, q, btns] of [
      ['hex', null, 'Take Tally off this input?', 'Take Tally off / Keep Tally'],
      ['saber', TALLY, 'Take yourself off this input?', 'Take me off / Keep me'],
      ['saber', DRIFTER, 'Take Tally and yourself off this input?', THEM],
    ] as const) {
      const first = who === 'saber' ? SABER : HEX
      filed('ranger', [first, TALLY]); await open(who); await several(); if (pick) await choose(pick)
      await save(); expect(card(), String(pick)).toEqual([q, '', btns])
      await take(); expect(inIt(), String(pick)).toEqual([pick ?? first])
    }
  })
  it('on again without him it still asks; once he is picked again it does not, nor for one then unpicked by hand', async () => {
    filed('ranger', [HEX, TALLY]); await open('hex'); await several(); await several()
    await save(); expect(card()![0]).toBe('Take Tally off this input?')
    await keep(); await tap(TALLY); await save()
    expect([inIt(), card()]).toEqual([[HEX], null])
  })
})

/* The picker's own correction leaves the one-person list too, and was taken for the switch (Astra's two reads of 29 Dec 26) */
describe('a press that says who goes, or who alone stays, asks nothing for one; two or more are always asked (D4761, drawings 10, 10b)', () => {
  const kind = async (v: string): Promise<void> => { await act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: v } }) }) }
  const fix = async (words: string): Promise<void> => { expect(tid('pp-fix')?.textContent).toBe(words); await press(tid('pp-fix'), words) }
  it('"Take ALL AVAIL out", its dates made three days, or its kind OD', async () => {
    filed('ranger', [HEX, AVAIL]); await open('saber')
    await press($('#inpEdCal [data-iso="2026-07-21"]'), '21 Jul'); await press($('#inpEdCal [data-iso="2026-07-23"]'), '23 Jul')
    await fix('Take ALL AVAIL out'); await save()
    expect([card(), inIt(), the().endDate, win()]).toEqual([null, [HEX], 'Jul 23', null])
    filed('ranger', [HEX, AVAIL]); await open('saber'); await kind('OD'); await fix('Take ALL AVAIL out'); await save()
    expect([card(), inIt(), the().type, win()]).toEqual([null, [HEX], 'OD', null])
  })
  /* (a member is offered no such button on an input already filed: PeoplePick.tsx `lockOne`) */
  it('"Keep Hex only", the kind then put back: nothing for one, asked for two', async () => {
    const only = async (...ps: string[]): Promise<void> => { filed('ranger', ps); await open('saber'); await kind('OML'); await fix('Keep Hex only'); await kind('Meeting'); await save() }
    await only(HEX, TALLY); expect([card(), inIt(), win()]).toEqual([null, [HEX], null])
    await only(HEX, TALLY, OUTLAW); expect([card()![0], inIt().length]).toEqual(['Take Outlaw and Tally off this input?', 3])
  })
  it('the one-name list such a press leaves: another chosen from it drops the first unseen, so he is asked about, as after the switch', async () => {
    filed('ranger', [HEX, TALLY]); await open('saber'); await kind('OML'); await fix('Keep Hex only'); await kind('Meeting')
    await choose(TALLY); await save()
    expect([card(), inIt()]).toEqual([['Take Hex off this input?', '', 'Take Hex off / Keep Hex'], [HEX, TALLY]])
    filed('ranger', [HEX, AVAIL]); await open('saber')
    await press($('#inpEdCal [data-iso="2026-07-21"]'), '21 Jul'); await press($('#inpEdCal [data-iso="2026-07-23"]'), '23 Jul')
    await fix('Take ALL AVAIL out')
    await press($('#inpEdCal [data-iso="2026-07-21"]'), '21 Jul'); await press($('#inpEdCal [data-iso="2026-07-21"]'), '21 Jul, alone')
    await choose(AVAIL); await save()
    expect([card()?.[0], inIt()]).toEqual(['Take Hex off this input?', [HEX, AVAIL]])
  })
  it('one the switch dropped is still asked about after "Take ALL AVAIL out", which does not name him', async () => {
    filed('ranger', [HEX, TALLY]); await open('saber'); await several(); await several(); await tap(AVAIL)
    await press($('#inpEdCal [data-iso="2026-07-21"]'), '21 Jul'); await press($('#inpEdCal [data-iso="2026-07-23"]'), '23 Jul')
    await fix('Take ALL AVAIL out'); await save()
    expect(card()![0]).toBe('Take Tally off this input?')
  })
})

describe('"Keep them" picks them again and saves nothing (D4761, drawing 10a)', () => {
  it('beside anyone new and everything typed; the switch on again; the note says nothing is saved', async () => {
    filed('ranger', [HEX, OUTLAW, TALLY]); await open('hex')
    await tap(DRIFTER, TALLY, OUTLAW); await type('#inpEditRmk', 'Room 4'); await save(); await keep()
    expect([lit(), ($('#inpEditRmk') as HTMLInputElement).value, inIt().length, !!win(), said()]).toEqual(
      [sorted([HEX, OUTLAW, TALLY, DRIFTER]), 'Room 4', 3, true, ['Outlaw and Tally are picked again. Nothing is saved yet.']])
  })
  it('with nothing else changed it says no "yet"', async () => {
    filed('ranger', [HEX, TALLY]); await open('hex'); await several(); await save(); await keep()
    expect([tid('pp-several')?.getAttribute('aria-checked'), lit(), said()]).toEqual(['true', sorted([HEX, TALLY]), ['Tally is picked again.']])
    await save(); expect([win(), inIt().length], 'and Save has nothing to write').toEqual([null, 2])
  })
  it('nor where the only other change goes as ALL AVAIL comes back: its "Goes to" leaves the form', async () => {
    filed('ranger', [HEX, TALLY, AVAIL], { type: 'Other', goes: 'g' }); await open('hex')
    await tap(TALLY, AVAIL); await press(tid('inpEdit-goes-u'), 'Unavailable'); await save(); await keep()
    expect([lit(), tid('inpEdit-goes-u'), said()]).toEqual([sorted([HEX, TALLY, AVAIL]), null, ['Tally and ALL AVAIL are picked again.']])
    await save(); expect([win(), inIt().length], 'and Save has nothing to write').toEqual([null, 3])
  })
  it('no note where the People row shows them', async () => {
    filed('ranger', [HEX, OUTLAW, TALLY]); await open('hex'); await tap(TALLY, OUTLAW); await save()
    document.getElementById('toastEl')?.remove()
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 10, right: 60, top: 20, bottom: 50, width: 50, height: 30, x: 10, y: 20, toJSON: () => '' })
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ left: 10, right: 60, top: 20, bottom: 50, width: 50, height: 30, x: 10, y: 20, toJSON: () => '' })
    const foot = $('#inpEditPop .airpop-foot') as HTMLElement
    foot.getBoundingClientRect = () => ({ left: 0, right: 400, top: 700, bottom: 750, width: 400, height: 50, x: 0, y: 700, toJSON: () => '' })
    await keep()
    expect([lit(), document.getElementById('toastEl')]).toEqual([sorted([HEX, OUTLAW, TALLY]), null])
  })
  it('ALL AVAIL coming back takes ALL out, and the other way round (D753)', async () => {
    for (const [had, now] of [[AVAIL, ALL], [ALL, AVAIL]]) {
      filed('ranger', [HEX, TALLY, had!]); await open('hex'); await tap(now!, TALLY); await save()
      expect(card(), had).not.toBeNull()
      await keep(); expect(lit(), had).toEqual(sorted([HEX, TALLY, had!]))
    }
  })
})

/* THE NOTE GOES AT HIS NEXT PRESS OR KEY (D4761; the redesign of 29 Dec 26). It says how the window stands, and everything that can end that, or open
   under the note, starts with a press or a key of his: one rule (ui/toast.ts `tillPress`) in place of a list of conditions, whose next one missing was the
   ✕'s question, opened under the note on a phone. What counts as a press: ui/toastplace.test.tsx */
describe('the note after "Keep them" goes at his next press or key, whatever it opens; any other note stays (D4761)', () => {
  const up = (): string | null => toastShowing()?.msg ?? null
  const YET = 'Outlaw and Tally are picked again. Nothing is saved yet.'
  beforeEach(() => { vi.spyOn(HOOKS, 'toast').mockImplementation(toast as typeof HOOKS.toast) })      // as the app wires it at its start (main.tsx)
  const keptNow = async (): Promise<void> => {
    await tap(TALLY, OUTLAW); await type('#inpEditRmk', 'Room 4'); await save(); await keep()
    expect(up(), 'the premise: the note is up').toBe(YET)
  }
  const kept = async (over: Record<string, unknown> = {}): Promise<void> => { filed('ranger', [HEX, OUTLAW, TALLY], over); await open('hex'); await keptNow() }
  it('saved, the input seen on the page, so the save raises no note of its own: gone with the window; what a reader is told of the save stays', async () => {
    await kept()
    /* the page as a browser lays it out: the saved input is drawn wearing its mark, and in view (ui/seen.ts) */
    const doc = document as unknown as { elementFromPoint?: unknown }, had = doc.elementFromPoint
    doc.elementFromPoint = () => document.querySelector('[data-fresh]')
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ left: 10, right: 210, top: 100, bottom: 130, width: 200, height: 30, x: 10, y: 100, toJSON: () => '' })
    try {
      await save(); await act(async () => { await new Promise(r => { setTimeout(r, 200) }) })
      expect(document.querySelector('[data-fresh]'), 'the premise: it is marked on the page').not.toBeNull()
      expect([win(), the().remarks, up(), document.getElementById('srSay')?.textContent]).toEqual([null, 'Room 4', null, 'Input updated'])
    } finally { doc.elementFromPoint = had }
  })
  it('saved with nothing to write', async () => {
    filed('ranger', [HEX, TALLY]); await open('hex'); await several(); await save(); await keep()
    expect(up(), 'the premise').toBe('Tally is picked again.')
    await save(); expect([win(), up()]).toEqual([null, null])
  })
  /* each thing that opens from the window, over it or beside it while the note is up. (Not here: the upchit's summary, the medical clash and "No document".
     They are asked of an input of one person, so he has pressed something else since "Keep them") */
  const doc = () => ({ docIds: [docAdd(new Blob(['x'], { type: 'image/png' }) as Parameters<typeof docAdd>[0]).id] })
  const OPENS: [string, () => Record<string, unknown>, () => Promise<void>, () => unknown][] = [
    ['the ✕: its question', () => ({}), () => press(tid('win-inputedit-x'), 'the ✕'), () => tid('inped-escask')],
    ['Escape: the same question', () => ({}), escape, () => tid('inped-escask')],
    ['"Delete": its question', () => ({}), () => press($('#inpEditDel'), 'Delete'), () => tid('inped-delall')],
    ['"Take me out": its question', () => ({}), () => press(tid('inped-takeout'), 'Take me out'), () => tid('inped-takeout-ask')],
    ['"Save": the OIL question', () => DUTY, save, () => tid('oilconf')],
    ['"Answer…": the OIL question', () => DUTY, () => press(tid('oil-answer'), 'Answer…'), () => tid('oilconf')],
    ['"Change…": the OIL question', () => DUTY, () => press(tid('oil-revise'), 'Change…'), () => tid('oilconf')],
    ['the bell, whose line asks the OIL question', () => ({}), () => press($('#notifyBell'), 'the bell'), () => tid('bell-list')],
    ['the Type list', () => ({}), () => press($('#inpEditType'), 'the Type list'), () => $('#inpEditType')],
    ['the calendar’s month and year', () => ({}), () => press($('#inpEdCal .dcal-title'), 'the month'), () => $('#inpEdCal .dcal-lists')],
    ['a time box', () => ({}), () => press($('#inpEditStart'), 'the start'), () => $('#inpEditStart')],
    ['typing in Remarks', () => ({}), () => type('#inpEditRmk', 'Room 5'), () => ($('#inpEditRmk') as HTMLInputElement).value === 'Room 5'],
    ['a document’s name: its viewer', doc, () => press($('#inpEditPop .docopen'), 'the document'), () => DOCVIEW],
    ['somebody it names, unpicked: the way to the next question', () => ({}), () => tap(TALLY), () => !lit().includes(TALLY)],
    ['somebody it does not name, picked', () => ({}), () => tap(DRIFTER), () => lit().includes(DRIFTER)],
    ['the "Several people" switch', () => ({}), several, () => tid('pp-several')?.getAttribute('aria-checked') === 'false'],
    ['the window taken by its title, to drag it', () => ({}), () => press($('[data-testid="win-inputedit"] .win-bar'), 'its title'), win],
    ['"+ Input" on the page behind: "Open the other input and lose them?"', () => ({}), () => press($('#inNew'), '+ Input'), () => tid('inped-swap')],
    ['another page', () => ({}), () => press($('#topnav [data-page="quals"]'), 'Quals'), () => CURPAGE === 'quals'],
  ]
  it.each(OPENS)('%s', async (name, over, go, opened) => {
    filed('ranger', [HEX, OUTLAW, TALLY], over())
    if (name.startsWith('"Change…"')) expect(commitInput(the(), draftOf(the()), inIt(), { oil: { [SAT]: 0.5 } })).toBe(true)
    await open('hex'); await keptNow()
    await go(); expect([!!opened(), up()], 'it opened, and the note is gone').toEqual([true, null])
  })
  it('"Discard and close", and then "Keep editing": the note never comes back', async () => {
    await kept(); await press(tid('win-inputedit-x'), 'the ✕'); await press(tid('inped-escask-go'), 'Discard and close'); expect([win(), up()]).toEqual([null, null])
    await kept(); await press(tid('win-inputedit-x'), 'the ✕'); await press(tid('inped-escask-stay'), 'Keep editing'); expect([!!win(), up()]).toEqual([true, null])
  })
  it('his own Undo behind the window: ours goes as he presses, and the Undo’s own note stays', async () => {
    filed('ranger', [HEX, OUTLAW, TALLY]); await open('hex'); await type('#inpEditRmk', 'Bring ID'); await save(); await show(); await keptNow()
    await press($('#undoBtn'), 'Undo'); expect([!!win(), the().remarks, up()?.startsWith('Undid')]).toEqual([true, '', true])
  })
  it('the input taken away behind it: the note that says so stays', async () => {
    await kept(); await doing(() => { expect(removeInput(the())).toBe(true) })
    expect([win(), up()]).toEqual([null, 'That input was removed while its window was open, so the window has closed'])
  })
  it('a note raised since is never taken away', async () => {
    await kept(); await doing(() => HOOKS.toast('Another note', 'ok'))
    await tap(TALLY); await type('#inpEditRmk', ''); expect(up()).toBe('Another note')
    await press(tid('win-inputedit-x'), 'the ✕'); await press(tid('inped-escask-go'), 'Discard and close')
    expect([win(), up()]).toEqual([null, 'Another note'])
  })
  /* the second half of a double tap is eaten before the note hears it (ui/AskCard.tsx eatAnswerTwin); the next press is his own */
  it('"Keep them" tapped twice leaves it up; so does Enter held on it; the next press ends it', async () => {
    const ptr = (type: string) => new PointerEvent(type, { bubbles: true, cancelable: true, clientX: 101, clientY: 100, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 })
    const tapOn = (el: Element) => act(async () => { el.dispatchEvent(ptr('pointerdown')); el.dispatchEvent(ptr('pointerup')); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: 101, clientY: 100 })) })
    const ready = async (): Promise<void> => { filed('ranger', [HEX, OUTLAW, TALLY]); await open('hex'); await tap(TALLY, OUTLAW); await type('#inpEditRmk', 'Room 4'); await save() }
    await ready()
    /* (the eater's half second by the test's own clock: this machine may be slower) */
    vi.useFakeTimers({ toFake: ['performance'] })
    try {
      await tapOn(tid('inped-takeoff-no')!); expect([card(), up()], 'kept').toEqual([null, YET])
      await tapOn($('#inpEditSave')!); expect([!!win(), up()], 'the second tap of the two').toEqual([true, YET])
      await tapOn($('#inpEditPop')!); expect(up(), 'the one after').toBeNull()
    } finally { vi.useRealTimers() }
    await ready()
    await act(async () => { fireEvent.keyDown(tid('inped-takeoff-no')!, { key: 'Enter' }); fireEvent.click(tid('inped-takeoff-no')!, { detail: 0 }) })
    await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Enter', repeat: true }) }); expect(up(), 'held').toBe(YET)
    await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Tab' }) }); expect(up(), 'a key of its own').toBeNull()
  })
  /* the picks change while the finger is still down (ui/PeoplePick.tsx, D685), and a drag the phone then cancels has no lift (both reads of 29 Dec 26) */
  it('a finger drawn sideways from a face it names: gone as he is unpicked, before the lift; up or down over the faces is a scroll, and leaves it', async () => {
    const doc = document as unknown as { elementFromPoint?: unknown }, had = doc.elementFromPoint
    const finger = (type: string, x: number, y: number) => act(async () => { face(TALLY)!.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 7, isPrimary: true, button: 0, clientX: x, clientY: y })) })
    doc.elementFromPoint = () => face(TALLY)
    try {
      await kept()
      await finger('pointerdown', 100, 200); await finger('pointermove', 103, 230); await finger('pointermove', 130, 260); await finger('pointercancel', 130, 260)
      expect([lit().includes(TALLY), up()], 'a scroll').toEqual([true, YET])
      await finger('pointerdown', 100, 200); await finger('pointermove', 102, 200)
      expect([lit().includes(TALLY), up()], 'not yet a drag').toEqual([true, YET])
      await finger('pointermove', 116, 200)
      expect([lit().includes(TALLY), up()], 'a drag, the finger still down').toEqual([false, null])
      await finger('pointercancel', 116, 200); expect(up(), 'cancelled').toBeNull()
    } finally { doc.elementFromPoint = had }
  })
  it('D4761: Enter held longer on "Keep them" saves nothing, the window and the note stand; "Save" pressed afresh ends both', async () => {
    filed('ranger', [HEX, TALLY]); await open('hex'); await several(); await save()
    await act(async () => { fireEvent.keyDown(tid('inped-takeoff-no')!, { key: 'Enter' }); fireEvent.click(tid('inped-takeoff-no')!, { detail: 0 }) })
    expect([document.activeElement?.id, up()], 'the premise').toEqual(['inpEditSave', 'Tally is picked again.'])
    let pressed = true
    await act(async () => { pressed = fireEvent.keyDown($('#inpEditSave')!, { key: 'Enter', repeat: true }) })
    expect([pressed, !!win(), up()], 'held').toEqual([false, true, 'Tally is picked again.'])
    await act(async () => { fireEvent.keyDown($('#inpEditSave')!, { key: 'Enter' }); fireEvent.click($('#inpEditSave')!, { detail: 0 }) })
    expect([win(), up()], 'afresh').toEqual([null, null])
  })
})

describe('before the OIL question, by every road, and for that one try alone', () => {
  const four = (oil?: Record<string, number>): void => { filed('ranger', [HEX, OUTLAW, TALLY, DRIFTER], DUTY); if (oil) expect(commitInput(the(), draftOf(the()), inIt(), { oil })).toBe(true) }
  it('"Save": asked, then the OIL question; "Back" ends the try, and the next "Save" asks again; answered, all of it is saved', async () => {
    four(); await open('hex'); await tap(TALLY, DRIFTER); await save()
    expect([!!card(), tid('oilconf')]).toEqual([true, null])
    await take(); expect([card(), !!tid('oilconf'), inIt().length]).toEqual([null, true, 4])
    await press(tid('oilconf-cancel'), 'Back'); expect([inIt().length, !!win()]).toEqual([4, true])
    await save(); expect(!!card()).toBe(true)
    await take(); await press(tid('oil-yes'), 'Yes'); await press(tid('oilconf-save'), 'Save')
    expect([sorted(inIt()), the().oil, win()]).toEqual([sorted([HEX, OUTLAW]), { [SAT]: 0.5 }, null])
  })
  it('"Answer…" and "Change…", which save the whole draft', async () => {
    for (const [oil, btn] of [[undefined, 'oil-answer'], [{ [SAT]: 0.5 }, 'oil-revise']] as const) {
      four(oil); await open('hex'); await tap(TALLY, DRIFTER)
      await press(tid(btn), btn); expect([!!card(), tid('oilconf')], btn).toEqual([true, null])
      await take(); expect(!!tid('oilconf'), btn).toBe(true)
      await press(tid('oil-no'), 'No'); await press(tid('oilconf-save'), 'Save')
      expect([sorted(inIt()), the().oil], btn).toEqual([sorted([HEX, OUTLAW]), { [SAT]: 0 }])
    }
  })
  it('the bell’s line pressed over the open window; pressed again while the card stands it is let go', async () => {
    four(); await open('hex'); await tap(TALLY, DRIFTER)
    await doing(() => setOilAsk(String(the().iid), false, [SAT]))
    expect([!!card(), tid('oilconf')]).toEqual([true, null])
    await doing(() => setOilAsk(String(the().iid), false, [SAT]))
    expect([!!card(), tid('oilconf')]).toEqual([true, null])
    await keep(); expect([card(), tid('oilconf'), inIt().length]).toEqual([null, null, 4])
  })
  it('the input changed behind the OIL question or behind the card: that try is over, nobody is off, and the next "Save" asks', async () => {
    four(); await open('hex'); await tap(TALLY, DRIFTER); await save()
    await doing(() => { expect(behind(inIt(), { remarks: 'Bring ID' })).toBe(true) })
    expect([card(), inIt().length, !!win()]).toEqual([null, 4, true])
    await save(); await take(); expect(!!tid('oilconf')).toBe(true)
    await doing(() => { expect(behind([...inIt(), RANGER])).toBe(true) })
    expect([tid('oilconf'), inIt().length]).toEqual([null, 5])
    await save(); expect(card()![0]).toBe('Take Drifter and Tally off this input?')
  })
  it('…and its day no longer asked about behind it: he is told, nothing is written, and the next "Save" asks again', async () => {
    four(); await open('hex'); await tap(TALLY, DRIFTER); await save(); await take()
    await doing(() => { expect(behind(inIt(), { start: '2026-07-20' })).toBe(true) })
    await press(tid('oil-yes'), 'Yes'); await press(tid('oilconf-save'), 'Save')
    expect([inIt().length, the().oil ?? null, !!win()]).toEqual([4, null, true])
    await save(); expect(!!card()).toBe(true)
  })
  it('…the holiday itself taken away behind it, the input as it was: the same (plan §7.6)', async () => {
    const FRI = '2026-07-17', day = { kind: 'ph' as const, name: 'Founders', from: FRI, to: FRI }
    filed('ranger', [HEX, OUTLAW, TALLY, DRIFTER], { ...DUTY, start: FRI }); signInAs('hunter')
    expect(holidayAdd(day).ok).toBe(true); setOilList(null); await open('hunter')
    await tap(TALLY, DRIFTER); await save(); await take(); expect(!!tid('oilconf'), 'the premise: its day is asked about').toBe(true)
    await doing(() => { expect(holidayRemove({ ...holidaysIn('2026').find(h => h.from === FRI)! }).ok).toBe(true) })
    await press(tid('oil-yes'), 'Yes'); await press(tid('oilconf-save'), 'Save')
    expect([tid('oilconf'), inIt().length, the().oil ?? null, !!win()]).toEqual([null, 4, null, true])
    await save(); expect(card()![0]).toBe('Take Drifter and Tally off this input?')
    await take(); expect([sorted(inIt()), the().oil ?? null, win()]).toEqual([sorted([HEX, OUTLAW]), null, null])
  })
  it('one Undo puts back whoever came off, with the rest of that save (D4760)', async () => {
    filed('ranger', [HEX, OUTLAW, TALLY, DRIFTER]); await open('hex'); await tap(TALLY, DRIFTER); await save(); await take()
    await doing(() => { expect(globalUndo().ok).toBe(true) })
    expect(sorted(inIt())).toEqual(sorted([HEX, OUTLAW, TALLY, DRIFTER]))
  })
})

it('himself unpicked, ALL AVAIL staying: "Save" tells him it still counts him, as "Take me out" does (D4761)', async () => {
  filed('ranger', [HEX, AVAIL]); await open('hex'); await tap(HEX)
  const say = vi.spyOn(HOOKS, 'toast'); say.mockClear(); await save()
  expect([inIt(), say.mock.calls.map(c => String(c[0])), INPUTS.includes(the())]).toEqual([[AVAIL], ['Your name is off this input. ALL AVAIL still counts you when you are free.'], true])
})
