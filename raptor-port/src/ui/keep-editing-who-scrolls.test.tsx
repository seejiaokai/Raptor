// @vitest-environment jsdom
/* "KEEP EDITING": WHO SCROLLS WHAT, FOR WHICH FORM (design 4, 24 Dec 26; his D3413 142 A: the form brought back into view only when it is
   out of view, the cursor in its box). One case for each row of the table at the head of bringIntoView (ui/DiscardCard.tsx):

     1 a form on the page                                 the page                (ui/keep-editing-after-file.test.tsx holds it: "Add a person")
     2 a form in a box that scrolls, on the page          that box, then the page
     3 a window fixed to the screen, nothing scrolling    nobody, never the page
     4 a fixed window that scrolls itself                 the window, never the page
     5 a fixed window with a box that scrolls inside it   that box, never the page (the form is the window; and a form lying whole in the box)

   Row 5 is measured on the two windows that keep a row of buttons stuck to that box's foot, on their REAL boxes (the floating window, its
   .win-body, the row itself), the premise read from the stylesheets: a wrapper named "the body" once hid the row from this file.

   jsdom lays nothing out, so every box is measured by hand, as ui/keep-editing-after-file.test.tsx does. A real browser must confirm it
   (e2e/msq-guard-discard.spec.ts, its last describe). */
import '../ui/escape'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { $, app, doing, escape, goLeaveWar, guardTeardown, OPEN, openAddForm, press, settle, tid, typeIn } from '../test-support/msq-guard-testkit'
import { fileFor } from '../test-support/msq-guard-drops-kit'
import { PID, withThird } from '../test-support/msq-world'
import { setInpView, setPage } from '../state/view'
import { pickDate } from './datecal-testkit'
import { INPEDIT, setInpEdit } from './pops'

withThird()
const doc = document as any
const pointed = doc.elementFromPoint, pointedAll = doc.elementsFromPoint
afterEach(async () => { vi.restoreAllMocks(); doc.elementFromPoint = pointed; doc.elementsFromPoint = pointedAll; await guardTeardown() })

type Box = { el: Element; top: number; bottom: number; css?: Partial<CSSStyleDeclaration>; scroll?: { all: number; shown: number; at: number }; met?: boolean }
/** the page measured by hand: each box's place and style, which of them a point of the screen meets (`met`), and how far each scroller and
 *  the page were moved by the press */
function measured(boxes: Box[], rest: [number, number] = [591, 620]) {
  const at = (top: number, bottom: number) => ({ top, bottom, left: 440, right: 1000, width: 560, height: bottom - top, x: 440, y: top, toJSON: () => ({}) }) as DOMRect
  const of = (el: Element) => boxes.find(b => b.el === el)
  const css = window.getComputedStyle.bind(window)
  /* (a box's hand-set style is laid over its real one, which answers for everything not set: the app asks a box that scrolls for its
     scroll padding too, ui/kbscroll.ts keptClear) */
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element, p?: string | null) => {
    const real = css(el, p), set = of(el)?.css as Record<string, unknown> | undefined
    return set ? new Proxy(real, { get: (t, k) => (typeof k === 'string' && k in set ? set[k] : typeof (t as any)[k] === 'function' ? (t as any)[k].bind(t) : (t as any)[k]) }) : real
  })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const b = of(this)
    return b ? at(b.top, b.bottom) : this.closest('[hidden]') ? at(0, 0) : at(rest[0], rest[1])
  })
  const moved = new Map<Element, number>()
  for (const b of boxes) if (b.scroll) {
    const s = b.scroll
    moved.set(b.el, s.at)
    Object.defineProperty(b.el, 'scrollHeight', { configurable: true, get: () => s.all })
    Object.defineProperty(b.el, 'clientHeight', { configurable: true, get: () => s.shown })
    Object.defineProperty(b.el, 'scrollTop', { configurable: true, get: () => moved.get(b.el), set: (v: number) => { moved.set(b.el, v) } })
  }
  doc.elementsFromPoint = (_x: number, y: number) => boxes.filter(b => b.met && b.top <= y && y <= b.bottom).map(b => b.el)
  const page: number[] = []
  vi.spyOn(window, 'scrollBy').mockImplementation(((o: ScrollToOptions) => { page.push(Math.round(o.top ?? 0)) }) as typeof window.scrollBy)
  return { page, at: (el: Element) => moved.get(el) }
}
const keep = async () => {
  expect(tid('discard-card'), 'the premise: "Discard what you typed?" is asked').not.toBeNull()
  await press(tid('discard-stay'), 'Keep editing')
  expect(tid('discard-card'), 'the question is answered').toBeNull()
}
const bar = (): Box => ({ el: document.querySelector('.topbar')!, top: 0, bottom: 56, css: { position: 'sticky' }, met: true })
const shade = (): Box[] => { const el = document.querySelector('[data-testid="sheet-scrim"]'); return el ? [{ el, top: 0, bottom: window.innerHeight, css: { position: 'fixed' }, met: true }] : [] }

