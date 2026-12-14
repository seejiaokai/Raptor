// k-heron v1 - card 83's third picture (round 3, chat 238): the Heron pair kept, as k-compose v1 made it (round 2's
// c83-pc.png, its lower half, taken from git at e10048525), with the kit's teal dashed ring added on the as-built side
// round the gap between "CAT A" and the "posting in 14 Dec" tag. Nothing is run against the app.
//   node docs/mock/2026-12-03-msq-s2-u6-cards2/k-heron.mjs <round-2 c83-pc.png>   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, LAUNCH } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
const src = 'data:image/png;base64,' + readFileSync(process.argv[2]).toString('base64')
const b = await chromium.launch(LAUNCH)
const page = await b.newPage()
const png = await page.evaluate(async src => {
  const i = await new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = no; m.src = src })
  const Y = 745, H = 998 - Y
  const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = H
  const g = c.getContext('2d'); g.drawImage(i, 0, Y, c.width, H, 0, 0, c.width, H)
  g.strokeStyle = '#14B8A6'; g.lineWidth = 4; g.setLineDash([10, 7])
  g.beginPath(); g.roundRect(953, 905 - Y, 295, 56, 12); g.stroke()
  return c.toDataURL('image/png')
}, src)
writeFileSync(resolve(HERE, 'c83-heron.png'), Buffer.from(png.split(',')[1], 'base64'))
await b.close()
console.log('picture c83-heron.png')
