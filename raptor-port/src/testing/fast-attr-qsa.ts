/* A FASTER WHOLE-PAGE SEARCH FOR THE TESTS' STAND-IN BROWSER, NEVER FOR THE APP ([TEST-DIET], his D3905 — question 2's
   "a fix inside the tests tried first", 12 Dec 26).

   Why: about half of the schedule-side unit tests' time went on the after-paint pass (ui/highlights.ts
   refreshHighlights, run after every repaint), and nearly all of that on a few searches for an ATTRIBUTE —
   `[data-warnkey]`, `[data-slot],[data-fill]`, `[data-inpseat]`, `#eWeek [data-txt], #schedBoard input[data-bfld]`.
   jsdom's selector engine takes 30–67 ms for each on the week's ~11,000 elements; one walk of the page that tests
   each element finds exactly the same elements in 4–8 ms (measured 12 Dec 26,
   raptor-port/docs/superpowers/briefs/2026-12-12-pc-measure.md). A real browser is the other way round: Chrome answers
   `[data-warnkey]` in 0.02 ms, faster than any walk — so the app's own code keeps querySelectorAll, unchanged, and only
   the stand-in browser of the tests is taught the walk.

   What it does: in jsdom only, querySelectorAll on a document or an element answers a selector made ONLY of these
   shapes, comma-separated — `[attr]`, `#id [attr]`, `#id tag[attr]` (no attribute value, no other combinator) — by
   walking the elements under the root in document order and keeping each that matches one part: it carries the
   attribute, is of the tag where one is named, and has an ancestor with that id where one is named (that ancestor may
   stand above the root, as the selector's own rule has it). Every other selector goes to jsdom unchanged. The answer
   is a plain array with `item()`, which is all this codebase reads of a NodeList (forEach, length, index, spread).

   The contract, narrowed after the two blind reads of 12 Dec 26 (raptor-port/docs/superpowers/briefs/
   2026-12-12-test-diet-fast-qsa-reads.md): the walk answers only where it gives jsdom's own answer; the rest goes to
   jsdom — a search from an ELEMENT whose selector names an id (jsdom 30 answers those from inside the root only, []
   where the id stands above it), a document that is not HTML (XML keeps names' case), and, inside the walk, an
   element outside the HTML namespace (an SVG's `viewBox` and `linearGradient` keep their case), tested by jsdom's own
   `matches`; the parser takes only lowercase tag and attribute names and CSS's own whitespace (space, tab, line feed,
   carriage return, form feed), so `[DATA-X]` or a no-break space goes to jsdom too. Left as it is: an attribute set
   by `setAttributeNS` in mixed case on an HTML element, which React never makes.

   The proof it changes no test's meaning: `FAST_QSA_VERIFY=1` makes every answered search also ask jsdom and throw
   on the first difference, element for element; the whole suite was run that way before this went in, and
   src/testing/fast-attr-qsa.test.tsx runs the same comparison on the real App's pages every time. */

type Part = { attr: string; tag: string | null; id: string | null }

const ONE = /^[ \t\n\r\f]*(?:#([A-Za-z_][\w-]*)[ \t\n\r\f]+([a-z][a-z0-9-]*)?)?\[([a-z_][a-z0-9_-]*)\][ \t\n\r\f]*$/
const CACHE = new Map<string, Part[] | null>()

/** the selector's parts, or null when it is not made only of the shapes this answers */
export function fastParts(sel: string): Part[] | null {
  let got = CACHE.get(sel)
  if (got !== undefined) return got
  got = []
  for (const piece of sel.split(',')) {
    const m = ONE.exec(piece)
    if (!m) { got = null; break }
    got.push({ id: m[1] ?? null, tag: m[2] ?? null, attr: m[3]! })
  }
  CACHE.set(sel, got)
  return got
}

const underId = (el: Element, id: string): boolean => {
  for (let p = el.parentElement; p; p = p.parentElement) if (p.id === id) return true
  return false
}
const matches = (el: Element, parts: Part[]): boolean => {
  for (const p of parts) {
    if (!el.hasAttribute(p.attr)) continue
    if (p.tag && el.localName !== p.tag) continue
    if (p.id && !underId(el, p.id)) continue
    return true
  }
  return false
}

const HTML_NS = 'http://www.w3.org/1999/xhtml'
/** the walk: every element under `root` (the root itself left out, as querySelectorAll leaves it out) that matches;
    an element outside the HTML namespace is tested by jsdom's own `matches` against the whole selector `sel` */
export function walkAll(root: Node, parts: Part[], sel: string): Element[] {
  const doc = root.nodeType === 9 ? (root as Document) : root.ownerDocument!
  const out: Element[] = []
  const w = doc.createTreeWalker(root, 1 /* NodeFilter.SHOW_ELEMENT */)
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n as Element
    if (el.namespaceURI === HTML_NS ? matches(el, parts) : el.matches(sel)) out.push(el)
  }
  return out
}

/** whether the walk may answer this search at all — the narrowed contract in the header */
export function walkAnswers(root: Node, parts: Part[]): boolean {
  const doc = root.nodeType === 9 ? (root as Document) : root.ownerDocument
  if (!doc || doc.contentType !== 'text/html') return false
  return root.nodeType === 9 || !parts.some(p => p.id)
}

const asList = (els: Element[]): any => Object.assign(els, { item: (i: number) => els[i] ?? null })

const ORIG = new Map<any, any>()
/** jsdom's own answer, the search before this file changed it — for the proof test */
export function jsdomQsa(root: Document | Element, sel: string): Element[] {
  const orig = ORIG.get(root.nodeType === 9 ? Document.prototype : Element.prototype) || (root as any).querySelectorAll
  return [...orig.call(root, sel)] as Element[]
}

let installed = false
export function installFastAttrQsa(): void {
  if (installed || typeof Document === 'undefined' || typeof navigator === 'undefined' || !/jsdom/i.test(navigator.userAgent)) return
  installed = true
  const verify = typeof process !== 'undefined' && process.env.FAST_QSA_VERIFY === '1'
  for (const proto of [Document.prototype, Element.prototype] as any[]) {
    const orig = proto.querySelectorAll
    ORIG.set(proto, orig)
    proto.querySelectorAll = function (this: Node, sel: string) {
      const parts = typeof sel === 'string' ? fastParts(sel) : null
      if (!parts || !walkAnswers(this, parts)) return orig.call(this, sel)
      const fast = walkAll(this, parts, sel)
      if (verify) {
        const slow = [...orig.call(this, sel)] as Element[]
        if (slow.length !== fast.length || slow.some((e, i) => e !== fast[i]))
          throw new Error(`[fast-attr-qsa] differs from jsdom for "${sel}": ${fast.length} against ${slow.length}`)
      }
      return asList(fast)
    }
  }
}
