/* [AL-LOOK] round 3, walker A (2 Dec 26) — small helpers over alw-lib.mjs. Every change is made through the app's own
   controls; reads use computed styles and drawn pixels. Settings: ALW_URL, ALW_OUT, ALW_TAG. */
import * as L from './alw-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
export { L }
export const wait = L.wait

/* leave the typing boxes the way a person does: click a plain part of the page (the page's left margin below the top bar) */
export async function away(p) {
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur())
  await p.mouse.move(2, 400); await p.mouse.click(2, 400); await L.wait(p, 900)
}
export async function stage(p, di = 0) {
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  return L.publishDay(p, di)
}
/* click a box, select all, erase (Backspace or Delete) — no leaving yet */
export async function erase(p, sel, key = 'Backspace') {
  const el = p.locator(sel).filter({ visible: true }).first()
  await el.scrollIntoViewIfNeeded(); await el.click(); await L.wait(p, 200)
  await p.keyboard.press('Control+A'); await p.keyboard.press(key); await L.wait(p, 200)
}
/* what a box is drawn as: computed + attributes */
export const read = (p, sel) => p.locator(sel).filter({ visible: true }).first().evaluate(e => {
  const s = getComputedStyle(e); const r = e.getBoundingClientRect()
  return { cls: String(e.className).slice(0, 40), text: (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim().slice(0, 30), line: s.textDecorationLine, style: s.textDecorationStyle, thick: s.textDecorationThickness, color: s.color, aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }
}).catch(e => ({ err: String(e.message).split('\n')[0] }))
/* every typing box on a day with its key */
export const boxes = (p, di) => p.evaluate(di => {
  const out = []
  for (const e of document.querySelectorAll(`#eWeek section.day[data-day="${di}"] [contenteditable]`)) {
    const r = e.getBoundingClientRect(); if (r.width <= 0) continue
    out.push({ k: e.getAttribute('data-txt') || e.getAttribute('data-area') || e.getAttribute('data-atime') || e.getAttribute('data-bfld') || '', cls: String(e.className).slice(0, 36), t: e.textContent.trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) })
  }
  return out
}, di)

/* drawn pixels: a screenshot clipped round a box, decoded in a scratch page of the same browser; returns, for each row
   of the clip, how many pixels are near `rgb` (tolerance tol) and the clip's origin/size, so a line's drawn rows can be counted */
export async function px(p, sel, rgb, { pad = 6, tol = 70, name = '', noscroll = false } = {}) {
  const el = p.locator(sel).filter({ visible: true }).first()
  if (!noscroll) await el.evaluate(e => { const r = e.getBoundingClientRect(); if (r.y < 140 || r.y > innerHeight - 140 || Math.abs(r.y - innerHeight / 2) < 70) window.scrollBy(0, r.y - 250) }).catch(() => {})
  await L.wait(p, 150)
  const b = await el.boundingBox(); if (!b) return { err: 'no box' }
  const vw = p.viewportSize()
  const clip = { x: Math.max(0, Math.floor(b.x - pad)), y: Math.max(0, Math.floor(b.y - pad)) }
  clip.width = Math.min(vw.width - clip.x, Math.ceil(b.width + pad * 2)); clip.height = Math.min(vw.height - clip.y, Math.ceil(b.height + pad * 2))
  const file = name ? path.join(L.OUT, `${L.TAG}-${name}.png`) : undefined
  const buf = await p.screenshot({ clip, path: file })
  const q = await p.context().newPage()
  const res = await q.evaluate(async ([b64, rgb, tol]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode()
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data
    const rows = []
    for (let y = 0; y < c.height; y++) {
      let n = 0, strong = 0, best = 9999, bi = 0
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4; const dist = Math.abs(d[i] - rgb[0]) + Math.abs(d[i + 1] - rgb[1]) + Math.abs(d[i + 2] - rgb[2])
        if (dist <= tol) n++; if (dist <= tol / 3) strong++
        if (dist < best) { best = dist; bi = i }
      }
      rows.push(n + (strong ? '/' + strong : '') + (n === 0 && best < 260 ? '~' + best + '(' + d[bi] + ',' + d[bi + 1] + ',' + d[bi + 2] + ')' : ''))
    }
    return { w: c.width, h: c.height, rows }
  }, [buf.toString('base64'), rgb, tol])
  await q.close()
  return { clip, ...res, file: file ? path.basename(file) : '' }
}
export const rgbOf = s => (s.match(/\d+/g) || []).slice(0, 3).map(Number)
export function trim(r) { /* keep only rows with any near pixels, "y:n" */ return (r.rows || []).map((v, y) => [y, v]).filter(([, v]) => v !== '0').map(([y, v]) => y + ':' + v).join(' ') }

