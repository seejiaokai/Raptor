/* [AL-LOOK] answers' walk, walker A (1 Dec 26) — the reads of what a screen reader is given. Reads only.
   (a) Playwright's ariaSnapshot of a place (its own accessibility computation, in Chromium and WebKit);
   (b) Chromium only: the browser's OWN accessibility tree over the developer protocol, its text leaves in reading order
       (what a reader walks line by line) — WebKit has no such door from the test runner, so its (b) is the same order
       computed from the page: text nodes not inside aria-hidden / display:none, plus each corner number's generated
       content as the browser reports it. */
import * as L from './alw-lib.mjs'
export { L }

export async function aria(p, sel) {
  const l = p.locator(sel).filter({ visible: true }).first()
  if (!(await l.count())) return '(none shown)'
  return await l.ariaSnapshot().catch(e => 'ERR ' + e.message)
}
/* lines of an aria snapshot that carry the amendment words, and any line that is a bare number */
export const saidLines = t => String(t).split('\n').map(s => s.trim()).filter(s => /changed|Empty/.test(s))
export const bareNums = t => String(t).split('\n').map(s => s.trim()).filter(s => /^- (text: )?"?\d{1,2}"?$/.test(s))

/* Chromium: the browser's accessibility tree under one element, as the ordered list of text a reader walks */
export async function axText(p, sel) {
  if (p.size === 'P') return null
  const cdp = p._cdp || (p._cdp = await p.context().newCDPSession(p))
  await cdp.send('DOM.enable'); await cdp.send('Accessibility.enable')
  const h = await p.evaluateHandle(sel => [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0) || null, sel)
  const ok = await h.evaluate(e => !!e); if (!ok) return null
  let backend = null
  {
    /* fallback: mark the element and find it through the full DOM */
    await h.evaluate(e => e.setAttribute('data-r2aax', '1'))
    const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: false })
    const q = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-r2aax="1"]' })
    const d = await cdp.send('DOM.describeNode', { nodeId: q.nodeId }); backend = d.node.backendNodeId
    await h.evaluate(e => e.removeAttribute('data-r2aax'))
  }
  const { nodes: all } = await cdp.send('Accessibility.getFullAXTree')
  const by = new Map(all.map(n => [n.nodeId, n]))
  const start = all.find(n => n.backendDOMNodeId === backend)
  if (!start) return ['(element not in the accessibility tree)']
  const out = []
  const walk = n => {
    if (!n) return
    const role = n.role && n.role.value, name = n.name && n.name.value
    if (!n.ignored && (role === 'StaticText' || role === 'InlineTextBox') && name && name.trim()) { if (role === 'StaticText') out.push(name) }
    for (const c of n.childIds || []) walk(by.get(c))
  }
  walk(start)
  return out
}

/* the page's own reading order (both engines): visible-to-a-reader text in DOM order inside sel, with each corner
   number's generated content shown as [::after "<content>"] so it can be seen whether the browser keeps the "/ ''" form */
export const domText = (p, sel) => p.evaluate(sel => {
  const R = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0); if (!R) return null
  const out = []
  const hidden = e => { for (let q = e; q && q !== R.parentElement; q = q.parentElement) { if (q.nodeType !== 1) continue; if (q.getAttribute('aria-hidden') === 'true') return true; const cs = getComputedStyle(q); if (cs.display === 'none' || cs.visibility === 'hidden') return true } return false }
  const walk = n => {
    if (n.nodeType === 3) { const t = n.textContent.replace(/\s+/g, ' ').trim(); if (t && !hidden(n.parentElement)) out.push(t); return }
    if (n.nodeType !== 1) return
    if (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA') { if (!hidden(n) && n.value) out.push('[box:' + n.value + ']') }
    for (const c of n.childNodes) walk(c)
    const a = getComputedStyle(n, '::after').content
    if ((n.hasAttribute('data-alc') || n.hasAttribute('data-aln')) && a && a !== 'none' && a !== 'normal' && !hidden(n)) out.push('[::after ' + a + ']')
  }
  walk(R)
  return out
}, sel)

/* counts inside one day: drawn marks (a corner number or dot on a seat/empty place) and spoken phrases */
export const counts = (p, sel) => p.evaluate(sel => {
  const R = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0); if (!R) return null
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const drawn = [...R.querySelectorAll('.seat[data-alc], .seat[data-aln], .algone[data-alc], .algone[data-aln], [data-alc].sb-slot, [data-aln].sb-slot')].filter(e => vis(e) && !e.closest('.alkey'))
  const drawnInfo = drawn.map(e => { const a = getComputedStyle(e, '::after'); const words = e.querySelector(':scope > .alsr') || (e.nextElementSibling && e.nextElementSibling.matches('.alsr') ? e.nextElementSibling : null); return { cls: String(e.className).split(' ').slice(0, 2).join('.'), slot: e.getAttribute('data-slot') || e.getAttribute('data-fill') || '', st: e.hasAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : e.hasAttribute('data-alo') ? 'old' + e.getAttribute('data-alc') : 'new' + e.getAttribute('data-alc'), after: a.content, words: words ? words.textContent : 'NONE', name: (e.querySelector('[data-person] .nm, .nm') || {}).textContent || '' } })
  const said = [...R.querySelectorAll('.alsr')]
  const saidInfo = said.map(s => ({ t: s.textContent, ariaHiddenAncestor: !!s.closest('[aria-hidden="true"]'), shownAncestor: vis(s.parentElement), owner: (s.parentElement.getAttribute('data-slot') || s.parentElement.className || '').toString().slice(0, 30) }))
  return { drawn: drawn.length, said: said.length, saidLive: saidInfo.filter(x => !x.ariaHiddenAncestor && x.shownAncestor).length, drawnInfo, saidInfo }
}, sel)

export async function readAll(p, sel, label) {
  const a = await aria(p, sel)
  const ax = await axText(p, sel).catch(e => ['AXERR ' + e.message])
  const dt = await domText(p, sel)
  const c = await counts(p, sel)
  return { label, aria: a, ariaSaid: saidLines(a), ariaBare: bareNums(a), ax, axSaid: ax ? ax.filter(s => /changed|Empty/.test(s)) : null, axBare: ax ? ax.filter(s => /^\d{1,2}$/.test(s.trim())) : null, dom: dt, c }
}
