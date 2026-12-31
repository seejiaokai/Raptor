// @vitest-environment jsdom
/* THE HOLIDAYS FORM'S STATUS ROW ANSWERS FOR NOW, NOT FOR THE LAST PRESS (his D4740, D4741; the design of 28 Dec 26 after two readers' finds).
   The green line names a published day exactly when a Save pressed now, or the wait's own Save, puts it out of date; a refusal stands
   as long as it is true. The form, the grid behind it and the Leave War's Settings are pressed as a person presses them. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { resetSched, setDayApproved, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { createWar, deleteEvent, getState, holidayAdd, lwRedo, lwUndo, saveEvent, selectWar } from '../leavewar/state/store'
import { dayFacts } from '../leavewar/sync'
import { Topbar } from '../leavewar/ui/Chrome'
import { Matrix } from '../leavewar/ui/Matrix'
import { loadWeek, notify } from '../state/store'
import { setPage } from '../state/view'
import { DaysWindow } from './DaysWindow'
import { formCount } from './guard'
import { setDaysWin } from './pops'

useMsqWorld()
const el = (id: string) => screen.getByTestId(id)
const q = (id: string) => screen.queryByTestId(id)
const press = (id: string) => fireEvent.click(el(id), { detail: 1 })
const said = () => ({ green: q('hol-outdate')?.textContent ?? null, why: q('hol-err')?.textContent ?? null })
const rows = () => el('win-holiday').querySelectorAll('p.hol-saved,p.every-err').length
/** the week loaded and its Monday to Friday published */
const published = (week: string) => act(() => {
  loadWeek(week)
  for (let i = 0; i < 5; i++) { Object.assign(signOf(i), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); setDayApproved(i, true) }
})
const form = (day: string) => {
  act(() => { setDaysWin(day); notify() })
  if (q('days-tab-holidays')) press('days-tab-holidays')
  press('hol-add')
}
const pick = (...days: string[]) => {
  for (const d of days) {
    for (let i = 0; i < 40 && !q(`holcal-day-${d}`); i++) press(el('holcal').dataset.month! < d.slice(0, 7) ? 'holcal-next' : 'holcal-prev')
    press(`holcal-day-${d}`)
  }
}
beforeEach(() => { resetSched(); stashClear(); signInAs('saber') })
afterEach(() => { cleanup(); setDaysWin(null); act(() => { loadWeek('13/07/2026') }) })

describe('Every Event row used on a published day, and one freed while the form is open', () => {
  const WED = '2026-07-15', LINE = 'Wed 15 Jul is already published. Publish it again so the crew earn OIL.'
  beforeEach(() => {
    published('13/07/2026'); setPage('leavewar'); render(<><Topbar /><Matrix /><DaysWindow /></>)
    expect(getState().eventRows).toBe(2)
    for (const n of [0, 1]) { press(`event-${n}-${WED}`); press('event-quick-3'); press('event-apply') }
  })
  const addRow = () => { press('settings-open'); press('event-add'); press('settings-close') }
  const free = { 'an event deleted on the grid': () => { press(`event-0-${WED}`); press('event-peek-edit'); press('event-delete') }, 'an Event row added in Settings': addRow }

  it.each(Object.entries(free))('Save refused first, then %s: the refusal goes and the day is named, before Save goes through', (_, way) => {
    form(WED); pick(WED)
    expect(said(), 'no row free: Save would refuse').toEqual({ green: null, why: null })
    press('hol-save')
    expect(said().why).toMatch(/Every Event row/)
    way()
    expect(said()).toEqual({ green: LINE, why: null })
    expect(rows(), 'one status row').toBe(1)
    press('hol-save')
    expect(dayFacts(WED).kind).toBe('ph')
  })
  it.each(Object.entries(free))('no Save yet, %s: the day is named', (_, way) => {
    form(WED); pick(WED); way()
    expect(said()).toEqual({ green: LINE, why: null })
  })
  it('the only free row taken away in Settings: the day is named no longer', () => {
    addRow(); form(WED); pick(WED)
    expect(said().green).toBe(LINE)
    press('settings-open'); press('event-remove'); press('settings-close')
    expect(said().green).toBeNull()
    press('hol-save')
    expect(said().why).toMatch(/Every Event row/)
  })
  it('"#" for the short form: the refusal is still true on another month, and goes with the next change', () => {
    addRow(); form(WED); pick(WED)
    fireEvent.change(el('hol-short'), { target: { value: '#' } }); press('hol-save')
    const why = said().why
    expect(why).toBeTruthy()
    press('holcal-next')
    expect(said()).toEqual({ green: null, why })
    fireEvent.change(el('hol-short'), { target: { value: 'ND' } })
    expect(said()).toEqual({ green: LINE, why: null })
  })
})

