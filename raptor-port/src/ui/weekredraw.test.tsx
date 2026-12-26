// @vitest-environment jsdom
/* A BOX TYPED IN IS NO LONGER WHAT THE PAGE WAS GIVEN ([INTIME-WEEK-STEP-CARET], the redesign of 26 Dec 26; the rule:
   ui/dayswap.ts typedIn, asWritten). The week and the board write a block only when its markup differs from the markup they
   last wrote there. A box typed in shows other words than those, and when the next drawing of its block is word for word the
   last one written (the same Sunday duty in next week) the block was passed over and the typed words stayed on screen over
   what is saved. Every test here asks one thing of the page: each box reads what a fresh drawing of the day would read. */
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { dayCurVer } from '../engine/publish'
import { curDraftId, dayDrafts } from '../engine/drafts'
import { UNIT } from '../engine/unitview'
import { CURWEEK } from '../engine/waves'
import { stashClear } from '../engine/weekstash'
import { loadWeek, notify, switchUnit } from '../state/store'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import * as view from '../state/view'
import { boardWeekStep, boardTab, boardHTML } from './board'
import { dayHTML, dayPreviewHTML } from './html'
import { placeSuggestion } from './interactions'
import { $, L, W, board, caret, click, fill, focus, key, publish, schedPage, tick } from './schedpage-testkit'

const PHONE = 400, NOW = '13/07/2026', NEXT = '20/07/2026'
const width = (w: number) => Object.defineProperty(window, 'innerWidth', { value: w, configurable: true, writable: true })
const wide = window.innerWidth
beforeEach(() => { width(PHONE); stashClear() })
schedPage()
/* EVERY TEST BEGINS ON A WEEK WRITTEN WHOLE. The page under test outlives a test, and so did words left standing by the test
   before: measured, 26 Dec 26, before the rule was built, a box left reading 09:00 by one test made the next six fail for
   no fault of their own. An emptied week is written whole (EditWeek.tsx `whole`); the board is closed between tests. */
beforeEach(async () => { $('#eWeek').innerHTML = ''; await act(async () => { notify() }); await tick(); expect(weekWrong(), 'the page starts right').toEqual([]) })
afterEach(async () => { vi.restoreAllMocks(); if (UNIT !== 'u142') await act(async () => { switchUnit('u142') }); if (String(CURWEEK) !== NOW) await act(async () => { loadWeek(NOW) }); width(wide) })

