// @vitest-environment jsdom
/* WHAT A QUESTION CARD DOES WITH ITS OWN CLICKS AND KEYS ([ASTRA-LOOK-BACK-FAULTS] R7-1, the second blind reads of 28 Dec 26; his D4347: a
   warning naming everyone, read before it is answered). A click on its words went through it to whatever it was drawn inside: in the
   opened day that opened the input under it. And names longer than the card could be scrolled by a finger or a wheel, never by the keyboard, which the card
   holds. In a real browser: e2e/inputs-shared-delete.spec.ts. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AskCard } from './AskCard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
afterEach(cleanup)

const t = (id: string) => screen.getByTestId(id)
/* the names' box, `shown` tall of `all` (jsdom lays nothing out) */
function names(shown: number, all: number): HTMLElement {
  const n = t('ask').querySelector<HTMLElement>('.askcard-sub')!
  Object.defineProperty(n, 'clientHeight', { value: shown, configurable: true }); Object.defineProperty(n, 'scrollHeight', { value: all, configurable: true })
  return n
}
const card = (go = () => {}) => (
  <AskCard at={null} testid="ask" label="q" question="Delete this input for all 32 people?" sub="Ammo, Blaze and you" onCancel={() => {}}>
    <button type="button" className="abtn danger" data-testid="go" onClick={go}><span data-testid="word">Delete</span></button>
    <button type="button" className="abtn primary" data-testid="keep">Keep</button>
  </AskCard>)

it('a click on the card’s words or its bare surface reaches nothing it stands in; one on an answer reaches all it did', () => {
  const under = vi.fn(), page = vi.fn(), go = vi.fn()
  document.addEventListener('click', page)
  try {
    // eslint-disable-next-line react-doctor/no-static-element-interactions, react-doctor/click-events-have-key-events -- a stand-in for the opened day's card, which opens on a click anywhere on it
    render(<div onClick={under}>{card(go)}</div>)
    for (const el of [t('ask'), t('ask').querySelector('.askcard-q')!, t('ask').querySelector('.askcard-sub')!, t('ask').querySelector('.askcard-btns')!]) act(() => { fireEvent.click(el, { detail: 1 }) })
    expect([under.mock.calls.length, page.mock.calls.length]).toEqual([0, 0])
    act(() => { fireEvent.click(t('word'), { detail: 1 }) })
    expect([go.mock.calls.length, under.mock.calls.length, page.mock.calls.length]).toEqual([1, 1, 1])
  } finally { document.removeEventListener('click', page) }
})

it('a mouse pressed on its words or bare surface leaves the keys on its answers; one on an answer is the answer’s (D4347)', () => {
  render(card())
  for (const c of ['.askcard-q', '.askcard-sub', '.askcard-btns']) expect(fireEvent.mouseDown(t('ask').querySelector(c)!), c).toBe(false)
  expect(fireEvent.mouseDown(t('word'))).toBe(true)
})

describe('names longer than the card shows are scrolled by the keys (D4347)', () => {
  it('End, Home, the arrows and the Page keys move them, and move nothing behind the card', () => {
    render(card())
    const n = names(100, 400)
    const key = (k: string) => { const went = fireEvent.keyDown(t('keep'), { key: k }); return [went, n.scrollTop] }
    expect(key('ArrowDown')).toEqual([false, 32])
    expect(key('PageDown')).toEqual([false, 112])             // (six whole lines of 16 show: five on, one kept)
    expect(key('ArrowUp')).toEqual([false, 80])
    expect(key('PageUp')).toEqual([false, 0])
    expect(key('End')).toEqual([false, 400])                   // (a browser stops at the last line)
    expect(key('Home')).toEqual([false, 0])
  })
  it('with one line of them showing, each key moves them by that line: never by nothing, never past one unseen', () => {
    render(card())
    const n = names(16, 400)
    const key = (k: string) => { fireEvent.keyDown(t('keep'), { key: k }); return n.scrollTop }
    expect([key('PageDown'), key('PageDown'), key('PageUp'), key('ArrowDown'), key('ArrowUp'), key('PageUp')]).toEqual([16, 32, 16, 32, 16, 0])
    names(24, 400); n.scrollTop = 0
    expect([key('PageDown'), key('ArrowDown'), key('ArrowUp'), key('PageUp')], 'one line and half the next: the next one whole').toEqual([16, 32, 16, 0])
    n.scrollTop = 20                                           // (a wheel left it inside a line)
    expect(key('ArrowDown'), 'from the line it is nearest').toBe(32)
    names(40, 400); n.scrollTop = 0
    expect([key('PageDown'), key('ArrowDown')], 'a page is a step at least, and no more than what shows').toEqual([32, 64])
  })
  it('a shortcut is the browser’s; every other key, and all of them where the names all show, are as before', () => {
    render(card())
    const n = names(100, 400)
    for (const more of [{ ctrlKey: true }, { altKey: true }, { metaKey: true }]) expect(fireEvent.keyDown(t('keep'), { key: 'End', ...more })).toBe(true)
    for (const k of ['a', 'Shift', 'ArrowLeft']) expect(fireEvent.keyDown(t('keep'), { key: k }), k).toBe(true)
    names(100, 100)
    for (const k of ['End', 'Home', 'ArrowDown', 'PageDown']) expect(fireEvent.keyDown(t('keep'), { key: k }), k).toBe(true)
    expect(n.scrollTop).toBe(0)
  })
})

