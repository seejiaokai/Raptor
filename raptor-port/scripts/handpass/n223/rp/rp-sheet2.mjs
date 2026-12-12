// rp-sheet2 - re-walk item 1: People on 149's page (Kestrel), first walk (bundle DJWfIlDG, p/PU-04b) beside the re-walk
// (bundle B-oKh8XS, rp/B-6): Hunter's short row on People (its gaps even now), the whole rows Kestrel and Osprey (the
// fix must not touch them). Writes B-14-people-before-after.png. Reads pictures from disk only.
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { say, OUT, ROOT } from './rp-lib.mjs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(resolve(ROOT, 'package.json'))('playwright')
say('rp-sheet2 v1')
const img = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
const before = resolve(ROOT, 'docs/img/handpass/2026-11-30-msq-s2-u3/p/PU-04b-filter-close-btn.png')
const after = resolve(OUT, 'B-6-kes-people-whole-rows.png')
/* the same band: Hunter, Kestrel, Osprey rows. Before: page y 578-760; after (crop starts at the list's top): y 260-442 */
const band = (src, top) => `<div style="width:402px;height:182px;overflow:hidden;position:relative;zoom:1.6"><img src="${img(src)}" style="position:absolute;top:-${top}px;left:0"></div>`
const html = `<html><body style="margin:0;background:#fff;font:14px system-ui;color:#111"><div style="display:flex;gap:20px;padding:12px">
<div><b>First walk (before fix round 1)</b>${band(before, 578)}</div>
<div><b>Re-walk (fix round 2)</b>${band(after, 260)}</div></div></body></html>`
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1340, height: 340 } })
await p.setContent(html); await p.waitForTimeout(300)
await p.screenshot({ path: resolve(OUT, 'B-14-people-before-after.png'), fullPage: true })
await b.close()
say('sheet written')
