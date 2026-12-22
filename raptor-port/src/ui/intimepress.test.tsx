// @vitest-environment jsdom
/* A CONTROL PRESSED WHILE TWO LINES (OR NONE) ARE TYPED IN AN IN-TIME BOX, THE CARET STILL IN IT (D4318; chat 534, 22 Dec
   26). Leaving the box adds or takes away lines, so every line below moves; the control pressed still means the line it
   stood beside. Seen first on the built app (scripts/handpass/its-press.mjs, a real press held 100 ms): a neighbour's ✕
   was lost, a neighbour's grip carried the wrong line, and a cleared line's own ✕ took the line below it too (that one in
   the app before this job). A press here is the browser's own order: down, the caret leaves, the redraw, up, and no click,
   for the button pressed is gone. An iPhone's tap leaves the caret in the box, so its click comes first. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { DAYS } from '../engine/data'
import { ensureRowIds } from '../engine/rowids'
import { initStore, wireStore, notify } from '../state/store'
import { setSession } from '../state/auth'
import { setPage, SBDAY, WARNOFF } from '../state/view'
import { HOOKS } from '../engine/hooks'
import { validate } from '../engine/validate'
import { openScheduler, boardTab } from './board'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const DSNAP = JSON.stringify(DAYS)
const editable = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
const fromPoint = document.elementFromPoint
let host: HTMLDivElement, root: Root
const WEEK = '#eWeek', BOARD = '#sbBoard'
const $ = (sel: string) => { const el = document.querySelector(sel) as HTMLElement | null; expect(el, sel).toBeTruthy(); return el! }
const wait = (ms = 15) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
const lines = (di = 0) => [...((DAYS[di].waves[0] as any).intimes || [])]
const drawn = (r: string) => [...document.querySelectorAll(`${r} [data-itline^="0|0|"]`)].map(x => x.textContent)
const X = (r: string, i: number) => $(`${r} [data-itdel="0|0|${i}"]`)
const TWO = 'VL IN TIME 0900<br>RU IN TIME 1000', VL = 'VL IN TIME 09:00', RU = 'RU IN TIME 10:00'

/* words put in a line's box, the caret left in it */
const type = async (r: string, i: number, html: string) => {
  const el = $(`${r} [data-itline="0|0|${i}"]`)
  await act(async () => { el.focus() })
  await act(async () => { el.innerHTML = html; el.dispatchEvent(new Event('input', { bubbles: true })) })
  return el
}
const point = (el: Element, name: string, y = 0) => el.dispatchEvent(new MouseEvent(name, { bubbles: true, cancelable: true, clientX: 0, clientY: y }) as any)
/* a mouse's press on a button: the caret leaves on the way down, the app redraws, the lift clicks only a button still there */
const pressMouse = async (el: HTMLElement, under?: () => HTMLElement) => {
  await act(async () => { point(el, 'pointerdown'); (document.activeElement as HTMLElement).blur() }); await wait()
  document.elementFromPoint = () => under ? under() : null
  await act(async () => { point(document.body, 'pointerup'); if (el.isConnected) el.click() }); await wait(450)
}
const start = async (r: string, now: string[]) => {
  await act(async () => { (DAYS[0].waves[0] as any).intimes = [...now]; if (r === BOARD) openScheduler(0); notify() }); await wait()
  expect(drawn(r)).toEqual(now)
}

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    const at = (this as HTMLElement).closest('[contenteditable]')
    return !!at && at.getAttribute('contenteditable') !== 'false'
  } })
  /* no layout here: nothing stands under the lift, and every box is one place, so the point is always inside it */
  document.elementFromPoint = () => null
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
beforeEach(async () => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(DSNAP)); ensureRowIds(DAYS as any)
  initStore(); wireStore(); setSession({ user: 'ad', role: 'admin' } as any); setPage('editsched')
  await act(async () => { root.render(<App />) }); await wait()
})
afterEach(async () => { await act(async () => { root.render(null) }) })
afterAll(() => {
  act(() => root.unmount()); host.remove(); document.elementFromPoint = fromPoint
  if (editable) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editable); else delete (HTMLElement.prototype as any).isContentEditable
  DAYS.splice(0, DAYS.length, ...JSON.parse(DSNAP))
})

