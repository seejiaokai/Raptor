// @vitest-environment jsdom
/* A QUESTION CARD ON A SHORT SCREEN ([ASTRA-LOOK-BACK-FAULTS] R7-1, the blind reads of 28 Dec 26; his D1626 — it hangs from the control
   pressed — and D4346, D4347). Where it fitted neither below its control nor above, it was drawn below all the same, its answers under
   the screen's edge. It is moved inside the screen now, 8 from its edge, with no pointer, for it no longer touches its control; and
   where it is taller than the screen allows, the names scroll inside it, the question and the answers in view.
   The second reads of 28 Dec 26: a control scrolled out of sight took the card with it, for only its far edge was asked. It stands whole
   in the space that shows, always.
   jsdom lays nothing out: the control, the card and its names are laid out by hand. In a real browser: e2e/inputs-shared-delete.spec.ts. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AskCard } from './AskCard'
import { readSchedulerCss } from '../testing/scheduler-css'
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
  it('…and where its window\'s own top is above the screen', async () => {
    size(1000, 400); tall = 158
    const page = (card: boolean) => <div role="dialog" data-testid="win">{card && <AskCard at={null} onCancel={() => {}} testid="ask" label="q" question="Delete?"><button type="button" className="abtn primary">Keep</button></AskCard>}</div>
    await act(async () => { root.render(page(false)) }); tid('win').getBoundingClientRect = () => rect(100, -200, 500, 500)
    await act(async () => { root.render(page(true)) })
    expect([stands(), side()]).toEqual([[8, 166], 'ac-free'])
  })
})

/* what is pressed scrolls while the question stands: the wheel over an opened day's list, or over a Leave War sheet */
describe('its control scrolled out of sight does not take it along (D4347, D1628)', () => {
  const scrolled = async (top: number) => { control = rect(control.left, top, control.width, control.height); await act(async () => { document.dispatchEvent(new Event('scroll')) }); return [stands(), side()] }
  it('over the top of the screen, under its foot, and partly out at either: always whole on the screen', async () => {
    await ask(1000, 400, rect(80, 135, 400, 60), 158)
    expect([stands(), side()], 'the premise').toEqual([[204, 362], 'ac-below'])
    expect(await scrolled(-310)).toEqual([[8, 166], 'ac-free'])
    expect(await scrolled(610)).toEqual([[234, 392], 'ac-free'])
    expect(await scrolled(-30)).toEqual([[39, 197], 'ac-below'])
    expect(await scrolled(370)).toEqual([[203, 361], 'ac-above'])
    expect(await scrolled(135), 'back in sight: hanging from it again').toEqual([[204, 362], 'ac-below'])
  })
  it('out of its own window\'s list, still on the screen: the card waits at the edge it went by', async () => {
    size(1000, 800); control = rect(120, 200, 400, 60); tall = 158
    const page = (card: boolean) => <div role="dialog" data-testid="win"><button type="button" data-testid="pressed">Delete</button>
      {card && <AskCard at={tid('pressed')} onCancel={() => {}} testid="ask" label="q" question="Delete?"><button type="button" className="abtn primary">Keep</button></AskCard>}</div>
    await act(async () => { root.render(page(false)) }); tid('win').getBoundingClientRect = () => rect(100, 96, 500, 500)
    await act(async () => { root.render(page(true)) })
    expect(stands(), 'the premise').toEqual([269, 427])
    expect(await scrolled(20)).toEqual([[105, 263], 'ac-below'])
    expect(await scrolled(700)).toEqual([[605, 763], 'ac-below'])
  })
})

