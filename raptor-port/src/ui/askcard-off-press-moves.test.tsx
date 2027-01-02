// @vitest-environment jsdom
/* A PRESS BESIDE "DISCARD WHAT YOU TYPED?" DOES NOTHING (his D4942, 1 Jan 27; [FIRST-ADMIN-WALK-LEADS] (45)). Such a press was its Keep editing (D3225) and
   brought his form back into sight (D3349): on Admin → Users the second press of a quick pair fell on the "Suspend" or "Archive" the page had just moved
   there, a third on "Delete". Cures that asked how near a press was, what had stood there, or how long ago the last one was each left a road. Now the card
   stays and nothing moves, so there is nothing for a next press to fall on: only "Discard", "Keep editing" or Escape answers it. Every other question card, the
   Input window's two among them, goes by a press beside it as ever. jsdom lays nothing out, so each thing is handed its place; the clock is the test's own. */
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ACCT, PID, withThird } from '../test-support/msq-world'
import { $, app, doing, escape, goAdmin, guardTeardown, press, tid, topPick, typeIn } from '../test-support/msq-guard-testkit'
import { drawerPick, inputLine, keyPress, of, tapLine } from '../test-support/msq-guard-drops-kit'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { accountById } from '../state/accounts'
import { setInpView, setPage } from '../state/view'
import { AskCard, resetAnswerTwin } from './AskCard'
import { DiscardCard } from './DiscardCard'
import { askDiscard, discardStanding } from './discard'
import { commitInput, draftOf } from './inputedit'
import { holdPageScroll } from './floatwin'
import { wirePinch } from './pinchzoom'
import { _escFront, _layerOf, escCloses, escHeld } from './sheetfocus'
import { standsAt } from './layers'
import { pressForward } from './winorder'
import { BELLLIST, DRAWER, INPEDIT, setDrawer, setInpEdit } from './pops'
import { closeBellList } from './topstate'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const real = HOOKS.toast, pointed = document.elementFromPoint, own = Element.prototype.getBoundingClientRect
const offs: (() => void)[] = []
let moved = 0
beforeEach(() => {
  HOOKS.toast = (() => {}) as any
  vi.useFakeTimers({ toFake: ['performance', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
  vi.advanceTimersByTime(100)
  moved = 0; vi.spyOn(window, 'scrollBy').mockImplementation(() => { moved++ })
})
afterEach(async () => {
  for (const off of offs.splice(0)) off()
  vi.useRealTimers(); vi.restoreAllMocks(); document.elementFromPoint = pointed; HOOKS.toast = real
  act(() => { discardStanding()?.answer(false) })
  await guardTeardown(); cleanup(); document.querySelectorAll('[data-made]').forEach(n => n.remove())
})

type Box = [Element | null, number, number, number, number]
/* where each thing stands NOW, the one on top first: left, top, width, height; between them the page's bare ground */
let boxes: () => Box[] = () => []
function layOut(now: () => Box[]) {
  boxes = now
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const b = boxes().find(([el]) => el === this)
    return b ? new DOMRect(b[1], b[2], b[3], b[4]) : own.call(this)
  })
  document.elementFromPoint = (x, y) => (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) ? null : boxes().find(([el, l, t, w, h]) => el?.isConnected && x >= l && x < l + w && y >= t && y < t + h)?.[0] ?? document.body
}
const later = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
const KINDS = ['mouse', 'touch', 'pen'] as const
type Kind = (typeof KINDS)[number]
/* a mouse is 1 and a pen 5 for good; each touch has a number of its own */
let touches = 100
const idOf = (kind: Kind) => (kind === 'mouse' ? 1 : kind === 'pen' ? 5 : ++touches)
interface One { id?: number; kind?: Kind; primary?: boolean; button?: number; to?: Element }
/* one event, on what is on top there, stamped as it is made; was it heard to its end? */
async function send(type: string, x: number, y: number, o: One = {}) {
  const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: o.id ?? 1, pointerType: o.kind ?? 'mouse', isPrimary: o.primary ?? true, button: o.button ?? 0, detail: type === 'click' ? 1 : 0 })
  Object.defineProperty(e, 'timeStamp', { value: performance.now() })
  await act(async () => { (o.to ?? document.elementFromPoint(x, y)!).dispatchEvent(e) })
}
/* a whole press: down, up, click, as a browser sends them, each on what stands there by then. `held`: how long before the let-go; `then`: how long after it
   the test goes on */
