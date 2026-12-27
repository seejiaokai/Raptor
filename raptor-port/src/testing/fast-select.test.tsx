// @vitest-environment jsdom
/* THE PROOF THAT THE TESTS' FASTER SEARCH CHANGES NO TEST'S MEANING (src/testing/fast-select.ts, whose head says what it answers and why). The
   set-up file has put it in already, so every search below is made as any test makes it, and set beside jsdom's own answer: the same
   elements in the same order, the same first match, the same error, the same kind of list. Made-up searches over made-up pages first, then the
   cases readers found by name, then the real App's pages; last, that a difference fails the test it happens in, whatever swallows it. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from '../ui/App'
import { initStore, setSession, notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { openScheduler, closeScheduler } from '../ui/board'
import { COUNTS, METHODS, PROVED_ON, installFastSelect, jsdomAnswer, parseSel, type Method } from './fast-select'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
installFastSelect()

/* ---- one search, both ways ---- */
const NAMES = new WeakMap<object, number>()
let named = 0
const nameOf = (e: any): string => { let n = NAMES.get(e); if (!n) { n = ++named; NAMES.set(e, n) } return `${e.localName}#${n}` }
const told = (f: () => any): string => {
  let v: any
  try { v = f() } catch (e) { return 'throws ' + (e as Error).name + ' ' + ((e as any).code ?? '') }
  if (v === null || typeof v !== 'object') return String(v)
  if (v instanceof Element) return nameOf(v)
  return `${Object.prototype.toString.call(v)} ${v instanceof NodeList} ${Array.isArray(v)} ${typeof v.map} [${[...v].map(nameOf).join(' ')}] ${[0, v.length - 1, v.length, -1].map(i => { const x = v.item(i); return x ? nameOf(x) : String(x) }).join(' ')} ${Object.keys(v).length}`
}
const differ = (method: Method, on: Document | Element, sel: string): string | null => {
  const a = told(() => (on as any)[method](sel)), b = told(() => jsdomAnswer(method, on, sel))
  return a === b ? null : `${method} ${JSON.stringify(sel)} on ${on.nodeType === 9 ? 'the document' : (on as Element).outerHTML.slice(0, 200)}\n  here  ${a}\n  jsdom ${b}`
}
const agree = (method: Method, on: Document | Element, sel: string): void => expect(differ(method, on, sel)).toBeNull()
const agreeAll = (on: Document | Element, sel: string): void => { for (const m of on.nodeType === 9 ? METHODS.slice(0, 2) : METHODS) agree(m, on, sel) }
const answered = (): Record<Method, number> => Object.fromEntries(METHODS.map(m => [m, COUNTS[m].answered])) as Record<Method, number>
const page = (html: string): HTMLElement => { const d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d); return d }

describe('which selectors it answers', () => {
  it('compounds of classes and attributes, in a comma list, and an id before one bare attribute', () => {
    for (const s of ['[data-warnkey]', '.puck[data-person]', '[data-slot],[data-fill]', '.sb-fresh, .sb-fresh-out', '.day[data-day="0"]', "[data-testid='head-2026-01-05']",
      '[data-slot="d:0.1.+"]', '[data-x="a > b"]', '[data-x="(a] "]', '#eWeek [data-txt], #schedBoard input[data-bfld]', ' [data-txt]', '.a.b[c][d="e f"]']) expect(parseSel(s), s).not.toBeNull()
  })
  it('nothing else', () => {
    for (const s of ['', '*', 'div', 'div.x', '.x div', '.x .y', '.x > .y', '.x+.y', '.x:not(.y)', ':scope > .x', '#x', '#x.y', '#x .y', '#x [data-a="1"]', '#x #y [data-a]', '#x > [data-a]',
      '[id]', '[id="x"]', '[class]', '[class="x"]', '[lang]', '[DATA-X]', '[viewBox]', '[data-x^="a"]', '[data-x*="a"]', '[data-x~="a"]', '[data-x=a]', '[data-x="a" i]', '[data-x=""]',
      '[data-x="a\\"]', '[data-x="a,b"]', '[data-x="é"]', '[data-x="a\u0000"]', '[data-x="a\tb"]', '.é', '.\\31', '.x,', ',.x', '.x,,.y', '#a RECT[data-x]',
      '#a\u00a0[data-x]', '[data-x]\u000b', '[svg|href]', '[*|href]', 'svg|a']) expect(parseSel(s), JSON.stringify(s)).toBeNull()
  })
})

