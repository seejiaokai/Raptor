// @vitest-environment jsdom
/* WHO KEEPS TAB, WHAT IS CARRIED IN THE HAND, AND THE SECOND HALF OF A DOUBLE TAP: three rules of the app's one list (ui/sheetfocus.ts), alone
   (chat 530, 23 Dec 26). Every window is held to the first by its name in the escmembers files; here are the cases of two up at once.
   - Tab is kept by what draws a shade (ui/layers.ts blocks), by nothing it says of itself; and the keys come back as it closes.
   - A thing in the hand answers Escape first, and letting go then presses nothing.
   - What took the page away and was closed by a press in it: the second tap of the same double tap presses nothing behind it (his lesson 51). */
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { escCloses, escHeld, useStands } from './sheetfocus'
import { eatAnswerTwin, resetAnswerTwin } from './AskCard'

const offs: (() => void)[] = []
const put = (html: string, into: HTMLElement = document.body) => { into.insertAdjacentHTML('beforeend', html); return into.lastElementChild as HTMLElement }
const join = (el: HTMLElement, more: Parameters<typeof escCloses>[3] = {}) => { offs.push(escCloses(() => el, () => el.remove(), null, more)); return el }
const two = '<button>one</button><button>two</button>'
const tab = (from: HTMLElement, shiftKey = false) => { from.focus(); return fireEvent.keyDown(from, { key: 'Tab', shiftKey }) }
let page: HTMLElement
beforeEach(() => { page = put('<button>page</button>') })
afterEach(() => { cleanup(); offs.splice(0).forEach(f => f()); document.body.innerHTML = ''; resetAnswerTwin(); vi.restoreAllMocks() })

describe('Tab', () => {
  const pop = () => join(put(`<div class="airpop">${two}</div>`))
  it('kept by a window with a shade of its own, both ways round', () => {
    const w = pop(), [a, b] = [...w.querySelectorAll('button')] as unknown as [HTMLElement, HTMLElement]
    expect(tab(page)).toBe(false); expect(document.activeElement).toBe(a)
    expect(tab(b)).toBe(false); expect(document.activeElement).toBe(a)
    expect(tab(a, true)).toBe(false); expect(document.activeElement).toBe(b)
  })
  it('kept where the shade is drawn just before it', () => {
    put('<div class="overlay"></div>')
    const w = join(put(`<div class="floatwin">${two}</div>`))
    expect(tab(page)).toBe(false); expect(w.contains(document.activeElement)).toBe(true)
  })
  it('kept by one with nothing in it to press (the war\'s Legend): the thing itself has the keys', () => {
    put('<div class="umscrim"></div>')
    const w = join(put('<div class="leglist">words</div>'))
    expect(tab(page)).toBe(false); expect(document.activeElement).toBe(w)
  })
  /* the jump to a week, pressed in a real browser: a month's days are one stop, and Tab from it walked out under the shade */
  it('what Tab never comes to is not the last stop', () => {
    const w = join(put('<div class="airpop"><button>one</button><button>today</button><button tabindex="-1">another day</button></div>')), [a, b] = [...w.querySelectorAll('button')] as unknown as [HTMLElement, HTMLElement]
    expect(tab(b)).toBe(false); expect(document.activeElement).toBe(a)
    expect(tab(a, true)).toBe(false); expect(document.activeElement).toBe(b)
  })
  it('left alone by a movable window over the working page (his D641)', () => {
    const w = join(put(`<div class="floatwin">${two}</div>`), { win: true })
    expect([tab(page), tab(w.lastElementChild as HTMLElement)]).toEqual([true, true])
  })
  it('a movable window opened over one with a shade keeps it too: the keys go round in it, never onto the page behind the shade', () => {
    const under = pop()
    const w = join(put(`<div class="floatwin">${two}</div>`), { win: true }), [a, b] = [...w.querySelectorAll('button')] as unknown as [HTMLElement, HTMLElement]
    expect(tab(b)).toBe(false); expect(document.activeElement).toBe(a)
    expect(tab(a, true)).toBe(false); expect(document.activeElement).toBe(b)
    expect(tab(page), 'the keys on the page: into the one whose shade it is').toBe(false); expect(under.contains(document.activeElement)).toBe(true)
  })
  it('…and with the keys back in the older one, they go round in that', () => {
    const under = pop(); join(put(`<div class="floatwin">${two}</div>`), { win: true })
    const [a, b] = [...under.querySelectorAll('button')] as unknown as [HTMLElement, HTMLElement]
    expect(tab(b)).toBe(false); expect(document.activeElement).toBe(a)
  })
})

