// k-compose v2 - card 83's two pictures (round 3, the sense read): each small spacing difference as a pair, the picture
// he answered on the left, the app as built on the right, cut to the same place on the screen, with plain words and no
// measures. v2: the pair about Heron's "posting in 14 Dec" tag in 149's list is dropped (that item is withdrawn); each
// pair's AS-BUILT side carries the kit's teal dashed ring round the spacing in question (placed from the drawing check's
// own measure of the built part, drawcheck/report.json); the 2 Dec phone picture's own ring round the jump buttons (the
// question it was drawn for on 2 Dec, not this one) is taken off the left side of the last pair - its teal pixels
// painted over with the band's own colour round them, nothing else touched. Made from pictures already taken - nothing
// is run against the app:
//   the 2 Dec question pictures the drawing check compares with (docs/mock/2026-12-03-msq-s2-u6-passC2/drawcheck/
//   top-d.png, top-p.png, mid-p.png - the kit's q0-top-d, q0-top-p, q1-ctx-p) and the build's at the same screens
//   (drawcheck/*.build.png, this folder - the check's run on 04d3d97a1).
//   c83-pc.png    - his PC: the list under Users
//   c83-phone.png - his phone: "+ Add a person" under the jumps; the search row, scrolled
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-compose.mjs   (from raptor-port/; a picture page only - no lock needed)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, LAUNCH } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
const DC = resolve(HERE, '../2026-12-03-msq-s2-u6-passC2/drawcheck')
const url = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
/* the built boxes, as the drawing check measured them (CSS pixels) */
const REP = JSON.parse(readFileSync(resolve(HERE, 'drawcheck/report.json'), 'utf8')).report
const built = (state, part) => REP.find(r => r.state === state).parts.find(p => p.part === part).measured.build.box
const card = built('top-d', 'users-card'), people = built('top-d', 'jump-people')
const jumpsP = built('top-p', 'jumps'), addP = built('top-p', 'add-btn'), findM = built('mid-p', 'find-row')
/* each pair: caption, left file, right file, the crop in CSS pixels and the picture's density, the left side's label,
   the ring on the right (CSS pixels: the spacing in question), a part of the left side to clear of the old teal ring */
