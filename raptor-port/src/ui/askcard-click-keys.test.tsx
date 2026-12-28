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

/* FROM WHEREVER THE WORDS STAND, AND HOWEVER THE BROWSER ROUNDS THEIR PLACE (three blind reads and a redesign, 29 Dec 26: ui/AskCard.tsx lineOn). A wheel leaves
   the words inside a line; a place is rounded to a pixel of the screen, which at two-thirds zoom is one and a half of the page's; a part can be lower than a line */
describe('the keys by what shows now (D4347, D4723)', () => {
  const G = 16.2, A = 16.8
  type Lay = { h: number; scale: number; grey: number; amber: number; round: (x: number) => number }
  let lay: Lay = { h: 24, scale: 1, grey: 5, amber: 0, round: Math.round }, at = 0
  const total = () => lay.amber ? lay.grey * G + 9 + lay.amber * A : lay.grey * G
  const foot = () => Math.max(0, total() - lay.h)
  const snap = (x: number) => Math.min(Math.max(lay.round(Math.min(Math.max(x, 0), foot()) * lay.scale) / lay.scale, 0), foot())
  const linesNow = () => [...Array(lay.grey).keys()].map(i => [i * G, (i + 1) * G]).concat([...Array(lay.amber).keys()].map(i => [lay.grey * G + 9 + i * A, lay.grey * G + 9 + (i + 1) * A]))
  /* one card, laid out anew for each case: every size is read as the key is pressed */
  function lays(warned: boolean) {
    render(<AskCard at={null} testid="ask" label="q" question="Delete Kestrel?" sub="Days he flew keep his puck." warn={warned ? 'Only a master admin can plan 150.' : undefined} onCancel={() => {}}>
      <button type="button" className="abtn primary" data-testid="keep">Cancel</button></AskCard>)
    const n = t('ask').querySelector<HTMLElement>('.askcard-sub')!, w = n.querySelector<HTMLElement>('.askcard-warn')
    Object.defineProperties(n, { clientHeight: { get: () => Math.round(lay.h), configurable: true }, scrollHeight: { get: () => Math.round(total()), configurable: true }, scrollTop: { get: () => at, set: (v: number) => { at = snap(v) }, configurable: true } })
    n.style.lineHeight = G + 'px'; n.getBoundingClientRect = () => new DOMRect(0, 100, 290, lay.h)
    if (w) { w.style.lineHeight = A + 'px'; w.style.marginTop = '9px'; w.getBoundingClientRect = () => new DOMRect(0, 100 + lay.grey * G + 9 - at, 290, lay.amber * A) }
  }
  const to = (l: Partial<Lay>) => { lay = { h: 24, scale: 1, grey: 5, amber: 0, round: Math.round, ...l }; Object.defineProperty(window, 'devicePixelRatio', { value: lay.scale, configurable: true }); at = 0 }
  const key = (k: string) => { fireEvent.keyDown(t('keep'), { key: k }); return Math.round(at * 100) / 100 }
  afterEach(() => { Object.defineProperty(window, 'devicePixelRatio', { value: 1, configurable: true }) })
  const pairs = [['ArrowDown', 'ArrowUp'], ['PageDown', 'PageUp']] as const

  it.each(pairs)('at two-thirds zoom %s and %s go down and all the way back', (down, up) => {
    lays(false); to({ scale: 2 / 3 })
    expect([key('Home'), key(down), key(down), key(up), key(up)]).toEqual([0, 15, 31.5, 15, 0])
  })
  it.each(pairs)('left inside a line by the wheel, %s brings the next one whole, grey or amber', down => {
    lays(true); to({ scale: 1.25, h: 19.45, grey: 2, amber: 3 }); at = 34.4
    expect(key(down), 'the first amber line, 41.4').toBe(40.8)
    cleanup(); lays(false); to({ scale: 1.25, h: 18.45 }); at = 9.6
    expect(key(down), 'the second grey line, 16.2').toBe(16)
  })
  it('a part lower than a line: down reaches the end and stays there, and never goes back', () => {
    lays(true); to({ h: 11.45, grey: 2, amber: 3 })
    expect(Array.from({ length: 10 }, () => key('ArrowDown'))).toEqual([11, 16, 27, 41, 52, 58, 69, 75, 80, 80])
    expect([key('End'), key('PageDown'), key('ArrowDown')]).toEqual([80, 80, 80])
    cleanup(); lays(false); to({ h: 11.45 })
    const end = key('End'); expect(end).toBeGreaterThan(69); expect(key('ArrowDown')).toBe(end)
  })
  it('a line cut by a hair at the top comes whole by a move that is seen', () => {
    lays(false); to({ scale: 1.25 }); at = 16.8
    expect([key('ArrowUp'), key('ArrowUp')]).toEqual([8.8, 0])
  })
  it('half way between two lines: to the line that comes next (its landing before 29 Dec 26, but for a pixel of the screen)', () => {
    lays(false); to({ scale: 2, h: 31, grey: 40 }); at = 526.5
    expect(key('ArrowDown')).toBe(550.5)
  })
  it('a page up keeps a line in sight; two lines a browser calls 32 tall are two; the 9 before the amber is no line', () => {
    lays(false); to({ h: 100, grey: 24 }); at = 320
    const before = at, first = linesNow().find(l => l[0]! >= before - 0.01)!
    key('PageUp'); expect(first[1]! <= at + lay.h + 0.01, 'the line that stood at the top is still whole').toBe(true); expect(before - at).toBeGreaterThan(60)
    to({ h: 17, grey: 2, scale: 100 }); expect(key('ArrowDown')).toBeCloseTo(15.4, 1)
    cleanup(); lays(true); to({ h: 40, grey: 2, amber: 3, scale: 100 }); expect(key('ArrowDown')).toBeCloseTo(41.4, 1)
  })
  it('a browser that keeps whole pixels of the page, on a sharp screen: no key sticks, no line is gone by', () => {
    lays(true)
    const bad: string[] = []
    for (const r of [Math.round, Math.floor, Math.ceil]) for (const h of [12.45, 18.45, 24.45, 33.45, 41.45]) for (const k of ['ArrowDown', 'PageDown', 'ArrowUp', 'PageUp']) {
      to({ scale: 2, h, amber: 3, round: x => Math.min(r(x / 2), Math.floor(foot())) * 2 })
      const down = k.endsWith('Down'), end = down ? Math.floor(foot()) : 0; at = snap(down ? 0 : foot())
      const stops = [at]
      for (let i = 0; i < 30; i++) { const was = at; key(k); if (at === was) break; stops.push(at) }
      if (at !== end) bad.push(`${k}, ${h} tall, ${r.name}: stuck at ${at}`)
      if (h > A + 1) for (const [a, b] of linesNow()) if (b! <= Math.floor(foot()) + h && !stops.some(y => y <= a! + 0.02 && y + h >= b! - 0.02)) bad.push(`${k}, ${h} tall, ${r.name}: the line at ${a!.toFixed(1)} never whole`)
    }
    expect(bad.slice(0, 12)).toEqual([])
  })
  it('a page up is never less than an arrow up, and keeps a line that was whole where more than four show', () => {
    lays(false)
    const bad: string[] = [], whole = (y: number, h: number) => linesNow().flatMap(([a, b], i) => a! >= y - 0.02 && b! <= y + h + 0.02 ? [i] : [])
    for (const scale of [2 / 3, 1.25]) for (const h of [18.45, 34.95, 47, 63.55, 81.15, 88.85]) for (let s = 1; s < 12 * G - h; s += 7.3) {
      to({ scale, h, grey: 12 }); const from = snap(s)
      at = from; key('ArrowUp'); const arrow = at
      at = from; key('PageUp')
      const what = `from ${from.toFixed(2)}, ${h} tall, zoom ${scale.toFixed(2)}: arrow ${arrow.toFixed(2)}, page ${at.toFixed(2)}`
      if (at > arrow + 0.02) bad.push('less than an arrow, ' + what)
      const had = whole(from, h), has = whole(at, h)
      if (h > 4 * G + 2 && had.length && !had.some(i => has.includes(i))) bad.push('kept no line, ' + what)
    }
    expect(bad.slice(0, 6)).toEqual([])
  })
  it.each([[5, 0], [40, 0], [1, 2], [2, 3]])('%i grey and %i amber lines: from everywhere, by every key, at each zoom and rounding, nothing is gone by', (grey, amber) => {
    lays(amber > 0)
    const bad: string[] = []
    /* a sample: the whole was swept by a model of this handler, 41 million runs (29 Dec 26) */
    for (const scale of [2 / 3, 1.25]) for (const round of [Math.round, Math.floor, Math.ceil]) for (const h of grey > 9 ? [18.45, 41.45] : [12.45, 18.45, 24.45, 33.45, 41.45]) {
      to({ scale, round, h, grey, amber }); if (total() <= h + 1) continue
      const all = linesNow(), spot = Math.max(1, 1 / scale)
      const starts = [0, foot()]; for (let y = 0; y < foot(); y += grey > 9 ? 213.3 : 13.3) starts.push(y)
      for (const k of ['ArrowDown', 'PageDown', 'ArrowUp', 'PageUp']) for (const start of starts) {
        const way = k.endsWith('Down') ? 1 : -1; at = snap(start)
        const from = at, stops = [at]
        for (let i = 0; i < 400; i++) { const was = at; key(k); if (at === was) break; if ((at - was) * way < 0) bad.push(`${k} went back at ${was}`); stops.push(at) }
        const end = way > 0 ? snap(foot()) : 0, what = `${k} from ${from.toFixed(2)}, ${h} tall, zoom ${scale.toFixed(2)}, ${round.name}`
        if (Math.abs(at - end) > 0.02) bad.push(`${what}: stuck at ${at}`)
        if (h < A + spot) continue                                      // (less than a pixel over a line, or lower: no place may show it whole; the end not reached is told above)
        for (const [a, b] of all) if (way > 0 ? b! > from + h + 0.02 && a! < end + h - spot * 2 : a! < from - 0.02) {
          if (way > 0 && b! > end + h + 0.02) continue                  // (the last line, where the browser rounds the end itself short)
          if (!stops.some(y => y <= a! + 0.02 && y + h >= b! - 0.02)) bad.push(`${what}: the line at ${a!.toFixed(1)} never whole`)
        }
      }
    }
    expect(bad.slice(0, 12)).toEqual([])
  }, 60_000)
})