describe('the keys as it closes', () => {
  function Door() {
    const [up, setUp] = useState(false), box = useRef<HTMLDivElement>(null)
    useStands(box, up, () => setUp(false))
    return <><input data-testid="words" onKeyDown={e => { if (e.key === 'F2') setUp(true) }} />
      {/* eslint-disable-next-line react-doctor/no-autofocus -- a question's safe answer holds the keys, as the app's do */}
      {up && <div className="airpop" ref={box}><button type="button" data-testid="keep" autoFocus onClick={() => setUp(false)}>Keep editing</button></div>}</>
  }
  const open = () => { render(<Door />); const w = screen.getByTestId('words'); act(() => { w.focus() }); act(() => { fireEvent.keyDown(w, { key: 'F2' }) }); expect(document.activeElement).toBe(screen.getByTestId('keep')); return w }
  it.each([['its own answer', () => fireEvent.click(screen.getByTestId('keep'))], ['Escape', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })]])('by %s: back in the box he was typing in', (_n, way) => {
    const w = open()
    act(() => { way() })
    expect(document.activeElement).toBe(w)
  })
  /* the war's Settings goes as "Events…" in it opens the Events list; a menu as its item opens a window */
  it('opened from inside a thing that went as it opened: back where that one would have given them', () => {
    function Swap() {
      const [on, setOn] = useState<'a' | 'b' | null>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
      useStands(a, on === 'a', () => setOn(null)); useStands(b, on === 'b', () => setOn(null))
      return <><button type="button" data-testid="door" onClick={() => setOn('a')}>door</button>
        {on === 'a' && <div className="airpop" ref={a}><button type="button" data-testid="next" onClick={() => setOn('b')}>next</button></div>}
        {on === 'b' && <div className="airpop" ref={b}><button type="button" data-testid="last">last</button></div>}</>
    }
    render(<Swap />)
    for (const id of ['door', 'next', 'last']) act(() => { screen.getByTestId(id).focus(); fireEvent.click(screen.getByTestId(id)) })
    act(() => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    expect(document.activeElement).toBe(screen.getByTestId('door'))
  })
  it('never taken from where they went meanwhile', () => {
    open()
    act(() => { page.focus(); fireEvent.keyDown(page, { key: 'Escape' }) })
    expect(document.activeElement).toBe(page)
  })
})

describe('carried in the hand', () => {
  const at = { pointerId: 1, pointerType: 'mouse', isPrimary: true, bubbles: true }
  it('Escape puts it back, and letting go presses nothing; the next press is his own', async () => {
    const back = vi.fn(), pressed = vi.fn()
    page.addEventListener('click', pressed)
    fireEvent.pointerDown(page, at)
    const off = escHeld(() => { off(); back() })
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(back).toHaveBeenCalledTimes(1)
    fireEvent.pointerUp(page, at); fireEvent.click(page, { detail: 1 })
    expect(pressed).not.toHaveBeenCalled()
    fireEvent.pointerDown(page, at); fireEvent.pointerUp(page, at); fireEvent.click(page, { detail: 1 })
    expect(pressed).toHaveBeenCalledTimes(1)
  })
})

describe('the second half of a double tap', () => {
  const tapAt = (n: Element, kind = 'touch', x = 40) => {
    const p = { pointerId: 1, pointerType: kind, isPrimary: true, clientX: x, clientY: 40, button: 0 }
    fireEvent.pointerDown(n, p); fireEvent.pointerUp(n, p); fireEvent.click(n, { clientX: x, clientY: 40, detail: 1 })
  }
  const shut = (cls: string, kind: string) => {
    vi.spyOn(performance, 'now').mockReturnValue(1000)
    const behind = vi.fn(), w = put(`<div class="${cls}"><button>Back</button></div>`)
    page.addEventListener('click', behind); page.addEventListener('pointerdown', behind)
    const off = escCloses(() => w, () => {}, null, cls === 'floatwin' ? { win: true } : {})
    w.firstElementChild!.addEventListener('click', () => { w.remove(); off() })
    tapAt(w.firstElementChild!, kind)
    return behind
  }
  it.each(['touch', 'mouse'])('on an answer of what took the page away (%s): nothing behind it is pressed; a third is his own', kind => {
    const behind = shut('airpop', kind)
    tapAt(page, kind)
    expect(behind).not.toHaveBeenCalled()
    tapAt(page, kind)
    expect(behind).toHaveBeenCalled()
  })
  it('a window that also asks for it by hand, at once or later, changes nothing', async () => {
    const behind = shut('airpop', 'touch')
    eatAnswerTwin(); await new Promise(r => setTimeout(r, 5)); eatAnswerTwin()
    tapAt(page)
    expect(behind).not.toHaveBeenCalled()
  })
  it('a press somewhere else goes through', () => {
    const behind = shut('airpop', 'touch')
    tapAt(page, 'touch', 200)
    expect(behind).toHaveBeenCalled()
  })
  it('a movable window took nothing away: the next press behind it is his own', () => {
    const behind = shut('floatwin', 'mouse')
    tapAt(page, 'mouse')
    expect(behind).toHaveBeenCalled()
  })
  it('closed by a key, there is no second half', () => {
    vi.spyOn(performance, 'now').mockReturnValue(1000)
    const behind = vi.fn(), w = put('<div class="airpop"><button>Back</button></div>')
    page.addEventListener('click', behind)
    const off = escCloses(() => w, () => { w.remove(); off() })
    tapAt(w)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    tapAt(page)
    expect(behind).toHaveBeenCalledTimes(1)
  })
})
