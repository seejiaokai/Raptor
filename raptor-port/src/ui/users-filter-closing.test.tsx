// @vitest-environment jsdom
/* A PRESS BESIDE THE FILTER'S OPEN PANEL ONLY CLOSES IT AND PRESSES NOTHING ELSE (Admin → Users; his D4811, 30 Dec 26). Until then the same press
   was heard by what he pressed too, and the tests here said so (the search word, his name, a heading, his Role, "Add person", a link of the top
   bar): turned with the ruling. What he pressed needs a press of its own, and for half a second after the closing press the same spot presses nothing,
   whatever stands there (a few hours of that day a quick second press was heard on what had stood in plain sight; those tests turned with it). The
   half second's edges and what ends it: users-filter-half-second.test.tsx. jsdom lays nothing out, so the controls are handed their places; a press
   is a mouse's whole press, as a browser sends it. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, PID } from '../test-support/msq-world'
import { $, app, doing, escape, goAdmin, guardTeardown, press, typeIn } from '../test-support/msq-guard-testkit'
import { archivePerson } from '../leavewar/sync'
import { PEOPLE } from '../engine/people'
import { escCloses } from './sheetfocus'

useMsqWorld()
const pointed = document.elementFromPoint
const stamp = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp')!
let ticking = false
afterEach(async () => {
  vi.useRealTimers(); vi.restoreAllMocks(); document.elementFromPoint = pointed
  ticking = false; Object.defineProperty(Event.prototype, 'timeStamp', stamp)
  await guardTeardown()
})
/* the test's own clock from the first press on, for the guard counts from the time written on each */
const clock = () => {
  if (ticking) return
  ticking = true
  Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get: () => performance.now() })
  vi.useFakeTimers({ now: Date.now(), toFake: ['Date', 'performance', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
}
const later = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
const POINT = (x: number, y: number) => ({ bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 })
/* a whole press, its mousedown sent only where the pointerdown was not refused; what the thing pressed heard of it */
async function mouse(el: Element, x: number, y: number, n = 1): Promise<{ down: boolean; click: boolean }> {
  clock()
  let down = false, click = false
  const hd = (e: Event) => { down = !e.defaultPrevented }, hc = () => { click = true }
  el.addEventListener('mousedown', hd); el.addEventListener('click', hc)
  await act(async () => {
    const M = (t: string) => new MouseEvent(t, { bubbles: true, cancelable: true, detail: n, clientX: x, clientY: y, button: 0 })
    const ok = el.dispatchEvent(new PointerEvent('pointerdown', POINT(x, y))); if (ok) el.dispatchEvent(M('mousedown'))
    el.dispatchEvent(new PointerEvent('pointerup', POINT(x, y))); if (ok) el.dispatchEvent(M('mouseup'))
    el.dispatchEvent(M('click'))
  })
  el.removeEventListener('mousedown', hd); el.removeEventListener('click', hc)
  await later(80)
  return { down, click }
}
type Box = [() => Element | null, number, number, number, number]
const seen = (el: Element | null) => !!el && !el.closest('.adm-panel:not(.on)')
const place = (...boxes: Box[]) => {
  const real = Element.prototype.getBoundingClientRect
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const b = boxes.find(([el]) => el() === this)
    return b ? new DOMRect(b[1], b[2], b[3], b[4]) : real.call(this)
  })
  document.elementFromPoint = (x, y) => boxes.find(([el, l, t, w, h]) => seen(el()) && x >= l && x < l + w && y >= t && y < t + h)?.[0]() ?? document.body
}
const at = (x: number, y: number, n = 1) => mouse(document.elementFromPoint(x, y)!, x, y, n)
const BOTH = { down: true, click: true }, NOTHING = { down: false, click: false }
const panel = () => $('#accFilterPanel')
const name = (pid: string) => $(`#page-admin .acc-row[data-person="${pid}"] .acc-tap`)
const openRow = () => $('#page-admin .acc-row.od-row-on')?.dataset.person ?? null
const users = async (open = true) => { await app('saber'); await goAdmin(); if (open) { await press($('#accFilter'), 'Filter'); expect(panel(), 'premise').not.toBeNull() } }
/* the panel as it hangs, over whatever lies under it */
const PANEL: Box = [panel, 550, 111, 380, 237]

