// @vitest-environment jsdom
/* A QUESTION CARD ON A SHORT SCREEN ([ASTRA-LOOK-BACK-FAULTS] R7-1, the blind reads of 28 Dec 26; his D1626 — it hangs from the control
   pressed — and D4346, D4347). Where it fitted neither below its control nor above, it was drawn below all the same, its answers under
   the screen's edge. It is moved inside the screen now, 8 from its edge, with no pointer, for it no longer touches its control; and
   where it is taller than the screen allows, the names scroll inside it, the question and the answers in view.
   jsdom lays nothing out: the control, the card and its names are laid out by hand. In a real browser: e2e/inputs-shared-delete.spec.ts. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AskCard } from './AskCard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const real = Element.prototype.getBoundingClientRect
const was = { w: window.innerWidth, h: window.innerHeight }
const rect = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect
const size = (w: number, h: number) => { Object.defineProperty(window, 'innerWidth', { value: w, configurable: true }); Object.defineProperty(window, 'innerHeight', { value: h, configurable: true }) }
const tid = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!

let host: HTMLDivElement, root: Root
let control = rect(0, 0, 0, 0), tall = 0
const cap = () => parseFloat(tid('ask').style.maxHeight) || Infinity
beforeEach(() => {
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  Element.prototype.getBoundingClientRect = function (this: HTMLElement) {
    if (this.dataset.testid === 'pressed') return control
    if (this.dataset.testid === 'ask') return rect(parseFloat(this.style.left) || 0, parseFloat(this.style.top) || 0, 320, Math.min(tall, cap()))
    return real.call(this)
  }
})
afterEach(async () => { await act(async () => { root.unmount() }); host.remove(); Element.prototype.getBoundingClientRect = real; size(was.w, was.h) })

/* the card `h` tall at its full height, hanging from a control `at` (null: from none), on a screen `w` by `v` */
async function ask(w: number, v: number, at: DOMRect | null, h: number) {
  size(w, v); if (at) control = at; tall = h
  const page = (card: boolean) => <div><button type="button" data-testid="pressed">Delete</button>
    {card && <AskCard at={at ? tid('pressed') : null} onCancel={() => {}} testid="ask" label="q" question="Delete this input for all 32 people?" sub="Ammo, Blaze and you"><button type="button" className="abtn primary">Keep</button></AskCard>}</div>
  await act(async () => { root.render(page(false)) }); await act(async () => { root.render(page(true)) })
  const sub = document.querySelector('.askcard-sub')!
  Object.defineProperty(sub, 'clientHeight', { get: () => Math.min(tall, cap()) - 100, configurable: true })
  Object.defineProperty(sub, 'scrollHeight', { get: () => tall - 100, configurable: true })
}
const stands = () => { const r = tid('ask').getBoundingClientRect(); return [r.top, r.bottom] }
const side = () => [...tid('ask').classList].filter(c => /^ac-(below|above|free|tall|measure)$/.test(c)).join(' ')
const again = () => act(async () => { window.dispatchEvent(new Event('resize')) })

describe('where it fits on neither side of its control (D1626, D4347)', () => {
  it('a phone on its side, 568 by 320: whole on the screen, 8 from its lower edge, no pointer', async () => {
    await ask(568, 320, rect(80, 135, 400, 120), 158)
    expect([stands(), side()]).toEqual([[154, 312], 'ac-free'])
  })
  it('taller than the screen allows: 8 from both edges, its names the part that scrolls, and it stays put while they do', async () => {
    await ask(568, 240, rect(80, 100, 100, 36), 300)
    expect([stands(), side(), tid('ask').style.maxHeight]).toEqual([[8, 232], 'ac-free ac-tall', '224px'])
    const names = document.querySelector('.askcard-sub')!
    await act(async () => { names.scrollTop = 40; names.dispatchEvent(new Event('scroll')) })
    expect([stands(), names.scrollTop]).toEqual([[8, 232], 40])
  })
  it('the screen turned: it hangs from its control again, at its full height, and back', async () => {
    await ask(568, 240, rect(80, 100, 100, 36), 300)
    size(320, 690); await again()
    expect([stands(), side(), tid('ask').style.maxHeight]).toEqual([[145, 445], 'ac-below', ''])
    size(568, 240); await again()
    expect([stands(), side()]).toEqual([[8, 232], 'ac-free ac-tall'])
  })
  it('with no control known, 48 under the top of its window, it is moved in the same way', async () => {
    await ask(568, 200, null, 158)
    expect([stands(), side()]).toEqual([[34, 192], 'ac-free'])
  })
})

/* the Leave War's sheets are moved by a transform and scroll, so they cut off a card that reaches past them */
describe('inside a sheet that cuts off what reaches past it', () => {
  async function inSheet(v: number, sheet: DOMRect, at: DOMRect, h: number) {
    size(568, v); control = at; tall = h
    const page = (card: boolean) => <div className="bidsheet" data-testid="sheet" data-stand-in="" style={{ transform: 'translateX(0px)', overflowY: 'auto' }}><button type="button" data-testid="pressed">Post out</button>
      {card && <AskCard at={tid('pressed')} onCancel={() => {}} testid="ask" label="q" question="Delete Cinch?" sub="Days he flew keep his puck."><button type="button" className="abtn primary">Cancel</button></AskCard>}</div>
    await act(async () => { root.render(page(false)) })
    const el = tid('sheet'); el.getBoundingClientRect = () => sheet; Object.defineProperty(el, 'clientHeight', { value: sheet.height, configurable: true })
    await act(async () => { root.render(page(true)) })
  }
  it('room above on the screen but not in the sheet: whole inside the sheet, no pointer', async () => {
    await inSheet(240, rect(12, 58, 544, 168), rect(25, 181, 87, 32), 142)
    expect([stands(), side()]).toEqual([[80, 222], 'ac-free'])
  })
  it('a sheet shorter than the card: held to the sheet', async () => {
    await inSheet(700, rect(12, 500, 544, 120), rect(25, 560, 87, 32), 142)
    expect([stands(), side()]).toEqual([[504, 616], 'ac-free ac-tall'])
  })
  it('where the sheet shows it whole it stands as it did', async () => {
    await inSheet(700, rect(12, 400, 544, 280), rect(25, 630, 87, 32), 142)
    expect([stands(), side()]).toEqual([[479, 621], 'ac-above'])
  })
})

describe('where it fits, it stands as it did (D1626)', () => {
  it('below its control to the last pixel, above where only that has room, its pointer drawn', async () => {
    await ask(568, 320, rect(80, 100, 100, 45), 158)
    expect([stands(), side()]).toEqual([[154, 312], 'ac-below'])
    await ask(568, 320, rect(80, 175, 100, 36), 158)
    expect([stands(), side()]).toEqual([[8, 166], 'ac-above'])
    await ask(1200, 700, null, 158)
    expect([stands(), side()]).toEqual([[48, 206], 'ac-below'])
  })
})
