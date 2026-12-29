// @vitest-environment jsdom
/* ONE ENTER, ONE PRESS ([HELD-KEY-MOVES]; the plan docs/superpowers/plans/2026-12-30-one-enter-one-press-build.md, Task 2): the second
   listener of ui/escape.ts, by itself. Enter held down is one press: D4347 — the warning before a shared input is deleted is answered by a
   press of its own; D287 (3) — a man's delete asks twice, and the second press must be one; D3413, D4761 — "Keep editing" and "Keep them"
   save nothing. The two boxes it still walks, and a word being composed, in their own components: leavewar/ui/flytype.test.tsx,
   tracker/keys.test.tsx, held-enter-composing.test.tsx. In a real browser: e2e/held-enter.spec.ts, e2e/held-enter-leavewar.spec.ts. */
import './escape'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const down = (at: EventTarget, o: KeyboardEventInit = {}) => at.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...o }))
const held = (at: EventTarget, o: KeyboardEventInit = {}) => down(at, { repeat: true, ...o })
const SPACE = { key: ' ' }

let heard: EventTarget[] = []
afterEach(() => { document.body.innerHTML = ''; heard = []; window.dispatchEvent(new Event('blur')) })
/** a control with a listener of its own; `takes`: it stops the browser, as a box that saves on Enter does */
const put = (tag: string, attrs: Record<string, string> = {}, takes?: (e: KeyboardEvent) => boolean): HTMLElement => {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  el.addEventListener('keydown', e => { heard.push(el); if (takes?.(e)) e.preventDefault() })
  document.body.append(el)
  return el
}
const walks = (name: string) => put('input', { 'data-enter-walks': name }, e => e.key === 'Enter')
/* LET THROUGH: the control hears it. REFUSED: it does not, and the browser is stopped */
const through = (send: () => boolean, el: EventTarget, why = 'let through') => { heard = []; send(); expect(heard, why).toEqual([el]) }
const refused = (send: () => boolean, why = 'refused') => { heard = []; expect([send(), heard.length], why).toEqual([false, 0]) }

/* what ends a hold; the press on a control that keeps it from the page, as the date box and the grid do */
const ENDS: [string, () => void][] = [
  ['a press of the mouse or a finger', () => {
    const el = put('span'); el.addEventListener('pointerdown', e => { e.stopPropagation() }); el.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  }],
  ['the window losing the keys', () => { window.dispatchEvent(new Event('blur')) }],
]

describe('Enter held presses nothing more (D4347, D287 (3), D3413, D4761)', () => {
  it('a button: once; and again when pressed afresh', () => {
    const b = put('button')
    through(() => down(b), b); refused(() => held(b)); refused(() => held(b))
    through(() => down(b), b, 'afresh'); refused(() => held(b))
  })
  it.each([
    ['a one-line box', 'input', {}], ['a link', 'a', { href: '#' }], ['a role="button"', 'div', { role: 'button', tabindex: '0' }],
    ['a tick box', 'input', { type: 'checkbox' }], ['a <summary>', 'summary', {}],
  ] as [string, string, Record<string, string>][])('%s: once', (_, tag, attrs) => {
    const el = put(tag, attrs); through(() => down(el), el); refused(() => held(el))
  })
  it('whatever the keys moved to: the question it raised, or the box behind the question', () => {
    const del = put('button'), keep = put('button'), box = put('input')
    through(() => down(del), del); refused(() => held(keep)); refused(() => held(box))
    through(() => down(keep), keep, 'afresh')
  })
  it('a repeat whose first press was never heard here', () => {
    for (const el of [put('button'), put('textarea'), walks('req-p')]) refused(() => held(el))
  })
  it('nor does any other ear on the window hear it', () => {
    const b = put('button'); let others = 0
    const ear = () => { others++ }
    window.addEventListener('keydown', ear, true)
    try { down(b); held(b); held(b); expect(others).toBe(1) } finally { window.removeEventListener('keydown', ear, true) }
  })
  it('one the page itself is sent, no control having the keys', () => { down(document); refused(() => held(document)) })
})

