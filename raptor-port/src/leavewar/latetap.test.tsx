// @vitest-environment jsdom
/* A SECOND TAP IS AS OLD AS HIS FINGER, NEVER AS THE PAGE'S HEARING OF IT (chat 648, 29 Dec 26; D4062, D4036, D4272, D4276). A press the page heard
   late, busy redrawing, was taken for a new one: "Approve all" tapped twice approved every bid, Delete tapped twice cleared the days, and a line
   come up under the finger was decided. Here one clock of the test's own moves the time of day and the page's together, and every press carries
   the moment it was MADE, as a browser's does. What is saved is asked each time: the bids, the days, the Undo list, the note. */
import { useState, useSyncExternalStore } from 'react'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { activeEnvelope, onCommit, setConflictChecker } from '../command'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { ageOf, pressCount } from '../ui/presses'
import { resetAnswerTwin } from '../ui/AskCard'
import { _timelineEntries } from '../undo/timeline'
import { setPage } from '../state/view'
import { absenceDoor, getState, recordsAt, setAbsenceDoor, setCell } from './state/store'
import { setLwOnScreen } from './state/screen'
import { ApprovalsPage, SlimBar } from './ui/ApprovalsPage'
import { SelectSheet } from './ui/SelectSheet'
import { apprMode, setApprMode, subscribeLwNav } from './ui/lwnav'
import { useVersion } from './ui/useStore'

useMsqWorld()
const HIM = 'bane', TUE = '2026-07-21', WED = '2026-07-22', THU = '2026-07-23'
const id = (t: string) => screen.getByTestId(t)
const maybe = (t: string) => screen.queryByTestId(t)

/* THE CLOCK: `t`, ms since the first press, on the time of day and the page's clock alike */
let t = 0, day0 = 0, page0 = 0
const go = (ms: number) => { t += ms; vi.setSystemTime(day0 + t) }
const zero = () => { day0 += t; page0 += t; t = 0 }
beforeEach(() => {
  t = 0; day0 = Date.now(); page0 = 100_000
  vi.spyOn(performance, 'now').mockImplementation(() => page0 + t)
  signInAs('saber'); setLwOnScreen(true)
})
afterEach(() => { resetAnswerTwin(); cleanup(); setApprMode('off'); setLwOnScreen(false) })

/* A FINGER, HEARD NOW AND MADE AT `made`. Chromium names its click by its own number and stamps it with the lift; Safari's engine calls it the
   mouse's, number 1, and stamps it when it is heard */
type Kind = 'touch' | 'safari' | 'mouse'
const at = <E extends Event>(e: E, made: number): E => Object.defineProperty(e, 'timeStamp', { value: page0 + made })
const send = (el: Element, e: Event) => { let went = true; act(() => { went = el.dispatchEvent(e) }); return went }
let fingers = 10
function finger(kind: Kind = 'touch', y = 300) {
  const where = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: 200, clientY: y, pointerId: kind === 'mouse' ? 1 : ++fingers, pointerType: kind === 'mouse' ? 'mouse' : 'touch' }
  return {
    down: (el: Element, made = t) => send(el, at(new PointerEvent('pointerdown', where), made)),
    up: (el: Element, made = t) => send(el, at(new PointerEvent('pointerup', where), made)),
    click: (el: Element, made = t, detail = 1) =>
      send(el, at(new PointerEvent('click', { ...where, detail, ...(kind === 'safari' ? { pointerId: 1, pointerType: 'mouse' } : {}) }), kind === 'safari' ? t : made)),
  }
}
/* a whole tap made at `made` and lifted at once, all of it heard now */
const tap = (el: Element, made = t, kind: Kind = 'touch', detail = 1) => { const f = finger(kind); f.down(el, made); f.up(el, made); f.click(el, made, detail) }
const keydown = (el: Element, key: string, made = t, repeat = false) => send(el, at(new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true }), made))
const keyClick = (el: Element, made = t) => send(el, at(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }), made))
/* Enter: the click the browser makes of it, stamped as the key is, unless the key was refused */
const enter = (el: Element, made = t) => { if (keydown(el, 'Enter', made)) keyClick(el, made) }
/* THE DRAWING TAKES `ms`: the clock moves as this button is written in its new look, before he can see it */
const slowDrawing = (el: Element, ms: number) => {
  const set = el.setAttribute.bind(el)
  let once = false
  el.setAttribute = (k: string, v: string) => { if (!once && k === 'class') { once = true; go(ms) } set(k, v) }
}