async function at(x: number, y: number, kind: Kind = 'mouse', { held = 0, then = 90, button = 0 }: { held?: number; then?: number; button?: number } = {}) {
  const one = { id: idOf(kind), kind, button }
  await send('pointerdown', x, y, one)
  if (held) await later(held)
  await send('pointerup', x, y, one)
  if (button === 0) await send('click', x, y, one)
  else await send('contextmenu', x, y, one)
  if (then) await later(then)
}
function make(tag: string, words = '', into: Element = document.body) {
  const b = document.createElement(tag); b.dataset.made = ''; if (words) b.textContent = words; into.appendChild(b)
  let n = 0
  b.addEventListener('click', () => { n++ })
  return { b, n: () => n }
}
const button = (words: string, into?: Element) => make('button', words, into)
const card = () => document.querySelector('[data-testid="discard-card"]')
const TOUCH = { kind: 'touch' as const }

/* the list as it stands with the card up, and as Keep editing leaves it: Relay's name goes up out of sight, "Suspend" comes where it stood. "Archive" stands in
   plain view beside the card all along */
const CARD: [number, number, number, number] = [300, 200, 320, 120]
async function page(asks = false) {
  const relay = button('Relay'), suspend = button('Suspend'), archive = button('Archive')
  const form = make('div').b; form.innerHTML = '<input value="typed">'
  render(<DiscardCard />)
  const answers: boolean[] = []; let asked = 0
  const ask = () => { asked++; void askDiscard({ forms: [{ name: 'Ranger’s row', open: () => true, el: () => form }], at: relay.b }).then(a => { answers.push(a) }) }
  if (asks) relay.b.addEventListener('click', ask)   // as a name on Admin → Users does while another row has two boxes changed
  await act(async () => { ask() }); expect(card(), 'premise: the card stands').not.toBeNull()
  const stay = tid('discard-stay')!, go = tid('discard-go')!
  layOut(() => [
    [stay, 480, 270, 130, 36], [go, 320, 270, 140, 36], [card(), ...CARD], [archive.b, 700, 20, 90, 36],
    ...(card() ? [[relay.b, 300, 400, 600, 36], [suspend.b, 300, 1400, 600, 36]] as Box[] : [[relay.b, 300, -600, 600, 36], [suspend.b, 300, 400, 600, 36]] as Box[]),
  ])
  await later(800)
  /* the card as it stood, nothing answered, nothing pressed, nothing moved, the keys still on its safe answer */
  const stands = (say = '') => expect({ card: !!card(), answers: [...answers], asked, pressed: relay.n() + suspend.n() + archive.n(), moved, keys: document.activeElement === stay }, say)
    .toEqual({ card: true, answers: [], asked: 1, pressed: 0, moved: 0, keys: true })
  return { relay, suspend, archive, form, answers, stay, go, stands, asked: () => asked }
}

