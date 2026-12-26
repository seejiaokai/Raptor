// @vitest-environment jsdom
/* A WEEK LEFT WITH THE CARET STILL IN A BOX ([INTIME-WEEK-STEP-CARET], found 22 Dec 26; the rule: state/store.ts loadWeek). A
   box names a day and a place, never a week. On his phone a swipe past Sunday or Monday moves the caret nowhere, so the week
   changed under the box, and once the caret left, its words were written on the same day and place of the week come to.
   What stands in the box is saved in the week being left, before the week changes.
   Every road here is the road itself: a finger's touches on the week, the strip pulled past its end as Safari reports it, a
   tap on next week's preview, the calendar's own keys, the slide along the board's day chips. The buttons that change the
   week leave the box by the rule of ui/textedit.ts (ui/intimepress.test.tsx). */
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { DAYS } from '../engine/data'
import { ELOG } from '../engine/editlog'
import { SCHED, dayCurVer, dayPendCount, daySigned, setSign } from '../engine/publish'
import { curDraftId, dayDrafts } from '../engine/drafts'
import { TIME_TXT } from '../engine/slots'
import { CURWEEK } from '../engine/waves'
import { weekBundle } from '../engine/weeks-data'
import { stashClear, stashDays } from '../engine/weekstash'
import { loadWeek, notify, weekDirty, writeText } from '../state/store'
import { installGlobalUndo } from '../state/undo-wire'
import * as view from '../state/view'
import { _resetTimeline } from '../undo/timeline'
import { boardWeekStep } from './board'
import { editingText } from './textedit'
import { $, L, W, board, caret, click, fill, focus, key, publish, schedPage, tick } from './schedpage-testkit'

const PHONE = 400, NOW = '13/07/2026', NEXT = '20/07/2026', PREV = '06/07/2026', TYPED = 'VL IN TIME 0900', KEPT = 'VL IN TIME 09:00'
const width = (w: number) => Object.defineProperty(window, 'innerWidth', { value: w, configurable: true, writable: true })
const wide = window.innerWidth
beforeEach(() => { width(PHONE); stashClear() })
schedPage()
/* this week already holds a change of its own, so it is kept as it is left, whatever a test does next */
beforeEach(async () => { await act(async () => { writeText('dn:1.0', 'NOTE') }); await tick() })
afterEach(async () => { vi.restoreAllMocks(); if (String(CURWEEK) !== NOW) await act(async () => { loadWeek(NOW) }); width(wide) })

/* the seven days as a phone lays them out: a screen each */
const strip = (at: number) => {
  const w = $('#eWeek')
  Object.defineProperty(w, 'scrollWidth', { value: 7 * PHONE, configurable: true }); Object.defineProperty(w, 'clientWidth', { value: PHONE, configurable: true })
  w.scrollLeft = at; return w
}
const touch = (el: Element, type: string, x: number) => act(async () => {
  const pt = [{ clientX: x, clientY: 200 }], ends = type === 'touchend' || type === 'touchcancel'
  el.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { touches: ends ? [] : pt, changedTouches: pt }))
})
/* Safari's pull past an end, of which the page hears no touch at all: only the strip's own places, by the clock */
const pull = async (pts: [number, number][]) => {
  const t0 = Date.now() + 60_000; let now = t0; vi.spyOn(Date, 'now').mockImplementation(() => now)
  const w = strip(pts[0]![1])
  for (const [dt, x] of pts) { now = t0 + dt; w.scrollLeft = x; await act(async () => { w.dispatchEvent(new Event('scroll')) }) }
}
const onward = async (on: Element, end = 'touchend') => { strip(6 * PHONE); await touch(on, 'touchstart', 300); await touch(on, 'touchmove', 220); await touch(on, end, 200) }
const back = async (on: Element) => { strip(0); await touch(on, 'touchstart', 100); await touch(on, 'touchmove', 180); await touch(on, 'touchend', 200) }
const pastSunday = () => pull([[0, 2400], [400, 2402], [416, 2414], [433, 2424], [450, 2431], [466, 2412]])
const pastMonday = () => pull([[0, 12], [500, 12], [516, 0], [533, -30], [550, -40], [566, -10]])

/* a week as it is saved: the one on screen, else its kept copy, else as it came */
const days = (wk: string): any[] => String(CURWEEK) === wk ? DAYS : (stashDays(wk) || weekBundle(wk) as any).days
const said = (wk: string) => JSON.stringify(days(wk))
const lines = (wk: string, di = 0) => [...(days(wk)[di].waves[0]?.intimes || [])]
const box = (di: number) => $(`#eWeek .day[data-day="${di}"] [data-itline="${di}|0|0"]`)
/* the finger lifts and the caret, if it is still there, leaves in his own time */
const settle = async () => { await tick(); await act(async () => { caret()?.blur?.() }); await tick() }
const arriving = async (wk: string, from = NOW) => { await act(async () => { loadWeek(wk) }); const s = said(wk); await act(async () => { loadWeek(from) }); await tick(); return s }
/* Sunday with a wave of its own, as Monday has */
const sunday = async () => { DAYS[6].waves.push(structuredClone(W(0))); await act(async () => { notify() }); await tick() }

