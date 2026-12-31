// @vitest-environment jsdom
/* ON APPROVALS A LINE DECIDES ONLY ONCE IT HAS STOOD STILL (chat 666, 30 Dec 26; D4036, D4796, D4798, D4091, D4013, D262).
   The lines' guard was armed from a list of occasions (the calendar gone, another period, a choice, a line slid up), and each round met one the list
   lacked: the page just opened, an Undo bringing a line back, the lit chip sending the list to its top. Here the ONE FACT is held instead, whatever
   moved the line: has it stood where it now stands on the screen, for the split second, before the press began? Only his own scroll does not move it.
   jsdom lays nothing out, so the lines are given a place: 60 apart from 120 down, less what the list's box is scrolled, plus `shift` (something above
   them grown, drawn by nobody here). One clock of the test's own moves the time of day and the page's together; every press carries when it was MADE. */
import { useRef, useSyncExternalStore } from 'react'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { onCommit } from '../../command'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { resetAnswerTwin } from '../../ui/AskCard'
import { ate, pressOf, resetPresses } from '../../ui/presses'
import { toast } from '../../ui/toast'
import { App } from '../../ui/App'
import { SquadronMenu } from '../../ui/SquadronMenu'
import { setSaveStatusSource } from '../../ui/savestatus-source'
import { Postman } from '../../storage/postman'
import { Whiteboard } from '../../storage/whiteboard'
import { MemoryBackend } from '../../storage/memory'
import { updateWeekNav } from '../../ui/pan'
import { escCloses } from '../../ui/sheetfocus'
import { BellList } from '../../ui/topbits'
import * as pops from '../../ui/pops'
import { notify } from '../../state/store'
import { globalRedo, globalUndo } from '../../undo'
import { _timelineEntries } from '../../undo/timeline'
import { setPage } from '../../state/view'
import { absenceDoor, clearCells, recordsAt, setAbsenceDoor, setCell, setRequestWords } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { ApprovalsPage, SlimBar } from './ApprovalsPage'
import { useListMotion } from './apprmotion'
import { apprMode, setApprMode, subscribeLwNav } from './lwnav'

vi.setConfig({ testTimeout: 30000 })
useMsqWorld()
/* (days apart, so each is a request of its own: days side by side are one line) */
const HIM = 'bane', MAR = '2026-03-10', TUE = '2026-07-21', THU = '2026-07-23', NEXT = '2026-07-28'
const id = (t: string) => screen.getByTestId(t)
const maybe = (t: string) => screen.queryByTestId(t)

let t = 0, day0 = 0, shift = 0, wide = 0
const go = (ms: number) => { t += ms; vi.setSystemTime(day0 + t) }
beforeEach(() => {
  t = 0; day0 = Date.now(); shift = 0; wide = 0
  vi.spyOn(performance, 'now').mockImplementation(() => 100_000 + t)
  signInAs('saber'); setLwOnScreen(true)
})
afterEach(() => { resetAnswerTwin(); resetPresses(); cleanup(); setApprMode('off'); setLwOnScreen(false); (window as { matchMedia?: unknown }).matchMedia = undefined })

const at = <E extends Event>(e: E, made: number): E => Object.defineProperty(e, 'timeStamp', { value: 100_000 + made })
const send = (el: EventTarget, e: Event) => { let went = true; act(() => { went = el.dispatchEvent(e) }); return went }
let fingers = 10
function finger(y = 300, pointerType = 'touch') {
  const where = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: 200, clientY: y, pointerId: ++fingers, pointerType }
  return {
    down: (el: Element, made = t) => send(el, at(new PointerEvent('pointerdown', where), made)),
    up: (el: Element, made = t) => send(el, at(new PointerEvent('pointerup', where), made)),
    click: (el: Element, made = t) => send(el, at(new PointerEvent('click', { ...where, detail: 1 }), made)),
    /* the browser takes the touch for a scroll */
    taken: (el: Element) => send(el, at(new PointerEvent('pointercancel', where), t)),
    gone: (el: Element) => send(el, at(Object.assign(new Event('touchend', { bubbles: true }), { touches: [] }), t)),
  }
}
const tap = (el: Element, made = t, y = 300) => { const f = finger(y); f.down(el, made); f.up(el, made); f.click(el, made) }
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => send(el, at(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }), t))
/* the click a browser makes of a key, stamped as it is made */
const keyClick = (el: Element) => send(el, at(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }), t))

function Visit() {
  const mode = useSyncExternalStore(subscribeLwNav, apprMode, apprMode)
  return <>{mode !== 'off' && <ApprovalsPage shown={mode === 'page'} />}{mode === 'bar' && <SlimBar />}</>
}
const lines = () => screen.queryAllByTestId(`appr-line-${HIM}`)
const approve = (i: number) => within(lines()[i]!).getByTestId('appr-approve')
const box = () => id('appr-scroll')
const states = () => [MAR, TUE, THU, NEXT].map(d => recordsAt(HIM, d).map((r: any) => `${r.code} ${r.state}`).join())
const steps = () => _timelineEntries().length
const now = () => [states(), steps(), lines().length]
const phone = () => { (window as any).matchMedia = (q: string) => ({ matches: /max-width: ?700px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) }

/* the lines' place on the screen, and in each its two buttons, at its right: `wide`, how much wider the window has grown, carries them with the line's far end */
function laid() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const i = [...document.querySelectorAll('.appr-line')].indexOf(this.closest('.appr-line')!), sc = maybe('appr-scroll')
    if (i < 0) return new DOMRect(0, 0, 400, 0)
    const x = -(sc?.scrollLeft ?? 0), y = 120 + shift + i * 60 - (sc?.scrollTop ?? 0), in_ = this.matches('.appr-ok') ? 240 : this.matches('.appr-no') ? 320 : 0
    return in_ ? new DOMRect(x + in_ + wide, y + 12, 70, 36) : new DOMRect(x, y, 400 + wide, 60)
  })
}
const resize = () => act(() => { window.dispatchEvent(new Event('resize')) })
/* his three bids of July, oldest first; `march`: one of March before them, the only one of that month. The page opened now, by nothing pressed */
function open({ march = false } = {}) {
  if (march) { expect(setCell(HIM, MAR, 'LL')).toBe(true); go(1000) }
  for (const d of [TUE, THU, NEXT]) { expect(setCell(HIM, d, 'LL')).toBe(true); go(1000) }
  laid(); setPage('leavewar'); act(() => setApprMode('page'))
  render(<Visit />)
  expect(lines()).toHaveLength(march ? 4 : 3)
}
/* the box scrolled to `top`: the browser says so a frame later */
const scrolled = (top: number) => { box().scrollTop = top; send(box(), new Event('scroll')) }

describe('a line decides only once it has stood where it stands, for the split second, before the press began', () => {
  it('the page just opened: a tap at 0.2 s decides nothing, one at 0.6 s is his own (D4796, as Approvals itself is opened)', () => {
    open(); const was = now()
    go(200); tap(approve(1)); expect(now()).toEqual(was)
    go(400); tap(approve(1)); expect(lines()).toHaveLength(2)
  })
  it('…and an ignored tap never makes the wait longer: tapped at 0.2 s and 0.4 s, the tap at 0.6 s still decides', () => {
    open(); const was = now()
    go(200); tap(approve(0)); go(200); tap(approve(0)); expect(now()).toEqual(was)
    go(200); tap(approve(0)); expect(lines()).toHaveLength(2)
  })
  it('the top bar\'s Undo brings a line back: Approve there 0.3 s later decides nothing (the man just undone); the line above, which did not move, is his at once', () => {
    open(); go(1000); tap(approve(1)); expect(lines()).toHaveLength(2)
    go(1800); act(() => { expect(globalUndo().ok).toBe(true) }); expect(lines()).toHaveLength(3)
    const was = now()
    go(300); tap(approve(1)); expect(now(), 'the line come back').toEqual(was)
    tap(approve(2)); expect(now(), 'the line it pushed down').toEqual(was)
    tap(approve(0)); expect(lines(), 'the line above it').toHaveLength(2)
  })
  it('the list scrolled by the page itself, whatever did it: a tap 0.15 s later decides nothing, one at 0.6 s does', () => {
    open(); go(1000); const was = now()
    scrolled(120); go(150); tap(approve(2)); expect(now()).toEqual(was)
    go(450); tap(approve(2)); expect(lines()).toHaveLength(2)
  })
  it('…and seen at the press itself where the browser has not yet said so', () => {
    open(); go(1000); const was = now()
    box().scrollTop = 120; go(150); tap(approve(2)); expect(now()).toEqual(was)
    go(600); tap(approve(2)); expect(lines()).toHaveLength(2)
  })
  it('HIS OWN SCROLL IS NOT A MOVE: by the wheel, a line is his at once', () => {
    open(); go(1000)
    send(box(), new Event('wheel', { bubbles: true })); scrolled(60); go(16); scrolled(120); go(100)
    tap(approve(2)); expect(lines()).toHaveLength(2)
  })
  it('…by a finger, and its coast after it is lifted', () => {
    open(); go(1000); const f = finger(), on = approve(2)
    f.down(on); go(60); f.taken(on); scrolled(40); go(300); scrolled(80); f.gone(on); go(16); scrolled(100); go(16); scrolled(120); go(100)
    tap(approve(2)); expect(lines()).toHaveLength(2)
  })
  it('…by the keys', () => {
    open(); go(1000)
    key(box(), 'PageDown'); scrolled(120); go(100)
    tap(approve(2)); expect(lines()).toHaveLength(2)
  })
  it('…but a scroll the page makes as he presses is the page\'s, though he scrolled a moment before', () => {
    open(); go(1000); const was = now()
    send(box(), new Event('wheel', { bubbles: true })); scrolled(120); go(100)
    /* a press, and what it does sends the list to its top before the browser has said anything */
    const f = finger(100), chip = id('appr-all'); f.down(chip); f.up(chip); box().scrollTop = 0; f.click(chip); send(box(), new Event('scroll'))
    go(150); tap(approve(0)); expect(now()).toEqual(was)
  })
  it('…nor is a scroll of the page\'s heard only a moment after the list was drawn, though he had been scrolling just before he pressed', () => {
    open(); go(1000); scrolled(120); go(1000)
    send(box(), new Event('wheel', { bubbles: true })); scrolled(180); go(60)
    /* (each tap at a place of its own: at one spot the second is refused as the first one's, D4795, and this could not fail) */
    tap(approve(2), t, 60); expect(lines()).toHaveLength(2)
    /* the list is shorter, so the browser brings it down: an iPhone may say so in a later turn */
    go(60); scrolled(60); go(100); const was = now()
    tap(approve(0), t, 180); expect(now()).toEqual(was)
    go(600); tap(approve(0), t, 180); expect(lines()).toHaveLength(1)
  })
  it('moved by something nobody here drew (what is above it grown): the tap decides nothing, whatever put the line there; then it is his', () => {
    open(); go(1000); const was = now()
    shift = 44; go(5000); tap(approve(0)); expect(now()).toEqual(was)
    go(600); tap(approve(0)); expect(lines()).toHaveLength(2)
  })
  it('a finger already down on a line as the list was scrolled from under it decides nothing, however long it is held', () => {
    open(); go(1000); const was = now(), f = finger()
    f.down(approve(0)); go(100); scrolled(60); go(900); f.up(approve(1)); f.click(approve(1)); expect(now()).toEqual(was)
  })
  it('WHAT DID NOT MOVE IS HIS AT ONCE (D262): the lines above the one he decides, tapped one after another', () => {
    open(); go(1000)
    /* (each at its line's own place, 60 apart: tapped at one place they would be second taps, D4795) */
    tap(approve(2), t, 260); go(150); tap(approve(1), t, 200); go(150); tap(approve(0), t, 140); expect(lines()).toHaveLength(0)
  })
  /* (the note lies over the list's foot, so a line that did not move may stand under its Undo: that button takes itself away, and its second tap presses
     nothing at that spot, ApprovalsPage.tsx `came`; anywhere else such a line is his at once) */
  it('the note\'s Undo tapped twice: the second tap, at that spot, decides nothing on a line that did not move; the same line tapped elsewhere at once is his', () => {
    open(); go(1000); tap(approve(2)); go(1000); expect(lines()).toHaveLength(2)
    tap(id('appr-note-undo'), t, 500); expect(lines()).toHaveLength(3); go(150)
    const was = now()
    tap(approve(0), t, 505); expect(now(), 'under the Undo that has gone').toEqual(was)
    tap(approve(0), t, 300); expect(lines(), 'elsewhere').toHaveLength(2)
  })
})

/* THE NOTE GOES BY ITSELF AND UNCOVERS WHAT STOOD UNDER IT (30 Dec 26; pressed on a phone, every time: he reaches for its Undo as its six seconds end, and his finger
   lands a moment after it has gone: the line under it was refused). Nothing moved, but he could not have seen that button, nor aimed at it (D4036) */
describe('the note "Approved … Undo" goes with no press of his', () => {
  const covered = () => {
    open(); go(1000); tap(approve(2)); expect(id('appr-note')).toBeTruthy()
    /* the note lies over the second line's Approve; the first line's stands clear of it */
    const lay = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) {
      if (this.matches('.appr-note')) return new DOMRect(0, 182, 400, 44)
      return this.closest('.appr-line') && this.matches('.appr-ok') ? new DOMRect(300, lay.call(this.closest('.appr-line')!).top + 12, 60, 36) : lay.call(this)
    })
    go(1000); act(() => { window.dispatchEvent(new Event('resize')) }); go(1000)
    act(() => toast('something else', 'ok')); expect(maybe('appr-note'), 'gone').toBeNull()
    /* (by the page's own order: whichever of the lines lies under it) */
    const at = [...document.querySelectorAll<HTMLElement>('.appr-line .appr-ok')], under = at.find(b => { const r = b.getBoundingClientRect(); return r.top < 226 && r.bottom > 182 })!, clear = at.find(b => b.getBoundingClientRect().bottom < 182)!
    return { under, clear }
  }
  it('a tap 0.1 s later on the button it had covered decides nothing; one at 0.7 s is his own', () => {
    const { under } = covered(), was = document.querySelectorAll('.appr-line').length
    go(100); tap(under, t, 204); expect(document.querySelectorAll('.appr-line')).toHaveLength(was)
    go(600); tap(under, t, 204); expect(document.querySelectorAll('.appr-line')).toHaveLength(was - 1)
  })
  it('…and a button that stood clear of it is his at once (D262)', () => {
    const { clear } = covered(), was = document.querySelectorAll('.appr-line').length
    go(100); tap(clear, t, 140); expect(document.querySelectorAll('.appr-line')).toHaveLength(was - 1)
  })
})

/* THE DEVICE'S CLOCK PUT BACK (30 Dec 26; met as a script held the time of day still: no line ever finished waiting). A phone or a PC sets its clock by the network, and the wait
   was counted on that clock alone: put back an hour as the list came, every line refused him for an hour */
it('the time of day put back while a line waits: it is his once it has stood, not an hour later', () => {
  open(); go(100); day0 -= 3_600_000; go(100)
  const was = now(); tap(approve(0)); expect(now(), 'not yet stood').toEqual(was)
  go(500); tap(approve(0)); expect(lines()).toHaveLength(was[2] as number - 1)
})

describe('the slide of the lines a decision moved', () => {
  it('a second decision while they slide: they go on from where they are drawn, not from where they are laid', () => {
    open(); go(1000); let off = 0
    /* the last of his three: 60 up for each of the others decided, and drawn `off` short of its place while it slides */
    const last = lines()[2]!, from: string[] = [], was = HTMLElement.prototype.animate
    vi.stubGlobal('DOMMatrixReadOnly', class { m42: number; constructor(m: string) { this.m42 = Number(m) } })
    const style = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el, p) => (el === last ? { transform: String(off) } as CSSStyleDeclaration : style(el, p)))
    const lay = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) {
      const r = lay.call(this)
      return last.contains(this) ? new DOMRect(r.x, r.y + off, r.width, r.height) : r   // (its buttons with it)
    })
    HTMLElement.prototype.animate = function (this: HTMLElement, k: any) { if (this === last) from.push(k[0].transform); return { playState: 'running', cancel() { off = 0 } } as unknown as Animation }
    try {
      tap(approve(1), t, 200); expect(from).toEqual(['translateY(60px)'])
      off = 40; go(60); tap(approve(0), t, 140); expect(from).toEqual(['translateY(60px)', 'translateY(100px)'])
    } finally { HTMLElement.prototype.animate = was; vi.unstubAllGlobals() }
  })
})

describe('the chip already lit, pressed again, changes nothing in the list', () => {
  it('a PC\'s list stays where he had scrolled it, and the line under his finger is still his own (D4798)', () => {
    open(); go(1000); send(box(), new Event('wheel', { bubbles: true })); scrolled(120); go(1000)
    tap(id('appr-all'), t, 100); expect(box().scrollTop).toBe(120)
    go(150); const man = lines()[2]!; tap(approve(2)); expect(man.isConnected, 'that very line').toBe(false); expect(lines()).toHaveLength(2)
  })
  it('on a phone a month just emptied keeps its dimmed button (D4091)', () => {
    phone(); open({ march: true }); go(1000)
    tap(approve(0)); expect(lines()).toHaveLength(3); go(1000); expect(id('appr-m-2026-03').classList.contains('dim')).toBe(true)
    tap(id('appr-all'), t, 100); expect(maybe('appr-m-2026-03'), 'All, lit, pressed again').toBeTruthy()
  })
  it('…and it still stops an "Approve all" that is asking (D1420), a PC\'s list left where he had scrolled it', () => {
    open(); go(1000); send(box(), new Event('wheel', { bubbles: true })); scrolled(120); go(1000)
    const all = id('appr-approve-all'); tap(all, t, 500); expect(all.classList.contains('armed')).toBe(true); go(1000)
    tap(id('appr-all'), t, 100); expect([all.classList.contains('armed'), box().scrollTop]).toEqual([false, 120])
    go(150); tap(approve(2)); expect(lines(), 'no line has moved').toHaveLength(2)
  })
})

describe('an Undo by the keys with the calendar of "Pick dates…" up (D4013, D4794)', () => {
  it('its line is outlined and nothing is scrolled under him; once the calendar has closed the line is brought into view', () => {
    open(); go(1000); tap(approve(2)); go(1000); expect(lines()).toHaveLength(2)
    const seen: Element[] = []
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) { seen.push(this) }
    try {
      /* the lines stand out of sight, below the box */
      vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) {
        return this.matches('.appr-line') ? new DOMRect(0, 5000, 400, 60) : new DOMRect(0, 0, 400, this.matches('.appr-scroll') ? 600 : 0)
      })
      tap(id('appr-pick'), t, 100); go(1000); expect(maybe('appr-range')).toBeTruthy()
      act(() => { expect(globalUndo().ok).toBe(true) }); expect(lines()).toHaveLength(3)
      expect(lines()[2]!.classList.contains('lw-ring'), 'outlined').toBe(true); expect(seen, 'nothing scrolled while it is up').toEqual([])
      key(id('appr-pick'), 'Escape'); expect(maybe('appr-range')).toBeNull()
      expect(seen, 'brought into view').toEqual([lines()[2]])
    } finally { delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView }
  })
})

