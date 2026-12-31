// @vitest-environment jsdom
/* A WINDOW JUST OPENED IGNORES A FINGER'S TAP FOR HALF A SECOND (his D4790), AND THE CALENDAR'S ✕ TAPPED TWICE NEVER OPENS SETTINGS (his D4791) —
   chat 666, 30 Dec 26; the redesign after the plan's read (docs/superpowers/plans/2026-12-30-lw-four-answers-plan.md steps 1 and 2).
   On a phone Saber taps a day in one man's row and at once a day in another's: the first day's window comes up under his finger and the second tap
   pressed what was there (Auto-approve went off and stayed off). THE ONE RULE HELD HERE: a finger's or a pen's press may press a thing only if it
   BEGAN half a second or more after he could first see the window that thing stands in. Asked of the press's own beginning, never of when the page
   heard it; of every window that stands over the Leave War, whoever wrote it; and of that press alone, so no other press loses its lift or its click.
   Pressed as a browser presses: each event carries the moment it was made, on a clock of the test's own (testkit `ownClock`), and a click comes only
   after its press. WHAT HE MEANS is pinned beside it: a tap beside the window, the number pad's keys (left as they were: READING D4790, open), the day panel's ‹ ›,
   a swipe, a key, a mouse (READING D4790, open: one named line in the build). */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useEffect, useRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { initStore as raptorInitStore } from '../state/store'
import { setSession } from '../state/auth'
import { installGlobalUndo } from '../state/undo-wire'
import { _resetTimeline } from '../undo/timeline'
import { resetAnswerTwin } from '../ui/AskCard'
import { DaysWindow } from '../ui/DaysWindow'
import { DiscardCard } from '../ui/DiscardCard'
import { DocViewer } from '../ui/DocViewer'
import { FloatWin } from '../ui/FloatWindow'
import { setDaysWin, setDocView } from '../ui/pops'
import { useSheet } from '../ui/sheetfocus'
import { initStore, lwHistInit, setRole, setViewer } from './state/store'
import { setLwOnScreen } from './state/screen'
import { memoryBackend } from './state/storage'
import { elevenCounters, ownClock } from './testkit'
import { LeaveWarPage } from './LeaveWarPage'
import { pendingCount } from './approvals'
import { getFlyPlan, setFlyRule } from '../state/flyplan'
import { flyMonth, openDays, openRequestDocs } from './sync'
import { Topbar } from './ui/Chrome'
import { closeDayPanel, openDayPanel } from './ui/daypanelopen'
import { lwEscCloses } from './ui/lwescape'
import { askLw, setApprMode } from './ui/lwnav'
import { Matrix } from './ui/Matrix'
import { Sheet } from './ui/Sheet'

vi.setConfig({ testTimeout: 30000 })
/* the time between two presses is the test's own, never the machine's: `wait` moves the clock and lets the same time really pass (a frame is drawn
   in it); `pass` moves the clock alone, a page busy that long */
const { wait, pass } = ownClock()
const ISNAP = JSON.stringify(INPUTS)
const DAY = 'cell-dusk-2026-01-30', OTHER = 'cell-asics-2026-01-29', PENDING = 'cell-asics-2026-01-23'
const MON = '2026-01-05', TUE = '2026-01-06', WED = '2026-01-07'
const id = (t: string) => screen.getByTestId(t)
const maybe = (t: string) => screen.queryByTestId(t)
const picker = () => maybe('bid-picker')
const tick = () => id('bid-approve-tick').getAttribute('aria-checked')

/* WHAT A BROWSER SAYS OF A FINGER'S CLICK (ui/presses.ts): Chromium calls it a touch's, with the touch's number; his iPhone a mouse's, with the
   touch's number; Playwright's WebKit a mouse's, number 1, which no finger has. A pen is a pen, and sends no touch events */
type How = 'touch' | 'iphone' | 'nameless' | 'pen' | 'mouse'
let fingers = 20
function finger(x = 200, y = 300, how: How = 'touch') {
  const n = how === 'mouse' ? 1 : ++fingers
  const init = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: x, clientY: y, pointerId: n, pointerType: how === 'pen' ? 'pen' : how === 'mouse' ? 'mouse' : 'touch' }
  const says = how === 'iphone' ? { pointerType: 'mouse' } : how === 'nameless' ? { pointerType: 'mouse', pointerId: 1 } : {}
  /* MADE NOW: stamped as a browser stamps a press when it is made, however late the page hears it */
  const make = (type: string, detail = 0) => { const e = new PointerEvent(type, { ...init, ...(type === 'click' ? says : {}), detail }); void e.timeStamp; return e }
  const hear = (el: Element | Window, e: Event) => { let went = true; act(() => { went = el.dispatchEvent(e) }); return went }
  return {
    n, make, hear,
    down: (el: Element) => hear(el, make('pointerdown')),
    lift: (el: Element) => hear(el, make('pointerup')),
    /* the mouse press a browser makes of a tap, just before its click: false where the page refused it, so no box takes the keys */
    mouse: (el: Element) => hear(el, new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y, detail: 1 })),
    click: (el: Element, detail = 1) => hear(el, make('click', detail)),
    cancel: (el: Element) => hear(el, make('pointercancel')),
  }
}
/* a tap, whole: down, lift, click, where it stands now */
const tap = (el: Element, x = 200, y = 300, how: How = 'touch') => { const f = finger(x, y, how); f.down(el); f.lift(el); f.click(el) }
const enter = (el: Element) => { if (fireEvent.keyDown(el, { key: 'Enter' })) fireEvent.click(el, { detail: 0 }) }
/* the page has drawn what came, the clock standing: he can see it from the frame after the one that draws it */
const frame = () => act(async () => { await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))) })

const mem = new Map<string, string>()
const origEFP = document.elementFromPoint
beforeEach(() => {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  mem.clear()
  storeBackend.impl = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { if (v === 'null') mem.delete(k); else mem.set(k, v) }, keys: () => [...mem.keys()] } as any
  raptorInitStore()
  setSession({ user: 'admin-test', role: 'admin' })
  _resetTimeline(); installGlobalUndo()
  initStore(memoryBackend()); lwHistInit(); setRole('admin'); setLwOnScreen(true)
  /* jsdom draws nothing: the grid's press machine asks what is under a finger */
  document.elementFromPoint = () => null
})
afterEach(() => {
  vi.unstubAllGlobals()
  act(() => closeDayPanel())
  resetAnswerTwin(); cleanup(); setApprMode('off'); setDaysWin(null); setDocView(null)
  document.getElementById('page-leavewar')?.remove()
  setSession(null); storeBackend.impl = null; _resetTimeline(); document.elementFromPoint = origEFP
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i))
})

/* Saber's day, opened by his own finger */
const openDay = () => { render(<Matrix />); tap(id(DAY)); expect(picker(), 'the day\'s window').toBeTruthy() }

describe('the fault he met: the second of two quick taps on the grid falls on the window come up under it (D4790)', () => {
  it.each<[string, How]>([['a finger, its click a touch\'s (Chromium)', 'touch'], ['a finger, its click a mouse\'s with the touch\'s number (his iPhone)', 'iphone'],
    ['a finger, its click named for no press (Playwright\'s WebKit)', 'nameless'], ['a pen', 'pen']])('%s: the tap that falls on Auto-approve 0.2 s on leaves it on; one at 0.6 s is his', async (_says, how) => {
    openDay()
    await wait(200)
    tap(id('bid-approve-tick'), 180, 520, how)
    expect(tick(), 'ignored: it stays on').toBe('true')
    await wait(400)
    tap(id('bid-approve-tick'), 180, 520, how)
    expect(tick(), 'his own at 0.6 s').toBe('false')
  })
  it('a leave button under the finger: nothing is placed and the window stays; at 0.6 s the leave is placed', async () => {
    openDay()
    await wait(200)
    tap(id('bid-LL'), 180, 520)
    expect(picker(), 'nothing placed, nothing closed').toBeTruthy()
    await wait(400)
    tap(id('bid-LL'), 180, 520)
    expect(picker(), 'placed, and the window closes').toBeNull()
  })
  it('its ✕ under the finger: the window stays, and the day behind is not opened', async () => {
    openDay()
    await wait(200)
    tap(id('bid-cancel'), 180, 520)
    expect(picker()).toBeTruthy()
    expect(document.querySelectorAll('.bidsheet')).toHaveLength(1)
  })
  it('a box under the finger takes no keys: the mouse press a browser makes of the tap is refused', async () => {
    render(<Matrix />); tap(id('event-0-2026-01-05')); expect(id('event-sheet')).toBeTruthy()
    await wait(200)
    const f = finger(180, 520), box = id('event-text')
    f.down(box); f.lift(box)
    expect(f.mouse(box), 'refused, so the box is not focused').toBe(false)
    f.click(box)             // (and its click, which a browser sends after it: refused too, and that press is over)
    await wait(400)
    const g = finger(180, 520); g.down(box); g.lift(box)
    expect(g.mouse(box), 'his own at 0.6 s').toBe(true)
  })
  it('an ignored tap never makes the half second longer: three ignored, and the one at 0.52 s is his', async () => {
    openDay()
    for (const ms of [100, 200, 150]) { await wait(ms); tap(id('bid-approve-tick'), 180, 520); expect(tick()).toBe('true') }
    await wait(70)
    tap(id('bid-approve-tick'), 180, 520)
    expect(tick()).toBe('false')
  })
})

