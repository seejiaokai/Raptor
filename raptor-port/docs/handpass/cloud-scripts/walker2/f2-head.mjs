
// one heading measured: its height, each drawn part's box from the heading's corner, and what is cut or overlaps
export const heads = (p, root, headSel) => p.evaluate(([root, headSel]) => [...document.querySelectorAll(root)].map(day => {
  const h = day.matches(headSel) ? day : day.querySelector(headSel); if (!h) return null
  const R = h.getBoundingClientRect(); if (!R.width) return null
  const r1 = n => Math.round(n * 10) / 10, T = e => (e.tagName === 'SELECT' ? e.selectedOptions[0].textContent : e.textContent).replace(/\s+/g, ' ').trim()
  const shown = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' }
  const cs = getComputedStyle(h), inL = R.left + parseFloat(cs.paddingLeft), inR = R.right - parseFloat(cs.paddingRight)
  const els = [...h.querySelectorAll('.dow,.dt,.dhist,.dpend,.verchip,.badge,.planselbtn,.dver,.dinfobtn,.dhbtn,.dbeak')].filter(shown)
  const name = e => e.classList.contains('dhist') ? 'history' : e.classList.contains('dpend') ? 'count' : e.classList.contains('dunpub') ? 'unpublish' : e.classList.contains('dbeak') ? 'publish' : e.classList.contains('planselbtn') || e.classList.contains('dver') ? 'selector' : e.classList.contains('dhbtn') ? 'templates' : e.classList.contains('dinfobtn') ? 'info' : e.classList.contains('verchip') ? 'tag' : e.classList[0]
  const parts = els.map(e => { const r = e.getBoundingClientRect(); return { n: name(e), t: T(e), l: r1(r.left - R.left), r: r1(R.right - r.right), y: r1(r.top - R.top), mid: r1(r.top + r.height / 2 - R.top), w: r1(r.width), h: r1(r.height) } })
  const faults = []
  els.forEach((e, i) => { const r = e.getBoundingClientRect()
    if (r.left < inL - 1 || r.right > inR + 1 || r.top < R.top - .5 || r.bottom > R.bottom + .5) faults.push(`${name(e)} outside the heading's room`)
    for (const x of [e, ...e.querySelectorAll('*')]) if (x.scrollWidth > x.clientWidth + 1 && x.clientWidth > 0 && getComputedStyle(x).overflowX !== 'visible' && getComputedStyle(x).textOverflow !== 'ellipsis') faults.push(`${name(e)} words cut: ${x.scrollWidth} in ${x.clientWidth}`)
    els.slice(i + 1).forEach(f => { const q = f.getBoundingClientRect(); const ox = Math.min(r.right, q.right) - Math.max(r.left, q.left), oy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (ox > .6 && oy > .6) faults.push(`${name(e)} over ${name(f)} by ${r1(ox)}x${r1(oy)}`) }) })
  return { d: +(day.dataset.day ?? -1), w: r1(R.width), h: r1(R.height), over: h.scrollWidth - h.clientWidth, parts, faults }
}).filter(Boolean), [root, headSel])
// one line for the eye: Mon 45.5 "parts"
export const headLine = m => `${D[m.d] || '?'} ${m.h}: ${m.parts.map(x => `${x.n}@${x.y}${x.t ? '"' + x.t.slice(0, 18) + '"' : ''}`).join(' ')}${m.faults.length ? ' !! ' + m.faults.join(', ') : ''}`
// how far each part's middle moves from day to day
export const drift = ms => { const o = {}; for (const m of ms) for (const x of m.parts) (o[x.n] ||= []).push([m.d, x.mid]); return Object.entries(o).map(([n, v]) => { const y = v.map(a => a[1]); return [n, Math.round((Math.max(...y) - Math.min(...y)) * 10) / 10, v.map(a => D[a[0]] + ' ' + a[1]).join(',')] }).filter(x => x[1] > .6) }
export async function headPic(p, id, sel, extra = 62) {
  await p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.getBoundingClientRect().width); e && e.scrollIntoView({ block: 'center', inline: 'center' }) }, sel); await sleep(200)
  const l = p.locator(sel).filter({ visible: true }).first(); if (!(await l.count())) return
  const b = await l.boundingBox(), v = await p.evaluate(() => [innerWidth, innerHeight]); const x = Math.max(0, b.x - 4), y = Math.max(0, b.y - 4)
  await p.screenshot({ path: `${PICS}/${id}.png`, clip: { x, y, width: Math.min(b.width + 8, v[0] - x), height: Math.min(b.height + extra, v[1] - y) } }); return id + '.png'
}