describe('a press beside "Discard what you typed?" does nothing (D4942)', () => {
  it.each(KINDS)('ten quick presses at one place (%s): the card stays, nothing is pressed, nothing moves, the keys stay on it', async kind => {
    const s = await page()
    for (let k = 1; k <= 10; k++) { await at(500, 418, kind); s.stands(`press ${k}`) }
  })
  it.each(KINDS.flatMap(k => [[k, 30, 0], [k, 100, 0], [k, -480, 340], [k, 16, 16]] as const))('…nor where each falls away from the last (%s, by %i and %i pixels)', async (kind, dx, dy) => {
    const s = await page()
    await at(500, 418, kind); s.stands('the first')
    for (const k of [1, 2]) { await at(500 + (k % 2) * dx, 418 + (k % 2) * dy, kind); s.stands(`${k} on`) }
  })
  it.each([0, 300, 600, 2000])('…however long he waits between them (%i ms), or holds one down', async gap => {
    const s = await page()
    for (const k of [1, 2, 3]) { await at(500, 418, 'mouse', { held: k === 2 ? 700 : 0, then: gap }); s.stands(`press ${k}`) }
  })
  it('…by the right button, and by one after another of his fingers, pen and mouse', async () => {
    const s = await page()
    await at(500, 418, 'mouse', { button: 2 }); s.stands('the right button')
    for (const kind of ['touch', 'pen', 'mouse', 'touch', 'mouse'] as const) { await at(500, 418, kind, { then: 40 }); s.stands(kind) }
  })
  it.each(KINDS)('what stands in plain view beside it is not pressed, however often (%s)', async kind => {
    const s = await page()
    for (const k of [1, 2, 3]) { await at(740, 38, kind); s.stands(`"Archive", press ${k}`) }
  })
  it('the name that raised it, pressed again: no second question', async () => {
    const s = await page(true)
    for (const gap of [90, 900, 90]) { await at(500, 418, 'mouse', { then: gap }); s.stands() }
  })
  /* (a mouse's click comes with its lift, however late the page hears the two) */
  it('a busy page that hears each let-go and its click late: nothing', async () => {
    const s = await page(), one = { id: 1, kind: 'mouse' as const }
    for (const k of [1, 2, 3]) { await send('pointerdown', 500, 418, one); await later(600); await send('pointerup', 500, 418, one); await send('click', 500, 418, one); await later(k * 300); s.stands(`press ${k}`) }
  })
  it('nothing on the page hears such a press, nor its let-go or its click', async () => {
    const s = await page(), heard: string[] = []
    for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'contextmenu']) { const l = () => { heard.push(t) }; document.addEventListener(t, l, true); offs.push(() => document.removeEventListener(t, l, true)) }
    await at(740, 38); await at(740, 38, 'mouse', { button: 2 }); await at(740, 38, 'touch')
    s.stands(); expect(heard).toEqual([])
  })
})

describe('"Discard", "Keep editing" and Escape each still answer it, at once after a press beside it', () => {
  it.each(KINDS)('"Keep editing" (%s): his form back, the keys in its box', async kind => {
    const s = await page()
    await at(500, 418, kind); s.stands()
    await at(540, 288, kind); expect([card(), s.answers, s.suspend.n()]).toEqual([null, [false], 0])
    expect(document.activeElement).toBe(s.form.querySelector('input'))
  })
  it.each(KINDS)('"Discard" (%s): what he pressed goes on, once', async kind => {
    const s = await page()
    await at(500, 418, kind); await at(500, 418, kind); s.stands()
    await at(380, 288, kind); expect([card(), s.answers, s.suspend.n()]).toEqual([null, [true], 0])
  })
  it('…a finger that slid off the card’s edge, 20 pixels away, then "Discard": his own', async () => {
    const s = await page()
    await at(380, 325, 'touch', { then: 60 }); s.stands()
    await at(380, 305, 'touch'); expect(s.answers).toEqual([true])
  })
  it('Escape is Keep editing', async () => {
    const s = await page()
    await at(500, 418); s.stands()
    await escape(); expect([card(), s.answers]).toEqual([null, [false]])
  })
  /* what is carried in the hand is put back first, as ever: only what is drawn in the page's own flow gives way to the question */
  it('Escape with something carried in the hand puts that back, and the next answers the question', async () => {
    const s = await page(); let back = 0
    offs.push(escHeld(() => { back++ }))
    await escape(); expect([back, !!card()]).toEqual([1, true])
    offs.pop()!(); await escape(); expect([back, !!card()]).toEqual([1, false])
    await later(50); expect(s.answers).toEqual([false])
  })
  it('"Keep editing" itself: the second quick press is ignored, a third counts, as in the live app', async () => {
    const s = await page()
    layOut(() => [[card() ? s.stay : s.suspend.b, 480, 270, 130, 36], [card(), ...CARD]])
    await at(540, 288); expect([card(), s.answers]).toEqual([null, [false]])
    await at(540, 288); expect(s.suspend.n(), 'the second').toBe(0)
    await at(540, 288); expect(s.suspend.n(), 'the third').toBe(1)
  })
  /* (his D4812, 3A: a tap made just before another, on a stalled page, may be lost and he makes it again) */
  it('"Discard" tapped on a stalled phone, its click late, and a tap beside it meanwhile: the card stays, and "Discard" tapped again answers, once', async () => {
    const s = await page(), one = { ...TOUCH, id: idOf('touch') }
    await send('pointerdown', 380, 288, one); await send('pointerup', 380, 288, one); await later(70)
    await send('pointerdown', 60, 500, { ...TOUCH, id: 900 }); await send('click', 380, 288, one); await send('pointerup', 60, 500, { ...TOUCH, id: 900 }); await later(600)
    s.stands()
    await at(380, 288, 'touch'); expect([card(), s.answers]).toEqual([null, [true]])
  })
})