describe('Dates that can never be one holiday, as a leave period stands inside them', () => {
  const jan = (n: number) => `2028-01-${String(n).padStart(2, '0')}`
  const open = () => { setPage('viewsched'); render(<DaysWindow />); form(jan(3)) }
  beforeEach(() => published('03/01/2028'))

  it('a period of one day inside them: no day named, refused at once and never kept', () => {
    expect(createWar('Exercise', jan(5), jan(5))).toBe('created')
    open(); pick(jan(4))
    expect(said().green, 'one day that no period covers is kept, so it is named').toMatch(/Tue 4 Jan/)
    pick(jan(6))
    expect(said().green).toBeNull()
    press('hol-save')
    expect(said().why, 'it ends inside them too, so there are three parts: the sentence true for any number').toBe('Those dates run into 5 Jan 28, the start of the leave period “Exercise” — add each part as its own holiday.')
    expect(q('hol-waiting')).toBeNull()
  })
  it('a period that starts inside them and holds the rest: its two parts are named, each a holiday of its own (his D4741)', () => {
    createWar('Exercise', jan(5), jan(9)); open(); pick(jan(3), jan(7)); press('hol-save')
    expect(said()).toEqual({ green: null, why: 'The leave period “Exercise” starts on 5 Jan 28, inside those dates. Add 3–4 Jan and 5–7 Jan as two holidays.' })
    expect(q('hol-waiting')).toBeNull()
  })
  it('two periods with a gap: only dates that lie whole in one of them, or whole in the gap, are named', () => {
    createWar('First', jan(1), jan(3)); createWar('Second', jan(7), jan(9)); open()
    const named = (a: number, b: number) => { pick(jan(a), ...(b === a ? [] : [jan(b)])); const g = said().green; if (b === a) pick(jan(a)); return !!g }
    expect(named(3, 7)).toBe(false); expect(named(4, 7)).toBe(false); expect(named(3, 4)).toBe(false)
    expect(named(4, 6)).toBe(true)
  })
  it('kept for want of a period, then one made inside its dates: it says so, and neither waits nor saves itself any more', () => {
    open(); pick(jan(3), jan(7)); press('hol-save')
    expect(q('hol-waiting')).toBeTruthy()
    expect(said().green, 'kept: its days are named').toMatch(/Mon 3 Jan/)
    act(() => { createWar('Exercise', jan(4), jan(6)) })
    expect(said()).toEqual({ green: null, why: 'Those dates run into 4 Jan 28, the start of the leave period “Exercise” — add each part as its own holiday.' })
    expect(q('hol-waiting')).toBeNull()
    expect([3, 4, 5, 6, 7].map(n => dayFacts(jan(n)).kind)).toEqual([null, null, null, null, null])
  })
  it('kept, then a period made round all of them: saved by itself, once', () => {
    open(); pick(jan(4), jan(6)); press('hol-save')
    act(() => { createWar('Exercise', jan(1), jan(9)) })
    expect(q('win-holiday')).toBeNull()
    expect([3, 4, 5, 6, 7].map(n => dayFacts(jan(n)).kind)).toEqual([null, 'ph', 'ph', 'ph', null])
  })
  it('from a year with no period into one that has it: refused at once, not promised to save itself', () => {
    open(); pick('2025-12-31', '2026-01-02'); press('hol-save')
    expect(said().why).toMatch(/^The leave period “.+” starts on 1 Jan 26, inside those dates\. Add 31 Dec and 1–2 Jan as two holidays\.$/)
    expect(q('hol-waiting')).toBeNull()
    expect(q('hol-wait-create')).toBeNull()
  })
})