const states = () => [TUE, WED, THU].map(d => recordsAt(HIM, d).map((r: any) => `${r.code} ${r.state}`))
const steps = () => _timelineEntries().length

/* ------------------------------------------------------------ Approvals ------------------------------------------------------------ */
function Visit() {
  const mode = useSyncExternalStore(subscribeLwNav, apprMode, apprMode)
  return <>{mode !== 'off' && <ApprovalsPage shown={mode === 'page'} />}{mode === 'bar' && <SlimBar />}</>
}
const lines = () => screen.queryAllByTestId(`appr-line-${HIM}`)
const line = (i: number, name = 'approve') => within(lines()[i]!).getByTestId(`appr-${name}`)
const bulk = () => id('appr-approve-all')
const note = () => maybe('appr-note-words')?.textContent ?? null
const undo = () => id('appr-note-undo')
/* everything a tap could have changed: his bids, the Undo list, the note */
const listNow = () => [states(), steps(), lines().length, note()]
/* two bids of his, Tuesday's above Thursday's, the page up on July. `rows`: the lines have a place, 60 apart, a red reason 20 more */
function list({ rows = false } = {}) {
  expect(setCell(HIM, TUE, 'LL')).toBe(true); go(1000)
  expect(setCell(HIM, THU, 'OL')).toBe(true); go(1000)
  if (rows) vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    /* (a line's two buttons stand in it, and go with it) */
    const all = [...document.querySelectorAll('.appr-line')], i = all.indexOf((this.matches('.appr-ok, .appr-no') ? this.closest('.appr-line, .appr-aline') : this)!)
    return i < 0 ? new DOMRect(0, 0, 400, 0) : new DOMRect(0, 120 + i * 60 + all.slice(0, i).filter(l => l.querySelector('.appr-why')).length * 20, 400, 60)
  })
  setPage('leavewar'); setApprMode('page')
  render(<Visit />)
  fireEvent.click(id('appr-m-2026-07'))
  expect(lines()).toHaveLength(2)
  go(5000); zero()
}
const WAIT = [['LL pending'], [], ['OL pending']]

/* ------------------------------------------------------------ the drag window ------------------------------------------------------------ */
const cells = [TUE, THU].map(date => ({ personId: HIM, date }))
function Window() {
  useVersion()
  const [closed, close] = useState(false)
  return closed ? null : <SelectSheet sel={{ people: [HIM], from: TUE, to: THU, cells }} people={() => 'Ranger'} role={getState().role} canDecide
    onClose={() => close(true)} onDone={(_, stay) => { if (!stay) close(true) }} onMove={() => close(true)} />
}
const del = () => id('sel-delete')
function dragged() {
  for (const c of cells) expect(setCell(HIM, c.date, 'LL', { remarks: 'Trip' })).toBe(true)
  render(<Window />)
  go(5000); zero()
}
const HELD = [['LL pending'], [], ['LL pending']]

/* THE TWO THAT ASK FOR A SECOND PRESS, each held to the same words */
const ASKS = [
  { name: 'Approve all', open: () => list(), button: bulk, pause: 600, stands: () => expect([states(), note()]).toEqual([WAIT, null]), done: () => expect([lines(), note()]).toEqual([[], 'Approved 2 bids']) },
  { name: 'Delete', open: dragged, button: del, pause: 500, stands: () => expect(states()).toEqual(HELD), done: () => expect(states()).toEqual([[], [], []]) },
] as const