describe('asked of when he BEGAN the press, never of when the page heard it', () => {
  it('both taps made and lifted before the page hears the first click; the second one\'s click falls on Auto-approve 0.7 s later: it stays on', async () => {
    render(<Matrix />)
    const one = finger(200, 300), two = finger(180, 520)
    one.down(id(DAY)); pass(50); one.lift(id(DAY)); pass(100); two.down(id(OTHER)); pass(60); two.lift(id(OTHER))
    pass(500); one.click(id(DAY)); expect(picker(), 'the first day\'s window').toBeTruthy()
    await frame()
    two.click(id('bid-approve-tick')); expect(tick()).toBe('true')
    /* …and several seconds on, the same */
    const three = finger(180, 520); three.down(id(OTHER)); three.lift(id(OTHER))
    pass(5000); three.click(id('bid-approve-tick')); expect(tick(), 'made as the window came, its click heard 5 s late').toBe('true')
  })
  it('the second press down before the first click is heard, lifted after the window came: its click presses nothing in it', async () => {
    render(<Matrix />)
    const one = finger(200, 300), two = finger(180, 520)
    one.down(id(DAY)); one.lift(id(DAY)); pass(120); two.down(id(OTHER))
    pass(300); one.click(id(DAY)); expect(picker()).toBeTruthy()
    await frame(); pass(100)
    two.lift(id(OTHER)); two.click(id('bid-LL'))
    expect(picker(), 'nothing placed').toBeTruthy()
  })
  it('a press made at 0.3 s and heard at 0.9 s, down, lift and click: ignored', async () => {
    openDay(); await frame()
    pass(300)
    const f = finger(180, 520), d = f.make('pointerdown'), u = f.make('pointerup'), c = f.make('click', 1)
    pass(600)
    const on = id('bid-approve-tick'); f.hear(on, d); f.hear(on, u); f.hear(on, c)
    expect(tick()).toBe('true')
  })
  it('down at 0.499 s and lifted at 0.9 s: ignored. Down at 0.5 s: his', async () => {
    openDay()
    await wait(499)
    const f = finger(180, 520), on = id('bid-approve-tick'); f.down(on)
    await wait(401)
    f.lift(on); f.click(on); expect(tick(), 'begun too soon, however long it is held').toBe('true')
    cleanup(); openDay()
    await wait(500)
    tap(id('bid-approve-tick'), 180, 520); expect(tick()).toBe('false')
  })
  it('the half second runs from when he can SEE it: the window drawn 0.7 s after its tap ignores a tap made 0.9 s after that tap', async () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frames.push(cb); return frames.length })
    /* (two frames: he can see it once the frame that draws it is over) */
    const draw = () => act(() => { for (let i = 0; i < 2; i++) for (const cb of frames.splice(0)) cb(performance.now()) })
    openDay()
    pass(600); tap(id('bid-approve-tick'), 180, 520); expect(tick(), 'made before any frame showed it').toBe('true')
    pass(100); draw()
    pass(200); tap(id('bid-approve-tick'), 180, 520); expect(tick(), '0.2 s after he could first see it').toBe('true')
    pass(350); tap(id('bid-approve-tick'), 180, 520); expect(tick(), '0.55 s after he could first see it').toBe('false')
  })
  it('a press that began in the new window, the window gone before its click: the click falls through to nothing', async () => {
    openDay(); await wait(200)
    const f = finger(180, 520); f.down(id('bid-cancel')); f.lift(id('bid-cancel'))
    fireEvent.keyDown(document, { key: 'Escape' }); expect(picker(), 'closed by a key meanwhile').toBeNull()
    f.click(id(OTHER))
    expect(picker(), 'no day opened by a press begun on a window he had not yet seen').toBeNull()
  })
  it('a window that comes by a key while a press waits: that press is judged all the same', async () => {
    render(<Matrix />)
    const f = finger(180, 520); f.down(id(OTHER)); f.lift(id(OTHER))
    act(() => askLw({ kind: 'settings' })); expect(id('settings-sheet')).toBeTruthy()
    f.click(id('settings-close'))
    expect(maybe('settings-sheet'), 'a press made before the window came').toBeTruthy()
  })
})

describe('refusing one press never touches another\'s', () => {
  it('a finger held on the grid since before the window came hears its own lift, while the tap on the new window is ignored', async () => {
    render(<Matrix />)
    const held = finger(60, 200), lifts: number[] = []
    const note = (e: Event) => { lifts.push((e as PointerEvent).pointerId) }
    document.addEventListener('pointerup', note); document.addEventListener('pointercancel', note)
    try {
      held.down(id(OTHER))
      act(() => askLw({ kind: 'settings' })); await wait(200)
      const other = finger(180, 520); other.down(id('settings-close')); other.lift(id('settings-close')); other.click(id('settings-close'))
      expect(maybe('settings-sheet'), 'the tap on the new window').toBeTruthy()
      held.lift(id(OTHER))
      expect(lifts.filter(n => n === held.n), 'the held finger\'s end reaches the grid, once').toHaveLength(1)
    } finally { document.removeEventListener('pointerup', note); document.removeEventListener('pointercancel', note) }
  })
  it('a swipe begun on the new window: its touch reaches the window, nothing is pressed, and nothing is left held', async () => {
    openDay(); await wait(200)
    const panel = id('bid-picker'), f = finger(180, 520)
    let touched = 0
    const on = () => { touched++ }
    panel.addEventListener('touchstart', on); panel.addEventListener('touchmove', on)
    /* (the grid's and the pinch's own watchers, on the document and the page, read the touches of each: Matrix.tsx, ui/pinchzoom.ts) */
    const touch = (type: string, dy: number) => { const t = [{ identifier: f.n, clientX: 180, clientY: 520 + dy }]; return Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches: t, changedTouches: t }) }
    let page = 0
    const far = () => { page++ }
    document.addEventListener('touchstart', far); document.addEventListener('touchmove', far)
    f.down(panel)
    act(() => { panel.dispatchEvent(touch('touchstart', 0)) })
    act(() => { panel.dispatchEvent(touch('touchmove', -40)) })
    f.cancel(panel)          // the browser takes the touch for its scroll
    document.removeEventListener('touchstart', far); document.removeEventListener('touchmove', far)
    expect([touched, page], 'the window\'s own scroll watchers and the page\'s hear the touch, unrefused').toEqual([2, 2])
    expect(picker()).toBeTruthy()
    await wait(400)
    tap(id('bid-approve-tick'), 180, 520); expect(tick(), 'the next tap, past the half second, is his').toBe('false')
  })
})

describe('WHAT HE MEANS is never lost', () => {
  it('a tap beside a window that leaves the grid working (a man\'s window), 0.2 s on: its day opens at once (D4790 reading 2)', async () => {
    render(<Matrix />)
    tap(screen.getAllByTestId('person-asics')[0]!, 40, 300); expect(id('person-window')).toBeTruthy()
    await wait(200)
    tap(id(DAY), 400, 200)
    expect(picker()).toBeTruthy()
  })
  it('a tap beside a window that blocks, 0.2 s on, closes it as it does today', async () => {
    openDay(); await wait(200)
    tap(id('sheet-scrim'), 600, 100)
    expect(picker()).toBeNull()
  })
  it('A MOUSE (READING D4790, open): a day clicked and LL clicked at once places the leave', () => {
    render(<Matrix />)
    tap(id(DAY), 200, 300, 'mouse'); expect(picker()).toBeTruthy()
    tap(id('bid-LL'), 180, 520, 'mouse')
    expect(picker(), 'placed, and the window closes').toBeNull()
  })
  it('a key at once: Enter on the window\'s ✕ 0.1 s after it came closes it', async () => {
    openDay(); await wait(100)
    enter(id('bid-cancel'))
    expect(picker()).toBeNull()
  })
  it('a click no press made (a test\'s, a script\'s) is left alone', async () => {
    openDay(); await wait(100)
    fireEvent.click(id('bid-cancel'), { detail: 1 })
    expect(picker()).toBeNull()
  })
  /* THE NUMBER PAD IS LEFT AS IT WAS (READING D4790, open; ui/opened.ts UNASKED). It takes a run of presses and its first digit starts the
     figure afresh: with the half second, a 1 ignored and a 2 taken would save 2 where he typed 12 */
  it('the number pad: a Required cell tapped, 1 at 0.3 s and 2 at 0.5 s: the figure reads 12; and Done at 0.6 s closes it with 12 in the cell', async () => {
    render(<Matrix />)
    tap(id(`req-p-${WED}`), 60, 200); expect(id('fly-pad')).toBeTruthy()
    await wait(300); tap(id('fly-pad-1'), 100, 600)
    await wait(200); tap(id('fly-pad-2'), 160, 600)
    expect(id('fly-pad-fig').textContent).toBe('12')
    await wait(100); tap(id('fly-pad-done'), 330, 540)
    expect(maybe('fly-pad')).toBeNull()
    expect(id(`req-p-${WED}`).textContent).toContain('12')
  })
  it('the number pad: 1, 2, › and at once 8: the next day\'s figure is 8, not lost', async () => {
    render(<Matrix />)
    tap(id(`req-p-${WED}`), 60, 200); expect(id('fly-pad')).toBeTruthy()
    await wait(600)
    tap(id('fly-pad-1'), 100, 600); tap(id('fly-pad-2'), 160, 600)
    const day = id('fly-pad').querySelector('.flypad-day')!.textContent
    tap(id('fly-pad-next'), 300, 540)
    await act(async () => {})
    expect(id('fly-pad').querySelector('.flypad-day')!.textContent, 'the pad has gone on to the next flying day').not.toBe(day)
    tap(id('fly-pad-8'), 160, 700)
    expect(id('fly-pad-fig').textContent).toBe('8')
  })
  it('the pad left up, another Required cell tapped: its first digit at once is taken', async () => {
    render(<Matrix />)
    tap(id(`req-p-${WED}`), 60, 200); await wait(600)
    tap(id(`req-p-${TUE}`), 40, 200); expect(id('fly-pad')).toBeTruthy()
    tap(id('fly-pad-7'), 100, 660)
    expect(id('fly-pad-fig').textContent).toBe('7')
  })
  it('the day panel\'s › tapped twice quickly steps twice', async () => {
    render(<Matrix />)
    act(() => openDayPanel('2026-01-12')); await wait(600)
    tap(id('lwday-next'), 300, 400); pass(120); tap(id('lwday-next'), 300, 400)
    expect(id('lwday-body').getAttribute('data-iso')).toBe('2026-01-14')
  })
  it('a window long open, redrawn by what he does in it, keeps taking quick taps: Auto-approve off and on again 0.15 s apart', async () => {
    openDay(); await wait(700)
    tap(id('bid-approve-tick'), 180, 520); expect(tick()).toBe('false')
    await wait(150)
    tap(id('bid-approve-tick'), 180, 560); expect(tick()).toBe('true')
  })
})