/* THE FORM REMEMBERS ONLY THE REASON IT WAS LAST GIVEN, and says it while the writer still gives it (the design of 28 Dec 26, picked of two
   made blind: his D4597). A press that changes nothing takes nothing down. */
describe('Kept for want of a period: only a real change ends the wait, and an ended wait never starts again by itself', () => {
  const jan = (n: number) => `2028-01-${String(n).padStart(2, '0')}`
  const kinds = (...n: number[]) => n.map(d => dayFacts(jan(d)).kind)
  const type = (id: string, value: string) => fireEvent.change(el(id), { target: { value } })
  const undoWar = () => act(() => { lwUndo(); notify() })
  beforeEach(() => { published('03/01/2028'); setPage('viewsched'); render(<DaysWindow />); form(jan(3)) })
  it('On grid’s suggested word rubbed out ends it: nothing is saved by itself later', () => {
    pick(jan(4)); press('hol-save'); expect(q('hol-waiting')).not.toBeNull()
    fireEvent.change(el('hol-short'), { target: { value: '' } }); expect(q('hol-waiting')).toBeNull()
    act(() => { createWar('JAN - DEC 28', '2028-01-01', '2028-12-31'); notify() })
    expect(dayFacts(jan(4)).kind).not.toBe('ph'); expect(q('win-holiday')).not.toBeNull()
  })

  it('the lit kind and the same day pressed again: still kept, and saved once when its year is made', () => {
    pick(jan(4)); press('hol-save')
    press('hol-kind-ph'); press(`holcal-day-${jan(4)}`)
    expect(q('hol-waiting'), 'nothing changed, so it is still kept').toBeTruthy()
    press('hol-wait-create')
    expect(q('win-holiday')).toBeNull()
    expect(kinds(3, 4, 5)).toEqual([null, 'ph', null])
  })
  it('a name typed and taken out again is a change: the wait is over, and nothing is saved unasked', () => {
    pick(jan(4)); press('hol-save')
    type('hol-name', 'X'); type('hol-name', '')
    expect(q('hol-waiting')).toBeNull()
    act(() => { createWar('Whole', jan(1), jan(31)) })
    expect(q('win-holiday')).toBeTruthy()
    expect(kinds(4)).toEqual([null])
  })
  it.each([['inside them', 5, 5, /run into/], ['over their first days', 1, 4, /run past/]] as const)('a period made %s, then undone: the days are named again, and it saves itself only after a new Save', (_, a, b, no) => {
    pick(jan(3), jan(7)); press('hol-save')
    const green = said().green
    expect(green).toMatch(/Mon 3 Jan/)
    act(() => { createWar('Exercise', jan(a), jan(b)) })
    expect(said()).toEqual({ green: null, why: expect.stringMatching(no) })
    undoWar()
    expect(said()).toEqual({ green, why: null })
    expect(q('hol-waiting'), 'the wait does not start again by itself').toBeNull()
    act(() => { createWar('Whole', jan(1), jan(9)) })
    expect(q('win-holiday'), 'nor is it saved unasked').toBeTruthy()
    expect(kinds(3, 5, 7)).toEqual([null, null, null])
    undoWar()
    press('hol-save')
    expect(q('hol-waiting')).toBeTruthy()
    act(() => { createWar('Whole', jan(1), jan(9)) })
    expect(q('win-holiday')).toBeNull()
    expect(kinds(3, 5, 7)).toEqual(['ph', 'ph', 'ph'])
  })
  /* WHAT IS SAID HANGS ABOVE THE BUTTONS AND TAKES NO ROOM IN THE FORM (his D4741): the one figure kept is its tallest yet, read whenever it changes height, though
     nothing is drawn anew (a phone turned, 29 Dec 26) */
  it('the space under the dates is as tall as what is said has ever been', () => {
    let tall = 0
    const told = new Set<() => void>()
    vi.stubGlobal('ResizeObserver', class {
      cb: () => void
      constructor(cb: () => void) { this.cb = cb }
      observe(e: Element) { if (e.matches('.hol-room')) told.add(this.cb) }
      unobserve() {}
      disconnect() { told.delete(this.cb) }
    })
    const high = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return this.matches('.hol-room') && this.childElementCount ? tall : 0 })
    const stands = (h: number) => { tall = h; told.forEach(cb => cb()); return document.querySelector<HTMLElement>('.hol-form')!.style.getPropertyValue('--room') }
    try {
      press('hol-cancel'); press('hol-add')
      pick(jan(4)); tall = 56; press('hol-save')
      expect(stands(56), 'said with the phone on its side').toBe('56px')
      expect(stands(177), 'turned upright: the same words, taller, nothing pressed').toBe('177px')
      pick(jan(5)); expect(q('hol-waiting')).toBeNull()
      expect(stands(42), 'the amber box gone: its room stays').toBe('177px')
      press('hol-cancel'); press('hol-add')
      expect(stands(0), 'opened again: nothing kept').toBe('')
    } finally { high.mockRestore(); vi.unstubAllGlobals() }
  })
  /* HOW MUCH MAY BE SAID GOES BY THE FORM'S OWN WINDOW, never by the screen (29 Dec 26): a drag, a turn or a smaller browser makes that window shorter, and nothing is drawn anew */
  it('the room the window leaves above the buttons, and the room its scroll bar takes, are read whenever the window or the buttons change', () => {
    let high = 235, foot = 67, wide = 363
    const told = new Map<Element, () => void>()
    vi.stubGlobal('ResizeObserver', class {
      cb: () => void
      constructor(cb: () => void) { this.cb = cb }
      observe(e: Element) { told.set(e, this.cb) }
      unobserve() {}
      disconnect() { for (const [e, cb] of told) if (cb === this.cb) told.delete(e) }
    })
    const is = (n: HTMLElement, c: string) => n.matches(`.holwin ${c}`)
    const spies = [
      vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) { return is(this as HTMLElement, '.win-body') ? high : 0 }),
      vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) { return is(this as HTMLElement, '.win-body') ? wide : 0 }),
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return is(this, '.win-body') ? 378 : 0 }),
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return is(this, '.hol-foot') ? foot : 0 }),
    ]
    const tell = (c: string) => { const n = document.querySelector(`.holwin ${c}`)!; expect(told.has(n), `${c} is watched`).toBe(true); told.get(n)!() }
    const says = () => [document.querySelector<HTMLElement>('.hol-form')!.style.getPropertyValue('--left'), document.querySelector<HTMLElement>('.holwin .win-body')!.style.getPropertyValue('--bar')]
    try {
      press('hol-cancel'); press('hol-add')
      expect(says(), 'opened').toEqual(['168px', '15px'])
      high = 168; tell('.win-body')
      expect(says(), 'dragged lower: the window shorter, nothing pressed in the form').toEqual(['101px', '15px'])
      foot = 107; tell('.hol-foot')
      expect(says(), 'the buttons on two rows').toEqual(['61px', '15px'])
      high = 90; wide = 378; tell('.win-body')
      expect(says(), 'no room at all, and a bar that floats').toEqual(['0px', '0px'])
    } finally { spies.forEach(x => x.mockRestore()); vi.unstubAllGlobals() }
  })
  it('the foot is the last thing in the form: what is said, then the buttons, and an empty one draws nothing', () => {
    const foot = document.querySelector('.hol-form')!.lastElementChild!
    expect([foot.className, [...foot.children].map(c => c.classList[c.classList.length - 1])]).toEqual(['hol-foot', ['hol-room', 'hol-acts']])
    expect(foot.previousElementSibling!.className).toBe('hol-gap')
    expect(el('hol-room').childNodes.length, 'nothing said yet').toBe(0)
    pick(jan(4)); press('hol-save')
    expect([...el('hol-room').children].map(c => (c as HTMLElement).dataset.testid ?? c.className), 'the three together, inside the foot').toEqual(['hol-outdate', 'hol-err', 'hol-wait'])
  })
})