const PC = [
  { cap: 'The list under Users', lf: resolve(DC, 'top-d.png'), rf: resolve(HERE, 'drawcheck/top-d.build.png'), k: 2.5, crop: [312, 96, 276, 230], lname: '2 Dec picture',
    /* the list and the box's foot: from just above People to the bottom of the Users box */
    ring: { x: people.x - 9, y: people.y - 7, w: card.x + card.w - (people.x - 9) - 4, h: card.y + card.h - (people.y - 7) } },
]
const PHONE = [
  { cap: 'At the top: “+ Add a person” under the jump buttons', lf: resolve(DC, 'top-p.png'), rf: resolve(HERE, 'drawcheck/top-p.build.png'), k: 3, crop: [24, 126, 354, 150], lname: '2 Dec picture',
    /* the gap under the jump buttons and the button */
    ring: { x: addP.x, y: jumpsP.y + jumpsP.h + 4, w: addP.w, h: addP.y + addP.h - (jumpsP.y + jumpsP.h + 4) } },
  { cap: 'Scrolled: the search row under the top bar', lf: resolve(DC, 'mid-p.png'), rf: resolve(HERE, 'drawcheck/mid-p.build.png'), k: 3, crop: [24, 0, 354, 150], lname: '2 Dec picture',
    /* the gap under the top bar (its foot at 49) and the search row */
    ring: { x: findM.x, y: 49, w: findM.w, h: findM.y + findM.h - 49 },
    /* the 2 Dec picture's own ring round the jump buttons (outline 5px out from 37,109 328x28) */
    clear: { x: 26, y: 98, w: 350, h: 50 } },
]
const b = await chromium.launch(LAUNCH)
const page = await b.newPage()
for (const [name, pairs, colW] of [['c83-pc', PC, 700], ['c83-phone', PHONE, 560]]) {
  const data = pairs.map(p => ({ ...p, l: url(p.lf), r: url(p.rf) }))
  const out = await page.evaluate(async ({ data, colW }) => {
    const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
    const pad = 28, gap = 28, capH = 64, labH = 44
    const notes = []
    /* the left side, with the old teal ring painted over: a teal pixel (green well above red, green above blue) takes the
       middle colour of the pixels round it that are not teal */
    const clean = (img, k, c) => {
      const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight
      const g = cv.getContext('2d'); g.drawImage(img, 0, 0)
      if (!c) return cv
      const X = Math.round(c.x * k), Y = Math.round(c.y * k), W = Math.round(c.w * k), H = Math.round(c.h * k)
      const d = g.getImageData(X, Y, W, H), px = d.data, src = new Uint8ClampedArray(px)
      const teal = i => src[i + 1] - src[i] > 25 && src[i + 1] > src[i + 2]
      let n = 0
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4; if (!teal(i)) continue
        const rs = [], gs = [], bs = []
        for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
          const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue
          const j = (yy * W + xx) * 4; if (teal(j)) continue
          rs.push(src[j]); gs.push(src[j + 1]); bs.push(src[j + 2])
        }
        if (!rs.length) continue
        const med = a => a.sort((p, q) => p - q)[a.length >> 1]
        px[i] = med(rs); px[i + 1] = med(gs); px[i + 2] = med(bs); n++
      }
      g.putImageData(d, X, Y); notes.push('cleared ' + n + ' teal pixels')
      return cv
    }
    const rows = []
    for (const d of data) {
      const [L, R] = await Promise.all([load(d.l), load(d.r)])
      const lc = { x: d.crop[0] * d.k, y: d.crop[1] * d.k, w: d.crop[2] * d.k, h: d.crop[3] * d.k }
      rows.push({ d, L: clean(L, d.k, d.clear), R, lc, h: Math.round(colW * lc.h / lc.w) })
    }
    const W = pad * 2 + colW * 2 + gap, H = pad + rows.reduce((n, r) => n + capH + labH + r.h + pad, 0)
    const c = document.createElement('canvas'); c.width = W; c.height = H
    const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H)
    let y = pad
    for (const { d, L, R, lc, h } of rows) {
      g.fillStyle = '#111827'; g.font = '700 30px Arial, sans-serif'; g.fillText(d.cap, pad, y + 36); y += capH
      g.fillStyle = '#4b5563'; g.font = '600 24px Arial, sans-serif'
      g.fillText(d.lname, pad, y + 28); g.fillText('The app as built', pad + colW + gap, y + 28); y += labH
      g.drawImage(L, lc.x, lc.y, lc.w, lc.h, pad, y, colW, h)
      g.drawImage(R, lc.x, lc.y, lc.w, lc.h, pad + colW + gap, y, colW, h)
      g.strokeStyle = '#9ca3af'; g.lineWidth = 2; g.strokeRect(pad, y, colW, h); g.strokeRect(pad + colW + gap, y, colW, h)
      /* the ring on the as-built side: the kit's teal dashed ring, 4 CSS pixels out from the part, clipped to the picture */
      const s = colW / d.crop[2], x0 = pad + colW + gap
      const rx = x0 + (d.ring.x - 4 - d.crop[0]) * s, ry = y + (d.ring.y - 4 - d.crop[1]) * s, rw = (d.ring.w + 8) * s, rh = (d.ring.h + 8) * s
      g.save(); g.beginPath(); g.rect(x0 + 1, y + 1, colW - 2, h - 2); g.clip()
      g.strokeStyle = '#14B8A6'; g.lineWidth = Math.max(3, 2 * s); g.setLineDash([4 * s, 3 * s])
      g.beginPath(); g.roundRect(rx, ry, rw, rh, 8 * s); g.stroke(); g.restore()
      notes.push(d.cap + ' ring ' + JSON.stringify(d.ring))
      y += h + pad
    }
    return { png: c.toDataURL('image/png'), notes }
  }, { data, colW })
  writeFileSync(resolve(HERE, name + '.png'), Buffer.from(out.png.split(',')[1], 'base64'))
  console.log('picture', name + '.png', JSON.stringify(out.notes))
}
await b.close()
