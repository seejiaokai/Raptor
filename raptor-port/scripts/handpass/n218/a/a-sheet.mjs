// a-sheet v1 - walker A: contact sheets of the walk's pictures, so each picture is opened (looked at) by the walker.
//   node scripts/handpass/n218/a/a-sheet.mjs <prefix-regex> <out-name> [cols]
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as L from './a-lib.mjs'
const [re, name, cols = '4'] = process.argv.slice(2)
const files = readdirSync(L.OUT).filter(f => f.endsWith('.png') && new RegExp(re).test(f)).sort()
const { chromium } = (await import('node:module')).createRequire(resolve(L.ROOT, 'package.json'))('playwright')
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1800, height: 1000 } })
const cells = files.map(f => `<figure><img src="data:image/png;base64,${readFileSync(resolve(L.OUT, f)).toString('base64')}"><figcaption>${f}</figcaption></figure>`).join('')
await p.setContent(`<style>body{margin:0;background:#333;font:13px sans-serif;color:#fff;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px}figure{margin:0}img{width:100%;display:block;border:1px solid #666}</style>${cells}`)
await p.waitForTimeout(500)
await p.screenshot({ path: resolve(L.TMP, `sheet-${name}.png`), fullPage: true })
console.log(files.length, 'pictures ->', resolve(L.TMP, `sheet-${name}.png`))
await b.close()
