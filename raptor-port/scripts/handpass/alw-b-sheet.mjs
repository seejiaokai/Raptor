/* walker B — a viewing sheet: the framed pictures whose names hold a filter, each enlarged and labelled, in one PNG
   (a reading aid for the walker; the framed pictures themselves stay the evidence).
   node scripts/handpass/alw-b-sheet.mjs <folder> <filter> <out.png> [scale] */
import { createRequire } from 'node:module'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
const require = createRequire(process.cwd() + '/package.json')
const { chromium } = require('@playwright/test')
const [dir, filt, out, sc] = process.argv.slice(2)
const scale = +(sc || 2)
const files = readdirSync(dir).filter(f => f.endsWith('.png') && f.includes(filt)).sort()
const cells = files.map(f => `<figure><img src="data:image/png;base64,${readFileSync(path.join(dir, f)).toString('base64')}" style="zoom:${scale}"><figcaption>${f.replace(/^b-/, '')}</figcaption></figure>`).join('')
const html = `<html><body style="margin:0;background:#555;font:11px sans-serif;color:#fff;display:flex;flex-wrap:wrap;gap:6px;width:1800px;align-items:flex-start">${cells}<style>figure{margin:0;padding:3px;background:#222}img{image-rendering:pixelated;display:block}</style></body></html>`
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1800, height: 800 } })).newPage()
await p.setContent(html); await p.waitForTimeout(300)
await p.screenshot({ path: out, fullPage: true }); await b.close()
console.log(files.length, 'pictures →', out)
