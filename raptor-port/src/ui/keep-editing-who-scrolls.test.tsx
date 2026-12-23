// @vitest-environment jsdom
/* "KEEP EDITING": WHO SCROLLS WHAT, FOR WHICH FORM (design 4, 24 Dec 26; his D3413 142 A: the form brought back into view only when it is
   out of view, the cursor in its box). One case for each row of the table at the head of bringIntoView (ui/DiscardCard.tsx):

     1 a form on the page                                 the page                (ui/keep-editing-after-file.test.tsx holds it: "Add a person")
     2 a form in a box that scrolls, on the page          that box, then the page
     3 a window fixed to the screen, nothing scrolling    nobody, never the page
     4 a fixed window that scrolls itself                 the window, never the page
     5 a fixed window with a box that scrolls inside it   that box, never the page (the form is the window; and a form lying whole in the box)

   jsdom lays nothing out, so every box is measured by hand, as ui/keep-editing-after-file.test.tsx does. A real browser must confirm it. */
import '../ui/escape'
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { $, app, goLeaveWar, guardTeardown, OPEN, openAddForm, press, settle, tid, typeIn } from '../test-support/msq-guard-testkit'
import { PID, withThird } from '../test-support/msq-world'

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
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element, p?: string | null) => (of(el)?.css ? of(el)!.css as CSSStyleDeclaration : css(el, p)))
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

describe('row 5: a window fixed to the screen with a box that scrolls inside it (the Input window: its body 150 to 550, 1200 long, scrolled to 200)', () => {
  it.each<[string, number, number, number]>([
    ['below the body’s foot', 640, 670, 330], ['above its head', 90, 120, 130], ['in sight', 300, 330, 200],
  ])('Remarks %s: the body is moved, never the page', async (_where, top, bottom, to) => {
    await app('hunter'); await OPEN.inputedit!.open()
    await typeIn('#inpEditRmk', 'Dentist')
    const file = $('#inpEditPop .docfield input[type="file"]') as HTMLInputElement
    await act(async () => { fireEvent.change(file, { target: { files: [new File(['%PDF-1.4'], 'leave-form.pdf', { type: 'application/pdf' })] } }) })
    await settle()
    await anotherSquadron()
    const win = $('#inpEditPop') as HTMLElement, box = $('#inpEditRmk') as HTMLElement
    /* (the box that scrolls: one inside the window, round Remarks) */
    let body = box.parentElement!
    while (body.parentElement && body.parentElement !== win && win.contains(body.parentElement)) body = body.parentElement
    expect(win.contains(body) && body !== win, 'the premise: a box of the window’s own, round Remarks').toBe(true)
    const m = measured([bar(), { el: win, top: 96, bottom: 656, css: { position: 'fixed' } }, { el: body, top: 150, bottom: 550, css: { overflowY: 'auto' }, scroll: { all: 1200, shown: 400, at: 200 } }, { el: box, top, bottom }])
    await keep()
    expect(document.activeElement, 'the keys').toBe(box)
    expect(m.page, 'the page is not scrolled').toEqual([])
    expect(m.at(body), 'the window’s body').toBe(to)
  })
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
