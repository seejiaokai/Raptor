/* r3b pixel reader: for each PNG given, counts rows holding amendment-coloured pixels (lemon / orange) and prints the run of rows per column band.
   usage: node scripts/handpass/alw-r3b-px.mjs file.png [file.png...] */
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const require = createRequire(process.cwd() + '/package.json')
const { chromium } = require('@playwright/test')
console.log('alw-r3b-px v3')
const b = await chromium.launch(); const p = await b.newPage()
for (const f of process.argv.slice(2)) {
  const data = 'data:image/png;base64,' + readFileSync(f).toString('base64')
  const res = await p.evaluate(async (src) => {
    const img = new Image(); img.src = src; await img.decode()
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data
    const lemon = (r, g, bb) => r > 90 && g > 90 && bb < r * 0.55 && Math.abs(r - g) < 40
    const orange = (r, g, bb) => r > 220 && g > 110 && g < 180 && bb < 120
    const rows = []
    for (let y = 0; y < c.height; y++) { let nl = 0, no = 0; for (let xx = 0; xx < c.width; xx++) { const i = (y * c.width + xx) * 4; if (lemon(d[i], d[i + 1], d[i + 2])) nl++; if (orange(d[i], d[i + 1], d[i + 2])) no++ } if (nl > 2 || no > 2) rows.push([y, nl, no]) }
    return { w: img.width, h: img.height, rows }
  }, data)
  console.log(f.split(/[\\/]/).pop(), res.w + 'x' + res.h, 'rows with line-coloured pixels (y,lemon,orange):', JSON.stringify(res.rows))
}
await b.close()
