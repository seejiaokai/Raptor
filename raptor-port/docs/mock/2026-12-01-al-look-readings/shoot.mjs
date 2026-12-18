// Makes the questions page's pictures from the pictures the night's walk already took (no app is started).
// Each picture: one or more crops of a walk picture, laid out in a row or a column, with white rings, arrows and
// short labels drawn over them, screenshot at deviceScaleFactor 2 so it stays sharp on his iPhone.
// Run from anywhere: node raptor-port/docs/mock/2026-12-01-al-look-readings/shoot.mjs
import { chromium } from 'playwright'
import { existsSync, readFileSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, 'img')
const SRC = join(HERE, '..', '..', 'img', 'handpass')
const W = join(SRC, '2026-12-01-al-look')
const FIX = join(SRC, '2026-12-01-al-look-fix')
// The repo's browser fallback, as playwright.config.ts does it.
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

const png = (p) => { const b = readFileSync(p); return { uri: 'data:image/png;base64,' + b.toString('base64'), w: b.readUInt32BE(16), h: b.readUInt32BE(20) } }

// A part: { src, crop:[x,y,w,h] in the source's pixels, scale: page px per source px, label, marks:[...] }
// A mark, in the source's pixels: { ring:[x,y,w,h], tag, tagAt:'above'|'below'|'left'|'right' } or
// { guide:y, tag } (a dashed line across the part) or { arrow:[x1,y1,x2,y2] }.
const PICS = [
  { name: 'r1-moves', dir: 'row', parts: [
    { src: join(W, 'c/c4-P/c-001-C4-P-before.png'), crop: [0, 440, 480, 1190], scale: 0.375, label: 'Before',
      marks: [{ ring: [200, 1474, 72, 34], tag: 'the box', tagAt: 'below' }, { guide: 1491 }] },
    { src: join(W, 'c/c4-P/c-002-C4-P-after-first-change.png'), crop: [0, 440, 480, 1190], scale: 0.375, label: 'After the first change',
      marks: [{ ring: [22, 512, 336, 44], tag: 'new line', tagAt: 'below' }, { ring: [200, 1520, 72, 34], tag: 'moved down', tagAt: 'below' }, { guide: 1491 }] },
  ] },
  { name: 'r6-waiting-request', dir: 'col', parts: [
    { src: join(W, 'b/stage2b/b-E7-D-wait-edit-OL.png'), crop: [10, 0, 290, 75], scale: 1.25, label: 'Edit Schedule: "OL" grey, a dotted lemon line',
      marks: [{ ring: [18, 27, 40, 24], tag: 'grey', tagAt: 'right' }] },
    { src: join(W, 'b/stage2b/b-E7-D-wait-view-working-OL.png'), crop: [10, 0, 290, 75], scale: 1.25, label: 'View-only Sched, working copy: "OL" lemon',
      marks: [{ ring: [18, 27, 40, 24], tag: 'lemon', tagAt: 'right' }] },
  ] },
  { name: 'r4-older-request', dir: 'col', parts: [
    { src: join(W, 'b/stage2b/b-E7-D-al2-board-pill.png'), crop: [40, 0, 320, 97], scale: 1.12, label: 'Scheduler Board: "OL" shows no mark',
      marks: [{ ring: [46, 34, 44, 26], tag: 'nothing', tagAt: 'right' }] },
    { src: join(W, 'b/stage2b/b-E7-D-al2-edit-OL.png'), crop: [10, 0, 290, 75], scale: 1.25, label: 'Edit Schedule: "OL" in AL1\'s lemon',
      marks: [{ ring: [18, 27, 40, 24], tag: 'lemon', tagAt: 'right' }] },
  ] },
  { name: 'r3-two-marks', dir: 'col', parts: [
    { src: join(W, 'b/look-phone/b-al1-P-edit-027-fr_2.0.1.1.png'), crop: [50, 44, 190, 96], scale: 1.9, label: 'One jet: stores all off and its remark deleted',
      marks: [{ ring: [54, 50, 88, 34], tag: '1', tagAt: 'right' }, { ring: [58, 88, 86, 26], tag: '2', tagAt: 'below' }] },
  ] },
  { name: 'q4-sim-row', dir: 'row', parts: [
    { src: join(W, 'draw/D-board-waiting-whole-build.png'), crop: [52, 110, 98, 38], scale: 1.3, label: 'Row name',
      marks: [{ ring: [56, 117, 88, 25] }] },
    { src: join(W, 'draw/D-board-waiting-whole-build.png'), crop: [392, 110, 172, 38], scale: 1.3, label: 'Times, then the crew name',
      marks: [{ ring: [511, 117, 50, 25] }] },
  ] },
  { name: 'r5-crew-name', dir: 'row', parts: [
    { src: join(W, 'draw/D-board-waiting-whole-build.png'), crop: [52, 110, 98, 38], scale: 1.3, label: 'Row name' , marks: [] },
    { src: join(W, 'draw/D-board-waiting-whole-build.png'), crop: [392, 110, 172, 38], scale: 1.3, label: 'The crew name: plain words, no box',
      marks: [{ ring: [511, 117, 50, 25] }] },
  ] },
  { name: 'intime-strip', dir: 'col', parts: [
    { src: join(W, 'c/c4-P/c-001-C4-P-before.png'), crop: [24, 1276, 716, 150], scale: 0.5, label: 'Wave 1\'s in-time lines',
      marks: [{ ring: [30, 1338, 704, 84] }] },
  ] },
  { name: 'q2-row-keeps-others', dir: 'col', parts: [
    { src: join(W, 'b/look-phone/b-al1-P-edit-009-algone.png'), crop: [0, 0, 188, 120], scale: 1.6, label: 'Two men off a row; two still on it',
      marks: [{ ring: [0, 52, 134, 42], tag: 'empty places', tagAt: 'below' }] },
  ] },
  { name: 'q1-waiting-word', dir: 'col', parts: [
    { src: join(W, 'draw/P-edit-waiting-whole-build.png'), crop: [20, 512, 740, 76], scale: 0.49, label: 'A phone, Edit Schedule: the "Changed in" line',
      marks: [{ ring: [26, 550, 154, 36], tag: 'a second line', tagAt: 'right' }] },
  ] },
  { name: 'r2-screen-reader', dir: 'col', parts: [
    { src: join(W, 'c/fri-P/c-008-D1-P-view-issued-programme.png'), crop: [20, 472, 720, 390], scale: 0.5, label: 'View-only Sched on a phone',
      marks: [{ ring: [398, 758, 174, 92], tag: 'heard: "ALL AVAIL 41 10"', tagAt: 'left' }] },
  ] },
  { name: 'd1-corner-number', dir: 'col', parts: [
    { src: join(W, 'c/ovl-P/c-001-G3-P-edit-row0.png'), crop: [40, 20, 228, 130], scale: 1.55, label: 'The "10" reaches 1px over Diesel\'s puck',
      marks: [{ ring: [176, 72, 46, 34], tag: '1px over', tagAt: 'right' }] },
  ] },
  { name: 'd3-board-key', dir: 'col', parts: [
    { src: join(W, 'c/fri-P/c-011-D2-P-board-key.png'), crop: [30, 0, 740, 190], scale: 0.49, label: 'The Scheduler Board\'s "Changed in" line, on a phone',
      marks: [{ ring: [36, 54, 690, 68] }] },
  ] },
]

