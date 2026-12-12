// @vitest-environment jsdom
/* THE PROOF THAT THE TESTS' FASTER ATTRIBUTE SEARCH CHANGES NO TEST'S MEANING ([TEST-DIET], D3905 — src/testing/
   fast-attr-qsa.ts). On the real App's pages — Edit Schedule's week, the Scheduler Board open, View-only Sched — every
   search the after-paint pass makes, and the shapes around them, is answered both ways, the walk and jsdom's own
   engine, and must give the same elements in the same order. Every other selector shape is left to jsdom. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from '../ui/App'
import { initStore, setSession, notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { openScheduler, closeScheduler } from '../ui/board'
import { fastParts, jsdomQsa, walkAll, walkAnswers } from './fast-attr-qsa'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

describe('which selectors the walk answers', () => {
  it('only bare attribute shapes, comma-separated, with at most an id ancestor and a tag', () => {
    expect(fastParts('[data-warnkey]')).toEqual([{ id: null, tag: null, attr: 'data-warnkey' }])
    expect(fastParts('[data-slot],[data-fill]')).toHaveLength(2)
    expect(fastParts('#eWeek [data-txt], #schedBoard input[data-bfld]')).toEqual([
      { id: 'eWeek', tag: null, attr: 'data-txt' }, { id: 'schedBoard', tag: 'input', attr: 'data-bfld' }])
    for (const other of ['.puck[data-person]', '[data-slot="1"]', '#eWeek > [data-txt]', '[data-a] [data-b]', 'div',
      ':scope > [data-x]', '[data-x]:not(.y)', '#a #b [data-x]', '',
      // the narrowed contract (the blind reads of 12 Dec 26): lowercase names only, CSS whitespace only
      '[DATA-X]', '[viewBox]', '#a RECT[data-x]', '#a linearGradient[data-x]', '#a [data-x]', '#a\u000b[data-x]', '[data-x]\u000b'])
      expect(fastParts(other), JSON.stringify(other)).toBeNull()
    expect(fastParts('#eWeek\t[data-txt]\n')).toEqual([{ id: 'eWeek', tag: null, attr: 'data-txt' }])
  })
})

let host: HTMLDivElement, root: Root
beforeAll(async () => {
  initStore(); HOOKS.isPhone = () => false
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
}, 60_000)
afterAll(async () => { await act(async () => { root.unmount() }); host.remove() })

const SELS = ['[data-warnkey]', '[data-slot],[data-fill]', '[data-inpseat]', '#eWeek [data-txt], #schedBoard input[data-bfld]',
  '[data-bfld]', '[data-txt]', '[data-person]', '#vWeek [data-txt]', '#eWeek input[data-txt]', '[data-day],[data-slot]']
const same = (label: string) => {
  let seen = 0
  const roots: (Document | Element)[] = [document, ...[...document.querySelectorAll('.day, #schedBoard, .sb-boardwrap')].slice(0, 6)]
  for (const r of roots) for (const s of SELS) {
    // the installed search, as every test meets it: the walk where it may answer, jsdom otherwise
    const got = r.querySelectorAll(s)
    expect(Array.isArray(got), `${label}: "${s}" answered by the walk only where it may`).toBe(walkAnswers(r, fastParts(s)!))
    const slow = jsdomQsa(r, s), fast = [...got]
    if (walkAnswers(r, fastParts(s)!)) expect(walkAll(r, fastParts(s)!, s)).toEqual(fast)
    expect(fast.length, `${label}: "${s}" count`).toBe(slow.length)
    expect(fast.every((e, i) => e === slow[i]), `${label}: "${s}" same elements, same order`).toBe(true)
    seen += slow.length
  }
  expect(seen, `${label}: the page has what the searches look for`).toBeGreaterThan(100)
}
const goto = async (p: string) => {
  const a = [...document.querySelectorAll('.nav a[data-page]')].find(x => (x as HTMLElement).dataset.page === p) as HTMLElement
  await act(async () => { a.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}

/* The two blind reads of 12 Dec 26 (raptor-port/docs/superpowers/briefs/2026-12-12-test-diet-fast-qsa-reads.md):
   shapes the walk once answered differently from jsdom. The INSTALLED search must agree with jsdom's own, answer or
   error alike. */