/* THE AMBER LINE UNDER THE GREY (his D4723; two blind reads, 29 Dec 26): it stands 9 lower and its lines are a little taller, so keys that counted in
   grey lines went by the first amber line in a part 19 tall. Laid out by hand from the stylesheet: grey 16.2 a line, amber 16.8 */
describe('grey words and an amber line together: the keys bring every line whole into sight (D4723, D4347)', () => {
  const G = 16.2, A = 16.8
  /* the lines `key` never showed whole, from where `first` puts it; `grey` and `amber` lines, `ch` of them showing */
  function missed(first: string, key: string, ch: number, grey: number, amber: number): string[] {
    render(<AskCard at={null} testid="ask" label="q" question="Delete Kestrel?" sub="Days he flew keep his puck." warn={amber ? 'Only a master admin can plan 150.' : undefined} onCancel={() => {}}>
      <button type="button" className="abtn primary" data-testid="keep">Cancel</button></AskCard>)
    const start = grey * G + 9, all = amber ? start + amber * A : grey * G, n = names(ch, Math.round(all)), w = n.querySelector<HTMLElement>('.askcard-warn')
    let top = 0
    Object.defineProperty(n, 'scrollTop', { get: () => top, set: (v: number) => { top = Math.min(Math.max(0, v), Math.max(0, all - ch)) }, configurable: true })
    n.style.lineHeight = G + 'px'; n.getBoundingClientRect = () => new DOMRect(0, 100, 290, ch)
    if (w) { w.style.lineHeight = A + 'px'; w.style.marginTop = '9px'; w.getBoundingClientRect = () => new DOMRect(0, 100 + start - top, 290, amber * A) }
    const lines = [...Array(grey).keys()].map(i => ({ id: 'grey ' + (i + 1), a: i * G, b: (i + 1) * G })).concat([...Array(amber).keys()].map(i => ({ id: 'amber ' + (i + 1), a: start + i * A, b: start + (i + 1) * A })))
    const seen = new Set<string>(), look = () => { for (const l of lines) if (l.a >= top - 0.5 && l.b <= top + ch + 0.5) seen.add(l.id) }
    fireEvent.keyDown(t('keep'), { key: first }); look()
    for (let i = 0; i < grey + amber; i++) { fireEvent.keyDown(t('keep'), { key }); look() }
    cleanup()
    return lines.map(l => l.id).filter(id => !seen.has(id))
  }
  it.each([['Home', 'ArrowDown'], ['Home', 'PageDown'], ['End', 'ArrowUp'], ['End', 'PageUp']])('from %s by %s, a part from 17 to 90 tall, two and three amber lines, and none', (first, key) => {
    const bad: string[] = []
    for (let ch = 17; ch <= 90; ch++) for (const [g, a] of [[1, 2], [2, 2], [2, 3], [5, 0]] as const) {
      const m = missed(first, key, ch, g, a)
      if (m.length) bad.push(`${ch} tall, ${g} grey and ${a} amber: ${m.join(', ')}`)
    }
    expect(bad).toEqual([])
  }, 60_000)
})