describe('D4811: the panel open, a press beside it only closes it; pressed again at once, nothing; half a second on, it is his own', () => {
  it('a word in the search box: the panel shut, both halves of a double-click are heard, as ever', async () => {
    await users(false); await typeIn('#accFind', 'ran')
    place([() => $('#accFind'), 465, 69, 365, 36], PANEL)
    expect(await at(500, 87), 'the first').toEqual(BOTH); expect(await at(501, 87, 2), 'the second').toEqual(BOTH)
  })
  it('the search box', async () => {
    await users(false); await typeIn('#accFind', 'ran'); await press($('#accFilter'), 'Filter')
    place([() => $('#accFind'), 465, 69, 365, 36], PANEL)
    expect(await at(500, 87), 'the first').toEqual(NOTHING); expect(panel(), 'closed').toBeNull()
    expect(await at(501, 87, 2), 'the second').toEqual(NOTHING)
    await later(700); expect(await at(501, 87), 'a press of its own').toEqual(BOTH)
  })
  it.each([['under the panel', 349, 352], ['half covered by it, pressed where it shows', 242, 243]] as const)('his name, %s: not opened, nor by a quick second press; then opened', async (_, top, y) => {
    await users(); place(PANEL, [() => name(PID.ranger), 465, top, 386, 36])
    await at(545, y); expect([openRow(), panel()]).toEqual([null, null])
    await at(546, y + 1, 2); expect(openRow(), 'the second').toBeNull()
    await later(700); await at(546, y + 1); expect(openRow(), 'a press of its own').toBe(PID.ranger)
  })
  it('a heading that stands folded: still folded, by a quick second press too; then unfolded', async () => {
    await app('saber'); await doing(() => { expect(archivePerson(PID.ranger).bad).toBeNull() })
    await goAdmin(); await press($('#accFilter'), 'Filter')
    place(PANEL, [() => $('#accArchToggle'), 300, 700, 400, 30])
    await at(400, 710); expect([panel(), !!name(PID.ranger)], 'the panel gone, nothing unfolded').toEqual([null, false])
    await at(401, 710, 2); expect(!!name(PID.ranger), 'the second').toBe(false)
    await later(700); await at(401, 710); expect(!!name(PID.ranger), 'unfolded').toBe(true)
  })
  it('a list, his Role in an open row: his row stays open, the list hears a press of its own', async () => {
    await app('saber'); await goAdmin(); await press(name(PID.ranger), 'his row'); await press($('#accFilter'), 'Filter')
    place(PANEL, [() => $('#accEdRole'), 300, 400, 200, 36])
    expect(await at(400, 410), 'the first').toEqual(NOTHING); expect([panel(), openRow()]).toEqual([null, PID.ranger])
    expect(await at(401, 410, 2), 'the second').toEqual(NOTHING)
    await later(700); expect(await at(401, 410), 'a press of its own').toEqual(BOTH)
  })
  it('“Add person”: nobody added, by a quick second press either; a press of its own adds him, and that one’s second half answers nothing more', async () => {
    await app('saber'); await goAdmin(); await press($('#accAddOpen'), '+ Add a person')
    await typeIn('#accAddCs', 'Nova'); await typeIn('#accAddIni', 'NV'); await typeIn('#accAddSeat', 'FCP'); await typeIn('#accAddCat', 'C')
    await press($('#accFilter'), 'Filter')
    const novas = () => Object.values(PEOPLE as Record<string, { cs?: string }>).filter(x => x.cs === 'Nova').length
    place(PANEL, [() => $('#accAdd'), 346, 512, 100, 36])
    expect(await at(400, 530), 'the first').toEqual(NOTHING); expect([novas(), panel()]).toEqual([0, null])
    expect(await at(401, 530, 2), 'the second').toEqual(NOTHING); expect(novas()).toBe(0)
    await later(700); expect(await at(401, 530), 'a press of its own').toEqual(BOTH); expect(novas()).toBe(1)
    expect((await at(402, 531, 2)).click, 'its second half').toBe(false); expect(novas()).toBe(1)
  })
  it('the keys go back to the Filter button where they stood in the panel, and stay where they were elsewhere', async () => {
    await users(); act(() => { $('#accFilterPanel [data-ftick="seat:Pilots"]')!.focus() })
    await mouse(document.body, 300, 600); expect([panel(), document.activeElement?.id]).toEqual([null, 'accFilter'])
    /* (waited for: a press 80 ms on was eaten with the closing one, so the panel never opened again and this half proved nothing) */
    await later(700); await press($('#accFilter'), 'Filter'); expect(panel(), 'premise: open again').not.toBeNull(); act(() => { $('#accFind')!.focus() })
    await mouse(document.body, 300, 600); expect([panel(), document.activeElement?.id]).toEqual([null, 'accFind'])
  })
  it('a question standing in front, raised by the keys: the press is its answer’s, and the panel goes', async () => {
    await users()
    const card = document.createElement('div'), yes = document.createElement('button'); card.className = 'askcard'; card.append(yes); document.body.append(card)
    /* (a card of the test's own, in the app's one Escape list as every card is) */
    const off = escCloses(() => card, () => {}, null)
    try { expect(await mouse(yes, 400, 400)).toEqual(BOTH); expect(panel()).toBeNull() } finally { off(); card.remove() }
  })
  it('a tick, “Clear all” and the button are the panel’s own: each pressed at once', async () => {
    await users(); const pilots = () => $('#accFilterPanel [data-ftick="seat:Pilots"]')!
    expect(await mouse(pilots(), 600, 200)).toEqual(BOTH); expect(pilots().className).toContain('on')
    expect(await mouse($('#accFilterClear')!, 700, 330)).toEqual(BOTH); expect(pilots().className).not.toContain('on')
    expect(await mouse($('#accFilter')!, 880, 87)).toEqual(BOTH); expect(panel()).toBeNull()
  })
})
it('Users left by the keys with the panel open, and come back to: the panel is shut, its tick and its count kept', async () => {
  await users(); await press($('#accFilterPanel [data-ftick="seat:Pilots"]'), 'Pilots')
  const card = (w: string) => [...document.querySelectorAll<HTMLElement>('.adm-cat')].find(el => el.textContent?.startsWith(w))!
  await act(async () => { fireEvent.click(card('Squadrons'), { detail: 0 }) }); expect($('#admSquadrons.on'), 'premise').not.toBeNull()
  await act(async () => { fireEvent.click(card('Users'), { detail: 0 }) }); expect($('#admUsers.on'), 'premise').not.toBeNull()
  expect([panel(), $('#accFilter')!.textContent]).toEqual([null, 'Filter · 1'])
})
describe('nothing is held against a later press', () => {
  it('a press beside that makes no click (a scroll) is forgotten: a press on bare ground later sets nothing', async () => {
    await users(); clock()
    await act(async () => {
      document.body.dispatchEvent(new PointerEvent('pointerdown', POINT(300, 600))); document.body.dispatchEvent(new PointerEvent('pointercancel', POINT(300, 600)))
    })
    expect(panel(), 'closed').toBeNull()
    await later(1000); await mouse(document.body, 400, 400); await mouse(name(PID.hunter)!, 402, 400)
    expect(openRow()).toBe(PID.hunter)
  })
  it.each([false, true])('Squadrons by the keys, the panel left open: a click beside “+ New squadron”, then on it, opens its form (the panel open: %s)', async open => {
    await users(); if (!open) await escape()
    clock()
    const sq = [...document.querySelectorAll<HTMLElement>('.adm-cat')].find(el => el.textContent?.startsWith('Squadrons'))!
    await act(async () => { sq.focus(); if (fireEvent.keyDown(sq, { key: 'Enter' })) fireEvent.click(sq, { detail: 0 }); fireEvent.keyUp(sq, { key: 'Enter' }) })
    await later(700)
    const btn = () => $('#admSquadrons.on #sqNew')
    expect(btn(), 'premise: Squadrons shown').not.toBeNull()
    place([btn, 410, 310, 130, 36], [() => btn()?.parentElement ?? null, 410, 310, 600, 36])
    await at(550, 328); expect($('#sqNewNum')).toBeNull()
    await at(529, 328); expect($('#sqNewNum'), 'the unmoved button').not.toBeNull()
  })
  it.each([false, true])('another page from the top bar, then the link beside it, unmoved (the panel open: %s)', async open => {
    await users(); if (!open) await escape()
    const link = (p: string) => () => $(`#topnav [data-page="${p}"]`)
    place([link('quals'), 460, 12, 60, 32], [link('logic'), 522, 12, 60, 32], PANEL)
    await at(532, 28); expect([!!$('#page-logic.on'), panel()], 'the first: Logic, but only the panel shut where it stood').toEqual([!open, null])
    if (open) { await at(510, 28); expect($('#page-quals.on'), 'the second: nothing').toBeNull(); await later(700) }
    await at(510, 28); expect($('#page-quals.on'), 'Quals').not.toBeNull()
  })
})