const outcome = (f: () => ArrayLike<Element>): string => {
  try { return Array.from(f()).map(e => e.localName + '#' + (e.id || '?')).join(',') } catch (e) { return 'throws ' + (e as Error).name }
}
const agree = (r: Document | Element, sel: string) =>
  expect(outcome(() => r.querySelectorAll(sel)), `"${JSON.stringify(sel)}" from ${r.nodeType === 9 ? 'the document' : (r as Element).localName}`)
    .toBe(outcome(() => jsdomQsa(r, sel)))
describe('the installed search agrees with jsdom on the shapes the blind reads found', () => {
  const fixture = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d); return d }
  it('an element-rooted search whose part names an id ancestor (Astra, important)', () => {
    const d = fixture('<div id="eWeekX"><div class="dayX"><input id="boxX" data-txt></div></div>')
    for (const r of [d.querySelector('.dayX')!, d.querySelector('#eWeekX')!, d])
      for (const s of ['#eWeekX [data-txt], #schedBoardX input[data-bfld]', '#eWeekX [data-txt]', '#eWeekX input[data-txt]']) agree(r, s)
    d.remove()
  })
  it('whitespace CSS does not count as whitespace (both reads, nit)', () => {
    const d = fixture('<div id="eWeekW"><input id="boxW" data-txt></div>')
    for (const s of ['#eWeekW [data-txt]', '#eWeekW\u000b[data-txt]', '[data-txt]\u000b', ' [data-txt]', '#eWeekW\t[data-txt]'])
      agree(document, s)
    d.remove()
  })
  it('SVG elements and names that are not all lowercase (both reads, nit)', () => {
    const d = fixture('<div id="BoxS"><svg id="flowSvgS" viewBox="0 0 1 1"><linearGradient id="gradS" data-x=""></linearGradient>' +
      '<foreignObject id="foS" data-x=""></foreignObject><rect id="rectS" data-x=""></rect></svg><span id="spanS" data-x></span></div>')
    for (const s of ['[viewbox]', '[VIEWBOX]', '[viewBox]', '#flowSvgS linearGradient[data-x]', '#BoxS foreignObject[data-x]',
      '#BoxS RECT[data-x]', '#BoxS SPAN[data-x]', '#BoxS [data-x]', '[DATA-X]']) agree(document, s)
    d.remove()
  })
  it('an XML document', () => {
    const x = new DOMParser().parseFromString('<r><a id="a"><Sub id="s" Foo="1"/><sub id="t" foo="1"/></a></r>', 'application/xml')
    for (const s of ['#a Sub[Foo]', '[Foo]', '[foo]', '#a sub[foo]']) agree(x, s)
    for (const s of ['#a Sub[Foo]', '[foo]']) agree(x.documentElement, s)
  })
})

describe('the walk answers exactly as jsdom does, on the real pages', () => {
  it('Edit Schedule, the week', async () => { await goto('editsched'); same('Edit Schedule') })
  it('Edit Schedule, the Scheduler Board open', async () => {
    await act(async () => { openScheduler(0); notify() }); same('the board')
    await act(async () => { closeScheduler(); notify() })
  })
  it('View-only Sched', async () => { await goto('viewsched'); same('View-only Sched') })
  it('the installed search hands back the walk\'s answer, with item()', async () => {
    await goto('editsched')
    const got = document.querySelectorAll('[data-slot],[data-fill]') as any
    expect(Array.isArray(got), 'answered by the walk').toBe(true)
    expect(got.item(0)).toBe(jsdomQsa(document, '[data-slot],[data-fill]')[0])
    expect(document.querySelectorAll('.puck[data-person]') instanceof NodeList, 'any other shape left to jsdom').toBe(true)
  })
})