/* WHAT IT WOULD DECIDE (his D4799): an Undo gave Ranger's 18 Mar its 19 Mar back, where the line stood, and a quick Approve approved both days. A line that now asks
   something else has not stood, wherever it lies; one whose neighbour changed asks what it asked */
describe('a line whose request changes where it stands has not stood (D4799)', () => {
  const MORE = '2026-07-29', his = () => recordsAt(HIM, MORE).map((r: any) => `${r.code} ${r.state}`).join(), dates = (i: number) => within(lines()[i]!).getByTestId('appr-dates').textContent
  /* his 28 Jul had a 29 Jul beside it, taken off: an Undo gives it back */
  function shorter() {
    open(); expect(setCell(HIM, MORE, 'LL')).toBe(true); go(1000); act(() => { clearCells([{ personId: HIM, date: MORE }]) }); go(1000)
    act(() => { window.dispatchEvent(new Event('resize')) }); expect(lines()).toHaveLength(3); expect(dates(2)).toMatch(/28 Jul/); expect(dates(2)).not.toMatch(/29/)
  }
  const undone = () => { const was = lines()[2]; act(() => { expect(globalUndo().ok).toBe(true) }); expect(dates(2), 'the premise: both days, on the very line that stood there').toMatch(/28 .*29 Jul/); expect(lines()[2]).toBe(was) }
  it('an Undo gives it a day more: a tap 0.2 s later approves neither day; one at 0.6 s both', () => {
    shorter(); go(1000); undone(); const was = [now(), his()]
    go(200); tap(approve(2), t, 420); expect([now(), his()]).toEqual(was)
    go(400); tap(approve(2), t, 420); expect(lines()).toHaveLength(2); expect(his()).toBe('')
  })
  it('…and the lines whose requests did not change are his at once', () => {
    shorter(); go(1000); undone(); go(100); tap(approve(0), t, 140); expect(lines()).toHaveLength(2)
  })
  it('…a finger down on it before the Undo and lifted long after decides nothing', () => {
    shorter(); go(1000); const f = finger(420), on = approve(2); f.down(on); go(50); undone(); const was = [now(), his()]
    go(900); f.up(on); f.click(on); expect([now(), his()]).toEqual(was)
  })
  it('…nor does Space put down on it before the Undo and let go long after; a press of its own then does', () => {
    shorter(); go(1000); const on = approve(2), first = key(on, ' '); go(50); undone(); const was = [now(), his()]
    go(900); if (first) keyClick(on); expect([now(), his()]).toEqual(was)
    if (key(on, ' ')) keyClick(on); expect(lines()).toHaveLength(2)
  })
  it('its words changed where it stands: the same', () => {
    shorter(); go(1000); const line = lines()[0]!, rec = recordsAt(HIM, TUE)[0] as any
    act(() => { expect(setRequestWords(HIM, TUE, rec.id, { remarks: 'Trip' })).toBe(true) }); expect(lines()[0], 'the very line').toBe(line)
    const was = now(); go(200); tap(approve(0), t, 140); expect(now()).toEqual(was)
    go(400); tap(approve(0), t, 140); expect(lines()).toHaveLength(2)
  })
})

/* A PRESS BELONGS TO THE DECISION IT BEGAN ON (D4799, D4062) */
describe('a press ends on the button it began on, asking what it asked then, or decides nothing', () => {
  it('begun on one line\'s Approve and delivered to another\'s, his own scroll between: nothing', () => {
    open(); go(1000); const was = now(), f = finger()
    f.down(approve(0)); send(box(), new Event('wheel', { bubbles: true })); scrolled(60); go(900); f.up(approve(1)); f.click(approve(1)); expect(now()).toEqual(was)
  })
  it('…nor to the same line\'s Refuse; one begun on the bare line, which a browser gives to the nearest button, is his as before', () => {
    open(); go(1000); const was = now(), f = finger(), no = within(lines()[0]!).getByTestId('appr-refuse')
    f.down(approve(0)); f.up(no); f.click(no); expect(now()).toEqual(was); go(1000)
    const g = finger(); g.down(lines()[0]!); g.up(lines()[0]!); g.click(no); expect(lines()).toHaveLength(2)
  })
  it('Space put down on "Approve all", Enter pressed there, Space let go 0.7 s later: it asks, and approves nothing; a press of its own does', () => {
    open(); go(1000); const all = id('appr-approve-all'), was = now(), space = key(all, ' ')
    go(100); if (key(all, 'Enter')) keyClick(all); expect(all.classList.contains('armed')).toBe(true)
    go(700); if (space) keyClick(all); expect(now()).toEqual(was); expect(all.classList.contains('armed')).toBe(true)
    if (key(all, ' ')) { go(80); keyClick(all) }
    expect(lines()).toHaveLength(0)
  })
})

/* EACH ASKING OF "Approve all" IS A QUESTION OF ITS OWN (31 Dec 26; D4416, D4062): held through Escape, the mouse let go there asked afresh, so one Enter more approved
   everything; and Space held through Escape and a new asking answered the new one */
describe('a press belongs to the question of "Approve all" it began on', () => {
  const all = () => id('appr-approve-all'), asks = () => all().classList.contains('armed'), byKey = (k: string) => { if (key(all(), k)) keyClick(all()) }
  const asking = () => { open(); go(1000); const was = now(); byKey('Enter'); expect(asks()).toBe(true); go(900); return was }
  for (const kind of ['mouse', 'touch']) {
    it(`${kind === 'mouse' ? 'the mouse' : 'a finger'} held on it through Escape and let go there: it asks nothing afresh, and one Enter later only asks`, () => {
      const was = asking(), f = finger(500, kind); f.down(all()); go(100); key(document.body, 'Escape'); expect(asks()).toBe(false)
      go(200); f.up(all()); f.click(all()); expect([asks(), now()], 'let go').toEqual([false, was])
      go(1000); byKey('Enter'); expect([asks(), now()]).toEqual([true, was])
    })
    it('…and through Escape and a new asking: it approves nothing, and the new question stands; a press of its own then approves', () => {
      const was = asking(), f = finger(500, kind); f.down(all()); go(100); key(document.body, 'Escape'); go(100); byKey('Enter'); expect(asks()).toBe(true)
      go(900); f.up(all()); f.click(all()); expect([asks(), now()]).toEqual([true, was])
      byKey('Enter'); expect(lines()).toHaveLength(0)
    })
  }
  it('…let go on what stands there once its words have gone back, a chip or "Pick dates…": nothing', () => {
    const was = asking(), f = finger(500); f.down(all()); go(100); key(document.body, 'Escape'); go(100)
    f.up(id('appr-pick')); f.click(id('appr-pick')); expect([maybe('appr-range'), asks(), now()]).toEqual([null, false, was])
    go(1000); tap(id('appr-pick'), t, 100); expect(maybe('appr-range'), 'a press of its own').toBeTruthy()
  })
  it('Space held on it through Escape: let go, it asks nothing afresh', () => {
    const was = asking(), space = key(all(), ' '); go(100); key(document.body, 'Escape'); go(200); if (space) keyClick(all()); expect([asks(), now()]).toEqual([false, was])
  })
  it('Space held on it through Escape and a new asking, let go 0.8 s later: it approves nothing, and the new question stands; a press of its own then approves', () => {
    const was = asking(), space = key(all(), ' '); go(100); key(document.body, 'Escape'); go(100); byKey('Enter'); expect(asks()).toBe(true)
    go(800); if (space) keyClick(all()); expect([asks(), now()]).toEqual([true, was])
    if (key(all(), ' ')) { go(80); keyClick(all()) }
    expect(lines()).toHaveLength(0)
  })
  it('…nor where the keys changed the list under it and asked again: let go, it approves nothing of the new list', () => {
    const was = asking(), f = finger(500, 'mouse'); f.down(all()); go(100); const july = id('appr-m-2026-07'); if (key(july, 'Enter')) keyClick(july); expect(asks()).toBe(false)
    go(100); byKey('Enter'); expect(asks()).toBe(true); go(900); f.up(all()); f.click(all()); expect([asks(), now()]).toEqual([true, was])
  })
  it('a click whose landing the page never heard is judged as ever: it asks, and the next approves', () => {
    open(); go(1000); const click = () => send(all(), at(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: 200, clientY: 500 }), t))
    click(); expect(asks()).toBe(true); go(1100); click(); expect(lines()).toHaveLength(0)
  })
})

/* A BUTTON THAT MOVES INSIDE ITS LINE (his D4799): a PC's window widened, the lines where they lay, and Approve stood where Refuse had been */
describe('Approve and Refuse are asked where each stands in its line (D4799)', () => {
  it('the window widened till Approve stands where Refuse was: a tap 0.15 s later decides nothing, on any line; one at 0.6 s does', () => {
    open(); go(1000); const was = now()
    wide = 80; resize(); go(150); tap(approve(0)); expect(now()).toEqual(was)
    tap(within(lines()[2]!).getByTestId('appr-refuse'), t, 420); expect(now()).toEqual(was)
    go(450); tap(approve(0)); expect(lines()).toHaveLength(2)
  })
  it('…and seen at the press itself, where nobody said that anything grew', () => {
    open(); go(1000); const was = now()
    wide = 80; go(5000); tap(approve(0)); expect(now()).toEqual(was)
    go(600); tap(approve(0)); expect(lines()).toHaveLength(2)
  })
  it('widened 0.8 px a step, as his PC draws it (125%), each step under the pixel a browser rounds by: it adds up, and the tap after it waits', () => {
    open(); go(1000); const was = now()
    for (const w of [0.8, 1.6, 2.4, 3.2]) { wide = w; resize(); go(200) }
    tap(approve(0)); expect(now()).toEqual(was)
    go(400); tap(approve(0)); expect(lines()).toHaveLength(2)
  })
  it('…so does a line itself moved 0.8 px a step', () => {
    open(); go(1000); const was = now()
    for (const s of [0.8, 1.6, 2.4, 3.2]) { shift = s; resize(); go(200) }
    tap(approve(0)); expect(now()).toEqual(was)
    go(400); tap(approve(0)); expect(lines()).toHaveLength(2)
  })
  it('…but not his own scroll, a fraction of a pixel a step: a line he scrolls to so is his at once', () => {
    open(); go(1000)
    for (let i = 1; i <= 12; i++) { send(box(), new Event('wheel', { bubbles: true })); scrolled(i * 0.8); resize(); go(16) }
    tap(approve(2)); expect(lines()).toHaveLength(2)
  })
  it('THE SLIDE IS NO MOVE OF ITS OWN: a tap 0.1 s into it is ignored and makes no wait longer, so one at 0.65 s decides', () => {
    open(); go(1000); let off = 0
    vi.stubGlobal('DOMMatrixReadOnly', class { m42: number; constructor(m: string) { this.m42 = Number(m) } })
    const style = window.getComputedStyle.bind(window), was = HTMLElement.prototype.animate, lay = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el, p) => (off && el.matches('.appr-line') ? { transform: String(off) } as CSSStyleDeclaration : style(el, p)))
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) { const r = lay.call(this); return this.closest('.appr-line') ? new DOMRect(r.x, r.y + off, r.width, r.height) : r })
    HTMLElement.prototype.animate = function () { return { get playState() { return off ? 'running' : 'finished' }, cancel() { off = 0 } } as unknown as Animation }
    try {
      tap(approve(0)); expect(lines()).toHaveLength(2); const one = now()
      /* (more than 32 px from the first: at one spot it is refused as that one's second, D4795) */
      off = 30; go(100); tap(approve(0), t, 360); expect(now(), 'part of the way').toEqual(one)
      off = 0; go(550); tap(approve(0), t, 360); expect(lines()).toHaveLength(1)
    } finally { HTMLElement.prototype.animate = was; vi.unstubAllGlobals() }
  })
})

/* THE CALENDAR OF "Pick dates…" GONE IS ANOTHER LIST (his D4794, its reading 2; D4799): scrolled to the end of its list, a page comes back by as much as the calendar took,
   and the lines lie just where they lay. (Here they never move at all) */
describe('as the calendar of "Pick dates…" goes, by anything, every line waits, one that lies where it lay too', () => {
  for (const [by, close] of [['Escape', () => key(id('appr-pick'), 'Escape')], ['its own button', () => tap(id('appr-pick'), t, 100)],
    ['a tap on the bare card, off the list', () => tap(document.querySelector('.appr-card')!, t, 90)]] as const) {
    it(`…by ${by}: a tap 0.15 s later decides nothing, one at 0.6 s does`, () => {
      open(); go(1000); tap(id('appr-pick'), t, 100); go(1000); expect(maybe('appr-range')).toBeTruthy()
      close(); expect(maybe('appr-range')).toBeNull(); const was = now()
      go(150); tap(approve(1)); expect(now()).toEqual(was)
      go(450); tap(approve(1)); expect(lines()).toHaveLength(2)
    })
  }
  it('…and "Approve all", asked by the keys while it was up, has forgotten as it goes (D4416): a press 0.15 s after only asks again', () => {
    open(); go(1000); tap(id('appr-pick'), t, 100); go(1000)
    const all = id('appr-approve-all'), was = now(); if (key(all, 'Enter')) keyClick(all)
    expect([all.classList.contains('armed'), !!maybe('appr-range')], 'it asks, the calendar up').toEqual([true, true]); go(1000)
    key(document.body, 'Escape'); expect([maybe('appr-range'), all.classList.contains('armed')], 'the calendar gone, nothing asked').toEqual([null, false])
    go(150); tap(all, t, 500); expect(all.classList.contains('armed')).toBe(true); expect(now()).toEqual(was)
  })
})

/* (no press of his leaves "Approve all" asking as the calendar goes, since D4416; were it to, it has not stood either: asked of the lines' guard by itself) */
const ALL = { kind: 'all' }, nothing = () => {}
function Asking({ picking, hit }: { picking: boolean; hit: () => void }) {
  const page = useRef<HTMLElement>(null)
  useListMotion(page, true, 'p', ALL, picking, nothing)
  return <section ref={page} className="appr-page"><button className="appr-all armed" data-testid="asking" data-what="1" onClick={hit}>Approve 3</button></section>
}
it('"Approve all" still asking as the calendar goes ignores a tap 0.15 s later; one at 0.6 s is his', () => {
  const hit = vi.fn(), page = render(<Asking picking hit={hit} />); go(1000); tap(id('asking')); expect(hit).toHaveBeenCalledTimes(1); go(1000)
  page.rerender(<Asking picking={false} hit={hit} />); go(150); tap(id('asking')); expect(hit).toHaveBeenCalledTimes(1)
  go(450); tap(id('asking')); expect(hit).toHaveBeenCalledTimes(2)
})

/* "Approve all" FORGETS ITS FIRST TAP AT ANY PRESS ELSEWHERE (his D4416, that one button; D4799): asked, the calendar opened and closed, and one more tap approved everything */
describe('"Approve all" asking stops asking at a press anywhere else', () => {
  const all = () => id('appr-approve-all'), asks = () => all().classList.contains('armed')
  const asked = () => { open(); go(1000); tap(all(), t, 500); expect(asks()).toBe(true); go(1000); return now() }
  const grey = () => { const b = document.createElement('button'); b.disabled = true; document.body.append(b); return b }
  const card = () => document.querySelector('.appr-card')!
  const ELSEWHERE: [string, () => void][] = [
    ['"Pick dates…"', () => tap(id('appr-pick'), t, 100)],
    ['the chip already lit', () => tap(id('appr-all'), t, 100)],
    ['the bare card', () => tap(card(), t, 90)],
    ['the page beside it', () => tap(document.body, t, 40)],
    ['a line, on no button', () => tap(lines()[1]!, t, 200)],
    ['Approve on a line that ignores him, for it has just moved', () => { shift = 44; tap(approve(0)) }],
    ['a button by a key', () => { const b = id('appr-pick'); if (key(b, 'Enter')) keyClick(b) }],
    ['Escape', () => key(document.body, 'Escape')],
    ['a greyed button, which makes no click', () => { const b = grey(), f = finger(40); f.down(b); f.up(b); b.remove() }],
  ]
  for (const [what, press] of ELSEWHERE) it(`${what}: it asks no more, and one tap on it later only asks again`, () => {
    const was = asked(); press(); expect(asks()).toBe(false)
    go(1000); tap(all(), t, 500); expect([asks(), now()]).toEqual([true, was])
  })
  it('a scroll, a touch the browser took for one, a press only landed, Tab and a held key\'s repeat are no such press: it still asks, and a second tap approves', () => {
    asked()
    send(box(), new Event('wheel', { bubbles: true })); scrolled(60); expect(asks()).toBe(true)
    const f = finger(); f.down(card()); expect(asks(), 'landed').toBe(true); f.taken(card()); f.gone(card()); expect(asks()).toBe(true)
    key(document.body, 'Tab'); key(document.body, 'Escape', { repeat: true }); expect(asks()).toBe(true)
    go(1000); tap(all(), t, 500); expect(lines()).toHaveLength(0)
  })
  /* A KEY THE GUARD REFUSES MAKES NO CLICK, and the question was taken back only at a click (31 Dec 26, two readers): Enter on a waiting line's dates, and one Enter on
     "Approve all" later approved everything */
  const dates = () => within(lines()[0]!).getByTestId('appr-dates')
  for (const k of ['Enter', ' ']) it(`${k === ' ' ? 'Space' : k} on a line's dates that ignore it, for the line has not stood: it asks no more, and one press on it later only asks again`, () => {
    open(); go(100); const was = now(); tap(all(), t, 500); expect(asks()).toBe(true); go(100)
    expect(key(dates(), k), 'the premise: refused, so the browser makes no click of it').toBe(false); expect([asks(), apprMode()]).toEqual([false, 'page'])
    go(1000); if (key(all(), k)) keyClick(all()); expect([asks(), now()]).toEqual([true, was])
  })
  it('…nor does it ask after a key on the line\'s Approve or Refuse, which ignores it', () => {
    open(); go(1000); const was = now()
    const on: [string, () => HTMLElement][] = [['Approve', () => approve(0)], ['Refuse', () => within(lines()[0]!).getByTestId('appr-refuse')]]
    for (const [what, button] of on) for (const k of ['Enter', ' ']) { shift += 44; tap(all(), t, 500); expect(asks()).toBe(true); expect(key(button(), k), what).toBe(false); expect(asks(), what).toBe(false); go(1000) }
    expect(now()).toEqual(was)
  })
  it('…but Tab, a held key\'s repeat on those dates and a second press on "Approve all" itself made too soon take nothing back: it still asks, and the next press approves', () => {
    open(); go(100); tap(all(), t, 500); go(100)
    key(document.body, 'Tab'); for (const k of ['Enter', ' ']) for (const on of [dates(), approve(0)]) expect(key(on, k, { repeat: true }), 'refused').toBe(false)
    expect(asks()).toBe(true); expect(key(all(), 'Enter'), 'too soon').toBe(false); expect(asks()).toBe(true)
    go(1000); if (key(all(), 'Enter')) keyClick(all()); expect(lines()).toHaveLength(0)
  })
  it('asked by the keys with the calendar up it goes on asking, the calendar too', () => {
    open(); go(1000); tap(id('appr-pick'), t, 100); go(1000); if (key(all(), 'Enter')) keyClick(all()); go(1000)
    expect([asks(), !!maybe('appr-range')]).toEqual([true, true])
    if (key(all(), 'Enter')) keyClick(all()); expect(lines()).toHaveLength(0)
  })
})