/** the one-day window asked at its cross, a remark typed and a paper added */
async function oneDayAsked() {
  await app('hunter'); await goLeaveWar()
  await press(tid(`cell-${PID.ranger}-2026-07-15`)!, 'an empty day')
  await typeIn('[data-testid="bid-remarks"]', 'Dentist')
  const file = $('[data-testid="bid-picker"] .docfield input[type="file"]') as HTMLInputElement
  await act(async () => { fireEvent.change(file, { target: { files: [new File(['%PDF-1.4'], 'leave-form.pdf', { type: 'application/pdf' })] } }) })
  await settle()
  await press($('[data-testid="bid-picker"] [data-sheet-x]'), 'the cross')
  return { panel: $('[data-testid="bid-picker"]') as HTMLElement, box: $('[data-testid="bid-remarks"]') as HTMLElement }
}
async function anotherSquadron() {
  await press($('#sqnMenuBtn'), 'the squadron button')
  await press($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149')
}

describe('row 4: a window fixed to the screen that is itself the box that scrolls (the one-day window, 254 to 754 of a 768 screen, its list 900 long, scrolled to 300)', () => {
  const FIXED = { position: 'fixed', overflowY: 'auto' } as Partial<CSSStyleDeclaration>
  it.each<[string, number, number, number]>([
    ['below its foot: brought up to stand just above the foot', 840, 870, 426],
    ['above its head: brought down to stand just under the head', 120, 150, 156],
    ['in sight inside it: nothing moves', 400, 430, 300],
    ['half under its foot: brought wholly in', 740, 770, 326],
  ])('Remarks %s', async (_where, top, bottom, to) => {
    const { panel, box } = await oneDayAsked()
    const m = measured([bar(), ...shade(), { el: panel, top: 254, bottom: 754, css: FIXED, scroll: { all: 900, shown: 500, at: 300 } }, { el: box, top, bottom }])
    await keep()
    expect(document.activeElement, 'the keys are back in Remarks').toBe(box)
    expect(m.page, 'the page is not scrolled').toEqual([])
    expect(m.at(panel), 'the window’s own list').toBe(to)
  })
  it('Remarks above its head, and the window’s title strip stuck there 40 high: brought to stand under the strip, not under it out of sight; a column stuck to its side is no head', async () => {
    const { panel, box } = await oneDayAsked()
    const strip = panel.querySelector('.bidsheet-hd') ?? panel.firstElementChild!
    const side = panel.appendChild(document.createElement('div'))
    const m = measured([bar(), ...shade(), { el: panel, top: 254, bottom: 754, css: FIXED, scroll: { all: 900, shown: 500, at: 300 } },
      { el: strip, top: 254, bottom: 294, css: { position: 'sticky', top: '-10px' }, met: true }, { el: side, top: 254, bottom: 600, css: { position: 'sticky', top: 'auto', left: '0px' }, met: true },
      { el: box, top: 120, bottom: 150 }])
    await keep()
    expect(m.page, 'the page is not scrolled').toEqual([])
    expect(m.at(panel), 'its top 10 under the strip’s foot: 300 + (120 − 304)').toBe(116)
  })
  it('Remarks in the window but under its stuck title strip: that is out of sight, and it is brought out from under it', async () => {
    const { panel, box } = await oneDayAsked()
    const strip = panel.querySelector('.bidsheet-hd') ?? panel.firstElementChild!
    const m = measured([bar(), ...shade(), { el: panel, top: 254, bottom: 754, css: FIXED, scroll: { all: 900, shown: 500, at: 300 } },
      { el: strip, top: 254, bottom: 294, css: { position: 'sticky', top: '-10px' }, met: true }, { el: box, top: 262, bottom: 292 }])
    await keep()
    expect(m.at(panel), '300 + (262 − 304)').toBe(258)
    expect(m.page).toEqual([])
  })
})

it('row 3: a window fixed to the screen with nothing in it to scroll (as long as it shows), Remarks measured off the screen: nobody can bring it, and nothing is moved, the page least of all', async () => {
  const { panel, box } = await oneDayAsked()
  const m = measured([bar(), ...shade(), { el: panel, top: 254, bottom: 754, css: { position: 'fixed', overflowY: 'auto' }, scroll: { all: 500, shown: 500, at: 0 } }, { el: box, top: 900, bottom: 930 }])
  await keep()
  expect(document.activeElement, 'the keys').toBe(box)
  expect([m.page, m.at(panel)]).toEqual([[], 0])
})

const SRC = dirname(dirname(fileURLToPath(import.meta.url)))
const sheet = (f: string) => readFileSync(join(SRC, 'ui', 'scheduler', f), 'utf8')

/* THE ROLL-CALL OF ROWS STUCK TO A FOOT: the fault was found in one window and stood in a second. A new rule fails this until its window is
   listed and, where "Discard what you typed?" can name that window (a row of ui/guard.ts with `form`), measured in a case below */
it('D3413: every row stuck to the foot of a box that scrolls, in every stylesheet of the app, is one of these eight', () => {
  const sheets: string[] = []
  const walk = (dir: string) => { for (const f of readdirSync(dir, { withFileTypes: true })) { if (f.isDirectory()) { if (f.name !== 'node_modules') walk(join(dir, f.name)) } else if (f.name.endsWith('.css')) sheets.push(join(dir, f.name)) } }
  walk(SRC)
  const stuck: string[] = []
  for (const f of sheets) {
    const css = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (/position\s*:\s*sticky/.test(m[2]!) && /(^|[;\s])bottom\s*:/.test(m[2]!)) stuck.push(m[1]!.trim().replace(/\s+/g, ' '))
  }
  expect(sheets.length, 'the premise: the stylesheets were found').toBeGreaterThan(30)
  expect(stuck.sort()).toEqual([
    '.ac-lose',                     // the warning before a delete (D4761, drawing 9): "Your unsaved changes will be lost." under names that scroll: a question card, no form, no box in it
    '.bidsheet .evfoot',            // the Leave War's event window: a form, what it says and its buttons (his D4747), measured below
    '.docviewbox > .airpop-foot',   // a paper shown: no form
    '.holwin .hol-foot',            // the holiday window: a form, its message and its buttons (his D4741), measured below
    '.holwin .hol-room > .hol-more', // "↓ 2 more" (his D4832) at the foot of that window's messages: a box of words and one button, nothing typed in it, and it lies inside the foot above
    '.inped-win > .airpop-foot',    // the Input window on the Inputs page: a form, measured below
    '.oildaywin .odl-foot',         // the OIL list: no form (its row of ui/guard.ts has none), nothing typed in it
    '.upconf-box > .airpop-foot',   // the medical and the OIL question: no form
  ])
})
const STUCK = { position: 'sticky', bottom: '0px', top: 'auto' } as Partial<CSSStyleDeclaration>

/** the Input window on the Inputs page, a remark typed and a paper added, another squadron asked for: its REAL boxes */
async function inputWindowAsked() {
  await app('hunter'); await OPEN.inputedit!.open()
  await typeIn('#inpEditRmk', 'Dentist')
  const file = $('#inpEditPop .docfield input[type="file"]') as HTMLInputElement
  await act(async () => { fireEvent.change(file, { target: { files: [new File(['%PDF-1.4'], 'leave-form.pdf', { type: 'application/pdf' })] } }) })
  await settle()
  await anotherSquadron()
  const win = $('[data-testid="win-inputedit"]') as HTMLElement, box = $('#inpEditRmk') as HTMLElement
  const body = box.closest('.win-body') as HTMLElement, row = $('#inpEditPop > .airpop-foot') as HTMLElement
  expect([win?.classList.contains('floatwin'), body?.parentElement === win, !!row && body.contains(row), body?.contains(box), row?.contains(box)],
    'the premise: the form the card names is the floating window; its body is its own child and holds Remarks and the row of buttons, and Remarks is not in that row').toEqual([true, true, true, true, false])
  return { win, box, body, row }
}

describe('row 5, the Input window on the Inputs page (D3413, 142 A): fixed to the screen 96 to 656, its body 150 to 550 the box that scrolls (1200 long, scrolled to 200), Delete / Cancel / Save stuck to the body’s foot, 486 to 550', () => {
  it('the premise, from the stylesheets: the window is fixed, its body scrolls, the row is stuck to the body’s foot, and the body says so in its scroll padding', () => {
    expect(sheet('22-float-windows.css')).toContain('.floatwin{position:fixed')
    expect(sheet('22-float-windows.css')).toContain('.floatwin .win-body{flex:1;min-height:0;overflow:auto')
    expect(sheet('25-inputs-calendar.css')).toContain('.inped-win > .airpop-foot{position:sticky;bottom:0')
    expect(sheet('25-inputs-calendar.css')).toContain('.floatwin.inpedwin .win-body{scroll-padding-bottom:64px}')
  })
  /* [where Remarks is, its top and bottom on the screen, the row's top, where the body is scrolled to after] */
  it.each<[string, number, number, number, number]>([
    ['below the body’s foot: brought to stand 10 above the ROW, 446 to 476', 640, 670, 486, 394],
    ['under the row already: that is out of sight, and it is brought out from under it', 500, 530, 486, 254],
    ['half under the row: brought wholly clear of it', 470, 500, 486, 224],
    ['just above the row, in sight: nothing moves', 440, 470, 486, 200],
    ['above the body’s head: brought down to stand 10 under the head', 90, 120, 486, 130],
    ['in sight, and the row wrapped to two lines (450 to 550): cleared by the row as it stands, not by the stylesheet’s 64', 440, 470, 450, 230],
  ])('Remarks %s', async (_where, top, bottom, rowTop, to) => {
    const { win, box, body, row } = await inputWindowAsked()
    const m = measured([bar(), { el: win, top: 96, bottom: 656, css: { position: 'fixed' } },
      { el: body, top: 150, bottom: 550, css: { overflowY: 'auto' }, scroll: { all: 1200, shown: 400, at: 200 } },
      { el: row, top: rowTop, bottom: 550, css: STUCK, met: true }, { el: box, top, bottom }])
    await keep()
    expect(document.activeElement, 'the keys are back in Remarks').toBe(box)
    expect(m.page, 'the page is not scrolled').toEqual([])
    expect(m.at(body), 'the window’s body').toBe(to)
    const stands = [top - (to - 200), bottom - (to - 200)]
    expect(stands[0]! >= 150 && stands[1]! <= rowTop, `Remarks stands ${stands.join(' to ')}: under the body’s head (150) and clear of the row (${rowTop})`).toBe(true)
  })
  it('the row not measured at all (as if it were no longer the body’s last part): the stylesheet’s own scroll padding still keeps Remarks clear', async () => {
    const { win, box, body } = await inputWindowAsked()
    const m = measured([bar(), { el: win, top: 96, bottom: 656, css: { position: 'fixed' } },
      { el: body, top: 150, bottom: 550, css: { overflowY: 'auto', scrollPaddingBottom: '64px' }, scroll: { all: 1200, shown: 400, at: 200 } }, { el: box, top: 640, bottom: 670 }])
    await keep()
    expect([m.page, m.at(body)], 'the body to 394: Remarks 10 above 550 less 64').toEqual([[], 394])
  })
})

describe('row 5, the holiday window (D3413, 142 A): fixed to the screen 96 to 656, its body 140 to 640 the box that scrolls (900 long, scrolled to 100), its buttons stuck to the body’s foot, 578 to 640', () => {
  it('the premise, from the stylesheet: the buttons are stuck to the foot of the window’s body', () => {
    expect(sheet('23-days.css')).toContain('.holwin .hol-foot{position:sticky;bottom:0')
  })
  it('its body never shifts itself under a finger: the engine’s own scroll anchoring is off (his D4741; the iPhone’s engine slid the dates 3px at a tap, and no browser test here runs that engine)', () => {
    expect(sheet('23-days.css')).toContain('.holwin .win-body{overflow-anchor:none;')
  })
  it.each<[string, number, number, number, number?]>([
    ['below the body’s foot: brought to stand 10 above the buttons', 700, 730, 262],
    ['under the buttons: brought out from under them', 590, 620, 152],
    ['in sight: nothing moves', 300, 330, 100],
    ['under what is said, which hangs above the buttons from 500: brought out from under it', 520, 550, 160, 500],
    /* a phone on its side (the walk of 29 Dec 26): 50 clear, a box of 42; 10 kept above it put its foot 2 under what is said */
    ['where only 50 is clear above what is said: whole all the same, 4 clear on either side', 320, 362, 276, 190],
    ['where 60 is clear: still 9 on either side', 320, 362, 271, 200],
    ['where 62 is clear: the usual 10', 320, 362, 270, 202],
    ['above the body’s head, 50 clear (he had swiped down to the dates): the same 4', 90, 132, 46, 190],
    ['where 30 is clear, less than the box: its top at the head, never above it', 320, 362, 280, 170],
  ])('the short name %s', async (_where, top, bottom, to, said) => {
    await app('hunter'); await OPEN.holiday!.open()
    await typeIn('[data-testid="hol-short"]', 'FD')
    await press(tid('win-holiday-x'), 'the holiday window’s cross')
    const win = $('[data-testid="win-holiday"]') as HTMLElement, box = $('[data-testid="hol-short"]') as HTMLElement
    const body = box.closest('.win-body') as HTMLElement, row = win.querySelector('.hol-foot') as HTMLElement
    expect([win?.classList.contains('holwin'), body?.parentElement === win, body?.lastElementChild?.lastElementChild === row, row?.contains(box)], 'the premise: the buttons are the last part of the window’s own body').toEqual([true, true, true, false])
    const m = measured([bar(), { el: win, top: 96, bottom: 656, css: { position: 'fixed' } },
      { el: body, top: 140, bottom: 640, css: { overflowY: 'auto' }, scroll: { all: 900, shown: 500, at: 100 } },
      { el: row, top: 578, bottom: 640, css: STUCK, met: true }, { el: box, top, bottom }, ...(said ? [{ el: row.querySelector('.hol-room')!, top: said, bottom: 578 }] : [])])
    await keep()
    expect(document.activeElement, 'the keys are back in the short name').toBe(box)
    expect([m.page, m.at(body)], 'the page never, the window’s body').toEqual([[], to])
  })
})

describe('row 4, the Leave War’s event window (D3413, 142 A; D4747): fixed to the screen 96 to 656 and scrolling itself (900 long, scrolled to 100), its buttons stuck to its foot, 600 to 656, what it says hanging above them from 558', () => {
  it.each<[string, number, number, number, number]>([
    ['below its foot: brought to stand 10 above the words', 700, 739, 291, 558],
    ['under the words: brought out from under them', 562, 601, 153, 558],
    ['with nothing said, just above the buttons, in sight: nothing moves', 555, 594, 100, 600],
    ['in sight: nothing moves', 300, 339, 100, 558],
  ])('Name %s', async (_where, top, bottom, to, said) => {
    await app('hunter'); await goLeaveWar()
    await press(tid('event-0-2026-07-15')!, 'an empty Event day')
    await press(tid('event-quick-0')!, 'a preset'); await press(tid('event-scope-range')!, 'A range'); await typeIn('[data-testid="event-text"]', 'Sports Day')
    await press($('[data-testid="event-sheet"] [data-sheet-x]'), 'the cross')
    const panel = $('[data-testid="event-sheet"]') as HTMLElement, box = $('[data-testid="event-text"]') as HTMLElement, foot = panel.querySelector('.evfoot') as HTMLElement
    act(() => box.focus())
    expect([!!foot, foot.contains(box), foot.lastElementChild?.classList.contains('evactions')], 'the premise: the buttons’ row holds what is said and the buttons, not the box').toEqual([true, false, true])
    const m = measured([bar(), { el: panel, top: 96, bottom: 656, css: { position: 'fixed', overflowY: 'auto' }, scroll: { all: 900, shown: 560, at: 100 } },
      { el: foot, top: 600, bottom: 656, css: STUCK, met: true }, { el: foot.querySelector('.evsaid')!, top: said, bottom: 600 }, { el: foot.querySelector('.evactions')!, top: 600, bottom: 656 }, { el: box, top, bottom }])
    await keep()
    expect(document.activeElement, 'the keys are back in Name').toBe(box)
    expect([m.page, m.at(panel)], 'the page never, the window itself').toEqual([[], to])
  })
})

/* THE CARD ITSELF IS NEVER COUNTED AS PINNED: it is fixed to the screen and still up while the page is measured. Hung from the top bar's
   Logout it touches the bar (56), was taken for something pinned down to its own foot (180), and the page was moved 70 for a form in sight */
it('row 1 (D3413, 142 A: moved only when it is out of view): "Add a person" in sight at 120 to 150, asked at the top bar’s Logout, the card standing 50 to 180 under it: the page is not scrolled', async () => {
  await app('hunter'); await openAddForm()
  await typeIn('#accAddCs', 'Bandit'); await typeIn('#accAddIni', 'BK')
  const out = $('#logout') as HTMLElement
  await act(async () => { out.focus() }); await press(out, 'the top bar’s Logout')
  const card = tid('discard-card') as HTMLElement
  expect([!!card, !!card?.closest('.sqm-wrap, #drawer, .bell-list')], 'the premise: the card is asked, and hangs in no menu').toEqual([true, false])
  const m = measured([bar(), { el: card, top: 50, bottom: 180, css: { position: 'fixed' }, met: true }], [120, 150])
  await keep()
  expect($('#accAddBlock')!.contains(document.activeElement), 'the keys are in the form').toBe(true)
  expect(m.page, 'the page is not scrolled: the form was in sight').toEqual([])
})

describe('rows 2 and 5: "Add a person" lying whole in a box that scrolls (100 to 500, scrolled to 50), the form 560 to 700 and its box 620 to 650, under the foot of that box and on the screen', () => {
  it.each<[string, boolean]>([['on the page', false], ['inside a window fixed to the screen', true]])('%s: the box brings the form’s top to just under its head, and the page is left alone', async (_where, fixed) => {
    await app('hunter'); await openAddForm()
    await typeIn('#accAddCs', 'Bandit'); await typeIn('#accAddIni', 'BK')
    await anotherSquadron()
    const form = $('#accAddBlock') as HTMLElement, box = $('#accAddIni') as HTMLElement
    const inner = form.parentElement!, outer = inner.parentElement!
    const m = measured([bar(), { el: inner, top: 100, bottom: 500, css: { overflowY: 'auto' }, scroll: { all: 2000, shown: 400, at: 50 } },
      ...(fixed ? [{ el: outer, top: 60, bottom: 700, css: { position: 'fixed' } as Partial<CSSStyleDeclaration> }] : []),
      { el: form, top: 560, bottom: 700 }, ...[...form.querySelectorAll('*')].map(el => ({ el, top: 620, bottom: 650 }))])
    await keep()
    expect(form.contains(document.activeElement), 'the keys are in the form').toBe(true)
    expect(m.at(inner), 'the form’s top 10 under the box’s head: 50 + (560 − 110)').toBe(500)
    expect(m.page, 'the page is not scrolled: the box is on the screen').toEqual([])
    void box
  })
  it.each<[string, number, number, number]>([
    ['the form under its foot: that box first, then the page', 1160, 1220, 1094],
    ['the form in its sight already: that box is left alone, and the page still moves', 750, 800, 684],
  ])('on the page, the box that scrolls itself off the screen’s foot (700 to 1100 of 768), %s', async (_where, formTop, boxTop, page) => {
    await app('hunter'); await openAddForm()
    await typeIn('#accAddCs', 'Bandit'); await typeIn('#accAddIni', 'BK')
    await anotherSquadron()
    const form = $('#accAddBlock') as HTMLElement, inner = form.parentElement!
    const m = measured([bar(), { el: inner, top: 700, bottom: 1100, css: { overflowY: 'auto' }, scroll: { all: 2000, shown: 400, at: 50 } },
      { el: form, top: formTop, bottom: formTop + 140 }, ...[...form.querySelectorAll('*')].map(el => ({ el, top: boxTop, bottom: boxTop + 30 }))])
    await keep()
    expect(m.at(inner), 'under its foot: 50 + (1160 − 710)').toBe(formTop > 1100 ? 500 : 50)
    expect(m.page, 'and the page, by the form’s top as it was measured, to 66').toEqual([page])
  })
})

/* THE INPUT WINDOW'S OWN TWO QUESTIONS DO THE SAME, BY THE SAME FUNCTION (the walk of 25 Dec 26; D3413 142 A). "Close it and lose them?" and "Open
   another's input and lose them?" are its own cards, not "Discard what you typed?": after their Keep editing the words stayed, but Remarks
   stood out of sight below the foot and the keys were on the cross, on what he had pressed behind, or nowhere */
describe('the Input window’s own questions (D1622, D3413 142 A): Keep editing brings Remarks back into sight and the keys into it', () => {
  type Shape = { form: HTMLElement; body: HTMLElement; box: HTMLElement; foot: number }
  /** a desktop press: the keys go to the control first */
  const deskPress = async (el: HTMLElement | null, what: string) => { await act(async () => { el?.focus() }); await press(el, what) }
  async function windowShape(): Promise<Shape> {
    await app('hunter')
    const x = await fileFor(PID.hunter, 'LL', '2026-07-15')
    await doing(() => { setPage('inputs'); setInpView('table') }); await doing(() => { setInpEdit(x) })
    await typeIn('#inpEditRmk', 'Dentist')
    const box = $('#inpEditRmk') as HTMLElement
    return { form: tid('win-inputedit')!, body: box.closest('.win-body') as HTMLElement, box, foot: 486 }
  }
  async function popUpShape(): Promise<Shape> {
    await app('hunter')
    const x = await fileFor(PID.hunter, 'LL', '2026-07-15')
    await doing(() => { setPage('editsched') }); await doing(() => { setInpEdit(x) })
    await typeIn('#inpEditRmk', 'Dentist')
    const form = $('#inpEditPop') as HTMLElement, box = $('#inpEditRmk') as HTMLElement
    expect([form.classList.contains('airpop'), !!tid('win-inputedit')], 'the premise: the pop-up over the schedule, no window').toEqual([true, false])
    return { form, body: box.closest('.airpop-box') as HTMLElement, box, foot: 550 }
  }
  /** its body 150 to 550 the box that scrolls (1200 long, scrolled to 200); in the window its buttons are stuck to the body's foot, 486 to 550 */
  const laid = ({ form, body, box, foot }: Shape, top: number, bottom: number) => measured([bar(), { el: form, top: 96, bottom: 656, css: { position: 'fixed' } },
    { el: body, top: 150, bottom: 550, css: { overflowY: 'auto' }, scroll: { all: 1200, shown: 400, at: 200 } },
    ...(foot < 550 ? [{ el: $('#inpEditPop > .airpop-foot')!, top: foot, bottom: 550, css: STUCK, met: true }] : []), { el: box, top, bottom }])
  const card = () => tid('inped-escask') ?? tid('inped-swap')
  const stay = () => press(tid('inped-escask-stay') ?? tid('inped-swap-stay'), 'Keep editing')

  const SHAPES: [string, () => Promise<Shape>, string][] = [
    ['its window on the Inputs page', windowShape, '[data-testid="win-inputedit-x"]'],
    ['the pop-up over the schedule', popUpShape, '#inpEditClose'],
  ]
  describe.each(SHAPES)('%s', (_name, open, cross) => {
    const WAYS: [string, () => Promise<void>][] = [['its cross', () => deskPress($(cross), 'the cross')], ['Escape', escape]]
    it.each(WAYS)('asked by %s, Remarks 640 to 670, below the foot: brought to stand 10 above what covers the foot, the keys in it', async (_way, ask) => {
      const at = await open()
      await ask()
      expect(card(), 'the premise: its own question').not.toBeNull()
      const m = laid(at, 640, 670)
      await stay()
      expect([!!card(), !!INPEDIT, (at.box as HTMLInputElement).value], 'answered, the form open as typed').toEqual([false, true, 'Dentist'])
      expect(document.activeElement, 'the keys are back in Remarks').toBe(at.box)
      expect([m.page, m.at(at.body)], 'the page never, the form’s own body').toEqual([[], 200 + 670 - at.foot + 10])
    })
    it.each(WAYS)('asked by %s, Remarks in sight: the keys in it, and nothing moves', async (_way, ask) => {
      const at = await open()
      await ask()
      const m = laid(at, 400, 430)
      await stay()
      expect(document.activeElement).toBe(at.box)
      expect([m.page, m.at(at.body)]).toEqual([[], 200])
    })
    it('Escape on the question is its Keep editing: the same', async () => {
      const at = await open()
      await deskPress($(cross), 'the cross')
      const m = laid(at, 640, 670)
      await escape()
      expect([!!card(), !!INPEDIT], 'answered, the form open').toEqual([false, true])
      expect(document.activeElement).toBe(at.box)
      expect([m.page, m.at(at.body)]).toEqual([[], 200 + 670 - at.foot + 10])
    })
  })
  it('another input asked for, "+ Input" pressed on the page behind: the same', async () => {
    const at = await windowShape()
    await deskPress($('#inNew'), '+ Input')
    expect(!!tid('inped-swap'), 'the premise: "Open a new input and lose them?"').toBe(true)
    const m = laid(at, 640, 670)
    await stay()
    expect([!!card(), (at.box as HTMLInputElement).value, at.box.isConnected]).toEqual([false, 'Dentist', true])
    expect(document.activeElement, 'the keys are in Remarks, not left on "+ Input"').toBe(at.box)
    expect([m.page, m.at(at.body)]).toEqual([[], 394])
  })
  it('...with Remarks in sight nothing moves; Escape on it is the same answer', async () => {
    const at = await windowShape()
    await deskPress($('#inNew'), '+ Input')
    const m = laid(at, 400, 430)
    await escape()
    expect([!!card(), !!INPEDIT]).toEqual([false, true])
    expect(document.activeElement).toBe(at.box)
    expect([m.page, m.at(at.body)]).toEqual([[], 200])
  })
})

/* THE QUESTION ITSELF MOVES NOTHING AS IT APPEARS (the walk of 25 Dec 26, a long one-day window on the Leave War: its list jumped to its top
   before he had answered). A card is first drawn at the head of what it hangs in, to be measured, and its safe answer took the keys there by the
   browser's own way, which scrolls what takes the keys into sight. jsdom scrolls nothing, so what is asked here is how the keys are given */
describe('a question card gives its safe answer the keys and scrolls nothing (D1626)', () => {
  const keysGiven = () => {
    const seen: [string, boolean][] = [], real = HTMLElement.prototype.focus
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (this: HTMLElement, o?: FocusOptions) {
      if (this.closest('.askcard, .inped-xask')) seen.push([this.dataset.testid ?? '', o?.preventScroll === true])
      real.call(this, o)
    })
    return seen
  }
  it('"Discard what you typed?" over the one-day window', async () => {
    const seen = keysGiven()
    await oneDayAsked()
    expect(document.activeElement, 'the safe answer has the keys').toBe(tid('discard-stay'))
    expect(seen).toEqual([['discard-stay', true]])
  })
  it('the Input window’s own two', async () => {
    await app('hunter')
    const x = await fileFor(PID.hunter, 'LL', '2026-07-15')
    await doing(() => { setPage('inputs'); setInpView('table') }); await doing(() => { setInpEdit(x) })
    await typeIn('#inpEditRmk', 'Dentist')
    const seen = keysGiven()
    await press(tid('win-inputedit-x'), 'the cross')
    expect(document.activeElement).toBe(tid('inped-escask-stay'))
    await press(tid('inped-escask-stay'), 'Keep editing')
    await press($('#inNew'), '+ Input')
    expect(document.activeElement).toBe(tid('inped-swap-stay'))
    expect(seen).toEqual([['inped-escask-stay', true], ['inped-swap-stay', true]])
  })
  it('and no question card anywhere in the app leaves it to the browser (`autoFocus` scrolls); each has the filled button the keys go to', () => {
    const files: string[] = []
    const walk = (dir: string) => { for (const f of readdirSync(dir, { withFileTypes: true })) { if (f.isDirectory()) { if (f.name !== 'node_modules') walk(join(dir, f.name)) } else if (f.name.endsWith('.tsx') && !f.name.includes('.test.')) files.push(join(dir, f.name)) } }
    walk(SRC)
    const cards = files.flatMap(f => readFileSync(f, 'utf8').match(/<AskCard [\s\S]*?<\/AskCard>|<div ref=\{escCard\}[\s\S]*?<\/div>/g) ?? [])
    expect(cards.length, 'the premise: the cards were found').toBeGreaterThanOrEqual(9)
    expect(cards.filter(c => /\bautoFocus\b/.test(c)).map(c => c.slice(0, 120))).toEqual([])
    expect(cards.filter(c => !/className="abtn primary"/.test(c)).map(c => c.slice(0, 120))).toEqual([])
  })
})

