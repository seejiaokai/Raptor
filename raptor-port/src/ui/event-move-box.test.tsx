// @vitest-environment jsdom
/* "⇄ MOVE" BESIDE "EDIT" IN THE SMALL BOX A TAP ON A LEAVE WAR EVENT OPENS, AND NONE IN THE EVENT WINDOW (his D5012), in the whole app: what it takes up, the day tapped, Undo, a phone, a
   quick second press. What ends the move while it waits: event-move-waits.test.tsx, event-move-holidays.test.tsx. Its size on a phone, drawn: e2e/eventfoot-leavewar.spec.ts. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, press, settle, tid } from '../test-support/msq-guard-testkit'
import { BOX, GRID, MOVING, WINDOW, a, box, day, ended, gear, land, move, named, on, one, put, rest, steps, undo, up, waiting, world } from '../test-support/event-move-kit'
import { INPUTS } from '../engine/inputs'
import { getState, holidayAdd } from '../leavewar/state/store'
import { commitInput, draftOf } from './inputedit'
import { OILLIST } from './pops'

withThird()
afterEach(ended)

const key = async (k: string) => { await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: k }) }); await settle() }
const bar = { scope: 'merge', from: a, to: day(16) } as const

describe('D5012: the box', () => {
  it('an admin’s has "⇄ Move", then "Edit", in one look, both reached by Tab in that order', async () => {
    await world([14, 'Camp']); await box(14)
    const all = [...tid('event-peek')!.querySelectorAll('button')]
    expect(all.map(b => [b.dataset.testid, b.textContent, b.className, b.tabIndex])).toEqual([['event-peek-move', '⇄Move', 'evpeek-edit', 0], ['event-peek-edit', 'Edit', 'evpeek-edit', 0]])
    const arrow = all[0]!.querySelector('.mvarr')!; expect([arrow.textContent, arrow.getAttribute('aria-hidden')]).toEqual(['⇄', 'true'])
  })
  it('the first Tab after the event is pressed goes to Move, not through the grid (on the way the page scrolled and the box closed: the walk of 2 Jan 27); inside a window beside it Tab keeps to the window', async () => {
    await world([14, 'Camp']); await box(14); await key('Tab'); expect((document.activeElement as HTMLElement).dataset.testid).toBe('event-peek-move')
    const help = $('#topnav a[data-page="help"]') as HTMLElement; act(() => help.focus()); await key('Tab'); expect(document.activeElement, 'once he has gone on past the box it does not pull him back').toBe(help)
    await key('Escape'); expect(up()).toEqual(GRID); await press(tid(`person-${PID.ranger}`)); await box(14)
    const his = tid('person-window')!.querySelector('button')!; act(() => his.focus()); await key('Tab'); expect(document.activeElement).toBe(his)
  })
  it('a box whose button cannot take the keys (its page is off the screen) leaves Tab alone', async () => {
    await world([14, 'Camp']); await box(14); (tid('event-peek-move') as HTMLButtonElement).disabled = true   // no page is drawn here: a button that refuses the keys stands in for one on a hidden page
    const help = $('#topnav a[data-page="help"]') as HTMLElement; act(() => help.focus()); let free = false; await act(async () => { free = fireEvent.keyDown(help, { key: 'Tab' }) }); expect([free, document.activeElement === help]).toEqual([true, true])
  })
  it('a member’s has neither', async () => {
    await world([14, 'Camp']); await press($('#roleBadge')); expect(getState().role).toBe('member')
    await box(14); expect(tid('event-peek')!.querySelectorAll('button')).toHaveLength(0)
  })
})

describe('D5012: what Move takes up, and the day tapped', () => {
  it('a one-day event: the box closes, no window opens, and it lands on the day tapped in one step, which one Undo takes back', async () => {
    await waiting(); const n = steps(); await land(20); expect([up(), on(a), on(day(20)), steps()]).toEqual([GRID, null, ['Camp', 'free'], n + 1])
    await undo(); expect([on(a), on(day(20)), steps()]).toEqual([['Camp', 'free'], null, n])
  })
  it('one merged bar, tapped on its middle: from its first day to its last', async () => {
    await world([14, 'Camp', bar]); await one(tid(`event-band-0-${a}`)!, 'mouse', 500); expect(up()).toEqual(BOX); await press(tid('event-peek-move')); expect(up()).toEqual(MOVING)
    await land(21); expect([on(a), on(day(16)), on(day(21))]).toEqual([null, null, ['Camp', 'free', day(21), day(23)]])
  })
  it('one day of a word repeated on several: that day alone, the others stay', async () => {
    await world([14, 'Camp', { ...bar, scope: 'repeat' }]); await move(15); await land(21)
    expect([14, 15, 16, 21].map(n => on(day(n)))).toEqual([['Camp', 'free'], null, ['Camp', 'free'], ['Camp', 'free']])
  })
  it('an event named by its preset: moved, it has neither kind nor letters of its own, so it follows the preset still', async () => {
    await world([14, 'PH', { kind: null }]); await move(14); await land(21); const d = getState().period.days.find(x => x.date === day(21))!
    expect([d.events[0], d.eventKinds?.[0] ?? null, d.eventShorts?.[0] ?? null]).toEqual(['PH', null, null])
  })
  it('changed, saved, then moved: as last saved; Undo takes back the move, then the change', async () => {
    await world([14, 'Camp']); const n = steps(); await box(14); await press(tid('event-peek-edit')); await named('Camp A'); await press(tid('event-apply'))
    await move(14); await land(20); expect([on(a), on(day(20)), steps()]).toEqual([null, ['Camp A', 'free'], n + 2])
    await undo(); expect([on(a), on(day(20))]).toEqual([['Camp A', 'free'], null]); await undo(); expect(on(a)).toEqual(['Camp', 'free'])
  })
  it('a day that is taken: the bar says why, the move stays on, and another day takes it', async () => {
    await waiting(); await put(day(20), 'Visit'); await land(20); expect([up(), tid('event-move-banner')!.textContent]).toEqual([MOVING, expect.stringContaining('Those days already carry an event on this line.')])
    await land(21); expect([up(), on(day(20)), on(day(21))]).toEqual([GRID, ['Visit', null], ['Camp', 'free']])
  })
  it('on a phone: the day is shown first, and Confirm moves it', async () => {
    const mm = (window as any).matchMedia
    ;(window as any).matchMedia = (q: string) => ({ matches: /max-width:\s*(700|1050|620|1099|820)px/.test(q), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })
    try {
      await waiting(); expect(tid('event-move-confirm')).toBeNull(); await land(20); expect([on(a), tid('event-move-confirm') !== null]).toEqual([['Camp', 'free'], true])
      await press(tid('event-move-confirm')); expect([up(), on(a), on(day(20))]).toEqual([GRID, null, ['Camp', 'free']])
    } finally { (window as any).matchMedia = mm }
  })
  it.each<[string, () => Promise<void>]>([['Cancel', () => press(tid('event-move-cancel'))], ['Escape', () => key('Escape')]])('%s ends the move, nothing written', async (_what, end) => {
    await waiting(); const n = steps(); await end(); expect([up(), on(a), steps()]).toEqual([GRID, ['Camp', 'free'], n])
  })
})

describe('D5012: the event window has no Move', () => {
  const none = () => { expect(up()).toEqual(WINDOW); expect([...document.querySelectorAll('.evactions button')].map(b => b.textContent)).toEqual(['Save', 'Delete']) }
  it('opened from the grid, untouched and with something changed', async () => { await world([14, 'Camp']); await box(14); await press(tid('event-peek-edit')); none(); await named('Camp A'); none() })
  it('opened from the Events list', async () => { await world([14, 'Camp']); await gear('settings-events'); await press(tid(`evedit-0-${a}`)); none() })
})

/* (what lies under the box is the grid: the move's bar stands at the screen's foot) */
it.each(['touch', 'mouse'] as const)('D5012: a quick second press on Move, %s: the day of the grid under it is not pressed, and the move waits', async kind => {
  await world([14, 'Camp']); await box(14); await rest(); const first = performance.now(); await one(tid('event-peek-move')!, kind, 300, 1, first)
  await one($(`[data-testid="event-0-${day(20)}"]`)!, kind, 300, 2, first + 150); expect([up(), on(a), on(day(20))]).toEqual([MOVING, ['Camp', 'free'], null])
})