/* A SECOND TAP WHERE THE FIRST PRESSED SOMETHING ELSE DECIDES NOTHING (his D4795: any window closed over Approvals; D4799). No list of windows: each here is a thing the
   page knows nothing of, that stood over a line and goes at its press. Lines 60 apart from 120, so the first line's Approve is at 140 */
describe('a second tap where the first pressed something else decides nothing', () => {
  const over: HTMLElement[] = []
  afterEach(() => { for (const o of over.splice(0)) o.remove(); Reflect.deleteProperty(document, 'elementFromPoint') })
  /* something over the page that goes at its click, whose work may take `ms` */
  const something = (ms = 0, stops = false) => {
    const b = document.createElement('button'); document.body.append(b); over.push(b)
    b.addEventListener('click', e => { t += ms; vi.setSystemTime(day0 + t); b.remove(); if (stops) e.stopPropagation() }); return b
  }
  const mouse = (el: Element, y: number, detail: number) => {
    const init = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: 200, clientY: y, pointerId: 1, pointerType: 'mouse' }
    send(el, at(new PointerEvent('pointerdown', init), t)); send(el, at(new PointerEvent('pointerup', init), t)); send(el, at(new PointerEvent('click', { ...init, detail }), t))
  }
  it('0.2 s later at that spot: ignored; and an ignored tap starts no wait, so one 0.65 s after the first decides', () => {
    open(); go(1000); const was = now(); tap(something(), t, 140)
    go(200); tap(approve(0), t, 145); expect(now()).toEqual(was)
    go(450); tap(approve(0), t, 145); expect(lines()).toHaveLength(2)
  })
  it('…three taps on a ✕: closed, ignored, and the third at 0.45 s decides nothing either; each earlier tap is asked, not the newest alone', () => {
    open(); go(1000); const was = now(); tap(something(), t, 140)
    go(200); tap(approve(0), t, 140); go(250); tap(approve(0), t, 140); expect(now()).toEqual(was)
    go(200); tap(approve(0), t, 140); expect(lines()).toHaveLength(2)
  })
  it('two things closed one after the other at one spot: the third tap decides nothing', () => {
    open(); go(1000); const was = now(); tap(something(), t, 140); go(200); tap(something(), t, 140)
    go(450); tap(approve(0), t, 140); expect(now()).toEqual(was)
  })
  it('…nor where the second stood elsewhere: the tap back at the first one\'s spot is asked of the first, not of the newest alone', () => {
    open(); go(1000); const was = now(); tap(something(), t, 140); go(200); tap(something(), t, 500); go(200); tap(approve(0), t, 140); expect(now()).toEqual(was)
    go(250); tap(approve(0), t, 140); expect(lines()).toHaveLength(2)
  })
  it('the page busy 1.1 s with the first: a tap made while it was, and one 0.4 s after it had done, decide nothing', () => {
    open(); go(1000); const was = now(), first = t; tap(something(1100), t, 140); expect(t - first).toBe(1100)
    tap(approve(0), first + 900, 140); expect(now()).toEqual(was)
    go(400); tap(approve(0), t, 140); expect(now()).toEqual(was)
    go(250); tap(approve(0), t, 140); expect(lines()).toHaveLength(2)
  })
  it('its click stopped on its way by what it closed: it did something all the same', () => {
    open(); go(1000); const was = now(); tap(something(0, true), t, 140)
    go(200); tap(approve(0), t, 140); expect(now()).toEqual(was)
  })
  it('a mouse\'s double click there decides nothing; its single click is his at once', () => {
    open(); go(1000); const was = now(); mouse(something(), 140, 1); go(200); mouse(approve(0), 140, 2); expect(now()).toEqual(was)
    go(1000); mouse(something(), 140, 1); go(200); mouse(approve(0), 140, 1); expect(lines()).toHaveLength(2)
  })
  /* WHICH KEY PARTS TWO TAPS, AND WHEN (31 Dec 26, two readers; his D4795 as D4890's reading 5 puts it): the last key was read as the second tap's click was heard, whatever key it
     was, so Shift pressed with the second finger already down let that tap refuse the leave beneath the side menu */
  for (const k of ['Enter', ' ', 'Escape']) it(`${k === ' ' ? 'Space' : k} pressed between the two, the first finger lifted: the tap after it is his at once, the first one's click heard late too`, () => {
    open(); go(1000); tap(something(), t, 140); go(100); key(document.body, k); go(50); tap(approve(0), t, 140); expect(lines()).toHaveLength(2); go(2000)
    const b = something(), f = finger(140), s = finger(140); f.down(b); go(50); f.up(b); go(50); key(document.body, k); go(50); s.down(approve(0)); go(50); s.up(approve(0)); f.click(b); s.click(approve(0))
    expect(lines()).toHaveLength(1)
  })
  for (const k of ['Shift', 'Control', 'Alt', 'a', 'Tab', 'ArrowDown']) it(`${k} between the two does not: the second decides nothing`, () => {
    open(); go(1000); const was = now(); tap(something(), t, 140); go(100); key(document.body, k); go(50); tap(approve(0), t, 140); expect(now()).toEqual(was)
    go(600); tap(approve(0), t, 140); expect(lines(), 'later it is his').toHaveLength(2)
  })
  it('Shift pressed before, between and during the two taps, all three: the second decides nothing', () => {
    open(); go(1000); const was = now(), on = approve(0); key(document.body, 'Shift'); go(30); tap(something(), t, 140); go(100); key(document.body, 'Shift'); go(50)
    const f = finger(140); f.down(on); go(30); key(document.body, 'Shift'); go(60); f.up(on); f.click(on); expect(now()).toEqual(was)
  })
  it('a mouse\'s double click there: Shift between its two presses frees nothing, Enter does', () => {
    open(); go(1000); const was = now(); mouse(something(), 140, 1); go(80); key(document.body, 'Shift'); go(80); mouse(approve(0), 140, 2); expect(now()).toEqual(was)
    go(1000); mouse(something(), 140, 1); go(80); key(document.body, 'Enter'); go(80); mouse(approve(0), 140, 2); expect(lines()).toHaveLength(2)
  })
  for (const k of ['Shift', 'Enter', ' ', 'Escape']) it(`${k === ' ' ? 'Space' : k} once the second finger is down changes nothing: that tap decides nothing`, () => {
    open(); go(1000); const was = now(); tap(something(), t, 140); go(200)
    const f = finger(140), on = approve(0); f.down(on); go(40); key(document.body, k); go(60); f.up(on); f.click(on); expect(now()).toEqual(was)
  })
  for (const k of ['Enter', ' ', 'Escape']) it(`${k === ' ' ? 'Space' : k} while the FIRST finger is still down parts nothing, nor does one from before it: the second tap decides nothing`, () => {
    open(); go(1000); const was = now(), b = something(), f = finger(140); key(document.body, k); go(20); f.down(b); go(30); key(document.body, k); go(30); f.up(b); f.click(b)
    go(150); tap(approve(0), t, 140); expect(now()).toEqual(was)
  })
  it('Escape pressed between the two: the tap after it is his at once; its repeat, held down, is no press', () => {
    open(); go(1000); tap(something(), t, 140); go(100); key(document.body, 'Escape'); go(50); tap(approve(0), t, 140); expect(lines()).toHaveLength(2)
    /* (a held key's repeat is no press) */
    go(1000); const was = now(); tap(something(), t, 140); go(100); key(document.body, 'Escape', { repeat: true }); go(50); tap(approve(0), t, 140); expect(now()).toEqual(was)
  })
  it('elsewhere, 40 px away, a tap is his at once (D262, D4797)', () => {
    open(); go(1000); tap(something(), t, 100); go(150); tap(approve(0), t, 140); expect(lines()).toHaveLength(2)
  })
  it('…but anywhere on the small button he had pressed is that spot; a wide one\'s far end is not (D4797)', () => {
    for (const [wide, left] of [[false, 3], [true, 2]] as const) {
      if (!lines().length) { open(); go(1000) }
      const b = something(), r = new DOMRect(180, 96, wide ? 300 : 44, 44); b.getBoundingClientRect = () => r
      document.elementFromPoint = (x, y) => (b.isConnected && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom ? b : document.body)
      tap(b, t, 100); go(150); tap(approve(0), t, 137); expect(lines(), wide ? 'wide' : 'small').toHaveLength(left); go(1000)
    }
  })
  it('NO SUCH TAP: a scroll, a touch that only stopped the page coasting (no click), one a guard refused, a press off a question card. The next one decides', () => {
    open(); go(1000); const b = something(), next = (n: number) => { go(100); tap(approve(0), t, 140); expect(lines()).toHaveLength(n); go(2000) }
    const s = finger(140); s.down(b); s.taken(b); s.gone(b); next(2)
    const c = finger(140); c.down(b); c.up(b); next(1)
    const eat = (e: Event) => { const p = pressOf(e); if (p) ate(p) }; b.addEventListener('pointerdown', eat); mouse(b, 140, 1); expect(b.isConnected, 'the card\'s').toBe(true); next(0)
  })
  it('the same line pressed twice is that line\'s own: Refuse just missed, the bare line tapped, and at once Refuse', () => {
    open(); go(1000); tap(lines()[0]!, t, 140); go(150); tap(within(lines()[0]!).getByTestId('appr-refuse'), t, 140); expect(lines()).toHaveLength(2)
  })
})

/* THE LINE AN UNDO BROUGHT BACK, HOWEVER LONG THE CALENDAR STAYS (D4013, D4794): it was remembered by its outline, which lasts 6 seconds; after them the line stayed out of view */
describe('an Undo by the keys with the calendar up, and the calendar closed later than its outline lasts', () => {
  const seen: Element[] = [], late: (() => void)[] = []
  afterEach(() => { delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView })
  const ringed = () => [...document.querySelectorAll('.appr-line.lw-ring')], undo = () => act(() => { expect(globalUndo().ok).toBe(true) })
  const close = () => { key(id('appr-pick'), 'Escape'); expect(maybe('appr-range')).toBeNull() }
  /* the outline's six seconds, ended by the test: every wait of that length asked for so far */
  const outlineEnds = () => { go(7000); act(() => { for (const f of late.splice(0)) f() }) }
  /* `n` of his three approved, the last first, and the calendar opened over the rest, all of it out of sight */
  function start(n: number) {
    seen.length = 0; late.length = 0; HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) { seen.push(this) }
    const wait = window.setTimeout.bind(window)
    vi.spyOn(window, 'setTimeout').mockImplementation(((f: () => void, ms?: number, ...a: unknown[]) => { if (ms === 6000) { late.push(f); return 0 } return wait(f, ms, ...a) }) as typeof setTimeout)
    open(); go(1000); for (let i = 0; i < n; i++) { tap(approve(lines().length - 1), t, 300 - 60 * i); go(1000) }
    expect(lines()).toHaveLength(3 - n)
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) { return this.matches('.appr-line') ? new DOMRect(0, 5000, 400, 60) : new DOMRect(0, 0, 400, this.matches('.appr-scroll') ? 600 : 0) })
    tap(id('appr-pick'), t, 100); go(1000)
  }
  it('its line is outlined afresh and brought into view', () => {
    start(1); undo(); outlineEnds(); expect([ringed().length, seen.length], 'the calendar still up').toEqual([0, 0])
    close(); expect([ringed(), seen]).toEqual([[lines()[2]], [lines()[2]]])
  })
  /* CLOSED BEFORE THAT, the class was on the line already, and a stylesheet's animation does not start over for it: the outline was gone 0.4 s after (31 Dec 26; D4013) */
  it('closed while it still wears its outline: the outline\'s own six seconds begin again, on that very row, and nothing else of the row\'s does', () => {
    start(1); undo(); go(5700); const row = lines()[2]!; expect(ringed()).toEqual([row])
    const ring = { animationName: 'lwring', currentTime: 5700 }, slide = { currentTime: 120 }; row.getAnimations = () => [slide, ring] as unknown as Animation[]
    close(); expect([ring.currentTime, slide.currentTime]).toEqual([0, 120]); expect([ringed(), lines()[2]]).toEqual([[row], row])
  })
  it('…nor is one begun again on a line with no such Undo, nor for a reader who asked for less motion, whose outline is steady', () => {
    start(1); undo(); go(3000); const other = { animationName: 'lwring', currentTime: 100 }; lines()[0]!.getAnimations = () => [other] as unknown as Animation[]; lines()[2]!.getAnimations = () => []
    close(); expect(other.currentTime).toBe(100); expect(ringed()).toEqual([lines()[2]])
  })
  it('…found by the request itself, though its line holds a day more by then', () => {
    start(1); undo(); act(() => { expect(setCell(HIM, '2026-07-29', 'LL')).toBe(true) }); outlineEnds()
    close(); expect(within(lines()[2]!).getByTestId('appr-dates').textContent).toMatch(/28 .*29 Jul/); expect([ringed(), seen]).toEqual([[lines()[2]], [lines()[2]]])
  })
  it('…not where it waits no more: the Redo approved it again', () => {
    start(1); undo(); outlineEnds(); act(() => { expect(globalRedo().ok).toBe(true) }); outlineEnds()
    close(); expect([lines().length, ringed(), seen]).toEqual([2, [], []])
  })
  it('…a second Undo\'s line takes its place', () => {
    start(2); undo(); undo(); expect(lines()).toHaveLength(3); outlineEnds()
    close(); expect([ringed(), seen]).toEqual([[lines()[2]], [lines()[2]]])
  })
  it('…and so does another choice of dates: that very day picked as the first, its line shown, nothing is brought anywhere', () => {
    start(1); undo(); outlineEnds()
    for (let i = 0; i < 12 && !maybe('appr-range-day-' + NEXT); i++) act(() => id('appr-range-next').click())
    act(() => id('appr-range-day-' + NEXT).click()); expect([lines().length, !!maybe('appr-range')], 'the premise: his line, the calendar up').toEqual([1, true])
    close(); expect([ringed(), seen]).toEqual([[], []])
  })
})

/* ONE BY ONE, QUICKLY (his D4891, 31 Dec 26: "some admin rather click 1 by 1 fast"). A line that slides UP after one line's Approve or Refuse waits 0.35 s from tap to tap, not
   0.6 s from its drawing. Every tap here falls at one spot, the first line's (y 140), as a thumb that stays where it is; it is on the glass for `held` ms, and the page takes
   `work` ms over each decision: counted from the drawing, those two came on top, and every second tap of a quick run was lost */