describe('what counts as opened', () => {
  it('one window in another\'s place, a new one drawn: Settings\' "+ Counter" brings the counter form, and a tap 0.2 s on presses nothing in it', async () => {
    render(<Matrix />)
    act(() => askLw({ kind: 'settings' })); await wait(700)
    tap(id('counter-add'), 100, 300); expect(id('counter-form')).toBeTruthy()
    await wait(200)
    tap(id('cform-close'), 300, 80); expect(maybe('counter-form')).toBeTruthy()
    await wait(400)
    tap(id('cform-close'), 300, 80); expect(maybe('counter-form')).toBeNull()
  })
  it('…the same window showing another: an event and its presets, there and back', async () => {
    render(<Matrix />)
    fireEvent.click(id('event-0-2026-01-05')); await wait(700)
    tap(id('event-edit-types'), 100, 80); expect(id('event-types-sheet')).toBeTruthy()
    await wait(200)
    tap(id('types-done'), 300, 600); expect(maybe('event-types-sheet'), 'the presets have only just come').toBeTruthy()
    await wait(400)
    tap(id('types-done'), 300, 600); expect(id('event-sheet'), 'back to the event').toBeTruthy()
    await wait(200)
    tap(id('event-cancel'), 320, 80); expect(maybe('event-sheet'), 'the event has only just come back').toBeTruthy()
    await wait(400)
    tap(id('event-cancel'), 320, 80); expect(maybe('event-sheet')).toBeNull()
  })
  it('…the OIL tracker and its settings, which keep one name for the tests', async () => {
    render(<Matrix />)
    act(() => askLw({ kind: 'oil' })); await wait(700)
    tap(id('oil-settings'), 300, 80); expect(id('oil-settings-done')).toBeTruthy()
    await wait(200)
    tap(id('oil-settings-done'), 100, 500); expect(maybe('oil-settings-done'), 'the settings have only just come').toBeTruthy()
    await wait(400)
    tap(id('oil-settings-done'), 100, 500); expect(maybe('oil-settings-done')).toBeNull()
    await wait(200)
    tap(id('oil-close'), 340, 80); expect(maybe('oil-sheet'), 'the tracker has only just come back').toBeTruthy()
  })
  it('a kept window shown again: the Leave War left for another page with a man\'s window up, and come back to', async () => {
    const page = document.createElement('section'); page.id = 'page-leavewar'; page.className = 'page on'; document.body.appendChild(page)
    const view = render(<LeaveWarPage active />, { container: page })
    await wait(300)
    fireEvent.click(screen.getAllByTestId('person-asics')[0]!); expect(id('person-window')).toBeTruthy()
    await wait(700)
    page.classList.remove('on'); view.rerender(<LeaveWarPage active={false} />); await wait(2000)
    page.classList.add('on'); view.rerender(<LeaveWarPage active />)
    await wait(200)
    tap(id('pw-close'), 340, 500); expect(maybe('person-window'), 'it has only just come back into view').toBeTruthy()
    await wait(400)
    tap(id('pw-close'), 340, 500); expect(maybe('person-window')).toBeNull()
  })
  it('the drag window (reading 1): a finger held on a day and lifted brings it; its own trailing click, and a tap 0.2 s on, press nothing in it', async () => {
    render(<Matrix />)
    const f = finger(60, 200), cell = id(OTHER)
    f.down(cell); await wait(260); f.lift(cell)
    expect(id('select-sheet'), 'the hold\'s lift brings the drag window').toBeTruthy()
    f.click(id('sel-cancel')); expect(maybe('select-sheet'), 'the hold\'s own click').toBeTruthy()
    await wait(200)
    tap(id('sel-cancel'), 300, 500); expect(maybe('select-sheet'), 'a tap 0.2 s on').toBeTruthy()
    await wait(400)
    tap(id('sel-cancel'), 300, 500); expect(maybe('select-sheet')).toBeNull()
  })
})

/* A WINDOW NOBODY TOLD THE GUARD ABOUT. Each of the three bodies every window is made of, used as somebody would use it tomorrow, with nothing said of
   D4790: it is covered because it joins the app's one list of what is up (ui/sheetfocus.ts), which the tests' checker already refuses to let a window
   leave out (testing/escape-checker.ts) */
describe('a window written tomorrow is covered without anybody remembering', () => {
  /* …and one that is made anew while it stays up, to the eye one window, says so by a name (sheetfocus.ts `same`): no new half second */
  function Remade({ go }: { go: () => void }) {
    const [day, setDay] = useState(1)
    return <RemadeBox key={day} go={go} next={() => setDay(d => d + 1)} />
  }
  function RemadeBox({ go, next }: { go: () => void; next: () => void }) {
    const box = useRef<HTMLDivElement>(null)
    useEffect(() => lwEscCloses(() => box.current, () => {}, null, { same: 'remade' }), [])
    return <div className="evpeek" ref={box}><button data-testid="remade-next" onClick={next}>›</button><button data-testid="remade-go" onClick={go}>Go</button></div>
  }
  it('one made anew for each day under one name: ignored for its own first half second, then never again as it steps', async () => {
    const go = vi.fn()
    render(<><Matrix /><Remade go={go} /></>)
    await wait(200)
    tap(id('remade-go'), 300, 500); expect(go).not.toHaveBeenCalled()
    await wait(400)
    const first = id('remade-go')
    tap(id('remade-next'), 340, 500); expect(id('remade-go'), 'another element').not.toBe(first)
    await frame()
    tap(id('remade-go'), 300, 500); expect(go).toHaveBeenCalledTimes(1)
  })
  function Tomorrow({ kind, go }: { kind: 'sheet' | 'float' | 'question'; go: () => void }) {
    const [up, setUp] = useState(false), box = useRef<HTMLDivElement>(null)
    useSheet(box, up && kind === 'question', () => setUp(false))
    const body = <button data-testid="tomorrow-go" onClick={go}>Go</button>
    return (
      <>
        <button data-testid="tomorrow-open" onClick={() => setUp(true)}>Open</button>
        {up && kind === 'sheet' && <Sheet testid="tomorrow" label="A window written tomorrow" onClose={() => setUp(false)}>{body}</Sheet>}
        {up && kind === 'float' && <FloatWin id="tomorrow" title="A window written tomorrow" testid="tomorrow" onClose={() => setUp(false)}>{body}</FloatWin>}
        {up && kind === 'question' && <div className="airpop upconf-pop" data-testid="tomorrow"><div className="airpop-box upconf-box" ref={box} tabIndex={-1}>{body}</div></div>}
      </>
    )
  }
  it.each<['sheet' | 'float' | 'question', string]>([['sheet', 'a Leave War sheet'], ['float', 'one of the app\'s movable windows'], ['question', 'a question that takes the page']])(
    '%s (%s): a tap 0.2 s after it comes presses nothing; one at 0.6 s presses', async kind => {
      const go = vi.fn()
      render(<><Matrix /><Tomorrow kind={kind} go={go} /></>)
      tap(id('tomorrow-open'), 100, 100); expect(id('tomorrow')).toBeTruthy()
      await wait(200)
      tap(id('tomorrow-go'), 300, 500); expect(go).not.toHaveBeenCalled()
      await wait(400)
      tap(id('tomorrow-go'), 300, 500); expect(go).toHaveBeenCalledTimes(1)
    })
})

/* THE ROLL-CALL, WINDOW BY WINDOW: each opened as the app opens it, its closing button tapped 0.2 s on (it stays), then at 0.6 s (it goes). The number
   pad is not among them: READING D4790, open, above */