/* ---- made-up searches over made-up pages ---- */
const random = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const SVG = 'http://www.w3.org/2000/svg', XLINK = 'http://www.w3.org/1999/xlink', HTML = 'http://www.w3.org/1999/xhtml'
const CLASS = ['k', 'm', 'puck', 'K', 'Puck', 'sb-fresh', 'dc-ghost', 'null', 'host']
const ATTR = ['data-a', 'data-b', 'href', 'viewbox', 'title', 'type', 'checked', 'data-host']
const VAL = ['1', 'x', 'X', '0.1.p', '0x1xp', 'd:0.1.+', 'a b', 'text', 'TEXT', 'iu:4~hex', 'a+b', 'null', 'ΟΣΑ', 'οσα', 'x\u0000', 'é', 'a > b', '(x)', 'a|b', '\u212a', 'k', ' a', 'a\n']
function build(rnd: () => number): { root: Element; all: Element[] } {
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)]!
  const root = document.createElement('div'), all: Element[] = [root]
  const size = 6 + Math.floor(rnd() * 26), odd = rnd() < 0.5
  for (let i = 0; i < size; i++) {
    const kind = odd ? rnd() : 0.5 + rnd() / 2
    const e: Element = kind < 0.06 ? document.createElementNS(SVG, 'svg') : kind < 0.1 ? document.createElementNS(SVG, pick(['linearGradient', 'use', 'input', 'INPUT']))
      : kind < 0.13 ? document.createElementNS(HTML, pick(['p:div', 'p:input', 'INPUT'])) : kind < 0.15 ? document.createElementNS('urn:x', pick(['input', 'q:input', 'input:x'])) : document.createElement(pick(['div', 'span', 'input', 'b']))
    if (rnd() < 0.55) e.setAttribute('class', Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => pick(odd ? CLASS : CLASS.slice(0, 3))).join(odd ? pick([' ', '  ', '\t', '\n', '\u00a0', '\u000b']) : ' '))
    for (let k = Math.floor(rnd() * 4); k > 0; k--) e.setAttribute(pick(ATTR), rnd() < 0.2 ? '' : pick(odd ? VAL : VAL.slice(0, 9)))
    if (rnd() < 0.2) e.setAttribute('id', pick(['x', 'y', 'z', 'X']))
    if (odd && rnd() < 0.2) {
      const [ns, name] = pick([[XLINK, 'xlink:href'], [null, 'viewBox'], ['urn:x', 'q:data-a'], ['urn:x', 'data-a'], ['urn:x', 'class'], ['urn:x', 'id'], ['urn:x', 'q:class'], ['urn:x', 'Q:ID'], [null, 'CLASS'], [null, 'Data-B'], [null, 'ID'], ['http://www.w3.org/XML/1998/namespace', 'xml:title']] as const)
      e.setAttributeNS(ns, name, pick([...VAL, ...CLASS, 'x']))
    }
    pick(all).appendChild(e); all.push(e)
  }
  return { root, all }
}
function selector(rnd: () => number): string {
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)]!
  const value = () => { const v = pick(VAL), q = pick(['"', "'"]); return q + v + q }
  const simple = () => (rnd() < 0.45 ? '.' + pick(CLASS) : `[${pick(ATTR)}${rnd() < 0.55 ? pick(['=', '=', '=', '=', '=', '^=', '*=', '~=']) + value() : ''}]`)
  const compound = () => (rnd() < 0.06 ? pick(['div', 'input', '*']) : '') + Array.from({ length: 1 + Math.floor(rnd() * 2.4) }, simple).join('')
  const part = () => { const r = rnd(); return r < 0.8 ? compound() : r < 0.9 ? `#${pick(['x', 'y', 'z'])} ${rnd() < 0.5 ? pick(['input', 'div', 'use']) : ''}[${pick(ATTR)}]` : compound() + pick([' ', ' > ', ' + ']) + compound() }
  return Array.from({ length: rnd() < 0.7 ? 1 : 2 + Math.floor(rnd() * 2) }, part).join(pick([',', ', ', ' , ']))
}