const ROADS: [string, number, string, () => Promise<void>][] = [
  ['a swipe past Sunday', 6, NEXT, () => onward(box(6))],
  ['a swipe past Sunday the browser cancels', 6, NEXT, () => onward(box(6), 'touchcancel')],
  ['a swipe back past Monday', 0, PREV, () => back(box(0))],
  ['Safari\'s pull past Sunday, no touch heard', 6, NEXT, pastSunday],
  ['Safari\'s pull past Monday, no touch heard', 0, PREV, pastMonday],
]

describe('Edit Schedule on a phone: a line half typed as the week is swiped away', () => {
  it.each(ROADS)('%s: the line is saved in the week left, and the week come to is as it was', async (_n, di, to, road) => {
    if (di === 6) await sunday()
    const theirs = await arriving(to), log = ELOG.rows.length
    await fill(box(di), TYPED); await road()
    expect(String(CURWEEK), 'the week changed').toBe(to)
    await settle()
    expect(said(to), 'the week come to').toBe(theirs)
    expect(lines(NOW, di), 'the week left').toEqual([KEPT, L[1]])
    expect([ELOG.rows.length - log, weekDirty(), Object.keys(SCHED.pending)], 'one line in the history, and nothing changed or waiting on the week come to').toEqual([1, false, []])
    expect(document.querySelector(`#eWeek [data-itline="${di}|0|0"]`)?.textContent ?? '', 'the week drawn is the one come to').not.toContain('09:00')
    await act(async () => { loadWeek(NOW) }); expect(lines(NOW, di), 'and it is there on coming back').toEqual([KEPT, L[1]])
  })

  it('from next week\'s Monday back to this one\'s Sunday and Monday: the line under the same place is not written over', async () => {
    await act(async () => { loadWeek(NEXT) }); await tick(); const mine = lines(NEXT), home = said(NOW)
    await fill(box(0), TYPED); await back(box(0)); expect(String(CURWEEK)).toBe(NOW); await settle()
    expect(lines(NOW)).toEqual(L); expect(said(NOW)).toBe(home)
    expect(lines(NEXT)).toEqual([KEPT, ...mine.slice(1)])
  })

  /* a held box shows the line of the week left: read as typed on the week come to, it was written over that week's */
  it.each([['a swipe', () => back(box(0))], ['Safari\'s pull', pastMonday]] as const)('%s with a box only entered, nothing typed: nothing is written anywhere, no history line, nothing waiting', async (_n, road) => {
    await act(async () => { loadWeek(NEXT) }); await tick(); const home = said(NOW), log = ELOG.rows.length
    await act(async () => { loadWeek(NOW) }); const waits = Object.keys(SCHED.pending), mine = said(NEXT); await act(async () => { loadWeek(NEXT) }); await tick()
    await focus(box(0)); await road(); expect(String(CURWEEK)).toBe(NOW); await settle()
    expect(said(NOW), 'the week come to').toBe(home); expect(said(NEXT), 'the week left').toBe(mine)
    expect([ELOG.rows.length - log, Object.keys(SCHED.pending)]).toEqual([0, waits])
  })

  it('a week come to with no such wave: leaving the line raises no error', async () => {
    const wrong: any[] = [], hear = (e: ErrorEvent) => { wrong.push(e.error); e.preventDefault() }
    window.addEventListener('error', hear)
    try { await fill(box(0), TYPED); await back(box(0)); await settle() } finally { window.removeEventListener('error', hear) }
    expect(String(CURWEEK)).toBe(PREV); expect(DAYS[0].waves).toHaveLength(0); expect(wrong).toEqual([])
  })
})