describe('a long box makes line after line', () => {
  it.each([['textarea', {}], ['div', { contenteditable: '' }], ['span', { contenteditable: 'true' }]] as [string, Record<string, string>][])('%s %o', (tag, attrs) => {
    const el = put(tag, attrs)
    for (const send of [() => down(el), () => held(el), () => held(el)]) { through(send, el); expect(send(), 'the browser makes its line').toBe(true) }
  })
  it('not where the press was made on something else', () => {
    const b = put('button'), t = put('textarea'); through(() => down(b), b); refused(() => held(t))
  })
  it('not one that takes Enter for itself, as the Leave War\'s Remarks does', () => {
    const t = put('textarea', {}, () => true); expect(down(t), 'taken').toBe(false); refused(() => held(t))
  })
  it('one that takes Enter alone and leaves Shift+Enter: lines while Shift is down, none once it is let go', () => {
    const t = put('textarea', {}, e => !e.shiftKey)
    through(() => down(t, { shiftKey: true }), t); through(() => held(t, { shiftKey: true }), t); refused(() => held(t))
    refused(() => held(t, { shiftKey: true }), 'the hold is over')
  })
  it('one that is not to be written in', () => { const el = put('div', { contenteditable: 'false' }); down(el); refused(() => held(el)) })
})

describe('a box that says Enter walks it (data-enter-walks)', () => {
  it('through every box of the same name, though each takes the press; the one it began in gone from the page', () => {
    const a = walks('req-p'), b = walks('req-p'), c = walks('req-p')
    through(() => down(a), a); a.remove(); through(() => held(b), b); b.remove(); through(() => held(c), c); through(() => held(c), c)
  })
  it('never into another walk', () => { const a = walks('req-p'), b = walks('req-w'); down(a); refused(() => held(b)) })
  it('once it has been anywhere else, it is over', () => {
    const a = walks('req-p'), x = put('button'), b = walks('req-p')
    down(a); refused(() => held(x)); refused(() => held(b)); refused(() => held(b))
  })
  it.each(ENDS)('%s ends it, and a hold in a long box, and a held Space', (_, end) => {
    const a = walks('req-p'), b = walks('req-p'), t = put('textarea')
    down(a); end(); refused(() => held(b))
    down(t); end(); refused(() => held(t), 'a long box'); down(t, SPACE); end(); refused(() => held(t, SPACE), 'Space')
  })
  it('a box losing the keys does not: that is how it walks', () => {
    const a = walks('req-p'), b = walks('req-p'); a.focus(); down(a); b.focus(); through(() => held(b), b)
  })
  it('only where the press began in one', () => { const x = put('button'), b = walks('req-p'); down(x); refused(() => held(b)) })
  it('the box is asked as the press goes down: a mark that comes after it walks nothing', () => {
    const a = put('input', {}, () => true); down(a); a.setAttribute('data-enter-walks', 'req-p'); refused(() => held(a))
  })
  it('and a mark that has gone stops it there', () => {
    const a = walks('req-p'); down(a); a.removeAttribute('data-enter-walks'); refused(() => held(a))
  })
  it('Shift let go: over', () => {
    const a = walks('req-p'), b = walks('req-p')
    down(a, { shiftKey: true }); through(() => held(b, { shiftKey: true }), b); refused(() => held(b))
  })
  it('Space held walks nothing', () => { const a = walks('req-p'), b = walks('req-p'); down(a, SPACE); refused(() => held(b, SPACE)) })
})