describe('made-up searches over made-up pages', () => {
  /* the seed is fixed, so a red one is red again; FAST_SELECT_PAGES asks for more of them by hand */
  const PAGES = Number(process.env.FAST_SELECT_PAGES) || 120, SEARCHES = 30
  it(`${PAGES} pages, ${SEARCHES} searches each: every one as jsdom answers it, and each method answered here many times`, () => {
    const before = answered(), rnd = random(Number(process.env.FAST_SELECT_SEED) || 622), bad: string[] = []
    let did = 0
    for (let p = 0; p < PAGES && bad.length < 12; p++) {
      const { root, all } = build(rnd), stands = rnd() < 0.8
      if (stands) document.body.appendChild(root)
      for (let i = 0; i < SEARCHES; i++) {
        const sel = selector(rnd), on = all[Math.floor(rnd() * all.length)]!
        const asks: [Method, Document | Element][] = [['querySelectorAll', document], ['querySelector', document], ['querySelectorAll', on], ['querySelector', on], ['closest', on], ['matches', on]]
        for (const [m, o] of asks) { did++; const d = differ(m, o, sel); if (d) bad.push(d) }
      }
      root.remove()
    }
    expect(bad.length, `${bad.length} of ${did} differ:\n${bad.slice(0, 12).join('\n')}`).toBe(0)
    for (const m of METHODS) expect(answered()[m] - before[m], m).toBeGreaterThan(PAGES)
  }, process.env.FAST_SELECT_PAGES ? 600_000 : undefined)
})