/* WHOSE ROW IT IS COMES BACK WITH IT (the walk of 25 Dec 26; D3413 142 A): a form opened inside a row of Admin's lists stands under that row's own
   name line, and only the boxes were named as the form. They came back just under what is pinned, the name behind it: nothing on the screen
   said whose row it was. "Add a person" and "+ New squadron" are whole rows of their own */
describe('row 1, a row opened on Admin (D3413, 142 A): the row 200 above the screen, its boxes 50 under its name line, the top bar pinned 56 high', () => {
  /** another choice of a list than the one that stands */
  const another = async (sel: string) => {
    const list = $(sel) as HTMLSelectElement
    await typeIn(sel, [...list.options].find(o => !o.disabled && o.value !== list.value)!.value)
  }
  const ROWS: [string, string, string, () => Promise<void>][] = [
    ['a man’s row on Users', 'userrow', '#accEdName, #accGiveName', () => another('#accEdRole, #accGiveRole')],
    ['a request’s Give access', 'giveaccess', '#apvCs', async () => { await typeIn('#apvCs', 'Zed') }],
    ['a squadron’s row on Squadrons', 'sqnmove', '#sqPlaceName', async () => { await typeIn('#sqPlaceName', 'North field') }],
    ['a place’s row on Squadrons', 'placeedit', '#plName', () => another('#plTz')],
  ]
  it.each(ROWS)('%s: the row’s own top, its name with it, to just under the bar', async (_name, id, last, second) => {
    await app('hunter'); await OPEN[id]!.open()
    await second()
    const form = $(last)!.closest('.acc-edit') as HTMLElement, row = form.closest('.acc-row') as HTMLElement
    expect(!!row && row !== form && !!row.querySelector('.acc-name, .acc-main'), 'the premise: the boxes stand inside a row that names itself').toBe(true)
    await press($('#logout'), 'the top bar’s Logout')
    const m = measured([bar(), { el: row, top: -200, bottom: 100 }, { el: form, top: -150, bottom: 90 }, ...[...form.querySelectorAll('*')].map(el => ({ el, top: -120, bottom: -90 }))])
    await keep()
    expect(form.contains(document.activeElement), 'the keys are in the form').toBe(true)
    expect(m.page, 'the row’s top to 66, not the boxes’').toEqual([-266])
  })
  it.each([['Old clutter', 'clearold', 'admWipe'], ['Edit history', 'clearlog', 'admLog']])('Admin → Data’s "%s": its heading comes with it', async (words, id, idp) => {
    await app('hunter'); await OPEN[id]!.open()
    pickDate($(`#${idp}Date`)!, '2026-07-06'); await settle()
    const form = $(`#${idp}Form`) as HTMLElement, head = [...document.querySelectorAll('#admData .adm-sub')].find(h => h.textContent === words)!
    const part = head.parentElement as HTMLElement
    await press($('#logout'), 'the top bar’s Logout')
    const m = measured([bar(), { el: part, top: -200, bottom: 100 }, { el: head, top: -200, bottom: -180 }, { el: form, top: -170, bottom: 90 },
      ...[...form.querySelectorAll('*')].map(el => ({ el, top: -120, bottom: -90 }))])
    await keep()
    expect(document.activeElement, 'the keys are on its Period').toBe($(`#${idp}Mode`))
    expect(m.page, 'the heading’s top to 66, not the boxes’').toEqual([-266])
    expect([part.contains(form), part.querySelectorAll('.adm-sub').length], 'the two stand in a part of their own').toEqual([true, 1])
  })
  it('a row longer than the room there is: the box he typed in last wins over the name', async () => {
    await app('hunter'); await OPEN.userrow!.open()
    await another('#accEdRole, #accGiveRole')
    const last = $('#accEdRole, #accGiveRole') as HTMLElement, form = last.closest('.acc-edit') as HTMLElement, row = form.closest('.acc-row') as HTMLElement
    await press($('#logout'), 'the top bar’s Logout')
    const m = measured([bar(), { el: row, top: -900, bottom: 300 }, { el: form, top: -850, bottom: 290 }, { el: last, top: -120, bottom: -90 }])
    await keep()
    expect(document.activeElement).toBe(last)
    expect(m.page, 'the box’s own top to 66').toEqual([-186])
  })
  /* WHAT PINS ONLY AS THE PAGE MOVES (the walk of 25 Dec 26, R2-4): with the list at its top the search row stands at rest under the page's
     heading, 150 to 186, and sticks under the bar once the page has moved (its fill reaches the bar: one pinned stretch, top to foot). The page here moves as a page does: every box by the move, the
     search row no higher than its sticking place. The real browser holds the real page (e2e/msq-guard-discard-rows.spec.ts, its last cases) */
  it('the list at its top, the row far under the fold, the search row not pinned yet: the name ends under the search row the move pinned, not behind it', async () => {
    await app('hunter'); await OPEN.userrow!.open()
    await another('#accEdRole, #accGiveRole')
    const last = $('#accEdRole, #accGiveRole') as HTMLElement, form = last.closest('.acc-edit') as HTMLElement, row = form.closest('.acc-row') as HTMLElement
    const search = $('#accTop') as HTMLElement
    await press($('#logout'), 'the top bar’s Logout')
    const pin: Box = { el: search, top: 150, bottom: 186, css: { position: 'sticky' }, met: true }
    const flow: Box[] = [{ el: row, top: 2900, bottom: 3200 }, { el: form, top: 2950, bottom: 3190 }, ...[...form.querySelectorAll('*')].map(el => ({ el, top: 2980, bottom: 3010 }))]
    measured([bar(), pin, ...flow])
    let y = 0
    const moves: number[] = []
    vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => y)
    vi.spyOn(window, 'scrollBy').mockImplementation(((o: ScrollToOptions) => {
      const dy = o.top ?? 0
      moves.push(Math.round(dy)); y += dy
      for (const b of flow) { b.top -= dy; b.bottom -= dy }
      pin.top = Math.max(150 - y, 56); pin.bottom = pin.top + 36
    }) as typeof window.scrollBy)
    await keep()
    expect(document.activeElement).toBe(last)
    expect([pin.top, pin.bottom], 'the premise: the move pinned the search row').toEqual([56, 92])
    expect(flow[0]!.top, 'the row’s top 10 under the search row').toBe(102)
    expect(moves, 'aimed by the bar alone, then again by what the move pinned: both inside the one press').toEqual([2834, -36])
  })
  it('Admin’s column of sections, pinned at the page’s side down to 300, the box in sight beside it at 200: it lies over none of the row, and nothing moves', async () => {
    await app('hunter'); await OPEN.userrow!.open()
    await another('#accEdRole, #accGiveRole')
    const last = $('#accEdRole, #accGiveRole') as HTMLElement, form = last.closest('.acc-edit') as HTMLElement, row = form.closest('.acc-row') as HTMLElement
    const rail = $('#page-admin .adm-rail') as HTMLElement
    expect(!!rail && !rail.contains(row), 'the premise: the column stands beside the list, not round it').toBe(true)
    await press($('#logout'), 'the top bar’s Logout')
    const m = measured([bar(), { el: rail, top: 56, bottom: 300, css: { position: 'sticky' }, met: true }, { el: row, top: 150, bottom: 400 }, { el: form, top: 180, bottom: 390 }, { el: last, top: 200, bottom: 230 }])
    /* (the column is met only in its own columns, left of 400; the row and every box in it stand 440 to 1000) */
    const all = doc.elementsFromPoint
    doc.elementsFromPoint = (x: number, y: number) => (all(x, y) as Element[]).filter(el => el !== rail || x < 400)
    await keep()
    expect(document.activeElement).toBe(last)
    expect(m.page, 'the page is not scrolled').toEqual([])
  })
})

/* A FORM WITH NOTHING TO TYPE IN: "Every Monday" is buttons and dates alone, so no box was found, the keys were left where they were and a choice
   scrolled away was not brought back (the same walk). Its first box is its first row of choices, at the choice that is lit */
it('row 5, "Every Monday" (D3413, 142 A): Night and a last date picked, Night scrolled off above: brought back, the keys on it', async () => {
  await app('hunter'); await OPEN.everywd!.open()
  await press(tid('every-cls-night'), 'Night'); await press(tid('every-until-date'), 'A date')
  await press(tid('win-every-x'), 'the cross')
  const night = tid('every-cls-night')!, win = tid('win-every')!, body = night.closest('.win-body') as HTMLElement
  const m = measured([bar(), { el: win, top: 96, bottom: 656, css: { position: 'fixed' } },
    { el: body, top: 150, bottom: 550, css: { overflowY: 'auto' }, scroll: { all: 1200, shown: 400, at: 200 } }, { el: night, top: 90, bottom: 120 }])
  await keep()
  expect(document.activeElement).toBe(night)
  expect([m.page, m.at(body)], '200 + (90 − 160)').toEqual([[], 130])
})