const ADDR = ['txt', 'inp', 'bombs', 'area', 'atime', 'itline', 'bfld', 'ifld']
const addr = (e: HTMLElement) => ADDR.map(k => e.dataset[k] != null ? `${k}=${e.dataset[k]}` : '').join('')
const words = (e: any) => String(e.value ?? e.textContent ?? '').replace(/\s+/g, ' ').trim()
const BOXES = ADDR.map(k => `[data-${k}]`).join(',')
const read = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>(BOXES)].map(e => `${addr(e)} «${words(e)}»`)
const parsed = (html: string) => { const t = document.createElement('template'); t.innerHTML = html; return t.content }
/* every box of the week whose words are not those a fresh drawing would give it (the page's own two builders, as EditWeek.tsx) */
const weekWrong = () => {
  const out: string[] = [], ed = HOOKS.editMode()
  DAYS.forEach((_: any, di: number) => {
    const live = read($(`#eWeek .day[data-day="${di}"]:not(.peek)`)), fresh = read(parsed(view.DPREV.has(di) ? dayPreviewHTML(di, view.DPREV.get(di), ed) : dayHTML(di, ed, true)))
    if (live.length !== fresh.length) out.push(`day ${di}: ${live.length} boxes drawn, ${fresh.length} due`)
    else live.forEach((l, i) => { if (l !== fresh[i]) out.push(`day ${di}: drawn ${l}, due ${fresh[i]}`) })
  })
  return out
}
const boardWrong = () => {
  const live = read($('#sbBoard')), fresh = read(parsed(boardHTML(view.SBDAY!)))
  if (live.length !== fresh.length) return [`${live.length} boxes drawn, ${fresh.length} due`]
  return live.map((l, i) => l === fresh[i] ? '' : `drawn ${l}, due ${fresh[i]}`).filter(Boolean)
}
const settle = async () => { await tick(); await act(async () => { caret()?.blur?.() }); await tick(); await tick() }
const strip = (at: number) => {
  const w = $('#eWeek')
  Object.defineProperty(w, 'scrollWidth', { value: 7 * PHONE, configurable: true }); Object.defineProperty(w, 'clientWidth', { value: PHONE, configurable: true })
  w.scrollLeft = at; return w
}
const touch = (el: Element, type: string, x: number) => act(async () => {
  const pt = [{ clientX: x, clientY: 200 }], ends = type === 'touchend' || type === 'touchcancel'
  el.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { touches: ends ? [] : pt, changedTouches: pt }))
})
const onward = async (on: Element) => { strip(6 * PHONE); await touch(on, 'touchstart', 300); await touch(on, 'touchmove', 220); await touch(on, 'touchend', 200) }
const pull = async (pts: [number, number][]) => {
  const t0 = Date.now() + 60_000; let now = t0; vi.spyOn(Date, 'now').mockImplementation(() => now)
  const w = strip(pts[0]![1])
  for (const [dt, x] of pts) { now = t0 + dt; w.scrollLeft = x; await act(async () => { w.dispatchEvent(new Event('scroll')) }) }
}
const SDO = '#eWeek .day[data-day="6"] [data-txt="dr:6.0.0.str"]', NOTE = '#eWeek .day[data-day="6"] [data-txt="dn:6.0"]'
/* keys pressed in a box, as a browser tells of them */
const typed = async (sel: string | HTMLElement, w: string) => {
  const el = typeof sel === 'string' ? $(sel) : sel; await focus(el)
  await act(async () => { if ('value' in el) (el as any).value = w; else el.textContent = w; el.dispatchEvent(new Event('input', { bubbles: true })) }); return el
}

describe('THE CAUSE: a box typed in, then a week whose drawing of that block is word for word the one last written', () => {
  it('the two weeks are fit for the test: Sunday\'s duty and note read the same in both, and the page starts right', async () => {
    expect(weekWrong()).toEqual([])
    const a = [$(SDO).textContent, $(NOTE).textContent]; await act(async () => { loadWeek(NEXT) }); await tick()
    expect([$(SDO).textContent, $(NOTE).textContent]).toEqual(a); expect(weekWrong()).toEqual([])
  })
  const ROADS: [string, (el: HTMLElement) => Promise<void>][] = [
    ['a swipe past Sunday', el => onward(el)],
    ['Safari\'s pull past Sunday, no touch heard', () => pull([[0, 2400], [400, 2402], [416, 2414], [433, 2424], [450, 2431], [466, 2412]])],
    ['the week\'s own button, pressed from the box', async () => { await click($('#page-editsched [data-wk="20/07/2026"]')) }],
    ['a plain load, whatever asks for it', async () => { await act(async () => { loadWeek(NEXT) }) }],
  ]
  it.each(ROADS)('%s with 0900 typed over the SDO\'s 08:00: next week\'s Sunday reads what is saved there', async (_n, road) => {
    const el = await typed(SDO, '0900'); await road(el); expect(String(CURWEEK)).toBe(NEXT); await settle()
    expect(weekWrong()).toEqual([])
    await act(async () => { loadWeek(NOW) }); await tick(); expect($(SDO).textContent, 'and the week left kept it').toBe('09:00'); expect(weekWrong()).toEqual([])
  })
  it('next week\'s preview tapped on a wide screen: the same', async () => {
    width(wide > 820 ? wide : 1200); await act(async () => { window.dispatchEvent(new Event('resize')); notify() }); await tick()
    await typed(SDO, '0900'); await act(async () => { $('#eWeek .day.peek').click() }); expect(String(CURWEEK)).toBe(NEXT); await settle()
    expect(weekWrong()).toEqual([])
  })
  it('the day\'s first note typed over, a plain load: the same', async () => {
    await typed(NOTE, 'SUNDAY NOTE TYPED'); await act(async () => { loadWeek(NEXT) }); await settle()
    expect(weekWrong()).toEqual([])
  })
  it('a box only entered, nothing typed: the same (the checker is fair)', async () => {
    await focus($(SDO)); await act(async () => { loadWeek(NEXT) }); await settle()
    expect(weekWrong()).toEqual([])
  })
})