describe('the cases the readers found, by name', () => {
  const on = (html: string, sels: string[], also: (d: HTMLElement) => void = () => {}) => {
    const d = page(html)
    also(d)
    try { for (const s of sels) { agreeAll(document, s); for (const e of [d, ...d.querySelectorAll('*')]) agreeAll(e, s) } } finally { d.remove() }
  }
  it('a repeated id, and its reverse', () => {
    on('<p id="x"></p><p id="x" class="wanted" data-a><b data-a></b></p>', ['#x.wanted', '#x [data-a]', '#x b[data-a]', '.wanted'])
    on('<p id="x" class="wanted" data-a><b data-a></b></p><p id="x"><b data-a></b></p>', ['#x.wanted', '#x [data-a]', '#x b[data-a]', '.wanted'])
  })
  it('values and classes alike only when case is ignored, a last sigma among them', () => on('<p data-a="ΟΣΑ" class="Day"></p><p data-a="οσα"></p><p data-a="X"></p><input type="TEXT">',
    ['[data-a="ΟΣΑ"]', '[data-a="x"]', '[data-a="X"]', '.day', '.Day', '[type="text"]']))
  it('a zero character', () => on('<p></p><p data-a="x"></p>', ['[data-a="x"]', '[data-a="x\u0000"]', '.a\u0000'], d => { d.firstElementChild!.setAttribute('data-a', 'x\u0000') }))
  it('elements that are not plain HTML, by the tag\'s own name or a prefixed one', () => on('<div id="x"></div>', ['#x div[data-a]', '#x [data-a]', '.k'], d => {
    for (const [ns, name] of [[HTML, 'p:div'], [HTML, 'DIV'], [SVG, 'div'], ['urn:x', 'q:div'], [null, 'div']] as const) { const e = document.createElementNS(ns, name); e.setAttribute('data-a', ''); e.setAttribute('class', 'k'); d.firstElementChild!.append(e) } }))
  it('SVG: names that keep their capitals, xlink:href', () => on('<div id="BoxS"><svg id="flowS" viewBox="0 0 1 1"><linearGradient data-x=""></linearGradient><foreignObject data-x=""></foreignObject><rect data-x=""></rect><use xlink:href="#a"></use></svg><span data-x></span></div>',
    ['[viewbox]', '[viewBox]', '[VIEWBOX]', '#flowS linearGradient[data-x]', '#BoxS foreignObject[data-x]', '#BoxS RECT[data-x]', '#BoxS SPAN[data-x]', '#BoxS [data-x]', '[DATA-X]', '[href]', '[xlink]']))
  it('white space that is not CSS\'s own, in a selector and in a class list', () => on('<div id="w"><input data-t class="a\u00a0b"><input class="a\u000bb c"></div>', ['#w [data-t]', '#w\u000b[data-t]', '[data-t]\u000b', ' [data-t]', '#w\t[data-t]', '.a', '.b', '.c']))
  it('an id standing above the element searched from', () => on('<div id="up"><div class="day"><input data-t></div></div>', ['#up [data-t], #none input[data-b]', '#up [data-t]', '#up input[data-t]', '#none [data-t]']))
  it('same classes nested, and values jsdom\'s patterns could take for something else', () => on('<div class="k"><div class="k"><div class="k m" data-a="0.1.p"></div></div><i data-a="0x1xp"></i><i data-a="a + b"></i><i data-a="a+b"></i></div>',
    ['.k', '.k,.m', '.m,.k', '.k.m', '[data-a="0.1.p"]', '[data-a="a + b"]', '[data-a="a+b"]', '[data-a="a > b"]']))
  it('an XML document, a page of its own, a fragment, a shadow root', () => {
    const x = new DOMParser().parseFromString('<r><a id="a"><Sub id="s" Foo="1" class="k"/><sub id="t" foo="1"/></a></r>', 'application/xml')
    for (const s of ['#a Sub[Foo]', '[Foo]', '[foo]', '#a sub[foo]', '.k']) { agreeAll(x, s); for (const e of x.querySelectorAll('*')) agreeAll(e, s) }
    const quirks = new DOMParser().parseFromString('<p class="K" data-a="X"></p>', 'text/html')
    for (const s of ['.k', '.K', '[data-a="x"]']) { agreeAll(quirks, s); agreeAll(quirks.querySelector('p')!, s) }
    const f = document.createDocumentFragment(), i = document.createElement('i'); i.className = 'k'; f.append(i)
    const host = page(''), root = host.attachShadow({ mode: 'open' }), j = document.createElement('i'); j.className = 'k'; root.append(j)
    for (const s of ['.k', '.none', '[data-a]']) { agreeAll(i, s); agreeAll(j, s); agreeAll(host, s) }
    host.remove()
  })
  it('no selector, something that is not one, and one that is wrong', () => {
    const e = document.createElement('i')
    for (const [m, o] of [['querySelectorAll', document], ['querySelector', document], ['closest', e], ['matches', e]] as [Method, any][]) {
      expect(told(() => o[m]())).toBe(told(() => jsdomAnswer(m, o)))
      for (const s of [undefined, null, 5, {}, '', '..x', '[', '[a="1]']) expect(told(() => o[m](s)), `${m} ${String(s)}`).toBe(told(() => jsdomAnswer(m, o, s)))
    }
  })
  it('a document\'s method asked of an element, and an element\'s of the document: jsdom refuses, and so does this', () => {
    for (const m of METHODS) for (const [proto, on] of [[Document.prototype, document.body], [Element.prototype, document], [Element.prototype, document.createTextNode('x')]] as [any, any][]) {
      if (proto[m]) for (const s of ['.absent', '[data-a]', 'div']) expect(told(() => proto[m].call(on, s)), `${m} ${s} of ${on.nodeName}`).toMatch(/^throws TypeError/)
    }
  })
  it('the versions the whole suite was last run against', () => {
    for (const [name, version] of Object.entries(PROVED_ON)) expect(JSON.parse(readFileSync(join(process.cwd(), 'node_modules', name, 'package.json'), 'utf8')).version, `${name}: run the whole suite with FAST_QSA_VERIFY=1, then name its version`).toBe(version)
  })
})