/* the Leave War's sheets are moved by a transform and scroll, so they cut off a card that reaches past them */
describe('inside a sheet that cuts off what reaches past it', () => {
  async function inSheet(v: number, sheet: DOMRect, at: DOMRect, h: number, stays = false) {
    size(568, v); control = at; tall = h
    const page = (card: boolean) => <div className="bidsheet" data-testid="sheet" data-stand-in="" style={{ transform: 'translateX(0px)', overflowY: 'auto' }}><button type="button" data-testid="pressed">Post out</button>
      {card && <AskCard at={tid('pressed')} onCancel={() => {}} portal={stays} stays={stays} testid="ask" label="q" question="Delete Cinch?" sub="Days he flew keep his puck."><button type="button" className="abtn primary">Cancel</button></AskCard>}</div>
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
  it('what was pressed is scrolled out over the sheet\'s top, and under its foot: whole inside the sheet', async () => {
    await inSheet(700, rect(12, 100, 544, 500), rect(25, 300, 87, 32), 142)
    for (const top of [20, 660]) {
      control = rect(25, top, 87, 32)
      await act(async () => { document.dispatchEvent(new Event('scroll')) })
      expect(stands()[0], `${top}`).toBeGreaterThanOrEqual(100); expect(stands()[1], `${top}`).toBeLessThanOrEqual(600)
    }
  })
  /* "DISCARD WHAT YOU TYPED?" ALONE, which no press beside it closes (his D4942): a window dragged until a strip of it is left hid both its answers, and on a phone
     nothing got him out (a code read, 1 Jan 27). It is then drawn on the page, as over every other movable window */
  it.each([
    ['dragged to the foot', rect(12, 652, 544, 300), rect(500, 656, 44, 44), true],
    ['dragged off to the left', rect(-496, 200, 544, 300), rect(-8, 204, 44, 44), true],
    ['dragged off to the right', rect(520, 200, 544, 300), rect(1008, 204, 44, 44), true],
    ['where the sheet shows it whole', rect(12, 300, 544, 300), rect(500, 304, 44, 44), false],
  ])('the question that stays, its sheet %s: whole on the screen, holding the keys', async (_n, sheet, at, out) => {
    await inSheet(700, sheet, at, 142, true)
    const c = tid('ask'), x = parseFloat(c.style.left), y = stands()
    expect([y[0] >= 8, y[1] <= 692, x >= 8, x + 320 <= 560, c.className.includes('ac-tall')]).toEqual([true, true, true, true, false])
    expect([!tid('sheet').contains(c), c.contains(document.activeElement)]).toEqual([out, true])
  })
  it('where the sheet shows it whole it stands as it did', async () => {
    await inSheet(700, rect(12, 400, 544, 280), rect(25, 630, 87, 32), 142)
    expect([stands(), side()]).toEqual([[479, 621], 'ac-above'])
  })
})

/* THE AMBER LINE WHAT IT COSTS (his D4723; the reads of 29 Dec 26): it can come while the question stands (149's other admin leaves at midnight),
   and on a phone on its side it and the grey line are more than the card shows */
describe('its amber line, on a short screen (D4723)', () => {
  const page = (card: boolean, warn?: string) => <div><button type="button" data-testid="pressed">Delete</button>
    {card && <AskCard at={tid('pressed')} onCancel={() => {}} testid="ask" label="q" question="Delete Kestrel?" sub="Days he flew keep his puck." warn={warn}><button type="button" className="abtn primary">Cancel</button></AskCard>}</div>
  it('come while the question stands: it is placed again at once, whole on the screen, the keys still on its safe answer', async () => {
    size(568, 320); control = rect(80, 100, 100, 40); tall = 144
    await act(async () => { root.render(page(false)) }); await act(async () => { root.render(page(true)) })
    expect([stands(), side()], 'the premise').toEqual([[149, 293], 'ac-below'])
    tall = 187
    await act(async () => { root.render(page(true, 'Kestrel is 149’s last admin.')) })
    expect([stands(), side()]).toEqual([[125, 312], 'ac-free'])
    expect(document.activeElement).toBe(document.querySelector('.abtn.primary'))
    tall = 144
    await act(async () => { root.render(page(true)) })
    expect([stands(), side()], 'and gone again').toEqual([[149, 293], 'ac-below'])
  })
  it.each([['its question alone', 'Delete Kestrel now?', 'Days he flew keep his puck.'], ['its grey line alone', 'Delete Kestrel?', 'He is deleted by the app on 15 Jul.']])('%s changes while it stands: placed again as well', async (_n, question, sub) => {
    size(568, 320); control = rect(80, 100, 100, 40); tall = 144
    const words = (card: boolean, q: string, s: string) => <div><button type="button" data-testid="pressed">Delete</button>
      {card && <AskCard at={tid('pressed')} onCancel={() => {}} testid="ask" label="q" question={q} sub={s}><button type="button" className="abtn primary">Cancel</button></AskCard>}</div>
    await act(async () => { root.render(words(false, '', '')) }); await act(async () => { root.render(words(true, 'Delete Kestrel?', 'Days he flew keep his puck.')) })
    expect([stands(), side()], 'the premise').toEqual([[149, 293], 'ac-below'])
    tall = 187
    await act(async () => { root.render(words(true, question, sub)) })
    expect([stands(), side()]).toEqual([[125, 312], 'ac-free'])
  })
  it('its look: a line of its own, 9 under the grey one, in the sheet\'s amber', () => {
    const rule = readSchedulerCss().split('\n').find(l => l.startsWith('.askcard-warn{')) ?? ''
    for (const v of ['display:block', 'line-height:1.4', 'color:#F2C879', 'margin-top:9px', 'text-wrap:wrap']) expect(rule).toContain(v)
  })
  it('taller than the screen: it scrolls with the grey line, in the one part that scrolls; the question and the answers never do', async () => {
    size(568, 240); control = rect(80, 100, 100, 36); tall = 300
    await act(async () => { root.render(page(false)) }); await act(async () => { root.render(page(true, 'From Mon 20 Jul, only a master admin can plan 150.')) })
    expect(side()).toBe('ac-free ac-tall')
    const part = document.querySelector('.askcard-sub')!
    expect([part.contains(document.querySelector('.askcard-warn')), part.contains(document.querySelector('.askcard-q')), part.contains(document.querySelector('.askcard-btns'))]).toEqual([true, false, false])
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
