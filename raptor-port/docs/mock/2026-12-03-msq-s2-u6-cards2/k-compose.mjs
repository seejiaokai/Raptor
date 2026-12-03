// k-compose v1 - card 83's two pictures (round 2, the words' review): each small spacing difference as a pair, the
// picture he answered on the left, the app as built on the right, cut to the same place on the screen, with plain words
// and no measures. Made from pictures already taken - nothing is run against the app:
//   the 2 Dec question pictures the drawing check compares with (docs/mock/2026-12-03-msq-s2-u6-passC2/drawcheck/
//   top-d.png, top-p.png, mid-p.png - the kit's q0-top-d, q0-top-p, q1-ctx-p), the build's at the same screens
//   (drawcheck/*.build.png, this folder - the check's run on 04d3d97a1), card 72's picture of Heron's row
//   (../2026-12-03-msq-s2-u6-cards/c72-a-open-d.png) and the app's (c83-build-d.png).
//   c83-pc.png    - his PC: the list under Users; Heron's row in another squadron's list
//   c83-phone.png - his phone: "+ Add a person" under the jumps; the search row, scrolled
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-compose.mjs   (from raptor-port/; a picture page only - no lock needed)
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, LAUNCH } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
const DC = resolve(HERE, '../2026-12-03-msq-s2-u6-passC2/drawcheck')
const url = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
/* each pair: [caption, left file, left crop (pixels), right file, right crop]; crops in each picture's own pixels */
const S = (k, x, y, w, h) => ({ x: x * k, y: y * k, w: w * k, h: h * k })
const PC = [
  ['The list under Users', resolve(DC, 'top-d.png'), S(2.5, 312, 96, 276, 230), resolve(HERE, 'drawcheck/top-d.build.png'), S(2.5, 312, 96, 276, 230), '2 Dec picture'],
  ['Heron (149’s WSO) in 149’s list', resolve(HERE, '../2026-12-03-msq-s2-u6-cards/c72-a-open-d.png'), { x: 40, y: 905, w: 720, h: 118 }, resolve(HERE, 'c83-build-d.png'), { x: 40, y: 330, w: 720, h: 118 }, 'Card 72’s picture'],
]
const PHONE = [
  ['At the top: “+ Add a person” under the jump buttons', resolve(DC, 'top-p.png'), S(3, 24, 126, 354, 150), resolve(HERE, 'drawcheck/top-p.build.png'), S(3, 24, 126, 354, 150), '2 Dec picture'],
  ['Scrolled: the search row under the top bar', resolve(DC, 'mid-p.png'), S(3, 24, 0, 354, 150), resolve(HERE, 'drawcheck/mid-p.build.png'), S(3, 24, 0, 354, 150), '2 Dec picture'],
]
const b = await chromium.launch(LAUNCH)
const page = await b.newPage()
for (const [name, pairs, colW] of [['c83-pc', PC, 700], ['c83-phone', PHONE, 560]]) {
  const data = pairs.map(([cap, lf, lc, rf, rc, lname]) => ({ cap, l: url(lf), lc, r: url(rf), rc, lname }))
  const png = await page.evaluate(async ({ data, colW }) => {
    const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
    const pad = 28, gap = 28, capH = 64, labH = 44
    const rows = []
    for (const d of data) { const [L, R] = await Promise.all([load(d.l), load(d.r)]); const h = Math.round(colW * d.lc.h / d.lc.w); rows.push({ d, L, R, h }) }
    const W = pad * 2 + colW * 2 + gap, H = pad + rows.reduce((n, r) => n + capH + labH + r.h + pad, 0)
    const c = document.createElement('canvas'); c.width = W; c.height = H
    const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H)
    let y = pad
    for (const { d, L, R, h } of rows) {
      g.fillStyle = '#111827'; g.font = '700 30px Arial, sans-serif'; g.fillText(d.cap, pad, y + 36); y += capH
      g.fillStyle = '#4b5563'; g.font = '600 24px Arial, sans-serif'
      g.fillText(d.lname, pad, y + 28); g.fillText('The app as built', pad + colW + gap, y + 28); y += labH
      g.drawImage(L, d.lc.x, d.lc.y, d.lc.w, d.lc.h, pad, y, colW, h)
      g.drawImage(R, d.rc.x, d.rc.y, d.rc.w, d.rc.h, pad + colW + gap, y, colW, h)
      g.strokeStyle = '#9ca3af'; g.lineWidth = 2; g.strokeRect(pad, y, colW, h); g.strokeRect(pad + colW + gap, y, colW, h)
      y += h + pad
    }
    return c.toDataURL('image/png')
  }, { data, colW })
  const { writeFileSync } = await import('node:fs')
  writeFileSync(resolve(HERE, name + '.png'), Buffer.from(png.split(',')[1], 'base64'))
  console.log('picture', name + '.png')
}
await b.close()