/* The save and what follows it in ONE turn, no drawing between: the app's own Undo run straight after the box is left puts the
   day back to the words last written. No press does this today (the Undo button waits for the save's own drawing); it is the
   rule itself, asked of every kind of box and of the three places the app writes in a box without a key. */
describe('THE RULE: saved and put back within one turn, every kind of box', () => {
  beforeEach(() => { _resetTimeline(); installGlobalUndo() })
  const oneTurn = async (el: HTMLElement) => { await act(async () => { el.blur(); if ('value' in el) el.dispatchEvent(new Event('change', { bubbles: true })); globalUndo(); notify() }); await settle() }
  it('one of each kind on Edit Schedule', async () => {
    const kinds = new Map<string, string>()
    for (const e of document.querySelectorAll<HTMLElement>('#eWeek .day[data-day="0"] [contenteditable="true"]')) {
      const [name, val] = Object.entries(e.dataset).find(([k]) => ['txt', 'bombs', 'area', 'atime', 'itline'].includes(k)) || []
      if (!name) continue
      const kind = name === 'txt' ? val!.split(':')[0] + (val!.startsWith('ff:') ? '.' + val!.split('.').pop() : '') : name
      if (!kinds.has(kind)) kinds.set(kind, `#eWeek .day[data-day="0"] [data-${name}="${val}"]`)
    }
    const KINDS = ['wl', 'ff.msn', 'ff.to', 'dn', 'gr', 'bombs', 'area', 'atime', 'itline'], wrong: string[] = []
    expect([...kinds.keys()], 'the kinds are found (or this proves nothing)').toEqual(expect.arrayContaining(KINDS))
    const was = JSON.stringify(DAYS); let n = 10
    for (const kind of KINDS) {
      const el = $(kinds.get(kind)!), time = /\.(to|str|end)$/.test(el.dataset.txt || ''), w = kind === 'itline' ? `VL IN TIME 03${++n}` : time ? `03${++n}` : `TYPED${++n}`
      await typed(el, w); await oneTurn(el)
      if (JSON.stringify(DAYS) !== was) { wrong.push(`${kind}: the day is not back (${w})`); await act(async () => { globalUndo(); notify() }); await settle() }
      wrong.push(...weekWrong().map(x => `${kind}: ${x}`))
    }
    expect(wrong).toEqual([])
  }, 60_000)
  it('an In-time line cleared, so taken away where it stood: it is drawn again', async () => {
    const el = $('#eWeek .day[data-day="0"] [data-itline="0|0|0"]'); await typed(el, ''); await oneTurn(el)
    expect(W(0).intimes).toEqual(L); expect(weekWrong()).toEqual([])
  })
  it('two lines typed in one In-time box, so a line put in under it: one line is drawn again', async () => {
    const el = $('#eWeek .day[data-day="0"] [data-itline="0|0|0"]'); await fill(el, 'VL IN TIME 0900<br>RU IN TIME 1000'); await oneTurn(el)
    expect(W(0).intimes).toEqual(L); expect(weekWrong()).toEqual([])
  })
  it('a suggested time placed by a tap, no key pressed: the box is drawn empty again', async () => {
    const el = [...document.querySelectorAll<HTMLElement>('#eWeek .day[data-day="0"] [data-txt][data-ph][contenteditable="true"]')].find(e => !e.textContent!.trim() && /^ff:/.test(e.dataset.txt!))
    expect(el, 'an empty box with a suggested time (or this proves nothing)').toBeTruthy()
    const was = JSON.stringify(DAYS); await focus(el!); expect(placeSuggestion(el!)).toBe(true); const put = el!.textContent
    await oneTurn(el!); expect(JSON.stringify(DAYS) === was, `the day is back (${put} was saved, then taken back)`).toBe(true); expect(weekWrong()).toEqual([])
  })
  it('the Scheduler Board: a time, a remark and an In-time line', async () => {
    await board(); const was = JSON.stringify(DAYS), wrong: string[] = []
    for (const [sel, w] of [['#sbBoard [data-bfld="ff:0.0.0.to"]', '0311'], ['#sbBoard [data-bfld="ff:0.0.0.msn"]', 'TYPED12'], ['#sbBoard [data-itline="0|0|0"]', 'VL IN TIME 0313']] as const) {
      const el = await typed(sel, w); await oneTurn(el)
      if (JSON.stringify(DAYS) !== was) { wrong.push(`${sel}: the day is not back`); await act(async () => { globalUndo(); notify() }); await settle() }
      wrong.push(...boardWrong().map(x => `${sel}: ${x}`))
    }
    expect(wrong).toEqual([])
  })
})