/* "SAVED: …" ONLY WHILE THAT HOLIDAY IS THERE AS IT WAS SAVED (his D4741) */
describe('"Saved: …" after "Save and add another"', () => {
  const FRI = '2026-07-17', saved = () => q('hol-saved')?.textContent ?? null
  const add = (name: string) => { fireEvent.change(el('hol-name'), { target: { value: name } }); pick(FRI); press('hol-save-more') }
  beforeEach(() => { setPage('leavewar'); render(<><Topbar /><Matrix /><DaysWindow /></>); form(FRI) })
  it('goes at an Undo, and is back at the Redo', () => {
    add('Two'); expect(saved()).toBe('Saved: Two, Fri 17 Jul.')
    act(() => { lwUndo(); notify() }); expect(saved()).toBeNull()
    act(() => { lwRedo(); notify() }); expect(saved()).toBe('Saved: Two, Fri 17 Jul.')
  })
  /* the record itself is asked for, never the list, where a twin, a longer bar or a neighbour's name answered for it */
  it('saved twice on one day: the second gone, by Undo, by its delete or as an Off day, takes it down though its twin stands', () => {
    add('Two'); add('Two'); expect(saved()).toBe('Saved: Two, Fri 17 Jul.')
    act(() => { lwUndo(); notify() }); expect(saved()).toBeNull()
    act(() => { lwRedo(); notify() }); expect(saved()).toBe('Saved: Two, Fri 17 Jul.')
    act(() => { deleteEvent(1, FRI); notify() }); expect(saved()).toBeNull()
    act(() => { lwUndo(); notify() }); expect(saved()).toBe('Saved: Two, Fri 17 Jul.')
    act(() => { saveEvent({ line: 1, date: FRI, scope: 'day', text: 'Two', kind: 'free' }); notify() }); expect(saved()).toBeNull()
  })
  it('a run saved so, then made longer on the grid: the dates it names are not the holiday any more', () => {
    fireEvent.change(el('hol-name'), { target: { value: 'Three' } }); pick('2026-07-15', '2026-07-16'); press('hol-save-more')
    expect(saved()).toBe('Saved: Three, Wed 15 – Thu 16 Jul.')
    act(() => { saveEvent({ line: 0, date: '2026-07-15', scope: 'merge', from: '2026-07-15', to: FRI, text: 'Three', kind: 'off' }); notify() }); expect(saved()).toBeNull()
    act(() => { lwUndo(); notify() }); expect(saved()).toBe('Saved: Three, Wed 15 – Thu 16 Jul.')
  })
  const RUN = ['2026-07-20', '2026-07-22'] as const, addRun = () => { fireEvent.change(el('hol-name'), { target: { value: 'Run' } }); pick(...RUN); press('hol-save-more') }
  it('two runs alike, the second undone; one shortened from its front on the grid', () => {
    addRun(); addRun(); expect(saved()).toBe('Saved: Run, Mon 20 – Wed 22 Jul.')
    act(() => { lwUndo(); notify() }); expect(saved(), 'its twin on the row above is not it').toBeNull()
    addRun(); expect(saved()).toBe('Saved: Run, Mon 20 – Wed 22 Jul.')
    act(() => { saveEvent({ line: 1, date: RUN[0], scope: 'merge', from: '2026-07-21', to: RUN[1], text: 'Run', kind: 'off' }); notify() }); expect(saved()).toBeNull()
  })
  it('in a leave period that is not the one on the grid: said, gone at its Undo, back at Redo', () => {
    const shown = getState().currentId
    act(() => { createWar('JAN - DEC 28', '2028-01-01', '2028-12-31'); selectWar(shown); notify() })
    pick('2028-01-04'); press('hol-save-more')
    expect([saved(), getState().currentId]).toEqual(['Saved: PH, Tue 4 Jan.', shown])
    act(() => { lwUndo(); notify() }); expect(saved()).toBeNull()
    act(() => { lwRedo(); notify() }); expect(saved()).toBe('Saved: PH, Tue 4 Jan.')
  })
  it('the same word in other letters on the day before, deleted, takes nothing down', () => {
    act(() => { holidayAdd({ kind: 'ph', name: 'Founders', from: '2026-07-16', to: '2026-07-16' }) })
    add('FOUNDERS'); expect(saved()).toBe('Saved: FOUNDERS, Fri 17 Jul.')
    act(() => { deleteEvent(0, '2026-07-16'); notify() }); expect(saved()).toBe('Saved: FOUNDERS, Fri 17 Jul.')
  })
  it('On grid’s suggested word rubbed out is a change in the form like any other', () => {
    add('Two'); fireEvent.change(el('hol-short'), { target: { value: '' } })
    expect(saved()).toBeNull(); expect((el('hol-short') as HTMLInputElement).value).toBe('')
  })
  it('goes when it is deleted on the grid', () => {
    add(''); expect(saved()).toBe('Saved: PH, Fri 17 Jul.')
    press(`event-0-${FRI}`); press('event-peek-edit'); press('event-delete')
    expect(saved()).toBeNull()
  })
  it('goes when it is made an Off day on the grid', () => {
    add(''); press(`event-0-${FRI}`); press('event-peek-edit'); press('event-quick-1'); press('event-apply')
    expect(dayFacts(FRI).kind).toBe('off')
    expect(saved()).toBeNull()
  })
  it('stays while another holiday comes and goes, and joins the same word on the day beside it', () => {
    act(() => { holidayAdd({ kind: 'ph', name: '', from: '2026-07-16', to: '2026-07-16' }) })
    add(''); expect(saved(), 'read with the 16th as one run').toBe('Saved: PH, Fri 17 Jul.')
    act(() => { holidayAdd({ kind: 'ph', name: 'Other', from: '2026-07-22', to: '2026-07-22' }) }); expect(saved()).toBe('Saved: PH, Fri 17 Jul.')
    act(() => { lwUndo(); notify() }); expect(saved()).toBe('Saved: PH, Fri 17 Jul.')
    act(() => { lwUndo(); notify() }); expect(saved()).toBeNull()
  })
})

