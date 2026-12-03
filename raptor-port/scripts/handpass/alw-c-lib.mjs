/* [AL-LOOK] walker C's reads (1 Dec 26): what is DRAWN on a puck's corner and on the key line, measured. Reads only. */
import * as L from './alw-lib.mjs'

/* every marked puck inside root: its box, its ::after box (from top/right/size), its name's box, the clipping ancestor */
export const pucks = (p, root) => p.evaluate(root => {
  const R = document.querySelector(root); if (!R) return []
  const px = v => parseFloat(v) || 0
  const out = []
  for (const e of R.querySelectorAll('.seat[data-alc], .seat[data-aln], [data-alc].seat, .algone')) {
    const r = e.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) continue
    const a = getComputedStyle(e, '::after')
    let ar = null
    if (a.content && a.content !== 'none') {
      const w = px(a.width) + px(a.paddingLeft) + px(a.paddingRight) + px(a.borderLeftWidth) + px(a.borderRightWidth)
      const h = px(a.height) + px(a.paddingTop) + px(a.paddingBottom) + px(a.borderTopWidth) + px(a.borderBottomWidth)
      let x, y
      if (a.right !== 'auto') x = r.right - px(a.right) - w; else x = r.left + px(a.left)
      if (a.top !== 'auto') y = r.top + px(a.top); else y = r.bottom - px(a.bottom) - h
      ar = { c: a.content, x: +x.toFixed(1), y: +y.toFixed(1), w: +w.toFixed(1), h: +h.toFixed(1), bg: a.backgroundColor, bd: a.borderTopStyle + ' ' + a.borderTopColor + ' ' + a.borderTopWidth, col: a.color, fs: a.fontSize, pos: a.position, top: a.top, right: a.right }
    }
    const nm = e.querySelector('.nm') || e.querySelector('[data-person]')
    const nr = nm ? nm.getBoundingClientRect() : null
    /* the letters of the name: a Range over its text gives the ink-ish box */
    let tr = null
    if (nm) { const rg = document.createRange(); rg.selectNodeContents(nm); const b = rg.getBoundingClientRect(); tr = [+b.x.toFixed(1), +b.y.toFixed(1), +b.width.toFixed(1), +b.height.toFixed(1)] }
    let clip = null
    for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) {
      const cs = getComputedStyle(q)
      if (/hidden|clip|auto|scroll/.test(cs.overflowX + cs.overflowY)) { const c = q.getBoundingClientRect(); clip = { cls: String(q.className).split(' ')[0] || q.tagName, box: [Math.round(c.x), Math.round(c.y), Math.round(c.width), Math.round(c.height)] }; break }
    }
    const cs = getComputedStyle(e)
    out.push({ slot: e.getAttribute('data-slot') || e.getAttribute('data-fill') || '', gone: e.classList.contains('algone'), st: e.hasAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : e.hasAttribute('data-alo') ? 'old' + e.getAttribute('data-alc') : e.hasAttribute('data-alc') ? 'new' + e.getAttribute('data-alc') : '',
      who: nm ? (nm.textContent || '').trim() : '', title: e.getAttribute('title') || (nm && nm.closest('[title]') ? nm.closest('[title]').getAttribute('title') : ''),
      box: [+r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)], after: ar, name: tr, outline: cs.outlineStyle, shadow: cs.boxShadow.slice(0, 60), clip })
  }
  return out
}, root)

/* judge one puck mark's geometry: inside the clip, over no name letters (overlap area), inside the puck's corner */
export function judgePuck(m) {
  const a = m.after; if (!a) return { ok: false, why: 'no corner mark drawn' }
  const inter = (A, B) => { const x = Math.max(A[0], B[0]), y = Math.max(A[1], B[1]), x2 = Math.min(A[0] + A[2], B[0] + B[2]), y2 = Math.min(A[1] + A[3], B[1] + B[3]); return x2 > x && y2 > y ? +((x2 - x) * (y2 - y)).toFixed(1) : 0 }
  const ab = [a.x, a.y, a.w, a.h]
  const overName = m.name ? inter(ab, m.name) : 0
  let clipped = false
  if (m.clip) { const c = m.clip.box; clipped = a.x < c[0] - 0.5 || a.y < c[1] - 0.5 || a.x + a.w > c[0] + c[2] + 0.5 || a.y + a.h > c[1] + c[3] + 0.5 }
  return { ok: overName === 0 && !clipped, overName, clipped, mark: ab }
}

/* the key line: its words, each entry's box and how many lines it takes, the neighbours above and below */
export const keyGeo = (p, root) => p.evaluate(root => {
  const ks = [...document.querySelectorAll(root + ' .alkey')].filter(e => e.getBoundingClientRect().width > 0)
  const k = ks[0]; if (!k) return null
  const kr = k.getBoundingClientRect(), cs = getComputedStyle(k)
  const ents = [...k.querySelectorAll('.alk')].map(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { t: e.innerText.trim(), cls: e.className, color: c.color, deco: c.textDecorationLine + ' ' + c.textDecorationStyle, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], lines: e.getClientRects().length, inside: r.left >= kr.left - 0.5 && r.right <= kr.right + 0.5 && r.top >= kr.top - 0.5 && r.bottom <= kr.bottom + 0.5 } })
  const prev = k.previousElementSibling, next = k.nextElementSibling
  const pr = prev ? prev.getBoundingClientRect() : null, nr = next ? next.getBoundingClientRect() : null
  let host = k.parentElement; const hr = host.getBoundingClientRect()
  return { n: ks.length, text: k.innerText.replace(/\s+/g, ' ').trim(), textContent: k.textContent, box: [Math.round(kr.x), Math.round(kr.y), Math.round(kr.width), Math.round(kr.height)], overflow: cs.overflowX + '/' + cs.overflowY, whiteSpace: cs.whiteSpace, scrollW: k.scrollWidth, clientW: k.clientWidth,
    ents, prev: pr ? { cls: String(prev.className).split(' ')[0], bottom: Math.round(pr.bottom) } : null, next: nr ? { cls: String(next.className).split(' ')[0], top: Math.round(nr.top) } : null,
    host: { cls: String(host.className).split(' ')[0], box: [Math.round(hr.x), Math.round(hr.y), Math.round(hr.width), Math.round(hr.height)] },
    pageSideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 ? document.documentElement.scrollWidth + '>' + document.documentElement.clientWidth : 'none' }
}, root)

export const visText = (p, sel) => p.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.replace(/\s+/g, ' ').trim()), sel)
export { L }
