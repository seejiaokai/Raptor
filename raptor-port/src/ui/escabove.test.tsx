// @vitest-environment jsdom
/* THE APP'S ONE ESCAPE LIST, ALONE (ui/sheetfocus.ts; D2112, D4258: one Escape closes one thing, the newest he can see). Rewritten at
   round 15's redesign, stage R3 (22 Dec 26), from the tests of the two questions the Leave War's sheets used to ask (escAbove,
   frontWinTakesEscape), which are gone: the cases are the same; the one answer that changed is named where it stands. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { escCloses, escToTop, layerOf, nextTurn, questionStands } from './sheetfocus'
import { frontWin } from './floatwin'
import { _resetFloatWins, forward, gone } from './winorder'

const offs: (() => void)[] = []
let shut: string[] = []
const put = (html: string, into: HTMLElement = document.body) => { into.insertAdjacentHTML('beforeend', html); return into.lastElementChild as HTMLElement }
/* a thing Escape closes, as the app's own join: closed, it leaves the page and the list */
const add = (name: string, more: Parameters<typeof escCloses>[3] = {}) => {
  const el = put('<div><input></div>')
  const off = escCloses(() => el, () => { shut.push(name); el.remove(); off(); if (more.id) gone(more.id) }, null, more)
  offs.push(off)
  return el
}
const win = (id: string) => { forward(id); return add(id, { id, late: true, waits: () => frontWin() !== id }) }
const press = (at: EventTarget = document.activeElement ?? document.body, init: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, ...init })
  at.dispatchEvent(e)
  return e
}
beforeEach(() => { shut = []; _resetFloatWins() })
afterEach(() => { offs.splice(0).forEach(off => off()); document.body.innerHTML = ''; _resetFloatWins() })

it('nothing up: the press is left alone', () => { expect(press().defaultPrevented).toBe(false) })
it('a press already answered, a held key and a composing one are not answered', () => {
  add('a')
  const e = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
  e.preventDefault(); document.body.dispatchEvent(e)
  press(document.body, { repeat: true }); press(document.body, { isComposing: true })
  expect(shut).toEqual([])
})
it('answered, no other listener of the page hears it', () => {
  add('a')
  const page = vi.fn(), root = vi.fn()
  document.addEventListener('keydown', page, true); window.addEventListener('keydown', root)
  press()
  document.removeEventListener('keydown', page, true); window.removeEventListener('keydown', root)
  expect([shut, page.mock.calls.length, root.mock.calls.length]).toEqual([['a'], 0, 0])
})

describe('the order: every pair, both ways, and three', () => {
  const kinds: Record<string, (n: string) => unknown> = {
    menu: n => add(n), window: n => win(n), 'Leave War sheet': n => add(n, { at: nextTurn(), blocks: true }),
  }
  const names = Object.keys(kinds)
  it.each(names.flatMap(a => names.map(b => [a, b] as const)))('%s, then %s: the second first', (a, b) => {
    kinds[a]!('one'); kinds[b]!('two')
    press(); expect(shut).toEqual(['two'])
    press(); expect(shut).toEqual(['two', 'one'])
  })
  it('three windows, the first pressed again: it, then the third, then the second', () => {
    win('a'); win('b'); win('c'); forward('a')
    press(); press(); press()
    expect(shut).toEqual(['a', 'c', 'b'])
  })
  it('one that joined late with its place taken as it was drawn stands where it was drawn', () => {
    const at = nextTurn()
    add('newer'); add('older', { at })
    press(); expect(shut).toEqual(['newer'])
  })
})

describe('brought forward', () => {
  it('a window already in front, pressed since a sheet took its place: the window first', () => {
    win('days')
    const at = nextTurn()
    forward('days')
    add('sheet', { at, blocks: true })
    press(); expect(shut).toEqual(['days'])
  })
  it('closing one does not make an older one newer than a sheet opened between', () => {
    win('days'); add('sheet', { blocks: true }); win('oilday')
    press()
    expect(frontWin()).toBe('days')
    press(); expect(shut).toEqual(['oilday', 'sheet'])
  })
  it('what hangs inside it comes forward with it, in its own order', () => {
    const w = win('days'), q = put('<div></div>', w), r = put('<div></div>', w)
    for (const [n, el] of [['question', q], ['its menu', r]] as const) { const off = escCloses(() => el, () => { shut.push(n); el.remove(); off() }); offs.push(off) }
    escToTop('days')
    press(); press(); press()
    expect(shut).toEqual(['its menu', 'question', 'days'])
  })
})

