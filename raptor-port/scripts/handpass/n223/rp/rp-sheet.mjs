// rp-sheet - re-walk item 1: a side-by-side sheet. Left, the approved phone drawing's short rows (u6-p-folded-crop: Blade
// "admin", Bolt "also views 149"); right, the build's close-ups (Hunter, Saber, Ranger, Mako; Saber's own row with
// "you"). Writes B-13-sheet-beside-drawing.png. No app is opened: the pictures are read from disk.
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { say, OUT, ROOT } from './rp-lib.mjs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(resolve(ROOT, 'package.json'))('playwright')
say('rp-sheet v1')
const img = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
const draw = resolve(ROOT, 'docs/mock/2026-11-25-msq-pick-guard-q3/drawn/u6-p-folded-crop.png')
const draw2 = resolve(ROOT, 'docs/mock/2026-11-25-msq-pick-guard-q3/drawn/s2-16-p-admin-opened-crop.png')
const mine = ['B-4-kes-row-hunter', 'B-4-kes-row-saber', 'B-4-kes-row-ranger', 'B-4-kes-row-mako', 'B-8-sab-row-saber-you'].map(n => [n, resolve(OUT, n + '.png')])
const html = `<html><body style="margin:0;background:#fff;font:14px system-ui;color:#111">
<div style="display:flex;gap:16px;padding:12px">
 <div style="width:480px"><b>The approved drawing (phone), u6-p-folded-crop — rows Blade, Bolt</b>
  <div style="width:480px;height:120px;overflow:hidden;position:relative;margin-top:6px"><img src="${img(draw)}" style="width:480px;position:absolute;top:-204px;left:0"></div>
  <b>s2-16-p-admin-opened-crop — Blade opened, Bolt</b>
  <div style="width:480px;height:230px;overflow:hidden;position:relative;margin-top:6px"><img src="${img(draw2)}" style="width:480px;position:absolute;top:-262px;left:0"></div>
 </div>
 <div style="width:603px"><b>The build (fix round 2), 402-wide phone, 3x — Kestrel on 149's page, "▾ 142" open</b>
  ${mine.map(([n, f]) => `<div style="margin-top:6px;font-size:12px">${n}</div><img src="${img(f)}" style="width:603px;display:block">`).join('')}
 </div>
</div></body></html>`
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1130, height: 900 }, deviceScaleFactor: 1 })
await p.setContent(html); await p.waitForTimeout(300)
await p.screenshot({ path: resolve(OUT, 'B-13-sheet-beside-drawing.png'), fullPage: true })
await b.close()
say('sheet written')
