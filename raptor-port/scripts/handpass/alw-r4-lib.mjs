/* [AL-LOOK] round 4 re-walk (2 Dec 26) - small helpers over alw-lib.mjs / alw-r3a-lib.mjs.
   Settings: ALW_URL (http://localhost:4881/), ALW_OUT (docs/img/handpass/2026-12-01-al-look/r4), ALW_TAG. */
import * as A from './alw-r3a-lib.mjs'
import { appendFileSync } from 'node:fs'
export { A }
export const L = A.L
export const wait = L.wait
export const DAY = '#eWeek section.day[data-day="0"] '

export const readDeco = (p, sel) => p.locator(sel).filter({ visible: true }).first().evaluate(e => {
  const s = getComputedStyle(e), r = e.getBoundingClientRect()
  return { t: e.textContent.trim().slice(0, 40), cls: String(e.className).slice(0, 40), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'),
    line: s.textDecorationLine, style: s.textDecorationStyle, thick: s.textDecorationThickness, dcol: s.textDecorationColor, color: s.color,
    bgi: s.backgroundImage === 'none' ? '' : s.backgroundImage.slice(0, 120), filter: s.filter, bg: s.backgroundColor, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }
}).catch(e => ({ err: String(e.message).split('\n')[0] }))

/* picture of one element with padding, at the context's scale */
export async function zoom(p, name, sel, pad = 14, extraW = 0) {
  const el = p.locator(sel).filter({ visible: true }).first()
  await el.scrollIntoViewIfNeeded().catch(() => {})
  await wait(p, 200)
  const b = await el.boundingBox(); if (!b) return 'NO BOX ' + sel
  const vw = p.viewportSize()
  const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad)
  const clip = { x, y, width: Math.min(vw.width - x, b.width + pad * 2 + extraW), height: Math.min(vw.height - y, b.height + pad * 2) }
  const file = `${L.OUT}/${L.TAG}-${name}.png`
  await p.screenshot({ path: file, clip }); return `${L.TAG}-${name}.png`
}
export function out(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync('scripts/handpass/alw-r4.log', s + '\n') } catch {} }

/* cancel the Common Programme item N through the board's own CX control, reason typed, "Cancel line" */
export async function cancelPcx(p, key = '0.0', reason = 'WRONG DAY') {
  await L.openBoard(p, 0); await wait(p, 400)
  const b = p.locator(`#schedBoard [data-pcx="${key}"]`).first()
  await b.scrollIntoViewIfNeeded(); await b.click(); await wait(p, 600)
  if (reason) { await p.keyboard.type(reason); await wait(p, 150) }
  const ok = p.getByRole('button', { name: /^Cancel line$/ }).filter({ visible: true }).first()
  await ok.click(); await wait(p, 800)
  return L.note(p)
}
