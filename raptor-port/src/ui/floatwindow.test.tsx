// @vitest-environment jsdom
/* THE WINDOWS SHELL — one body for every window of the Inputs / SANS calendar job (the build plan
   docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md §3.7; owner D641, 7 Oct 26: "all those pop up windows …
   should be able to drag around and the background still works (clickable editable) when this window is up").

   `FloatWin` is a SHELL over the app's one movable-window helper (ui/floatwin.ts — where a window sits, the drag, the
   phone layout, which window is in front): a title bar it is dragged by, ✕, `role="dialog"` that is NOT modal — no
   veil, no close on a press outside, no keyboard held inside; focus moved in on opening and back to the opener on
   closing; a press brings a window to the front; Escape closes the front one. It closes by its ✕, by Escape, or by the
   button that finishes it — the caller's. Days, the calendars' settings, a day opened on a calendar and the input
   editor on the Inputs page are built on it in the steps that follow; this file is the shell alone. */
import './escape'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { FloatWin } from './FloatWindow'
import { _resetFloatWins, bringForward } from './winorder'
import { frontWin } from './floatwin'

afterEach(() => { cleanup(); _resetFloatWins() })

function Page({ onClose = () => {}, two = false, onOther = () => {} }: { onClose?: () => void; two?: boolean; onOther?: () => void }) {
  const [open, setOpen] = useState(false)
  const [n, setN] = useState(0)
  return (
    <div>
      <button data-testid="opener" onClick={() => setOpen(true)}>open</button>
      <button data-testid="behind" onClick={() => setN(x => x + 1)}>pressed {n}</button>
      <input data-testid="behind-box" defaultValue="" />
      {open && (
        <FloatWin id="days" title="Days" sub="admins only" testid="win-days" onClose={() => { onClose(); setOpen(false) }}>
          <button data-testid="in1">one</button><button data-testid="in2">two</button>
        </FloatWin>
      )}
      {open && two && (
        <FloatWin id="other" title="Settings" testid="win-other" onClose={onOther}><button data-testid="o1">x</button></FloatWin>
      )}
    </div>
  )
}
const open = () => fireEvent.click(screen.getByTestId('opener'))
const win = (id = 'win-days') => screen.getByTestId(id)

describe('the shell', () => {
  it('is a dialog that says it is NOT modal, named by its title, with a bar and a ✕', () => {
    render(<Page />); open()
    const w = win()
    expect(w.getAttribute('role')).toBe('dialog')
    expect(w.getAttribute('aria-modal')).toBe('false')
    expect(w.getAttribute('aria-label')).toBe('Days')
    expect(w.className).toContain('floatwin')
    expect(w.querySelector('.win-bar .win-ttl')!.textContent).toBe('Daysadmins only')
    expect(w.querySelector('.win-bar .win-ttl small')!.textContent).toBe('admins only')
    expect(w.querySelector('.win-bar .win-grip')).toBeTruthy()
    expect(screen.getByTestId('win-days-x').getAttribute('aria-label')).toBe('Close Days')
    expect(w.querySelector('.win-body [data-testid="in1"]')).toBeTruthy()
  })
  it('draws no veil, and the page behind it still works: a press there acts on the page and the window stays', () => {
    const onClose = vi.fn()
    render(<Page onClose={onClose} />); open()
    expect(document.querySelector('.sheetscrim, .scrim, [data-testid="sheet-scrim"]')).toBeNull()
    fireEvent.pointerDown(screen.getByTestId('behind')); fireEvent.click(screen.getByTestId('behind'))
    expect(screen.getByTestId('behind').textContent).toBe('pressed 1')
    fireEvent.pointerDown(document.body); fireEvent.click(document.body)
    expect(win()).toBeTruthy(); expect(onClose).not.toHaveBeenCalled()
  })
  it('✕ closes it', () => {
    const onClose = vi.fn()
    render(<Page onClose={onClose} />); open()
    fireEvent.click(screen.getByTestId('win-days-x'))
    expect(onClose).toHaveBeenCalledTimes(1); expect(screen.queryByTestId('win-days')).toBeNull()
  })
})