describe('A holiday deleted on the grid while its own line is open', () => {
  const WED = '2026-07-15', LINE = 'Wed 15 Jul is already published. Publish it again so the crew earn OIL.'
  const GONE = 'That holiday is no longer there — it was changed on the Leave War.'
  beforeEach(() => {
    published('13/07/2026'); setPage('leavewar'); render(<><Topbar /><Matrix /><DaysWindow /></>)
    press(`event-0-${WED}`); press('event-quick-1'); press('event-apply')
    act(() => { setDaysWin(WED); notify() })
    if (q('days-tab-holidays')) press('days-tab-holidays')
    fireEvent.click(document.querySelector(`.hol-line[data-from="${WED}"]`)!, { detail: 1 })
    press('hol-kind-ph')
    expect(said().green).toBe(LINE)
    press(`event-0-${WED}`); press('event-peek-edit'); press('event-delete')
  })
  it('Delete refused, then the holiday is back by Undo: the refusal goes, the day is named, and Save goes through', () => {
    press('hol-delete')
    expect(said()).toEqual({ green: null, why: GONE })
    act(() => { lwUndo(); notify() })
    expect(dayFacts(WED).kind).toBe('off')
    expect(said()).toEqual({ green: LINE, why: null })
    press('hol-save')
    expect(dayFacts(WED).kind).toBe('ph')
  })
  it('Delete refused twice, the messages swiped between: its reason from the top, as Save brings it', () => {
    press('hol-delete'); el('hol-room').scrollTop = 40
    press('hol-delete'); expect([said().why, el('hol-room').scrollTop]).toEqual([GONE, 0])
  })
  it('with a short form that is none in the box, Delete still says why it was refused', () => {
    fireEvent.change(el('hol-short'), { target: { value: '#' } }); press('hol-delete')
    expect(said().why).toBe(GONE)
  })
})