describe('out of sight', () => {
  it.each([['a hidden part of the page', '<div hidden></div>'], ['a page behind another tab', '<section class="page"></section>']])('%s: passed over, and answering again once it is back', (_n, host) => {
    add('seen')
    const el = add('kept'), h = put(host)
    h.append(el)
    press(); expect(shut).toEqual(['seen'])
    h.removeAttribute('hidden'); h.classList.add('on')
    press(); expect(shut).toEqual(['seen', 'kept'])
  })
  it('the front window behind another tab: the one he sees is in front', () => {
    win('days'); const el = win('lwday')
    const h = put('<section class="page"></section>'); h.append(el)
    expect(frontWin()).toBe('days')
    press(); expect(shut).toEqual(['days'])
    h.classList.add('on'); expect(frontWin()).toBe('lwday')
  })
  it('a box not drawn for a moment keeps its place; one taken off the page leaves', () => {
    let el: HTMLElement | null = null
    const off = escCloses(() => el, () => shut.push('row')); offs.push(off)
    const gone1 = add('menu'); gone1.remove()
    expect(press().defaultPrevented).toBe(false)
    el = put('<div></div>'); document.body.append(gone1)
    press(); expect(shut).toEqual(['row'])
  })
})

describe('something outside the list over it', () => {
  it('a window that waits holds the press: nothing under it closes', () => {
    add('under'); add('top', { waits: () => true })
    press(); expect(shut).toEqual([])
  })
  it('a close that keeps it up leaves it the front one', () => {
    add('under'); const el = put('<div></div>'); let n = 0
    offs.push(escCloses(() => el, () => { n++ }))
    press(); press()
    expect([n, shut]).toEqual([2, []])
  })
  it.each([
    ['a card hanging from a control', '<div class="askcard"></div>', true],
    ['the Input window\'s own question', '<div class="inped-xask"></div>', true],
    ['the Tracker\'s question on its own page', '<section class="page on"><div id="dlgModal"></div></section>', true],
    ['the Tracker\'s question asked over another page', '<section class="page doze trk-askonly"><div id="dlgModal"></div></section>', true],
    /* nobody would answer the press: it would close nothing, on every Leave War window */
    ['the Tracker\'s question left up on its page behind another tab', '<section class="page doze"><div id="dlgModal"></div></section>', false],
  ] as const)('%s', (_what, html, stands) => { put(html); expect(questionStands()).toBe(stands) })
})

describe('the keys in a box', () => {
  const box = (el: HTMLElement) => el.querySelector('input')!
  const typed = (b: HTMLInputElement) => { b.focus(); b.value = 'typed' }
  it('in the sheet\'s box, the window\'s or an untouched one of the page: the window in front answers (the page\'s said "leave it" until 22 Dec 26)', () => {
    for (const where of ['sheet', 'window', 'page']) {
      const sheet = add('sheet', { blocks: true }), w = win('days'), page = put('<div><input></div>')
      box(where === 'sheet' ? sheet : where === 'window' ? w : page).focus()
      press()
      expect(shut, where).toEqual(['days'])
      offs.splice(0).forEach(off => off()); document.body.innerHTML = ''; shut = []; _resetFloatWins()
    }
  })
  it('one he has typed in, outside the front thing, is asked first; it does nothing with it: the front thing closes', () => {
    add('menu')
    const page = put('<div><input></div>'), answers = (e: Event) => e.preventDefault()
    typed(box(page))
    box(page).addEventListener('keydown', answers)
    press(); expect(shut).toEqual([])
    box(page).removeEventListener('keydown', answers)
    press(); expect(shut).toEqual(['menu'])
  })
  it('one he has typed in inside a menu or sheet: that closes; inside a floating window the box is asked first', () => {
    const w = win('days')
    typed(box(w)); box(w).addEventListener('keydown', e => e.stopPropagation(), { once: true })
    press(); expect(shut).toEqual([])
    const s = add('sheet', { blocks: true }); typed(box(s)); box(s).addEventListener('keydown', e => e.stopPropagation())
    press(); expect(shut).toEqual(['sheet'])
  })
})

describe('the layers the eye reads', () => {
  it('windows alone, or a sheet over them all: the stylesheet\'s own', () => {
    win('days'); const at = nextTurn(); add('sheet', { at, blocks: true })
    expect([layerOf('days'), layerOf(at)]).toEqual([null, null])
  })
  it('a window over a sheet over a window: each over the one before, under the input calendar\'s 420', () => {
    win('days'); const at = nextTurn(); add('sheet', { at, blocks: true }); win('oilday')
    expect([layerOf('days'), layerOf(at), layerOf('oilday')]).toEqual([410, 411, 412])
    for (let i = 0; i < 12; i++) win('w' + i)
    expect(layerOf('w11')).toBe(419)
  })
})