describe('every window over the Leave War (the roll-call)', () => {
  const settings = () => act(() => askLw({ kind: 'settings' }))
  async function pickReq(from: string, to: string) {
    const a = id(`req-p-${from}`), b = id(`req-w-${to}`)
    document.elementFromPoint = () => b
    a.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }))
    act(() => { window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 40, clientY: 5 })) })
    act(() => { window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, pointerType: 'mouse', button: 0 })) })
    await wait(2)
    document.elementFromPoint = () => null
  }
  const dragged = () => {
    const a = id('cell-asics-2026-01-23'), b = id('cell-asics-2026-01-24')
    const o = { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 5, clientY: 5 }
    document.elementFromPoint = () => b
    act(() => { a.dispatchEvent(new PointerEvent('pointerdown', o)) })
    act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...o, clientX: 40 })) })
    act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...o, clientX: 40 })) })
    act(() => { b.dispatchEvent(new MouseEvent('click', { ...o, detail: 1 })) })
    document.elementFromPoint = () => null
  }
  type Row = [name: string, page: 'grid' | 'bar' | 'war' | 'calendar', open: () => void | Promise<void>, win: string, press: string]
  const rows: Row[] = [
    ['the one-day window', 'grid', () => { fireEvent.click(id(DAY)) }, 'bid-picker', 'bid-cancel'],
    ['a man\'s window', 'grid', () => { fireEvent.click(screen.getAllByTestId('person-asics')[0]!) }, 'person-window', 'pw-close'],
    ['the drag window', 'grid', dragged, 'select-sheet', 'sel-cancel'],
    ['Settings', 'grid', settings, 'settings-sheet', 'settings-close'],
    ['the Events list', 'grid', () => { settings(); fireEvent.click(id('settings-events')) }, 'events-sheet', 'events-close'],
    ['the event window', 'grid', () => { fireEvent.click(id('event-0-2026-01-05')) }, 'event-sheet', 'event-cancel'],
    ['the event box', 'grid', () => { fireEvent.click(id('event-0-2026-01-01')) }, 'event-peek', 'event-peek-edit'],
    ['the Manning sheet', 'grid', () => { fireEvent.click(id('manning-info-sets')) }, 'manning-sheet', 'manning-info-close'],
    ['the counter form', 'grid', () => { settings(); fireEvent.click(id('counter-add')) }, 'counter-form', 'cform-close'],
    ['the OIL tracker', 'grid', () => act(() => askLw({ kind: 'oil' })), 'oil-sheet', 'oil-close'],
    ['Open for bidding', 'grid', () => { fireEvent.click(id('open-chip')) }, 'open-dates', 'open-dates-close'],
    ['New period', 'bar', () => { fireEvent.change(id('war-picker'), { target: { value: '\u0000new' } }) }, 'war-sheet', 'war-cancel'],
    ['the Required panel', 'grid', () => pickReq(MON, TUE), 'req-panel', 'req-panel-x'],
    ['the Required rename form', 'grid', () => { fireEvent.click(id('fly-name-req-p')) }, 'req-name-form', 'reqname-close'],
    ['the day panel', 'grid', () => act(() => openDayPanel('2026-01-12')), 'win-lwday', 'win-lwday-x'],
    ['the under-manned list', 'grid', () => { fireEvent.click(id('undermanned')) }, 'undermanned-list', 'undermanned-day-2026-01-08'],
    ['the move banner', 'grid', () => { fireEvent.click(id(PENDING)); fireEvent.click(id('decide-shift')) }, 'move-banner', 'move-cancel'],
    ['the "Back to Approvals" bar', 'war', () => act(() => setApprMode('bar')), 'appr-slim', 'appr-slim-x'],
    ['the scheduler\'s Calendar, over the war', 'calendar', () => act(() => openDays('2026-01-12')), 'win-days', 'win-days-x'],
  ]
  it.each(rows)('%s', async (_name, page, open, win, press) => {
    elevenCounters()
    render(page === 'grid' ? <Matrix /> : page === 'bar' ? <><Topbar /><Matrix /></> : page === 'war' ? <LeaveWarPage /> : <><LeaveWarPage /><DaysWindow /></>)
    await open()
    expect(id(win), 'it is up').toBeTruthy()
    await wait(200)
    tap(id(press), 300, 520)
    expect(maybe(win), 'a tap 0.2 s after it came presses nothing in it').toBeTruthy()
    await wait(400)
    tap(id(press), 300, 520)
    expect(maybe(win), 'at 0.6 s the same tap is his').toBeNull()
  })
})

describe('the Calendar window\'s ✕ tapped twice only closes it: nothing of the Leave War\'s page behind it is pressed, ⚙ first (D4791)', () => {
  const gear = () => screen.getAllByTestId('settings-open')[0]!
  const calendar = async () => {
    setViewer('asics')       // (the one signed in is on the war, so MY LEAVE stands in its top row)
    /* (as the app draws them, in one tree: the Leave War in its page, the app's top bar and the Calendar outside it) */
    render(<><button data-testid="app-bell">Notifications</button><section id="page-leavewar" className="page on"><LeaveWarPage /></section><DaysWindow /></>)
    act(() => openDays('2026-01-12')); expect(id('win-days')).toBeTruthy()
    await wait(700)
  }
  it('the second tap, 0.15 s on and 3 px off, opens nothing; ⚙ tapped 0.65 s after the close opens Settings', async () => {
    await calendar()
    tap(id('win-days-x'), 340, 60); expect(maybe('win-days')).toBeNull()
    await wait(150)
    tap(gear(), 342, 62); expect(maybe('settings-sheet'), 'the second tap of the double tap').toBeNull()
    await wait(500)
    tap(gear(), 342, 62); expect(id('settings-sheet')).toBeTruthy()
  })
  /* ON A PHONE THE CALENDAR STANDS STILL WHILE THE PAGE SCROLLS BEHIND IT (the plan's read, 30 Dec 26): scrolled a little, MY LEAVE, the Legend or a month
     stands under that ✕, and his words are that the second tap does nothing */
  it.each<[string, () => Element, () => unknown]>([
    ['My leave', () => id('my-leave'), () => maybe('person-window')],
    ['the Legend', () => id('legend-open'), () => maybe('legend')],
  ])('…nor %s, the page scrolled so that it stands there; tapped 0.65 s after the close it opens', async (_what, on, up) => {
    await calendar()
    tap(id('win-days-x'), 340, 60); await wait(150)
    tap(on(), 342, 62); expect(up(), 'the second tap of the double tap').toBeNull()
    await wait(500)
    tap(on(), 342, 62); expect(up()).toBeTruthy()
  })
  it('…nor a month button; and THE APP\'S TOP BAR STAYS PRESSABLE, as today (D1984): its bell, at the same point at once, hears the tap', async () => {
    await calendar()
    const month = id('month-strip').querySelectorAll('button')[5]!, bell = id('app-bell'), heard = vi.fn(), rang = vi.fn()
    month.addEventListener('click', heard); bell.addEventListener('click', rang)
    tap(id('win-days-x'), 340, 60); await wait(150)
    tap(month, 342, 62); expect(heard, 'the second tap of the double tap').not.toHaveBeenCalled()
    tap(bell, 342, 62); expect(rang).toHaveBeenCalledTimes(1)
    await wait(500)
    tap(month, 342, 62); expect(heard).toHaveBeenCalledTimes(1)
  })
  it('…nor with the second tap already down on the ✕ before the page hears the first click', async () => {
    await calendar()
    const one = finger(340, 60), two = finger(342, 62), x = id('win-days-x')
    one.down(x); one.lift(x); pass(120); two.down(x); two.lift(x)
    pass(500); one.click(x); expect(maybe('win-days')).toBeNull()
    two.click(gear()); expect(maybe('settings-sheet')).toBeNull()
  })
  /* THE SECOND PRESS, NOT ITS CLICK ALONE (a reader's find, 30 Dec 26): the browser's own mouse press, just before that click, gave a figure's box on Balances the keys;
     held, the press began a pick of days. (jsdom moves no focus by itself: `mouse` answers whether the browser may; the real focus, the real pick and a
     real swipe: e2e/doubletap-more-leavewar.spec.ts) */
  const TYPES = ['pointerdown', 'pointerup', 'pointercancel', 'mousedown', 'click'] as const
  const hears = (el: Element) => { const got: string[] = []; for (const t of TYPES) el.addEventListener(t, () => got.push(t)); return got }
  it.each<[string, How]>([['a finger', 'touch'], ['his iPhone\'s', 'iphone'], ['a click that names nobody', 'nameless'], ['a pen', 'pen']])('…nor does the press before that click: what stands there hears nothing of it, and gets no keys (%s); 0.65 s after the close it hears all of it', async (_says, how) => {
    await calendar()
    const got = hears(gear())
    tap(id('win-days-x'), 340, 60, how); await wait(150)
    const two = finger(342, 62, how), started = vi.fn()
    gear().addEventListener('touchstart', e => started(e.defaultPrevented))
    two.down(gear()); act(() => { fireEvent.touchStart(gear()) }); two.lift(gear())
    expect(two.mouse(gear()), 'the browser gives nothing there the keys').toBe(false)
    two.click(gear())
    expect(got, 'heard of the second press').toEqual([])
    expect(started.mock.calls, 'its touch is left alone, so a swipe scrolls').toEqual([[false]])
    await wait(500)
    const his = finger(342, 62, how); his.down(gear()); his.lift(gear()); expect(his.mouse(gear())).toBe(true); his.click(gear())
    expect(got).toEqual(['pointerdown', 'pointerup', 'mousedown', 'click']); expect(id('settings-sheet')).toBeTruthy()
  })
  it('…nor one that lands at 0.15 s and is held past the 0.6 s: judged by when it began', async () => {
    await calendar()
    tap(id('win-days-x'), 340, 60); await wait(150)
    const two = finger(342, 62); two.down(gear()); await wait(700); two.lift(gear())
    expect(two.mouse(gear())).toBe(false); two.click(gear()); expect(maybe('settings-sheet')).toBeNull()
  })
  it('…nor one already down on the ✕ as the page hears the first click; one already down far off, on the page, is his', async () => {
    await calendar()
    const x = id('win-days-x'), one = finger(340, 60), two = finger(342, 62)
    one.down(x); one.lift(x); pass(120); two.down(x); pass(300); one.click(x); expect(maybe('win-days')).toBeNull()
    two.lift(gear()); expect(two.mouse(gear())).toBe(false); two.click(gear()); expect(maybe('settings-sheet')).toBeNull()
    cleanup(); await calendar()
    const y = id('win-days-x'), a = finger(340, 460), b = finger(342, 62)
    a.down(y); a.lift(y); pass(120); b.down(gear()); pass(300); a.click(y); expect(maybe('win-days')).toBeNull()
    b.lift(gear()); expect(b.mouse(gear())).toBe(true); b.click(gear()); expect(id('settings-sheet')).toBeTruthy()
  })
  it('…and a mouse\'s double click gives what stands there no keys; its single click does', async () => {
    await calendar()
    const press = (detail: number) => { let went = true; act(() => { went = gear().dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, clientX: 340, clientY: 60, detail })) }); return went }
    tap(id('win-days-x'), 340, 60, 'mouse'); expect(maybe('win-days')).toBeNull()
    pass(150)
    expect(press(2), 'the double click\'s second half').toBe(false)
    expect(press(1), 'a single click, at once').toBe(true)
    pass(600)
    expect(press(2), 'a double click of its own, later').toBe(true)
  })
  it('THE TOP BAR HEARS THE WHOLE PRESS, as ever (D1984); and behind another window only the click is stopped, as it was (the day panel\'s ✕ over a day)', async () => {
    await calendar()
    const bell = hears(id('app-bell'))
    tap(id('win-days-x'), 340, 60); await wait(150)
    const two = finger(342, 62); two.down(id('app-bell')); two.lift(id('app-bell')); expect(two.mouse(id('app-bell'))).toBe(true); two.click(id('app-bell'))
    expect(bell).toEqual(['pointerdown', 'pointerup', 'mousedown', 'click'])
    act(() => openDayPanel('2026-01-12')); await wait(700)
    const day = hears(id(DAY))
    tap(id('win-lwday-x'), 340, 260); expect(maybe('win-lwday')).toBeNull(); await wait(150)
    const next = finger(342, 262); next.down(id(DAY)); next.lift(id(DAY)); next.mouse(id(DAY)); next.click(id(DAY))
    expect(day).toEqual(['pointerdown', 'pointerup', 'mousedown']); expect(picker()).toBeNull()
  })
  it('…nor towards the other edge of the ✕, 36 px from the first tap, while it lies inside where the ✕ stood', async () => {
    await calendar()
    const x = id('win-days-x')
    x.getBoundingClientRect = () => ({ left: 318, right: 362, top: 38, bottom: 82, width: 44, height: 44, x: 318, y: 38, toJSON() {} }) as DOMRect
    tap(x, 322, 60); expect(maybe('win-days')).toBeNull()
    await wait(150)
    tap(gear(), 358, 60); expect(maybe('settings-sheet')).toBeNull()
  })
  it('…nor a mouse\'s double click, its second click on ⚙; a mouse\'s single click on ⚙ at once opens Settings', async () => {
    await calendar()
    const one = finger(340, 60, 'mouse'), x = id('win-days-x'); one.down(x); one.lift(x); one.click(x); expect(maybe('win-days')).toBeNull()
    pass(150)
    const two = finger(340, 60, 'mouse'); two.down(gear()); two.lift(gear()); two.click(gear(), 2); expect(maybe('settings-sheet'), 'the double click\'s second half').toBeNull()
    pass(100)
    tap(gear(), 340, 60, 'mouse'); expect(id('settings-sheet'), 'a single click is his at once').toBeTruthy()
  })
  it('WHAT HE MEANS: ⚙ tapped at once but elsewhere, the window having stood away from it, opens Settings', async () => {
    await calendar()
    tap(id('win-days-x'), 340, 400); await wait(150)
    tap(gear(), 342, 62); expect(id('settings-sheet')).toBeTruthy()
  })
  it('…and after the Calendar is closed by Escape, ⚙ tapped at once opens Settings', async () => {
    await calendar()
    tap(id('win-days'), 342, 62)
    fireEvent.keyDown(document, { key: 'Escape' }); expect(maybe('win-days')).toBeNull()
    tap(gear(), 342, 62); expect(id('settings-sheet')).toBeTruthy()
  })
  it('THE DAY PANEL\'S ✕, left as it was: ⚙ at the same point at once still opens Settings', async () => {
    render(<><Topbar /><Matrix /></>)
    act(() => openDayPanel('2026-01-12')); await wait(700)
    tap(id('win-lwday-x'), 340, 60); expect(maybe('win-lwday')).toBeNull()
    await wait(150)
    tap(gear(), 342, 62); expect(id('settings-sheet')).toBeTruthy()
  })
})