/* a result file for the report */
export const R = []
export function res(id, verdict, what, seen, pic = '') { R.push({ id, verdict, what, seen, pic }); L.log(`[${verdict}] ${id} — ${what} :: ${typeof seen === 'string' ? seen : JSON.stringify(seen)}${pic ? ' :: ' + pic : ''}`) }
export function save(name) { writeFileSync(path.resolve('scripts/handpass/' + name + '.out.json'), JSON.stringify(R, null, 1)) }

/* file a request on the Inputs page as whoever is signed in (the day's own box, + Input, the type, the person by index
   (-1 = leave the default), Save, "No document" answered). Returns the toast. Recipe: alw-r2b-kinds.mjs `file`. */
export async function fileOn(p, iso, type = 'OL', personIdx = -1, extra = null) {
  await L.go(p, 'inputs')
  if (await p.locator('#inpEditPop').filter({ visible: true }).count()) { await p.click('#inpEditCancel').catch(() => {}); await L.wait(p, 400) }
  const dc = p.locator(`[data-icday="${iso}"]`).first()
  if (!(await dc.count())) return 'FAILED no day ' + iso
  await dc.scrollIntoViewIfNeeded(); await dc.focus(); await p.keyboard.press('Enter'); await L.wait(p, 700)
  if (!(await p.locator('#icPopAdd').filter({ visible: true }).count())) { const bb = await dc.boundingBox(); await p.mouse.click(bb.x + 4, bb.y + 4); await L.wait(p, 700) }
  await p.click('#icPopAdd'); await L.wait(p, 800)
  await p.selectOption('#inpEditType', type); await L.wait(p, 300)
  if (personIdx >= 0 && await p.locator('#inpEditPerson').count()) {
    const v = await p.locator('#inpEditPerson').evaluate((s, i) => [...s.options].filter(o => o.value)[i].value, personIdx)
    await p.selectOption('#inpEditPerson', v)
  }
  if (extra) await extra()
  const who = await p.evaluate(() => { const s = document.querySelector('#inpEditPerson'); return s ? s.selectedOptions[0].textContent : '?' })
  await p.click('#inpEditSave'); await L.wait(p, 1000)
  for (const nm of [/^No document$/, /^No$/]) { const nd = p.getByRole('button', { name: nm }).filter({ visible: true }).first(); if (await nd.count()) { await nd.click(); await L.wait(p, 800) } }
  if (await p.locator('#inpEditPop').filter({ visible: true }).count()) { const t = await p.locator('#inpEditPop').innerText().catch(() => ''); await p.click('#inpEditCancel').catch(() => {}); return 'WINDOW STILL OPEN: ' + t.slice(0, 160) }
  return `${type} for ${who} — ${await L.note(p)}`
}

