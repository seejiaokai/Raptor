/* TRIAL ONLY (chat 622): a wider form of fast-attr-qsa.ts. jsdom's querySelectorAll, querySelector, matches and closest answered by a plain walk
   for selectors made only of lowercase tags, #id, .class, [attr] and [data-*|aria-* op "value"], joined by spaces, > and commas.
   Everything else goes to jsdom unchanged. FAST_QSA_VERIFY=1 asks jsdom too, every time, and throws on the first difference. */
import * as React from 'react'

type Attr = { name: string; op: string; val: string }
type Comp = { tag: string | null; ids: string[]; classes: string[]; attrs: Attr[]; comb: '' | ' ' | '>' }
type Sel = { list: Comp[][]; simple: boolean; hasId: boolean }
const CACHE = new Map<string, Sel | null>()
const TOK = /^(?:#([A-Za-z_][\w-]*)|\.([A-Za-z_][\w-]*)|\[([a-z][a-z0-9_-]*)(?:([\^$*]?=)(?:"([^"\\\n\r\f]*)"|'([^'\\\n\r\f]*)'))?\])/
export function parseSel(sel: string): Sel | null {
  let got = CACHE.get(sel)
  if (got !== undefined) return got
  got = parse(sel)
  CACHE.set(sel, got)
  return got
}
function parse(sel: string): Sel | null {
  const list: Comp[][] = []
  let hasId = false, s = sel.replace(/^[ \t\n\r\f]+|[ \t\n\r\f]+$/g, ''), chain: Comp[] = [], comb: Comp['comb'] = ''
  if (!s) return null
  for (;;) {
    const c: Comp = { tag: null, ids: [], classes: [], attrs: [], comb }
    const t = /^(?:([a-z][a-z0-9]*)(?![\w|\\-])|\*(?!\|))/.exec(s)
    let any = !!t
    if (t) { c.tag = t[1] ?? null; s = s.slice(t[0].length) }
    for (let m = TOK.exec(s); m; m = TOK.exec(s)) {
      any = true
      s = s.slice(m[0].length)
      if (m[1]) { c.ids.push(m[1]); hasId = true } else if (m[2]) c.classes.push(m[2])
      else {
        const val = m[5] ?? m[6]
        if (m[4] && !/^(?:data|aria)-/.test(m[3]!)) return null
        if (m[4] && m[4] !== '=' && !val) return null
        c.attrs.push({ name: m[3]!, op: m[4] ?? '', val: val ?? '' })
      }
    }
    if (!any) return null
    chain.push(c)
    if (!s) { list.push(chain); break }
    const j = /^[ \t\n\r\f]*([,>])[ \t\n\r\f]*|^[ \t\n\r\f]+/.exec(s)
    if (!j) return null
    s = s.slice(j[0].length)
    if (!s) return null
    if (j[1] === ',') { list.push(chain); chain = []; comb = '' } else comb = j[1] === '>' ? '>' : ' '
  }
  return { list, hasId, simple: list.every(x => x.length === 1) }
}

const CLS = new Map<string, Set<string>>()
const classes = (v: string): Set<string> => {
  let c = CLS.get(v)
  if (!c) { c = new Set(v.split(/[ \t\n\r\f]+/)); CLS.set(v, c) }
  return c
}
const attrOf = (n: any, name: string): string | null => { const a = n._attributesByNameMap.get(name); return a && a.length ? a[0]._value : null }
function comp(n: any, c: Comp): boolean {
  if (c.tag && n._localName !== c.tag) return false
  for (const id of c.ids) if (attrOf(n, 'id') !== id) return false
  if (c.classes.length) {
    const v = attrOf(n, 'class')
    if (!v) return false
    const k = classes(v)
    for (const x of c.classes) if (!k.has(x)) return false
  }
  for (const a of c.attrs) {
    const v = attrOf(n, a.name)
    if (v === null) return false
    if (a.op && !(a.op === '=' ? v === a.val : a.op === '^=' ? v.startsWith(a.val) : a.op === '$=' ? v.endsWith(a.val) : v.includes(a.val))) return false
  }
  return true
}
const up = (n: any): any => { const p = n.parentNode; return p && p.nodeType === 1 ? p : null }
function chainAt(n: any, ch: Comp[], i: number): boolean {
  if (!comp(n, ch[i]!)) return false
  if (i === 0) return true
  if (ch[i]!.comb === '>') { const p = up(n); return !!p && chainAt(p, ch, i - 1) }
  for (let p = up(n); p; p = up(p)) if (chainAt(p, ch, i - 1)) return true
  return false
}
const hit = (n: any, s: Sel): boolean => { for (const ch of s.list) if (chainAt(n, ch, ch.length - 1)) return true; return false }

let installed = false
export function installFastSelect(): void {
  /* REACT'S OWNER TRACES OFF: React's development build takes an Error at every element it makes, for the first 10,000 between two resets, only to
     say in a warning who made it. Past the count it uses one ready-made trace; the count is held past it */
  if (!process.env.NO_REACT_TRIAL) {
    const inner = (React as any).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
    if (inner && 'recentlyCreatedOwnerStacks' in inner) Object.defineProperty(inner, 'recentlyCreatedOwnerStacks', { configurable: true, get: () => 1e4, set: () => {} })
  }
  if (process.env.NO_SELECT_TRIAL) return
  if (installed || typeof Document === 'undefined' || typeof navigator === 'undefined' || !/jsdom/i.test(navigator.userAgent)) return
  const by = (o: any, d: string) => Object.getOwnPropertySymbols(o).find(x => x.description === d)
  const I: any = by(document, 'impl'), W: any = I && by((document as any)[I], 'wrapper')
  if (!I || !W) throw new Error('[fast-select] jsdom keeps its nodes another way now')
  installed = true
  const verify = process.env.FAST_QSA_VERIFY === '1'
  const plain = (n: any): boolean => { const d = n.nodeType === 9 ? n : n._ownerDocument; return d.contentType === 'text/html' && d.compatMode === 'CSS1Compat' }
  const walk = (root: any, s: Sel, one: boolean): any[] => {
    const out: any[] = []
    let n = root.firstChild
    while (n) {
      if (n.nodeType === 1 && hit(n, s)) { out.push(n[W]); if (one) return out }
      const c = n.firstChild
      if (c) { n = c; continue }
      while (n && n !== root && !n.nextSibling) n = n.parentNode
      if (!n || n === root) break
      n = n.nextSibling
    }
    return out
  }
  const patch = (proto: any, name: string, fast: (n: any, s: Sel) => any, may: (n: any, s: Sel) => boolean) => {
    const orig = proto[name]
    proto[name] = function (this: any, sel: string) {
      const s = typeof sel === 'string' ? parseSel(sel) : null, n = s && this[I]
      if (!s || !n || !may(n, s) || !plain(n)) return orig.call(this, sel)
      const r = fast(n, s)
      if (verify) {
        const o = orig.call(this, sel), a = Array.isArray(r) ? r : [r], b = Array.isArray(r) ? [...o] : [o]
        if (a.length !== b.length || a.some((x, k) => x !== b[k])) throw new Error(`[fast-select] ${name} differs from jsdom for ${sel}: ${a.length} against ${b.length}`)
      }
      return r
    }
  }
  const asList = (els: any[]): any => Object.assign(els, { item: (k: number) => els[k] ?? null })
  /* from an element only one box's own words are asked (jsdom 30 answers a chain or an id from inside the root alone) */
  const ok = (n: any, s: Sel) => n.nodeType === 9 || (s.simple && !s.hasId)
  for (const proto of [Document.prototype, Element.prototype] as any[]) {
    patch(proto, 'querySelectorAll', (n, s) => asList(walk(n, s, false)), ok)
    patch(proto, 'querySelector', (n, s) => walk(n, s, true)[0] ?? null, ok)
  }
  patch(Element.prototype, 'matches', (n, s) => hit(n, s), () => true)
  patch(Element.prototype, 'closest', (n, s) => { for (let p = n; p; p = up(p)) if (hit(p, s)) return p[W]; return null }, () => true)
}