/* A WINDOW CLOSED OVER APPROVALS, ITS BUTTON TAPPED TWICE, DECIDED THE LEAVE UNDER IT (chat 666's walk, 30 Dec 26, on this build and the live one: MY LEAVE over
   Approvals, a line's Refuse under the window's ✕, two taps 0.15 s apart: "Refused Static's LL"). Every window that can stand over that page, each closed by a press
   inside it. (Where each button truly lies over a line only a browser can say: e2e/doubletap-more-leavewar.spec.ts) */
describe('a window closed over Approvals, its closing button tapped twice, decides nothing on the page under it (D4036, D4791)', () => {
  const settings = () => act(() => askLw({ kind: 'settings' }))
  const approve = () => document.querySelector<HTMLElement>('.appr-line .appr-ok')!
  const waiting = pendingCount
  const over = async () => {
    elevenCounters(); setViewer('asics')
    render(<><button data-testid="app-bell">Notifications</button><section id="page-leavewar" className="page on"><LeaveWarPage /></section><DaysWindow /><DocViewer /><DiscardCard /></>)
    act(() => setApprMode('page')); expect(approve()).toBeTruthy()
    await wait(1000)
  }
  const papers = () => act(() => openRequestDocs({ personId: 'asics', code: 'LL', from: '2026-01-23', to: '2026-01-23', docIds: ['gone'] }))
  type Over = [name: string, open: () => void, win: () => unknown, press: string]
  const T = (t: string) => () => maybe(t), viewer = () => document.querySelector('#docViewPop:not([hidden])')
  const rows: Over[] = [
    ['a man\'s window (MY LEAVE)', () => { fireEvent.click(id('my-leave')) }, T('person-window'), 'pw-close'],
    ['Settings', settings, T('settings-sheet'), 'settings-close'],
    ['the counter form', () => { settings(); fireEvent.click(id('counter-add')) }, T('counter-form'), 'cform-close'],
    ['the Events list', () => { settings(); fireEvent.click(id('settings-events')) }, T('events-sheet'), 'events-close'],
    ['the event window', () => { settings(); fireEvent.click(id('settings-events')); fireEvent.click(id('events-add')) }, T('event-sheet'), 'event-cancel'],
    ['the OIL tracker', () => act(() => askLw({ kind: 'oil' })), T('oil-sheet'), 'oil-close'],
    ['New period', () => { fireEvent.change(id('war-picker'), { target: { value: '\u0000new' } }) }, T('war-sheet'), 'war-cancel'],
    ['the Calendar', () => act(() => openDays('2026-01-12')), T('win-days'), 'win-days-x'],
    ['the Calendar\'s "Every Monday", its Cancel', () => { act(() => openDays('2026-01-12')); fireEvent.click(id('days-wd-0')) }, T('win-every'), 'every-cancel'],
    ['the day panel', () => act(() => openDayPanel('2026-01-12')), T('win-lwday'), 'win-lwday-x'],
    ['the document viewer, its ✕', papers, viewer, '#docViewClose'],
    ['the document viewer, its Close', papers, viewer, '#docViewDone'],
  ]
  it.each(rows)('%s: nothing at 0.15 s; the same tap at 0.65 s is his', async (_name, open, win, press) => {
    await over(); open(); expect(win(), 'it is up').toBeTruthy(); await wait(700)
    const was = waiting(), button = press[0] === '#' ? document.querySelector(press)! : id(press)
    tap(button, 340, 260); expect(win(), 'the first tap closes it').toBeFalsy()
    await wait(150)
    tap(approve(), 342, 262); expect(waiting(), 'the second tap of the double tap').toBe(was)
    await wait(500)
    tap(approve(), 342, 262); expect(waiting(), 'a tap of his own').toBe(was - 1)
  })
  it('a question card over one of them, its "Discard" tapped twice: nothing (the cards\' own rule, ui/AskCard.tsx)', async () => {
    await over(); fireEvent.change(id('war-picker'), { target: { value: '\u0000new' } }); fireEvent.change(id('war-name'), { target: { value: 'ABC' } })
    for (const i of [3, 9]) fireEvent.click(id('war-sheet').querySelectorAll('[data-iso]')[i]!)
    await wait(700)
    tap(id('war-cancel'), 340, 260); expect(id('discard-go')).toBeTruthy(); await wait(700)
    const was = waiting()
    tap(id('discard-go'), 300, 400); await wait(0); expect(maybe('war-sheet')).toBeNull(); await wait(150)
    tap(approve(), 302, 402); expect(waiting()).toBe(was); await wait(500)
    tap(approve(), 302, 402); expect(waiting()).toBe(was - 1)
  })
  const mine = async () => { await over(); fireEvent.click(id('my-leave')); await wait(700); return waiting() }
  it('the second finger down on that ✕ before the page hears the first tap\'s click: nothing', async () => {
    const was = await mine(), x = id('pw-close'), one = finger(340, 260), two = finger(342, 262)
    one.down(x); one.lift(x); pass(120); two.down(x); two.lift(x)
    pass(500); one.click(x); expect(maybe('person-window')).toBeNull()
    two.click(approve()); expect(waiting()).toBe(was)
  })
  it('a chip and "Approve all" under it neither; and THE TOP BAR AT ONCE (D1984), as is a tap elsewhere on the page (D262)', async () => {
    await mine(); const rang = vi.fn(), all = id('appr-all'), was = waiting(); id('app-bell').addEventListener('click', rang)
    fireEvent.click(id('appr-m-2026-01')); await wait(700)   // (its list has stood its split second: D4798)
    tap(id('pw-close'), 340, 260); await wait(150)
    tap(all, 342, 262); expect(all.getAttribute('aria-pressed')).toBe('false')
    tap(id('appr-approve-all'), 342, 262); expect(id('appr-approve-all').classList.contains('armed')).toBe(false)
    tap(id('app-bell'), 342, 262); expect(rang).toHaveBeenCalledTimes(1)
    tap(approve(), 342, 400); expect(waiting()).toBe(was - 1)
  })
  it('a mouse: its double click decides nothing, its single click at once is his; and after Escape a tap at once is his', async () => {
    const was = await mine()
    tap(id('pw-close'), 340, 260, 'mouse'); expect(maybe('person-window')).toBeNull(); pass(150)
    const two = finger(340, 260, 'mouse'); two.down(approve()); two.lift(approve()); two.click(approve(), 2); expect(waiting(), 'the double click\'s second half').toBe(was)
    pass(100); tap(approve(), 340, 260, 'mouse'); expect(waiting(), 'a single click').toBe(was - 1)
    await wait(1000); fireEvent.click(id('my-leave')); await wait(700); tap(id('person-window'), 342, 262)
    fireEvent.keyDown(document, { key: 'Escape' }); expect(maybe('person-window')).toBeNull()
    tap(approve(), 342, 262); expect(waiting()).toBe(was - 2)
  })
  it.each(['Enter', ' ', 'Shift', 'a'])('WHERE HIS OWN TAP CLOSED IT NO KEY ENDS THE WAIT (D4890, reading 5): "%s" between the two taps, or once the second is down, and that one decides nothing', async k => {
    const was = await mine(), press = () => fireEvent.keyDown(document.body, { key: k })
    tap(id('pw-close'), 340, 260); expect(maybe('person-window')).toBeNull(); await wait(100); press(); await wait(50); tap(approve(), 342, 262); expect(waiting()).toBe(was)
    const f = finger(342, 262); f.down(approve()); press(); await wait(50); f.lift(approve()); f.click(approve()); expect(waiting()).toBe(was)
    await wait(600); tap(approve(), 342, 262); expect(waiting()).toBe(was - 1)
  })
  /* THE WHOLE OF THAT SPOT (his D4795: "a tap in that same spot is ignored", over Approvals): the Leave War's own top row, which stands over that page, was pressed */
  const row: [string, () => HTMLElement, () => unknown][] = [
    ['⚙', () => screen.getAllByTestId('settings-open')[0]!, () => maybe('settings-sheet')],
    ['My leave', () => id('my-leave'), () => maybe('person-window')],
    ['the Balances tab', () => id('lw-tab-balances'), () => (id('lw-tab-balances').getAttribute('aria-selected') === 'true' ? true : null)],
  ]
  it.each(row)('…nor does it press %s, in the Leave War\'s own top row; tapped 0.65 s after the close it does (D4795)', async (_what, on, up) => {
    await mine(); expect(up() === null || _what === 'My leave').toBe(true)
    tap(id('pw-close'), 340, 60); expect(maybe('person-window')).toBeNull(); await wait(150)
    tap(on(), 342, 62); expect(up(), 'the second tap of the double tap').toBeNull(); await wait(500)
    tap(on(), 342, 62); expect(up(), 'a tap of his own').toBeTruthy()
  })
  it('ON THE GRID\'S PAGE THAT ROW IS AS IT WAS: a man\'s window closed there, ⚙ at the same point at once opens Settings', async () => {
    await over(); act(() => setApprMode('off')); fireEvent.click(id('my-leave')); await wait(700)
    tap(id('pw-close'), 340, 60); expect(maybe('person-window')).toBeNull(); await wait(150)
    tap(screen.getAllByTestId('settings-open')[0]!, 342, 62); expect(maybe('settings-sheet')).toBeTruthy()
  })
  /* CLOSED BY A TAP BESIDE IT (D4795: "every window he closes there"). On a touch screen that first tap goes to the window alone, whatever it falls on */
  const touchScreen = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: /coarse|max-width: ?700px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
  it.each(rows.filter(r => ['Settings', 'the counter form', 'the Events list', 'the OIL tracker', 'New period'].includes(r[0])))('%s closed by a tap beside it, on a line\'s Approve: that spot tapped again at 0.15 s decides nothing; at 0.65 s it does (D4795)', async (_name, open, win) => {
    touchScreen(); await over(); open(); expect(win(), 'it is up').toBeTruthy(); await wait(700)
    const was = waiting()
    tap(approve(), 340, 260); expect(win(), 'the first tap closes it').toBeFalsy(); expect(waiting(), '…and does no more').toBe(was)
    await wait(150)
    tap(approve(), 342, 262); expect(waiting(), 'the same spot again').toBe(was)
    await wait(500)
    tap(approve(), 342, 262); expect(waiting(), 'a tap of his own').toBe(was - 1)
  })
  it('the event window closed so: the Events list it was opened from comes back over the page, and that spot tapped again at 0.15 s does not close it too; at 0.65 s it does', async () => {
    touchScreen(); await over(); rows.find(r => r[0] === 'the event window')![1](); await wait(700)
    const was = waiting()
    tap(approve(), 340, 260); expect(maybe('event-sheet')).toBeNull(); expect(maybe('events-sheet'), 'the list is up').toBeTruthy(); await wait(150)
    tap(approve(), 342, 262); expect(maybe('events-sheet')).toBeTruthy(); await wait(500)
    tap(approve(), 342, 262); expect(maybe('events-sheet')).toBeNull(); expect(waiting()).toBe(was)
  })
  const besideSettings = async (touch = true) => { if (touch) touchScreen(); await over(); settings(); await wait(700); return waiting() }
  it('…nor ⚙, tapped beside Settings; a tap ELSEWHERE at once is his (D262), and the app\'s top bar at that spot (D1984)', async () => {
    const was = await besideSettings(), gear = () => screen.getAllByTestId('settings-open')[0]!, rang = vi.fn(); id('app-bell').addEventListener('click', rang)
    tap(gear(), 340, 60); expect(maybe('settings-sheet')).toBeNull(); await wait(150)
    tap(gear(), 342, 62); expect(maybe('settings-sheet'), 'the same spot again').toBeNull()
    tap(id('app-bell'), 342, 62); expect(rang).toHaveBeenCalledTimes(1)
    tap(approve(), 342, 260); expect(waiting()).toBe(was - 1)
  })
  it.each([0, 900])('…nor with the second finger down there before the page hears the first tap\'s click, held %i ms more', async ms => {
    const was = await besideSettings(), one = finger(340, 260), two = finger(342, 262)
    one.down(approve()); one.lift(approve()); pass(120); two.down(approve()); if (!ms) two.lift(approve())
    pass(400); one.click(approve()); expect(maybe('settings-sheet')).toBeNull()
    if (ms) { await wait(ms); two.lift(approve()) }
    two.click(approve()); expect(waiting()).toBe(was)
  })
  it('…and a mouse beside it: its double click decides nothing, its single click at once is his; after Escape a tap at once is his', async () => {
    const was = await besideSettings(false), scrim = () => id('sheet-scrim')
    tap(scrim(), 340, 260, 'mouse'); expect(maybe('settings-sheet')).toBeNull(); pass(150)
    const two = finger(340, 260, 'mouse'); two.down(approve()); two.lift(approve()); two.click(approve(), 2); expect(waiting(), 'the double click\'s second half').toBe(was)
    pass(100); tap(approve(), 340, 260, 'mouse'); expect(waiting(), 'a single click').toBe(was - 1)
    await wait(1000); settings(); await wait(700); fireEvent.keyDown(document, { key: 'Escape' }); expect(maybe('settings-sheet')).toBeNull()
    tap(approve(), 340, 260); expect(waiting()).toBe(was - 2)
  })
  /* THE DOCUMENT VIEWER CLOSED BY A TAP ON ITS DARK SURROUND (chat 666, 30 Dec 26; two readers; D4795: "every window closed over Approvals"). On a wide touch screen
     the viewer is narrower than the list, and a line's Approve lies under the surround: tapped twice, the leave was decided. Its ✕ and Close had the cards' rule;
     the surround is no part of its box, and the viewer told nobody that it had gone */
  it('the document viewer closed by a tap on its dark surround, a line\'s Approve under it: that spot tapped again at 0.15 s decides nothing; at 0.65 s it does (D4795)', async () => {
    await over(); papers(); expect(viewer(), 'it is up').toBeTruthy(); await wait(700)
    const was = waiting()
    tap(viewer()!, 340, 260); expect(viewer(), 'the first tap closes it').toBeFalsy(); expect(waiting(), '…and does no more').toBe(was)
    await wait(150)
    tap(approve(), 342, 262); expect(waiting(), 'the same spot again').toBe(was)
    await wait(500)
    tap(approve(), 342, 262); expect(waiting(), 'a tap of his own').toBe(was - 1)
  })
  it('…nor with the second finger down on the surround before the page hears the first tap\'s click; and a tap elsewhere on the list at once is his (D262)', async () => {
    await over(); papers(); await wait(700)
    const was = waiting(), one = finger(340, 260), two = finger(342, 262), on = viewer()!
    one.down(on); one.lift(on); pass(120); two.down(on); two.lift(on)
    pass(400); one.click(on); expect(viewer()).toBeFalsy()
    two.click(approve()); expect(waiting(), 'the second finger').toBe(was)
    tap(approve(), 342, 420); expect(waiting(), 'elsewhere').toBe(was - 1)
  })
  /* MY LEAVE CLOSED OVER THE CALENDAR, WHICH STANDS OVER APPROVALS (a reader, the same day; D4795: "a tap at that same spot is ignored"): its ✕ over a date's button,
     tapped twice, and the date went from day to night flying, saved. The Calendar is no part of the Leave War's page, so nothing of it was asked */
  it('MY LEAVE closed over the Calendar that stands over Approvals, a date\'s button under its ✕: nothing at 0.15 s; the same tap at 0.65 s changes the date (D4795)', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: /max-width: ?(820|1509|700)px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
    const D = '2026-01-06', saved = () => flyMonth(2026, 1)[D]!.cls, step = () => id(`days-step-${D}`)
    await over(); act(() => openDays('2026-01-12')); expect(id('win-days')).toBeTruthy(); fireEvent.click(id('my-leave')); expect(id('person-window')).toBeTruthy(); await wait(700)
    const was = saved()
    tap(id('pw-close'), 200, 600); expect(maybe('person-window')).toBeNull(); expect(id('win-days'), 'the Calendar stands').toBeTruthy()
    await wait(150)
    tap(step(), 203, 602); expect(saved(), 'the second tap of the double tap').toBe(was)
    await wait(500)
    tap(step(), 203, 602); expect(saved(), 'a tap of his own').not.toBe(was)
  })
  it('with "Pick dates…" up beneath the window, the one press takes both away, and the second presses nothing of the page: neither guard undoes the other', async () => {
    await over(); fireEvent.click(id('appr-pick')); expect(maybe('appr-range')).toBeTruthy(); fireEvent.click(id('my-leave')); await wait(700)
    const was = waiting()
    tap(id('pw-close'), 340, 260); expect([maybe('person-window'), maybe('appr-range')]).toEqual([null, null]); await wait(150)
    tap(approve(), 342, 262); tap(id('appr-m-2026-01'), 342, 262)
    expect([waiting(), id('appr-m-2026-01').getAttribute('aria-pressed')]).toEqual([was, 'false'])
    await wait(600); tap(approve(), 342, 262); expect(waiting()).toBe(was - 1)
  })
})

