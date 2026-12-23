// p-read - walker P (chat 232, U5 walk): readers of Admin -> Users as drawn. Only reads; writes nothing.
// lines(w): every drawn line of #admUsers in page order (headings, rules, rows, "Nobody matches.", the folds), each with
// its words as drawn (parts wider than 1px), its top and height in CSS px, and for a fold its open/closed state.
import { say, FACT, sleep, shot } from './p-lib.mjs'

export const lines = w => w.page.evaluate(() => {
  const root = document.querySelector('#admUsers')
  if (!root) return { none: true }
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width <= 1 || (r.height <= 1 && !(e.tagName === 'HR' && r.height > 0))) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  /* words as drawn: text nodes whose parent is drawn wider than 1px */
  const drawn = e => {
    const out = []
    const walk = n => {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { const s = c.textContent.replace(/ /g, ' ').trim(); if (s) out.push(s) }
        else if (c.nodeType === 1 && shown(c)) walk(c)
      }
    }
    if (shown(e)) walk(e)
    return out.join(' ').replace(/\s+/g, ' ').trim()
  }
  const SEL = 'h4, hr, .od-cols, .acc-row[data-person], [data-fold], #accArchToggle, #accViewToggle, .od-gnomatch, #accNoMatch, #accShowing, .od-empty, .acc-empty, .adm-note, .od-fold'
  const seen = new Set()
  const out = []
  for (const e of root.querySelectorAll(SEL)) {
    if (!shown(e)) continue
    if ([...seen].some(s => s.contains(e) && s !== e && (s.matches('.acc-row[data-person]')))) continue
    if (e.matches('.od-fold') && e.closest('h4')) continue
    seen.add(e)
    const r = e.getBoundingClientRect()
    let kind = e.tagName.toLowerCase()
    if (e.matches('.acc-row[data-person]')) kind = 'row'
    else if (e.matches('[data-fold], #accArchToggle, #accViewToggle')) kind = 'fold'
    else if (e.matches('.od-gnomatch, #accNoMatch')) kind = 'nomatch'
    const item = { k: kind, y: Math.round(r.top + scrollY), h: Math.round(r.height), x: Math.round(r.left), w: t(e) ? drawn(e).slice(0, 140) : '' }
    if (kind === 'h4') { const b = e.querySelector('button[aria-expanded]'); if (b) item.open = b.getAttribute('aria-expanded') === 'true'; item.id = e.id || e.parentElement?.id || '' }
    if (kind === 'fold') { item.open = e.getAttribute('aria-expanded') === 'true'; item.id = e.id || e.dataset.fold || '' }
    if (kind === 'row') { item.pid = e.dataset.person; item.open = !!e.querySelector('.acc-edit'); item.ring = e.classList.contains('acc-ring'); const g = e.closest('[id^="acc"]'); item.in = g ? g.id : ''; }
    out.push(item)
  }
  return { wide: document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0, find: document.querySelector('#accFind')?.value ?? null, scrollY: Math.round(scrollY), L: out }
})
/* a compact printing of lines(): one string per line */
export const brief = r => (r.L || []).map(i => `${i.k}${i.open === true ? '+' : i.open === false ? '-' : ''}${i.in ? '@' + i.in.replace('acc', '') : ''}:${i.w}${i.ring ? ' [RING]' : ''}`)
export async function look(w, tag) { const r = await lines(w); FACT(tag, { wide: r.wide, find: r.find, L: brief(r) }); return r }
/* groups: the four groups' own state */
export const groups = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const g = (box, head) => {
    const b = document.getElementById(box)
    if (!shown(b)) return null
    const h = document.querySelector('#' + head)
    const btn = h?.querySelector('button[aria-expanded]')
    return { head: t(h), open: btn ? btn.getAttribute('aria-expanded') === 'true' : null, rows: [...b.querySelectorAll('.acc-row[data-person]')].filter(shown).filter(r => !r.closest('#accViewOnly') || box === 'accViewOnly').map(r => t(r.querySelector('.acc-name'))), nomatch: shown(b.querySelector('.od-gnomatch')) ? t(b.querySelector('.od-gnomatch')) : null, text: t(b).slice(0, 300) }
  }
  const vo = document.getElementById('accViewOnly')
  return {
    out: g('accOutgoing', 'accOutHead'), inc: g('accIncoming', 'accInHead'), oth: g('accOthers', 'accOtherHead'),
    vo: shown(vo) ? { words: t(document.getElementById('accViewToggle')), open: document.getElementById('accViewToggle')?.getAttribute('aria-expanded') === 'true', rows: [...vo.querySelectorAll('.acc-row[data-person]')].filter(shown).map(r => t(r.querySelector('.acc-name'))) } : null,
  }
})
/* a crop around a set of selectors (union of their boxes), viewport coordinates */
export async function clipOf(w, sels, pad = 6) {
  return w.page.evaluate(([sels, pad]) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
    for (const s of sels) for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1) continue; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom) }
    if (x0 > 1e8) return null
    return { x: Math.max(0, x0 - pad), y: Math.max(0, y0 - pad), w: Math.min(innerWidth, x1 + pad) - Math.max(0, x0 - pad), h: Math.min(innerHeight, y1 + pad) - Math.max(0, y0 - pad) }
  }, [sels, pad])
}
/* the page from the top: scroll to top, picture the viewport */
export async function topShot(w, name) { await w.page.evaluate(() => scrollTo(0, 0)); await sleep(250); return shot(w, name) }
/* a full-page picture (phone): the whole document */
export async function fullShot(w, name) {
  const { resolve } = await import('node:path')
  const { OUT } = await import('./p-lib.mjs')
  await w.page.screenshot({ path: resolve(OUT, name + '.png'), fullPage: true, scale: 'css' })
  return name + '.png'
}