describe('Space goes on only where it began, and only if nothing there took it', () => {
  it.each([['a text box', 'input'], ['a long box', 'textarea'], ['a button', 'button']])('%s', (_, tag) => {
    const el = put(tag); through(() => down(el, SPACE), el); through(() => held(el, SPACE), el); expect(held(el, SPACE), 'the browser goes on').toBe(true)
  })
  it('the page itself, which scrolls', () => {
    expect([down(document.body, SPACE), held(document.body, SPACE), held(document.body, SPACE)]).toEqual([true, true, true])
  })
  it('a control of the app\'s own that took it: neither what the keys moved to, nor itself again', () => {
    const card = put('div', { role: 'button', tabindex: '0' }, () => true), keep = put('button')
    for (const next of [keep, card]) { expect(down(card, SPACE), 'taken').toBe(false); refused(() => held(next, SPACE)) }
  })
  it('Ctrl+Space the control does not take, Ctrl let go', () => {
    const el = put('div', { role: 'button', tabindex: '0' }, e => !e.ctrlKey)
    through(() => down(el, { ...SPACE, ctrlKey: true }), el); refused(() => held(el, SPACE))
  })
  it('Alt and Cmd the same', () => {
    for (const k of ['altKey', 'metaKey'] as const) { const el = put('input'); down(el, { ...SPACE, [k]: true }); refused(() => held(el, SPACE), k) }
  })
  it('no Enter goes on from a Space, nor a Space from an Enter', () => {
    const t = put('textarea'); down(t, SPACE); refused(() => held(t)); down(t); refused(() => held(t, SPACE))
  })
})

describe('a word being composed is the browser\'s alone', () => {
  for (const [sign, o] of [['the browser says so', { isComposing: true }], ['only key code 229 says so', { keyCode: 229 }]] as const) for (const key of ['Enter', ' '])
    it(`${key === ' ' ? 'Space' : key}, ${sign}`, () => {
      const el = put('textarea')
      for (const send of [() => down(el, { key, ...o }), () => held(el, { key, ...o })]) {
        heard = []; expect([send(), heard.length], 'the browser is not stopped, the box does not hear it').toEqual([true, 0])
      }
      refused(() => held(el, { key }), 'a plain repeat after it'); through(() => down(el, { key }), el, 'a plain fresh one')
    })
  it('it ends a hold too', () => { const t = put('textarea'); down(t); down(t, { isComposing: true }); refused(() => held(t)) })
})

it('every other key held is left alone', () => {
  const el = put('button')
  for (const key of ['ArrowDown', 'ArrowLeft', 'Tab', 'PageDown', 'Delete', 'Backspace', 'a']) {
    through(() => down(el, { key }), el, key); through(() => held(el, { key }), el, key); expect(held(el, { key }), key).toBe(true)
  }
})

/* read from the source: what no behaviour test sees */
const SRC = join(process.cwd(), 'src').replace(/\\/g, '/')
const all = (dir: string): string[] => readdirSync(dir).flatMap(n => {
  const p = `${dir}/${n}`
  return statSync(p).isDirectory() ? all(p) : /\.(tsx?|jsx?)$/.test(n) && !/\.test\./.test(n) ? [p] : []
})
describe('in the source', () => {
  it('it is loaded before any other file of the app that hears a key: the second import of main.tsx', () => {
    const imports = [...readFileSync(`${SRC}/main.tsx`, 'utf8').matchAll(/^import\s+(?:[^'"]*from\s+)?['"]([^'"]+)['"]/gm)].map(m => m[1])
    expect(imports.slice(0, 2)).toEqual(['./storage/dataspace-boot', './ui/escape'])
  })
  it('the boxes walked by Enter are these', () => {
    const marks = Object.fromEntries(all(SRC).filter(f => !f.endsWith('/ui/escape.ts'))
      .map(f => [f.slice(SRC.length + 1), (readFileSync(f, 'utf8').match(/data-enter-walks|enterWalks/g) ?? []).length] as const).filter(([, n]) => n))
    expect(marks, 'a new box walked by Enter names itself here with its reason').toEqual({
      'leavewar/ui/FlyEdit.tsx': 1,         // a Required figure nobody has typed in: held, Enter walks the flying days
      'tracker/components/Header.jsx': 1,   // Find event: held, Enter goes round the matches
    })
  })
})