/* A PRESS THAT SENDS NO CLICK (a greyed button, a slide, a long press) UNCOVERS WHAT THE PANEL HELD ALL THE SAME: what follows is judged from the press's
   let-go, which every press has that the browser did not take for a scroll (two blind designs, 29 Dec 26, D4597: a phone opened another man's row) */
describe('a first press that sends no click: what the panel covered is not pressed by its second half', () => {
  type Kind = { type?: 'mouse' | 'touch' | 'pen'; button?: number; id?: number; primary?: boolean }
  const P = (t: string, x: number, y: number, k: Kind = {}) =>
    new PointerEvent(t, { ...POINT(x, y), pointerType: k.type ?? 'mouse', button: k.button ?? 0, pointerId: k.id ?? 1, isPrimary: k.primary ?? true })
  const C = (x: number, y: number) => new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y })
  /* its down and its let-go, and nothing more */
  const noClick = async (x: number, y: number, k: Kind = {}, upx = x, upy = y) => {
    clock(); const el = document.elementFromPoint(x, y)!
    await act(async () => { el.dispatchEvent(P('pointerdown', x, y, k)) })
    await act(async () => { (document.elementFromPoint(upx, upy) ?? el).dispatchEvent(P('pointerup', upx, upy, k)) })
    await later(80)
  }
  /* a whole press by a mouse, a finger or a pen: refused at its down, it sends no click */
  const whole = async (x: number, y: number, k: Kind = {}) => {
    clock(); const el = document.elementFromPoint(x, y)!
    await act(async () => { const ok = el.dispatchEvent(P('pointerdown', x, y, k)); el.dispatchEvent(P('pointerup', x, y, k)); if (ok) el.dispatchEvent(C(x, y)) })
    await later(80)
  }
  /* his own name, greyed: nobody opens his own row */
  const own = () => [...document.querySelectorAll<HTMLButtonElement>('#page-admin .acc-tap')].find(b => b.disabled) ?? null
  /* his greyed name just under the panel's foot; another man's just above it, behind the panel */
  const lay = () => { place(PANEL, [own, 465, 349, 386, 32], [() => name(PID.ranger), 552, 300, 299, 32]); expect(own(), 'premise: a greyed name').not.toBeNull() }

  it.each(['mouse', 'touch', 'pen'] as const)('a greyed name (%s), then the name it uncovered, and a third press: not opened; half a second on it is', async type => {
    await users(); lay()
    await noClick(580, 350, { type }); expect(panel(), 'closed').toBeNull()
    await whole(580, 331, { type }); expect(openRow(), 'the second').toBeNull()
    await whole(581, 330, { type }); expect(openRow(), 'a third').toBeNull()
    await later(700); await whole(580, 331, { type }); expect(openRow(), 'a press of its own').toBe(PID.ranger)
  })
  it('a slide or a long press on bare ground, then what the panel covered', async () => {
    await users(); lay()
    await noClick(545, 320, { type: 'touch' }, 545, 338); expect(panel(), 'closed').toBeNull()
    await whole(560, 320, { type: 'touch' }); expect(openRow()).toBeNull()
  })
  it('a second finger let go first does not spend it', async () => {
    await users(); lay(); clock()
    const t = document.elementFromPoint(580, 350)!, second = { type: 'touch', id: 6, primary: false } as const
    await act(async () => { t.dispatchEvent(P('pointerdown', 580, 350, { type: 'touch', id: 5 })) })
    await act(async () => { document.body.dispatchEvent(P('pointerdown', 100, 700, second)); document.body.dispatchEvent(P('pointerup', 100, 700, second)) })
    await act(async () => { t.dispatchEvent(P('pointerup', 580, 350, { type: 'touch', id: 5 })) }); await later(80)
    await whole(580, 331, { type: 'touch', id: 7 }); expect(openRow()).toBeNull()
  })
  it('the page busy, the second press down before the first one’s click is heard: what it uncovered is not opened', async () => {
    await users(); place(PANEL, [() => name(PID.hunter), 465, 349, 386, 32], [() => name(PID.ranger), 552, 300, 299, 32]); clock()
    const a = name(PID.hunter)!, b = name(PID.ranger)!; let ok = true
    await act(async () => { a.dispatchEvent(P('pointerdown', 580, 350, { type: 'touch' })) })
    await act(async () => { a.dispatchEvent(P('pointerup', 580, 350, { type: 'touch' })) }); await later(90)
    await act(async () => { ok = b.dispatchEvent(P('pointerdown', 580, 331, { type: 'touch', id: 2 })); b.dispatchEvent(P('pointerup', 580, 331, { type: 'touch', id: 2 })) })
    await act(async () => { a.dispatchEvent(C(580, 350)); if (ok) b.dispatchEvent(C(580, 331)) })
    expect([ok, openRow()], 'nor the first name, whose press only shut the panel').toEqual([false, null])
  })
  it('his greyed name twice, a phone handing the second tap to the name the panel covered: it never lands', async () => {
    await users(); lay()
    await noClick(580, 350, { type: 'touch' }); clock()
    const el = document.elementFromPoint(580, 350)!; let ok = true
    await act(async () => { ok = el.dispatchEvent(P('pointerdown', 580, 350, { type: 'touch', id: 2 })); el.dispatchEvent(P('pointerup', 580, 350, { type: 'touch', id: 2 })) })
    expect(ok, 'refused as it lands').toBe(false)
    await act(async () => { name(PID.ranger)!.dispatchEvent(C(580, 345)) }); expect(openRow()).toBeNull()
  })
  it('the live name beside the greyed one, which stood there unmoved: not opened at once; half a second on it is', async () => {
    await users(); place(PANEL, [own, 465, 349, 386, 32], [() => name(PID.ranger), 465, 383, 386, 32])
    await noClick(500, 375); await whole(500, 392); expect(openRow(), 'the second').toBeNull()
    await later(700); await whole(500, 392); expect(openRow(), 'a press of its own').toBe(PID.ranger)
  })
  it('bare ground beside the panel tapped twice, a phone handing the second to a button near it: refused as it lands', async () => {
    await users(); lay()
    await noClick(545, 320, { type: 'touch' }); expect(panel(), 'closed').toBeNull()
    let ok = true
    await act(async () => { ok = document.elementFromPoint(546, 321)!.dispatchEvent(P('pointerdown', 546, 321, { type: 'touch', id: 2 })) })
    expect(ok).toBe(false)
  })
  it('one finger on the panel, a second beside it: the panel stays', async () => {
    await users(); clock()
    await act(async () => { panel()!.dispatchEvent(P('pointerdown', 700, 200, { type: 'touch', id: 5 })); document.body.dispatchEvent(P('pointerdown', 100, 700, { type: 'touch', id: 6, primary: false })) })
    expect(panel()).not.toBeNull()
  })
  it('no ordinary press is lost: a scroll, then at once a tap on what it uncovered', async () => {
    await users(); lay(); clock()
    await act(async () => { document.body.dispatchEvent(P('pointerdown', 545, 320, { type: 'touch' })); document.body.dispatchEvent(P('pointercancel', 545, 320, { type: 'touch' })) })
    expect(panel(), 'closed').toBeNull()
    await whole(560, 320, { type: 'touch' }); expect(openRow()).toBe(PID.ranger)
  })
  it('the right button beside the panel, twice: the second is not refused', async () => {
    await users(); lay()
    await noClick(545, 320, { button: 2 }); expect(panel(), 'closed').toBeNull()
    let ok = false; const el = document.elementFromPoint(560, 320)!
    await act(async () => { ok = el.dispatchEvent(P('pointerdown', 560, 320, { button: 2 })); el.dispatchEvent(P('pointerup', 560, 320, { button: 2 })) })
    expect(ok).toBe(true)
  })
})

