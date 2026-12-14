// The walk judge's helper (chat A282, 5 Dec 26): lays pictures one above another, with a label each, into one picture —
// for the eight starting colours, whose Show row slides (its start and its end are two pictures of one row).
//   cd raptor-port && node scripts/handpass/a282/judge-compose.mjs <out.png> <label1> <pic1> [<label2> <pic2> …]
import { readFileSync } from 'node:fs'
import { chromium, LAUNCH } from '../../drawcheck/lib.mjs'
const [out, ...rest] = process.argv.slice(2)
const parts = []; for (let i = 0; i < rest.length; i += 2) parts.push([rest[i], rest[i + 1]])
const b = await chromium.launch(LAUNCH); const pg = await b.newPage({ viewport: { width: 900, height: 400 } })
const img = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
await pg.setContent(`<body style="margin:0;padding:8px;background:#222;color:#ddd;font:14px sans-serif">${parts.map(([l, f]) => `<div style="margin:6px 0 2px">${l}</div><img src="${img(f)}">`).join('')}</body>`)
await pg.waitForTimeout(300)
const h = await pg.evaluate(() => document.body.scrollHeight), w = await pg.evaluate(() => document.body.scrollWidth)
await pg.setViewportSize({ width: Math.max(400, w), height: h }); await pg.screenshot({ path: out }); await b.close()