describe('one by one: after one line\'s Approve or Refuse the lines that move up wait 0.35 s from tap to tap, and nothing else waits less than before', () => {
  let work = 0, off = () => {}
  beforeEach(() => { work = 0; off = onCommit(() => { t += work; vi.setSystemTime(day0 + t) }) })
  afterEach(() => off())
  type By = 'a finger' | 'a pen' | 'a mouse' | 'Enter' | 'Space'
  /* one press begun now, lifted `held` later, its click with it; `n`: which click of a mouse's quick run it is */
  function press(el: () => HTMLElement, { by = 'a finger' as By, held = 0, n = 1, y = 140 } = {}) {
    const began = t, b = el()
    if (by === 'Enter') { if (key(b, 'Enter')) keyClick(b) }
    else if (by === 'Space') { const went = key(b, ' '); go(held); if (went) keyClick(b) }
    else {
      const init = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: 200, clientY: y, pointerId: by === 'a mouse' ? 1 : ++fingers, pointerType: by === 'a mouse' ? 'mouse' : by === 'a pen' ? 'pen' : 'touch' }
      send(b, at(new PointerEvent('pointerdown', init), t)); go(held); send(b, at(new PointerEvent('pointerup', init), t)); send(b, at(new PointerEvent('click', { ...init, detail: by === 'a mouse' ? n : 1 }), t))
    }
    return { next: (ms: number) => go(began + ms - t) }
  }
  const on = (what: 'approve' | 'refuse', i = 0) => within(lines()[i]!).getByTestId('appr-' + what)
  const top = (what: 'approve' | 'refuse') => () => on(what)
  /* where his line `i` is laid, and where it is drawn, a slide apart. (Other men's lines stand above his in this world: his first is not at 120) */
  const laidAt = (i = 0) => 120 + 60 * [...document.querySelectorAll('.appr-line')].indexOf(lines()[i]!) - box().scrollTop
  const drawnAt = (i = 0) => lines()[i]!.getBoundingClientRect().top
  for (const what of ['approve', 'refuse'] as const) {
    it.each(['a finger', 'a pen', 'a mouse', 'Enter', 'Space'] as const)(`four, begun 0.4 s apart, by %s: "${what}" decides all four`, by => {
      open({ march: true }); go(1000); const had = steps(); work = 40
      if (by === 'Enter' || by === 'Space') on(what).focus()
      for (let n = 1; n <= 4; n++) {
        if (by === 'Enter' || by === 'Space') expect(document.activeElement).toBe(on(what))
        const p = press(top(what), { by, held: 90, n }); expect(lines(), 'tap ' + n).toHaveLength(4 - n); p.next(400)
      }
      expect(steps()).toBe(had + 4); expect(states().filter(s => /refused/.test(s)), 'which way').toHaveLength(what === 'refuse' ? 4 : 0); expect(states().filter(s => /pending/.test(s))).toEqual([])
    })
  }
  it.each([[200, 3], [349, 3], [350, 2]])('a second tap begun %i ms after the first leaves %i: a double tap decides one', (ms, left) => {
    open({ march: true }); go(1000); press(top('refuse'), { held: 90 }).next(ms); press(top('refuse'), { held: 90 }); expect(lines()).toHaveLength(left)
  })
  it('the same for a mouse\'s double click: 0.3 s decides one, 0.36 s two', () => {
    open({ march: true }); go(1000); press(top('approve'), { by: 'a mouse', held: 60 }).next(300); press(top('approve'), { by: 'a mouse', held: 60, n: 2 }); expect(lines()).toHaveLength(3)
    go(1500); press(top('approve'), { by: 'a mouse', held: 60 }).next(360); press(top('approve'), { by: 'a mouse', held: 60, n: 2 }); expect(lines()).toHaveLength(1)
  })
  it.each([['held 0.3 s, then one 0.1 s after its lift', 300, 0, 400, 3], ['held 0.3 s, then one 0.2 s after its lift', 300, 0, 500, 2], ['the page busy 0.5 s with it, then one 0.1 s after', 50, 500, 650, 3]] as const)(
    'never before the slide is over: a first tap %s', (_, held, busy, next, left) => {
      open({ march: true }); go(1000); work = busy; const p = press(top('approve'), { held }); work = 0; p.next(next); press(top('approve')); expect(lines()).toHaveLength(left)
    })
  it('an ignored tap makes no wait longer: taps every 0.2 s decide every second one', () => {
    open({ march: true }); go(1000); for (let n = 0; n < 5; n++) press(top('approve'), { held: 50 }).next(200)
    expect(lines()).toHaveLength(1)
  })
  it('a tap put down at 0.3 s and lifted at 0.5 s decides nothing: judged by when it began', () => {
    open(); go(1000); press(top('approve')).next(300); press(top('approve'), { held: 200 }); expect(lines()).toHaveLength(2)
  })
  it('a mix, 0.4 s apart: Approve, Refuse, Refuse, Approve, each its own way, and the note\'s Undo takes back the last alone', () => {
    open({ march: true }); go(1000); work = 40
    for (const what of ['approve', 'refuse', 'refuse', 'approve'] as const) press(top(what), { held: 90 }).next(400)
    const way = states().map(s => /refused/.test(s) ? 'refused' : /pending/.test(s) ? 'pending' : 'approved'); expect(way).toEqual(['approved', 'refused', 'refused', 'approved'])
    go(1000); tap(id('appr-note-undo'), t, 500); expect(lines()).toHaveLength(1); expect(states()[3]).toMatch(/pending/); expect(states()[2]).toMatch(/refused/)
  })
  it.each([[349, 'page'], [350, 'bar']])('the dates of a line slid up, tapped at %i ms: the %s', (ms, mode) => {
    open(); go(1000); press(top('approve')).next(ms); press(() => within(lines()[0]!).getByTestId('appr-dates')); expect(apprMode()).toBe(mode)
  })
  it.each(['a finger', 'a mouse', 'Enter', 'Space'] as const)('the page slow to measure the new list, 0.07 s: a run 0.4 s apart by %s loses none, for the wait is one time and is not begun again at each line', by => {
    open(); go(1000); work = 20; if (by === 'Enter' || by === 'Space') on('approve').focus()
    const lay = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!; let slow = false, seen = 0
    off(); off = onCommit(() => { go(work); slow = true; seen = 0 })
    /* (the time goes by between one line and the next: each line's place is asked for, then its two buttons') */
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) { if (slow && this.matches('.appr-ok') && ++seen === 1) { slow = false; go(70) } return lay.call(this) })
    /* (a finger or a mouse on the SECOND line: the first stays, and the time goes by over its button, before the line come up is reached. By the keys the first: their button is asked last) */
    const i = by === 'Enter' || by === 'Space' ? 0 : 1, y = 140 + 60 * i, there = () => on('approve', i)
    const p = press(there, { by, held: 60, y }); expect(lines()).toHaveLength(2); p.next(400); press(there, { by, held: 60, n: 2, y }); expect(lines()).toHaveLength(1)
  })
  /* WHAT STILL WAITS 0.6 s */
  it('a button that moves INSIDE its line as the line slides up, a PC\'s scroll bar gone: Approve where Refuse stood decides nothing at 0.4 s, and at 0.65 s it does', () => {
    open(); go(1000); off(); off = onCommit(() => { wide = 17 })
    press(top('refuse')).next(400); expect(lines()).toHaveLength(2); press(top('approve')); expect(lines()).toHaveLength(2)
    go(250); press(top('approve')); expect(lines()).toHaveLength(1)
  })
  it.each(['a finger', 'a mouse'] as const)('a line carried SIDEWAYS as it slides up, a narrow PC\'s list scrolled to its right end and its scroll bar gone, by %s: Approve where Refuse stood decides nothing at 0.45 s, and at 0.65 s it does', by => {
    open(); go(1000); send(box(), new Event('wheel', { bubbles: true })); box().scrollLeft = 17; send(box(), new Event('scroll')); go(1000)
    off(); off = onCommit(() => { box().scrollLeft = 0 })
    press(top('refuse'), { by }).next(450); expect(lines()).toHaveLength(2); press(top('approve'), { by }); expect(lines()).toHaveLength(2)
    go(200); press(top('approve'), { by }); expect(lines()).toHaveLength(1)
  })
  it('…and the other way about, carried LEFT as it slides up: Refuse where Approve stood decides nothing at 0.45 s, and at 0.65 s it does', () => {
    open(); go(1000); send(box(), new Event('wheel', { bubbles: true })); box().scrollLeft = 17; send(box(), new Event('scroll')); go(1000)
    off(); off = onCommit(() => { box().scrollLeft = 34 })
    press(top('approve')).next(450); expect(lines()).toHaveLength(2); press(top('refuse')); expect(lines()).toHaveLength(2)
    go(200); press(top('refuse')); expect(lines()).toHaveLength(1)
  })
  it.each([0, 17, 250])('a list he has scrolled %i px sideways, and that stays so: four begun 0.4 s apart decide all four', px => {
    open({ march: true }); go(1000); send(box(), new Event('wheel', { bubbles: true })); box().scrollLeft = px; send(box(), new Event('scroll')); go(1000); work = 40
    for (let n = 1; n <= 4; n++) { const p = press(top('refuse'), { held: 90 }); expect(lines(), 'tap ' + n).toHaveLength(4 - n); p.next(400) }
  })
  it('a line carried sideways once, the scroll bar gone with the first: that one waits 0.6 s, and the run goes on at 0.4 s after it', () => {
    open({ march: true }); go(1000); send(box(), new Event('wheel', { bubbles: true })); box().scrollLeft = 17; send(box(), new Event('scroll')); go(1000)
    off(); off = onCommit(() => { box().scrollLeft = 0 })
    press(top('refuse')).next(650); press(top('refuse')).next(400); expect(lines()).toHaveLength(2)
    press(top('refuse')).next(400); press(top('refuse')); expect(lines()).toHaveLength(0)
  })
  it.each(['Enter', 'Space'] as const)('the second-last decided at the very foot by %s: the last stays where it is and the keys come to it; at 0.4 s nothing, at 0.65 s it is decided', by => {
    open(); go(1000); send(box(), new Event('wheel', { bubbles: true })); scrolled(60); go(1000); on('approve', 1).focus(); const y = lines()[2]!.getBoundingClientRect().top
    off(); off = onCommit(() => { box().scrollTop = 0 })
    press(() => on('approve', 1), { by }).next(400); expect([lines()[1]!.getBoundingClientRect().top, document.activeElement], 'the premise').toEqual([y, on('approve', 1)])
    press(() => on('approve', 1), { by }); expect(lines()).toHaveLength(2)
    go(250); press(() => on('approve', 1), { by }); expect(lines()).toHaveLength(1)
  })
  /* a slide as a browser runs it: asked for now, begun `late` after, 0.2 s long, and the line drawn short of its place until it is over */
  function slidesLate(late: number) {
    const animate = HTMLElement.prototype.animate, style = window.getComputedStyle.bind(window), ends = new Map<Element, number>(), left = (el: Element) => Math.max(0, Math.min(1, ((ends.get(el) ?? 0) - t) / 200))
    vi.stubGlobal('DOMMatrixReadOnly', class { m42: number; constructor(m: string) { this.m42 = Number(m) } })
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el, p) => (left(el) ? { transform: String(60 * left(el)) } as CSSStyleDeclaration : style(el, p)))
    const lay = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) { const r = lay.call(this), row = this.closest('.appr-line'); return row && left(row) ? new DOMRect(r.x, r.y + 60 * left(row), r.width, r.height) : r })
    HTMLElement.prototype.animate = function (this: HTMLElement) {
      const el = this, began = t + late, end = began + 200; let gone = false; ends.set(el, end)   // (`gone`: cancelled, it says nothing more of itself, as in a browser)
      return { get playState() { return gone || ends.get(el) !== end ? 'idle' : t < end ? 'running' : 'finished' }, get pending() { return !gone && t < began }, get startTime() { return gone || t < began ? null : 100_000 + began }, get currentTime() { return Math.max(0, Math.min(200, t - began)) },
        effect: { getComputedTiming: () => ({ endTime: 200, duration: 200 }) }, cancel() { gone = true; if (ends.get(el) === end) ends.delete(el) } } as unknown as Animation
    }
    return () => { HTMLElement.prototype.animate = animate; vi.unstubAllGlobals() }
  }
  it.each(['a finger', 'a mouse', 'Enter', 'Space'] as const)('the browser starts late, 0.35 s after, to slide the lines: by %s nothing at 0.45 s, the line still moving, and at 0.6 s, it at rest, it is decided', by => {
    open(); go(1000); if (by === 'Enter' || by === 'Space') on('approve').focus(); const back = slidesLate(350)
    try {
      press(top('approve'), { by }).next(450); expect(drawnAt(), 'the premise: moving').toBeGreaterThan(laidAt())
      press(top('approve'), { by }); expect(lines(), 'moving').toHaveLength(2)
      go(150); expect(drawnAt(), 'the premise: at rest').toBe(laidAt()); press(top('approve'), { by }); expect(lines(), 'at rest').toHaveLength(1)
    } finally { back() }
  })
  it('…a press begun while it still moves and lifted once it is at rest decides nothing', () => {
    open(); go(1000); const back = slidesLate(350)
    try { press(top('approve')).next(450); press(top('approve'), { held: 200 }); expect(lines()).toHaveLength(2) } finally { back() }
  })
  it('…and a slide begun at once costs a run nothing: four begun 0.4 s apart decide all four', () => {
    open({ march: true }); go(1000); const back = slidesLate(16); work = 40
    try { for (let n = 1; n <= 4; n++) { const p = press(top('approve'), { held: 90 }); expect(lines(), 'tap ' + n).toHaveLength(4 - n); p.next(400) } } finally { back() }
  })
  it('a blocked Approve pressed again while a line slides starts its slide afresh: that line waits until it is over', () => {
    const door = absenceDoor()!, animate = HTMLElement.prototype.animate, style = window.getComputedStyle.bind(window)
    setAbsenceDoor({ ...door, approveWhy: q => q.date === TUE ? 'Held' : null }); let drawn = 0; const slides: number[] = []
    vi.stubGlobal('DOMMatrixReadOnly', class { m42: number; constructor(m: string) { this.m42 = Number(m) } })
    try {
      open(); go(1000); press(top('approve')); expect(lines()).toHaveLength(3); go(1000); const last = lines()[2]!
      vi.spyOn(window, 'getComputedStyle').mockImplementation((el, p) => (el === last ? { transform: String(drawn) } as CSSStyleDeclaration : style(el, p)))
      const lay = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!
      vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) { const r = lay.call(this); return last.contains(this) ? new DOMRect(r.x, r.y + drawn, r.width, r.height) : r })
      HTMLElement.prototype.animate = function (this: HTMLElement) { if (this === last) slides.push(t); return { playState: 'running', cancel() { drawn = 0 } } as unknown as Animation }
      const began = t, p = press(() => on('approve', 1), { held: 200, y: 200 }); expect(lines()).toHaveLength(2); p.next(280)
      drawn = 25; press(top('approve'), { held: 20 }); expect(slides.map(s => s - began), 'the premise: slid afresh at 0.3 s').toEqual([200, 300])
      p.next(460); drawn = 3; press(() => on('approve', 1), { y: 200 }); expect(lines(), 'still sliding').toHaveLength(2)
      p.next(560); drawn = 0; press(() => on('approve', 1), { y: 200 }); expect(lines(), 'at rest').toHaveLength(1)
    } finally { HTMLElement.prototype.animate = animate; vi.unstubAllGlobals(); setAbsenceDoor(door) }
  })
  it('at the foot of the list the line come DOWN under the finger is one he had passed over: at 0.45 s nothing, at 0.65 s his', () => {
    open(); go(1000); send(box(), new Event('wheel', { bubbles: true })); scrolled(60); go(1000); const last = () => on('approve', lines().length - 1)
    off(); off = onCommit(() => { box().scrollTop = 0 })
    press(last, { y: 200 }).next(450); expect(lines()).toHaveLength(2); press(last, { y: 200 }); expect(lines()).toHaveLength(2)
    go(200); press(last, { y: 200 }); expect(lines()).toHaveLength(1)
  })
  it('…nor by Enter, the keys gone back one', () => {
    open(); go(1000); on('approve', 2).focus(); press(() => on('approve', 2), { by: 'Enter' }).next(450); expect(document.activeElement).toBe(on('approve', 1))
    press(() => on('approve', 1), { by: 'Enter' }); expect(lines()).toHaveLength(2)
    go(200); press(() => on('approve', 1), { by: 'Enter' }); expect(lines()).toHaveLength(1)
  })
  it('a month just picked: 0.4 s later its lines decide nothing', () => {
    open({ march: true }); go(1000); tap(id('appr-m-2026-07'), t, 40); expect(lines()).toHaveLength(3); const was = now()
    go(400); tap(on('approve'), t, 140); expect(now()).toEqual(was)
    go(200); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
  })
  it('a line come back by Undo 0.1 s after a decision waits its 0.6 s, and so does the one it pushed down', () => {
    open(); go(1000); tap(on('approve'), t, 140); go(100)
    act(() => { expect(globalUndo().ok).toBe(true) }); expect(lines()).toHaveLength(3); const was = now()
    go(400); tap(on('approve', 0), t, 140); tap(on('approve', 1), t, 200); expect(now()).toEqual(was)
    go(200); tap(on('approve', 0), t, 140); expect(lines()).toHaveLength(2)
  })
  it('a decision cuts no older wait: a line an Undo brought back, slid up by an Approve above it 0.1 s later, still waits its 0.6 s', () => {
    open(); go(1000); tap(on('approve', 1), t, 200); go(1000); act(() => { expect(globalUndo().ok).toBe(true) }); expect(lines()).toHaveLength(3)
    go(100); tap(on('approve', 0), t, 140); expect(lines(), 'the one above had not moved').toHaveLength(2); const was = now()
    go(400); tap(on('approve', 0), t, 140); expect(now()).toEqual(was)
    tap(on('approve', 1), t, 200); expect(now(), 'nor the one the Undo had pushed down').toEqual(was)
    go(150); tap(on('approve', 0), t, 140); expect(lines()).toHaveLength(1)
  })
  it('a line that asks something else since the decision, where it slid to: 0.6 s', () => {
    open(); go(1000); tap(on('approve'), t, 140)
    act(() => { expect(setCell(HIM, '2026-07-24', 'LL')).toBe(true) }); expect(lines()).toHaveLength(2); const was = now()
    go(400); tap(on('approve'), t, 140); expect(now()).toEqual(was)
    go(200); tap(on('approve'), t, 140); expect(lines()).toHaveLength(1)
  })
  it('…and one whose question changes in the very drawing of the decision that brought it up: 0.6 s', () => {
    open(); go(1000); off(); let once = true; off = onCommit(() => { if (once) { once = false; setCell(HIM, '2026-07-24', 'LL') } })
    tap(on('approve'), t, 140); expect(lines()).toHaveLength(2); expect(within(lines()[0]!).getByTestId('appr-dates').textContent, 'the premise').toMatch(/23 .*24 Jul/); const was = now()
    go(400); tap(on('approve'), t, 140); expect(now()).toEqual(was)
    go(200); tap(on('approve'), t, 140); expect(lines()).toHaveLength(1)
  })
  it('a window closed at that spot: the tap there at 0.4 s decides nothing, though a line was decided just before', () => {
    open(); go(1000); tap(on('approve'), t, 140); go(400)
    const b = document.createElement('button'); document.body.append(b); b.addEventListener('click', () => b.remove()); tap(b, t, 140); const was = now()
    go(400); tap(on('approve'), t, 140); expect(now()).toEqual(was)
    go(200); tap(on('approve'), t, 140); expect(lines()).toHaveLength(1)
  })
  it('a line decided by Enter with the calendar up, then another line\'s Approve tapped: the calendar and the note go, and nothing more is decided', () => {
    open(); go(1000); tap(id('appr-pick'), t, 40); go(1000); on('approve').focus(); press(top('approve'), { by: 'Enter' }); expect([lines().length, !!maybe('appr-note'), !!maybe('appr-range')]).toEqual([2, true, true])
    go(1000); tap(on('approve'), t, 140); expect([lines().length, !!maybe('appr-note'), !!maybe('appr-range')]).toEqual([2, false, false])
  })
  it('"Approve all": its second tap at 0.4 s approves nothing, though a line was decided just before', () => {
    open(); go(1000); tap(on('approve'), t, 140); go(400); const all = () => id('appr-approve-all')
    tap(all(), t, 40); expect(all().className).toMatch(/armed/); const was = now()
    go(400); tap(all(), t, 40); expect(now()).toEqual(was)
    go(250); tap(all(), t, 40); expect(lines()).toHaveLength(0)
  })

  /* THE NEARBY CASES (the redesign of 31 Dec 26). BROUGHT UP IS STRAIGHT UP: whatever else carries a line to one side as it rises, by however little */
  const sideways = (px: number) => { send(box(), new Event('wheel', { bubbles: true })); box().scrollLeft = px; send(box(), new Event('scroll')) }
  it.each(['Enter', 'Space'] as const)('a line carried sideways as it slides up, by %s: the keys come to its Refuse, which decides nothing at 0.45 s, and at 0.65 s it does', by => {
    open(); go(1000); sideways(17); go(1000); on('refuse').focus()
    off(); off = onCommit(() => { box().scrollLeft = 0 })
    press(top('refuse'), { by }).next(450); expect([lines().length, document.activeElement], 'the premise').toEqual([2, on('refuse')]); press(top('refuse'), { by }); expect(lines()).toHaveLength(2)
    go(200); press(top('refuse'), { by }); expect(lines()).toHaveLength(1)
  })
  it.each([[1, 0], [5, 0], [7, 10]])('carried %i px only as it slides up, the list near its right end, and stretched %i: not straight up, so 0.6 s', (px, stretch) => {
    open(); go(1000); sideways(17); go(1000)
    off(); off = onCommit(() => { box().scrollLeft = 17 - px; wide = stretch })
    press(top('refuse')).next(450); expect(lines()).toHaveLength(2); press(top('approve')); expect(lines()).toHaveLength(2)
    go(200); press(top('approve')); expect(lines()).toHaveLength(1)
  })
  it('the page itself carried sideways as the line slides up, the window\'s own scroll and not the list\'s: 0.6 s', () => {
    open(); go(1000); let wx = 0; const lay = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) { const r = lay.call(this); return this.closest('.appr-line') ? new DOMRect(r.x - wx, r.y, r.width, r.height) : r })
    Object.defineProperty(window, 'scrollX', { configurable: true, get: () => wx })
    try {
      send(window, new Event('wheel')); wx = 17; send(document, new Event('scroll')); go(1000)
      off(); off = onCommit(() => { wx = 0 })
      press(top('refuse')).next(450); expect(lines()).toHaveLength(2); press(top('approve')); expect(lines()).toHaveLength(2)
      go(200); press(top('approve')); expect(lines()).toHaveLength(1)
    } finally { Object.defineProperty(window, 'scrollX', { configurable: true, writable: true, value: 0 }) }
  })
  it('a line ABOVE the one decided, carried sideways with the rest: it did not rise, and waits 0.6 s as after any scroll the page makes', () => {
    open(); go(1000); sideways(17); go(1000)
    off(); off = onCommit(() => { box().scrollLeft = 0 })
    press(() => on('refuse', 2), { y: 260 }).next(450); expect(lines()).toHaveLength(2); press(() => on('approve', 0)); expect(lines()).toHaveLength(2)
    go(200); press(() => on('approve', 0)); expect(lines()).toHaveLength(1)
  })
  it('a line that grows as it comes up, its two buttons lower in it: they wait 0.6 s, found elsewhere in their line', () => {
    open(); go(1000); let grown: Element | null = null; const next = lines()[1]!, lay = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) { const r = lay.call(this); return this !== grown && grown?.contains(this) ? new DOMRect(r.x, r.y + 9, r.width, r.height) : r })
    off(); off = onCommit(() => { grown = next })
    press(top('approve')).next(400); expect(lines()[0], 'the premise: that very line').toBe(next); press(top('approve')); expect(lines()).toHaveLength(2)
    go(250); press(top('approve')); expect(lines()).toHaveLength(1)
  })
  it('at the foot the list comes down only part of the way: the line come down waits 0.6 s, and the one that still rose, straight up, is his at 0.45 s', () => {
    open(); go(1000); send(box(), new Event('wheel', { bubbles: true })); scrolled(40); go(1000)
    off(); off = onCommit(() => { box().scrollTop = 0 })
    const was = [drawnAt(0), drawnAt(2)]
    press(() => on('approve', 1), { y: 160 }).next(450); expect([drawnAt(0) - was[0]!, drawnAt(1) - was[1]!], 'the premise: one down 40, one up 20').toEqual([40, -20])
    press(() => on('approve', 0), { y: 140 }); expect(lines(), 'come down').toHaveLength(2)
    press(() => on('approve', 1), { y: 200 }); expect(lines(), 'risen').toHaveLength(1)
  })

  /* ONLY ITS SLIDE KNOWS WHEN IT IS OVER: whatever line slides, whenever the browser begins, however late the press is heard */
  it('a line an Undo pushed down, its slide begun 0.5 s late: at 0.65 s it still moves and decides nothing; at rest it does', () => {
    open(); go(1000); tap(on('approve'), t, 140); go(1000); const back = slidesLate(500)
    try {
      act(() => { expect(globalUndo().ok).toBe(true) }); expect(lines()).toHaveLength(3); const was = now()
      go(650); expect(drawnAt(1), 'the premise: moving').not.toBe(laidAt(1)); tap(on('approve', 1), t, 200); expect(now()).toEqual(was)
      go(60); expect(drawnAt(1), 'the premise: at rest').toBe(laidAt(1)); tap(on('approve', 1), t, 200); expect(lines()).toHaveLength(2)
    } finally { back() }
  })
  it('a press MADE while the line still moves and heard only once it is at rest decides nothing; one made at rest and heard as late is his', () => {
    open({ march: true }); go(1000); const back = slidesLate(350), began = t
    const heardLate = (made: number) => {
      const b = on('approve'), init = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: 200, clientY: 140, pointerId: ++fingers, pointerType: 'touch' }
      send(b, at(new PointerEvent('pointerdown', init), made)); send(b, at(new PointerEvent('pointerup', init), made)); send(b, at(new PointerEvent('click', { ...init, detail: 1 }), made))
    }
    try {
      press(top('approve')).next(700); expect(drawnAt(), 'the premise: at rest since 0.55 s').toBe(laidAt())
      heardLate(began + 450); expect(lines(), 'made as it moved').toHaveLength(3)
      heardLate(began + 560); expect(lines(), 'made at rest').toHaveLength(2)
    } finally { back() }
  })
  it('a tap ignored while it moves makes no wait longer: tapped at 0.4, 0.45 and 0.5 s, the tap at 0.56 s decides', () => {
    open(); go(1000); const back = slidesLate(350)
    try {
      const p = press(top('approve')); for (const ms of [400, 450, 500]) { p.next(ms); press(top('approve')) }
      expect(lines()).toHaveLength(2); p.next(560); press(top('approve')); expect(lines()).toHaveLength(1)
    } finally { back() }
  })
  it('a second decision while the lines still slide: their slide is cut short and begun again, as late, and they wait until THAT one is over', () => {
    open({ march: true }); go(1000); const back = slidesLate(350)
    try {
      const p = press(() => on('approve', 1), { y: 200 }); expect(lines()).toHaveLength(3); p.next(400)
      press(top('approve')); expect(lines(), 'the line above had not moved: his at once').toHaveLength(2)
      p.next(800); expect(drawnAt(), 'the premise: moving, begun again at 0.75 s').toBeGreaterThan(laidAt()); press(top('approve')); expect(lines(), 'moving').toHaveLength(2)
      p.next(960); expect(drawnAt(), 'the premise: at rest').toBe(laidAt()); press(top('approve')); expect(lines(), 'at rest').toHaveLength(1)
    } finally { back() }
  })
  it('the tab sent to the back before the slide began and brought forward 10 s later: the line slides then, and waits while it does', () => {
    open(); go(1000); const back = slidesLate(10_000)
    try {
      const p = press(top('approve')); p.next(10_100); expect(drawnAt(), 'the premise: moving').toBeGreaterThan(laidAt()); press(top('approve')); expect(lines()).toHaveLength(2)
      p.next(10_210); press(top('approve')); expect(lines()).toHaveLength(1)
    } finally { back() }
  })
  /* another line drawn afresh BETWEEN his press on the moving line and the page hearing it (a blocked Approve above, pressed again): what that line was doing as he pressed is not forgotten */
  it.each([[500, 549, 2], [500, 570, 2], [555, 570, 1]])('a press on the line that slid up, MADE at %i ms and heard after a blocked Approve pressed again above, that heard at %i ms: the line moved until 550 ms, and %i are left', (made, heard, count) => {
    const door = absenceDoor()!; setAbsenceDoor({ ...door, approveWhy: q => q.date === TUE ? 'Held' : null }); let back = () => {}
    const hear = (b: HTMLElement, y: number, made: number) => {
      const init = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: 200, clientY: y, pointerId: ++fingers, pointerType: 'touch' }
      send(b, at(new PointerEvent('pointerdown', init), made)); send(b, at(new PointerEvent('pointerup', init), made)); send(b, at(new PointerEvent('click', { ...init, detail: 1 }), made))
    }
    try {
      open(); go(1000); press(top('approve')); expect(lines(), 'the premise: blocked').toHaveLength(3); go(1000); back = slidesLate(350)
      const began = t, p = press(() => on('approve', 1), { y: 200 }); expect(lines()).toHaveLength(2); p.next(heard)
      hear(on('approve', 0), 140, began + 450); expect(lines(), 'the premise: blocked still').toHaveLength(2); p.next(heard + 10)
      hear(on('approve', 1), 200, began + made); expect(lines()).toHaveLength(count)
    } finally { back(); setAbsenceDoor(door) }
  })
  it('…and each line\'s 2 s are its own: the last line\'s slide asked for 0.1 s after the first\'s, the first is his 2 s from its own asking', () => {
    open({ march: true }); go(1000); const animate = HTMLElement.prototype.animate, first = lines()[1]!; let asked = 0
    HTMLElement.prototype.animate = function (this: HTMLElement) { if (this === first) asked = t; else go(100); return { playState: 'running', pending: true, startTime: null, cancel() {} } as unknown as Animation }
    try {
      press(top('approve')); expect([lines()[0], asked > 0], 'the premise').toEqual([first, true]); const n = lines().length
      go(asked + 1950 - t); press(top('approve')); expect(lines(), 'not yet').toHaveLength(n)
      go(asked + 2050 - t); press(top('approve')); expect(lines(), 'its own 2 s over').toHaveLength(n - 1)
    } finally { HTMLElement.prototype.animate = animate }
  })
  it('NO LINE IS LEFT REFUSING FOR GOOD: a slide the browser never begins holds its line at 0.5 s, and no longer than 2 s from its asking', () => {
    open(); go(1000); const animate = HTMLElement.prototype.animate
    HTMLElement.prototype.animate = function () { return { playState: 'running', pending: true, startTime: null, cancel() {} } as unknown as Animation }
    try {
      const p = press(top('approve')); p.next(500); press(top('approve')); expect(lines(), 'not begun').toHaveLength(2)
      p.next(2050); press(top('approve')); expect(lines(), 'given up').toHaveLength(1)
    } finally { HTMLElement.prototype.animate = animate }
  })
  it('WHAT DID NOT MOVE IS HIS AT ONCE (D262), a line drawn a fraction of a pixel off its remembered place too: it is slid nowhere, and waits for no slide', () => {
    open(); go(1000); shift = 0.8; resize(); go(1000); const animate = HTMLElement.prototype.animate, slid: Element[] = [], above = lines()[0]!
    HTMLElement.prototype.animate = function (this: HTMLElement) { slid.push(this); return { playState: 'running', pending: true, startTime: null, cancel() {} } as unknown as Animation }
    try {
      press(() => on('approve', 2), { y: 260 }).next(100); expect(lines()).toHaveLength(2)
      press(() => on('approve', 0)); expect(slid, 'slid nowhere').not.toContain(above); expect(lines(), 'the line above, which did not move').toHaveLength(1)
    } finally { HTMLElement.prototype.animate = animate }
  })
  it('a quick run stays quick on a slower page: a tap held 0.09 s, its drawing 0.04 s and the slide begun 0.06 s after that, it is over at 0.39 s, and four begun 0.4 s apart decide all four', () => {
    open({ march: true }); go(1000); const back = slidesLate(60); work = 40
    try { for (let n = 1; n <= 4; n++) { const p = press(top('refuse'), { held: 90 }); expect(lines(), 'tap ' + n).toHaveLength(4 - n); p.next(400) } } finally { back() }
  })
  it('less motion asked for: no slide is begun, late or not, and nothing waits for one', () => {
    (window as any).matchMedia = (q: string) => ({ matches: /reduced-motion/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })
    open({ march: true }); go(1000); const back = slidesLate(350); work = 40
    try { for (let n = 1; n <= 4; n++) { const p = press(top('approve'), { held: 90 }); expect(lines(), 'tap ' + n).toHaveLength(4 - n); p.next(400) } } finally { back() }
  })

  describe('the time of each slide belongs to its line', () => {
    /* A change to the first request draws the list again without changing the last request or its place. */
    const words = (remarks: string) => act(() => {
      expect(setRequestWords(HIM, TUE, recordsAt(HIM, TUE)[0]!.id, { remarks })).toBe(true)
    })
    it.each(['touch', 'pen', 'mouse', 'Enter', 'Space'])('a resize, another request changed and undone, then two late presses by %s, just before rest and at rest', by => {
      open(); go(1000); const back = slidesLate(350), began = t
      try {
        const b = on('refuse', 2), p = press(() => on('approve', 1), { y: 200 })
        p.next(430); resize(); expect(drawnAt(1)).toBeGreaterThan(laidAt(1))
        p.next(570); words('Trip'); p.next(610); act(() => { expect(globalUndo().ok).toBe(true) })
        p.next(900); expect(on('refuse', 1)).toBe(b); expect(drawnAt(1)).toBe(laidAt(1))
        const hear = (made: number) => {
          if (by === 'Enter' || by === 'Space') {
            if (send(b, at(new KeyboardEvent('keydown', { key: by === 'Enter' ? by : ' ', bubbles: true, cancelable: true }), began + made))) keyClick(b)
          } else {
            const f = finger(200, by)
            f.down(b, began + made); f.up(b, began + made); f.click(b, began + made)
          }
        }
        const was = now(), n = steps()
        hear(549); expect(now()).toEqual(was)
        hear(550); expect(steps()).toBe(n + 1); expect(states()[3]).toMatch(/refused/)
      } finally { back() }
    })
    it.each([500, 555])('a press already heard at %i ms and held across cancellation keeps its own time', made => {
      open(); go(1000); const back = slidesLate(350)
      try {
        const p = press(() => on('approve', 1), { y: 200 }), f = finger(200), b = on('approve', 1)
        p.next(made); f.down(b); p.next(570); words('Trip'); p.next(1200)
        const n = steps(); f.up(b); f.click(b); expect(steps()).toBe(n + Number(made >= 550))
      } finally { back() }
    })
    it.each([600, 2300])('a pending slide stopped at %i ms remembers the wait up to cancellation or its own 2 s, whichever came first', cut => {
      open(); go(1000); const animate = HTMLElement.prototype.animate, began = t
      let pending = true
      HTMLElement.prototype.animate = () => ({ get pending() { return pending }, startTime: null, cancel() { pending = false } }) as unknown as Animation
      try {
        const p = press(() => on('approve', 1), { y: 200 })
        p.next(cut); expect(pending).toBe(true); words('Trip'); expect(pending).toBe(false)
        p.next(cut + 700); const end = began + Math.min(2000, cut), was = now()
        tap(on('approve', 1), end - 1, 200); expect(now()).toEqual(was)
        tap(on('approve', 1), end, 200); expect(lines()).toHaveLength(1)
      } finally { HTMLElement.prototype.animate = animate }
    })
    it.each([false, true])('the time spent asking for the slide counts too (still pending %s)', pending => {
      open(); go(1000); const animate = HTMLElement.prototype.animate, first = lines()[1]!, began = t
      HTMLElement.prototype.animate = function (this: HTMLElement) {
        const startTime = pending ? null : performance.now()
        if (this === first) go(220)
        return { startTime, pending, cancel() {} } as unknown as Animation
      }
      try {
        press(top('approve')); expect(lines()[0]).toBe(first)
        const end = began + (pending ? 2000 : 350)
        go(end - t - 1); tap(on('approve'), t, 200); expect(lines()).toHaveLength(2)
        go(1); tap(on('approve'), t, 200); expect(lines()).toHaveLength(1)
      } finally { HTMLElement.prototype.animate = animate }
    })
    it('the earlier decision finished bubbling late, the next press at the same spot at 400 ms is his', () => {
      open(); go(1000); const back = slidesLate(20)
      const delay = (e: Event) => e.stopPropagation()
      document.addEventListener('click', delay, { once: true })
      try {
        const p = press(top('approve')); expect(lines()).toHaveLength(2)
        p.next(400); expect(drawnAt()).toBe(laidAt()); press(top('approve')); expect(lines()).toHaveLength(1)
      } finally { document.removeEventListener('click', delay); back() }
    })
    it('Space down before a move of its own button, and released long after the slide, cannot decide', () => {
      open(); go(1000); const back = slidesLate(350), b = on('refuse', 2)
      try {
        b.focus(); expect(key(b, ' ')).toBe(true)
        go(50); act(() => { clearCells([{ personId: HIM, date: THU }]) })
        expect(on('refuse', 1)).toBe(b); expect(document.activeElement).toBe(b)
        go(450); expect(drawnAt(1)).toBeGreaterThan(laidAt(1))
        go(450); const was = now(); keyClick(b); expect(now()).toEqual(was)
        press(() => b, { by: 'Space' }); expect(lines()).toHaveLength(1)
      } finally { back() }
    })
    it('the grid hides the list mid-slide, then the same button returns with a fresh wait', () => {
      open(); go(1000); const back = slidesLate(350)
      try {
        const p = press(top('approve')), b = on('approve')
        p.next(420); act(() => setApprMode('bar')); p.next(700); act(() => setApprMode('page'))
        expect(on('approve')).toBe(b)
        const was = now(); p.next(1350); tap(b, t - 51); expect(now()).toEqual(was)
        tap(b, t - 50); expect(lines()).toHaveLength(1)
      } finally { back() }
    })
  })

  /* A SLIDE THROWN AWAY IS NOT FORGOTTEN: the ways a cure could still have failed, listed before it was seen, by number (31 Dec 26) */
  describe('a slide cancelled, and a press heard after', () => {
    /* A blocked and saying why, B decided at 0, C slid up from 350 to 550: what each case below starts from */
    function blockedAbove(late: number, run: (began: number, p: { next: (ms: number) => void }) => void) {
      const door = absenceDoor()!; setAbsenceDoor({ ...door, approveWhy: q => q.date === TUE ? 'Held' : null }); let back = () => {}
      try {
        open(); go(1000); press(top('approve')); expect(lines(), 'the premise: blocked').toHaveLength(3); go(1000); back = slidesLate(late)
        const began = t, p = press(() => on('approve', 1), { y: 200 }); expect(lines(), 'the premise: B decided').toHaveLength(2)
        run(began, p)
      } finally { back(); setAbsenceDoor(door) }
    }
    const whole = (b: Element, made: number, y: number) => { const f = finger(y); f.down(b, made); f.up(b, made); f.click(b, made) }

    it.each([[500, 2], [555, 1]])('2: A down, C down at %i ms and heard at once, A clicked (the redraw, 570 ms), C clicked: %i left', (made, count) => {
      blockedAbove(350, (_, p) => {
        const a = finger(140), c = finger(200), A = on('approve', 0), C = on('approve', 1)
        p.next(450); a.down(A); a.up(A); p.next(made); c.down(C); c.up(C)
        p.next(570); a.click(A); expect(lines(), 'the premise: blocked still').toHaveLength(2)
        p.next(600); c.click(C); expect(lines()).toHaveLength(count)
      })
    })
    it.each([[4900, 1], [549, 2]])('3: the list drawn again at 5 s, a press made at %i ms heard after: %i left', (made, count) => {
      blockedAbove(350, (began, p) => { p.next(5000); whole(on('approve', 0), t, 140); p.next(5010); whole(on('approve', 1), began + made, 200); expect(lines()).toHaveLength(count) })
    })
    it.each([[500, 2], [555, 1]])('4: two redraws, 570 and 580 ms, before the press made at %i ms is heard: %i left', (made, count) => {
      blockedAbove(350, (began, p) => {
        p.next(570); whole(on('approve', 0), began + 450, 140); p.next(580); whole(on('approve', 0), began + 460, 140)
        p.next(590); whole(on('approve', 1), began + made, 200); expect(lines()).toHaveLength(count)
      })
    })
    it.each([[650, 3], [705, 2]])('5a: Undo twice, the second at 0.71 s leaving the line where it is; a press on it made at %i ms, its slide 500 to 700 ms: %i left', (made, count) => {
      open(); go(1000); tap(on('approve', 2), t, 260); expect(lines()).toHaveLength(2); go(1000); tap(on('approve', 0), t, 140); expect(lines()).toHaveLength(1); go(2000)
      const back = slidesLate(500), began = t
      try {
        act(() => { expect(globalUndo().ok).toBe(true) }); expect(lines()).toHaveLength(2); const C = on('approve', 1)
        go(710); const y = laidAt(1); act(() => { expect(globalUndo().ok).toBe(true) }); expect([lines().length, laidAt(1), on('approve', 1) === C], 'the premise: it did not move').toEqual([3, y, true])
        go(10); whole(C, began + made, 200); expect(lines()).toHaveLength(count)
      } finally { back() }
    })
    it.each([[500, 2], [555, 1]])('5b: the line above decided at the foot, the box come down by just its height; C pressed at %i ms: %i left', (made, count) => {
      open({ march: true }); go(1000); send(box(), new Event('wheel', { bubbles: true })); scrolled(60); go(1000); const back = slidesLate(350), began = t
      try {
        const p = press(() => on('approve', 1), { y: 200 }); expect(lines()).toHaveLength(3); const C = on('approve', 1), y = laidAt(1)
        off(); off = onCommit(() => { box().scrollTop = 0 })
        p.next(560); press(() => on('approve', 0), { y: 140 }); expect([lines().length, laidAt(0), on('approve', 0) === C], 'the premise: it did not move').toEqual([2, y, true])
        p.next(575); whole(C, began + made, 200); expect(lines()).toHaveLength(count)
      } finally { back() }
    })
    it('6 and 7a: Undo before the slide has begun puts the line back where it is drawn: it stands still, and is his 0.6 s after the Undo, not 2 s after an asking', () => {
      open(); go(1000); const back = slidesLate(350)
      try {
        const p = press(top('approve')); expect(lines()).toHaveLength(2); p.next(250); act(() => { expect(globalUndo().ok).toBe(true) }); expect(lines()).toHaveLength(3)
        for (const ms of [251, 400, 500, 840]) { p.next(ms); expect(drawnAt(1), 'still, at ' + ms).toBe(laidAt(1)) }
        tap(on('approve', 1), t, 200); expect(lines(), 'at 0.59 s').toHaveLength(3); p.next(860); tap(on('approve', 1), t, 200); expect(lines(), 'at 0.61 s').toHaveLength(2)
      } finally { back() }
    })
    it('9: a slide counted from its asking once the page is free (WebKit): a tap ignored while it was pending makes no wait longer', () => {
      open(); go(1000); const animate = HTMLElement.prototype.animate, began = t
      HTMLElement.prototype.animate = function () { const asked = t; return { get pending() { return t < began + 380 }, get startTime() { return t < began + 380 ? null : 100_000 + asked }, cancel() {} } as unknown as Animation }
      try {
        const p = press(top('approve'), { held: 40 }); p.next(360); press(top('approve')); expect(lines(), 'pending, and past the 0.35 s').toHaveLength(2)
        p.next(400); press(top('approve')); expect(lines()).toHaveLength(1)
      } finally { HTMLElement.prototype.animate = animate }
    })
    it.each([['Enter', 500, 2], ['Enter', 555, 1], [' ', 500, 2], [' ', 555, 1]] as const)('12: the key %j on C made at %i ms, heard after the redraw at 570 ms: %i left', (k, made, count) => {
      blockedAbove(350, (began, p) => {
        p.next(570); whole(on('approve', 0), began + 450, 140); p.next(580); const C = on('approve', 1)
        if (send(C, at(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }), began + made))) keyClick(C)
        expect(lines()).toHaveLength(count)
      })
    })
    it('Space down on C at rest and let go after a redraw that left it where it is: his', () => {
      blockedAbove(350, (_, p) => { const C = on('approve', 1); p.next(555); expect(key(C, ' ')).toBe(true); p.next(570); whole(on('approve', 0), t, 140); p.next(900); keyClick(C); expect(lines()).toHaveLength(1) })
    })
    it.each([[349, 3], [400, 2]])('the same spot: B decided by a tap held 0.25 s, then at %i ms the line above, which did not move, 29 px away: %i left', (ms, count) => {
      open({ march: true }); go(1000); const y = laidAt(1), above = lines()[0]!
      const p = press(() => on('approve', 1), { held: 250, y: y + 14 }); expect(lines()).toHaveLength(3); p.next(ms)
      expect(lines()[0], 'the premise').toBe(above); press(() => on('approve', 0), { y: y - 15 }); expect(lines()).toHaveLength(count)
    })
    it('the same spot: B decided by a tap held 0.25 s, then the line that came up there at 400 ms: nothing, its own wait holds it to 450', () => {
      open({ march: true }); go(1000); const p = press(top('approve'), { held: 250 }); expect(lines()).toHaveLength(3)
      p.next(400); press(top('approve')); expect(lines()).toHaveLength(3); p.next(460); press(top('approve')); expect(lines()).toHaveLength(2)
    })
  })

  /* A TAP THAT MET NO BUTTON IS NO FIRST TAP, UNLESS IT PUT SOMETHING AWAY (walk F, 31 Dec 26: a stray tap beside the buttons as the lines slid, and his next proper one was lost, 9 of 9;
     on a slow phone, whose list is drawn late, every second tap of a quick run falls so. One that closed the bell's list, a menu, a window did something: the next there waits) */
  describe('a tap on the list that met no button takes nothing from the next one', () => {
    const list = () => document.querySelector<HTMLElement>('.appr-list')!
    /* went down on `a`, its click given to `b`. (As the lines slide up, the place just left is the bare list: the next line is still drawn lower) */
    const stray = (a: Element, b: Element, { by = 'a finger' as By, y = 140, n = 1, made = t } = {}) => {
      const init = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: 200, clientY: y, pointerId: by === 'a mouse' ? 1 : ++fingers, pointerType: by === 'a mouse' ? 'mouse' : by === 'a pen' ? 'pen' : 'touch' }
      send(a, at(new PointerEvent('pointerdown', init), made)); send(b, at(new PointerEvent('pointerup', init), made)); send(b, at(new PointerEvent('click', { ...init, detail: by === 'a mouse' ? n : 1 }), made))
    }
    for (const what of ['approve', 'refuse'] as const) it.each(['a finger', 'a pen', 'a mouse'] as const)(`"${what}", a second tap 0.15 s after that falls on the bare list as the lines slide up, by %s: the third, 0.5 s after the first, is his`, by => {
      open({ march: true }); go(1000); const p = press(top(what), { by, held: 50 }); p.next(150); stray(list(), list(), { by, n: 2 }); expect(lines()).toHaveLength(3)
      p.next(500); press(top(what), { by, held: 50, n: 3 }); expect(lines()).toHaveLength(2)
    })
    it('…but not sooner than 0.35 s after the one that decided', () => {
      open({ march: true }); go(1000); const p = press(top('approve')); p.next(150); stray(list(), list()); p.next(349); press(top('approve')); expect(lines()).toHaveLength(3)
      p.next(400); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    it('a run of six on a phone that slides late, every second tap on the bare list: each of the others decides', () => {
      open({ march: true }); go(1000); const back = slidesLate(150)
      try { for (let n = 1; n <= 3; n++) { const p = press(top('approve'), { held: 50 }); expect(lines(), 'tap ' + n).toHaveLength(4 - n); p.next(400); stray(list(), list()); p.next(800) } } finally { back() }
    })
    it('a bare tap on the line below at rest, nothing closed: the line above is his', () => {
      open(); go(1000); const first = lines()[0]!, second = lines()[1]!
      stray(second, second, { y: 185 }); expect(lines()).toHaveLength(3)
      go(150); tap(on('approve'), t, 165); expect(lines()).toHaveLength(2)
      expect(first.isConnected).toBe(false); expect(second.isConnected).toBe(true)
    })
    it('gone down on a live Approve and slid off it: the line beside it waits', () => {
      open(); go(1000); stray(on('approve', 1), list(), { y: 185 }); expect(lines()).toHaveLength(3); go(150); tap(on('approve'), t, 165); expect(lines()).toHaveLength(3); go(500); tap(on('approve'), t, 165); expect(lines()).toHaveLength(2)
    })
    /* THE NEARBY CASES (the same designer) */
    const put: Element[] = [], offs: (() => void)[] = []
    afterEach(() => { for (const o of put.splice(0)) o.remove(); for (const off of offs.splice(0)) off() })
    /* something over the page that goes as a press lands anywhere beside it, as the bell's list and the squadron menu do */
    const closesBeside = () => {
      const b = document.createElement('div'); document.body.append(b); put.push(b)
      const down = (e: Event) => { if (!b.contains(e.target as Node)) b.remove() }
      document.addEventListener('pointerdown', down, true); offs.push(() => document.removeEventListener('pointerdown', down, true)); return b
    }
    const button = () => { const b = document.createElement('button'); document.body.append(b); put.push(b); return b }
    it('two stray taps in a row as the lines slide up: the next proper tap is still his', () => {
      open({ march: true }); go(1000); const p = press(top('approve'), { held: 50 }); p.next(150); stray(list(), list()); p.next(300); stray(list(), list()); expect(lines()).toHaveLength(3)
      p.next(500); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    it('a stray tap after one the line itself ignored: neither makes a wait longer', () => {
      open({ march: true }); go(1000); const p = press(top('approve'), { held: 50 }); p.next(200); press(top('approve')); expect(lines(), 'too soon').toHaveLength(3)
      p.next(280); stray(list(), list()); p.next(400); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    it('a slow page, busy 0.5 s with the tap that decided, the stray one made meanwhile and heard after: ignored, and the next is his', () => {
      open({ march: true }); go(1000); const began = t; work = 500; const p = press(top('approve'), { held: 50 }); work = 0; expect(lines()).toHaveLength(3); expect(t - began, 'the premise').toBe(550)
      stray(list(), list(), { made: began + 150 }); p.next(800); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    it('…and the second tap gone down on the very button, and lifted, before the first one\'s click is heard, its own click then given to the bare list: the same', () => {
      open({ march: true }); go(1000); const b = on('approve'), f = finger(140), s = finger(140)
      f.down(b); go(50); f.up(b); go(100); s.down(b); go(50); s.up(b); go(100); f.click(b); expect(lines()).toHaveLength(3); s.click(list()); expect(lines()).toHaveLength(3)
      go(250); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
    })
    it('a decision by a key has no spot: a quiet gap after it adds no wait', () => {
      open({ march: true }); go(1000); on('approve').focus(); const p = press(top('approve'), { by: 'Enter' }); expect(lines()).toHaveLength(3); p.next(150); stray(list(), list())
      p.next(349); press(top('approve')); expect(lines()).toHaveLength(3)
      p.next(500); press(top('approve')); expect(lines()).toHaveLength(2); expect(states()[1]).not.toMatch(/pending/)
      p.next(800); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    it('an Approve that was blocked decided nothing and stands yet: a stray tap after it did something for all the page knows, and another line there waits', () => {
      const door = absenceDoor()!; setAbsenceDoor({ ...door, approveWhy: q => q.date === MAR ? 'Held' : null })
      try {
        open({ march: true }); go(1000); const p = press(top('approve'), { held: 50 }); expect(lines(), 'the premise: blocked').toHaveLength(4); p.next(150); stray(list(), list())
        p.next(700); press(() => on('approve', 1)); expect(lines(), 'waits').toHaveLength(4); p.next(800); press(() => on('approve', 1)); expect(lines()).toHaveLength(3)
      } finally { setAbsenceDoor(door) }
    })
    it('SOMETHING OPENED BY A TAP between the decision and the stray tap, which closes it: that one did something, and the next there waits', () => {
      open({ march: true }); go(1000); render(<BellList />); const opener = button(); opener.addEventListener('click', () => { pops.setBellList(true); notify() })
      const p = press(top('approve'), { held: 50 }); p.next(80); tap(opener, t, 600); expect(maybe('bell-list'), 'the premise: open').toBeTruthy()
      p.next(200); stray(list(), list()); expect(maybe('bell-list'), 'the premise: closed by it').toBeNull()
      p.next(500); press(top('approve')); expect(lines(), 'waits').toHaveLength(3); p.next(850); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    it('…or by a key, whatever key: the same', () => {
      open({ march: true }); go(1000); render(<BellList />)
      const p = press(top('approve'), { held: 50 }); p.next(80); key(document.body, 'b'); act(() => { pops.setBellList(true); notify() }); expect(maybe('bell-list'), 'the premise: open').toBeTruthy()
      p.next(200); stray(list(), list()); expect(maybe('bell-list'), 'the premise: closed by it').toBeNull()
      p.next(500); press(top('approve')); expect(lines(), 'waits').toHaveLength(3); p.next(850); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    it('a list that stays up as one of its own lines is pressed and goes, then a tap beside it, which closes it: that one did something, and a line 25 px on waits', () => {
      open(); go(1000); const was = now(), c = closesBeside(), x = document.createElement('button'); c.append(x); x.addEventListener('click', () => x.remove())
      tap(x, t, 140); expect(c.isConnected && !x.isConnected, 'the premise').toBe(true); go(150); stray(list(), list(), { y: 165 }); expect(c.isConnected, 'the premise: closed by it').toBe(false)
      go(150); tap(on('approve'), t, 190); expect(now()).toEqual(was); go(500); tap(on('approve'), t, 190); expect(lines()).toHaveLength(2)
    })
    it('a button that stands yet, pressed, then a stray tap beside it: no double tap on something gone, so a line there 0.65 s after the first still waits', () => {
      open(); go(1000); const was = now(); tap(button(), t, 140); go(150); stray(list(), list())
      go(500); tap(on('approve'), t, 140); expect(now()).toEqual(was); go(150); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
    })
    it('two things closed one after the other, each by a tap on the bare list beside it, far apart: a line at the first one\'s spot still waits (READ 11)', () => {
      open(); go(1000); const was = now(), a = closesBeside(); stray(list(), list()); expect(a.isConnected).toBe(false)
      go(200); const b = closesBeside(); stray(list(), list(), { y: 500 }); expect(b.isConnected).toBe(false)
      go(250); tap(on('approve'), t, 140); expect(now()).toEqual(was); go(200); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
    })
    it('…and at one spot: the second, on the bare list that stands yet, is no double tap on something gone, and a line there waits from it', () => {
      open(); go(1000); const was = now(); closesBeside(); stray(list(), list()); go(200); closesBeside(); stray(list(), list())
      go(450); tap(on('approve'), t, 140); expect(now()).toEqual(was); go(200); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
    })
    it('a quiet miss farther down the gap does not delay the decision there', () => {
      open({ march: true }); go(1000); const p = press(top('approve'), { held: 50 }), target = lines()[1]!
      p.next(150); stray(list(), list(), { y: 250 }); expect(lines()).toHaveLength(3)
      p.next(500); press(() => on('approve', 1), { y: 250 }); expect(lines()).toHaveLength(2); expect(target.isConnected).toBe(false); expect(states()[2]).not.toMatch(/pending/)
      p.next(800); press(() => on('approve', 1), { y: 250 }); expect(lines()).toHaveLength(2)
    })
    it('gone down on the bare list, its click given to something outside this page: that did what that does, so the next there waits', () => {
      open({ march: true }); go(1000); const p = press(top('approve'), { held: 50 }); p.next(150); stray(list(), button())
      p.next(500); press(top('approve')); expect(lines(), 'waits').toHaveLength(3); p.next(800); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    describe('proof of a quiet tap', () => {
      it.each(['Shift', 'Control', 'Tab', 'Escape'])('%s after the finger lands does not make a miss cost a tap', k => {
        open({ march: true }); go(1000); const p = press(top('approve')), f = finger(140)
        p.next(100); f.down(list()); p.next(125); key(document.body, k); p.next(150); f.up(list()); f.click(list())
        p.next(500); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it.each(['a finger', 'a mouse', 'a pen'] as const)('two misses, the second beside the other button, by %s', by => {
        open({ march: true }); go(1000); const p = press(top('refuse'), { by, held: 50 })
        p.next(100); stray(list(), list(), { by }); p.next(160); stray(list(), list(), { by, y: 210 })
        p.next(349); press(top('approve'), { by, y: 210, n: 2 }); expect(lines()).toHaveLength(3)
        p.next(350); press(top('approve'), { by, y: 210, n: 3 }); expect(lines()).toHaveLength(2)
      })
      it.each(['pointerdown', 'pointerup', 'click'])('an unknown panel closes on %s beside it after a decision', phase => {
        open({ march: true }); go(1000); const p = press(top('approve')), b = button()
        const close = () => b.remove()
        document.addEventListener(phase, close, { once: true })
        p.next(150); stray(list(), list()); expect(b.isConnected).toBe(false); const was = now()
        p.next(749); press(top('refuse')); expect(now()).toEqual(was)
        p.next(750); press(top('refuse')); expect(lines()).toHaveLength(2)
      })
      it('an unknown panel hides without going, at window capture before the list hears the down', () => {
        let panel: HTMLElement | null = null
        const hide = () => { if (panel) panel.hidden = true }
        window.addEventListener('pointerdown', hide, true); offs.push(() => window.removeEventListener('pointerdown', hide, true))
        open({ march: true }); go(1000); const p = press(top('approve')); panel = button()
        p.next(150); stray(list(), list()); expect(panel.hidden).toBe(true); const was = now()
        p.next(500); press(top('approve')); expect(now()).toEqual(was)
        p.next(750); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('a panel closes and reopens in the same stopped click, the next press already down', async () => {
        open({ march: true }); go(1000); const p = press(top('approve')), a = finger(140), b = finger(140), panel = button()
        const close = (e: Event) => { panel.remove(); document.body.append(panel); e.stopPropagation() }
        document.addEventListener('click', close, { once: true })
        p.next(100); a.down(list()); p.next(150); a.up(list()); p.next(400); b.down(on('approve')); const was = now()
        p.next(450); a.click(list()); await new Promise(resolve => window.setTimeout(resolve, 0)); p.next(500); b.up(on('approve')); b.click(on('approve')); expect(now()).toEqual(was)
        p.next(1050); press(top('refuse')); expect(lines()).toHaveLength(2)
      })
      it('the bell opens between lift and click with no intervening input', () => {
        open({ march: true }); go(1000); render(<BellList />); const p = press(top('approve')), a = finger(140)
        p.next(100); a.down(list()); p.next(150); a.up(list()); p.next(200); act(() => { pops.setBellList(true); notify() })
        expect(maybe('bell-list')).toBeTruthy(); p.next(240); a.click(list()); expect(maybe('bell-list')).toBeNull(); const was = now()
        p.next(500); press(top('approve')); expect(now()).toEqual(was)
        p.next(840); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('an older decision cannot hide the closing down on a bare row even when the click is stopped at that spot', async () => {
        open({ march: true }); go(1000); render(<BellList />); const p = press(top('approve'))
        p.next(100); act(() => { pops.setBellList(true); notify() }); expect(maybe('bell-list')).toBeTruthy()
        p.next(150); stray(lines()[1]!, lines()[1]!); await new Promise(resolve => window.setTimeout(resolve, 0)); expect(maybe('bell-list')).toBeNull(); const was = now()
        p.next(500); press(top('approve')); expect(now()).toEqual(was)
        p.next(750); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('the bell closes at a bare down, the click arrives after a key and a long hold', () => {
        open({ march: true }); go(1000); render(<BellList />); const p = press(top('approve')), a = finger(140)
        p.next(100); act(() => { pops.setBellList(true); notify() }); p.next(150); a.down(list()); expect(maybe('bell-list')).toBeNull()
        p.next(200); key(document.body, 'Shift'); p.next(850); a.up(list()); a.click(list()); const was = now()
        p.next(1449); press(top('approve')); expect(now()).toEqual(was)
        p.next(1450); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('an older closure still holds its spot when a decision and a quiet miss intervene', () => {
        open({ march: true }); go(1000); const b = button(); b.addEventListener('click', () => b.remove()); tap(b, t, 210)
        go(50); const p = press(top('approve')); p.next(150); stray(list(), list(), { y: 210 }); const was = now()
        p.next(500); press(top('refuse'), { y: 210 }); expect(now()).toEqual(was)
        p.next(550); press(top('refuse'), { y: 210 }); expect(lines()).toHaveLength(2)
      })
      it('while the first click is queued the second down closes something before the decision removes its own button', () => {
        open({ march: true }); go(1000); const b = on('approve'), f = finger(140), s = finger(140)
        f.down(b); go(50); f.up(b); const panel = closesBeside(); go(100); s.down(b); expect(panel.isConnected).toBe(false)
        go(50); s.up(b); go(100); f.click(b); expect(lines()).toHaveLength(3); s.click(list()); const was = now()
        go(250); press(top('approve')); expect(now()).toEqual(was); go(350); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('a miss on a slide still running after 0.6 s does not cost the next tap', () => {
        open({ march: true }); go(1000); const back = slidesLate(640)
        try {
          const p = press(top('approve')); p.next(720); stray(list(), list(), { y: 210 })
          p.next(839); press(top('refuse'), { y: 210 }); expect(lines()).toHaveLength(3)
          p.next(840); press(top('refuse'), { y: 210 }); expect(lines()).toHaveLength(2)
        } finally { back() }
      })
      it('the same miss farther down, closing a panel, does cost the next tap and no more', () => {
        open({ march: true }); go(1000); const p = press(top('approve'), { held: 50 }); const panel = closesBeside()
        p.next(150); stray(list(), list(), { y: 250 }); expect(panel.isConnected).toBe(false); const was = now()
        p.next(500); press(() => on('approve', 1), { y: 250 }); expect(now()).toEqual(was)
        p.next(750); press(() => on('approve', 1), { y: 250 }); expect(lines()).toHaveLength(2)
      })
      it('a down and click on a new control in the list are not an empty gap', () => {
        open({ march: true }); go(1000); const p = press(top('approve')); const div = document.createElement('div')
        list().append(div); const changed = vi.fn(); div.addEventListener('click', changed)
        p.next(150); stray(div, div); expect(changed).toHaveBeenCalledOnce(); const was = now()
        p.next(500); press(top('approve')); expect(now()).toEqual(was)
        p.next(750); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('two presses with the same spot, the later down closes a panel, then the earlier click arrives', () => {
        open({ march: true }); go(1000); const p = press(top('approve')), a = finger(140), b = finger(140)
        p.next(100); a.down(list()); const panel = closesBeside(); p.next(150); b.down(list()); expect(panel.isConnected).toBe(false)
        p.next(200); b.up(list()); b.click(list()); p.next(270); a.up(list()); a.click(list()); const was = now()
        p.next(500); press(top('refuse')); expect(now()).toEqual(was)
        p.next(870); press(top('refuse')); expect(lines()).toHaveLength(2)
      })
      it('a closure on a first mouse click, then a double click there, then a single click', () => {
        open({ march: true }); go(1000); const by = 'a mouse', p = press(top('refuse'), { by }), panel = closesBeside()
        p.next(150); stray(list(), list(), { by, y: 210 }); expect(panel.isConnected).toBe(false); const was = now()
        p.next(500); press(top('approve'), { by, y: 210, n: 2 }); expect(now()).toEqual(was)
        p.next(510); press(top('approve'), { by, y: 210 }); expect(lines()).toHaveLength(2)
      })
      it('a closure on the gap with the next tap heard late', () => {
        open({ march: true }); go(1000); const p = press(top('approve')), atFirst = t, panel = closesBeside()
        p.next(150); stray(list(), list()); expect(panel.isConnected).toBe(false); const was = now()
        p.next(900); tap(on('refuse'), atFirst + 749, 140); expect(now()).toEqual(was)
        tap(on('refuse'), atFirst + 750, 140); expect(lines()).toHaveLength(2)
      })
      it('a save finishes on another turn between the miss and the next decision', async () => {
        open({ march: true }); go(1000); const status = button(); const p = press(top('approve'))
        p.next(150); stray(list(), list()); await new Promise(resolve => window.setTimeout(resolve, 0))
        p.next(300); status.remove(); p.next(500); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('a bare press closing the bell on down is retargeted to a button the guard refuses', async () => {
        open({ march: true }); go(1000); render(<BellList />); const p = press(top('approve'))
        p.next(90); act(() => { pops.setBellList(true); notify() }); expect(maybe('bell-list')).toBeTruthy()
        p.next(150); stray(list(), on('approve')); expect(maybe('bell-list')).toBeNull(); const was = now()
        await new Promise(resolve => window.setTimeout(resolve, 0))
        p.next(500); press(top('approve')); expect(now()).toEqual(was)
        p.next(750); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('a bare press retargeted to a button the guard refuses, with nothing to close', () => {
        open({ march: true }); go(1000); const p = press(top('approve'))
        p.next(150); stray(list(), on('approve')); expect(lines()).toHaveLength(3)
        p.next(500); press(top('approve')); expect(lines()).toHaveLength(2)
      })
    })
    describe('what put something away, and what did not', () => {
      it('the squadron list really goes at the press beside it', () => {
        open({ march: true }); render(<SquadronMenu num="142" />); go(1000)
        const p = press(top('approve')); p.next(70); tap(document.getElementById('sqnMenuBtn')!, t, 600)
        expect(document.getElementById('sqnMenu')).toBeTruthy()
        p.next(150); stray(list(), list()); expect(document.getElementById('sqnMenu')).toBeNull(); const was = now()
        p.next(500); press(top('approve')); expect(now()).toEqual(was)
        p.next(750); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it.each([false, true])('a touch whose click calls itself a mouse, closing the bell: %s', bell => {
        open({ march: true }); render(<BellList />); go(1000); const p = press(top('refuse')), f = finger(210)
        if (bell) act(() => { pops.setBellList(true); notify() })
        p.next(150); f.down(list()); f.up(list())
        send(list(), at(new PointerEvent('click', { bubbles: true, cancelable: true, detail: 1, pointerType: 'mouse', pointerId: fingers, clientX: 200, clientY: 210 }), t))
        expect(maybe('bell-list')).toBeNull(); p.next(500); press(top('approve'), { y: 210 }); expect(lines()).toHaveLength(bell ? 3 : 2)
      })
      it('the six-second note expires as the finger rests on a gap, the uncovered spot elsewhere', () => {
        open({ march: true }); go(1000); const late: (() => void)[] = [], wait = window.setTimeout.bind(window)
        vi.spyOn(window, 'setTimeout').mockImplementation(((fn: () => void, ms?: number, ...args: unknown[]) => {
          if (ms === 6000) { late.push(fn); return 0 }
          return wait(fn, ms, ...args)
        }) as typeof setTimeout)
        const p = press(top('approve')), f = finger(140); expect(maybe('appr-note')).toBeTruthy()
        p.next(5990); f.down(list()); p.next(6000); act(() => { for (const fn of late) fn() }); expect(maybe('appr-note')).toBeNull()
        p.next(6020); f.up(list()); f.click(list()); p.next(6200); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('a registered question goes in place, leaving the very same box in the document', () => {
        open({ march: true }); go(1000); const p = press(top('approve')), panel = button()
        const off = escCloses(() => panel, () => {}, null, { inPlace: true }); offs.push(off)
        document.addEventListener('click', off, { once: true })
        p.next(150); stray(list(), list()); expect(panel.isConnected).toBe(true); const was = now()
        p.next(500); press(top('refuse')); expect(now()).toEqual(was)
        p.next(750); press(top('refuse')); expect(lines()).toHaveLength(2)
      })
      it('a refused down on a waiting Refuse ends on an empty gap and closes nothing', () => {
        open({ march: true }); go(1000); const p = press(top('refuse'))
        p.next(300); stray(on('refuse'), list()); expect(lines()).toHaveLength(3)
        p.next(350); press(top('refuse')); expect(lines()).toHaveLength(2)
      })
      it('a refused down on Refuse, then a click on bare card closes the bell, the full wait runs from that click', () => {
        open({ march: true }); go(1000); render(<BellList />); const p = press(top('refuse')), f = finger(140)
        act(() => { pops.setBellList(true); notify() }); p.next(300); f.down(on('refuse')); expect(maybe('bell-list')).toBeTruthy()
        p.next(360); f.up(list()); f.click(list()); expect(maybe('bell-list')).toBeNull(); const was = now()
        p.next(959); press(top('approve')); expect(now()).toEqual(was)
        p.next(960); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('the same line once the bell has gone on its bare part', () => {
        open({ march: true }); go(1000); render(<BellList />); const p = press(top('approve'))
        act(() => { pops.setBellList(true); notify() }); p.next(150); stray(lines()[0]!, lines()[0]!); expect(maybe('bell-list')).toBeNull(); const was = now()
        p.next(500); press(top('approve')); expect(now()).toEqual(was)
      })
      it('the next down closes a panel elsewhere, after the harmless miss is complete', () => {
        open({ march: true }); go(1000); const p = press(top('approve'))
        p.next(150); stray(list(), list()); p.next(200); const panel = closesBeside()
        stray(list(), list(), { y: 500 }); expect(panel.isConnected).toBe(false)
        p.next(500); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it.each(['Enter', 'a mouse'] as const)('after %s, a finger closes a menu inside the page that never joined the Escape list', by => {
        open({ march: true }); go(1000); const p = press(top('approve'), { by })
        const menu = document.createElement('div'); menu.setAttribute('role', 'menu'); list().append(menu)
        document.addEventListener('click', () => menu.remove(), { once: true })
        p.next(150); stray(list(), list()); expect(menu.isConnected).toBe(false); const was = now()
        p.next(500); press(top('approve')); expect(now()).toEqual(was)
        p.next(750); press(top('approve')); expect(lines()).toHaveLength(2)
      })
      it('at rest without a preceding decision, a close on the line below holds the spot above', () => {
        open(); go(1000); const panel = closesBeside(), was = now()
        stray(lines()[1]!, lines()[1]!, { y: 185 }); expect(panel.isConnected).toBe(false)
        go(150); tap(on('approve'), t, 165); expect(now()).toEqual(was)
        go(450); tap(on('approve'), t, 165); expect(lines()).toHaveLength(2)
      })
      it('a delayed dismissal between turns, with the next finger already down', async () => {
        open({ march: true }); go(1000); const p = press(top('approve')), panel = button(), next = finger(140)
        document.addEventListener('click', () => window.setTimeout(() => panel.remove(), 15), { once: true })
        p.next(150); stray(list(), list()); p.next(500); next.down(on('approve')); const was = now()
        await new Promise(resolve => window.setTimeout(resolve, 40)); expect(panel.isConnected).toBe(false)
        p.next(550); next.up(on('approve')); next.click(on('approve')); expect(now()).toEqual(was)
      })
    })
    /* the other button's place, and a thing opened by another hand (READ 12) */
    it.each([['approve', 'refuse', 'a finger'], ['refuse', 'approve', 'a finger'], ['approve', 'refuse', 'a mouse']] as const)('"%s", a second tap 0.15 s after at the OTHER button\'s place, on the bare list: "%s" there 0.5 s after the first, by %s, is his', (one, other, by) => {
      open({ march: true }); go(1000); const p = press(top(one), { by, held: 50 }); p.next(150); stray(list(), list(), { by, y: 210, n: 1 }); expect(lines()).toHaveLength(3)
      p.next(500); press(top(other), { by, held: 50, y: 210, n: 2 }); expect(lines()).toHaveLength(2)
    })
    it('SOMETHING OPENED WHILE THE STRAY FINGER IS DOWN, by a mouse, and closed by that finger\'s click: it did something, and the next there waits', () => {
      open({ march: true }); go(1000); render(<BellList />); const opener = button(); opener.addEventListener('click', () => { pops.setBellList(true); notify() })
      const p = press(top('approve'), { held: 50 }), f = finger(140); expect(lines()).toHaveLength(3); p.next(150); f.down(list()); p.next(200); press(() => opener, { by: 'a mouse', held: 40, y: 600 }); expect(maybe('bell-list'), 'the premise: open').toBeTruthy()
      p.next(320); f.up(list()); f.click(list()); expect(maybe('bell-list'), 'the premise: closed by it').toBeNull()
      p.next(500); press(top('approve')); expect(lines(), 'waits').toHaveLength(3); p.next(950); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    it('…and one whose opener went down before the decision and is let go after it', () => {
      open({ march: true }); go(1000); render(<BellList />); const opener = button(); opener.addEventListener('click', () => { pops.setBellList(true); notify() })
      const m = finger(600, 'mouse'); m.down(opener); go(50); const p = press(top('approve'), { held: 50 }); expect(lines()).toHaveLength(3); p.next(80); m.up(opener); m.click(opener); expect(maybe('bell-list'), 'the premise: open').toBeTruthy()
      p.next(200); stray(list(), list()); expect(maybe('bell-list'), 'the premise: closed by it').toBeNull()
      p.next(500); press(top('approve')); expect(lines(), 'waits').toHaveLength(3); p.next(850); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    it('by another hand, a mouse deciding and a finger straying: a quiet gap adds no wait', () => {
      open({ march: true }); go(1000); const p = press(top('approve'), { by: 'a mouse', held: 50 }); p.next(150); stray(list(), list())
      p.next(349); press(top('approve')); expect(lines()).toHaveLength(3)
      p.next(500); press(top('approve')); expect(lines()).toHaveLength(2); expect(states()[1]).not.toMatch(/pending/)
      p.next(800); press(top('approve')); expect(lines()).toHaveLength(2)
    })
    /* WHAT STAYS: the tap before it is still asked, and a tap that did something without a button is one */
    const over = (type: string) => { const b = document.createElement('div'); document.body.append(b); b.addEventListener(type, () => b.remove()); return b }
    it('something closed, a stray tap, then a line there 0.45 s after the first: nothing; at 0.65 s it decides', () => {
      open(); go(1000); const was = now(), first = t; tap(over('click'), t, 140); go(150); stray(list(), list())
      go(300); tap(on('approve'), t, 140); expect(now()).toEqual(was); go(first + 650 - t); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
    })
    it('something that went as the finger came DOWN on it, the click given to the bare list: that tap did something, and the next there decides nothing', () => {
      open(); go(1000); const was = now(), b = over('pointerdown'); stray(b, list()); expect(b.isConnected).toBe(false)
      go(200); tap(on('approve'), t, 140); expect(now()).toEqual(was); go(450); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
    })
    it('with "Pick dates…" up a tap on the page\'s heading closes it: that did something, and a line there waits', () => {
      open(); go(1000); tap(id('appr-pick'), t, 400); go(1000); const was = now(), bare = document.querySelector('.appr-title')!; stray(bare, bare); expect(id('appr-pick').getAttribute('aria-expanded')).toBe('false')
      go(200); tap(on('approve'), t, 140); expect(now()).toEqual(was); go(450); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
    })
    it('"Approve all" asking, a bare tap takes the question back: that did something, so a line there 0.2 s later waits (READ 11)', () => {
      open(); go(1000); tap(id('appr-approve-all'), t, 400); go(1000); expect(id('appr-approve-all').matches('.armed')).toBe(true); stray(list(), list()); expect(id('appr-approve-all').matches('.armed')).toBe(false)
      const was = now(); go(200); tap(on('approve'), t, 140); expect(now()).toEqual(was); go(450); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
    })
    /* READ 11, three readers: the bell's list closes as a press lands anywhere outside it, on bare Approvals too */
    it('THE BELL\'S LIST closed by a tap on the bare list beside it: that tap did something, so the next there decides nothing; at 0.65 s it does', () => {
      open(); go(1000); render(<BellList />); act(() => { pops.setBellList(true); notify() }); expect(maybe('bell-list'), 'the premise: open').toBeTruthy()
      const was = now(); stray(list(), list()); expect(maybe('bell-list'), 'the premise: closed by it').toBeNull()
      go(200); tap(on('approve'), t, 140); expect(now()).toEqual(was); go(450); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
    })
    /* written by the design's checker, from its own list, made before it saw the design (31 Dec 26): those not held above */
    describe('the check of the design: twenty orders of events', () => {
      const turn = (ms = 0) => new Promise(resolve => window.setTimeout(resolve, ms))
      /* closes at `type`, heard on the document, by a press anywhere outside it, `late` ms after (null: at once); never joined to the app's list */
      const loose = (type: string, late: number | null = null) => {
        const b = button(), hear = (e: Event) => { if (!b.contains(e.target as Node)) { if (late === null) b.remove(); else window.setTimeout(() => b.remove(), late) } }
        document.addEventListener(type, hear); offs.push(() => document.removeEventListener(type, hear)); return b
      }
      describe('1, the plain fault', () => {
        for (const [one, other] of [['approve', 'refuse'], ['refuse', 'approve']] as const) it.each(['a finger', 'a pen', 'a mouse'] as const)(`${one}, a miss at the other's place, ${other} there, by %s, each in its own turn of the page`, async by => {
          open({ march: true }); go(1000); const p = press(top(one), { by, held: 50 }); await turn(); p.next(150); stray(list(), list(), { by, y: 210 }); await turn()
          p.next(500); press(top(other), { by, held: 50, y: 210, n: 2 }); expect(lines()).toHaveLength(2)
        })
      })
      describe('2 and 7, closed by the tap beside it', () => {
        it.each([['a finger', false, 1], ['a finger', true, 1], ['a mouse', false, 2], ['a mouse', true, 2]] as const)('the bell, by %s, a decision before it %s: nothing at 0.2 s, at 0.65 s it decides', async (by, before, n) => {
          open({ march: true }); go(1000); render(<BellList />); if (before) { press(top('approve'), { by }); go(300) }
          act(() => { pops.setBellList(true); notify() }); const was = now(); stray(list(), list(), { by }); await turn(); expect(maybe('bell-list')).toBeNull()
          go(200); press(top('approve'), { by, n }); expect(now()).toEqual(was); go(450); press(top('approve'), { by, n }); expect(lines()).toHaveLength(before ? 2 : 3)
        })
      })
      describe('4, a slow phone: the stray tap is waiting as the decision\'s own work ends', () => {
        const arrows = () => { for (const x of ['weekPrev', 'weekNext']) { const b = button(); b.id = x; b.hidden = true } }
        it('what that work left for the next turn (Shell.tsx, after every drawing: setTimeout(updateWeekNav, 0)) comes after the stray tap is heard: the third tap is his', async () => {
          open({ march: true }); arrows(); go(1000); const began = t; work = 300; press(top('approve'), { held: 50 }); work = 0; window.setTimeout(updateWeekNav, 0)
          stray(list(), list(), { made: began + 150 }); await turn(5)
          go(began + 800 - t); press(top('approve')); expect(lines()).toHaveLength(2)
        })
        it('the same with the click given to the Approve sliding by, which the line refuses (a finger that just missed, on Chrome)', async () => {
          open({ march: true }); arrows(); go(1000); const began = t; work = 300; press(top('approve'), { held: 50 }); work = 0; window.setTimeout(updateWeekNav, 0)
          stray(list(), on('approve'), { made: began + 150 }); expect(lines()).toHaveLength(3); await turn(5)
          go(began + 800 - t); press(top('approve')); expect(lines()).toHaveLength(2)
        })
      })
      it('5, something closed at S, a decision far away, a tap at S at 0.4 s: nothing', async () => {
        open({ march: true }); go(1000); const b = button(); b.addEventListener('click', () => b.remove()); tap(b, t, 140); await turn(); const from = t
        go(150); press(() => on('approve', 2), { y: 260 }); await turn(); expect(lines()).toHaveLength(3); const was = now(); go(from + 400 - t); press(top('approve')); expect(now()).toEqual(was)
      })
      describe('8, closed later than the click', () => {
        it('in the app\'s list, a little after: nothing', async () => {
          open({ march: true }); go(1000); press(top('approve')).next(300); const b = loose('click', 5); offs.push(escCloses(() => b, () => b.remove()))
          stray(list(), list()); await turn(30); expect(b.isConnected).toBe(false); const was = now(); go(200); press(top('approve')); expect(now()).toEqual(was)
        })
        it('NOT in the app\'s list, a little after: nothing', async () => {
          open({ march: true }); go(1000); press(top('approve')).next(300); const b = loose('click', 5)
          stray(list(), list()); await turn(30); expect(b.isConnected).toBe(false); const was = now(); go(200); press(top('approve')); expect(now()).toEqual(was)
        })
      })
      describe('9, something of next month, not in the app\'s list', () => {
        it.each(['pointerdown', 'touchstart', 'pointerup', 'touchend', 'mousedown', 'focusout', 'mouseup', 'click'])('goes at %s, each of a finger\'s three moments its own turn of the page, as a browser hears them: nothing', async type => {
          open({ march: true }); go(1000); press(top('approve')).next(300); await turn(5); const b = loose(type), f = finger(140), say = (k: string) => send(list(), new Event(k, { bubbles: true }))
          f.down(list()); say('touchstart'); await turn(5); f.up(list()); say('touchend'); await turn(5); say('mousedown'); say('focusout'); say('mouseup'); f.click(list()); await turn(5)
          expect(b.isConnected, 'the premise').toBe(false); const was = now(); go(200); press(top('approve')); expect(now()).toEqual(was)
        })
      })
      describe('10, a window no press beside it closes, in the app\'s list, stands all the while', () => {
        it.each([['the bare list', false], ['the Approve sliding by, which the line refuses (ignored before this design)', true]] as const)('the stray click given to %s: the third tap is his', async (_, near) => {
          open({ march: true }); go(1000); const w = button(); offs.push(escCloses(() => w, () => {})); const p = press(top('approve'), { held: 50 }); await turn(); p.next(150); stray(list(), near ? on('approve') : list()); await turn()
          p.next(500); press(top('approve')); expect(lines()).toHaveLength(2)
        })
      })
      describe('11, a busy page: the third press is down before the stray one\'s click is heard', () => {
        it.each([[false, 2], [true, 3]] as const)('the bell open: %s, leaves %i', (bell, left) => {
          open({ march: true }); go(1000); render(<BellList />); const from = t, p = press(top('approve')); if (bell) act(() => { pops.setBellList(true); notify() })
          const a = finger(140), b = finger(140); p.next(700)
          a.down(list(), from + 150); a.up(list(), from + 200); b.down(on('approve'), from + 500); b.up(on('approve'), from + 550); a.click(list(), from + 200); b.click(on('approve'), from + 550)
          expect(lines()).toHaveLength(left)
        })
      })
      it('15, the bell closed by a tap, then a line 200 px away at 0.25 s: his at once', () => {
        open(); go(1000); render(<BellList />); act(() => { pops.setBellList(true); notify() }); stray(list(), list()); go(250); tap(on('approve', 1), t, 340); expect(lines()).toHaveLength(2)
      })
      it('17, the bell goes as a finger lands, which slides 40 px and makes no click; a tap there at 0.35 s: as before the design, his', () => {
        open(); go(1000); render(<BellList />); act(() => { pops.setBellList(true); notify() }); const f = finger(140); f.down(list()); go(150)
        send(list(), at(new PointerEvent('pointerup', { bubbles: true, isPrimary: true, button: 0, clientX: 200, clientY: 180, pointerId: fingers, pointerType: 'touch' }), t)); expect(maybe('bell-list')).toBeNull()
        go(200); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
      })
      it('18, down on the bare list, the click given to a chip: that did what the chip does', () => {
        open({ march: true }); go(1000); const p = press(top('approve')); p.next(150); stray(list(), id('appr-pick')); expect(id('appr-pick').getAttribute('aria-expanded')).toBe('true'); const was = now()
        p.next(400); press(top('approve')); expect(now()).toEqual(was)
      })
      it('20, down on a waiting Approve, refused as it lands, its click given to the bare list, which closes the bell: that tap did something', () => {
        open({ march: true }); go(1000); render(<BellList />); const p = press(top('approve')); act(() => { pops.setBellList(true); notify() })
        p.next(300); const f = finger(140); f.down(on('approve')); expect(maybe('bell-list'), 'still up').toBeTruthy(); p.next(340); f.up(list()); f.click(list()); expect(maybe('bell-list'), 'closed by the click').toBeNull(); const was = now()
        p.next(500); press(top('approve')); expect(now()).toEqual(was)
      })
      describe('THE WHOLE APP, not Approvals alone', () => {
        const whole = async () => {
          for (const d of [MAR, TUE, THU, NEXT]) { expect(setCell(HIM, d, 'LL')).toBe(true); go(1000) }
          laid(); const lay = vi.mocked(HTMLElement.prototype.getBoundingClientRect).getMockImplementation()!
          /* (what is hidden has no size, as in a browser: the grid behind Approvals) */
          vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) { return this.closest('[hidden]') ? new DOMRect(0, 0, 0, 0) : lay.call(this) })
          setPage('leavewar'); render(<App />); for (let i = 0; i < 400 && !document.querySelector('.mx-wrap'); i++) await act(async () => { await turn(20) })
          /* (opened from the grid, as he does: the grid behind it then draws nothing by itself) */
          act(() => setApprMode('page')); for (let i = 0; i < 400 && !lines().length; i++) await act(async () => { await turn(20) }); expect(lines()).toHaveLength(4); go(1000)
        }
        it('second design: Saving… appears and goes while the mouse is down on the gap', async () => {
          const wb = new Whiteboard(), pm = new Postman(new MemoryBackend())
          pm.attach(wb); setSaveStatusSource(pm)
          try {
            await whole(); await act(async () => { await turn(300) })
            const by = 'a mouse', p = press(top('approve'), { by, held: 50 }), f = finger(210, 'mouse')
            expect(lines()).toHaveLength(3); p.next(150); f.down(list())
            expect(document.querySelector('.savestat')).toBeNull()
            act(() => wb.set('inputs', 'all', '[]'))
            expect(document.querySelector('.savestat')?.textContent).toBe('Saving…')
            p.next(320); await act(async () => { await pm.flush() })
            expect(document.querySelector('.savestat')).toBeNull()
            p.next(340); f.up(list()); f.click(list())
            p.next(500); press(top('refuse'), { by, y: 210, n: 2 }); expect(lines()).toHaveLength(2)
            expect(states()[1]).toContain('refused')
          } finally { pm.detach() }
        }, 90000)
        const told = (r: MutationRecord) => { const n = r.target as Element; return `${r.type} ${n.nodeName}#${n.id ?? ''}.${n.getAttribute?.('class') ?? ''} ${r.attributeName ?? ''}` }
        const all = { subtree: true, childList: true, attributes: true, characterData: true }
        it('what the page itself changes in the turns after one Approve (a record, not a rule)', async () => {
          await whole(); await turn(600); press(top('approve'), { held: 50 }); expect(lines()).toHaveLength(3)
          const said: string[] = [], from = Date.now.bind(Date), zero = process.hrtime.bigint(); from()
          const o = new MutationObserver(rs => { for (const r of rs) said.push(`${Number((process.hrtime.bigint() - zero) / 1000000n)} ms ${told(r)}`) })
          o.observe(document, all); await turn(600); o.disconnect(); console.log('AFTER ONE APPROVE | ' + [...new Set(said)].slice(0, 40).join(' | '))
        }, 90000)
        it('a stray tap alone changes nothing on the page', async () => {
          await whole(); await turn(600)
          const hear = async (tapped: boolean) => {
            const said: string[] = [], o = new MutationObserver(rs => { said.push(...rs.map(told)) })
            o.observe(document, all); if (tapped) stray(list(), list()); await turn(5); o.disconnect(); return said.join(' | ')
          }
          const seen: string[] = []; for (let i = 0; i < 6; i++) { seen.push((i % 2 ? 'TAP ' : 'no tap ') + await hear(i % 2 === 1)); await turn(150) }
          console.log('SIX LOOKS: ' + seen.join(' ;; ')); expect(seen.filter(x => /^TAP ./.test(x))).toEqual([])
        }, 90000)
        it('the page at rest between the taps: the third is his', async () => {
          await whole(); await turn(600); const p = press(top('approve'), { held: 50 }); await turn(20); p.next(150); stray(list(), list(), { y: 210 }); await turn(20); p.next(500); press(top('refuse'), { y: 210 }); expect(lines()).toHaveLength(2)
        }, 90000)
        it('the stray tap waiting as the decision\'s work ends, so heard before the turns that work left behind: the third is his', async () => {
          await whole(); await turn(600); const began = t; work = 300; press(top('approve'), { held: 50 }); work = 0; expect(lines()).toHaveLength(3)
          stray(list(), list(), { made: began + 150 }); await turn(20); go(began + 800 - t); press(top('approve')); expect(lines()).toHaveLength(2)
        }, 90000)
        it('the stray tap waiting as the decision\'s work ends, so heard before the turns that work left behind: the third is his; the same, but the two week arrows (Shell.tsx) taken off the page first, to show what cost it', async () => {
          await whole(); await turn(600); act(() => { for (const x of ['weekPrev', 'weekNext']) document.getElementById(x)!.removeAttribute('id') }); const began = t; work = 300; press(top('approve'), { held: 50 }); work = 0; expect(lines()).toHaveLength(3)
          stray(list(), list(), { made: began + 150 }); await turn(20); go(began + 800 - t); press(top('approve')); expect(lines()).toHaveLength(2)
        }, 90000)
        /* PART 3 (the same checker, of the second design) */
        it.each([false, true])('P3: the Settings window over Approvals, on a touch screen, closed by a tap beside it on bare Approvals, a decision before it %s: a tap there 0.2 s later decides nothing, at 0.65 s it does', async before => {
          ;(Range.prototype as any).getBoundingClientRect ??= () => new DOMRect(0, 0, 0, 0)
          ;(window as any).matchMedia = (q: string) => ({ matches: /pointer: coarse/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })
          await whole(); await turn(300); if (before) { press(top('approve'), { held: 50 }); await turn(5); go(300) }
          tap(id('settings-open'), t, 600); for (let i = 0; i < 200 && !maybe('settings-sheet'); i++) await act(async () => { await turn(20) })
          expect(maybe('settings-sheet'), 'the premise: up').toBeTruthy(); go(1000); const was = now()
          stray(list(), list()); await act(async () => { await turn(5) }); expect(maybe('settings-sheet'), 'the premise: closed by it').toBeNull()
          go(200); press(top('approve')); expect(now()).toEqual(was); go(450); press(top('approve')); expect(lines()).toHaveLength(before ? 2 : 3)
        }, 90000)
        it('P3: the bell\'s list in the whole app, closed by the second tap of a run: the third waits, and with no list it does not', async () => {
          await whole(); await turn(300); for (const bell of [true, false]) {
            const had = lines().length, p = press(top('approve'), { held: 50 }); await turn(5); if (bell) act(() => { pops.setBellList(true); notify() })
            p.next(150); stray(list(), list()); await turn(5); expect(maybe('bell-list')).toBeNull(); p.next(500); press(top('approve')); expect(lines(), 'bell ' + bell).toHaveLength(had - (bell ? 1 : 2)); go(2000)
          }
        }, 90000)
      })
      describe('whose close is it, and what costs a tap', () => {
        it.each(['.appr-l1', '.appr-btns', '.appr-days'])('LOST? down on the gap, the line slides under the finger, and its click falls on the line\'s inner part (%s): the third tap is his', part => {
          phone(); open({ march: true }); go(1000); const p = press(top('approve'), { held: 50 }); p.next(150); const inner = lines()[0]!.querySelector(part)!; expect(inner).toBeTruthy(); stray(list(), inner)
          p.next(500); press(top('approve')); expect(lines()).toHaveLength(2)
        })
        it('LOST? a busy page: down on the button decided, its click on the next line\'s inner part: the third tap is his', () => {
          phone(); open({ march: true }); go(1000); const b = on('approve'), f = finger(140), s = finger(140)
          f.down(b); go(50); f.up(b); go(100); s.down(b); go(50); s.up(b); f.click(b); expect(lines()).toHaveLength(3); s.click(lines()[0]!.querySelector('.appr-l1')!)
          go(350); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
        })
        it.each([['.appr-line', true], ['.appr-l1', false]] as const)('the same at the OTHER button\'s place, the click on %s of the line come up: his %s (a record of where the line is drawn)', (part, his) => {
          phone(); open({ march: true }); go(1000); const p = press(top('approve'), { held: 50 }); p.next(150); const row = lines()[0]!; stray(list(), part === '.appr-line' ? row : row.querySelector(part)!, { y: 210 })
          p.next(500); press(top('refuse'), { y: 210 }); expect(lines()).toHaveLength(his ? 2 : 3)
        })
        it('the bell opened by a mouse with BOTH fingers down, and closed by the stray one\'s click in the very turn that finger is lifted: charged to it, so the third does nothing', () => {
          open({ march: true }); go(1000); render(<BellList />); const p = press(top('approve')), a = finger(140), c = finger(140)
          p.next(150); a.down(list()); p.next(500); c.down(on('approve')); act(() => { pops.setBellList(true); notify() }); a.up(list()); a.click(list()); expect(maybe('bell-list')).toBeNull()
          const was = now(); p.next(550); c.up(on('approve')); c.click(on('approve')); expect(now()).toEqual(was)
        })
        it('[LW-DOUBLETAP-LEFTOVERS] 20 is no wider: the bell closed on a line\'s bare part: that line is his at once, the one beside it is not', () => {
          open(); go(1000); render(<BellList />); act(() => { pops.setBellList(true); notify() }); stray(lines()[1]!, lines()[1]!, { y: 165 }); const was = now()
          go(150); tap(on('approve'), t, 150); expect(now(), 'the line above').toEqual(was); go(50); tap(on('approve', 1), t, 170); expect(lines()).toHaveLength(2)
        })
        it('a passing note of the app, faded, taken off the page by the next decision, a stray tap between: nobody loses a tap', async () => {
          open({ march: true }); go(1000); act(() => { toast('Saved', undefined) }); document.getElementById('toastEl')!.style.opacity = '0'
          const began = t, b = on('approve'), f = finger(140); f.down(b); go(50); f.up(b); const s = finger(140); go(100); s.down(b); go(50); s.up(b); f.click(b); expect(document.getElementById('toastEl')).toBeNull(); s.click(list()); await turn(5)
          go(began + 560 - t); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
        })
        it('Approvals left for the grid and come back to: a close before it, and a miss before it, are asked as ever', () => {
          open(); go(1000); render(<BellList />); act(() => { pops.setBellList(true); notify() }); stray(list(), list()); act(() => setApprMode('bar')); go(50); act(() => setApprMode('page')); const was = now()
          go(200); tap(on('approve'), t, 140); expect(now()).toEqual(was); go(700); tap(on('approve'), t, 140); expect(lines()).toHaveLength(2)
        })
      })
    })
  })
})