describe('WHAT MUST STAY: the box he is typing in is never drawn under him', () => {
  it('a drawing while the caret is in a typed box leaves the box, its words and the caret, with another box typed in and left beside it too', async () => {
    const a = await typed(NOTE, 'HALF A NOTE'); await act(async () => { notify() }); await tick()
    expect([a.isConnected, caret() === a, a.textContent]).toEqual([true, true, 'HALF A NOTE'])
    /* XX is refused and put back as he leaves for the other day's box; the drawing under the caret must not touch the box he is in */
    const b = await typed(SDO, 'XX'); const c = $('#eWeek .day[data-day="0"] [data-txt="dn:0.0"]'); await focus(c); await act(async () => { c.textContent = 'TYPING ON'; c.dispatchEvent(new Event('input', { bubbles: true })); notify() }); await tick()
    expect([c.isConnected, caret() === c, c.textContent]).toEqual([true, true, 'TYPING ON']); expect($(SDO).textContent, 'the box left reads what is saved').toBe('08:00'); void b
    await settle(); expect(weekWrong()).toEqual([])
  })
})

describe('HOW WIDE, by the roads people have: the same week', () => {
  it('a time that is refused: the box reads what is saved', async () => {
    const el = await typed(SDO, 'XX'); await act(async () => { el.blur() }); await settle()
    expect(weekWrong()).toEqual([])
  })
  it('typed, left, then Undo and Redo by their buttons', async () => {
    _resetTimeline(); installGlobalUndo()
    const el = await typed(SDO, '0900'); await act(async () => { el.blur() }); await settle(); expect(weekWrong()).toEqual([])
    await click($('#undoBtn')); await settle(); expect($(SDO).textContent).toBe('08:00'); expect(weekWrong()).toEqual([])
    await click($('#redoBtn')); await settle(); expect($(SDO).textContent).toBe('09:00'); expect(weekWrong()).toEqual([])
  })
  it('Undo pressed with the caret still in the typed box (the button leaves the box its own way)', async () => {
    _resetTimeline(); installGlobalUndo()
    /* a change before it, so that the button can be pressed at all */
    const n = await typed(NOTE, 'FIRST'); await act(async () => { n.blur() }); await settle()
    await typed(SDO, '0900'); await click($('#undoBtn')); await settle()
    expect([$(SDO).textContent, $(NOTE).textContent], 'the time typed is saved by the press, and that save is what it takes back').toEqual(['08:00', 'FIRST']); expect(weekWrong()).toEqual([])
    await click($('#redoBtn')); await settle(); expect($(SDO).textContent).toBe('09:00'); expect(weekWrong()).toEqual([])
  })
  it('a second plan made and switched to, from a typed box', async () => {
    await typed(SDO, '0900'); await click($('#eWeek [data-planmenu="6"]')); expect(weekWrong(), 'the list opened from the box').toEqual([])
    await click($('.wavemenu [data-plandup]')); await settle(); expect(dayDrafts(6)).toHaveLength(2); expect(weekWrong(), 'the plan copied').toEqual([])
    const other = dayDrafts(6).find(t => t.id !== curDraftId(6))!
    await typed(SDO, '1000'); await click($('#eWeek [data-planmenu="6"]')); expect(weekWrong()).toEqual([])
    await click($(`.wavemenu [data-plansel="${other.id}"]`)); await settle()
    expect(curDraftId(6)).toBe(other.id); expect(weekWrong(), 'the other plan in use').toEqual([])
  })
  it('a published version looked at from a typed box, and the live copy come back to', async () => {
    await publish(); const el = await typed('#eWeek .day[data-day="0"] [data-txt="dn:0.0"]', 'TYPED ON A PUBLISHED DAY')
    await act(async () => { el.blur(); view.DPREV.set(0, dayCurVer(0) as any); notify() }); await settle()
    expect($('#eWeek .day[data-day="0"]').querySelector('.dprev-bar'), 'the version is drawn').toBeTruthy(); expect(weekWrong()).toEqual([])
    await act(async () => { view.DPREV.clear(); notify() }); await settle(); expect(weekWrong()).toEqual([])
  })
  it('the squadron in view changed from a typed box, and changed back', async () => {
    await typed(SDO, '0900'); await act(async () => { switchUnit('u149'); notify() }); await settle()
    expect(UNIT).toBe('u149'); expect(weekWrong()).toEqual([])
    await act(async () => { switchUnit('u142'); notify() }); await settle(); expect(weekWrong()).toEqual([])
  })
})

