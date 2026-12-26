// b-side v1 - card 84's approved drawing (A) beside this branch's build, one picture a device, each side headed in plain
// words. node docs/mock/2026-12-04-msq-s2-u6c-build/b-side.mjs (from raptor-port/)
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { chromium, LAUNCH } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
const DRAWN = resolve(HERE, '../2026-12-03-msq-s2-u6-cards2')
const b = await chromium.launch(LAUNCH)
for (const [dev, w] of [['d', 780], ['p', 460]]) {
  const img = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
  const html = `<body style="margin:0;background:#0b0d10;font:600 16px Arial;color:#e6edf3;display:flex;gap:24px;padding:16px">
    <div><div style="margin-bottom:8px">The drawing you answered (card 84, A)</div><img style="width:${w}px" src="${img(resolve(DRAWN, `c84-a-${dev}.png`))}"></div>
    <div><div style="margin-bottom:8px">As built</div><img style="width:${w}px" src="${img(resolve(HERE, `c84-build-${dev}.png`))}"></div></body>`
  const p = await b.newPage({ viewport: { width: w * 2 + 56, height: 400 }, deviceScaleFactor: 2 })
  await p.setContent(html); await p.waitForLoadState('load')
  await p.screenshot({ path: resolve(HERE, `c84-side-${dev}.png`), fullPage: true })
  await p.close()
}
await b.close()
console.log('c84-side-d.png, c84-side-p.png')