/* ITS CHANGED BOXES (his D3613): On grid of a holiday opened to be changed counts only while it differs from what it held */
it('a holiday opened to be changed: no box counted, On grid rubbed out one, typed back none', () => {
  const FRI = '2026-07-17', boxes = () => formCount('holiday')?.boxes
  setPage('viewsched'); render(<DaysWindow />)
  act(() => { holidayAdd({ kind: 'ph', name: 'National Day', from: FRI, to: FRI, short: 'XX' }); setDaysWin(FRI); notify() })
  if (q('days-tab-holidays')) press('days-tab-holidays')
  fireEvent.click(document.querySelector(`.hol-line[data-from="${FRI}"]`)!); expect(boxes()).toBe(0)
  fireEvent.change(el('hol-short'), { target: { value: '' } }); expect(boxes()).toBe(1)
  fireEvent.change(el('hol-short'), { target: { value: 'xx' } }); expect(boxes()).toBe(0)
})

/* THE MESSAGES SWIPED INSIDE THEIR OWN SPACE (his D4746, D4748; the two reads of 30 Dec 26, their tests). What is newly said shows from its first line, every press of Save brings the
   reason back, and nothing else takes a swipe away. jsdom lays nothing out: the swipe is the box's own scroll; what is seen is in e2e/leavewar.spec.ts, "why Save did not save is in sight" */