describe('HOW WIDE, by the roads people have: the Scheduler Board', () => {
  const B = '#sbBoard [data-bfld="dr:6.0.0.str"]'
  const sunday = async () => { await board(); await act(async () => { boardTab(6); notify() }); await tick(); expect(boardWrong()).toEqual([]) }
  it('the week stepped with a time typed in Sunday\'s SDO: the board reads next week\'s, and so does the week behind it', async () => {
    await sunday(); await typed(B, '0900')
    await act(async () => { boardWeekStep(1) }); await settle()
    expect(String(CURWEEK)).toBe(NEXT); expect(boardWrong()).toEqual([]); expect(weekWrong(), 'the week behind the board').toEqual([])
  })
  it('the week\'s arrow on the board pressed from the typed box: the same', async () => {
    await sunday(); await typed(B, '0900')
    await click($('#schedBoard [data-sbweek="1"]')); await settle()
    expect(String(CURWEEK)).toBe(NEXT); expect(boardWrong()).toEqual([])
  })
  it('the day changed with a time typed, and changed back: each day reads its own', async () => {
    await sunday(); await typed(B, '0900')
    await act(async () => { boardTab(5); notify() }); await settle(); expect(boardWrong()).toEqual([])
    await act(async () => { boardTab(6); notify() }); await settle(); expect(($(B) as HTMLInputElement).value).toBe('09:00'); expect(boardWrong()).toEqual([])
  })
  it('a refused time, the day changed and changed back', async () => {
    await sunday(); await typed(B, 'XX')
    await act(async () => { boardTab(5); notify() }); await settle(); await act(async () => { boardTab(6); notify() }); await settle()
    expect(boardWrong()).toEqual([])
  })
})
void key