/* every other box of the week that saves as the caret leaves it */
describe('Edit Schedule on a phone: every other box held as the week is swiped away', () => {
  it('one of each kind: the words are saved in the week left, and the week come to is as it was', async () => {
    /* next week and this one both have these places on Monday, so a write over them would show */
    await act(async () => { loadWeek(NEXT) }); await tick(); const home = said(NOW), kinds = new Map<string, string>()
    for (const e of document.querySelectorAll<HTMLElement>('#eWeek .day[data-day="0"] [contenteditable="true"]')) {
      const [name, val] = Object.entries(e.dataset).find(([k]) => ['txt', 'bombs', 'area', 'atime'].includes(k)) || []
      if (!name) continue
      const kind = name === 'txt' ? val!.split(':')[0] + (val!.startsWith('ff:') ? '.' + val!.split('.').pop() : '') : name
      if (!kinds.has(kind)) kinds.set(kind, `#eWeek .day[data-day="0"] [data-${name}="${val}"]`)
    }
    /* all of them were pressed once, 26 Dec 26 (every one was written in the other week); these eight are every way a box saves */
    const KINDS = ['wl', 'ff.msn', 'ff.to', 'dn', 'gr', 'bombs', 'area', 'atime'], wrong: string[] = []
    expect([...kinds.keys()], 'the kinds are found (or this proves nothing)').toEqual(expect.arrayContaining(KINDS))
    let n = 10
    for (const kind of KINDS) {
      const el = $(kinds.get(kind)!), time = el.dataset.txt != null && TIME_TXT.test(el.dataset.txt), words = time ? `03${++n}` : `ZQ${++n}`
      await focus(el); await act(async () => { el.textContent = words })
      await back(el); await settle()
      if (said(NOW) !== home) wrong.push(`${kind}: written in the week come to`)
      if (!said(NEXT).includes(time ? `03:${n}` : words)) wrong.push(`${kind}: not in the week left`)
      await act(async () => { loadWeek(NEXT) }); await tick()
    }
    expect(wrong).toEqual([])
  }, 60_000)
})

describe('what stays true of the week left', () => {
  it('a published day: the change waits there, its four names cleared, and nothing waits on the week come to', async () => {
    await publish(); await act(async () => { for (const [k, v] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']] as const) setSign(0, k, v); notify() })
    expect([dayPendCount(0), daySigned(0)]).toEqual([0, true])
    const theirs = await arriving(NEXT); await fill(box(0), TYPED); strip(6 * PHONE)
    await onward($('#eWeek .day[data-day="6"]')); expect(String(CURWEEK)).toBe(NEXT); await settle()
    expect([said(NEXT), dayPendCount(0), Object.keys(SCHED.pending)]).toEqual([theirs, 0, []])
    await act(async () => { loadWeek(NOW) }); await tick()
    expect([lines(NOW)[0], dayPendCount(0), daySigned(0)]).toEqual([KEPT, 1, false])
  })
  it('Undo after the swipe takes the line back in the week left, and Redo puts it there again', async () => {
    const theirs = await arriving(PREV); _resetTimeline(); installGlobalUndo()   // the app's own Undo, which goes to the week of the step
    await fill(box(0), TYPED); await back(box(0)); await settle(); expect(String(CURWEEK)).toBe(PREV)
    await click($('#undoBtn')); expect([String(CURWEEK), lines(NOW), said(PREV)]).toEqual([NOW, L, theirs])
    await click($('#redoBtn')); expect([lines(NOW), said(PREV)]).toEqual([[KEPT, L[1]], theirs])
  })
  it('a day with two plans: the words are in the plan in use, and the other is as it was', async () => {
    await act(async () => { $('#eWeek [data-planmenu="0"]').click() }); await tick(); await click($('.wavemenu [data-plandup]'))
    const parked = () => JSON.stringify(dayDrafts(0).filter(t => t.id !== curDraftId(0))), was = parked(); expect(dayDrafts(0)).toHaveLength(2)
    await fill(box(0), TYPED); await back(box(0)); await settle(); expect(String(CURWEEK)).toBe(PREV)
    await act(async () => { loadWeek(NOW) }); await tick(); expect([lines(NOW)[0], parked()]).toEqual([KEPT, was])
  })
  it('an older version looked at holds no box, so there is nothing to leave', async () => {
    await publish(); await act(async () => { view.DPREV.set(0, dayCurVer(0) as any); notify() }); await tick()
    const day = $('#eWeek .day[data-day="0"]'); expect(day.querySelector('.dprev-bar'), 'the version is drawn').toBeTruthy()
    expect(day.querySelectorAll('[contenteditable="true"]')).toHaveLength(0)
    await act(async () => { view.DPREV.clear(); notify() })
  })
})

describe('a tap that is no button\'s: next week\'s preview, on a wide screen worked by a finger', () => {
  it('the line is saved in the week left, and next week is as it was', async () => {
    const theirs = await arriving(NEXT); width(wide > 820 ? wide : 1200); await act(async () => { window.dispatchEvent(new Event('resize')); notify() }); await tick()
    await fill(box(0), TYPED); await act(async () => { $('#eWeek .day.peek').click() }); expect(String(CURWEEK)).toBe(NEXT); await settle()
    expect(said(NEXT)).toBe(theirs); expect(lines(NOW)).toEqual([KEPT, L[1]])
  })
})

/* the calendar takes the keys as it opens, so no box is held by the time a date can be picked */
describe('the calendar by the keyboard', () => {
  it.each([['Edit Schedule', false], ['the Scheduler Board', true]] as const)('%s: opened from a line half typed, a date in next week picked by Enter', async (_n, onBoard) => {
    const theirs = await arriving(NEXT); if (onBoard) await board()
    const line = $(onBoard ? '#sbBoard [data-itline="0|0|0"]' : '#eWeek [data-itline="0|0|0"]'); await fill(line, TYPED)
    /* Shift+Tab out to its button and a press of the keys: the browser moves the caret, then clicks */
    const b = onBoard ? $('#sbCal') : [...document.querySelectorAll<HTMLElement>('button[aria-label="Jump to a date"]')].find(x => !x.closest('#schedBoard'))!
    await act(async () => { b.focus(); b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })) }); await tick()
    const cal = $('#weekCal'); expect(cal.hidden).toBe(false); expect(cal.contains(caret()), 'the keys are in the calendar').toBe(true)
    expect(lines(NOW)[0], 'the line is saved before a date can be picked').toBe(KEPT)
    const day = $('#weekCal [data-iso="2026-07-13"]'); await focus(day); await key(day, 'ArrowDown'); expect(caret().dataset.iso).toBe('2026-07-20')
    await click(caret()); expect(String(CURWEEK)).toBe(NEXT); await settle()
    expect(said(NEXT)).toBe(theirs); expect(lines(NOW)).toEqual([KEPT, L[1]])
  })
})