describe.each(ASKS)('$name: its second press is as old as his finger', ({ open, button, pause, stands, done }) => {
  let before = 0
  const ready = () => { open(); before = steps() }
  const asking = () => button().classList.contains('armed')
  const nothing = () => { stands(); expect(steps(), 'no Undo step').toBe(before); expect(asking(), 'it still asks').toBe(true) }
  const once = () => { done(); expect(steps(), 'one Undo step').toBe(before + 1) }

  it.each(['touch', 'safari', 'mouse'] as const)('made 0.2 s after the first and heard 0.8 s after it, it does nothing (%s)', kind => {
    ready(); tap(button(), 0, kind); expect(asking()).toBe(true)
    go(800); tap(button(), 200, kind); nothing()
    tap(button(), t, kind); once()
  })
  it('the second finger down before the first click is heard, its own click 5 s on: nothing', () => {
    ready(); const one = finger(), two = finger(), b = button()
    one.down(b, 0); one.up(b, 50); two.down(b, 200)
    go(700); one.click(b, 50); expect(asking()).toBe(true)
    go(5000); two.up(button()); two.click(button()); nothing()
  })
  it('…and lifted before it too, neither click named by the browser', () => {
    ready(); const one = finger('safari'), two = finger('safari'), b = button()
    one.down(b, 0); one.up(b, 50); two.down(b, 200); two.up(b, 250)
    go(700); one.click(b); expect(asking()).toBe(true)
    go(700); two.click(button()); nothing()
  })
  it.each(['touch', 'safari'] as const)('put down at 0.4 s and lifted at 0.9 s: nothing, by its down and never its lift (%s)', kind => {
    ready(); tap(button(), 0, kind); go(400)
    const f = finger(kind); f.down(button()); go(500); f.up(button()); f.click(button()); nothing()
  })
  it('the question slow to be drawn: a tap made at 0.65 s, before he could see it, does nothing', () => {
    ready(); slowDrawing(button(), 700); tap(button())
    expect([asking(), t], 'drawn 0.7 s after the tap').toEqual([true, 700])
    go(50); tap(button(), 650); nothing()
    go(pause); tap(button()); once()
  })
  it('Enter twice 0.2 s apart, the second heard at 0.8 s: nothing; a third, after the time, counts', () => {
    ready(); enter(button(), 0); expect(asking()).toBe(true)
    go(800); enter(button(), 200); nothing()
    enter(button()); once()
  })
  it('Space put down at 0.4 s, held, and lifted at 0.9 s: nothing', () => {
    ready(); enter(button(), 0); go(400)
    /* (the browser clicks at the lift only where a landing of the key was let through) */
    const first = keydown(button(), ' '); go(300)
    const again = keydown(button(), ' ', t, true); go(200)
    if (first || again) keyClick(button())
    nothing()
  })
  it('WHAT HE MEANS: Space put down at 0.7 s and held into its own repeats counts once, at its lift', () => {
    ready(); enter(button(), 0); go(700)
    const first = keydown(button(), ' '); go(500)
    expect(keydown(button(), ' ', t, true), 'a repeat is no press').toBe(false); go(50)
    if (first) keyClick(button())
    once()
  })
  it('a tap 1 ms too soon does nothing and starts no new time: the next, on the very edge, counts', () => {
    ready(); tap(button()); go(pause - 1); tap(button()); nothing()
    go(1); tap(button()); once()
  })
  it('WHAT HE MEANS: made 0.7 s after a question he could see, it counts, though heard at 1.5 s', () => {
    ready(); tap(button()); go(1500); tap(button(), 700); once()
  })
  it('…so does a mouse\'s one click, and Enter, once the time is over', () => {
    ready(); tap(button(), 0, 'mouse'); go(pause); enter(button()); once()
  })
})