const CSS = `
*{box-sizing:border-box;margin:0}
body{background:#0b0e12;font:600 13px/1.25 -apple-system,"Segoe UI",Arial,sans-serif;color:#fff}
#c{display:inline-flex;gap:10px;padding:10px;background:#0b0e12}
#c.col{flex-direction:column}
.part{display:flex;flex-direction:column;gap:5px}
.lab{color:#dfe6ee;font-size:12.5px;max-width:100%}
.win{position:relative;overflow:hidden;border-radius:4px;outline:1px solid #39424d}
.win img{position:absolute;left:0;top:0;image-rendering:auto}
.ring{position:absolute;border:2.5px solid #fff;border-radius:7px;box-shadow:0 0 0 1.5px #000, inset 0 0 0 1px #000}
.tag{position:absolute;white-space:nowrap;background:#000;color:#fff;border:1.5px solid #fff;border-radius:6px;padding:1px 5px;font-size:11.5px}
.guide{position:absolute;left:0;right:0;border-top:1.5px dashed #fff;opacity:.85}
`

function partHTML(p) {
  const im = png(p.src)
  const [cx, cy, cw, ch] = p.crop, s = p.scale
  const X = (x) => (x - cx) * s, Y = (y) => (y - cy) * s
  let marks = ''
  for (const m of p.marks || []) {
    if (m.guide != null) marks += `<div class="guide" style="top:${Y(m.guide)}px"></div>`
    if (m.ring) {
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
