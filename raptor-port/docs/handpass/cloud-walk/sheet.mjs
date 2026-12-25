// Several pictures on one sheet, for looking at. node sheet.mjs <out.jpg> <cols> <width> <name...>
import { createRequire } from 'node:module'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(process.cwd() + '/package.json')('playwright')
const PICS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'pics')
const [out, cols, width, ...names] = process.argv.slice(2)
const files = names.flatMap(n => fs.readdirSync(PICS).filter(f => f.startsWith(n)).sort())
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const p = await b.newPage({ viewport: { width: cols * width, height: 400 } })
await p.setContent(`<body style="margin:0;background:#555;font:12px sans-serif;display:grid;grid-template-columns:repeat(${cols},${width}px)">` + files.map(f => `<div style="color:#fff;padding:2px">${f}<br><img style="width:${width - 6}px" src="data:image/jpeg;base64,${fs.readFileSync(path.join(PICS, f)).toString('base64')}"></div>`).join(''))
await p.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 80 })
console.log(files.length, 'pictures'); await b.close()