describe('fingers', () => {
  it('a finger that scrolls the page beside it: the scroll is the browser’s, the card stays', async () => {
    const s = await page(), one = { ...TOUCH, id: idOf('touch') }
    const touch = async (type: string) => { const e = new Event(type, { bubbles: true, cancelable: true }); await act(async () => { s.relay.b.dispatchEvent(e) }); return e.defaultPrevented }
    await send('pointerdown', 500, 418, one)
    expect([await touch('touchstart'), await touch('touchmove')], 'not refused').toEqual([false, false])
    await send('pointercancel', 500, 380, one); await later(300)
    s.stands(); await at(500, 418, 'touch'); s.stands()
  })
  /* A PINCH OF THE GRID presses nothing, so it zooms; its touch ends are eaten with the press they are of (ui/pinchzoom.ts hears them on the window) */
  it('two fingers put down beside it, spread and lifted: the grid is at rest after, the card up', async () => {
    const s = await page(), surface = make('div').b, grid = make('div', '', surface).b; let z = 1
    offs.push(wirePinch({ surface, target: () => grid, get: () => z, min: () => 0.34, apply: v => { z = v } }))
    layOut(() => [[card(), ...CARD], [surface, 0, 340, 900, 400]])
    const a = { ...TOUCH, id: idOf('touch') }, b = { ...TOUCH, id: idOf('touch'), primary: false }
    const touch = (type: string, d: number) => act(async () => {
      const e = new Event(type, { bubbles: true, cancelable: true })
      Object.defineProperty(e, 'touches', { value: d ? [-d, d].map((v, i) => ({ identifier: i, clientX: 450 + v, clientY: 500, target: surface })) : [] })
      surface.dispatchEvent(e)
    })
    await send('pointerdown', 400, 500, a); await send('pointerdown', 500, 500, b)
    await touch('touchmove', 50); await touch('touchmove', 75); expect(grid.style.transform, 'premise: stretched').not.toBe('')
    await send('pointerup', 375, 500, a); await send('pointerup', 525, 500, b); await touch('touchend', 0)
    expect([grid.style.transform, z > 1]).toEqual(['', true]); s.stands()
  })
  /* A WINDOW THAT SCROLLS, the question hanging in it (ui/floatwin.ts holdPageScroll, D686): the window judges a swipe by where the finger came down, and the
     question stops that event for what is under it. It was measured from his tap on the ✕ instead, at the window's top: a swipe up read as one down, and nothing
     scrolled until he answered (a code read, 1 Jan 27) */
  it.each([['at its top', 0, [false, true]], ['part way down', 200, [false, false]], ['at its foot', 600, [true, false]]] as const)('a swipe beside it on the window it hangs in, %s, scrolls that window as ever, again and again', async (_n, top, refused) => {
    const win = make('div').b, x = button('✕', win), list = make('div', '', win).b, line = make('p', 'Remarks', list).b, form = make('div', '', list).b
    win.className = 'floatwin'; offs.push(escCloses(() => win, () => {}, null, { id: 'mine', win: true }), holdPageScroll(win))
    list.style.overflowY = 'auto'
    for (const [k, value] of [['scrollHeight', 900], ['clientHeight', 300], ['scrollTop', top]] as const) Object.defineProperty(list, k, { value, configurable: true })
    x.b.addEventListener('click', () => { void askDiscard({ forms: [{ name: 'Every Monday', open: () => true, el: () => form }], at: x.b }) })
    render(<DiscardCard />)
    layOut(() => [[card(), 60, 90, 320, 120], [x.b, 340, 40, 44, 44], [line, 20, 220, 360, 400], [win, 0, 30, 400, 700]])
    const touch = async (type: string, y: number, on: Element) => {
      const e = new Event(type, { bubbles: true, cancelable: true }); Object.defineProperty(e, 'touches', { value: type === 'touchend' ? [] : [{ identifier: 1, clientX: 180, clientY: y, target: on }] })
      await act(async () => { on.dispatchEvent(e) }); return e.defaultPrevented
    }
    /* his finger down, moved by 100, and up again or taken by the browser for its scroll: was it refused? */
    const swipe = async (by: number) => {
      const one = { ...TOUCH, id: idOf('touch') }; await send('pointerdown', 180, 420, one); await touch('touchstart', 420, line)
      const no = await touch('touchmove', 420 + by, line)
      if (no) { await send('pointerup', 180, 420 + by, one); await touch('touchend', 0, line) } else await send('pointercancel', 180, 420 + by, one)
      await later(600); return no
    }
    expect([await swipe(-100), await swipe(100)], 'premise: with no question up').toEqual(refused)
    const one = { ...TOUCH, id: idOf('touch') }
    await send('pointerdown', 360, 60, one); await touch('touchstart', 60, x.b); await send('pointerup', 360, 60, one); await touch('touchend', 0, x.b); await send('click', 360, 60, one)
    await later(800); expect(card(), 'premise: the question is up').not.toBeNull()
    for (const go of ['the first', 'the second']) expect([await swipe(-100), await swipe(100)], go).toEqual(refused)
    expect(card()).not.toBeNull()
  })
})

