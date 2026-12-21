// @vitest-environment jsdom
/* D2112, D4258: one Escape closes one thing, and it is what opened last. The Leave War's sheets hear Escape before the rest
   of the app, so they ask first whether something newer answers it: ui/sheetfocus.ts escAbove (an answered press, a
   standing question, the Escape list) and ui/winorder.ts frontWinTakesEscape (a floating window). Each reason alone. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { escAbove, escCloses } from './sheetfocus'
import { _resetFloatWins, forward, frontWinTakesEscape, gone, winTurn } from './winorder'

let own: HTMLElement
const offs: (() => void)[] = []
const put = (html: string, into: HTMLElement = document.body) => { into.insertAdjacentHTML('beforeend', html); return into.lastElementChild as HTMLElement }
const list = (box: HTMLElement) => { offs.push(escCloses(() => box, () => {})) }
const win = (id: string) => put(`<div class="floatwin" data-winid="${id}"><input></div>`)
beforeEach(() => { own = put('<div class="bidsheet"><input></div>'); _resetFloatWins() })
afterEach(() => { offs.splice(0).forEach(off => off()); document.body.innerHTML = ''; _resetFloatWins() })

it('nothing up: the sheet answers', () => {
  expect(escAbove(own, new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))).toBe(false)
  expect(frontWinTakesEscape(0)).toBe(false)
})
it('a press already answered is not answered twice', () => {
  const e = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true })
  e.preventDefault()
  expect(escAbove(own, e)).toBe(true)
})
it.each([
  ['a card hanging from a control', '<div class="askcard"></div>', true],
  ['the Input window\'s own question', '<div class="inped-xask"></div>', true],
  ['the Tracker\'s question on its own page', '<section class="page on"><div id="dlgModal"></div></section>', true],
  ['the Tracker\'s question asked over another page', '<section class="page doze trk-askonly"><div id="dlgModal"></div></section>', true],
  /* nobody would answer the press: it would close nothing, on every Leave War window */
  ['the Tracker\'s question left up on its page behind another tab', '<section class="page doze"><div id="dlgModal"></div></section>', false],
] as const)('%s', (_what, html, above) => {
  put(html)
  expect(escAbove(own)).toBe(above)
})
it('the Escape list: something over the sheet comes first, something inside it does not', () => {
  const inside = put('<div></div>', own)
  list(inside)
  expect(escAbove(own)).toBe(false)
  list(put('<div></div>'))
  expect(escAbove(own)).toBe(true)
})

it('a floating window: opened after the sheet it comes first, before it the sheet does, pressed since it comes first again', () => {
  win('days')
  forward('days')
  const opened = winTurn()
  expect(frontWinTakesEscape(opened)).toBe(false)
  forward('days')                                   // a press on it, already in front
  expect(frontWinTakesEscape(opened)).toBe(true)
  gone('days')
  expect(frontWinTakesEscape(opened)).toBe(false)
})
it('two of them: only the front one counts, and closing it does not make the older one newer', () => {
  win('days'); forward('days')
  const opened = winTurn()
  win('oilday'); forward('oilday')
  expect(frontWinTakesEscape(opened)).toBe(true)
  gone('oilday')
  expect(frontWinTakesEscape(opened)).toBe(false)
})
it('a window the order names but nothing draws never holds the press', () => {
  forward('avail')
  expect(frontWinTakesEscape(0)).toBe(false)
})
it('the keys: in the sheet\'s box or the window\'s the window answers, in a box on the page it leaves the press', () => {
  const w = win('days'), page = put('<input>')
  forward('days')
  for (const [box, takes] of [[own.querySelector('input')!, true], [w.querySelector('input')!, true], [page, false]] as const) {
    box.focus()
    expect(frontWinTakesEscape(0)).toBe(takes)
  }
})
