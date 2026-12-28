/* A FASTER SEARCH FOR THE TESTS' STAND-IN BROWSER, NEVER FOR THE APP ([TEST-DIET], his D3905; widened 28 Dec 26, his go to the faster
   checks: docs/superpowers/plans/2026-12-28-faster-checks-plan.md §1a). It replaces fast-attr-qsa.ts.

   Why: jsdom's selector engine takes 30 to 67 ms for one search of the week's 11,000 elements, and a `closest` asked of every puck adds up the
   same way; a plain walk of the page finds the same elements in 4 to 8 ms. A real browser is the other way round, so the app keeps its own
   searches, unchanged, and only the tests' stand-in is taught the walk.

   WHAT IT ANSWERS, and nothing else — jsdom only, the test's own document, HTML in standards mode:
   - `querySelectorAll` from the document or an element standing in it: a comma list of compounds; from the document a part may also be
     `#id [attr]` or `#id tag[attr]`
   - `querySelector` from the same: one compound
   - `closest` and `matches` of any element of that document: a comma list of compounds
   A compound is one or more of `.class`, `[name]`, `[name="value"]`: no tag, no `*`, no combinator, no pseudo-class; a name in lowercase, never
   `id`, `class` or `lang`; `=` alone; a value in quotes, of plain printable characters, none of them a quote, a comma or a backslash.
   Everything else goes to jsdom as it came.

   A DOUBT HANDS THE WHOLE OPERATION TO JSDOM, never one element: jsdom's engine reads names and values loosely (it lowercases both, it takes the
   part after a colon), so asked of one element it can answer another way than the whole search does. A doubt is, on any element looked at:
   - an attribute whose spelling is not plain (a capital, a colon, a namespace) and which, lowercased or after its colon, is a name the
     selector uses: `<svg viewBox>` against `[viewbox]`, `xlink:href` against `[href]`
   - a class, or a value of that attribute, equal to the selector's only when case is ignored
   - for the two-part shape: not exactly one element with that id, or an element whose name is that tag only by its lowercase or its prefix

   THE ANSWER OF querySelectorAll IS JSDOM'S OWN LIST: taken from the original on an empty element and handed the elements found, so
   `instanceof NodeList`, `item()`, its errors and the methods it does not have are jsdom's.

   THE PROOF THAT IT CHANGES NO TEST'S MEANING
   - fast-select.test.tsx: thousands of made-up searches over made-up pages, and the real App's pages, against jsdom's own answers.
   - Every test file, for ever: use 1, 10, 100, 1000 … of each method and shape (the selector less its values) asks jsdom as well, and a
     small fixed page is searched as the tool goes in (`canary`), which fails every file where jsdom has changed.
   - FAST_QSA_VERIFY=1: every answered search asks jsdom as well, and each file prints what it answered, compared and handed over. The whole suite is
     run so after every change to this file, react-traces.ts, marks-guard.ts or a set-up file, and after every bump of jsdom or its engine:
     PROVED_ON names the versions of the last such run, and a test holds them.
   - A DIFFERENCE CANNOT BE LOST: it is thrown at once, the test it happened in fails at its end, and the file fails at its own, whatever
     caught the throw, expected that test to fail or ran it again (scripts/ci/search-alarm.test.mjs).

   It goes in as this file is loaded, by marks-guard.ts first of all. FAST_SELECT=0 turns it off. FAST_SELECT_STATS=1 prints, at each file's end, what was handed to jsdom, by shape, with its count and time. */
import { afterEach, aroundAll } from 'vitest'

/** the versions of jsdom and its selector engine the whole suite was last run against with FAST_QSA_VERIFY=1 */
export const PROVED_ON = { jsdom: '30.0.1', '@asamuzakjp/dom-selector': '8.3.0' }

type Attr = { name: string; val: string | null; low: string }
type Part = { under: string | null; tag: string | null; classes: string[]; lows: string[]; attrs: Attr[] }
type Shape = { text: string; uses: Record<Method, number>; next: Record<Method, number> }
export type Sel = { parts: Part[]; names: Set<string>; ids: string[]; shape: Shape }
export type Method = 'querySelectorAll' | 'querySelector' | 'closest' | 'matches'
export const METHODS: readonly Method[] = ['querySelectorAll', 'querySelector', 'closest', 'matches']
type Count = { answered: number; compared: number; handed: number; differ: number }
const zero = (): Record<Method, number> => ({ querySelectorAll: 0, querySelector: 0, closest: 0, matches: 0 })
const none = (): Count => ({ answered: 0, compared: 0, handed: 0, differ: 0 })
/** what the tool did in this test file, a method at a time */
export const COUNTS: Record<Method, Count> = { querySelectorAll: none(), querySelector: none(), closest: none(), matches: none() }

