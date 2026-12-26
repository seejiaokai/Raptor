// @vitest-environment jsdom
/* "KEEP EDITING" AFTER A FILE WAS THE LAST THING ADDED (walk W21, 24 Dec 26; his D3413 142 A: the page stays, the keys back in the box
   he typed in last). A file picked by the Document button lands in the app's hidden file box, which has no size. That box was kept as the
   last one used, so Keep editing took it for a box out of view: the page jumped about 520 pixels and the keys went to nobody.
   Every window with a Document button is pressed here: the drag window, the one-day window and the Input window.
   The one-day window still jumped, 243 pixels (walk W27, the same day): its own shade, drawn beside it over the whole screen, was taken for
   something pinned at the top. So the shade is measured here too, as a browser meets it (msq-guard-discard-leavewar.spec.ts asks a real one).

   jsdom lays nothing out, so each box is measured by hand as the walk saw it, from just before the answer: the top bar pinned 56 high, the
   window and all in it on screen, its shade the whole of it, and whatever is not drawn 0 by 0, as a browser gives it. */
import '../ui/escape'
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { $, app, doing, goLeaveWar, guardTeardown, OPEN, openAddForm, press, settle, tid, typeIn } from '../test-support/msq-guard-testkit'
import { PID, withThird } from '../test-support/msq-world'

withThird()
const doc = document as any
const pointed = doc.elementFromPoint, pointedAll = doc.elementsFromPoint
afterEach(async () => {
  vi.restoreAllMocks()
  doc.elementFromPoint = pointed; doc.elementsFromPoint = pointedAll
  await guardTeardown()
})
const cell = (d: string) => tid(`cell-${PID.ranger}-2026-07-${d}`)!

async function dragWindow() {
  await app('hunter')
  await goLeaveWar()
  const from = cell('15'), to = cell('17')
  doc.elementFromPoint = () => to
  await act(async () => {
    const p = { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }
    from.dispatchEvent(new PointerEvent('pointerdown', p))
    window.dispatchEvent(new PointerEvent('pointermove', { ...p, clientX: 40 }))
    window.dispatchEvent(new PointerEvent('pointerup', p))
    await new Promise(r => setTimeout(r, 2))
  })
  await settle()
  doc.elementFromPoint = () => null
}
async function oneDayWindow() {
  await app('hunter')
  await goLeaveWar()
  await press(cell('15'), 'an empty day')
}
async function inputWindow() {
  await app('hunter')
  await OPEN.inputedit!.open()
}
/** another squadron picked on the top bar: the press that asks about an Input window (its own cross asks its own question) */
async function anotherSquadron() {
  await press($('#sqnMenuBtn'), 'the squadron button')
  await press($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149')
}

const WINDOWS = [
  { name: 'the drag window', open: dragWindow, win: '[data-testid="select-sheet"]', box: '[data-testid="sel-remarks"]', leave: () => press(tid('sel-cancel'), 'the cross') },
  { name: 'the one-day window', open: oneDayWindow, win: '[data-testid="bid-picker"]', box: '[data-testid="bid-remarks"]', leave: () => press($('[data-testid="bid-picker"] [data-sheet-x]'), 'the cross') },
  { name: 'the Input window', open: inputWindow, win: '#inpEditPop', box: '#inpEditRmk', leave: anotherSquadron },
]

async function pickFile(win: string) {
  const file = $(`${win} .docfield input[type="file"]`) as HTMLInputElement
  expect(file, 'the window has a Document button').not.toBeNull()
  await act(async () => { fireEvent.change(file, { target: { files: [new File(['%PDF-1.4'], 'leave-form.pdf', { type: 'application/pdf' })] } }) })
  await settle()
}
type Seen = { fixed?: { el: HTMLElement; top: number; bottom: number }; window?: string; form?: { top: number; bottom: number } }
/** Keep editing pressed on a page measured as a browser would: how far the page was scrolled, press by press. `seen`: another box fixed over
 *  the right of the screen, the window that is itself fixed, or a form standing somewhere else than in sight */
async function keepEditing(seen: Seen = {}): Promise<number[]> {
  const scrolled: number[] = []
  const at = (top: number, bottom: number) => ({ top, bottom, left: 440, right: 1000, width: bottom ? 560 : 0, height: bottom - top, x: 440, y: top, toJSON: () => ({}) }) as DOMRect
  const bar = document.querySelector<HTMLElement>('.topbar')!
  const css = window.getComputedStyle.bind(window)
  /* (a finger's press goes through the shade, and so does the browser's own answer: Sheet.tsx) */
  const shade = document.querySelector<HTMLElement>('[data-testid="sheet-scrim"]'), met = !!shade && shade.style.pointerEvents !== 'none'
  const over = seen.fixed, win = seen.window ? $(seen.window) : null
  const stays = new Set<Element | null>([shade, over?.el ?? null, win])
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element, p?: string | null) => (el === bar ? { position: 'sticky' } as CSSStyleDeclaration : stays.has(el) ? { position: 'fixed' } as CSSStyleDeclaration : css(el, p)))
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (this === bar) return at(0, 56)
    if (this === shade) return at(0, window.innerHeight)
    if (this === over?.el) return at(over.top, over.bottom)
    return this.closest('[hidden]') ? at(0, 0) : at(seen.form?.top ?? 591, seen.form?.bottom ?? 620)
  })
  doc.elementsFromPoint = (x: number, y: number) => [
    ...(over && x > window.innerWidth * 0.7 && over.top <= y && y <= over.bottom ? [over.el] : []), ...(met ? [shade] : []), ...(y <= 56 ? [bar] : [])]
  vi.spyOn(window, 'scrollBy').mockImplementation(((o: ScrollToOptions) => { scrolled.push(Math.round(o.top ?? 0)) }) as typeof window.scrollBy)
  expect(tid('discard-card'), 'the premise: "Discard what you typed?" is asked').not.toBeNull()
  await press(tid('discard-stay'), 'Keep editing')
  expect(tid('discard-card'), 'the question is answered').toBeNull()
  return scrolled
}

