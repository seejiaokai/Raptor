// Round 2 of the questions page (chat 233): makes its pictures from the real app's pictures in
// docs/img/handpass/2026-12-01-al-look/r2q/ (taken at twice the size by stage-r2.mjs and by walker B's script, run again
// at twice the size). Each picture: crops laid out in a row or a column, white rings and short labels drawn over them,
// screenshot at deviceScaleFactor 2 so it stays sharp on his iPhone. The drawing code is shoot.mjs's (round 1).
// Run from anywhere: node raptor-port/docs/mock/2026-12-01-al-look-readings/shoot-r2.mjs
import { chromium } from 'playwright'
import { existsSync, readFileSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, 'img')
const Q = join(HERE, '..', '..', 'img', 'handpass', '2026-12-01-al-look', 'r2q')
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
const png = (p) => { const b = readFileSync(p); return { uri: 'data:image/png;base64,' + b.toString('base64'), w: b.readUInt32BE(16), h: b.readUInt32BE(20) } }

// A part: { src, crop:[x,y,w,h] in the source's pixels, scale: page px per source px, label, marks:[...] }
// A mark, in the source's pixels: { ring:[x,y,w,h], tag, tagAt:'above'|'below'|'left'|'right' }.
const PICS = [
  { name: 'r2-14-mouse', dir: 'grid', parts: [
    { src: join(Q, 'q-017-S3old-D-edit-OL.png'), crop: [40, 40, 486, 150], scale: 0.6, label: 'Edit Schedule, an older request',
      marks: [{ ring: [36, 90, 62, 56], tag: 'lemon, no line', tagAt: 'right' }] },
    { src: join(Q, 'q-018-S3old-D-edit-OL-hover.png'), crop: [0, 0, 486, 150], scale: 0.6, label: 'The mouse over it',
      marks: [{ ring: [36, 50, 62, 56], tag: 'a solid line', tagAt: 'right' }] },
    { src: join(Q, 'q-006-S1wait-D-board-OL.png'), crop: [20, 20, 700, 154], scale: 0.42, label: 'Scheduler Board, a waiting request',
      marks: [{ ring: [62, 66, 66, 66], tag: 'dotted line', tagAt: 'right' }] },
    { src: join(Q, 'q-007-S1wait-D-board-OL-hover.png'), crop: [0, 0, 700, 154], scale: 0.42, label: 'The mouse over it',
      marks: [{ ring: [42, 46, 66, 66], tag: 'line gone', tagAt: 'right' }] },
  ] },
  { name: 'r2-15-reader', dir: 'col', parts: [
    { src: join(Q, 'shot-05-wait-remark.png'), crop: [0, 0, 860, 144], scale: 0.62, label: 'Edit Schedule: RU\'s front seat emptied in AL1, its remark erased, waiting for AL2',
      marks: [{ ring: [320, 48, 162, 46], tag: 'heard: "Empty, changed in AL1"', tagAt: 'below' }, { ring: [650, 54, 94, 36], tag: 'heard: "Remarks"', tagAt: 'below' }] },
  ] },
  { name: 'r2-16-fcp-empty', dir: 'col', parts: [
    { src: join(Q, 'shot-03-board-look-fcp.png'), crop: [280, 40, 640, 150], scale: 0.62, label: 'Scheduler Board, a look back at AL1',
      marks: [{ ring: [312, 82, 208, 46], tag: 'heard: "FCP empty, Empty, changed in AL1"', tagAt: 'below' }] },
  ] },
  // Redrawn 2 Dec 26 (he: "the picture doesnt make sense"): each line first where it sits on the day, ringed, then
  // the two lines alone, blown up the same amount, so the thickness is what differs.
  { name: 'r2-17-lines', dir: 'col', parts: [
    { src: join(Q, 'shot-05-wait-remark.png'), crop: [0, 52, 900, 92], scale: 0.62, label: '1. RU\'s remark, erased',
      marks: [{ ring: [644, 54, 108, 44], tag: 'dotted line, 1 pixel', tagAt: 'left' }] },
    { src: join(Q, 'shot-06-wait-end.png'), crop: [0, 34, 900, 56], scale: 0.62, label: '2. The SDO desk\'s end time, emptied',
      marks: [{ ring: [372, 38, 100, 46], tag: 'dotted line, 1.5 pixels', tagAt: 'right' }] },
    { row: [
      { src: join(Q, 'shot-05-wait-remark.png'), crop: [656, 72, 64, 14], scale: 4, label: '1, blown up' },
      { src: join(Q, 'shot-06-wait-end.png'), crop: [376, 64, 32, 14], scale: 4, label: '2, blown up the same' },
    ] },
  ] },
]

const CSS = `
*{box-sizing:border-box;margin:0}
body{background:#0b0e12;font:600 13px/1.25 -apple-system,"Segoe UI",Arial,sans-serif;color:#fff}
#c{display:inline-flex;gap:10px;padding:10px;background:#0b0e12}
#c.col{flex-direction:column}
#c.grid{display:inline-grid;grid-template-columns:auto auto}
.part{display:flex;flex-direction:column;gap:5px}
.lab{color:#dfe6ee;font-size:12.5px;max-width:100%}
.win{position:relative;overflow:hidden;border-radius:4px;outline:1px solid #39424d}
.win img{position:absolute;left:0;top:0;image-rendering:auto}
.ring{position:absolute;border:2.5px solid #fff;border-radius:7px;box-shadow:0 0 0 1.5px #000, inset 0 0 0 1px #000}
.tag{position:absolute;white-space:nowrap;background:#000;color:#fff;border:1.5px solid #fff;border-radius:6px;padding:1px 5px;font-size:11.5px}
`

function partHTML(p) {
  if (p.row) return `<div style="display:flex;gap:14px;align-items:flex-end">${p.row.map(partHTML).join('')}</div>`
  const im = png(p.src)
  const [cx, cy, cw, ch] = p.crop, s = p.scale
  const X = (x) => (x - cx) * s, Y = (y) => (y - cy) * s
  let marks = ''
  for (const m of p.marks || []) {
    const [x, y, w, h] = m.ring
    marks += `<div class="ring" style="left:${X(x)}px;top:${Y(y)}px;width:${w * s}px;height:${h * s}px"></div>`
    if (m.tag) {
      const at = m.tagAt || 'below'
      const pos = at === 'below' ? `left:${X(x)}px;top:${Y(y + h) + 3}px`
        : at === 'above' ? `left:${X(x)}px;top:${Y(y) - 22}px`
        : at === 'right' ? `left:${X(x + w) + 5}px;top:${Y(y) + (h * s) / 2 - 10}px`
        : `right:${cw * s - X(x) + 5}px;top:${Y(y) + (h * s) / 2 - 10}px`
      marks += `<div class="tag" style="${pos}">${m.tag}</div>`
    }
  }
  return `<div class="part" style="width:${cw * s}px">${p.label ? `<div class="lab">${p.label}</div>` : ''}
    <div class="win" style="width:${cw * s}px;height:${ch * s}px">
      <img src="${im.uri}" style="left:${-cx * s}px;top:${-cy * s}px;width:${im.w * s}px;height:${im.h * s}px">${marks}
    </div></div>`
}

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch(launchOptions)
const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 })
const only = process.argv[2]
for (const pic of PICS) {
  if (only && pic.name !== only) continue
  await page.setContent(`<style>${CSS}</style><div id="c" class="${pic.dir}">${pic.parts.map(partHTML).join('')}</div>`)
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())))
  await page.locator('#c').screenshot({ path: join(OUT, pic.name + '.png') })
  console.log('made', pic.name)
}
await browser.close()
