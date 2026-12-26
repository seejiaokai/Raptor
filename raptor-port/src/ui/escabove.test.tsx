// @vitest-environment jsdom
/* THE APP'S ONE ESCAPE LIST, ALONE (ui/sheetfocus.ts; D2112, D4258: one Escape closes one thing, the newest he can see). Rewritten at
   round 15's redesign, stage R3 (22 Dec 26), from the tests of the two questions the Leave War's sheets used to ask (escAbove,
   frontWinTakesEscape), which are gone: the cases are the same; the one answer that changed is named where it stands.
   The third redesign (22 Dec 26): nothing waits for anything outside the list, since nothing is outside it, and the layer is the list's own
   order for every kind of thing. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { escCloses, escHeld, escRedraw, escToTop, _layerOf, nextTurn } from './sheetfocus'
import { frontWin } from './floatwin'
import { _resetFloatWins, forward } from './winorder'

const offs: (() => void)[] = []
let shut: string[] = []
const put = (html: string, into: HTMLElement = document.body) => { into.insertAdjacentHTML('beforeend', html); return into.lastElementChild as HTMLElement }
/* a thing Escape closes, as the app's own join: closed, it leaves the page and the list */
const add = (name: string, more: Parameters<typeof escCloses>[3] = {}) => {
  const el = put(`<div class="${more.win ? 'floatwin' : more.at ? 'bidsheet' : 'wavemenu'}"><input></div>`)
  const off = escCloses(() => el, () => { shut.push(name); el.remove(); off() }, null, more)
  offs.push(off)
  return el
}
const win = (id: string) => add(id, { id, win: true })
const sheet = (name: string, at = nextTurn()) => add(name, { at })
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

it('what only takes note of a press, on the window, still hears that a key went down, marked as answered', () => {
  add('a')
  const heard: boolean[] = [], note = (e: Event) => heard.push(e.defaultPrevented)
  window.addEventListener('keydown', note, true)
  press()
  window.removeEventListener('keydown', note, true)
  expect([shut, heard]).toEqual([['a'], [true]])
})

describe('the order: every pair, both ways, and three', () => {
  const kinds: Record<string, (n: string) => unknown> = {
    menu: n => add(n), window: n => win(n), 'Leave War sheet': n => sheet(n),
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
    sheet('sheet', at)
    press(); expect(shut).toEqual(['days'])
  })
  it('closing one does not make an older one newer than a sheet opened between', () => {
    win('days'); sheet('sheet'); win('oilday')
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
    el = put('<div></div>'); gone1.className = ''; document.body.append(gone1)
    press(); expect(shut).toEqual(['row'])
  })
})

describe('a close that asks first', () => {
  it('a close that keeps it up leaves it the front one', () => {
    add('under'); const el = put('<div></div>'); let n = 0
    offs.push(escCloses(() => el, () => { n++ }))
    press(); press()
    expect([n, shut]).toEqual([2, []])
  })
})