/* A PHONE HAS NO ESCAPE, so its two answers must be there to press: the slim Changes bar keeps its place over every movable window (ui/layers.ts), and a question
   asked from a window dragged low stood under it (the plan's second reader, 1 Jan 27) */
describe('asked from a movable window dragged low, the phone’s slim Changes bar at the screen’s foot', () => {
  it.each([[true, 459], [false, 629]])('(the bar up: %s) the question stands clear of it', async (up, top) => {
    const win = make('div').b, x = button('✕', win), bar = make('div').b; win.className = 'floatwin'; bar.className = up ? 'chgwin bar' : ''
    offs.push(escCloses(() => win as HTMLElement, () => {}))   // (in the app's list of what is open, as every such window is)
    render(<DiscardCard />)
    const at = (el: Element | null, side: 'left' | 'top') => parseFloat((el as HTMLElement | null)?.style[side] ?? '') || 0
    layOut(() => [[card(), at(card(), 'left'), at(card(), 'top'), 320, 122], [bar, 0, 720, innerWidth, 48], [x.b, 340, 590, 30, 30], [win, 20, 580, 360, 180]])
    await act(async () => { void askDiscard({ forms: [{ name: 'Every Monday', open: () => true, el: () => win }], at: x.b }) })
    expect(innerHeight, 'premise').toBe(768); expect(card()!.closest('.floatwin'), 'premise: it hangs in the window').toBe(win)
    expect(at(card(), 'top')).toBe(top)
  })
})

/* one finger resting on the question leaves a second finger's press to the page (D3288), and a press in a window brings it forward: it stood over the question,
   every tap on it was a press beside that question, and a phone has no Escape: only a reload got him out (a walk, 1 Jan 27) */