/* ---- which selectors ---- */
const WS = '[ \\t\\n\\r\\f]'
/* (a comma too would be plain to jsdom; left out so that the list is cut at every comma) */
const VALUE = '[ !#-&(-+\\--\\[\\]-~]+'
const NAME = '[a-z][a-z0-9_-]*'
const COMPOUND = `(?:\\.[A-Za-z_][\\w-]*|\\[${NAME}(?:="${VALUE}"|='${VALUE}')?\\])+`
const PIECE = new RegExp(`^${WS}*(?:(${COMPOUND})|#([A-Za-z_][\\w-]*)${WS}+([a-z][a-z0-9-]*)?\\[(${NAME})\\])${WS}*$`)
const SIMPLE = new RegExp(`\\.([\\w-]+)|\\[(${NAME})(?:=["']([^"']*)["'])?\\]`, 'g')
const NEVER = new Set(['id', 'class', 'lang'])
const SHAPES = new Map<string, Shape>()
const PARSED = new Map<string, Sel | null>()

/** the selector's parts, or null where it is not made only of what this answers */
export function parseSel(sel: string): Sel | null {
  let got = PARSED.get(sel)
  if (got === undefined) { got = parse(sel); PARSED.set(sel, got) }
  return got
}
function parse(sel: string): Sel | null {
  const parts: Part[] = [], names = new Set<string>(), ids: string[] = []
  for (const piece of sel.split(',')) {
    const m = PIECE.exec(piece)
    if (!m) return null
    const part: Part = { under: m[2] ?? null, tag: m[3] ?? null, classes: [], lows: [], attrs: [] }
    if (m[1]) for (const [, cls, name, val] of m[1].matchAll(SIMPLE)) {
      if (cls) { part.classes.push(cls); part.lows.push(cls.toLowerCase()); names.add('class') }
      else part.attrs.push({ name: name!, val: val ?? null, low: (val ?? '').toLowerCase() })
    } else { part.attrs.push({ name: m[4]!, val: null, low: '' }); names.add('id'); if (!ids.includes(m[2]!)) ids.push(m[2]!) }
    for (const a of part.attrs) { if (NEVER.has(a.name)) return null; names.add(a.name) }
    parts.push(part)
  }
  const text = sel.replace(/=(["'])[^"']*\1/g, '="…"')
  let shape = SHAPES.get(text)
  if (!shape) { shape = { text, uses: zero(), next: { querySelectorAll: 1, querySelector: 1, closest: 1, matches: 1 } }; SHAPES.set(text, shape) }
  return { parts, names, ids, shape }
}

/* ---- one element. These caches hold spellings alone, nothing of an element or a page ---- */
/* the other names jsdom may know an attribute by; null for one spelt plainly */
const ODD = new Map<string, string[] | null>()
const aliases = (name: string, always: boolean): string[] | null => {
  let got = always ? undefined : ODD.get(name)
  if (got !== undefined) return got
  const low = name.toLowerCase(), colon = low.indexOf(':')
  got = always || low !== name || colon >= 0 ? [low, name, ...(colon >= 0 ? [low.slice(colon + 1).replace(/^:/, '')] : [])] : null
  if (!always) ODD.set(name, got)
  return got
}
type Classes = { has: Set<string>; low: Set<string> }
const CLASSES = new Map<string, Classes>()
const classes = (v: string): Classes => {
  let c = CLASSES.get(v)
  if (!c) { c = { has: new Set(v.split(/[ \t\n\r\f]+/)), low: new Set(v.toLowerCase().split(/[ \t\n\r\f]+/)) }; CLASSES.set(v, c) }
  return c
}
const HTML_NS = 'http://www.w3.org/1999/xhtml'
/** jsdom must be asked */
const DOUBT = Symbol('doubt')
type Doubt = typeof DOUBT
const plain = (n: any, name: string): string | null => { const a = n._attributesByNameMap.get(name); return a && a.length ? a[0]._value : null }
const up = (n: any): any => { const p = n.parentNode; return p && p.nodeType === 1 ? p : null }

/** whether this element matches; every part is looked at in full before a "no", so that no doubt is passed over */
function look(n: any, s: Sel): boolean | Doubt {
  const list = n._attributeList
  if (!list.length) return false
  for (const a of list) {
    const odd = a._namespace !== null || a._namespacePrefix !== null ? aliases(a._qualifiedName, true) : aliases(a._localName, false)
    if (odd) for (const name of odd) if (s.names.has(name)) return DOUBT
  }
  let hit = false
  for (const p of s.parts) {
    let ok = true
    if (p.classes.length) {
      const v = plain(n, 'class')
      if (v === null) ok = false
      else {
        const c = classes(v)
        for (let i = 0; i < p.classes.length; i++) if (!c.has.has(p.classes[i]!)) { if (c.low.has(p.lows[i]!)) return DOUBT; ok = false }
      }
    }
    for (const a of p.attrs) {
      const v = plain(n, a.name)
      if (v === null) ok = false
      else if (a.val !== null && v !== a.val) { if (v.toLowerCase() === a.low) return DOUBT; ok = false }
    }
    if (ok && p.tag && !(n._localName === p.tag && n._namespaceURI === HTML_NS && n._prefix === null)) {
      if (n._localName.toLowerCase() === p.tag || (n._prefix !== null && `${n._prefix}:${n._localName}`.toLowerCase() === p.tag)) return DOUBT
      ok = false
    }
    if (ok && p.under !== null) { let q = up(n); while (q && plain(q, 'id') !== p.under) q = up(q); ok = !!q }
    if (ok) hit = true
  }
  return hit
}

/** every element under `root` that matches, in the page's order, the root left out as jsdom leaves it out; with `one`, the first alone */
function walk(root: any, s: Sel, one: boolean, W: any): any[] | Doubt {
  const out: any[] = [], held = s.ids.map(() => 0)
  let n = root.firstChild
  while (n) {
    if (n.nodeType === 1) {
      const got = look(n, s)
      if (got === DOUBT) return DOUBT
      if (got) { out.push(n[W]); if (one) return out }
      if (s.ids.length) { const id = plain(n, 'id'); if (id !== null) { const i = s.ids.indexOf(id); if (i >= 0) held[i]!++ } }
    }
    const c = n.firstChild
    if (c) { n = c; continue }
    while (n !== root && !n.nextSibling) n = n.parentNode
    if (n === root) break
    n = n.nextSibling
  }
  return held.some(k => k !== 1) ? DOUBT : out
}

/* ---- the differences, and the original methods ---- */
/* found since the last test's end, and found in this file at all: the second is never emptied, so that a test which was expected to fail,
   or one run again until it passed, cannot use a difference up */
let since: string[] = []
const FOUND = new Set<string>()
/** the hook at the end of every test: what was found in it is thrown there too, whatever caught it */
function endOfTest(): void { const told = since; since = []; if (told.length) throw new Error([...new Set(told)].join('\n')) }
/** once the whole file has run, every hook and what each gave back: one difference anywhere in it, and it is red */
function endOfFile(): void { if (FOUND.size) throw new Error('[fast-select] the searches of this file differed from jsdom\'s:\n' + [...FOUND].join('\n')) }
let planted = false
/** for the tool's own tests: the next search compared counts as different */
export const _plant = (): void => { planted = true }

type Any = (this: any, ...a: any[]) => any
/* a document's methods and an element's are two sets: each stands in for its own, and refuses what its own refuses */
type Kind = 'document' | 'element'
const ORIG = new Map<string, Any>()
let inside = 0
/* jsdom's own method; whatever it calls meanwhile is jsdom's own too */
const original = (kind: Kind, method: Method, on: any, args: ArrayLike<any>): any => {
  inside++
  try { return Reflect.apply(ORIG.get(kind + method)!, on, args) } finally { inside-- }
}
let installed = false
/** jsdom's own answer, for the proof */
export const jsdomAnswer = (method: Method, on: Document | Element, ...args: any[]): any => (installed ? original(on.nodeType === 9 ? 'document' : 'element', method, on, args) : (on as any)[method](...args))
export function installFastSelect(): void {
  if (installed || typeof Document === 'undefined' || typeof navigator === 'undefined' || !/jsdom/i.test(navigator.userAgent)) return
  if (process.env.FAST_SELECT === '0') return
  const verify = process.env.FAST_QSA_VERIFY === '1', stats = process.env.FAST_SELECT_STATS === '1'
  const symbol = (o: any, d: string): any => Object.getOwnPropertySymbols(o).find(x => x.description === d)
  const I = symbol(document, 'impl'), W = I && symbol((document as any)[I], 'wrapper')
  if (!I || !W) throw new Error('[fast-select] jsdom keeps its nodes another way now')
  installed = true
  const clock = process.hrtime.bigint, HANDED = new Map<string, { count: number; ns: bigint }>()
  const empty = document.createElement('div')

  /* a document of the test's own, HTML in standards mode */
  const ours = (d: any): boolean => { const now = (globalThis as any).document; return !!now && d === now[I] && d.contentType === 'text/html' && d.compatMode === 'CSS1Compat' }
  const standing = (n: any): boolean => { let p = n; for (let q = p.parentNode; q; q = p.parentNode) p = q; return p.nodeType === 9 }
  const listOf = (nodes: any[]): NodeList => { const l = original('element', 'querySelectorAll', empty, ['*']); l[I]._list = nodes; return l }
  const answer: Record<Method, (n: any, s: Sel) => any> = {
    querySelectorAll(n, s) {
      if (n.nodeType === 9 ? false : s.ids.length || !standing(n)) return DOUBT
      const got = walk(n, s, false, W)
      return got === DOUBT ? DOUBT : listOf(got)
    },
    querySelector(n, s) {
      if (s.ids.length || s.parts.length !== 1 || (n.nodeType !== 9 && !standing(n))) return DOUBT
      const got = walk(n, s, true, W)
      return got === DOUBT ? DOUBT : got.length ? got[0] : null
    },
    closest(n, s) {
      if (s.ids.length) return DOUBT
      for (let p = n; p; p = p.parentNode) {
        if (p.nodeType !== 1) return p.nodeType === 9 ? null : DOUBT // (inside a fragment or a shadow root)
        const got = look(p, s)
        if (got === DOUBT) return DOUBT
        if (got) return p[W]
      }
      return null
    },
    matches: (n, s) => (s.ids.length ? DOUBT : look(n, s)),
  }
  const same = (method: Method, a: any, b: any): boolean => {
    if (method !== 'querySelectorAll') return a === b
    const x = a[I]._list, y = b?.[I]?._list
    return !!y && Object.getPrototypeOf(a) === Object.getPrototypeOf(b) && x.length === y.length && x.every((e: any, i: number) => e === y[i])
  }
  const say = (v: any): string => (v instanceof Error ? 'throws ' + v.name : v === null || typeof v !== 'object' ? String(v) : 'length' in v ? v.length + ' elements' : '<' + v.localName + '>')
  const differs = (method: Method, sel: string, got: any, want: any): never => {
    const msg = `[fast-select] ${method} differs from jsdom for ${sel}: ${say(got)} against ${say(want)}`
    COUNTS[method].differ++
    since.push(msg); FOUND.add(msg)
    throw new Error(msg)
  }

  for (const [kind, proto, methods] of [['document', Document.prototype, METHODS.slice(0, 2)], ['element', Element.prototype, METHODS]] as [Kind, any, readonly Method[]][]) for (const method of methods) {
    ORIG.set(kind + method, proto[method])
    const orig: Any = proto[method], count = COUNTS[method], find = answer[method], type = kind === 'document' ? 9 : 1
    proto[method] = function (this: any, ...args: any[]) {
      if (inside) return Reflect.apply(orig, this, args)
      const sel = args[0], n = this?.[I], s = n && typeof sel === 'string' ? parseSel(sel) : null
      let got: any = DOUBT
      if (s && n.nodeType === type && ours(type === 9 ? n : n._ownerDocument)) {
        try { got = find(n, s) } catch (e) { differs(method, sel, e, 'an answer') }
      }
      if (got === DOUBT) {
        count.handed++
        if (!stats) return original(kind, method, this, args)
        const t = clock()
        try { return original(kind, method, this, args) } finally {
          const k = `${method} ${s ? s.shape.text : String(sel).replace(/=\s*("[^"]*"|'[^']*'|[^\]]*)/g, '="…"')}${s ? '  (in the grammar: a doubt, or not for this method)' : ''}`, h = HANDED.get(k) ?? { count: 0, ns: 0n }
          h.count++; h.ns += clock() - t; HANDED.set(k, h)
        }
      }
      count.answered++
      const sh = s!.shape, turn = ++sh.uses[method] === sh.next[method]
      if (turn) sh.next[method] *= 10
      if (turn || verify) {
        let want: any
        try { want = original(kind, method, this, args) } catch (e) { want = e }
        count.compared++
        const bad = planted || !same(method, got, want)
        planted = false
        if (bad) differs(method, sel, got, want)
      }
      return got
    }
  }

  canary()
  for (const m of METHODS) COUNTS[m] = Object.assign(COUNTS[m], none())
  afterEach(endOfTest)
  /* around the file, not an afterAll: what a beforeAll gives back runs after every one of those */
  aroundAll(async run => {
    await run()
    if (verify) console.log('[fast-select] ' + METHODS.map(m => `${m}: answered ${COUNTS[m].answered}, compared ${COUNTS[m].compared}, handed over ${COUNTS[m].handed}, differ ${COUNTS[m].differ}`).join('; '))
    if (stats) console.log(['[fast-select] handed to jsdom', ...[...HANDED].sort((a, b) => Number(b[1].ns - a[1].ns)).slice(0, 40).map(([k, h]) => `  ${(Number(h.ns) / 1e6).toFixed(0).padStart(7)} ms  ${String(h.count).padStart(7)} times  ${k}`)].join('\n'))
    endOfFile()
  })
}

/* A SMALL FIXED PAGE, searched as the tool goes in: what jsdom answers here today, the odd cases among it, is written beside each search. Another
   answer means jsdom or its engine reads selectors another way now: nothing above can be relied on until the proof is run again. */
const CANARY: [Method, string, string][] = [
  ['querySelectorAll', '[data-a]', 'p q r'], ['querySelectorAll', '.k[data-a="1"],.m', 'p r'], ['querySelectorAll', '#fsRoot [data-a], #fsIn span[data-a]', 'p q r'],
  ['querySelectorAll', '[viewbox]', 's'], ['querySelectorAll', '[href]', 'u'], ['querySelectorAll', '[data-a="X"]', 'q'], ['querySelectorAll', '.K', ''],
  ['querySelector', '.k', 'p'], ['querySelector', '[data-none]', ''], ['closest', '.k,.none', 'p'], ['closest', '[data-a="1"]', 'p'], ['matches', '.m[data-a]', 'true'], ['matches', '.k', 'false'],
]
function canary(): void {
  const bad = (what: string): never => { throw new Error(`[fast-select] jsdom has changed: ${what}. Run the whole suite with FAST_QSA_VERIFY=1 before trusting it again (src/testing/fast-select.ts)`) }
  const page = document.createElement('div')
  page.id = 'fsRoot'
  page.innerHTML = '<div id="p" class="k" data-a="1"><div id="fsIn"><i id="q" data-a="x"></i><span id="r" class="m" data-a></span></div></div><svg id="s" viewBox="0 0 1 1"><use id="u"></use></svg>'
  page.querySelector('use')!.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#p')
  document.body.appendChild(page)
  try {
    const say = (v: any): string => (v === null ? '' : typeof v === 'boolean' ? String(v) : 'length' in v ? [...v].map((e: any) => e.id).join(' ') : v.id)
    for (const [method, sel, want] of CANARY) {
      const on: any = method === 'closest' || method === 'matches' ? page.querySelector('.m') : document
      if (say(on[method](sel)) !== want) bad(`${method} ${sel}`)
      if (say(jsdomAnswer(method, on, sel)) !== want) bad(`its own ${method} ${sel}`)
    }
    const list = document.querySelectorAll('[data-a]') as any, own: boolean = list instanceof NodeList
    if (!own || list.length !== 3 || list.item(1)?.id !== 'q' || list[2]?.id !== 'r' || list.item(3) !== null || list.map !== undefined) bad('its list of elements')
  } finally { page.remove() }
}

installFastSelect()