it('D5012: the OIL list of a new public holiday up over the grid, the move waiting beneath it: Escape closes the list, a second ends the move', async () => {
  const FRI = day(17)
  await app('hunter')
  await doing(() => { INPUTS.length = 0; expect(commitInput(null, draftOf({ person: PID.ranger, type: 'Duty', title: 'Gate', date: 'Jul 17', yr: 2026, allday: true, remarks: '' }), [PID.ranger])).toBe(true) })
  await goLeaveWar(); await put(a, 'Camp', { kind: 'free' }); await move(14)
  await doing(() => { expect(holidayAdd({ kind: 'ph', name: 'Fair', from: FRI, to: FRI })).toEqual({ ok: true }) }); expect([up(), OILLIST?.from]).toEqual([MOVING, FRI])
  await key('Escape'); expect([up(), OILLIST], 'the list first').toEqual([MOVING, null])
  await key('Escape'); expect([up(), on(a)], 'then the move').toEqual([GRID, ['Camp', 'free']])
})

/* His own window (his name pressed on the grid) leaves the grid working: a waiting move took it for a window that covers the grid, and dropped every tap (the code read of 2 Jan 27) */
describe('D5012: a man’s own window open beside the grid, and the move lands all the same', () => {
  const beside = async () => { await world([14, 'Camp']); await press(tid(`person-${PID.ranger}`)); expect(tid('person-window'), 'his window is up').not.toBeNull(); await rest(); await move(14); await rest() }
  it('a day of the Event row', async () => { await beside(); await land(20); expect([on(a), on(day(20)), up(), tid('person-window') !== null]).toEqual([null, ['Camp', 'free'], GRID, true]) })
  /* an empty spot of the page ends the move, his window open or not (D262); what closes a document over the page, and a press begun in his window and let go outside it (the browser gives that click to
     what holds both), is no empty spot */
  const where = { clientX: 900, clientY: 5 }, click = async (from: Element, to: Element) => { await act(async () => { fireEvent.pointerDown(from, where); fireEvent.pointerUp(to, where); fireEvent.click(to, { ...where, detail: 1 }) }); await settle() }
  it('a document’s dark surround, and a press begun in the window, leave the move waiting; an empty spot ends it', async () => {
    await beside(); const page = document.getElementById('page-leavewar')!
    await click($('#docViewPop')!, $('#docViewPop')!); expect(up(), 'the document').toEqual(MOVING)
    await click(tid('person-window')!.querySelector('.m5-body')!, page); expect(up(), 'begun in his window').toEqual(MOVING)
    await click(page, page); expect([up(), on(a), tid('person-window') !== null], 'an empty spot').toEqual([GRID, ['Camp', 'free'], true])
  })
  it('a day of a man’s row', async () => { await beside(); await one(tid(`cell-${PID.ranger}-${day(20)}`)!, 'mouse', 900); expect([on(a), on(day(20)), up()]).toEqual([null, ['Camp', 'free'], GRID]) })
})