describe('another window brought forward while the question stands', () => {
  const win = (id: string) => {
    const b = make('div').b; b.className = 'floatwin'
    offs.push(escCloses(() => b, () => {}, null, { id, win: true }))
    return b
  }
  const layer = () => standsAt(card() as HTMLElement) ?? 0
  it('the question on the page: it stays in front of the window, and Escape is its', async () => {
    win('behind'); const s = await page(); expect(_escFront(), 'premise').toBe(card())
    act(() => pressForward('behind'))
    expect([_escFront() === card(), layer() > (_layerOf('behind') ?? 0)]).toEqual([true, true])
    await escape(); await later(50); expect([card(), s.answers]).toEqual([null, [false]])
  })
  it('the question in one of two windows: that window and the question stay in front of the other; once answered, the other comes forward as ever', async () => {
    win('other'); const mine = win('mine'), at = button('✕', mine).b, form = make('div', '', mine).b
    render(<DiscardCard />)
    await act(async () => { void askDiscard({ forms: [{ name: 'Every Monday', open: () => true, el: () => form }], at }) })
    expect([!!card(), mine.contains(card())], 'premise: it hangs in the window').toEqual([true, true])
    const over = () => (_layerOf('mine') ?? 0) > (_layerOf('other') ?? 0)
    act(() => pressForward('other')); expect([over(), _escFront() === card()]).toEqual([true, true])
    await escape(); expect(card()).toBeNull()
    act(() => pressForward('other')); expect(over()).toBe(false)
  })
  it('a window opened since the question, over it: brought forward, it is in front, as it was', async () => {
    await page(); const b = win('since'); expect(_escFront(), 'premise').toBe(b)
    act(() => pressForward('since'))
    expect([_escFront() === b, (_layerOf('since') ?? 0) > layer()]).toEqual([true, true])
  })
})

describe('left alone', () => {
  it('a question standing in front of the card keeps its own press, this card going as Keep editing (D3292)', async () => {
    const s = await page(), front = make('div').b, yes = button('Yes', front); front.className = 'upconf-pop'
    layOut(() => [[card(), ...CARD], [yes.b, 300, 400, 600, 36]])
    await at(500, 418); expect([card(), s.answers, yes.n()]).toEqual([null, [false], 1])
  })
  it('every other question card goes by a press beside it, which presses nothing; the next is an ordinary one', async () => {
    const b = button('Delete'); let gone = 0
    const ask = render(<AskCard at={null} testid="ask" label="q" question="Delete Hex?" onCancel={() => { gone++; ask.rerender(<i />) }}><button type="button" className="abtn primary">Keep</button></AskCard>)
    layOut(() => [[tid('ask'), ...CARD], [b.b, 300, 400, 600, 36]])
    await at(500, 418); expect([gone, b.n()], 'the first only closes it').toEqual([1, 0])
    await at(500, 418); await at(700, 418); expect(b.n()).toBe(2)
  })
  const mine = (t: string) => INPUTS.find((x: any) => x.title === t) as any
  const file = (who: string, title: string) => expect(commitInput(null, draftOf({ person: who, type: 'Duty', title, date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), [who])).toBe(true)
  it.each([
    ['"Close it and lose them?"', async () => { await press(tid('win-inputedit-x'), 'the ✕') }, 'inped-escask'],
    ['"Open the other input and lose them?"', async () => { await doing(() => setInpEdit(mine('Range'))) }, 'inped-swap'],
  ])('the Input window’s %s goes by a press beside it, his words kept, and the next press is an ordinary one at once', async (_n, raise, id) => {
    await app('saber')
    await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); file('ammo', 'Range'); file('rocky', 'Trip') })
    await doing(() => setInpEdit(mine('Trip'))); await typeIn('#inpEditRmk', 'mine')
    const other = button('Filter')
    await raise(); expect(tid(id), 'premise: the card stands').not.toBeNull()
    layOut(() => [[other.b, 700, 20, 90, 36]])
    await at(500, 418); expect([tid(id), INPEDIT === mine('Trip'), ($('#inpEditRmk') as HTMLInputElement).value], 'Keep editing').toEqual([null, true, 'mine'])
    await at(740, 38); expect(other.n()).toBe(1)
  })
  it('nothing of a press beside it is left for the next test', async () => {
    const s = await page()
    await send('pointerdown', 500, 418); resetAnswerTwin()
    act(() => { discardStanding()?.answer(false) })
    await at(500, 418); expect(s.suspend.n()).toBe(1)
  })
})