/* ---- request-name readings (C7, C9, C10, C11) ---- */
export const nameSel = id => `#eWeek section.day[data-day="0"] button[data-inpedit="${id}"].ntx`
export const decoOf = (p, sel) => p.locator(sel).filter({ visible: true }).first().evaluate(e => {
  const s = getComputedStyle(e)
  return { t: e.textContent.trim().slice(0, 16), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), color: s.color, deco: s.textDecorationLine + ' ' + s.textDecorationStyle + ' ' + s.textDecorationThickness + ' off:' + s.textUnderlineOffset, decoColor: s.textDecorationColor, filter: s.filter, bg: s.backgroundColor, outline: s.outlineStyle + ' ' + s.outlineWidth, shadow: s.boxShadow.slice(0, 50) }
})
/* the mouse in six positions on / beside a name; for each: the computed line and the drawn rows near the line's colour */
export async function hoverRound(p, sel, tag, pic = false, board = false) {
  if (board) await p.locator(sel).filter({ visible: true }).first().evaluate(e => e.scrollIntoView({ block: 'center' }))
  else await p.locator(sel).filter({ visible: true }).first().evaluate(e => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.y - 300) })
  await L.wait(p, 250)
  const b = await p.locator(sel).filter({ visible: true }).first().boundingBox()
  if (!b) return { err: 'no box' }
  const out = []
  const pos = [['away', 2, 400], ['centre', b.x + b.width / 2, b.y + b.height / 2], ['left edge', b.x + 1.5, b.y + b.height / 2], ['right edge', b.x + b.width - 2, b.y + b.height / 2], ['neighbour (right)', b.x + b.width + 14, b.y + b.height / 2], ['away again', 2, 400]]
  for (const [nm, x, y] of pos) {
    await p.mouse.move(x, y); await L.wait(p, 350)
    const d = await decoOf(p, sel)
    const rgb = rgbOf(d.decoColor || d.color)
    const x1 = await px(p, sel, rgb, { pad: 6, tol: 90, noscroll: true, name: pic ? `${tag}-${nm.replace(/[^a-z]+/g, '_')}` : '' })
    const pal = board ? await palette(p, sel, { pad: 2, n: 5 }) : null
    out.push({ pos: nm, aln: d.aln, alc: d.alc, alo: d.alo, color: d.color, deco: d.deco, decoColor: d.decoColor, filter: d.filter, rows: trim(x1), pic: x1.file, pal })
    L.log('  ', tag, nm, JSON.stringify({ deco: d.deco, decoColor: d.decoColor, color: d.color, filter: d.filter, rows: trim(x1), pal: pal && pal.rows, pic: x1.file }))
  }
  return out
}

/* the drawn colours of the lowest rows of a box: for each of the last `n` rows of the clip, the 2 most common colours
   with counts — what colour a line is actually drawn in (mouse away / on) */
export async function palette(p, sel, { pad = 4, n = 7, name = '' } = {}) {
  const el = p.locator(sel).filter({ visible: true }).first()
  const b = await el.boundingBox(); if (!b) return { err: 'no box' }
  const vw = p.viewportSize()
  const clip = { x: Math.max(0, Math.floor(b.x - pad)), y: Math.max(0, Math.floor(b.y - pad)) }
  clip.width = Math.min(vw.width - clip.x, Math.ceil(b.width + pad * 2)); clip.height = Math.min(vw.height - clip.y, Math.ceil(b.height + pad * 2))
  const file = name ? path.join(L.OUT, `${L.TAG}-${name}.png`) : undefined
  const buf = await p.screenshot({ clip, path: file })
  const q = await p.context().newPage()
  const res = await q.evaluate(async ([b64, n]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode()
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data
    const rows = []
    for (let y = Math.max(0, c.height - n); y < c.height; y++) {
      const m = new Map()
      for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; const k = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; m.set(k, (m.get(k) || 0) + 1) }
      rows.push(y + ':' + [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => '(' + k + ')x' + v).join(' '))
    }
    return { w: c.width, h: c.height, rows }
  }, [buf.toString('base64'), n])
  await q.close()
  return { ...res, file: file ? path.basename(file) : '' }
}
