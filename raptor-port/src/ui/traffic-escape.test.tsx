// @vitest-environment jsdom
/* ESCAPE IN THE TRAFFIC WINDOW PUTS THE LINE BEING TYPED BACK (his D4436, 23 Dec 26; it follows D1011). Saber changes a
   line's end time, gets as far as "16" and presses Escape: that line reads as it did, the lines he had finished stay, and
   the window stays up; the next Escape closes it. With nothing half typed the first one closes it. Done, the cross and a
   press outside keep what was typed, as before. The put-back saves nothing: no mark, no history line, no Undo step, on a
   published day too. Through the real App, the real window and the keys sent where the keyboard is, on both pages that
   edit traffic: Edit Schedule and the Scheduler Board. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify } from '../state/store'
import * as view from '../state/view'
import { DAYS } from '../engine/data'
import { SCHED, signOf, dayShownPendCount } from '../engine/publish'
import { ELOG } from '../engine/editlog'
import { commitSetDayApproved } from '../state/sched-commit'
import { commandStream } from '../command'
import { _timelineEntries } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'
import { AIRKEY } from './pops'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const A = '1 X TRANSPORT / WEST HIGH / FL240 / 1300H - 1715H', B = '2 X FIGHTER / EAST LOW / 5000-FL150 / 0900H - 1030H'
const HALF = '1 X TRANSPORT / WEST HIGH / FL240 / 1300H - 16'
let host: HTMLDivElement
let root: Root
const $ = (sel: string) => document.querySelector(sel) as HTMLElement
const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[]
const click = async (el: Element | null) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
const escape = async () => {
  await act(async () => {
    const at = (document.activeElement as HTMLElement) || document.body
    at.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    at.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape', bubbles: true, cancelable: true }))
  })
}
const boxes = () => $$('#airBody [data-airi]') as HTMLInputElement[]
const shown = () => boxes().map(b => b.value)
const airOpen = () => AIRKEY != null && !($('#airpop') as any).hidden
/* the keys into a line, and words typed over it; the line is not left */
const typeIn = async (i: number, v: string) => {
  await act(async () => { boxes()[i]!.focus() })
  await act(async () => { const b = boxes()[i]!; b.value = v; b.dispatchEvent(new Event('input', { bubbles: true })) })
}
const flyWave = (di: number) => DAYS[di].waves.findIndex((w: any) => w && !w.sa)
const lines = (di: number) => [...(DAYS[di].waves[flyWave(di)].traffic || [])]
/* all that a save would leave behind */
const saved = () => ({ log: ELOG.rows.length, undo: _timelineEntries().length, pending: JSON.stringify(SCHED.pending), changes: JSON.stringify(SCHED.changes) })
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }

beforeAll(async () => {
  initStore()
  installGlobalUndo()
  host = document.createElement('div'); document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await click($$('.nav a[data-page]').find(a => a.dataset.page === 'editsched')!)
})
afterAll(async () => { await act(async () => { root.unmount() }); host.remove() })
beforeEach(async () => {
  if (AIRKEY != null) await click($('#airClose'))
  if (view.SBDAY != null) await click($('#sbDone'))
  ;(document.activeElement as HTMLElement | null)?.blur?.()
})