/* the slide along the board's day chips changes the day, never the week: the line keeps its own day */
describe('the slide along the board\'s day chips', () => {
  it('to Tuesday and back with a line half typed: saved on Monday, Tuesday as it was, the same week', async () => {
    await board(); const tue = JSON.stringify(DAYS[1]); await fill($('#sbBoard [data-itline="0|0|0"]'), TYPED)
    const chips = $('#schedBoard [data-sbtab="0"]').parentElement!, at = (i: number) => ({ left: i * 50, width: 40, right: i * 50 + 40, top: 0, bottom: 20, height: 20, x: i * 50, y: 0 }) as DOMRect
    const real = HTMLElement.prototype.getBoundingClientRect
    HTMLElement.prototype.getBoundingClientRect = function () { return this.dataset.sbtab != null ? at(+this.dataset.sbtab) : real.call(this) }
    const p = (t: string, x: number) => act(async () => { $('#schedBoard [data-sbtab="0"]').dispatchEvent(Object.assign(new MouseEvent(t, { bubbles: true, clientX: x, buttons: 1 }), { pointerId: 1, pointerType: 'touch' })) })
    try { await p('pointerdown', 20); await p('pointermove', 70); expect(view.SBDAY).toBe(1); await p('pointermove', 900); expect(view.SBDAY, 'past the last chip it stops at Sunday').toBe(6); await p('pointermove', 70); await p('pointerup', 70) } finally { HTMLElement.prototype.getBoundingClientRect = real }
    expect(chips.isConnected).toBe(true); await settle()
    expect([String(CURWEEK), view.SBDAY]).toEqual([NOW, 1]); expect(lines(NOW)).toEqual([KEPT, L[1]]); expect(JSON.stringify(DAYS[1])).toBe(tue)
  })
})

/* the rule stands where the week is changed, so a road not thought of is covered too */
describe('any change of week, whatever asks for it', () => {
  it.each([['the week step', () => boardWeekStep(1)], ['a plain load', () => loadWeek(NEXT)]] as const)('the Scheduler Board, %s with the caret in a line and in an ordinary box', async (_n, step) => {
    const theirs = await arriving(NEXT); await board()
    await fill($('#sbBoard [data-itline="0|0|0"]'), TYPED); await act(async () => { step() }); await tick()
    expect(editingText(), 'the box is left').toBe(false); expect(said(NEXT)).toBe(theirs); expect(lines(NOW)).toEqual([KEPT, L[1]])
    await act(async () => { loadWeek(NOW) }); await board()
    const msn = $('#sbBoard [data-bfld="ff:0.0.0.msn"]') as HTMLInputElement; await focus(msn); await act(async () => { msn.value = 'BVR' })
    await act(async () => { step() }); await tick()
    expect(said(NEXT)).toBe(theirs); expect(days(NOW)[0].waves[0].formations[0].msn).toBe('BVR')
  })
  it('a box of another page keeps its caret', async () => {
    const other = document.body.appendChild(document.createElement('input'))
    try { await focus(other); await act(async () => { loadWeek(NEXT) }); expect(caret()).toBe(other) } finally { other.remove() }
  })
})