describe('Approvals: what comes under the finger', () => {
  it('a line moved up: Approve tapped again, made 0.2 s after and heard 0.8 s after, decides nothing', () => {
    list({ rows: true }); tap(line(0)); expect(lines()).toHaveLength(1)
    const was = listNow()
    go(800); tap(line(0), 200); expect(listNow()).toEqual(was)
    tap(line(0)); expect([lines(), note()]).toEqual([[], "Approved Ranger's OL · Thu 23 Jul"])
  })
  it('a line pushed down by a red reason above it: the same', () => {
    list({ rows: true })
    const door = absenceDoor()!
    setAbsenceDoor({ ...door, approveWhy: q => (q.date === TUE ? 'Held' : null) })
    try {
      tap(line(0)); expect(id('appr-why').textContent).toBe('Held')
      const was = listNow()
      go(800); tap(line(1, 'refuse'), 200); expect(listNow()).toEqual(was)
      tap(line(1, 'refuse')); expect(lines()).toHaveLength(1)
    } finally { setAbsenceDoor(door) }
  })
  it('a finger already down on the lower line as it moves up never decides it, 3 s on', () => {
    list({ rows: true })
    const low = finger('touch', 500), his = line(1)
    low.down(his); go(50); tap(line(0))
    const was = listNow()
    go(3000); low.up(his); low.click(his); expect(listNow()).toEqual(was)
  })
  it('WHAT HE MEANS: a finger already down on the upper line, which did not move, decides it', () => {
    list({ rows: true })
    const high = finger(), his = line(0)
    high.down(his); go(50); tap(line(1, 'refuse')); expect(lines()).toHaveLength(1)
    go(50); high.up(his); high.click(his)
    expect([lines(), note()]).toEqual([[], "Approved Ranger's LL · Tue 21 Jul"])
  })
  it('the note\'s Undo come under the finger, tapped 0.2 s after and heard 0.8 s after: nothing is taken back, and the note stands', () => {
    list(); tap(line(0)); const was = listNow()
    go(800); tap(undo(), 200); expect(listNow()).toEqual(was)
    tap(undo()); expect([states(), note()]).toEqual([WAIT, null])
  })
  it('that Undo pressed twice, the page busy 0.7 s taking it back: a tap made at 0.65 s decides no line, moved or not', () => {
    list(); tap(line(1)); go(1000); zero()
    const off = onCommit(() => { off(); go(700) })
    tap(undo()); expect([t, states()], 'busy inside the Undo').toEqual([700, WAIT])
    const n = steps()
    go(50); tap(line(0), 650); tap(line(1), 660)
    expect([states(), steps()]).toEqual([WAIT, n])
    go(600); tap(line(0)); expect(lines()).toHaveLength(1)
  })
  it('Back tapped twice: the second, heard late, decides no line, though none moved', () => {
    list(); tap(line(0, 'dates')); expect(apprMode()).toBe('bar'); go(2000); zero()
    tap(id('appr-back')); expect(apprMode()).toBe('page')
    const was = listNow()
    go(800); tap(line(0), 200); expect(listNow()).toEqual(was)
    tap(line(0)); expect(lines()).toHaveLength(1)
  })
  it('an old note\'s Undo, held while another decision replaces it, never takes the new one\'s: its click named by nobody, a mouse used since', () => {
    list(); tap(line(1, 'refuse')); go(1000)
    const f = finger('safari'); f.down(undo()); go(100)
    enter(line(0)); const was = listNow()
    expect(was[3]).toBe("Approved Ranger's LL · Tue 21 Jul")
    go(2000); f.up(undo()); f.click(undo()); expect(listNow()).toEqual(was)
    tap(undo()); expect(lines(), 'its own press takes it').toHaveLength(1)
  })
  it('two clicks the browser counts as a double, made 0.65 s apart and heard 1.2 s apart, confirm nothing', () => {
    list(); tap(bulk(), 0, 'mouse'); go(1200)
    tap(bulk(), 650, 'mouse', 2)
    expect([states(), note(), bulk().classList.contains('armed')]).toEqual([WAIT, null, true])
  })
  it('…made 1.6 s apart they are two presses, though heard 0.7 s apart', () => {
    list(); const f = finger('mouse'); f.down(bulk(), 0); f.up(bulk(), 50); go(900); f.click(bulk(), 50)
    go(700); tap(bulk(), t, 'mouse', 2)
    expect(lines()).toHaveLength(0)
  })
})