const A = '07:00 IN TIME', Z = '11:30 WX', N = '12:00 NOTAMS'
for (const [where, r] of [['Edit Schedule', WEEK], ['the Scheduler Board', BOARD]] as const) describe(`${where}: a ✕ pressed with the caret in an In-time box`, () => {
  it('two lines typed, the ✕ of the line below: that line goes, both typed lines stay', async () => {
    await start(r, [A, Z]); await type(r, 0, TWO); await pressMouse(X(r, 1))
    expect(lines()).toEqual([VL, RU]); expect(drawn(r)).toEqual([VL, RU])
  })
  it('two lines typed, the ✕ of the line above: that line goes', async () => {
    await start(r, [A, Z]); await type(r, 1, TWO); await pressMouse(X(r, 0))
    expect(lines()).toEqual([VL, RU])
  })
  it('a line cleared, then its own ✕: it goes, and the line below stays', async () => {
    await start(r, [A, Z, N]); await type(r, 0, ''); await pressMouse(X(r, 0), () => X(r, 0))   // the line below moves up under the lift
    expect(lines()).toEqual([Z, N])
  })
  it('a line cleared, then the ✕ of the line below: both go, the third stays', async () => {
    await start(r, [A, Z, N]); await type(r, 0, ''); await pressMouse(X(r, 1))
    expect(lines()).toEqual([N])
  })
  it('an iPhone tap, the caret still in the box: the line pressed goes, the typed lines are saved', async () => {
    await start(r, [A, Z]); await type(r, 0, TWO)
    await act(async () => { X(r, 1).click() }); await wait()
    expect(lines(), 'the ✕ below').toEqual([VL, RU]); expect(drawn(r)).toEqual([VL, RU])
    await start(r, [A, Z]); await type(r, 1, TWO)
    await act(async () => { X(r, 0).click() }); await wait()
    expect(lines(), 'the ✕ above').toEqual([VL, RU]); expect(drawn(r)).toEqual([VL, RU])
    await start(r, [A, Z]); await type(r, 0, '')
    await act(async () => { X(r, 0).click() }); await wait()
    expect(lines(), 'a cleared line, its own ✕').toEqual([Z])
  })
  it('an iPhone tap on "+ In-time", the caret still in the box: the typed lines are saved and the new one is filled from them', async () => {
    await start(r, [A, Z]); await type(r, 0, TWO)
    await act(async () => { $(`${r} [data-itadd="0|0"]`).click() }); await wait()
    expect(lines().slice(0, 3)).toEqual([VL, RU, Z]); expect(lines()[3]).toMatch(/^09:00H: /); expect(lines()).toHaveLength(4)
  })
})

/* walker 1's find (22 Dec 26, W7): the time typed puts "(prev day)" in the wave's heading, the heading's buttons move along
   and another stands under the lift; one line retyped does it too */
describe('a button of the wave\'s heading that moves along as the box is left', () => {
  const other = () => $('#eWeek button')
  it('the Scheduler Board: Auto sort sorts at the first press', async () => {
    await start(BOARD, [A]); await type(BOARD, 0, 'RU IN TIME 0700<br>VL IN TIME 2330')
    await pressMouse($(`${BOARD} [data-sortsec="w.0.0"]`), other)
    expect(lines()).toEqual(['VL IN TIME 23:30', 'RU IN TIME 07:00'])
  })
  it('Edit Schedule: "+ In-time" adds its line at the first press, one line retyped', async () => {
    await start(WEEK, [A]); await type(WEEK, 0, 'IN TIME 2330')
    await pressMouse($(`${WEEK} [data-itadd="0|0"]`), other)
    expect(lines()).toHaveLength(2)
  })
  it('a press dragged off the button before the lift does nothing', async () => {
    await start(BOARD, [A]); await type(BOARD, 0, 'RU IN TIME 0700<br>VL IN TIME 2330')
    const b = $(`${BOARD} [data-sortsec="w.0.0"]`)
    await act(async () => { point(b, 'pointerdown'); (document.activeElement as HTMLElement).blur() }); await wait()
    document.elementFromPoint = () => null
    await act(async () => { point(document.body, 'pointerup', 300) }); await wait(450)
    expect(lines()).toEqual(['RU IN TIME 07:00', 'VL IN TIME 23:30'])
  })
})