describe.each(WINDOWS)('Keep editing in $name', ({ open, win, box, leave }) => {
  it('a remark typed, then a file added: the page stands still, the keys are back in Remarks, both are kept', async () => {
    await open()
    await typeIn(box, 'Dentist')
    await pickFile(win)
    await leave()
    expect(await keepEditing(), 'the page is not scrolled').toEqual([])
    expect(document.activeElement, 'the keys').toBe($(box))
    expect(($(box) as HTMLInputElement).value).toBe('Dentist')
    expect($(`${win} .docfield`)?.textContent).toContain('leave-form.pdf')
  })
  it('a file added and nothing typed: the page stands still, the keys in a box he can see', async () => {
    await open()
    await pickFile(win)
    await leave()
    expect(await keepEditing(), 'the page is not scrolled').toEqual([])
    const held = document.activeElement as HTMLElement
    expect($(win)!.contains(held), 'the keys are in the window').toBe(true)
    expect(held.closest('[hidden]'), 'and in a box that is drawn').toBeNull()
  })
})

/* THE PAGE IS NEVER SCROLLED FOR A WINDOW FIXED TO THE SCREEN, whatever is measured above it: here a box fixed over the right of the screen
   from the top bar down, its foot below the form's and above the screen's (the measure takes it for pinned, and the form for out of view) */
it('another fixed box beside the drag window, reaching below its Remarks and not to the foot of the screen: the page stands still', async () => {
  const w = WINDOWS[0]!
  await w.open(); await typeIn(w.box, 'Dentist'); await pickFile(w.win); await w.leave()
  const el = document.body.appendChild(document.createElement('div'))
  try {
    expect(await keepEditing({ fixed: { el, top: 57, bottom: 656 }, window: w.win }), 'the page is not scrolled').toEqual([])
    expect(document.activeElement, 'the keys').toBe($(w.box))
  } finally { el.remove() }
})
/* ...AND A FORM OF THE PAGE'S OWN STILL IS BROUGHT INTO VIEW: "Add a person" scrolled away under the top bar */
it.each<[string, { top: number; bottom: number }, number]>([['scrolled off above', { top: -200, bottom: -171 }, -266], ['in sight', { top: 300, bottom: 329 }, 0]])('"Add a person" on Admin → Users, %s', async (_where, form, by) => {
  await app('hunter'); await openAddForm()
  await typeIn('#accAddCs', 'Bandit'); await typeIn('#accAddIni', 'BK')
  await anotherSquadron()
  expect(await keepEditing({ form })).toEqual(by ? [by] : [])
})