/* ON THE REAL PAGE: Saber (142's master admin) has changed two boxes of Ranger's (142's member's) row, and goes somewhere else */
describe('Admin → Users', () => {
  const on = () => accountById(ACCT.ranger)!.on, name = (pid: string) => $(`#accList .acc-row[data-person="${pid}"] .acc-tap`)
  const typed = () => [($('#accEdName') as HTMLInputElement | null)?.value, ($('#accEdRole') as HTMLSelectElement | null)?.value]
  const changed = async () => {
    await app('saber'); await goAdmin(); await press(name(PID.ranger))
    await typeIn('#accEdName', 'ranger.changed@mail'); await typeIn('#accEdRole', 'admin')
    expect([$('#accEdOnOff')?.textContent, on()], 'premise').toEqual(['Suspend', true])
  }
  const asHeWas = (say = '') => expect([!!card(), on(), $('#accEdOnOff')?.textContent, typed()], say).toEqual([true, true, 'Suspend', ['ranger.changed@mail', 'admin']])
  it.each(KINDS)('quick presses beside the question, on "Suspend" itself among them, suspend nobody (%s)', async kind => {
    await changed(); await press(name(PID.hunter)); expect(card()).not.toBeNull(); await later(800)
    layOut(() => [[card(), 240, 525, 320, 122], [$('#accEdOnOff'), 300, 300, 84, 36], [name(PID.hunter), 0, 0, innerWidth, 290]])
    for (const [x, y] of [[340, 318], [340, 318], [340, 318], [60, 100], [60, 600], [340, 318]] as const) { await at(x, y, kind); asHeWas(`at ${x}, ${y}`) }
  })
  /* A window made narrow shows Admin's list of pages alone, and made wide again draws Users anew: his open row, or "Add a person", joined Escape's list again as
     the newest thing and took the key from the question, which then could not be answered by it (a walk, 1 Jan 27) */
  it.each(['his open row', '"Add a person"'])('the window made narrow and wide again under the question (%s): Escape is still Keep editing', async what => {
    const phone = HOOKS.isPhone; offs.push(() => { HOOKS.isPhone = phone })
    await app('saber'); await doing(() => setPage('admin'))   // (as he comes to it: no page of Admin's list pressed)
    const row = what === 'his open row', box = row ? '#accEdName' : '#accAddCs'
    await press(row ? name(PID.ranger) : $('#accAddOpen'))
    await typeIn(box, 'changed'); await typeIn(row ? '#accEdRole' : '#accAddIni', row ? 'admin' : 'CH')
    await press($('#topnav [data-page="quals"]')); await later(800); expect(card(), 'premise: it is asked').not.toBeNull()
    for (const narrow of [true, false]) await doing(() => { HOOKS.isPhone = () => narrow })
    expect([!!card(), ($(box) as HTMLInputElement).value], 'premise: both still up').toEqual([true, 'changed'])
    await escape(); expect([card(), discardStanding(), ($(box) as HTMLInputElement | null)?.value]).toEqual([null, null, 'changed'])
  })
  /* the reading of D4942: where the Filter's panel is open too, the question wins and the panel stays */
  it('the Filter open, the question raised by the keys: a press beside both leaves both, and nobody is suspended; its answer is its own', async () => {
    await changed(); await press($('#accFilter')); await later(800)
    await keyPress($('#topnav [data-page="quals"]'), 'the Quals tab'); await later(800)
    const panel = () => $('#accFilterPanel')
    expect([!!panel(), !!card()], 'premise: both are up').toEqual([true, true])
    layOut(() => [[tid('discard-stay'), 420, 600, 120, 36], [card(), 240, 525, 320, 122], [panel(), 600, 225, 380, 300], [$('#accEdOnOff'), 300, 300, 84, 36]])
    for (const kind of KINDS) for (const [x, y] of [[340, 318], [60, 700], [700, 300]] as const) { await at(x, y, kind); asHeWas(`${kind} at ${x}, ${y}`); expect(panel(), 'the panel').not.toBeNull() }
    /* (its own answer pressed is a press on a question in front: the panel goes with it, never left over his row) */
    await at(480, 618); expect([card(), on(), typed(), panel()]).toEqual([null, true, ['ranger.changed@mail', 'admin'], null])
  })

  /* IT HANGS IN THE MENU IT WAS ASKED FROM, and each menu closes by a press outside itself: it took the question with it, unanswered, and the next press was his
     own (the plan's two readers, 1 Jan 27: the bell's list heard a mouse's click on the window itself; all three a second finger's press, which the question
     leaves to the page, D3288) */
  const MENUS: [string, () => Promise<void>, () => boolean, () => Promise<void>][] = [
    ['the bell’s list', () => tapLine(inputLine(PID.saber, 'u149', of('u149'))), () => BELLLIST, async () => { await act(async () => { closeBellList() }) }],   // (the bell tells its own listeners alone)
    ['the top bar’s squadron list', () => topPick('u149'), () => !!$('#sqnMenu'), async () => {}],
    ['the ☰ menu’s squadron list', () => drawerPick('u149'), () => DRAWER && !!$('#drawerSqnList'), () => doing(() => setDrawer(false))],
  ]
  const hung = async (raise: () => Promise<void>, open: () => boolean) => {
    await changed(); await raise(); await later(800)
    expect([!!card(), open(), UNIT], 'premise: the question hangs in the open menu').toEqual([true, true, 'u142'])
    layOut(() => [[tid('discard-stay'), 420, 200, 120, 36], [card(), 240, 125, 320, 122], [$('#accEdOnOff'), 300, 500, 84, 36]])
  }
  it.each(MENUS.flatMap(m => KINDS.map(k => [m[0], k, m[1], m[2]] as const)))('hung in %s, whole presses outside it (%s): the menu and the question stay, nobody is suspended; then it answers', async (_n, kind, raise, open) => {
    await hung(raise, open)
    for (const [x, y] of [[60, 600], [340, 518], [340, 518], [340, 518]] as const) { await at(x, y, kind); asHeWas(`at ${x}, ${y}`); expect(open(), 'the menu').toBe(true) }
    await at(480, 218, kind); expect([card(), on(), typed(), UNIT]).toEqual([null, true, ['ranger.changed@mail', 'admin'], 'u142'])
  })
  it.each(MENUS)('hung in %s, one finger resting on the question and a second put down outside: both stay, lifted either way round', async (_n, raise, open) => {
    await hung(raise, open)
    for (const firstUpFirst of [true, false]) {
      const a = { ...TOUCH, id: idOf('touch') }, b = { ...TOUCH, id: idOf('touch'), primary: false }
      await send('pointerdown', 300, 150, a); await later(50); await send('pointerdown', 60, 600, b); await later(50)
      for (const [o, x, y] of firstUpFirst ? [[a, 300, 150], [b, 60, 600]] as const : [[b, 60, 600], [a, 300, 150]] as const) await send('pointerup', x, y, o)
      await later(600); asHeWas(); expect(open(), 'the menu').toBe(true)
    }
  })
  it.each(MENUS)('%s with no question in it closes by a press outside, as ever', async (_n, raise, open) => {
    await hung(raise, open); await at(480, 218); await later(800)
    if (_n.startsWith('the bell')) await press($('#notifyBell')); else if (_n.startsWith('the top')) await press($('#sqnMenuBtn')); else { await doing(() => setDrawer(true)); await press($('#drawerSqnBtn')) }
    await later(800); expect([open(), card()], 'premise: open, no question').toEqual([true, null])
    await at(60, 600); expect(open()).toBe(false)
  })
  /* (a list leaves the page as its menu shuts; what the panel itself holds, a page link or Logout, stays on it out of sight) */
  const LINK: (typeof MENUS)[number] = ['the ☰ menu, asked from its page link,', async () => { await doing(() => setDrawer(true)); await press($('#drawerNav a[data-page="quals"]'), 'the ☰ menu’s Quals') }, () => DRAWER, () => doing(() => setDrawer(false))]
  it.each([...MENUS.filter(m => !m[0].startsWith('the top')), LINK])('%s taken away by another road while the question hangs in it: no question is left standing unseen, nothing moves, and the text keys are his again', async (_n, raise, open, away) => {
    await hung(raise, open); moved = 0
    await away(); expect([open(), card(), discardStanding(), moved, on(), typed()]).toEqual([false, null, null, 0, true, ['ranger.changed@mail', 'admin']])
    const z = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true })
    await act(async () => { $('#accEdName')!.dispatchEvent(z) }); expect(z.defaultPrevented).toBe(false)
  })
})