for (const [page, onBoard, di] of [['Edit Schedule', false, 1], ['the Scheduler Board', true, 2]] as const) describe(`Escape in a Traffic line, ${page} (D4436)`, () => {
  /* the window up on the day's first flying wave, its lines A and B put in by the window's own controls and saved */
  const start = async () => {
    if (onBoard) await click($(`#eWeek .day[data-day="${di}"] .dt.sb-open`))
    await click($(`${onBoard ? '#sbBoard' : '#eWeek'} [data-air="${di}|${flyWave(di)}"]`))
    expect(airOpen(), 'the Traffic window is open').toBe(true)
    while (boxes().length > 2) await click($('#airBody [data-airdel="2"]'))
    while (boxes().length < 2) await click($('#airAdd'))
    await typeIn(0, A); await typeIn(1, B)
    await act(async () => { boxes()[1]!.blur() })
    expect(lines(di)).toEqual([A, B])
  }
  const boardStays = () => expect(view.SBDAY, 'the board under it is as it was').toBe(onBoard ? di : null)

  it('a changed line goes back as it was and nothing is saved; the second Escape closes the window', async () => {
    await start()
    const was = saved(), steps = commandStream().length
    await typeIn(0, HALF)
    await escape()
    expect(airOpen(), 'the window stays').toBe(true)
    expect(shown(), 'the line reads as it did').toEqual([A, B])
    expect(lines(di), 'and so does the day').toEqual([A, B])
    expect(commandStream().length, 'nothing saved').toBe(steps)
    expect(saved()).toEqual(was)
    await escape()
    expect(airOpen(), 'the second closes it').toBe(false)
    boardStays()
    expect(lines(di)).toEqual([A, B])
    expect(saved(), 'and closing it saves nothing either').toEqual(was)
  })

  it('a line finished beside it stays, on screen and in the history', async () => {
    await start()
    const was = saved()
    await typeIn(1, B + ' X')
    await typeIn(0, HALF)              // the keys leave the second line: it is finished
    const one = saved()
    expect([one.log > was.log, one.undo > was.undo], 'the finished line was saved').toEqual([true, true])
    await escape()
    expect(shown()).toEqual([A, B + ' X'])
    await escape()
    expect(airOpen()).toBe(false)
    expect(lines(di)).toEqual([A, B + ' X'])
    expect(saved(), 'its own save and no other').toEqual(one)
  })

  it('a new line half typed goes back to the line Add row gave; one nobody typed in is nothing half typed', async () => {
    await start()
    await click($('#airAdd'))
    const fresh = shown()[2]!, one = saved()
    await typeIn(2, '4 X HELO')
    await escape()
    expect(airOpen()).toBe(true)
    expect(shown()).toEqual([A, B, fresh])
    expect(saved()).toEqual(one)
    /* the keys still in it, nothing typed since */
    await escape()
    expect(airOpen(), 'one Escape closes it').toBe(false)
    expect(lines(di)).toEqual([A, B, fresh])
    expect(saved()).toEqual(one)
  })

  it('nothing half typed: one Escape closes it, the keys in an untouched line or in one typed back by hand', async () => {
    for (const byHand of [false, true]) {
      await start()
      await act(async () => { boxes()[0]!.focus() })
      if (byHand) { await typeIn(0, HALF); await typeIn(0, A) }
      await escape()
      expect(airOpen(), `typed back by hand: ${byHand}`).toBe(false)
      boardStays()
      expect(lines(di)).toEqual([A, B])
      if (onBoard) await click($('#sbDone'))
    }
  })

  it('typed again after it was put back: Escape puts it back again, and leaving it saves the new words', async () => {
    await start()
    await typeIn(0, HALF); await escape()
    await typeIn(0, 'AGAIN'); await escape()
    expect([airOpen(), shown()]).toEqual([true, [A, B]])
    const log = ELOG.rows.length
    await typeIn(0, 'KEPT')
    await act(async () => { boxes()[0]!.blur() })
    expect(lines(di)).toEqual(['KEPT', B])
    expect(ELOG.rows.length).toBe(log + 1)
  })

  it('the page redrawn while a line is half typed: Escape still puts back the words that stood', async () => {
    await start()
    await typeIn(0, HALF)
    await act(async () => { notify() })
    expect(shown()[0], 'the redraw left the line alone').toBe(HALF)
    await escape()
    expect([airOpen(), shown(), lines(di)]).toEqual([true, [A, B], [A, B]])
  })

  for (const [how, out] of [
    ['Done', () => click($('#airDone'))],
    ['the cross', () => click($('#airClose'))],
    ['a press outside', () => click($('#airpop'))],
  ] as const) it(`${how} still keeps what was typed`, async () => {
    await start()
    const was = saved()
    await typeIn(0, HALF)
    await out()
    expect(airOpen()).toBe(false)
    expect(lines(di)).toEqual([HALF, B])
    expect(saved().log, 'with its history line').toBe(was.log + 1)
  })

  it('a published day: the put-back leaves no amendment mark, no history line and no Undo step', async () => {
    await start()
    sign(di); await act(async () => { commitSetDayApproved(di, true); notify() })
    expect(dayShownPendCount(di), 'published, nothing waiting').toBe(0)
    const was = saved()
    await typeIn(0, HALF)
    await act(async () => { notify() })
    await escape()
    expect([airOpen(), shown(), saved(), dayShownPendCount(di)]).toEqual([true, [A, B], was, 0])
    const button = () => $(`${onBoard ? '#sbBoard' : '#eWeek'} [data-air="${di}|${flyWave(di)}"]`).outerHTML
    expect(button(), 'the Traffic button behind the window wears no waiting mark').not.toContain('data-alp')
    await escape()
    expect([airOpen(), lines(di), saved(), dayShownPendCount(di)]).toEqual([false, [A, B], was, 0])
    expect(button()).not.toContain('data-alp')
  })
})
