// p-sheet v1 - re-walker P: lays the walk's pictures out on look-sheets (each tile named) so every saved picture is
// opened; the sheets go to the scratch folder (.tmp/n219-p/sheets), never to the evidence folder.
//   node scripts/handpass/n219/p/p-sheet.mjs [scenario-prefix]
import { readdirSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createRequire } from 'node:module'
const ROOT = process.cwd()
const { chromium } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const SRC = resolve(ROOT, 'docs/img/handpass/2026-11-29-msq-s2-d2826/rp')
const OUT = resolve(ROOT, '.tmp/n219-p/sheets'); mkdirSync(OUT, { recursive: true })
const pre = process.argv[2] || ''
/* NOTES=1: the note close-ups only, two to a row, wide enough to read */
const NOTES = !!process.env.NOTES
const files = readdirSync(SRC).filter(f => f.endsWith('.png') && f.startsWith(pre) && (NOTES ? /-note\.png$/.test(f) : !/-note\.png$/.test(f))).sort()
console.log('p-sheet v1', files.length, 'pictures')
const b = await chromium.launch()
const pg = await b.newPage({ viewport: { width: 1400, height: 900 } })
const PER = 12
for (let i = 0; i < files.length; i += PER) {
  const chunk = files.slice(i, i + PER)
  const tiles = chunk.map(f => `<figure><img src="data:image/png;base64,${readFileSync(resolve(SRC, f)).toString('base64')}"><figcaption>${f}</figcaption></figure>`).join('')
  const cols = NOTES ? 'repeat(2,690px)' : 'repeat(6,228px)', w = NOTES ? 690 : 228
  await pg.setContent(`<style>body{margin:0;background:#888;display:grid;grid-template-columns:${cols};gap:4px;font:11px sans-serif}figure{margin:0;background:#fff}img{width:${w}px;display:block}figcaption{padding:2px;word-break:break-all}</style>${tiles}`)
  await pg.waitForTimeout(150)
  const name = `${NOTES ? 'notes-' : ''}${pre || 'all'}-${String(i / PER + 1).padStart(2, '0')}.png`
  await pg.screenshot({ path: resolve(OUT, name), fullPage: true })
  console.log(name, chunk[0], '...', chunk[chunk.length - 1])
}
await b.close()
