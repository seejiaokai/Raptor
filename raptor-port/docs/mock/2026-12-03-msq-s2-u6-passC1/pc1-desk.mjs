// pc1-desk - U6 Pass C1: nothing moved on a desktop. His PC (Chromium STARTED at 1.25, its window 1536x730 CSS px), the
// world jump142 (Hunter on 142), Admin -> Users at rest and with the Add form open: the top row's box, the search, Filter
// and "+ Add a person" one row, the first line 18 under it, the form 10 under it, no row of jumps under the search, the
// list in the column — against Pass B's own figures (passB/d-facts.json: the row at 136.4, 36 high, 18 to "Waiting").
// No fixed waits.   node docs/mock/2026-12-03-msq-s2-u6-passC1/pc1-desk.mjs   (from raptor-port/, the build on 4756)
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../../..')
const { chromium } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const br = await chromium.launch({ args: ['--force-device-scale-factor=1.25', '--window-size=1536,730'] })
const ctx = await br.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: null, storageState: JSON.parse(readFileSync(resolve(ROOT, '.tmp/u6-draw/jump142.json'), 'utf8')) })
const page = await ctx.newPage()
const ev = (f, a) => page.evaluate(f, a)
const frames = (n = 6) => ev(n => new Promise(r => { const f = k => (k ? requestAnimationFrame(() => f(k - 1)) : r()); f(n) }), n)
await page.goto('http://localhost:4756/'); await page.waitForSelector('#luser')
await page.fill('#luser', 'ad2'); await page.fill('#lpass', 'a2'); await page.click('#loginForm button[type=submit]')
await page.waitForSelector('#topnav a[data-page="admin"]', { state: 'visible' })
await page.click('#topnav a[data-page="admin"]'); await page.waitForSelector('#page-admin .adm-jumps [data-jump]'); await frames()
const read = () => ev(() => {
  const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: +b.top.toFixed(1), bottom: +b.bottom.toFixed(1), left: +b.left.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) } }
  const t = document.getElementById('accTop'), next = [...document.querySelectorAll('#accTop ~ *')].find(e => e.getBoundingClientRect().height > 0)
  return { accTop: r(t), display: getComputedStyle(t).display, wrap: getComputedStyle(t.querySelector('.od-topwrap')).display, find: r(t.querySelector('.od-findrow')), btn: r(document.getElementById('accAddOpen')),
    next: next ? { id: next.id, gap: +(next.getBoundingClientRect().top - t.getBoundingClientRect().bottom).toFixed(1) } : null,
    phoneRow: !!document.querySelector('#accTop .od-jumps'), list: [...document.querySelectorAll('.adm-jumps [data-jump]')].map(b => b.textContent) }
})
const rest = await read()
await page.click('#accAddOpen'); await page.waitForSelector('#accAddBlock'); await frames()
const add = await read()
const passB = JSON.parse(readFileSync(resolve(HERE, '../2026-12-03-msq-s2-u6-passB/d-facts.json'), 'utf8'))['top.rest']
const out = { rest, add, passB }
writeFileSync(resolve(HERE, 'desk-facts.json'), JSON.stringify(out, null, 1))
console.log(JSON.stringify(out))
await page.screenshot({ path: resolve(HERE, 'desk-top-add.png'), clip: { x: 260, y: 90, width: 1260, height: 230 } })
await br.close()