/* ------------------------------------------------------------ the ✕ after a refused save ------------------------------------------------------------ */
describe('the drag window\'s ✕ after a refused save (D4276, D4339)', () => {
  const x = () => id('sel-cancel'), up = () => !!maybe('select-sheet')
  function refused() {
    dragged()
    fireEvent.change(id('sel-remarks'), { target: { value: 'Private' } })
    setConflictChecker(() => (activeEnvelope()?.type === 'lw.reqmeta' ? 'conflict' : null))
  }
  const kept = (key = '✕') => {
    expect(up(), 'the window stays').toBe(true)
    expect(id('sel-remarks')).toHaveProperty('value', 'Private')
    expect(id('sel-blocked').textContent).toContain(`${key} again to close without saving it.`)
  }
  it('made 0.2 s after the first and heard 0.8 s after it: his words stay, and the note', () => {
    refused(); tap(x()); kept()
    go(800); tap(x(), 200); kept()
    tap(x()); expect(up()).toBe(false)
    expect(states(), 'the bids stand').toEqual(HELD)
  })
  it('already down before the first was heard: the same, however late', () => {
    refused(); const one = finger(), two = finger(), b = x()
    one.down(b, 0); one.up(b, 50); two.down(b, 200)
    go(700); one.click(b, 50); kept()
    go(3000); two.up(x()); two.click(x()); kept()
  })
  it('Enter on it twice, the second heard late: the same', () => {
    refused(); enter(x(), 0); kept()
    go(800); enter(x(), 200); kept()
    enter(x()); expect(up()).toBe(false)
  })
  it('Escape twice, the second heard late: the same', () => {
    refused(); keydown(document.body, 'Escape', 0); kept('Press Escape')
    go(800); keydown(document.body, 'Escape', 200); kept('Press Escape')
    keydown(document.body, 'Escape'); expect(up()).toBe(false)
  })
  it('the note slow to be drawn: a ✕ made before he could see it leaves everything', () => {
    refused()
    const box = x().closest('.bidsheet-hd')!.parentElement!, put = box.insertBefore.bind(box)
    box.insertBefore = (<T extends Node>(n: T, r: Node | null): T => { box.insertBefore = put; go(700); return put(n, r) }) as typeof box.insertBefore
    tap(x()); expect(t, 'drawn 0.7 s after the press').toBe(700); kept()
    go(50); tap(x(), 650); kept()
  })
  it('WHAT HE MEANS: made 0.7 s after the note, heard at 1.5 s, it closes', () => {
    refused(); tap(x()); go(1500); tap(x(), 700); expect(up()).toBe(false)
  })
})

describe('how old a press is (ui/presses.ts ageOf)', () => {
  it('from its down, whatever its lift; for ever where it was already counted; a key\'s, and a click\'s no press here made, from their own stamp', () => {
    const b = document.createElement('button'); document.body.append(b)
    let last: Event | null = null
    for (const type of ['click', 'keydown']) b.addEventListener(type, e => { last = e })
    const before = pressCount(); go(1000)
    const f = finger(); f.down(b, 100); f.up(b, 700); f.click(b, 700)
    expect([ageOf(last!, before), ageOf(last!, pressCount())]).toEqual([900, Infinity])
    keydown(b, 'Enter', 400); expect(ageOf(last!, pressCount())).toBe(600)
    keyClick(b, 300); expect(ageOf(last!, pressCount())).toBe(700)
    send(b, at(new MouseEvent('click', { bubbles: true, detail: 1, clientX: 900 }), 200)); expect(ageOf(last!, 0)).toBe(800)
    b.remove()
  })
})