describe('the Scheduler Board', () => {
  const grip = (i: number) => $(`${BOARD} [data-move="mv:it.0.0.${i}"] .sb-grip`)
  /* mid-page, away from the edges where a held row scrolls the page (and, with no layout here, loses its place) */
  const MID = 384
  const drag = async (from: number, to: number) => {
    await act(async () => { point(grip(from), 'pointerdown', MID) }); await wait()
    await act(async () => { point($(`${BOARD} [data-move="mv:it.0.0.${to}"]`), 'pointermove', MID) }); await wait(60)
    await act(async () => { point(document.body, 'pointerup', MID) }); await wait()
  }
  it('two lines typed, then the grip of the line below: the line pressed is the line that moves', async () => {
    await start(BOARD, [A, Z]); await type(BOARD, 0, TWO); await drag(1, 0)
    expect(lines()).toEqual([Z, VL, RU])
  })
  it('two lines typed, then the grip of the line above, and of the line typed in', async () => {
    await start(BOARD, [A, Z]); await type(BOARD, 1, TWO); await drag(0, 2)
    expect(lines(), 'the line above').toEqual([VL, RU, A])
    await start(BOARD, [A, Z]); await type(BOARD, 0, TWO); await drag(0, 2)
    expect(lines(), 'the box typed in: its first line').toEqual([RU, Z, VL])
  })
  it('the day changed with the caret still in the box (an iPhone): once it leaves, both lines are saved on the day left', async () => {
    await start(BOARD, [A, Z]); const next = lines(1); await type(BOARD, 0, TWO)
    await act(async () => { boardTab(1) }); await wait()
    await act(async () => { (document.activeElement as HTMLElement).blur() }); await wait()
    expect(SBDAY).toBe(1); expect(lines(0)).toEqual([VL, RU, Z]); expect(lines(1)).toEqual(next)
  })
})

/* Opus's find on the first code reads (23 Dec 26, P2): the ✕ carried only a place in the list, and the box's save writes the
   list again, so another warning was hidden for everyone */
describe('a warning\'s ✕ pressed as a box is left hides the warning pressed, never the one that took its place', () => {
  const list = () => [...document.querySelectorAll('#schedBoard .wln[data-wdi="0"]')].map(x => ({ t: x.querySelector('.wln-t')!.textContent!, hid: x.classList.contains('hid') }))
  const hid = () => list().filter(x => x.hid).map(x => x.t)
  /* the box left, then the click on the ✕ as it was drawn before: an iPhone's order */
  const leaveThenClick = async (x: HTMLElement) => { await act(async () => { (document.activeElement as HTMLElement).blur(); x.click() }); await wait() }
  it('two lines typed: a warning that still stands, further up the list now, is hidden itself; one no longer raised hides nothing', async () => {
    const TYPED = '1230 VL IN TIME<br>1230 RU IN TIME'
    await start(BOARD, [A]); const was = list().map(x => x.t)
    await type(BOARD, 0, TYPED); await act(async () => { (document.activeElement as HTMLElement).blur() }); await wait()
    const now = list().map(x => x.t), moved = was.findIndex((t, i) => now.includes(t) && now[i] !== t), gone = was.findIndex(t => !now.includes(t))
    expect(moved, 'the times typed moved one').toBeGreaterThanOrEqual(0); expect(gone, 'and took one away').toBeGreaterThanOrEqual(0)
    for (const i of [moved, gone]) {
      await start(BOARD, [A]); expect(list().map(x => x.t)).toEqual(was)
      await type(BOARD, 0, TYPED); await leaveThenClick($(`#schedBoard .wln-mute[data-woff="0.${i}"]`))
      expect(hid(), `pressed: ${was[i]}`).toEqual(i === moved ? [was[i]] : [])
      await act(async () => { WARNOFF.clear(); validate(); notify() })
    }
  })
  it('D469 a warning whose words the save changed is a new one: it is not hidden, and he is told', async () => {
    await start(BOARD, ['05:00 IN TIME']); const was = list(), i = was.findIndex(x => /05:00/.test(x.t))
    expect(i, was.map(x => x.t).join(' / ')).toBeGreaterThanOrEqual(0)
    const toast = vi.spyOn(HOOKS, 'toast')
    await type(BOARD, 0, '0510 IN TIME'); await leaveThenClick($(`#schedBoard .wln-mute[data-woff="0.${i}"]`))
    expect(list().some(x => /05:10/.test(x.t)), 'its near twin stands').toBe(true)
    expect(hid()).toEqual([]); expect(toast.mock.calls.map(c => c[0])).toContain('That warning is no longer raised on this day')
    toast.mockRestore()
  })
})

describe('two rows joined into one before leaving are one line', () => {
  it.each([
    ['pasted, then joined with Backspace', 'VL IN TIME 0900<span style="letter-spacing: -0.005em;">RU IN TIME 1000</span>'],
    ['coloured words, then joined', '<span style="color:red">VL IN TIME 0900</span><span style="color:red">RU IN TIME 1000</span>'],
  ])('%s', async (_n, html) => {
    await start(WEEK, [A, Z]); const el = await type(WEEK, 0, html)
    await act(async () => { el.blur() }); await wait()
    expect(lines()).toHaveLength(2)
    expect(lines(), 'the words as they stand on screen').toEqual(['VL IN TIME 0900RU IN TIME 10:00', Z])
  })
})
