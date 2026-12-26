// p-view - the walker's own reading aid (not evidence): sets several walk pictures side by side, each cut to a band.
//   node scripts/handpass/n223/p/p-view.mjs <out.png> <picture[:top[:height]]> ...
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
const pw = createRequire(process.cwd() + '/package.json')('playwright')
const DIR = resolve('docs/img/handpass/2026-11-30-msq-s2-u3/p'), TMP = resolve('.tmp/n223-p')
const [out, ...items] = process.argv.slice(2)
let H = 0
const cells = items.map(it => { const [f, top = '0', h = '874'] = it.split(':'); H = Math.max(H, +h + 20); return `<div style="display:inline-block;vertical-align:top;margin-right:6px"><div style="color:#ff0;font:11px sans-serif">${f}</div><div style="width:402px;height:${h}px;overflow:hidden"><img src="${pathToFileURL(resolve(DIR, f.endsWith('.png') ? f : f + '.png')).href}" style="width:402px;margin-top:-${top}px"></div></div>` }).join('')
const html = resolve(TMP, 'view.html')
writeFileSync(html, `<body style="margin:0;background:#222;white-space:nowrap">${cells}</body>`)
const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: items.length * 408, height: H } })
await p.goto(pathToFileURL(html).href); await p.waitForTimeout(400)
await p.screenshot({ path: resolve(TMP, out) }); await b.close()