/* ONE OF THE CALENDAR'S OWN FORMS CLOSED BY ITS OWN BUTTON, TAPPED TWICE (the same walk, 3 of 3 on this build and the live one): "Every Monday", Cancel twice, and 29
   Dec beneath it turned from day to night flying, saved. His D4791 read for the forms: the second tap does nothing */
describe('a form of the Calendar closed by a button of its own, tapped twice, presses nothing of the Calendar beneath it (D4791)', () => {
  const narrow = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: /max-width: ?(820|1509|700)px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
  const D = '2026-01-06', saved = () => flyMonth(2026, 1)[D]!.cls
  const calendar = async (war = true) => {
    narrow(); render(<>{war && <section id="page-leavewar" className="page on"><LeaveWarPage /></section>}<DaysWindow /></>)
    act(() => openDays('2026-01-12')); expect(id('win-days')).toBeTruthy(); await wait(700)
  }
  const every = async () => { fireEvent.click(id('days-wd-0')); expect(id('win-every')).toBeTruthy(); await wait(700) }
  const step = () => id(`days-step-${D}`)
  it.each([['Cancel', 'every-cancel'], ['its ✕', 'win-every-x'], ['Save', 'every-save']])('"Every Monday", %s: nothing at 0.15 s; the same tap at 0.65 s changes the date', async (_name, press) => {
    await calendar(); await every()
    tap(id(press), 200, 600); expect(maybe('win-every')).toBeNull()
    const was = saved()
    await wait(150)
    tap(step(), 203, 602); expect(saved(), 'the second tap of the double tap').toBe(was)
    await wait(500)
    tap(step(), 203, 602); expect(saved(), 'a tap of his own').not.toBe(was)
  })
  it.each([['Cancel', 'hol-cancel'], ['its ✕', 'win-holiday-x']])('the holiday form, %s: "+ Add" beneath opens no other form; the same tap at 0.65 s does', async (_name, press) => {
    await calendar(); fireEvent.click(id('days-tab-holidays')); fireEvent.click(id('hol-add')); expect(id('win-holiday')).toBeTruthy(); await wait(700)
    tap(id(press), 200, 600); expect(maybe('win-holiday')).toBeNull(); await wait(150)
    tap(id('hol-add'), 203, 602); expect(maybe('win-holiday')).toBeNull(); await wait(500)
    tap(id('hol-add'), 203, 602); expect(maybe('win-holiday')).toBeTruthy()
  })
  it('…nor with the second finger down on Cancel before the page hears the first tap\'s click; nor where the Leave War was never drawn, the Calendar opened from another page', async () => {
    await calendar(); await every()
    const x = id('every-cancel'), one = finger(200, 600), two = finger(203, 602), was = saved()
    one.down(x); one.lift(x); pass(120); two.down(x); two.lift(x); pass(500); one.click(x); expect(maybe('win-every')).toBeNull()
    two.click(step()); expect(saved()).toBe(was)
    cleanup(); act(() => setDaysWin(null)); await calendar(false); await every()
    tap(id('every-cancel'), 200, 600); await wait(150); tap(step(), 203, 602); expect(saved()).toBe(was)
    await wait(500); tap(step(), 203, 602); expect(saved()).not.toBe(was)
  })
  /* A WIDE BUTTON'S FAR END IS ANOTHER PLACE (the host's press, 30 Dec 26, 5 of 5; D4797 as read: "a tap elsewhere counts at once"). The whole box of the closing button
     counted as the spot, meant for a ✕ 44 px wide: Cancel is 172 px wide, and a date 152 px from the tap, under its other end, was refused */
  it('Cancel, 172 px wide, tapped at one end, and at once a date under its other end, 152 px away: that date changes; the spot of the tap itself is still ignored', async () => {
    await calendar(); await every()
    const wide = { left: 20, right: 192, top: 580, bottom: 620, width: 172, height: 40, x: 20, y: 580, toJSON() {} } as DOMRect
    id('every-cancel').getBoundingClientRect = () => wide
    let was = saved()
    tap(id('every-cancel'), 30, 600); expect(maybe('win-every')).toBeNull(); await wait(150)
    tap(step(), 182, 600); expect(saved(), 'the date under its other end').not.toBe(was); was = saved()
    await wait(700); await every(); id('every-cancel').getBoundingClientRect = () => wide
    tap(id('every-cancel'), 30, 600); await wait(150)
    tap(step(), 44, 606); expect(saved(), 'where he tapped').toBe(was)
  })
  it('WHAT HE MEANS: a date elsewhere at once, a mouse\'s single click, a date after Escape, and the months stepped quickly', async () => {
    await calendar(); await every()
    let was = saved()
    tap(id('every-cancel'), 200, 600); await wait(150)
    tap(step(), 200, 400); expect(saved(), 'elsewhere').not.toBe(was); was = saved()
    await wait(700); await every()
    tap(id('every-cancel'), 200, 600, 'mouse'); pass(150)
    const two = finger(200, 600, 'mouse'); two.down(step()); two.lift(step()); two.click(step(), 2); expect(saved(), 'a double click\'s second half').toBe(was)
    pass(50); tap(step(), 200, 600, 'mouse'); expect(saved(), 'a single click').not.toBe(was); was = saved()
    await wait(700); await every(); tap(id('win-every'), 200, 600); fireEvent.keyDown(document, { key: 'Escape' }); expect(maybe('win-every')).toBeNull()
    tap(step(), 200, 600); expect(saved(), 'after a key').not.toBe(was)
    for (let i = 0; i < 4; i++) { tap(id('days-next'), 300, 200); await wait(120) }
    expect(id('days-month').textContent).toBe('May 2026')
  })

  /* REMOVE ON SUCH A FORM, WHICH STAYS OPEN (his D4890, 31 Dec 26): the rule goes and the list closes up, so the second tap fell on a date, on the next rule's Remove come up there, or,
     the form scrolled to its foot, on its own Save */
  describe('Remove on an "Every…" form, tapped twice: the rule goes, the form stays, and the second tap presses nothing there', () => {
    const rules = () => getFlyPlan().rules.map(r => r.from), remove = (i = 0) => document.querySelectorAll<HTMLElement>('[data-testid^="every-remove-"]')[i]!
    const open = async (froms = ['2026-01-05'], war = true) => {
      act(() => { for (const from of froms) expect(setFlyRule({ wd: 0, cls: 'nf', from }).ok).toBe(true) })
      await calendar(war); await every(); expect(rules()).toEqual(froms)
    }
    it.each<[string, How]>([['a finger', 'touch'], ['a finger on his iPhone, its click a mouse\'s with the touch\'s number', 'iphone'], ['a finger, its click named for no press', 'nameless'], ['a pen', 'pen']])('a date come there, %s: nothing at 0.15 s; the same tap at 0.65 s changes it', async (_says, how) => {
      await open(); tap(remove(), 200, 600, how); expect([rules(), !!maybe('win-every')]).toEqual([[], true]); const was = saved()
      await wait(150); tap(step(), 203, 602, how); expect(saved(), 'the second tap of the double tap').toBe(was)
      await wait(500); tap(step(), 203, 602, how); expect(saved(), 'a tap of his own').not.toBe(was)
    })
    it('…a third at 0.45 s neither, nor one that lands at 0.55 s and is held past the 0.6 s; and no key between ends the wait (D4890, reading 5)', async () => {
      await open(); tap(remove(), 200, 600); const was = saved(); await wait(150); tap(step(), 203, 602); await wait(150); fireEvent.keyDown(document.body, { key: 'Enter' }); await wait(150); tap(step(), 203, 602)
      expect(saved()).toBe(was); await wait(100); const f = finger(203, 602); f.down(step()); await wait(500); f.lift(step()); f.click(step()); expect(saved(), 'held').toBe(was)
    })
    it('another rule\'s Remove, tapped at once at its own place further down, takes that rule away: no wait for what he means', async () => {
      await open(['2026-01-05', '2026-01-19', '2026-02-02']); tap(remove(), 200, 600); await wait(100); tap(remove(1), 200, 648); expect(rules()).toEqual(['2026-01-19'])
    })
    it('two rules on one weekday: the next one\'s Remove, come up there, takes nothing away; at 0.65 s it does', async () => {
      await open(['2026-01-05', '2026-01-19']); tap(remove(), 200, 600); expect(rules()).toEqual(['2026-01-19'])
      await wait(150); tap(remove(), 200, 601); expect(rules()).toEqual(['2026-01-19'])
      await wait(500); tap(remove(), 200, 601); expect(rules()).toEqual([])
      /* (that one arms it anew) */
      const was = saved(); await wait(150); tap(step(), 200, 600); expect(saved()).toBe(was)
    })
    it.each<[string, string, () => unknown]>([['its own Save', 'every-save', () => rules().length + (maybe('win-every') ? '' : ' closed')], ['its own Cancel', 'every-cancel', () => !!maybe('win-every')],
      ['the months\' ›', 'days-next', () => id('days-month').textContent], ['a weekday\'s heading', 'days-wd-1', () => id('win-every').getAttribute('aria-label')], ['⚙ on the Leave War\'s page behind', 'settings-open', () => !!maybe('settings-sheet')]])('%s come there: nothing at 0.15 s; at 0.65 s it does its job', async (_name, on, says) => {
      await open(); tap(remove(), 200, 600); const was = says()
      await wait(150); tap(screen.getAllByTestId(on)[0]!, 203, 602); expect(says()).toEqual(was)
      await wait(500); tap(screen.getAllByTestId(on)[0]!, 203, 602); expect(says()).not.toEqual(was)
    })
    it('…nor with the second finger down on it before the page hears the first tap\'s click; one down elsewhere in the form then is his', async () => {
      await open(); const x = remove(), one = finger(200, 600), two = finger(203, 602), far = finger(60, 300), was = saved()
      one.down(x); one.lift(x); pass(100); two.down(x); two.lift(x); far.down(id('every-cls-day')); pass(500); one.click(x); expect(rules()).toEqual([])
      expect(two.mouse(step()), 'the mouse press a browser makes of it, which would give a box the keys').toBe(false)
      two.click(step()); expect(saved(), 'the second finger of the double tap').toBe(was)
      far.lift(id('every-cls-day')); far.click(id('every-cls-day')); expect(id('every-cls-day').getAttribute('aria-pressed'), 'another, elsewhere').toBe('true')
    })
    it('…nor anywhere that Remove stood, 72 px wide, however far from the tap; 10 px beside it, 60 px from the tap, a tap is his', async () => {
      const wide = new DOMRect(160, 582, 72, 36), over = async (x: number) => { await open(); remove().getBoundingClientRect = () => wide; tap(remove(), 168, 600); await wait(150); const was = saved(); tap(step(), x, 600); return saved() !== was }
      expect(await over(230), 'inside where it stood').toBe(false)
      cleanup(); act(() => setDaysWin(null)); await wait(700); expect(await over(242), 'beside it').toBe(true)
    })
    it('with the Calendar opened from another page, the Leave War never drawn: the same; and the app\'s top bar at that very spot hears him (D1984)', async () => {
      const bar = document.createElement('div'), bell = document.createElement('button'), page = document.createElement('button'), rang = vi.fn(), pressed = vi.fn()
      bar.className = 'topbar'; bar.append(bell); document.body.append(bar, page); bell.addEventListener('click', rang); page.addEventListener('click', pressed)
      try {
        await open(['2026-01-05'], false); tap(remove(), 200, 600); const was = saved(); await wait(150)
        tap(step(), 203, 602); expect(saved()).toBe(was); tap(page, 203, 602); expect(pressed, 'whatever page is behind it').not.toHaveBeenCalled()
        tap(bell, 203, 602); expect(rang).toHaveBeenCalledTimes(1)
      } finally { bar.remove(); page.remove() }
    })
    it('a mouse: its double click presses nothing there and gives no box the keys; its single click is his at once', async () => {
      await open(); tap(remove(), 200, 600, 'mouse'); let was = saved(); pass(150)
      expect(fireEvent.mouseDown(step(), { clientX: 200, clientY: 600, detail: 2 }), 'its mouse press').toBe(false)
      const two = finger(200, 600, 'mouse'); two.down(step()); two.lift(step()); two.click(step(), 2); expect(saved(), 'its second half').toBe(was)
      pass(50); tap(step(), 200, 600, 'mouse'); expect(saved(), 'a single click').not.toBe(was); was = saved()
    })
    /* its press is heard BEFORE the browser says that it is a double click's second, and the Calendar came in front of the form (the host's press, 31 Dec 26) */
    it('a mouse: its double click leaves the form in front, as it was; its single click there, and a double click elsewhere on the Calendar, bring the Calendar forward', async () => {
      const front = (t: string) => id(t).classList.contains('front'), press = (x: number, y: number, detail: number) => {
        const f = finger(x, y, 'mouse'); f.down(step()); fireEvent.mouseDown(step(), { clientX: x, clientY: y, detail }); f.lift(step()); f.click(step(), detail)
      }
      await open(); tap(remove(), 200, 600, 'mouse'); expect([front('win-every'), front('win-days')]).toEqual([true, false]); const was = saved(); pass(150)
      press(200, 600, 2); expect([front('win-every'), front('win-days'), saved()], 'the second half of the double click').toEqual([true, false, was])
      press(200, 600, 1); expect([front('win-every'), front('win-days'), saved() === was], 'a single click').toEqual([false, true, false])
      tap(id('win-every'), 60, 300, 'mouse'); expect(front('win-every')).toBe(true); press(500, 300, 2); expect(front('win-days'), 'a double click elsewhere').toBe(true)
      /* once the moment is over, a double click there is his whole */
      tap(id('win-every'), 60, 300, 'mouse'); await wait(700); press(200, 600, 2); expect(front('win-days')).toBe(true)
    })
    it('WHAT HE MEANS, at once: another button of the form, a date elsewhere, the months\' ›; and one Undo a removal', async () => {
      await open(); const x = remove(); tap(x, 200, 600); const was = saved(); await wait(100)
      tap(id('every-cls-day'), 60, 300); expect(id('every-cls-day').getAttribute('aria-pressed')).toBe('true')
      tap(step(), 200, 400); expect(saved()).not.toBe(was); tap(id('days-next'), 300, 200); expect(id('days-month').textContent).toBe('February 2026')
    })
    it('IT IS THAT PRESS THAT IS ANSWERED: Remove by a key arms nothing for a tap at an earlier tap\'s spot in the form, nor does a removal the store refused', async () => {
      await open(); tap(id('every-cls-day'), 200, 600); await wait(100); enter(remove()); expect(rules()).toEqual([]); let was = saved()
      tap(step(), 200, 600); expect(saved(), 'after a key\'s Remove').not.toBe(was)
      cleanup(); act(() => setDaysWin(null)); await wait(700); await open()
      const real = storeBackend.impl; storeBackend.impl = { ...(real as any), setItem: () => { throw new Error('full') } } as any
      tap(remove(), 200, 600); storeBackend.impl = real; expect([rules().length, !!maybe('every-err')], 'refused, and it says so').toEqual([1, true]); was = saved()
      tap(step(), 200, 600); expect(saved(), 'at once').not.toBe(was)
      enter(remove()); expect(rules(), 'then by a key').toEqual([]); was = saved(); tap(step(), 200, 600); expect(saved(), 'that refused tap did not do it').not.toBe(was)
    })
  })
})