const asPhone = async (run: () => Promise<void>) => {
  const mm = window.matchMedia
  window.matchMedia = ((q: string) => ({ matches: /max-width:\s*(700|1050|620|1099|820)px/.test(q), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
  try { await run() } finally { window.matchMedia = mm }
}

it('D5012: on a phone its own day tapped says so at once, with no Confirm that could not work; the next day tapped is offered', async () => {
  await asPhone(async () => {
    await waiting(); await rest(); await land(14); expect([up(), tid('event-move-confirm'), on(a)]).toEqual([MOVING, null, ['Camp', 'free']]); expect(tid('event-move-banner')!.textContent).toContain('Nothing to move.')
    await land(20); expect(tid('event-move-confirm')).not.toBeNull(); expect(tid('event-move-banner')!.textContent).not.toContain('Nothing to move.')
  })
})

it('D5012: on a phone a merged bar’s own first day, tapped on the other Event row, offers no Confirm either, and the bar stays', async () => {
  await asPhone(async () => {
    await world([14, 'Camp', bar]); await move(14); await rest(); await one(tid(`event-1-${a}`)!, 'touch', 310)
    expect([up(), tid('event-move-confirm'), document.querySelectorAll('.mvland').length, on(a)]).toEqual([MOVING, null, 0, ['Camp', 'free', a, day(16)]])
  })
})

/* the box hangs from the event's own edge, below it or above it, so no height of its own (taller buttons, a name on two lines) can push it over the event or off the screen */
it.each([['low', 652, 'above'], ['high', 200, 'below']] as const)('D5012: an event %s on the screen: the box stands clear of it', async (_, bottom, side) => {
  await world([14, 'Camp']); const cell = tid(`event-0-${a}`)!, top = bottom - 24
  cell.getBoundingClientRect = () => ({ left: 40, right: 70, top, bottom, width: 30, height: 24, x: 40, y: top, toJSON() {} }) as DOMRect
  await box(14); const s = tid('event-peek')!.style
  expect([s.top, s.transform]).toEqual(side === 'above' ? [`${top - 6}px`, 'translateY(-100%)'] : [`${bottom + 6}px`, ''])
})