/* ---- the real App ---- */
describe('the real pages', () => {
  let host: HTMLDivElement, root: Root
  beforeAll(async () => {
    initStore(); HOOKS.isPhone = () => false
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
    await act(async () => { root.render(<App />) })
    await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  }, 60_000)
  afterAll(async () => { await act(async () => { root.unmount() }); host.remove() })
  /* the ten searches the first proof was made on, counted by themselves; and those the wider tool added */
  const TEN = ['[data-warnkey]', '[data-slot],[data-fill]', '[data-inpseat]', '#eWeek [data-txt], #schedBoard input[data-bfld]', '[data-bfld]', '[data-txt]', '[data-person]', '#vWeek [data-txt]', '#eWeek input[data-txt]', '[data-day],[data-slot]']
  const MORE = ['.puck[data-person]', '.armed', '.sb-fresh,.sb-fresh-out', '.oktake,.oktake-f', '.day[data-day="2"]', '[data-slot="1"]']
  const roots = (): (Document | Element)[] => [document, ...[...document.querySelectorAll('.day, #schedBoard, .sb-boardwrap')].slice(0, 6)]
  const all = (label: string, sels: string[], least: number) => {
    let seen = 0
    for (const r of roots()) for (const s of sels) { agree('querySelectorAll', r, s); seen += r.querySelectorAll(s).length }
    expect(seen, `${label}: the page has what the searches look for`).toBeGreaterThan(least)
  }
  const first = () => { for (const r of roots()) for (const s of [...TEN, ...MORE]) agree('querySelector', r, s) }
  const upward = () => { for (const e of [...document.querySelectorAll('.puck')].slice(0, 60)) for (const s of ['.sb-boardwrap', '.pv-frozen,.preview', '.day[data-day]', '.acrow,.pl-row,.ah-row,.sb-line,.sb-arow', '[data-warnkey]']) { agree('closest', e, s); agree('matches', e, s) } }
  /* each page in a few tests, each within the ordinary time a test is given */
  const same = (label: string, open: () => Promise<void>, close: () => Promise<void> = async () => {}) => describe(label, () => {
    beforeAll(open); afterAll(close)
    it('the ten searches the first proof was made on', () => all(label, TEN, 100))
    it('those the wider tool added', () => all(label, MORE, 0))
    it('the first of each alone', first)
    it('closest and matches, from its pucks', upward)
  })
  const goto = async (p: string) => {
    const a = [...document.querySelectorAll('.nav a[data-page]')].find(x => (x as HTMLElement).dataset.page === p) as HTMLElement
    await act(async () => { a.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
  }
  same('Edit Schedule, the week', () => goto('editsched'))
  same('Edit Schedule, the Scheduler Board open', () => act(async () => { openScheduler(0); notify() }), () => act(async () => { closeScheduler(); notify() }))
  same('View-only Sched', () => goto('viewsched'))
  it('the after-paint pass\'s searches are answered here, by a list that is jsdom\'s own', async () => {
    await goto('editsched')
    for (const s of ['[data-slot],[data-fill]', '.puck[data-person]', '[data-slot="1"]']) {
      const before = COUNTS.querySelectorAll.answered, got = document.querySelectorAll(s)
      expect(COUNTS.querySelectorAll.answered - before, s).toBe(1)
      expect(got instanceof NodeList && !Array.isArray(got), s).toBe(true)
    }
  })
})

/* (a difference fails its test and its file, whatever caught it: scripts/ci/search-alarm.test.mjs, in a run of its own) */
it('the set-up of every test file brings the tool, and React\'s and the press-eater\'s beside it', () => {
  const setup = readFileSync(join(process.cwd(), 'src/testing/marks-guard.ts'), 'utf8')
  for (const line of ["import './fast-select'", "import './press-eaters'", 'installReactTraces()']) expect(setup.split('\n').some(l => l.startsWith(line)), line).toBe(true)
})