describe('the keyboard', () => {
  it('focus moves INTO the window when it opens, and back to what opened it when it closes', () => {
    render(<Page />)
    screen.getByTestId('opener').focus()
    open()
    expect(win().contains(document.activeElement)).toBe(true)
    fireEvent.click(screen.getByTestId('win-days-x'))
    expect(document.activeElement).toBe(screen.getByTestId('opener'))
  })
  it('Tab is not held inside it', () => {
    render(<Page />); open()
    screen.getByTestId('in2').focus()
    const ev = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    screen.getByTestId('in2').dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(false)
  })
  it('Escape closes it while the keyboard is in it', () => {
    const onClose = vi.fn()
    render(<Page onClose={onClose} />); open()
    screen.getByTestId('in1').focus()
    fireEvent.keyDown(screen.getByTestId('in1'), { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
  /* round 15's redesign, 22 Dec 26 (D2112, D4258; it said "the window stays", typed in or not): a box behind owns Escape only while it
     holds something he has typed, and only if it puts it back; a press is never lost */
  describe('a box on the page BEHIND', () => {
    const press = (type: boolean, answers: boolean) => {
      const onClose = vi.fn(), put = vi.fn((e: Event) => { if ((e as KeyboardEvent).key === 'Escape') e.preventDefault() })
      render(<Page onClose={onClose} />); open()
      const box = screen.getByTestId('behind-box') as HTMLInputElement
      if (answers) box.addEventListener('keydown', put)
      box.focus()
      if (type) box.value = 'typed'
      fireEvent.keyDown(box, { key: 'Escape' })
      return [put.mock.calls.length, onClose.mock.calls.length]
    }
    it('typed in, and it puts its words back: the press is its own, the window stays', () => { expect(press(true, true)).toEqual([1, 0]) })
    it('nothing typed in it: the window closes, the box is not asked', () => { expect(press(false, true)).toEqual([0, 1]) })
    it('typed in, but Escape is nothing to it (a search box): the window closes', () => { expect(press(true, false)).toEqual([0, 1]) })
  })
})

describe('two windows', () => {
  it('the one opened last is in front; a press on the other brings it forward', () => {
    render(<Page two />); open()
    expect(frontWin()).toBe('other')
    expect(win('win-other').className).toContain('front'); expect(win().className).not.toContain('front')
    fireEvent.pointerDown(screen.getByTestId('in1'))
    expect(frontWin()).toBe('days')
    expect(win().className).toContain('front'); expect(win('win-other').className).not.toContain('front')
  })
  it('Escape closes only the FRONT one', () => {
    const onClose = vi.fn(), onOther = vi.fn()
    render(<Page two onClose={onClose} onOther={onOther} />); open()
    screen.getByTestId('in1').focus()
    fireEvent.keyDown(screen.getByTestId('in1'), { key: 'Escape' })    // "Settings" was opened last: it is the front one
    expect(onOther).toHaveBeenCalledTimes(1); expect(onClose).not.toHaveBeenCalled()
    fireEvent.pointerDown(screen.getByTestId('in1'))                   // Days to the front
    fireEvent.keyDown(screen.getByTestId('in1'), { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1); expect(onOther).toHaveBeenCalledTimes(1)
  })
  /* THE CALENDAR JOB'S BUG CHECK (8 Oct 26). "In front" was one remembered name: when the front window closed, the name
     stayed its, so NO window left on screen was in front - none wore the mark, and Escape did nothing until one was
     pressed. The window left - the one brought forward most recently of those still up - is the front one. */
  function Three() {
    const [up, setUp] = useState<Record<string, boolean>>({ days: true, other: true, third: true })
    const w = (id: string) => up[id] && (
      <FloatWin key={id} id={id} title={id} testid={'win-' + id} onClose={() => setUp(u => ({ ...u, [id]: false }))}><button data-testid={'b-' + id}>x</button></FloatWin>
    )
    return <div>{w('days')}{w('other')}{w('third')}</div>
  }
  it('a held Escape closes only one window and its repeats stop there', () => {
    render(<Three />)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(frontWin()).toBe('other')
    const behind = vi.fn()
    document.addEventListener('keydown', behind)
    try {
      expect(fireEvent.keyDown(document.body, { key: 'Escape', repeat: true })).toBe(false)
      expect(frontWin()).toBe('other')
      expect(behind).not.toHaveBeenCalled()
    } finally { document.removeEventListener('keydown', behind) }
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(frontWin()).toBe('days')
  })
  it('when the front one closes, the one left is in front: it wears the mark and the next Escape closes it', () => {
    render(<Three />)
    expect(frontWin()).toBe('third')
    fireEvent.pointerDown(screen.getByTestId('b-days'))                 // Days forward: the order is now other, third, days
    expect(frontWin()).toBe('days')
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(screen.queryByTestId('win-days')).toBeNull()
    expect(frontWin(), 'the one brought forward before it').toBe('third')
    expect(win('win-third').className).toContain('front'); expect(win('win-other').className).not.toContain('front')
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(screen.queryByTestId('win-third')).toBeNull()
    expect(frontWin()).toBe('other'); expect(win('win-other').className).toContain('front')
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(screen.queryByTestId('win-other')).toBeNull()
    expect(frontWin(), 'none is left').toBe('')
  })
  /* the same check (walker G): "Calendar..." pressed in a settings window while the Calendar window was ALREADY up left it
     behind the settings window that asked for it - a door that opens a window brings it forward when it is up */
  it('a window asked for again while it is up comes to the front; one that is not up is not named in front', () => {
    render(<Three />)
    expect(frontWin()).toBe('third')
    act(() => { bringForward('days') })
    expect(frontWin()).toBe('days')
    expect(win('win-days').className).toContain('front'); expect(win('win-third').className).not.toContain('front')
    act(() => { bringForward('nobody') })
    expect(frontWin(), 'a window that is not up is never the front one').toBe('days')
  })
})

describe('dragging', () => {
  /* jsdom lays nothing out — every rect is 0 x 0 — so a window's rect is given here as a real browser would report it:
     where its own inline place says it is, 300 x 200 */
  const realRect = Element.prototype.getBoundingClientRect
  afterEach(() => { Element.prototype.getBoundingClientRect = realRect })
  const layOut = () => {
    Element.prototype.getBoundingClientRect = function (this: HTMLElement) {
      if (!this.classList || !this.classList.contains('floatwin')) return realRect.call(this)
      const left = parseFloat(this.style.left) || 0, top = parseFloat(this.style.top) || 0
      return { left, top, x: left, y: top, width: 300, height: 200, right: left + 300, bottom: top + 200, toJSON() {} } as DOMRect
    }
  }
  /* A PRESS ON THE BAR IS NOT YET A DRAG (the fresh Opus read of chat 29, 8 Nov 26): `data-placed` gives back the room a
     page makes for a window at rest (the Inputs list, the Medical tab, the calendars' day windows), so set at the press
     itself it made the page jump out from under the window and back on a plain click of its bar. It is set at the first
     movement past the 3px a tap may wander. */
  it('a press on the bar, or a wander under 3px, does not place the window; the first real movement does', () => {
    layOut()
    render(<Page />); open()
    const bar = win().querySelector('.win-bar') as HTMLElement
    fireEvent.pointerDown(bar, { clientX: 100, clientY: 100, pointerId: 1 })
    expect(win().hasAttribute('data-placed'), 'pressed, not moved').toBe(false)
    fireEvent.pointerMove(bar, { clientX: 102, clientY: 101, pointerId: 1 })
    expect(win().hasAttribute('data-placed'), 'a 2px wander').toBe(false)
    fireEvent.pointerMove(bar, { clientX: 160, clientY: 140, pointerId: 1 })
    expect(win().hasAttribute('data-placed'), 'moved: placed from that moment').toBe(true)
    fireEvent.pointerUp(bar, { clientX: 160, clientY: 140, pointerId: 1 })
    expect(win().hasAttribute('data-placed')).toBe(true)
  })
  it('the bar drags the window, and where he put it is kept for the next time that window opens', () => {
    layOut()
    render(<Page />); open()
    const bar = win().querySelector('.win-bar') as HTMLElement
    fireEvent.pointerDown(bar, { clientX: 100, clientY: 100, pointerId: 1 })
    fireEvent.pointerMove(bar, { clientX: 160, clientY: 140, pointerId: 1 })
    fireEvent.pointerUp(bar, { clientX: 160, clientY: 140, pointerId: 1 })
    expect(win().style.left).toBe('60px'); expect(win().style.top).toBe('40px')
    expect(win().hasAttribute('data-placed')).toBe(true)
    fireEvent.click(screen.getByTestId('win-days-x'))
    open()
    expect(win().style.left).toBe('60px'); expect(win().style.top).toBe('40px')
    /* only the PLACE is kept: the size is handed back to the stylesheet, so the window fits whatever it now holds */
    expect(win().style.width).toBe(''); expect(win().style.height).toBe('')
  })
  it('dragged low, it is capped at the room under it — its foot, and whatever button stands there, stays on the screen', () => {
    layOut()
    Object.defineProperty(window, 'innerHeight', { value: 700, configurable: true })
    render(<Page />); open()
    const bar = win().querySelector('.win-bar') as HTMLElement
    fireEvent.pointerDown(bar, { clientX: 100, clientY: 100, pointerId: 1 })
    fireEvent.pointerMove(bar, { clientX: 100, clientY: 500, pointerId: 1 })
    fireEvent.pointerUp(bar, { clientX: 100, clientY: 500, pointerId: 1 })
    expect(win().style.top).toBe('400px')
    expect(win().style.maxHeight).toBe('292px')                        // 700 - 400 - 8
  })
  /* The cap is taken off and written anew at every drawing; Chrome, asked for a measure in between, finds nothing to scroll and puts the contents back to their top
     (walk w of the holiday warning, 29 Dec 26). jsdom scrolls nothing, so that is played here; the real one is in e2e/leavewar.spec.ts */
  it('dragged low, what he had scrolled to inside it stays as the window is drawn anew', () => {
    layOut()
    Object.defineProperty(window, 'innerHeight', { value: 700, configurable: true })
    render(<Page />); open()
    const bar = win().querySelector('.win-bar') as HTMLElement
    fireEvent.pointerDown(bar, { clientX: 100, clientY: 100, pointerId: 1 })
    fireEvent.pointerMove(bar, { clientX: 100, clientY: 500, pointerId: 1 })
    fireEvent.pointerUp(bar, { clientX: 100, clientY: 500, pointerId: 1 })
    let cap = win().style.maxHeight, at = 120, off = 0
    Object.defineProperty(win().style, 'maxHeight', { configurable: true, get: () => cap, set: (v: string) => { cap = v; if (!v) { at = 0; off++ } } })
    Object.defineProperty(win().querySelector('.win-body')!, 'scrollTop', { configurable: true, get: () => at, set: (v: number) => { at = v } })
    fireEvent.click(screen.getByTestId('behind'))
    expect(off, 'the premise: the drawing took the cap off').toBeGreaterThan(0)
    expect(cap).toBe('292px')
    expect(at).toBe(120)
  })
  /* WHAT MUST NEVER BE COVERED (walk W1's E-04 and E-24, 23 Dec 26; ui/layers.ts KEEP_CLEAR): he feels the window stop, as at the screen's edge */
  describe('kept clear of what must be read, and of what stands over every window', () => {
    const put = (html: string, top: number, height: number) => {
      const n = document.body.appendChild(Object.assign(document.createElement('div'), { innerHTML: html })), el = n.querySelector<HTMLElement>('[data-at]')!
      el.getBoundingClientRect = () => ({ left: 0, top, width: 390, height, right: 390, bottom: top + height }) as DOMRect
      return n
    }
    const drag = (to: number) => {
      const bar = win().querySelector('.win-bar') as HTMLElement
      fireEvent.pointerDown(bar, { clientX: 100, clientY: win().getBoundingClientRect().top + 10, pointerId: 1 })
      fireEvent.pointerMove(bar, { clientX: 100, clientY: to + 10, pointerId: 1 })
      fireEvent.pointerUp(bar, { clientX: 100, clientY: to + 10, pointerId: 1 })
    }
    let n: HTMLElement | null = null
    afterEach(() => { n?.remove(); n = null })
    it.each([['the top bar\'s', '<div class="topbar"><div class="savestat failed" data-at></div></div>'], ['a full-screen page\'s', '<div class="saveband" data-at></div>']])('"Not saved" (%s): dragged up, it stops under the words', (_n, html) => {
      layOut(); n = put(html, 58, 36)
      render(<Page />); open(); drag(200); drag(-50)
      expect(win().style.top).toBe('94px')
    })
    it('with no such line up it goes to the top, and a line that is no warning stops nothing', () => {
      layOut(); n = put('<div class="saveband moveband" data-at></div>', 58, 36)
      render(<Page />); open(); drag(200); drag(-50)
      expect(win().style.top).toBe('0px')
    })
    it('the phone\'s slim Changes bar: dragged down, its title and its cross stay above the bar', () => {
      Object.defineProperty(window, 'innerHeight', { value: 700, configurable: true })
      layOut(); n = put('<div class="chgwin bar" data-at data-stand-in></div>', 640, 60)
      render(<Page />); open(); drag(690)
      expect(win().style.top).toBe('598px')   // 640 - 42
    })
    it('…and one parked low before the bar came is lifted clear of it', () => {
      Object.defineProperty(window, 'innerHeight', { value: 700, configurable: true })
      layOut()
      render(<Page />); open(); drag(690)
      expect(win().style.top).toBe('658px')
      n = put('<div class="chgwin bar" data-at data-stand-in></div>', 640, 60)
      fireEvent.click(screen.getByTestId('behind')); fireEvent.resize(window)
      expect(parseInt(win().style.top)).toBeLessThanOrEqual(598)
    })
  })
  it('a press on the ✕ never starts a drag', () => {
    render(<Page />); open()
    fireEvent.pointerDown(screen.getByTestId('win-days-x'), { clientX: 100, clientY: 100, pointerId: 1 })
    fireEvent.pointerMove(win().querySelector('.win-bar')!, { clientX: 160, clientY: 140, pointerId: 1 })
    expect(win().style.left).toBe('')
  })

  /* A tap or a turn lost the cap without a redraw (chat 481, 19 Dec 26). */
  describe('after a drag', () => {
    afterEach(() => vi.unstubAllGlobals())
    function move(width: number, height: number, top: number) {
      vi.stubGlobal('innerWidth', width)
      vi.stubGlobal('innerHeight', height)
      vi.stubGlobal('matchMedia', (q: string) => ({ matches: q === '(max-width:620px)' && innerWidth <= 620 }))
      layOut()
      render(<Page />); open()
      const bar = win().querySelector('.win-bar')!
      fireEvent.pointerDown(bar, { clientX: 50, clientY: 12, pointerId: 1 })
      fireEvent.pointerMove(bar, { clientX: 50, clientY: top + 12, pointerId: 1 })
      fireEvent.pointerUp(bar, { clientX: 50, clientY: top + 12, pointerId: 1 })
      expect(win().style.top).toBe(top + 'px')
      return bar
    }
    it.each([[390, 844], [1366, 768]])('stays parked after a drop, title tap and redraw at %i × %i', (width, height) => {
      const top = height - 42
      const bar = move(width, height, top)
      const parked = () => {
        expect(win().style.top).toBe(top + 'px')
        expect(win().style.maxHeight).toBe('160px')
      }
      parked()
      const tap = { clientX: 50, clientY: top + 12, pointerId: 2 }
      fireEvent.pointerDown(bar, tap)
      fireEvent.pointerUp(bar, tap)
      parked()
      fireEvent.click(screen.getByTestId('behind'))
      parked()
    })
    it('a narrower screen does not replace the chosen left edge', () => {
      let resized!: () => void
      vi.stubGlobal('ResizeObserver', class {
        constructor(cb: () => void) { resized = cb }
        observe() {}
        disconnect() {}
      })
      const bar = move(1366, 768, 80)
      fireEvent.pointerDown(bar, { clientX: 50, clientY: 92, pointerId: 2 })
      fireEvent.pointerMove(bar, { clientX: 950, clientY: 92, pointerId: 2 })
      fireEvent.pointerUp(bar, { clientX: 950, clientY: 92, pointerId: 2 })
      expect(win().style.left).toBe('900px')
      const rect = win().getBoundingClientRect.bind(win())
      win().getBoundingClientRect = () => ({ ...rect(), width: innerWidth === 800 ? 280 : 300 })
      vi.stubGlobal('innerWidth', 800)
      fireEvent.resize(window)
      expect(win().style.left).toBe('520px')
      resized()
      vi.stubGlobal('innerWidth', 1366)
      fireEvent.resize(window)
      expect(win().style.left).toBe('900px')
    })
    it('a turn keeps the chosen top when the title still fits', () => {
      move(320, 568, 250)
      vi.stubGlobal('innerWidth', 568)
      vi.stubGlobal('innerHeight', 320)
      fireEvent.resize(window)
      expect(win().style.top).toBe('250px')
      expect(win().style.maxHeight).toBe('160px')
    })
    it.each([
      [390, 844, 660, '178px'],
      [320, 568, 380, '182px'],
      [1366, 768, 580, '180px'],
    ] as const)('a title tap keeps the cap and releases the size at %i × %i', (width, height, top, cap) => {
      const bar = move(width, height, top)
      expect(win().style.maxHeight).toBe(cap)
      const tap = { clientX: 50, clientY: top + 12, pointerId: 2 }
      fireEvent.pointerDown(bar, tap)
      fireEvent.pointerUp(bar, tap)
      expect(win().style.maxHeight).toBe(cap)
      expect([win().style.width, win().style.height]).toEqual(['', ''])
    })
    it.each([
      [320, 568, 568, 320, 130, '184px'],
      [1366, 768, 1366, 600, 410, '182px'],
    ] as const)('a shorter screen refits the window at %i × %i', (width, height, nextWidth, nextHeight, top, cap) => {
      move(width, height, top)
      vi.stubGlobal('innerWidth', nextWidth)
      vi.stubGlobal('innerHeight', nextHeight)
      fireEvent.resize(window)
      expect(win().style.maxHeight).toBe(cap)
      expect([win().style.width, win().style.height]).toEqual(['', ''])
    })
    it('a turn leaves room for the minimum height, then restores the chosen top', () => {
      move(320, 568, 380)
      vi.stubGlobal('innerWidth', 568)
      vi.stubGlobal('innerHeight', 320)
      fireEvent.resize(window)
      expect(win().style.top).toBe('154px')
      expect(win().style.maxHeight).toBe('160px')
      vi.stubGlobal('innerWidth', 320)
      vi.stubGlobal('innerHeight', 568)
      fireEvent.resize(window)
      expect(win().style.top).toBe('380px')
      expect(win().style.maxHeight).toBe('182px')
    })
  })
})


/* A FINGER ON A WINDOW NEVER SCROLLS THE PAGE BEHIND IT (owner D686, 9 Oct 26 — found on his iPhone: with the new-input
   window up and a finger moved on it, "the page behind this window is being scrolled instead of the window that my
   finger is on"). Where what is in the window fits, or has reached its end, an iPhone hands the swipe to the page
   behind; the stylesheet's `overscroll-behavior` does not stop that there. The window stops it itself: a swipe that
   nothing inside it can take is taken by nobody. Not reproduced on the build PC (its browser engine does not do it) —
   what is pinned here is the rule the window follows. */
describe('a finger on a window never scrolls the page behind it (D686)', () => {
  const swipe = (el: Element, y0: number, y1: number, x0 = 100, x1 = 100) => {
    const mk = (type: string, x: number, y: number) => { const e = new Event(type, { bubbles: true, cancelable: true }); Object.defineProperty(e, 'touches', { value: [{ clientX: x, clientY: y }] }); return e }
    el.dispatchEvent(mk('touchstart', x0, y0))
    const move = mk('touchmove', x1, y1)
    el.dispatchEvent(move)
    return move.defaultPrevented
  }
  function Scrolly({ top }: { top: number }) {
    return (
      <FloatWin id="days" title="Days" testid="win-days" onClose={() => {}}>
        <div data-testid="scr" style={{ overflowY: 'auto' }} ref={n => {
          if (!n) return
          Object.defineProperty(n, 'scrollHeight', { value: 500, configurable: true }); Object.defineProperty(n, 'clientHeight', { value: 200, configurable: true })
          Object.defineProperty(n, 'scrollTop', { value: top, configurable: true })
        }}><button data-testid="deep">x</button></div>
      </FloatWin>
    )
  }
  it('what is in the window fits: a swipe up or down on it is stopped — the page behind does not get it', () => {
    render(<Page />); open()
    expect(swipe(screen.getByTestId('in1'), 300, 200)).toBe(true)
    expect(swipe(screen.getByTestId('in1'), 200, 300)).toBe(true)
  })
  it('a list inside it that CAN still move takes the swipe: it is left alone', () => {
    render(<Scrolly top={100} />)
    expect(swipe(screen.getByTestId('deep'), 300, 200), 'finger up, list not at its foot').toBe(false)
    expect(swipe(screen.getByTestId('deep'), 200, 300), 'finger down, list not at its top').toBe(false)
  })
  it('at its top a pull down is stopped, at its foot a push up — the list has no more, and the page must not take it', () => {
    const v = render(<Scrolly top={0} />)
    expect(swipe(screen.getByTestId('deep'), 200, 300), 'at the top, finger down').toBe(true)
    expect(swipe(screen.getByTestId('deep'), 300, 200), 'at the top, finger up: it can move').toBe(false)
    v.unmount()
    render(<Scrolly top={300} />)
    expect(swipe(screen.getByTestId('deep'), 300, 200), 'at the foot, finger up').toBe(true)
  })
  it('a swipe SIDEWAYS on it is not the window’s business', () => {
    render(<Page />); open()
    expect(swipe(screen.getByTestId('in1'), 300, 304, 100, 200)).toBe(false)
  })
  it('a finger on the page BEHIND still scrolls the page (D641)', () => {
    render(<Page />); open()
    expect(swipe(screen.getByTestId('behind'), 300, 200)).toBe(false)
  })
})