/* A PHONE'S BROWSER HANDS A TAP TO THE NEAREST BUTTON, a few pixels off, and looks for it once the panel has gone: one tap on bare ground just under the
   panel's foot refused the man whose "Refuse" it covered (pressed in the copy of Safari, 29 Dec 26, the live app too) */
describe('the click of the very press that shuts the panel, moved by a phone’s browser', () => {
  const FINGER = { ...POINT(560, 351), pointerType: 'touch' }
  /* the down and the let-go on `from`, the click on `to` */
  const moved = async (from: Element, to: Element, x: number, y: number) => {
    clock()
    await act(async () => { from.dispatchEvent(new PointerEvent('pointerdown', FINGER)); from.dispatchEvent(new PointerEvent('pointerup', FINGER)) })
    await act(async () => { to.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y })) })
    await later(80)
  }
  it('a name the panel covered is not opened; pressed itself, it is', async () => {
    await users(); place(PANEL, [() => name(PID.ranger), 465, 314, 386, 32])
    await moved(document.body, name(PID.ranger)!, 560, 344); expect([panel(), openRow()]).toEqual([null, null])
    await later(700); await at(560, 330); expect(openRow(), 'a press of its own').toBe(PID.ranger)
  })
  it('nor a name in plain sight (D4811); pressed itself, later, it is', async () => {
    await users(); place(PANEL, [() => name(PID.ranger), 465, 353, 386, 32])
    await moved(document.body, name(PID.ranger)!, 560, 361); expect([panel(), openRow()]).toEqual([null, null])
    await later(700); await at(560, 361); expect(openRow()).toBe(PID.ranger)
  })
  it('handed to the Filter button itself: the panel stays shut', async () => {
    await users(); place(PANEL, [() => $('#accFilter'), 838, 69, 92, 36])
    await moved(document.body, $('#accFilter')!, 839, 80); expect(panel()).toBeNull()
  })
  it('a slow phone: its touch’s end refused, so the browser makes no click of it, whatever is tapped next', async () => {
    await users(); clock()
    const end = new Event('touchend', { bubbles: true, cancelable: true })
    await act(async () => { document.body.dispatchEvent(new PointerEvent('pointerdown', FINGER)); document.body.dispatchEvent(new PointerEvent('pointerup', FINGER)); document.body.dispatchEvent(end) })
    expect([end.defaultPrevented, panel()]).toEqual([true, null])
  })
  it('the panel shut: a tap handed to a name beside it opens it, as ever', async () => {
    await users(false); place([() => name(PID.ranger), 465, 314, 386, 32])
    await moved(document.body, name(PID.ranger)!, 560, 344); expect(openRow()).toBe(PID.ranger)
  })
  it('a click a key makes meanwhile is his own', async () => {
    await users(); place(PANEL, [() => name(PID.ranger), 465, 314, 386, 32]); clock()
    await act(async () => { document.body.dispatchEvent(new PointerEvent('pointerdown', FINGER)); document.body.dispatchEvent(new PointerEvent('pointerup', FINGER)) })
    await act(async () => { fireEvent.click(name(PID.ranger)!, { detail: 0 }) }); expect(openRow()).toBe(PID.ranger)
  })
})
