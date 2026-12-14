// e-j29p v1 - walker E: J29's ring at the column's foot, read as PAINTED pixels (walk-scripts §5: a small mark said to be
// missing is measured). SHORT 460, Tab from the name badge to "Squadrons" (the column scrolls it to its clip's foot):
// one pixel column through the entry's middle, from 8px above its box's foot to 8px below the column's foot - each
// pixel's colour, beside the same strip read through "Data" (whose ring sits clear inside the clip).
import { open, signIn, users, shot, say, J, closeAll, done, toTop, toY, sleep, boxOf, row, dump } from './e-lib.mjs'
say('e-j29p v1')
const s = await open('jump142', { w: 1536, h: 460 }); const P = s.page
await signIn(s, 'ad2'); await users(s); await toTop(s); await toY(s, 900)
const nb = await boxOf(s, '#roleBadge'); await P.mouse.click(nb.x - 6, nb.y + nb.h / 2); await sleep(200)
async function strip(label) {
  for (let i = 0; i < 14; i++) { await P.keyboard.press('Tab'); await sleep(200); const t = await P.evaluate(() => document.activeElement.textContent.replace(/\s+/g, ' ').trim()); if (t.startsWith(label)) break }
  await sleep(300)
  const g = await P.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), c = a.closest('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), boxBottom: r.bottom, colBottom: c.bottom, outline: getComputedStyle(a).outlineColor } })
  const y0 = Math.floor(g.boxBottom - 8), y1 = Math.ceil(Math.max(g.boxBottom, g.colBottom) + 8)
  const buf = await P.screenshot({ clip: { x: g.x, y: y0, width: 1, height: y1 - y0 } })
  const px = await P.evaluate(async b64 => { const i = new Image(); await new Promise(r => { i.onload = r; i.src = 'data:image/png;base64,' + b64 }); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, 1, i.height).data; const o = []; for (let k = 0; k < i.height; k++) o.push(d[k * 4] + '.' + d[k * 4 + 1] + '.' + d[k * 4 + 2]); return o }, buf.toString('base64'))
  const cb = await boxOf(s, '#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside')
  await shot(s, `J29p-h460-${label.replace(/\s+/g, '')}`, { x: cb.x, y: Math.max(cb.y, g.boxBottom - 70), w: cb.w, h: 90 })
  return { label, ...g, y0, y1, devicePx: px.length, px }
}
const a = await strip('Squadrons'), b = await strip('Data')
say('J29p', J({ a, b }))
row('J29 ring at the column foot (painted)', 'RECORD', { squadrons: a, data: b }, ['J29p-h460-Squadrons.png', 'J29p-h460-Data.png'])
dump('j29p.json'); await done(s); await closeAll()
