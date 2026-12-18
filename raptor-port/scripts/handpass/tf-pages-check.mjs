// Chat 241 — the [TRAFFIC-FROZEN] build made for GitHub Pages (Vite base /Raptor/, his D2832, D2906) checked served
// under /Raptor/ before it is pushed to gh-pages: the page loads, every file it asks for is found (no 404), he can sign
// in, a wave's Traffic button on View-only Sched opens its window read only, and no page or console error — at his
// PC's size and his iPhone's. Run: node tf-pages-check.mjs <base url, e.g. http://localhost:4762/Raptor/>
import { chromium } from '@playwright/test'
import { existsSync } from 'node:fs'
const CHROMIUM = process.env.CHROMIUM_PATH || ''
const url = process.argv[2]
const b = await chromium.launch(CHROMIUM && existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
const out = []
for (const size of ['desk', 'phone']) {
  const ctx = await b.newContext(size === 'phone' ? { viewport: { width: 402, height: 874 }, hasTouch: true } : { viewport: { width: 1536, height: 860 } })
  const p = await ctx.newPage()
  const bad = []
  p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()) })
  p.on('pageerror', e => bad.push('pageerror ' + String(e).slice(0, 160)))
  p.on('console', m => { if (m.type() === 'error') bad.push('console ' + m.text().slice(0, 160)) })
  await p.goto(url); await p.waitForSelector('#luser', { timeout: 20000 })
  await p.fill('#luser', 'us'); await p.fill('#lpass', 'us'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { state: 'attached', timeout: 20000 })
  const btn = p.locator('#vWeek [data-air]').first()
  await btn.scrollIntoViewIfNeeded(); await btn.click()
  await p.waitForSelector('#airpop:not([hidden])', { timeout: 10000 })
  const title = (await p.locator('#airTitle').textContent() || '').trim()
  const editable = await p.locator('#airBody [data-airi], #airAdd, #airDone').count()
  out.push({ size, title, editable, bad })
  await ctx.close()
}
await b.close()
console.log(JSON.stringify(out))
console.log(out.every(o => o.bad.length === 0 && o.title.startsWith('Traffic') && o.editable === 0) ? 'PAGES CHECK PASS' : 'PAGES CHECK FAIL')