describe('the keys in a box', () => {
  const box = (el: HTMLElement) => el.querySelector('input')!
  const typed = (b: HTMLInputElement) => { b.focus(); b.value = 'typed'; b.dispatchEvent(new Event('input', { bubbles: true })) }
  it('in the sheet\'s box, the window\'s or an untouched one of the page: the window in front answers (the page\'s said "leave it" until 22 Dec 26)', () => {
    for (const where of ['sheet', 'window', 'page']) {
      const s = sheet('sheet'), w = win('days'), page = put('<div><input></div>')
      box(where === 'sheet' ? s : where === 'window' ? w : page).focus()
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
  it.each(['menu', 'sheet', 'window'])('one he has typed in inside a %s is asked first; it does nothing with it: that closes', kind => {
    const s = kind === 'menu' ? add(kind) : kind === 'sheet' ? sheet(kind) : win(kind), back = (e: Event) => { (e.target as HTMLInputElement).value = '' }
    typed(box(s)); box(s).addEventListener('keydown', back)
    press(); expect([shut, box(s).value], 'its words put back').toEqual([[], ''])
    press(); expect(shut).toEqual([kind])
  })
  it('one he typed in BEFORE the front thing opened: the front thing is the newer, then the words', () => {
    const page = put('<div><input></div>'), b = box(page)
    typed(b); b.addEventListener('keydown', () => { b.value = '' })
    win('days')
    press(); expect([shut, b.value]).toEqual([['days'], 'typed'])
    press(); expect(b.value).toBe('')
  })
  it('a box that says what stands in it is told to put it back, over everything it was typed since; with that in it again, it owns nothing', () => {
    const w = win('days'), page = put('<div><input data-stands="17" value="17"></div>'), b = box(page)
    b.addEventListener('lw-revert', () => { b.value = b.dataset.stands! })
    typed(b)
    press(); expect([shut, b.value]).toEqual([[], '17'])
    press(); expect(shut).toEqual(['days'])
    expect(w.isConnected).toBe(false)
  })
  it.each<[string, string, (b: HTMLInputElement) => void]>([
    ['saved with Enter (the browser says `change`)', '', b => { b.dispatchEvent(new Event('change', { bubbles: true })) }],
    ['the old words put back by hand', '', b => { b.value = ''; b.dispatchEvent(new Event('input', { bubbles: true })) }],
    ['the old figure put back by hand, in a box that says what stands', 'data-stands=""', b => { b.value = ''; b.dispatchEvent(new Event('input', { bubbles: true })) }],
    ['saved by its own way, in a box that says what stands', 'data-stands=""', b => { b.dataset.stands = b.value }],
  ])('typed, then %s: nothing is unsaved, and the first press is the front thing\'s', (_n, attr, settle) => {
    const page = put(`<div><input ${attr}></div>`), b = box(page), taken = vi.fn((e: Event) => e.preventDefault())
    b.addEventListener('keydown', taken); b.addEventListener('lw-revert', taken)
    win('days'); typed(b); settle(b)
    press(); expect([shut, taken.mock.calls.length]).toEqual([['days'], 0])
  })
  it('saved, then typed in again: it is asked first again', () => {
    const page = put('<div><input></div>'), b = box(page)
    win('days'); typed(b); b.dispatchEvent(new Event('change', { bubbles: true }))
    b.addEventListener('keydown', e => { b.value = 'typed'; e.preventDefault() })
    b.value = 'typed more'; b.dispatchEvent(new Event('input', { bubbles: true }))
    press(); expect([shut, b.value]).toEqual([[], 'typed'])
  })
  it('typed in inside a window, which a press in that same box then brings forward: the words go first, the window stays', () => {
    const w = win('days'), b = box(w)
    typed(b); b.addEventListener('keydown', () => { b.value = '' })
    forward('days')
    press(); expect([shut, b.value]).toEqual([[], ''])
    press(); expect(shut).toEqual(['days'])
  })
  it('typed in, then something is taken in the hand: Escape puts back what is carried, and the words wait', () => {
    const page = put('<div><input></div>'), b = box(page)
    typed(b); b.addEventListener('keydown', () => { b.value = '' })
    const off = escHeld(() => { shut.push('carried'); off() }); offs.push(off)
    press(); expect([shut, b.value]).toEqual([['carried'], 'typed'])
  })
  it('words in a search box, a window in front: the words go first, as the browser empties one by itself; then the window', () => {
    win('days')
    const b = box(put('<div><input type="search"></div>')), heard = vi.fn()
    typed(b); b.addEventListener('input', heard)
    press(); expect([shut, b.value, heard.mock.calls.length]).toEqual([[], '', 1])
    press(); expect(shut).toEqual(['days'])
  })
})

describe('the layers the eye reads', () => {
  it('each stands over what it opened over, whatever its kind, and keeps its stylesheet\'s own layer where nothing older reaches it', () => {
    const at = nextTurn(); sheet('sheet', at); win('days')
    expect([_layerOf(at), _layerOf('days')], 'the sheet 80, the window 411: their own').toEqual([null, null])
    const late = nextTurn(); sheet('over', late); win('oilday')
    expect([_layerOf(at), _layerOf('days'), _layerOf(late), _layerOf('oilday')]).toEqual([null, null, 412, 413])
    press(); expect(_layerOf(late), 'closed, the rest stay').toBe(412)
    forward('days'); expect([_layerOf(late), _layerOf('days')], 'brought forward: over the sheet, which stands one over the older sheet').toEqual([81, null])
  })
  it('a shade and a strip go where their box goes', () => {
    win('cal'); put('<div class="sheetscrim"></div>'); const s = put('<div class="bidsheet"></div>'), f = put('<input class="flyedit">'), strip = put('<div class="flyedit-strip desk"></div>')
    offs.push(escCloses(() => s, () => {}), escCloses(() => f, () => {}))
    expect([s.previousElementSibling as HTMLElement, s, f, strip].map(n => n.style.zIndex)).toEqual(['412', '412', '413', '413'])
  })
  it('however many are up, no two share a layer, and the newest is the highest', () => {
    for (let i = 0; i < 12; i++) win('w' + i)
    expect([10, 11].map(i => _layerOf('w' + i))).toEqual([421, 422])
  })
  /* a question card over the page has a layer of its own, 415: the fifth window up at once reaches it */
  const card = () => { const el = put('<div class="askcard ac-over"></div>'); offs.push(escCloses(() => el, () => { shut.push('card'); el.remove() })); return el }
  it.each([[1, ''], [4, ''], [5, '416'], [10, '421'], [11, '422']])('a question asked with %i windows up stands over them all', (n, z) => {
    for (let i = 0; i < n; i++) win('w' + i)
    const c = card()
    expect(c.style.zIndex, 'its own 415 where no window reaches it, else one over the newest').toBe(z)
    expect(_layerOf('w' + (n - 1)) ?? 411).toBeLessThan(Number(z) || 415)
    press(); expect(shut).toEqual(['card'])
  })
  it('however many windows are up, none is given a number of the slim bar\'s, a note\'s or the history bubble\'s (437 to 439)', () => {
    for (let i = 0; i < 30; i++) win('w' + i)
    const at = [...Array(30).keys()].map(i => _layerOf('w' + i) ?? 411)
    expect(at.filter(z => z > 436 && z < 440)).toEqual([])
    expect(at, 'each over the one before').toEqual([...new Set(at)].sort((a, b) => a - b))
  })
  it('a menu in a strip that rises inside another: both carry the number, and both let it go', () => {
    win('days')
    const outer = put('<div class="topbar"><div class="topbar"><div class="lgmenu"></div></div></div>'), inner = outer.firstElementChild as HTMLElement
    const off = escCloses(() => inner.firstElementChild as HTMLElement, () => {})
    expect([outer.style.zIndex, inner.style.zIndex]).toEqual(['412', '412'])
    win('lwday')
    expect(_layerOf('lwday'), 'a window opened since stands over the strip').toBe(413)
    off()
    expect([outer.style.zIndex, inner.style.zIndex]).toEqual(['', ''])
    outer.remove()
  })
  it('the phone\'s slim Changes bar keeps its own place over every window, older or newer, and a question asked since stands over it', () => {
    win('days')
    const el = put('<div class="chgwin"></div>')
    offs.push(escCloses(() => el, () => { shut.push('chg'); el.remove() }, null, { id: 'chg', win: true }))
    expect(el.style.zIndex, 'the panel: one over the older window').toBe('412')
    win('oilday'); forward('chg')
    expect(el.style.zIndex, 'pressed').toBe('413')
    el.classList.add('bar'); escRedraw()
    expect([el.style.zIndex, _layerOf('oilday')], 'folded to the bar: its stylesheet\'s 437, and the windows are numbered without it').toEqual(['', 412])
    const c = card()
    expect(c.style.zIndex, 'over the bar, and over a note with a button and the history bubble: 437 to 439 are theirs alone').toBe('440')
    press(); expect(shut).toEqual(['card'])
    el.classList.remove('bar'); escRedraw()
    expect(el.style.zIndex, 'the panel again').toBe('413')
  })
  /* (what leavewar/ui/raisedpop-css.test.ts held of the stylesheet's own rules, gone with them: his find of 2 Nov 26, the document viewer half
     hidden behind a bid window, a press on its Close closing the bid window) */
  it.each([['the document viewer', 'airpop'], ['the OIL question and its kin', 'airpop upconf-pop'], ['"No document"', 'airpop docconf-pop']])('%s, opened over a Leave War window that has risen over others, stands over it, and closes first', (_n, cls) => {
    for (const up of [1, 70]) {
      for (let i = 0; i < up; i++) win('w' + i)
      const bid = put('<div class="bidsheet"></div>'); offs.push(escCloses(() => bid, () => { shut.push('bid'); bid.remove() }))
      const pop = put(`<div class="${cls}"></div>`); offs.push(escCloses(() => pop, () => { shut.push('pop'); pop.remove() }))
      const own = cls === 'airpop' ? 460 : cls.endsWith('upconf-pop') ? 470 : 472, z = (n: HTMLElement) => Number(n.style.zIndex)
      expect(z(bid), 'the premise: it has risen').toBeGreaterThan(up > 1 ? 472 : 411)
      expect(z(pop) || own).toBeGreaterThan(z(bid))
      press(); expect(shut).toEqual(['pop']); press(); expect(shut).toEqual(['pop', 'bid'])
      offs.splice(0).forEach(f => f()); document.body.innerHTML = ''; shut = []; _resetFloatWins()
    }
  })
  it('…also where a Leave War window was opened after the bar, and a movable window over that: the bar is still over the window', () => {
    const el = put('<div class="chgwin bar"></div>')
    offs.push(escCloses(() => el, () => {}, null, { id: 'chg', win: true }))
    const sheet = put('<div class="bidsheet nonmodal"></div>')
    offs.push(escCloses(() => sheet, () => {}, null, {}))
    win('days')
    expect([el.style.zIndex, _layerOf('days') ?? 411]).toEqual(['', 411])
    expect(Number(sheet.style.zIndex) || 80, 'and the Leave War\'s is under it').toBeLessThan(411)
  })
})