describe('the messages swiped', () => {
  const jan = (d: number) => `2028-01-${String(d).padStart(2, '0')}`, top = () => el('hol-room').scrollTop
  const swipe = () => { el('hol-room').scrollTop = 40; expect(top(), 'the premise: swiped').toBe(40) }
  beforeEach(() => { published('03/01/2028'); setPage('leavewar'); render(<><Topbar /><Matrix /><DaysWindow /></>); form(jan(3)) })
  it('another published day picked: its line from the top', () => {
    pick(jan(3), jan(6)); swipe(); pick(jan(4)); expect(said().green).not.toBeNull(); expect(top()).toBe(0)
  })
  it('Save refused, and Save again with nothing changed: the reason from the top, both times', () => {
    pick(jan(3), jan(6)); swipe(); press('hol-save'); expect(q('hol-waiting')).not.toBeNull(); expect(top()).toBe(0)
    swipe(); press('hol-save'); expect(top()).toBe(0)
  })
  it('it stays through a redraw, the lit kind, a month turned, a finger on Create, and typing under the green line', () => {
    pick(jan(4)); press('hol-save'); swipe()
    act(() => notify()); expect(top(), 'a redraw').toBe(40)
    press('hol-kind-ph'); expect(top(), 'the lit kind').toBe(40)
    press('holcal-next'); expect(top(), 'a month turned').toBe(40); press('holcal-prev')
    fireEvent.pointerDown(el('hol-wait-create')); expect(top(), 'a finger on Create').toBe(40)
    pick(jan(5)); swipe()
    fireEvent.change(el('hol-name'), { target: { value: 'New' } }); expect(said().green).not.toBeNull(); expect(top(), 'typing').toBe(40)
  })
  /* it stayed until 31 Dec 26: his D4832, newer, has the messages back at their first line whenever the form says something new, and the button's words are part of what it says */
  it('the wait\'s own button changes its words: from the top, and Create pressed there saves and closes', () => {
    pick(jan(4)); press('hol-save'); swipe()
    act(() => { createWar('Later', '2028-03-01', '2028-04-30'); notify() }); expect(q('hol-wait-period')).not.toBeNull(); expect(top()).toBe(0); swipe()
    act(() => { lwUndo(); notify() }); expect(q('hol-wait-create')).not.toBeNull(); expect(top()).toBe(0); swipe()
    press('hol-wait-create'); expect(q('win-holiday')).toBeNull()
  })
})
